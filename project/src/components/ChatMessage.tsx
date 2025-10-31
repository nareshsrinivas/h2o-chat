import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: string;
  isBot: boolean;
}

export function ChatMessage({ message, isBot }: ChatMessageProps) {
  return (
    <div className={`flex gap-3 ${isBot ? 'bg-gray-50' : ''} p-4 rounded-lg`}>
      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-100">
        {isBot ? <Bot size={20} className="text-blue-600" /> : <User size={20} className="text-blue-600" />}
      </div>
      <div className="flex-1">
        <ReactMarkdown className="prose prose-sm max-w-none">
          {message}
        </ReactMarkdown>
      </div>
    </div>
  );
}