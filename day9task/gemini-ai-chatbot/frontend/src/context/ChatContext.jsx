import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { sendChatMessage } from '@/services/chatService';

const STORAGE_KEY = 'gemini_ai_chatbot_history_v1';

export const ChatContext = createContext(null);

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createConversationTitle(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 38) return cleaned;
  return `${cleaned.slice(0, 38)}...`;
}

function loadStoredHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ChatProvider({ children }) {
  const [chatHistory, setChatHistory] = useState(loadStoredHistory);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Persist chat history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [chatHistory]);

  const currentConversation = useMemo(
    () => chatHistory.find((conv) => conv.id === currentConversationId) || null,
    [chatHistory, currentConversationId]
  );

  const messages = useMemo(
    () => currentConversation?.messages || [],
    [currentConversation]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const newChat = useCallback(() => {
    if (isLoading) return;
    setCurrentConversationId(null);
    setInputMessage('');
    setError(null);
    setIsMobileSidebarOpen(false);
  }, [isLoading]);

  const selectConversation = useCallback(
    (conversationId) => {
      if (isLoading) return;
      setCurrentConversationId(conversationId);
      setError(null);
      setIsMobileSidebarOpen(false);
    },
    [isLoading]
  );

  const deleteConversation = useCallback(
    (conversationId) => {
      if (isLoading) return;
      setChatHistory((prev) => prev.filter((conv) => conv.id !== conversationId));
      if (currentConversationId === conversationId) {
        setCurrentConversationId(null);
        setError(null);
      }
    },
    [currentConversationId, isLoading]
  );

  const clearChat = useCallback(() => {
    if (isLoading) return;
    if (currentConversationId) {
      setChatHistory((prev) => prev.filter((conv) => conv.id !== currentConversationId));
      setCurrentConversationId(null);
    }
    setInputMessage('');
    setError(null);
  }, [currentConversationId, isLoading]);

  const clearAllHistory = useCallback(() => {
    if (isLoading) return;
    setChatHistory([]);
    setCurrentConversationId(null);
    setInputMessage('');
    setError(null);
    setIsMobileSidebarOpen(false);
  }, [isLoading]);

  const sendMessage = useCallback(
    async (overrideText) => {
      if (isLoading) return;

      const rawText = typeof overrideText === 'string' ? overrideText : inputMessage;
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const isFromInput = typeof overrideText !== 'string';
      const priorMessages = currentConversation?.messages || [];
      const isNewConversation = !currentConversation;
      const targetId = currentConversation?.id || generateId();

      const userMessage = {
        id: generateId(),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      setError(null);
      setIsLoading(true);
      if (isFromInput) {
        setInputMessage('');
      }

      if (isNewConversation) {
        const newConv = {
          id: targetId,
          title: createConversationTitle(trimmed),
          messages: [userMessage],
          updatedAt: new Date().toISOString(),
        };
        setChatHistory((prev) => [newConv, ...prev]);
        setCurrentConversationId(targetId);
      } else {
        setChatHistory((prev) =>
          prev.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  messages: [...conv.messages, userMessage],
                  updatedAt: new Date().toISOString(),
                }
              : conv
          )
        );
      }

      try {
        const reply = await sendChatMessage(trimmed, priorMessages);

        const assistantMessage = {
          id: generateId(),
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
        };

        setChatHistory((prev) =>
          prev.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  messages: [...conv.messages, assistantMessage],
                  updatedAt: new Date().toISOString(),
                }
              : conv
          )
        );
      } catch (err) {
        // Roll back the optimistic user message and restore the input on failure
        if (isNewConversation) {
          setChatHistory((prev) => prev.filter((conv) => conv.id !== targetId));
          setCurrentConversationId(null);
        } else {
          setChatHistory((prev) =>
            prev.map((conv) =>
              conv.id === targetId
                ? {
                    ...conv,
                    messages: conv.messages.filter((msg) => msg.id !== userMessage.id),
                  }
                : conv
            )
          );
        }

        setInputMessage((prev) => (prev.trim().length > 0 ? prev : trimmed));
        setError(err?.message || 'Failed to get a response from Nova AI.');
      } finally {
        setIsLoading(false);
      }
    },
    [currentConversation, inputMessage, isLoading]
  );

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const toggleMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen((prev) => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      messages,
      inputMessage,
      setInputMessage,
      isLoading,
      error,
      clearError,
      chatHistory,
      currentConversation,
      sendMessage,
      newChat,
      clearChat,
      selectConversation,
      deleteConversation,
      clearAllHistory,
      isSidebarOpen,
      toggleSidebar,
      isMobileSidebarOpen,
      toggleMobileSidebar,
      closeMobileSidebar,
    }),
    [
      messages,
      inputMessage,
      isLoading,
      error,
      clearError,
      chatHistory,
      currentConversation,
      sendMessage,
      newChat,
      clearChat,
      selectConversation,
      deleteConversation,
      clearAllHistory,
      isSidebarOpen,
      toggleSidebar,
      isMobileSidebarOpen,
      toggleMobileSidebar,
      closeMobileSidebar,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
