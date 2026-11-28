import React, { useState } from 'react';
import {
  Download,
  FolderArchive,
  Terminal,
  Copy,
  Check,
  X,
  FileCode,
  Globe,
  Database,
  ExternalLink,
  Shield,
  Server,
  Sparkles,
} from 'lucide-react';

interface ExportAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFen: string;
  moveCount: number;
}

export const ExportAppModal: React.FC<ExportAppModalProps> = ({
  isOpen,
  onClose,
  currentFen,
  moveCount,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const appUrl = window.location.origin;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 font-display flex items-center gap-2">
                Export Application
                <span className="text-[11px] font-sans px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Ready to Deploy
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Download the complete codebase, production build, or match records
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Section 1: 1-Click Codebase ZIP Download */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 border border-amber-500/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FolderArchive className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-slate-100">
                    Full Source Code Archive (.zip)
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                  Includes all React 19 components, Tailwind CSS styling, Express server, WAF security shield, chess engine, and assets.
                </p>
              </div>

              <a
                href="/api/export/zip"
                download="grandmaster-ai-chess.zip"
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 cursor-pointer whitespace-nowrap active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download Source ZIP</span>
              </a>
            </div>
          </div>

          {/* Section 2: Quick Export Options (PGN & FEN) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Matches Database PGN */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-bold text-slate-200">Export All Matches (PGN)</h4>
                </div>
                <p className="text-[11px] text-slate-400">
                  Export complete database of played games with moves and evaluations.
                </p>
              </div>
              <a
                href="/api/export/matches-pgn"
                download="all-matches.pgn"
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Matches PGN</span>
              </a>
            </div>

            {/* Current Position FEN */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileCode className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold text-slate-200">Current Position (FEN)</h4>
                </div>
                <p className="text-[11px] text-slate-400 truncate font-mono">
                  {currentFen}
                </p>
              </div>
              <button
                onClick={() => copyToClipboard(currentFen, 'fen')}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedKey === 'fen' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied FEN!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy FEN String</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Section 3: Self-Hosting & Running Instructions */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold text-slate-200">How to Run Locally or On Any Server</h4>
              </div>
              <button
                onClick={() =>
                  copyToClipboard(
                    `# 1. Unzip the project\nunzip grandmaster-ai-chess.zip\ncd grandmaster-ai-chess\n\n# 2. Install dependencies\nnpm install\n\n# 3. Start development server\nnpm run dev\n\n# Or build for production\nnpm run build\nnpm start`,
                    'commands'
                  )
                }
                className="text-[11px] font-semibold text-slate-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
              >
                {copiedKey === 'commands' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Commands</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-900 rounded-xl p-3 text-xs font-mono text-slate-300 border border-slate-800/80 space-y-1 overflow-x-auto">
              <div className="text-slate-500"># Install & run in seconds:</div>
              <div><span className="text-amber-400">$</span> npm install</div>
              <div><span className="text-amber-400">$</span> npm run dev</div>
              <div className="text-slate-500 pt-1"># Build standalone production bundle:</div>
              <div><span className="text-emerald-400">$</span> npm run build && npm start</div>
            </div>
          </div>

          {/* Section 4: Live Hosted URL */}
          <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-300">Live Hosted Applet</div>
                <div className="text-[11px] text-slate-500 truncate font-mono">{appUrl}</div>
              </div>
            </div>
            <button
              onClick={() => copyToClipboard(appUrl, 'url')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {copiedKey === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'url' ? 'Copied' : 'Copy URL'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Self-contained repository • Zero external cloud lock-in</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
