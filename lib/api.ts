import type { SSEEvent } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

/**
 * Streams a RAG chat response from the backend as Server-Sent Events.
 * Yields typed SSEEvent objects: citations first, then text deltas, then done.
 *
 * The number of sources retrieved is controlled by the RAG_N_RESULTS env var
 * on the server — the frontend does not override it.
 */
export async function* streamChat(message: string): AsyncGenerator<SSEEvent> {
  const res = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  if (!res.ok) {
    throw new Error(`Error del servidor: ${res.status} ${res.statusText}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      const line = part.trim();
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as SSEEvent;
        } catch {
          // Skip malformed events silently.
        }
      }
    }
  }
}
