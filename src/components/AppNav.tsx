import { CircleHelp, FilePlus2 } from 'lucide-react';

interface AppNavProps {
  /** Opens the file picker when on the upload screen */
  onPickDocument?: () => void;
  /** Clears state and returns to upload (from chat) */
  onNewDocument: () => void;
  /** true = chat phase — show back-style new doc; upload phase still shows New to pick a file */
  isChatPhase: boolean;
}

export default function AppNav({
  onPickDocument,
  onNewDocument,
  isChatPhase,
}: AppNavProps) {
  const handleNewDocClick = () => {
    if (isChatPhase) {
      onNewDocument();
    } else {
      onPickDocument?.();
    }
  };

  return (
    <header className="shrink-0 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <span className="font-bold text-[#0f172a] text-base sm:text-lg tracking-tight truncate">
            Document AI
          </span>
          <button
            type="button"
            className="hidden sm:inline text-sm text-slate-500 hover:text-[#0f172a] transition-colors"
            onClick={() =>
              document
                .getElementById('how-it-works')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            How it works
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleNewDocClick}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] text-white text-sm font-medium px-3.5 py-2 sm:px-4 sm:py-2.5 hover:bg-[#1e293b] transition-colors shadow-sm"
          >
            <FilePlus2 size={16} strokeWidth={2} />
            <span className="hidden sm:inline">New Document</span>
            <span className="sm:hidden">New</span>
          </button>
          <button
            type="button"
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Help"
          >
            <CircleHelp size={20} strokeWidth={1.75} />
          </button>
          {/* <button
            type="button"
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Account"
          >
            <User size={20} strokeWidth={1.75} />
          </button> */}
        </div>
      </div>
    </header>
  );
}
