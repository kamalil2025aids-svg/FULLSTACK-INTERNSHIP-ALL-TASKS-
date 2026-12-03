import { Sparkles } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3.5 py-2" aria-label="Nova AI is typing">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#b7d4ca] bg-[#dfece7] text-[#245649]">
        <Sparkles className="h-3.5 w-3.5" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl border border-[#d6cab6] bg-[#f6f1e7] px-4 py-3 shadow-sm">
        <span
          className="typing-dot h-2 w-2 rounded-full bg-[#2d6a5b]"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="typing-dot h-2 w-2 rounded-full bg-[#2d6a5b]"
          style={{ animationDelay: '160ms' }}
        />
        <span
          className="typing-dot h-2 w-2 rounded-full bg-[#2d6a5b]"
          style={{ animationDelay: '320ms' }}
        />
      </div>
    </div>
  );
}
