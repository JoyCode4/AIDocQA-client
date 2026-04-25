import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  FileText,
  MessageSquareText,
  ArrowLeft,
  FilePlus2,
} from 'lucide-react';
import type { ChatMessage, ChatSession } from '../types';
import { apiUrl } from '../utils/api';
import { generateId } from '../utils/helpers';

interface ChatViewProps {
  session: ChatSession | null;
  onSendMessage: (sessionId: string, message: ChatMessage) => void;
  onNewDocument: () => void;
}

export default function ChatView({
  session,
  onSendMessage,
  onNewDocument,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || !session || isTyping) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
      documentId: session.documentId,
    };

    onSendMessage(session.id, userMessage);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsTyping(true);

    const history = session.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    fetch(apiUrl('/generate_answer'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: userMessage.content,
        document_id: session.documentId,
        history,
      }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          detail?: string | { msg: string }[];
          data?: string;
        };
        if (!res.ok) {
          const d = data.detail;
          const msg =
            typeof d === 'string'
              ? d
              : Array.isArray(d)
                ? d.map((x) => x.msg).join(', ')
                : 'Request failed';
          const aiMessage: ChatMessage = {
            id: generateId(),
            role: 'assistant',
            content: msg,
            timestamp: new Date(),
            documentId: session.documentId,
          };
          onSendMessage(session.id, aiMessage);
          return;
        }
        const aiMessage: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content:
            typeof data.data === 'string'
              ? data.data
              : 'No answer returned.',
          timestamp: new Date(),
          documentId: session.documentId,
        };
        onSendMessage(session.id, aiMessage);
      })
      .catch(() => {
        const aiMessage: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content:
            'Could not reach the server. Make sure the API is running on port 8000.',
          timestamp: new Date(),
          documentId: session.documentId,
        };
        onSendMessage(session.id, aiMessage);
      })
      .finally(() => setIsTyping(false));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  };

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-[#f4f4f5]">
        <div className="text-center max-w-md animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-slate-200 mb-5 shadow-sm">
            <MessageSquareText size={28} className="text-slate-400" />
          </div>
          <h2 className="text-lg font-semibold text-[#0f172a] mb-2">
            No active chat
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Upload a document to start.
          </p>
          <button
            type="button"
            onClick={onNewDocument}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] text-white text-sm font-medium px-4 py-2.5 hover:bg-[#1e293b] transition-colors"
          >
            <ArrowLeft size={16} />
            Back to upload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#f4f4f5]">
      <div className="shrink-0 border-b border-slate-200/90 bg-white px-4 sm:px-6 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onNewDocument}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] transition-colors shrink-0"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">Upload</span>
        </button>
        <div className="h-4 w-px bg-slate-200 hidden sm:block" />
        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
          <FileText size={16} className="text-[#0f172a]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#0f172a] truncate">
            {session.documentName}
          </p>
          <p className="text-[11px] text-slate-400">
            {session.messages.length} message
            {session.messages.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onNewDocument}
          className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-sky-600 hover:text-sky-700 shrink-0"
        >
          <FilePlus2 size={16} />
          Another document
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {session.messages.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Bot size={22} className="text-[#0f172a]" />
              </div>
              <p className="text-sm font-medium text-slate-600">
                Ask anything about this document
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Answers use your uploaded file as context
              </p>
            </div>
          )}

          {session.messages.map((msg, i) => (
            <div
              key={msg.id}
              className={`flex gap-3 animate-fade-in-up ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-[#0f172a] flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={14} className="text-white" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#0f172a] text-white rounded-br-md'
                    : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-md'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <p
                  className={`text-[10px] mt-2 ${
                    msg.role === 'user' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User size={14} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-lg bg-[#0f172a] flex items-center justify-center shrink-0 mt-0.5">
                <Bot size={14} className="text-white" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-md px-4 py-3.5 shadow-sm">
                <div className="flex gap-1.5 items-center h-4">
                  <span className="w-2 h-2 bg-slate-400 rounded-full dot-pulse-1" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full dot-pulse-2" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full dot-pulse-3" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-200/90 bg-white p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-2 focus-within:border-slate-300 focus-within:ring-1 focus-within:ring-slate-200 transition-shadow">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                autoResize(e.target);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about this document…"
              rows={1}
              className="flex-1 bg-transparent resize-none text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none py-2.5 px-3 max-h-[150px] leading-relaxed"
              style={{ minHeight: '44px' }}
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="p-3 rounded-lg bg-[#0f172a] text-white hover:bg-[#1e293b] disabled:bg-slate-200 disabled:text-slate-400 transition-colors shrink-0"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-2">
            Enter to send · Shift+Enter for a new line
          </p>
        </div>
      </div>
    </div>
  );
}
