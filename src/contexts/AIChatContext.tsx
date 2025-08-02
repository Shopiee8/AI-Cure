import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { aiChatService } from '../services/firebase/aiChatService';
import type { ChatMessage, ChatSession } from '../services/firebase/aiChatService';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

interface AIChatContextType {
  // Chat Sessions
  chatSessions: ChatSession[];
  currentChatId: string | null;
  currentMessages: ChatMessage[];
  
  // UI State
  isChatOpen: boolean;
  isLoading: boolean;
  isTyping: boolean;
  
  // Actions
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  createNewChat: (title?: string) => Promise<string | null>;
  switchToChat: (chatId: string) => void;
  sendMessage: (message: string) => Promise<void>;
  clearCurrentChat: () => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  
  // Suggestions
  quickSuggestions: string[];
  getQuickSuggestions: (input: string) => Promise<string[]>;
}

const AIChatContext = createContext<AIChatContextType | undefined>(undefined);

interface AIChatProviderProps {
  children: ReactNode;
}

export const AIChatProvider: React.FC<AIChatProviderProps> = ({ children }) => {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [quickSuggestions, setQuickSuggestions] = useState<string[]>([
    "How can I schedule an appointment?",
    "What are the symptoms I should watch for?",
    "How do I prepare for my visit?",
    "What medications should I avoid?",
    "How can I access my health records?"
  ]);
  
  const { currentUser } = useAuth();

  // Subscribe to user's chat sessions
  useEffect(() => {
    if (!currentUser?.uid) {
      setChatSessions([]);
      return;
    }

    const unsubscribe = aiChatService.subscribeToUserChats(
      currentUser.uid,
      (chats) => {
        setChatSessions(chats);
        
        // If no current chat and we have chats, select the most recent one
        if (!currentChatId && chats.length > 0) {
          setCurrentChatId(chats[0].id);
        }
      }
    );

    return unsubscribe;
  }, [currentUser?.uid, currentChatId]);

  // Subscribe to messages for current chat
  useEffect(() => {
    if (!currentChatId) {
      setCurrentMessages([]);
      return;
    }

    const unsubscribe = aiChatService.subscribeToMessages(
      currentChatId,
      (messages) => {
        setCurrentMessages(messages);
        
        // Check if AI is typing (last message is from user and recent)
        if (messages.length > 0) {
          const lastMessage = messages[messages.length - 1];
          const isRecentUserMessage = lastMessage.sender === 'user' && 
            Date.now() - lastMessage.createdAt.toDate().getTime() < 5000;
          setIsTyping(isRecentUserMessage);
        } else {
          setIsTyping(false);
        }
      }
    );

    return unsubscribe;
  }, [currentChatId]);

  const openChat = (): void => {
    setIsChatOpen(true);
  };

  const closeChat = (): void => {
    setIsChatOpen(false);
  };

  const toggleChat = (): void => {
    setIsChatOpen(!isChatOpen);
  };

  const createNewChat = async (title?: string): Promise<string | null> => {
    if (!currentUser?.uid) {
      toast.error('Please log in to start a chat');
      return null;
    }

    setIsLoading(true);
    try {
      const chatId = await aiChatService.createChatSession(currentUser.uid, title);
      setCurrentChatId(chatId);
      setIsChatOpen(true);
      return chatId;
    } catch (error) {
      console.error('Error creating chat:', error);
      toast.error('Failed to create new chat');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const switchToChat = (chatId: string): void => {
    setCurrentChatId(chatId);
  };

  const sendMessage = async (message: string): Promise<void> => {
    if (!currentUser?.uid || !message.trim()) return;

    // Create new chat if none exists
    let chatId = currentChatId;
    if (!chatId) {
      chatId = await createNewChat();
      if (!chatId) return;
    }

    setIsLoading(true);
    setIsTyping(true);
    
    try {
      await aiChatService.sendMessage(chatId, currentUser.uid, message.trim());
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsLoading(false);
      // isTyping will be set to false by the message subscription
    }
  };

  const clearCurrentChat = async (): Promise<void> => {
    if (!currentChatId) return;

    setIsLoading(true);
    try {
      await aiChatService.clearChatMessages(currentChatId);
      toast.success('Chat cleared');
    } catch (error) {
      console.error('Error clearing chat:', error);
      toast.error('Failed to clear chat');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteChat = async (chatId: string): Promise<void> => {
    setIsLoading(true);
    try {
      await aiChatService.deleteChatSession(chatId);
      
      // If we deleted the current chat, switch to another or close
      if (chatId === currentChatId) {
        const remainingChats = chatSessions.filter(chat => chat.id !== chatId);
        if (remainingChats.length > 0) {
          setCurrentChatId(remainingChats[0].id);
        } else {
          setCurrentChatId(null);
          setIsChatOpen(false);
        }
      }
      
      toast.success('Chat deleted');
    } catch (error) {
      console.error('Error deleting chat:', error);
      toast.error('Failed to delete chat');
    } finally {
      setIsLoading(false);
    }
  };

  const getQuickSuggestions = async (input: string): Promise<string[]> => {
    try {
      const suggestions = await aiChatService.getQuickSuggestions(input);
      setQuickSuggestions(suggestions);
      return suggestions;
    } catch (error) {
      console.error('Error getting suggestions:', error);
      return quickSuggestions;
    }
  };

  const value: AIChatContextType = {
    // Chat Sessions
    chatSessions,
    currentChatId,
    currentMessages,
    
    // UI State
    isChatOpen,
    isLoading,
    isTyping,
    
    // Actions
    openChat,
    closeChat,
    toggleChat,
    createNewChat,
    switchToChat,
    sendMessage,
    clearCurrentChat,
    deleteChat,
    
    // Suggestions
    quickSuggestions,
    getQuickSuggestions
  };

  return (
    <AIChatContext.Provider value={value}>
      {children}
    </AIChatContext.Provider>
  );
};

export const useAIChat = (): AIChatContextType => {
  const context = useContext(AIChatContext);
  if (context === undefined) {
    throw new Error('useAIChat must be used within an AIChatProvider');
  }
  return context;
};

// Hook for quick AI assistance
export const useQuickAI = () => {
  const { sendMessage, createNewChat, openChat } = useAIChat();

  const askQuickQuestion = async (question: string): Promise<void> => {
    await createNewChat(`Quick: ${question.substring(0, 30)}...`);
    await sendMessage(question);
    openChat();
  };

  const getHealthAdvice = async (symptoms: string): Promise<void> => {
    const question = `I'm experiencing these symptoms: ${symptoms}. What should I know and what steps should I take?`;
    await askQuickQuestion(question);
  };

  const getAppointmentHelp = async (): Promise<void> => {
    const question = "I need help scheduling an appointment. What information do I need and how do I proceed?";
    await askQuickQuestion(question);
  };

  const getMedicationInfo = async (medication: string): Promise<void> => {
    const question = `Can you provide information about ${medication}? Including usage, side effects, and precautions.`;
    await askQuickQuestion(question);
  };

  return {
    askQuickQuestion,
    getHealthAdvice,
    getAppointmentHelp,
    getMedicationInfo
  };
};
