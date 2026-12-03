import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Renders inline markdown tokens (**bold**, `code`) safely as React elements.
 */
function renderInlineTokens(text) {
  const parts = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let keyIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIndex++}`} className="font-semibold text-[#2b241d]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyIndex++}`}
          className="rounded bg-[#e6decb] px-1.5 py-0.5 font-mono text-[0.85em] text-[#2b241d]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function CodeBlock({ language, code }) {
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#d6cab6] bg-[#faf7f0] shadow-sm">
      <div className="flex items-center justify-between border-b border-[#d6cab6] bg-[#ece4d5] px-3.5 py-1.5 text-xs text-[#5c5146]">
        <span className="font-mono font-medium">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-xs text-[#5c5146] transition-colors hover:bg-[#ddd2be] hover:text-[#2b241d]"
        >
          {copiedCode ? <Check className="h-3.5 w-3.5 text-[#2d6a5b]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedCode ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#faf7f0] p-3.5 text-xs leading-relaxed text-[#2b241d] sm:text-[13px]">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}

/**
 * Formats assistant markdown into readable headings, lists, paragraphs, and code blocks.
 */
function FormattedResponse({ content }) {
  const blocks = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: 'text', value: content.slice(lastIndex, match.index) });
    }
    blocks.push({
      type: 'code',
      language: match[1] || '',
      value: match[2].replace(/\n$/, ''),
    });
    lastIndex = fenceRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    blocks.push({ type: 'text', value: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-2.5 text-sm leading-7 text-[#342c24] sm:text-[15px]">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'code') {
          return <CodeBlock key={`code-${blockIdx}`} language={block.language} code={block.value} />;
        }

        const lines = block.value.split('\n');
        const elements = [];
        let listItems = [];
        let listType = null;

        const flushList = (keyPrefix) => {
          if (listItems.length === 0) return;
          const Tag = listType === 'ol' ? 'ol' : 'ul';
          elements.push(
            <Tag
              key={`${keyPrefix}-list`}
              className={
                listType === 'ol'
                  ? 'my-1.5 list-decimal space-y-1 pl-5'
                  : 'my-1.5 list-disc space-y-1 pl-5'
              }
            >
              {listItems.map((item, idx) => (
                <li key={`${keyPrefix}-li-${idx}`} className="pl-1">
                  {renderInlineTokens(item)}
                </li>
              ))}
            </Tag>
          );
          listItems = [];
          listType = null;
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          const key = `${blockIdx}-${lineIdx}`;

          if (!trimmed) {
            flushList(key);
            return;
          }

          const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
          if (headingMatch) {
            flushList(key);
            const level = headingMatch[1].length;
            const headingClass =
              level === 1
                ? 'pt-2 text-lg font-semibold text-[#2b241d]'
                : level === 2
                  ? 'pt-1.5 text-base font-semibold text-[#2b241d]'
                  : 'pt-1 text-sm font-semibold text-[#2b241d]';
            elements.push(
              <p key={key} className={headingClass}>
                {renderInlineTokens(headingMatch[2])}
              </p>
            );
            return;
          }

          const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
          if (ulMatch) {
            if (listType && listType !== 'ul') flushList(key);
            listType = 'ul';
            listItems.push(ulMatch[1]);
            return;
          }

          const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
          if (olMatch) {
            if (listType && listType !== 'ol') flushList(key);
            listType = 'ol';
            listItems.push(olMatch[1]);
            return;
          }

          flushList(key);
          elements.push(
            <p key={key} className="break-words">
              {renderInlineTokens(trimmed)}
            </p>
          );
        });

        flushList(`${blockIdx}-end`);
        return <div key={`text-${blockIdx}`} className="space-y-2">{elements}</div>;
      })}
    </div>
  );
}

export function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end py-2">
        <div className="max-w-[85%] rounded-2xl bg-[#2d6a5b] px-4 py-2.5 text-sm leading-relaxed text-[#f7f4ec] shadow-sm sm:max-w-[75%] sm:text-[15px]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3.5 py-2">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#b7d4ca] bg-[#dfece7] text-[#245649]">
        <Sparkles className="h-3.5 w-3.5" />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="rounded-2xl border border-[#d6cab6] bg-[#f6f1e7] px-4 py-3 shadow-sm">
          <FormattedResponse content={message.content} />
        </div>

        <div className="flex items-center gap-1 pt-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-7 gap-1.5 rounded-md px-2 text-xs text-[#6a5f53] hover:bg-[#e2d7c4] hover:text-[#2b241d]"
                aria-label="Copy response"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#2d6a5b]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{copied ? 'Copied to clipboard' : 'Copy response'}</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
