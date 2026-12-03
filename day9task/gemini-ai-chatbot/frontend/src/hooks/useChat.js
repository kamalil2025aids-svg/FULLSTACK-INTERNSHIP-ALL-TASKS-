import { useContext } from 'react';
import { ChatContext } from '@/context/ChatContext';

/**
 * Custom hook to access global chat state and actions from ChatContext.
 */
export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider.');
  }
  return context;
}
