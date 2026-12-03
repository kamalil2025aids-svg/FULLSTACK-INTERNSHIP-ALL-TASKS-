import { Menu, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function Header() {
  const {
    messages,
    isLoading,
    isSidebarOpen,
    toggleSidebar,
    toggleMobileSidebar,
    newChat,
    clearChat,
  } = useChat();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#d4c8b4] bg-[#eae1d1] px-3 sm:px-5">
      <div className="flex items-center gap-2">
        {/* Mobile sidebar trigger */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleMobileSidebar}
          className="text-[#4e4338] hover:bg-[#ded3c0] hover:text-[#2b241d] md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Desktop sidebar reopen button when collapsed */}
        {!isSidebarOpen && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="hidden text-[#4e4338] hover:bg-[#ded3c0] hover:text-[#2b241d] md:inline-flex"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Open sidebar</TooltipContent>
          </Tooltip>
        )}

        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#b7d4ca] bg-[#dfece7] text-[#245649]">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <h1 className="text-sm font-semibold tracking-tight text-[#2b241d] sm:text-base">
            Nova AI
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {messages.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearChat}
                disabled={isLoading}
                className="h-8 gap-1.5 text-xs text-[#5c5146] hover:bg-[#ded3c0] hover:text-[#2b241d]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear chat</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Clear current conversation</TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={newChat}
              disabled={isLoading}
              className="h-8 gap-1.5 border-[#cfc2ac] bg-[#f6f1e7] text-xs text-[#2b241d] hover:bg-[#e8dfd0]"
            >
              <Plus className="h-3.5 w-3.5 text-[#2d6a5b]" />
              <span>New Chat</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Start a new conversation</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
