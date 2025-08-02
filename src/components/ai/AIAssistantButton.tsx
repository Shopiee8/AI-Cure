import React, { useState } from 'react';
import { MessageSquare, X, Loader2 } from 'lucide-react';
import { useAIChat } from '../../contexts/AIChatContext';

const AIAssistantButton: React.FC = () => {
  const { isChatOpen, toggleChat, isLoading } = useAIChat();
  const [isHovered, setIsHovered] = useState(false);
  
  const handleClick = () => {
    toggleChat();
  };
  
  return (
    <>
      <button
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative flex h-10 w-10 items-center justify-center rounded-full ${isChatOpen ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
        aria-label="AI Assistant"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : isChatOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageSquare className="h-5 w-5" />
        )}
        
        {/* Tooltip */}
        {!isChatOpen && isHovered && (
          <div className="absolute right-full top-1/2 mr-2 -translate-y-1/2 transform whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white">
            AI Assistant
          </div>
        )}
        
        {/* Notification dot */}
        {!isChatOpen && (
          <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-blue-500"></span>
        )}
      </button>
    </>
  );
};

export default AIAssistantButton;
