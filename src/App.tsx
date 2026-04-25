import { useState, useCallback, useRef } from 'react';
import AppNav from './components/AppNav';
import DocumentUpload from './components/DocumentUpload';
import ChatView from './components/ChatView';
import type { Document, ChatMessage, ChatSession } from './types';
import { generateId } from './utils/helpers';

export default function App() {
  const [document, setDocument] = useState<Document | null>(null);
  const [chatSession, setChatSession] = useState<ChatSession | null>(null);
  const [phase, setPhase] = useState<'upload' | 'chat'>('upload');
  const openFilePickerRef = useRef<(() => void) | null>(null);

  const clearForNewUpload = useCallback(() => {
    setDocument(null);
    setChatSession(null);
    setPhase('upload');
  }, []);

  const applyDocument = useCallback((doc: Document | null) => {
    setDocument(doc);
    if (doc?.status === 'ready') {
      setChatSession({
        id: generateId(),
        documentId: doc.id,
        documentName: doc.name,
        messages: [],
        createdAt: new Date(),
      });
      setPhase('chat');
    } else if (!doc || doc.status === 'error') {
      setChatSession(null);
    }
  }, []);

  const handleRegisterFileOpen = useCallback((open: () => void) => {
    openFilePickerRef.current = open;
  }, []);

  const handleSendMessage = useCallback(
    (sessionId: string, message: ChatMessage) => {
      setChatSession((prev) => {
        if (!prev || prev.id !== sessionId) return prev;
        return { ...prev, messages: [...prev.messages, message] };
      });
    },
    []
  );

  const handlePickDocument = useCallback(() => {
    openFilePickerRef.current?.();
  }, []);

  return (
    <div className="flex flex-col h-screen min-h-0 overflow-hidden bg-[#f4f4f5]">
      <AppNav
        onPickDocument={handlePickDocument}
        onNewDocument={clearForNewUpload}
        isChatPhase={phase === 'chat'}
      />

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {phase === 'upload' ? (
          <DocumentUpload
            document={document}
            onDocumentChange={applyDocument}
            onClearForNewUpload={clearForNewUpload}
            onRegisterFileOpen={handleRegisterFileOpen}
          />
        ) : (
          <ChatView
            session={chatSession}
            onSendMessage={handleSendMessage}
            onNewDocument={clearForNewUpload}
          />
        )}
      </div>
    </div>
  );
}
