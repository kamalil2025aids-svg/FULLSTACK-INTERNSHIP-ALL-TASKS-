import { useEffect, useRef } from 'react';
import { Loader2, Send } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ChatInput() {
  const { inputMessage, setInputMessage, sendMessage, isLoading } = useChat();
  const textareaRef = useRef(null);

  const canSend = inputMessage.trim().length > 0 && !isLoading;

  // Auto-resize textarea up to a clean maximum height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [inputMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        sendMessage();
      }
    }
  };

  return (
    <div className="shrink-0 bg-[#efe8da] px-3 pb-4 pt-2 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 rounded-2xl border border-[#cfc2ac] bg-[#f6f1e7] px-3 py-2 shadow-sm transition-colors focus-within:border-[#2d6a5b]"
        >
          <Textarea
            ref={textareaRef}
            rows={1}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            disabled={isLoading}
            aria-label="Message input"
            className="max-h-[180px] min-h-[40px] flex-1 resize-none border-0 bg-transparent px-1.5 py-2 text-sm text-[#2b241d] shadow-none placeholder:text-[#7c7063] focus-visible:ring-0 sm:text-[15px]"
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="submit"
                size="icon"
                disabled={!canSend}
                aria-label="Send message"
                className="mb-0.5 h-9 w-9 shrink-0 rounded-xl bg-[#2d6a5b] text-[#f7f4ec] transition-colors hover:bg-[#245649] disabled:bg-[#dfd5c3] disabled:text-[#8c7f71]"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{isLoading ? 'Generating response...' : 'Send message'}</TooltipContent>
          </Tooltip>
        </form>

        <p className="mt-2 text-center text-[11px] text-[#6a5f53]">
          Nova AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
