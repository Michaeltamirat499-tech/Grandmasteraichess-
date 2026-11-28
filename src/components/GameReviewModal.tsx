import React, { useState, useMemo, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { GameReviewResult, MoveEvaluation, GMCoach } from '../types';
import { performGameReview } from '../utils/gameReview';
import { ChessBoard } from './ChessBoard';
import { PieceTheme } from '../utils/chessPieces';
import { soundEffects } from '../utils/sound';
import {
  X,
  Award,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle,
  BarChart2,
  Brain,
  Quote,
  TrendingUp,
} from 'lucide-react';

interface GameReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  moveHistory: string[];
  whitePlayerName: string;
  blackPlayerName: string;
  whiteRating?: number;
  blackRating?: number;
  coach: GMCoach;
  pieceTheme?: PieceTheme;
}

export const GameReviewModal: React.FC<GameReviewModalProps> = ({
  isOpen,
  onClose,
  moveHistory,
  whitePlayerName,
  blackPlayerName,
  whiteRating = 1500,
  blackRating = 1500,
  coach,
  pieceTheme = 'neo',
}) => {
  const [currentPly, setCurrentPly] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'moves' | 'key_moments' | 'stats'>('moves');

  // Compute game review
  const reviewResult: GameReviewResult = useMemo(() => {
    return performGameReview(moveHistory, coach.id);
  }, [moveHistory, coach.id]);

  // Replay board at currentPly
  const currentBoardGame = useMemo(() => {
    const g = new Chess();
    for (let i = 0; i < currentPly && i < moveHistory.length; i++) {
      try {
        g.move(moveHistory[i]);
      } catch {
        break;
      }
    }
    return g;
  }, [currentPly, moveHistory]);

  const currentMoveEval: MoveEvaluation | null = useMemo(() => {
    if (currentPly === 0 || currentPly > reviewResult.moves.length) return null;
    return reviewResult.moves[currentPly - 1];
  }, [currentPly, reviewResult]);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentPly((prev) => {
        if (prev >= moveHistory.length) {
          setIsPlaying(false);
          return prev;
        }
        soundEffects.playMove();
        return prev + 1;
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [isPlaying, moveHistory.length]);

  if (!isOpen) return null;

  const getBadgeForClassification = (classification: string) => {
    switch (classification) {
      case 'brilliant':
        return { label: 'Brilliant !!', bg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40', icon: '💎' };
      case 'great':
        return { label: 'Great !', bg: 'bg-blue-500/20 text-blue-300 border-blue-500/40', icon: '⭐' };
      case 'best':
        return { label: 'Best', bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: '🎯' };
      case 'good':
        return { label: 'Good', bg: 'bg-slate-700/40 text-slate-200 border-slate-600/40', icon: '✅' };
      case 'book':
        return { label: 'Book', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: '📖' };
      case 'inaccuracy':
        return { label: 'Inaccuracy ?', bg: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40', icon: '⚠️' };
      case 'mistake':
        return { label: 'Mistake ??', bg: 'bg-orange-500/20 text-orange-300 border-orange-500/40', icon: '❓' };
      case 'blunder':
        return { label: 'Blunder ???', bg: 'bg-red-500/20 text-red-300 border-red-500/40', icon: '💥' };
      default:
        return { label: 'Normal', bg: 'bg-slate-800 text-slate-300 border-slate-700', icon: '♟' };
    }
  };

  const badge = currentMoveEval ? getBadgeForClassification(currentMoveEval.classification) : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 font-display">
                  Deep Game Review & Move Accuracy
                </h2>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {reviewResult.openingName || 'Standard Match'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Move-by-move tactical classification, accuracy scoring, and Grandmaster evaluation.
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

        {/* Accuracy Comparison Banner */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/40 border-b border-slate-800 grid grid-cols-2 gap-4">
          {/* White Accuracy */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-white border border-slate-400" />
              <div>
                <div className="font-bold text-xs sm:text-sm text-slate-200 truncate max-w-[120px] sm:max-w-[180px]">
                  {whitePlayerName}
                </div>
                <div className="text-[10px] font-mono text-slate-400">{whiteRating} Elo</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
                {reviewResult.whiteAccuracy}%
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Accuracy</span>
            </div>
          </div>

          {/* Black Accuracy */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-slate-950 border border-slate-600" />
              <div>
                <div className="font-bold text-xs sm:text-sm text-slate-200 truncate max-w-[120px] sm:max-w-[180px]">
                  {blackPlayerName}
                </div>
                <div className="text-[10px] font-mono text-slate-400">{blackRating} Elo</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl sm:text-2xl font-black font-mono text-cyan-400">
                {reviewResult.blackAccuracy}%
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Accuracy</span>
            </div>
          </div>
        </div>

        {/* Main Review Layout */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto flex-1 items-start">
          {/* Left Column: Board & Step Controls */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-[460px]">
              <ChessBoard
                game={currentBoardGame}
                onMove={() => false}
                orientation="w"
                interactive={false}
                lastMove={
                  currentMoveEval?.from && currentMoveEval?.to
                    ? { from: currentMoveEval.from, to: currentMoveEval.to }
                    : null
                }
                pieceTheme={pieceTheme}
                boardTheme="wood"
                showCoordinates={true}
              />
            </div>

            {/* Stepper Navigation Controls */}
            <div className="w-full max-w-[460px] mt-3 flex items-center justify-between p-2 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPly(0)}
                  disabled={currentPly === 0}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="First move"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPly((p) => Math.max(0, p - 1))}
                  disabled={currentPly === 0}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="Previous move"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1 cursor-pointer transition-all shadow-md"
                  title={isPlaying ? 'Pause auto-replay' : 'Auto-play review'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span className="text-xs">{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  onClick={() => setCurrentPly((p) => Math.min(moveHistory.length, p + 1))}
                  disabled={currentPly >= moveHistory.length}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="Next move"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs font-mono font-bold text-slate-300 pr-2">
                Move {currentPly > 0 ? Math.ceil(currentPly / 2) : 0} of {Math.ceil(moveHistory.length / 2)}
                <span className="text-slate-500 ml-1">({currentPly}/{moveHistory.length} ply)</span>
              </div>
            </div>

            {/* Eval Bar Flow Chart */}
            <div className="w-full max-w-[460px] mt-3">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-400 mb-1">
                <span>Eval: {currentMoveEval ? currentMoveEval.evaluationDisplay : '0.0'}</span>
                <span>Evaluation Timeline</span>
              </div>
              <div className="h-6 w-full bg-slate-950 rounded-xl overflow-hidden flex items-center gap-0.5 px-1 border border-slate-800">
                {reviewResult.evalHistory.map((item, idx) => {
                  const clamped = Math.max(-5, Math.min(5, item.score));
                  const heightPct = Math.round(50 + (clamped / 5) * 45);
                  const isCurrent = idx === currentPly;

                  return (
                    <div
                      key={idx}
                      onClick={() => setCurrentPly(idx)}
                      className={`flex-1 h-full flex flex-col justify-center items-center cursor-pointer transition-all ${
                        isCurrent ? 'bg-amber-400/40 ring-1 ring-amber-400' : 'hover:bg-slate-800'
                      }`}
                      title={`Move #${item.moveNumber} (${item.turn === 'w' ? 'White' : 'Black'}): ${item.display}`}
                    >
                      <div
                        className={`w-full rounded-sm transition-all ${
                          item.score >= 0 ? 'bg-emerald-400' : 'bg-cyan-500'
                        }`}
                        style={{ height: `${Math.max(15, heightPct * 0.7)}%` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Move Evaluation, Coach Verdict & Classification */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Active Move Detail Card */}
            {currentMoveEval ? (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-base text-slate-100">
                      {Math.ceil(currentMoveEval.ply / 2)}. {currentMoveEval.turn === 'b' ? '...' : ''}
                      {currentMoveEval.san}
                    </span>
                    {badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} flex items-center gap-1`}>
                        <span>{badge.icon}</span>
                        <span>{badge.label}</span>
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {currentMoveEval.evaluationDisplay}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentMoveEval.explanation}
                </p>

                {currentMoveEval.bestAlternativeSan && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-xs flex items-center justify-between text-slate-400">
                    <span>Engine Alternative:</span>
                    <span className="font-mono font-bold text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                      {currentMoveEval.bestAlternativeSan}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 text-center">
                Click Play or select a move below to review each tactical decision.
              </div>
            )}

            {/* Grandmaster Coach Verdict */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950 to-amber-950/20 border border-amber-500/30">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-xl">{coach.avatar}</span>
                <div>
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1">
                    <span>{coach.name}</span>
                    <span className="text-[10px] px-1 rounded bg-red-600 text-white font-extrabold">GM</span>
                  </div>
                  <p className="text-[10px] text-slate-400">{coach.tagline}</p>
                </div>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed italic">
                "{reviewResult.coachSummary}"
              </p>
            </div>

            {/* Tabs for Move List vs Key Moments vs Move Classification Stats */}
            <div className="flex gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab('moves')}
                className={`flex-1 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                  activeTab === 'moves' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Moves ({reviewResult.moves.length})
              </button>
              <button
                onClick={() => setActiveTab('key_moments')}
                className={`flex-1 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                  activeTab === 'key_moments' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Key Moments ({reviewResult.keyMoments.length})
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`flex-1 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                  activeTab === 'stats' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Stats Grid
              </button>
            </div>

            {/* Tab: All Moves List */}
            {activeTab === 'moves' && (
              <div className="p-2 rounded-2xl bg-slate-950/60 border border-slate-800 max-h-56 overflow-y-auto space-y-1">
                {reviewResult.moves.map((m) => {
                  const mBadge = getBadgeForClassification(m.classification);
                  const isSelected = m.ply === currentPly;

                  return (
                    <div
                      key={m.ply}
                      onClick={() => {
                        setCurrentPly(m.ply);
                        soundEffects.playMove();
                      }}
                      className={`p-2 rounded-xl flex items-center justify-between text-xs cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-amber-500/20 border border-amber-500/40 text-amber-200'
                          : 'bg-slate-900/60 hover:bg-slate-850 text-slate-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-slate-500 w-8">{Math.ceil(m.ply / 2)}.</span>
                        <span className="font-bold text-slate-200">{m.san}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded border ${mBadge.bg}`}>
                          {mBadge.icon} {mBadge.label}
                        </span>
                      </div>
                      <span className="font-mono text-cyan-300 font-bold">{m.evaluationDisplay}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab: Key Moments */}
            {activeTab === 'key_moments' && (
              <div className="p-2 rounded-2xl bg-slate-950/60 border border-slate-800 max-h-56 overflow-y-auto space-y-1.5">
                {reviewResult.keyMoments.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No major blunders or critical turning points detected. Smooth technical play!
                  </p>
                ) : (
                  reviewResult.keyMoments.map((ply) => {
                    const m = reviewResult.moves[ply - 1];
                    if (!m) return null;
                    const mBadge = getBadgeForClassification(m.classification);

                    return (
                      <div
                        key={ply}
                        onClick={() => {
                          setCurrentPly(ply);
                          soundEffects.playMove();
                        }}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-bold text-xs text-slate-200">
                            Move {Math.ceil(ply / 2)}: {m.san}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${mBadge.bg}`}>
                            {mBadge.icon} {mBadge.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">{m.explanation}</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab: Move Classification Breakdown Grid */}
            {activeTab === 'stats' && (
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Category</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 font-bold text-slate-200">
                    White
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 font-bold text-slate-200">
                    Black
                  </div>

                  {/* Brilliant */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-cyan-300 font-semibold">
                    <span>💎 Brilliant</span>
                  </div>
                  <div className="p-1.5 font-mono font-bold text-cyan-400">{reviewResult.whiteStats.brilliant}</div>
                  <div className="p-1.5 font-mono font-bold text-cyan-400">{reviewResult.blackStats.brilliant}</div>

                  {/* Best */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-emerald-300 font-semibold">
                    <span>🎯 Best</span>
                  </div>
                  <div className="p-1.5 font-mono font-bold text-emerald-400">{reviewResult.whiteStats.best}</div>
                  <div className="p-1.5 font-mono font-bold text-emerald-400">{reviewResult.blackStats.best}</div>

                  {/* Good */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-slate-300 font-semibold">
                    <span>✅ Good</span>
                  </div>
                  <div className="p-1.5 font-mono text-slate-300">{reviewResult.whiteStats.good}</div>
                  <div className="p-1.5 font-mono text-slate-300">{reviewResult.blackStats.good}</div>

                  {/* Inaccuracy */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-yellow-400 font-semibold">
                    <span>⚠️ Inaccuracy</span>
                  </div>
                  <div className="p-1.5 font-mono text-yellow-400">{reviewResult.whiteStats.inaccuracy}</div>
                  <div className="p-1.5 font-mono text-yellow-400">{reviewResult.blackStats.inaccuracy}</div>

                  {/* Mistake */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-orange-400 font-semibold">
                    <span>❓ Mistake</span>
                  </div>
                  <div className="p-1.5 font-mono text-orange-400">{reviewResult.whiteStats.mistake}</div>
                  <div className="p-1.5 font-mono text-orange-400">{reviewResult.blackStats.mistake}</div>

                  {/* Blunder */}
                  <div className="p-1.5 text-left flex items-center gap-1.5 text-red-400 font-semibold">
                    <span>💥 Blunder</span>
                  </div>
                  <div className="p-1.5 font-mono font-bold text-red-400">{reviewResult.whiteStats.blunder}</div>
                  <div className="p-1.5 font-mono font-bold text-red-400">{reviewResult.blackStats.blunder}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
