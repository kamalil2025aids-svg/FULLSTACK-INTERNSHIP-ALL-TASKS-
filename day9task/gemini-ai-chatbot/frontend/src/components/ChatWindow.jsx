import { useEffect, useRef } from 'react';
import { AlertCircle, Sparkles, X } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { ChatMessage } from '@/components/ChatMessage';
import { TypingIndicator } from '@/components/TypingIndicator';
import { ScrollArea } from '@/components/ui/scroll-area';

const SUGGESTED_PROMPTS = [
  'Explain Artificial Intelligence.',
  'Write a JavaScript program.',
  'Give me project ideas.',
  'Explain a technical concept simply.',
];

export function ChatWindow() {
  const { messages, isLoading, error, clearError, sendMessage } = useChat();
  const bottomRef = useRef(null);

  // Auto-scroll to the latest message or typing indicator
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <ScrollArea className="min-h-0 flex-1 bg-[#efe8da]">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#b7d4ca] bg-[#dfece7] text-[#245649] shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>

            <h2 className="text-2xl font-semibold tracking-tight text-[#2b241d] sm:text-3xl">
              What can I help you with today?
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#6a5f53]">
              Ask a question, write code, or pick one of the prompts below to get started.
            </p>

            <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-xl border border-[#d6cab6] bg-[#f6f1e7] px-4 py-3.5 text-left text-sm font-medium text-[#3a3128] shadow-sm transition-colors hover:border-[#2d6a5b]/50 hover:bg-[#e9e1d2] hover:text-[#2b241d] disabled:pointer-events-none disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 pb-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-[#d9a49c] bg-[#f5e2de] px-4 py-3 text-sm text-[#8c2f23]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#a5382a]" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              aria-label="Dismiss error"
              className="rounded p-0.5 text-[#a5382a] transition-colors hover:bg-[#ebd0cb] hover:text-[#732318]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
