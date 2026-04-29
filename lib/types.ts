export type MessageRole = 'user' | 'assistant';

export interface SourceCitation {
  document_title: string;
  page_number: number;
  excerpt: string;
  distance: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  citations?: SourceCitation[];
  isStreaming?: boolean;
}

export type SSEEvent =
  | { type: 'citations'; sources: SourceCitation[] }
  | { type: 'text'; delta: string }
  | { type: 'done' }
  | { type: 'error'; message: string };
