import React, { useState, useEffect } from 'react';
import { SavedMatch, GMCoach } from '../types';
import {
  X,
  History,
  Trophy,
  Play,
  FileText,
  Trash2,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Calendar,
  Clock,
  Award,
} from 'lucide-react';

interface MatchHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: SavedMatch[];
  onReviewMatch: (match: SavedMatch) => void;
  onDeleteMatch: (id: string) => void;
  onOpenPgn: (match: SavedMatch) => void;
}

export const MatchHistoryModal: React.FC<MatchHistoryModalProps> = ({
  isOpen,
  onClose,
  matches,
  onReviewMatch,
  onDeleteMatch,
  onOpenPgn,
}) => {
  const [filter, setFilter] = useState<'all' | 'win' | 'loss' | 'draw'>('all');

  if (!isOpen) return null;

  const filteredMatches = matches.filter((m) => {
    if (filter === 'all') return true;
    return m.winner === filter;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 font-display">
                Match History & Replays
              </h2>
              <p className="text-xs text-slate-400">
                Review completed games, analyze tactical key moments, and export PGN records.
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

        {/* Filter Bar */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Matches ({matches.length})
            </button>
            <button
              onClick={() => setFilter('win')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'win' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Victories ({matches.filter((m) => m.winner === 'win').length})
            </button>
            <button
              onClick={() => setFilter('loss')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'loss' ? 'bg-red-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Defeats ({matches.filter((m) => m.winner === 'loss').length})
            </button>
            <button
              onClick={() => setFilter('draw')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'draw' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Draws ({matches.filter((m) => m.winner === 'draw').length})
            </button>
          </div>

          <span className="text-xs font-mono text-slate-400">
            {filteredMatches.length} games recorded
          </span>
        </div>

        {/* Matches List */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3">
          {filteredMatches.length === 0 ? (
            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
              <History className="w-12 h-12 text-slate-600 mb-3" />
              <p className="font-semibold text-sm text-slate-300">No matches found in this category.</p>
              <p className="text-xs text-slate-500 mt-1">Play an offline bot match or online game to record replays!</p>
            </div>
          ) : (
            filteredMatches.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                {/* Match Information */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                    {m.winner === 'win' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : m.winner === 'loss' ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : (
                      <MinusCircle className="w-5 h-5 text-blue-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-slate-100">
                        {m.white.name} ({m.white.rating}) vs {m.black.name} ({m.black.rating})
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          m.winner === 'win'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : m.winner === 'loss'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        }`}
                      >
                        {m.result} • {m.winner?.toUpperCase() || 'FINISH'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {m.openingName ? `${m.openingName} • ` : ''}
                      {m.reason}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {m.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {m.timeControl}
                      </span>
                      <span>{Math.ceil(m.moves.length / 2)} moves</span>
                      {m.whiteAccuracy && (
                        <span className="text-emerald-400 font-bold">
                          Acc: W {m.whiteAccuracy}% / B {m.blackAccuracy}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Match Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => onReviewMatch(m)}
                    className="flex-1 sm:flex-none px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                    title="Open interactive Game Review"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Review Game</span>
                  </button>

                  <button
                    onClick={() => onOpenPgn(m)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer border border-slate-700"
                    title="Export PGN"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteMatch(m.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-red-900/40 text-slate-400 hover:text-red-400 transition-colors cursor-pointer border border-slate-700"
                    title="Delete match"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
