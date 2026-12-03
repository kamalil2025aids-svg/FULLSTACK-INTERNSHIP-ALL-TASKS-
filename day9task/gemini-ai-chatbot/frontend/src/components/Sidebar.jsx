import {
  MessageSquare,
  PanelLeftClose,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

function SidebarContent({ onCloseMobile }) {
  const {
    chatHistory,
    currentConversation,
    isLoading,
    newChat,
    selectConversation,
    deleteConversation,
    clearChat,
    clearAllHistory,
    toggleSidebar,
  } = useChat();

  return (
    <div className="flex h-full w-[260px] flex-col border-r border-[#d4c8b4] bg-[#e4dac8] text-[#3a3128]">
      {/* Top branding + collapse/close buttons */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#b7d4ca] bg-[#dfece7] text-[#245649]">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#2b241d]">Nova AI</span>
        </div>

        {/* Desktop collapse */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="hidden h-8 w-8 text-[#5c5146] hover:bg-[#d8ccb8] hover:text-[#2b241d] md:inline-flex"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Close sidebar</TooltipContent>
        </Tooltip>

        {/* Mobile close */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCloseMobile}
          className="h-8 w-8 text-[#5c5146] hover:bg-[#d8ccb8] hover:text-[#2b241d] md:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 pb-3 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={newChat}
          disabled={isLoading}
          className="w-full justify-start gap-2.5 rounded-xl border-[#cfc2ac] bg-[#f6f1e7] px-3 py-2.5 text-sm font-medium text-[#2b241d] shadow-sm hover:bg-[#ede5d6]"
        >
          <Plus className="h-4 w-4 text-[#2d6a5b]" />
          <span>New Chat</span>
        </Button>
      </div>

      <Separator />

      {/* Recent Chats Section */}
      <div className="flex min-h-0 flex-1 flex-col pt-3">
        <p className="px-4 pb-2 text-xs font-medium uppercase tracking-wider text-[#6a5f53]">
          Recent Chats
        </p>

        <ScrollArea className="flex-1 px-2">
          {chatHistory.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-[#6a5f53]">
              No recent conversations yet. Start a new chat below.
            </div>
          ) : (
            <div className="space-y-1 pb-3">
              {chatHistory.map((conv) => {
                const isActive = currentConversation?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={cn(
                      'group flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm transition-colors',
                      isActive
                        ? 'border border-[#cfc2ac] bg-[#f6f1e7] font-medium text-[#2b241d] shadow-sm'
                        : 'text-[#4e4338] hover:bg-[#dad0be] hover:text-[#2b241d]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => selectConversation(conv.id)}
                      disabled={isLoading}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <MessageSquare
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-[#2d6a5b]' : 'text-[#7c7063]'
                        )}
                      />
                      <span className="truncate">{conv.title}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id);
                      }}
                      disabled={isLoading}
                      aria-label={`Delete ${conv.title}`}
                      className="rounded p-1 text-[#7c7063] opacity-0 transition-opacity hover:bg-[#cfc2ac] hover:text-[#2b241d] group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      <Separator />

      {/* Bottom Settings Option */}
      <div className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start gap-2.5 rounded-xl px-3 py-2 text-sm text-[#3a3128] hover:bg-[#dad0be] hover:text-[#2b241d]"
            >
              <Settings className="h-4 w-4 text-[#5c5146]" />
              <span>Settings</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuLabel>Chat Settings</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={clearChat}
              disabled={!currentConversation || isLoading}
            >
              <Trash2 className="h-4 w-4 text-[#6a5f53]" />
              <span>Clear current chat</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={clearAllHistory}
              disabled={chatHistory.length === 0 || isLoading}
              className="text-[#9e3324] focus:bg-[#f2dfdc] focus:text-[#84281b]"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear all chat history</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { isSidebarOpen, isMobileSidebarOpen, closeMobileSidebar } = useChat();

  return (
    <>
      {/* Desktop fixed-width collapsible sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 transition-all duration-200 md:block',
          isSidebarOpen ? 'w-[260px]' : 'w-0 overflow-hidden'
        )}
      >
        <SidebarContent onCloseMobile={closeMobileSidebar} />
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#2b241d]/30 backdrop-blur-[1px]"
            onClick={closeMobileSidebar}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">
            <SidebarContent onCloseMobile={closeMobileSidebar} />
          </aside>
        </div>
      )}
    </>
  );
}
