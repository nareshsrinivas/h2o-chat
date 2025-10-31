import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { getChatResponse } from './lib/gemini';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { GlassWater as WaterDrop } from 'lucide-react';
import { Session } from '@supabase/supabase-js';

interface Message {
  id: number;
  content: string;
  isBot: boolean;
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      // Load the last conversation's messages
      const loadMessages = async () => {
        const { data: conversation } = await supabase
          .from('conversations')
          .select('id')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (conversation) {
          const { data: messages } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conversation.id)
            .order('created_at', { ascending: true });

          if (messages) {
            setMessages(messages.map(msg => ({
              id: Date.now(),
              content: msg.content,
              isBot: !msg.is_user
            })));
          }
        }
      };

      loadMessages();
    }
  }, [session]);

  const handleSendMessage = async (content: string) => {
    if (isLoading) return;

    const newUserMessage = {
      id: Date.now(),
      content,
      isBot: false,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await getChatResponse(content);
      const newBotMessage = {
        id: Date.now() + 1,
        content: response,
        isBot: true,
      };
      setMessages((prev) => [...prev, newBotMessage]);
    } catch (error) {
      console.error('Error getting response:', error);
      setError('Failed to get response from the AI. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <div className="flex items-center justify-center mb-6">
            <WaterDrop size={40} className="text-blue-600" />
            <h1 className="text-2xl font-bold ml-2">Water Management Assistant</h1>
          </div>
          <div className="space-y-4">
            <button
              onClick={async () => {
                const { error } = await supabase.auth.signInWithPassword({
                  email: 'guest@example.com',
                  password: 'guest123'
                });
                if (error) setError(error.message);
              }}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Sign in as Guest
            </button>
            {error && <p className="text-red-500 text-center">{error}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b p-4 flex items-center justify-between">
            <div className="flex items-center">
              <WaterDrop size={24} className="text-blue-600" />
              <h1 className="text-xl font-semibold ml-2">Water Management Assistant</h1>
            </div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              Sign Out
            </button>
          </div>
          
          <div className="h-[600px] overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message.content}
                isBot={message.isBot}
              />
            ))}
            {isLoading && (
              <div className="flex justify-center">
                <div className="animate-pulse text-gray-400">Processing...</div>
              </div>
            )}
            {error && (
              <div className="text-red-500 text-center p-2">
                {error}
              </div>
            )}
          </div>

          <div className="border-t p-4">
            <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;