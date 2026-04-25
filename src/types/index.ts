export interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  pages?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  documentId?: string;
}

export interface ChatSession {
  id: string;
  documentId: string;
  documentName: string;
  messages: ChatMessage[];
  createdAt: Date;
}
