import React, { useState, useRef, useEffect } from 'react';
import { X, MessageSquare, Plus, Trash2, ChevronLeft, Send, Loader2 } from 'lucide-react';
import { useAIChat } from '../../contexts/AIChatContext';

const AIChatModal: React.FC = () => {
  const {
    isChatOpen,
    closeChat,
    chatSessions,
    currentChatId,
    switchToChat,
    createNewChat,
    deleteChat,
    currentMessages,
    sendMessage,
    isLoading,
    isTyping,
    quickSuggestions
  } = useAIChat();
  
  const [message, setMessage] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isTyping]);
  
  // Focus input when chat opens
  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isChatOpen, currentChatId]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    const msg = message;
    setMessage('');
    await sendMessage(msg);
  };
  
  const handleNewChat = async () => {
    await createNewChat();
    setMessage('');
  };
  
  const handleQuickSuggestion = async (suggestion: string) => {
    setMessage(suggestion);
    // Small delay to allow the input to update
    setTimeout(() => {
      document.getElementById('chat-input')?.focus();
    }, 0);
  };
  
  if (!isChatOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={closeChat}></div>
      
      <div className="absolute inset-y-0 right-0 flex max-w-full">
        <div className="relative w-screen max-w-md">
          <div className="flex h-full flex-col bg-white shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-3">
              <div className="flex items-center">
                <button
                  type="button"
                  className="mr-2 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-500 md:hidden"
                  onClick={() => setShowSidebar(!showSidebar)}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h2 className="text-lg font-medium text-gray-900">AI Assistant</h2>
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                  onClick={handleNewChat}
                >
                  <Plus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  className="ml-2 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                  onClick={closeChat}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="flex h-full overflow-hidden">
              {/* Sidebar */}
              <div className={`${showSidebar ? 'flex' : 'hidden'} w-64 flex-shrink-0 flex-col border-r border-gray-200 bg-gray-50 md:flex`}>
                <div className="flex-1 overflow-y-auto p-4">
                  <button
                    onClick={handleNewChat}
                    className="mb-4 flex w-full items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    New Chat
                  </button>
                  
                  <div className="space-y-1">
                    {chatSessions.map((chat) => (
                      <div
                        key={chat.id}
                        className={`group flex items-center justify-between rounded-md p-2 text-sm ${currentChatId === chat.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
                      >
                        <button
                          onClick={() => switchToChat(chat.id)}
                          className="flex-1 truncate text-left"
                        >
                          <MessageSquare className="mr-2 inline-block h-4 w-4" />
                          {chat.title}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm('Are you sure you want to delete this chat?')) {
                              deleteChat(chat.id);
                            }
                          }}
                          className="invisible rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-red-500 group-hover:visible"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="border-t border-gray-200 p-4">
                  <div className="text-xs text-gray-500">
                    AI Assistant may produce inaccurate information. Verify important details.
                  </div>
                </div>
              </div>
              
              {/* Main Chat Area */}
              <div className="flex flex-1 flex-col overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4">
                  {currentMessages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">
                      <MessageSquare className="mb-4 h-12 w-12 text-gray-300" />
                      <h3 className="mb-1 text-lg font-medium text-gray-900">How can I help you today?</h3>
                      <p className="mb-6 max-w-md">Ask me anything about appointments, symptoms, medications, or general health information.</p>
                      
                      <div className="grid w-full max-w-md grid-cols-1 gap-3">
                        {quickSuggestions.slice(0, 4).map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleQuickSuggestion(suggestion)}
                            className="rounded-lg border border-gray-200 bg-white p-3 text-left text-sm text-gray-700 shadow-sm hover:bg-gray-50"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {currentMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-lg px-4 py-2 ${
                              msg.sender === 'user'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {msg.content}
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex items-center space-x-2">
                          <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></div>
                          <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '0.2s' }}></div>
                          <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
                
                {/* Input Area */}
                <div className="border-t border-gray-200 p-4">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      ref={inputRef}
                      id="chat-input"
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={!message.trim() || isLoading}
                      className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Send className="h-5 w-5" />
                      )}
                    </button>
                  </form>
                  
                  {!message && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {quickSuggestions.slice(0, 3).map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuickSuggestion(suggestion)}
                          className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatModal;
