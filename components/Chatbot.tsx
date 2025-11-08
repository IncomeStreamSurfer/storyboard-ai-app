
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';

interface ChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onToggle, messages, onSendMessage }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isSending, setIsSending] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isSending) {
        setIsSending(true);
        await onSendMessage(input);
        setInput('');
        setIsSending(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-5 right-5 z-50 transition-transform transform ${isOpen ? 'scale-0' : 'scale-100'}`}>
        <button
          onClick={onToggle}
          className="bg-elegant-700 text-elegant-50 rounded-full p-4 shadow-xl hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 transition-all duration-300 hover:shadow-2xl"
          aria-label="Open chat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      </div>

      <div className={`fixed bottom-5 right-5 z-50 w-full max-w-sm h-[70vh] flex flex-col bg-elegant-50 rounded-3xl shadow-2xl transition-all duration-300 ease-in-out border border-elegant-300 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
        <div className="flex items-center justify-between p-4 bg-elegant-200 rounded-t-3xl border-b border-elegant-300">
          <h3 className="text-lg font-bold text-elegant-900">AI Assistant</h3>
          <button onClick={onToggle} className="text-elegant-600 hover:text-elegant-900 transition-colors" aria-label="Close chat">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl shadow-sm ${msg.sender === 'user' ? 'bg-elegant-700 text-elegant-50 rounded-br-none' : 'bg-elegant-200 text-elegant-900 rounded-bl-none'}`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="p-4 border-t border-elegant-300">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-white border-2 border-elegant-300 rounded-full py-2 px-4 text-elegant-900 focus:outline-none focus:ring-2 focus:ring-elegant-500 transition-all"
              disabled={isSending}
            />
            <button type="submit" className="bg-elegant-700 text-elegant-50 px-6 py-2 rounded-full hover:bg-elegant-800 disabled:bg-elegant-400 shadow-md hover:shadow-lg transition-all duration-300" disabled={isSending}>
              Send
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
