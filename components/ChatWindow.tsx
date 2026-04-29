'use client';

import { useEffect, useRef } from 'react';
import Message from './Message';
import type { ChatMessage } from '@/lib/types';

// ---------------------------------------------------------------------------
// Example queries shown in the empty state
// ---------------------------------------------------------------------------

const EXAMPLE_QUERIES = [
  '¿Quién administraba las salinas de Tausa en 1935?',
  '¿Qué actos firmó el alcalde en 1933?',
  '¿Quiénes se posesionaron como funcionarios entre 1925 y 1928?',
];

interface ChatWindowProps {
  messages: ChatMessage[];
  onExampleClick: (query: string) => void;
}

export default function ChatWindow({ messages, onExampleClick }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages change.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-7 w-7 text-amber-700"
          >
            <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-stone-800">
            Archivo Municipal de Tausa
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Consulta los documentos históricos de 1925 a 1954
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full max-w-sm">
          {EXAMPLE_QUERIES.map((q) => (
            <button
              key={q}
              onClick={() => onExampleClick(q)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-left text-sm text-stone-600 shadow-sm transition hover:border-amber-300 hover:bg-amber-50 hover:text-stone-800"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 chat-scroll">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
