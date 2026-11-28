import React, { useState, useEffect } from 'react';
import { OpeningExplorerData, OpeningCandidateMove } from '../types';
import { fetchLiveOpeningExplorer } from '../utils/openingBook';
import { BookOpen, ChevronDown, ChevronUp, Sparkles, Trophy } from 'lucide-react';

interface OpeningExplorerHUDProps {
  currentFen: string;
  moveHistory: string[];
  onSelectCandidateMove?: (san: string) => void;
  onOpenFullExplorer?: () => void;
}

export const OpeningExplorerHUD: React.FC<OpeningExplorerHUDProps> = ({
  currentFen,
  moveHistory,
  onSelectCandidateMove,
  onOpenFullExplorer,
}) => {
  const [openingData, setOpeningData] = useState<OpeningExplorerData | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);

    fetchLiveOpeningExplorer(currentFen, moveHistory)
      .then((data) => {
        if (isCurrent) {
          setOpeningData(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [currentFen, moveHistory.length]);

  if (!openingData) return null;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800/90 rounded-2xl p-2.5 sm:p-3 mb-2.5 backdrop-blur-md shadow-lg transition-all">
      {/* Top Header: ECO code, Opening Name & Expand Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                {openingData.eco}
              </span>
              <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate">
                {openingData.name}
              </h4>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenFullExplorer && (
            <button
              onClick={onOpenFullExplorer}
              className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer hidden xs:inline-flex items-center gap-1"
              title="Open full opening library"
            >
              <Sparkles className="w-3 h-3" />
              <span>Book</span>
            </button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse Opening Stats' : 'Expand Opening Stats'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Master Win/Draw/Loss Tri-Color Bar */}
      <div className="mt-2">
        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-400 mb-1">
          <span className="text-slate-200">White {openingData.whiteWinPct}%</span>
          <span className="text-slate-400">Draw {openingData.drawPct}%</span>
          <span className="text-slate-300">Black {openingData.blackWinPct}%</span>
        </div>
        <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
          <div
            className="bg-slate-100 transition-all duration-300"
            style={{ width: `${openingData.whiteWinPct}%` }}
            title={`White wins: ${openingData.whiteWinPct}%`}
          />
          <div
            className="bg-slate-500 transition-all duration-300"
            style={{ width: `${openingData.drawPct}%` }}
            title={`Draws: ${openingData.drawPct}%`}
          />
          <div
            className="bg-slate-900 transition-all duration-300"
            style={{ width: `${openingData.blackWinPct}%` }}
            title={`Black wins: ${openingData.blackWinPct}%`}
          />
        </div>
      </div>

      {/* Candidate Moves Pill Selector */}
      {openingData.candidateMoves && openingData.candidateMoves.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Master Continuations
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {openingData.totalGames ? `${openingData.totalGames.toLocaleString()} GM games` : 'Theory'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {openingData.candidateMoves.slice(0, isExpanded ? 6 : 4).map((cand: OpeningCandidateMove, idx: number) => (
              <button
                key={idx}
                onClick={() => onSelectCandidateMove && onSelectCandidateMove(cand.san)}
                className="px-2 py-1 rounded-xl bg-slate-950/80 hover:bg-amber-500/20 border border-slate-800 hover:border-amber-500/40 text-xs font-semibold text-slate-200 hover:text-amber-300 transition-all flex items-center gap-1.5 cursor-pointer group"
                title={`Theoretical move ${cand.san}: White ${cand.whiteWins}% · Draw ${cand.draws}% · Black ${cand.blackWins}%`}
              >
                <span className="font-mono font-bold text-amber-400">{cand.san}</span>
                <span className="text-[9px] font-mono text-slate-400 group-hover:text-amber-200">
                  {cand.whiteWins}% / {cand.draws}% / {cand.blackWins}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed animate-in fade-in">
          <p>
            <strong className="text-slate-200">Theoretical Moves:</strong>{' '}
            <span className="font-mono text-amber-300">{openingData.moves || 'Initial position'}</span>
          </p>
          <p className="mt-1">
            Official FIDE and Master games statistics indexed from Master database. Click any continuation chip above to inspect tactical ideas.
          </p>
        </div>
      )}
    </div>
  );
};
