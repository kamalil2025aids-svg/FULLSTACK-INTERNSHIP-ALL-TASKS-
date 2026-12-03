import { ChatProvider } from '@/context/ChatContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { ChatWindow } from '@/components/ChatWindow';
import { ChatInput } from '@/components/ChatInput';

export default function App() {
  return (
    <ChatProvider>
      <TooltipProvider delayDuration={250}>
        <div className="flex h-dvh w-full overflow-hidden bg-[#efe8da] text-[#2b241d]">
          <Sidebar />
          <main className="flex min-w-0 flex-1 flex-col">
            <Header />
            <ChatWindow />
            <ChatInput />
          </main>
        </div>
      </TooltipProvider>
    </ChatProvider>
  );
}
