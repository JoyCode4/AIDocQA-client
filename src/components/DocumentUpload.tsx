import { useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  CloudUpload,
  Loader2,
  AlertCircle,
  Plus,
  Shield,
  Zap,
  Sparkles,
} from 'lucide-react';
import type { Document } from '../types';
import { apiUrl } from '../utils/api';
import { ACCEPT_MAP } from '../utils/helpers';

interface DocumentUploadProps {
  document: Document | null;
  onDocumentChange: (doc: Document | null) => void;
  onClearForNewUpload: () => void;
  onRegisterFileOpen: (open: () => void) => void;
}

export default function DocumentUpload({
  document,
  onDocumentChange,
  onClearForNewUpload,
  onRegisterFileOpen,
}: DocumentUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      onClearForNewUpload();

      const id = crypto.randomUUID();
      const doc: Document = {
        id,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date(),
        status: 'uploading',
      };
      onDocumentChange(doc);

      const form = new FormData();
      form.append('file', file);
      form.append('document_id', id);

      fetch(apiUrl('/upload'), { method: 'POST', body: form })
        .then(async (res) => {
          const data = (await res.json().catch(() => ({}))) as {
            detail?: string | { msg: string }[];
            pages?: number;
          };
          if (!res.ok) {
            const d = data.detail;
            const msg =
              typeof d === 'string'
                ? d
                : Array.isArray(d)
                  ? d.map((x) => x.msg).join(', ')
                  : 'Upload failed';
            console.error(msg);
            onDocumentChange({ ...doc, status: 'error' });
            return;
          }
          onDocumentChange({
            ...doc,
            status: 'ready',
            pages:
              typeof data.pages === 'number' ? data.pages : undefined,
          });
        })
        .catch(() => {
          onDocumentChange({ ...doc, status: 'error' });
        });
    },
    [onDocumentChange, onClearForNewUpload]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPT_MAP,
    multiple: false,
    disabled: document?.status === 'uploading',
  });

  useEffect(() => {
    onRegisterFileOpen(() => open());
  }, [open, onRegisterFileOpen]);

  const busy = document?.status === 'uploading';
  const failed = document?.status === 'error';

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0f172a] leading-tight tracking-tight">
            Your documents,{' '}
            <span className="text-sky-600">now with AI.</span>
          </h1>
          <p className="mt-4 text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            Instantly analyze, summarize, and query complex PDF documents with
            our high-performance AI Assistant.
          </p>
        </div>

        <div
          {...getRootProps()}
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 bg-white/80 ${
            isDragActive
              ? 'border-sky-400 bg-sky-50/50 scale-[1.01]'
              : 'border-slate-300/90 hover:border-slate-400'
          } ${busy ? 'pointer-events-none opacity-95' : 'cursor-pointer'}`}
        >
          <input {...getInputProps()} />

          <div className="px-6 py-12 sm:py-16 lg:py-20 flex flex-col items-center text-center">
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-5 border border-slate-200 bg-slate-50 ${
                isDragActive ? 'ring-2 ring-sky-200' : ''
              }`}
            >
              {busy ? (
                <Loader2 className="w-7 h-7 text-[#0f172a] animate-spin" />
              ) : failed ? (
                <AlertCircle className="w-7 h-7 text-red-500" />
              ) : (
                <CloudUpload className="w-7 h-7 text-[#0f172a]" strokeWidth={1.5} />
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-[#0f172a] mb-2">
              {busy
                ? 'Processing your document…'
                : failed
                  ? 'Something went wrong'
                  : 'Upload your document to start chatting'}
            </h2>
            <p className="text-sm text-slate-500 mb-8 max-w-md">
              {busy
                ? 'Indexing and preparing answers. This may take a moment.'
                : failed
                  ? 'Please try again with a PDF, DOCX, or TXT file.'
                  : 'Drop your PDF, DOCX or TXT file here or use the button below.'}
            </p>

            {!busy && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  open();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] text-white text-sm font-medium px-5 py-3 hover:bg-[#1e293b] transition-colors shadow-md"
              >
                <Plus size={18} strokeWidth={2.5} />
                Select File
              </button>
            )}

            {failed && document && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearForNewUpload();
                }}
                className="mt-4 text-sm font-medium text-sky-600 hover:text-sky-700"
              >
                Try again
              </button>
            )}
          </div>
        </div>

        <div
          id="how-it-works"
          className="grid sm:grid-cols-3 gap-8 sm:gap-6 mt-14 sm:mt-20 pt-10 border-t border-slate-200/80"
        >
          {[
            {
              icon: Shield,
              title: 'Privacy First',
              text: 'Your documents are encrypted and never used for training without consent.',
            },
            {
              icon: Zap,
              title: 'Instant Insight',
              text: 'Process long documents quickly with advanced vector search.',
            },
            {
              icon: Sparkles,
              title: 'AI Synthesis',
              text: 'Go beyond search—get curated answers grounded in your text.',
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="text-center sm:text-left">
              <div className="inline-flex w-10 h-10 rounded-xl bg-sky-50 text-sky-600 items-center justify-center mb-3">
                <Icon size={20} strokeWidth={1.75} />
              </div>
              <h3 className="font-semibold text-[#0f172a] text-sm mb-1.5">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <footer className="shrink-0 border-t border-slate-200/80 bg-white/60 mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider">
          <p>© {new Date().getFullYear()} DocuChat AI. Intelligence through clarity.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-600 transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-slate-600 transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-slate-600 transition-colors">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
