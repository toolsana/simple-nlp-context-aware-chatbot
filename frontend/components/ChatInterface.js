// frontend/components/ChatInterface.js
'use client';

import { useState, useRef, useEffect } from 'react';
import Message from './Message';

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userId] = useState(() => {
    // Generate unique user ID once and keep it for the session
    if (typeof window !== 'undefined') {
      let id = localStorage.getItem('chatUserId');
      if (!id) {
        id = 'user_' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('chatUserId', id);
      }
      return id;
    }
    return 'user_' + Math.random().toString(36).substring(2, 15);
  });
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSuggestionClick = async (suggestion) => {
    if (isLoading) return;

    const userMessageObj = {
      text: suggestion,
      isUser: true,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessageObj]);
    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: suggestion,
          userId: userId
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      const botMessageObj = {
        text: data.answer,
        isUser: false,
        timestamp: data.timestamp,
        metadata: {
          intent: data.intent,
          confidence: data.confidence,
          method: data.method
        },
        suggestions: data.suggestions,
        options: data.options
      };

      setMessages(prev => [...prev, botMessageObj]);

    } catch (error) {
      console.error('Error:', error);

      setMessages(prev => [...prev, {
        text: "Sorry, I'm having trouble connecting. Please make sure the backend server is running on port 3001.",
        isUser: false,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Send welcome message on mount
  useEffect(() => {
    setMessages([
      {
        text: "Hi! I'm the Coffee Shop assistant. I can help with questions about our hours, location, menu, and WiFi. What would you like to know?",
        isUser: false,
        timestamp: new Date().toISOString()
      }
    ]);
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    const userMessageObj = {
      text: userMessage,
      isUser: true,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessageObj]);
    setIsLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          userId: userId  // Send userId with each message
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      const botMessageObj = {
        text: data.answer,
        isUser: false,
        timestamp: data.timestamp,
        metadata: {
          intent: data.intent,
          confidence: data.confidence,
          method: data.method
        },
        suggestions: data.suggestions,
        options: data.options
      };

      setMessages(prev => [...prev, botMessageObj]);

    } catch (error) {
      console.error('Error:', error);

      setMessages(prev => [...prev, {
        text: "Sorry, I'm having trouble connecting. Please make sure the backend server is running on port 3001.",
        isUser: false,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-white shadow-lg">
      {/* Header */}
      <div className="bg-blue-600 text-white px-6 py-4 shadow-md">
        <h1 className="text-2xl font-bold">Coffee Shop Assistant</h1>
        <p className="text-sm text-blue-100">Ask me anything!</p>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50">
        {messages.map((msg, index) => (
          <Message
            key={index}
            text={msg.text}
            isUser={msg.isUser}
            timestamp={msg.timestamp}
            metadata={msg.metadata}
            suggestions={msg.suggestions}
            options={msg.options}
            onSuggestionClick={handleSuggestionClick}
          />
        ))}

        {isLoading && (
          <div className="flex justify-start mb-4">
            <div className="bg-gray-200 rounded-lg px-4 py-2 rounded-bl-none">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.1s]"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="border-t border-gray-200 px-6 py-4 bg-white">
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer transition-colors font-medium"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
