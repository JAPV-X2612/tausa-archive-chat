'use client';

import { useCallback, useState } from 'react';
import ChatWindow from '@/components/ChatWindow';
import MessageInput from '@/components/MessageInput';
import { streamChat } from '@/lib/api';
import type { ChatMessage } from '@/lib/types';

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleSubmit = useCallback(
    async (userMessage: string) => {
      if (isStreaming) return;
      setIsStreaming(true);

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: userMessage,
      };

      const assistantId = crypto.randomUUID();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);

      try {
        for await (const event of streamChat(userMessage)) {
          if (event.type === 'citations') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, citations: event.sources } : m,
              ),
            );
          } else if (event.type === 'text') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + event.delta }
                  : m,
              ),
            );
          } else if (event.type === 'done') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, isStreaming: false } : m,
              ),
            );
          } else if (event.type === 'error') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: `Error: ${event.message}`, isStreaming: false }
                  : m,
              ),
            );
          }
        }
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    'No se pudo conectar con el servidor. Verifica que el backend esté activo.',
                  isStreaming: false,
                }
              : m,
          ),
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming],
  );

  return (
    <div className="flex h-screen flex-col bg-stone-50">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-stone-200 bg-white px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 text-amber-700"
          >
            <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
          </svg>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-stone-900">
            Archivo Municipal de Tausa
          </h1>
          <p className="text-xs text-stone-500">Cundinamarca, Colombia · 1925–1954</p>
        </div>
      </header>

      {/* Messages */}
      <ChatWindow messages={messages} onExampleClick={handleSubmit} />

      {/* Input */}
      <MessageInput onSubmit={handleSubmit} disabled={isStreaming} />
    </div>
  );
}
