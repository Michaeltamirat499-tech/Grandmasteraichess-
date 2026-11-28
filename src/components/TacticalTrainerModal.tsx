import React, { useState, useEffect, useMemo } from 'react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { ChessPuzzle, PuzzleTheme, GMCoach } from '../types';
import { CHESS_PUZZLES } from '../data/puzzles';
import { GM_COACHES } from '../data/coaches';
import { ChessBoard } from './ChessBoard';
import { soundEffects } from '../utils/sound';
import { PieceTheme } from '../utils/chessPieces';
import { PuzzleRushView } from './PuzzleRushView';
import { TacticalPrimerView } from './TacticalPrimerView';
import confetti from 'canvas-confetti';
import {
  X,
  Target,
  Trophy,
  Flame,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  Award,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Zap,
} from 'lucide-react';

export type TacticalModalTab = 'trainer' | 'rush' | 'primer';

export interface TacticalTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  coach?: GMCoach;
  pieceTheme?: PieceTheme;
  userRating?: number;
  initialMode?: TacticalModalTab;
}

export const TacticalTrainerModal: React.FC<TacticalTrainerModalProps> = ({
  isOpen,
  onClose,
  coach = GM_COACHES[0],
  pieceTheme = 'neo',
  userRating = 1500,
  initialMode = 'trainer',
}) => {
  const [activeTab, setActiveTab] = useState<TacticalModalTab>(initialMode);

  // Sync tab if initialMode prop changes when opening
  useEffect(() => {
    if (isOpen && initialMode) {
      setActiveTab(initialMode);
    }
  }, [isOpen, initialMode]);

  // Trainer state
  const [selectedTheme, setSelectedTheme] = useState<PuzzleTheme>('all');
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState<number>(0);
  const [puzzleGame, setPuzzleGame] = useState<Chess>(new Chess());
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(0); // index in solutionMoves
  const [puzzleStatus, setPuzzleStatus] = useState<'solving' | 'correct' | 'failed'>('solving');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [puzzleRating, setPuzzleRating] = useState<number>(() => {
    const saved = localStorage.getItem('gm_chess_puzzle_rating');
    return saved ? parseInt(saved, 10) : userRating;
  });
  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem('gm_chess_puzzle_streak');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [lastMoveHighlight, setLastMoveHighlight] = useState<{ from: string; to: string } | null>(null);

  // Filtered puzzle list
  const filteredPuzzles = useMemo(() => {
    if (selectedTheme === 'all') return CHESS_PUZZLES;
    if (selectedTheme === 'daily') return CHESS_PUZZLES.slice(0, 1);
    return CHESS_PUZZLES.filter(
      (p) => p.theme === selectedTheme || (selectedTheme === 'fork' && (p.theme === 'fork' || p.theme === 'skewer'))
    );
  }, [selectedTheme]);

  const currentPuzzle: ChessPuzzle = filteredPuzzles[currentPuzzleIndex] || CHESS_PUZZLES[0];

  // Initialize puzzle board when current puzzle changes
  useEffect(() => {
    if (!isOpen || !currentPuzzle) return;

    try {
      const g = new Chess(currentPuzzle.fen);
      setPuzzleGame(g);
      setCurrentMoveIndex(0);
      setPuzzleStatus('solving');
      setFeedbackMessage('');
      setShowHint(false);
      setShowSolution(false);
      setLastMoveHighlight(
        currentPuzzle.initialMove
          ? { from: currentPuzzle.initialMove.from, to: currentPuzzle.initialMove.to }
          : null
      );
    } catch {
      // Fallback
    }
  }, [currentPuzzle, isOpen]);

  if (!isOpen) return null;

  const handlePuzzleMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (puzzleStatus !== 'solving') return false;

    const testGame = new Chess(puzzleGame.fen());
    let move: any = null;
    try {
      move = testGame.move({ from, to, promotion: promotion || 'q' });
    } catch {
      soundEffects.playIllegal();
      return false;
    }

    if (!move) {
      soundEffects.playIllegal();
      return false;
    }

    const expectedSan = currentPuzzle.solutionMoves[currentMoveIndex];

    // Check if the played move matches the expected solution SAN
    if (move.san === expectedSan) {
      // Correct user move!
      if (testGame.inCheck()) {
        soundEffects.playCheck();
      } else if (move.captured) {
        soundEffects.playCapture();
      } else {
        soundEffects.playMove();
      }

      setPuzzleGame(testGame);
      setLastMoveHighlight({ from, to });

      const nextMoveIndex = currentMoveIndex + 1;

      // Check if puzzle is fully solved
      if (nextMoveIndex >= currentPuzzle.solutionMoves.length) {
        // Complete victory!
        soundEffects.playVictory();
        confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
        setPuzzleStatus('correct');
        setFeedbackMessage('Brilliant! Tactical motif executed to perfection.');

        const newRating = puzzleRating + 15;
        const newStreak = streak + 1;
        setPuzzleRating(newRating);
        setStreak(newStreak);
        localStorage.setItem('gm_chess_puzzle_rating', newRating.toString());
        localStorage.setItem('gm_chess_puzzle_streak', newStreak.toString());
      } else {
        // Opponent auto-reply move
        setCurrentMoveIndex(nextMoveIndex);
        setFeedbackMessage('Correct! Looking for the follow-up...');

        setTimeout(() => {
          try {
            const opponentMoveSan = currentPuzzle.solutionMoves[nextMoveIndex];
            const updatedWithReply = new Chess(testGame.fen());
            const replyMove = updatedWithReply.move(opponentMoveSan);
            if (replyMove) {
              if (updatedWithReply.inCheck()) {
                soundEffects.playCheck();
              } else if (replyMove.captured) {
                soundEffects.playCapture();
              } else {
                soundEffects.playMove();
              }
              setPuzzleGame(updatedWithReply);
              setLastMoveHighlight({ from: replyMove.from, to: replyMove.to });
              setCurrentMoveIndex(nextMoveIndex + 1);
            }
          } catch (e) {
            console.error('Error executing opponent solution move:', e);
          }
        }, 400);
      }

      return true;
    } else {
      // Incorrect move
      soundEffects.playIllegal();
      setPuzzleStatus('failed');
      setFeedbackMessage(`Incorrect move ${move.san}. Re-evaluate tactical patterns and candidate moves!`);
      const newStreak = 0;
      setStreak(newStreak);
      localStorage.setItem('gm_chess_puzzle_streak', '0');
      return false;
    }
  };

  const handleRetry = () => {
    try {
      const g = new Chess(currentPuzzle.fen);
      setPuzzleGame(g);
      setCurrentMoveIndex(0);
      setPuzzleStatus('solving');
      setFeedbackMessage('');
      setShowHint(false);
      setShowSolution(false);
    } catch {}
  };

  const handleNextPuzzle = () => {
    if (currentPuzzleIndex < filteredPuzzles.length - 1) {
      setCurrentPuzzleIndex((prev) => prev + 1);
    } else {
      setCurrentPuzzleIndex(0);
    }
  };

  const handlePrevPuzzle = () => {
    if (currentPuzzleIndex > 0) {
      setCurrentPuzzleIndex((prev) => prev - 1);
    } else {
      setCurrentPuzzleIndex(filteredPuzzles.length - 1);
    }
  };

  const themesList: { id: PuzzleTheme; label: string }[] = [
    { id: 'all', label: 'All Puzzles' },
    { id: 'daily', label: 'Daily Puzzle' },
    { id: 'mate_in_2', label: 'Mate in 2' },
    { id: 'mate_in_3', label: 'Mate in 3' },
    { id: 'pin', label: 'Pin Motifs' },
    { id: 'fork', label: 'Forks & Skewers' },
    { id: 'queen_sacrifice', label: 'Queen Sacrifices' },
    { id: 'deflection', label: 'Deflection' },
    { id: 'mate_in_1', label: 'Mate in 1' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header & Mode Selector */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20 shrink-0">
              {activeTab === 'rush' ? (
                <Flame className="w-5 h-5 fill-slate-950" />
              ) : activeTab === 'primer' ? (
                <BookOpen className="w-5 h-5" />
              ) : (
                <Target className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 font-display">
                  Tactics & Puzzle Arena
                </h2>
                {activeTab === 'rush' && (
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-orange-400 fill-orange-400" />
                    <span>Speed Rush</span>
                  </span>
                )}
                {activeTab === 'primer' && (
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-cyan-400" />
                    <span>Master Primer</span>
                  </span>
                )}
                {activeTab === 'trainer' && (
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {currentPuzzle.themeLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Sharpen calculation, rapid pattern recognition, and core tactical concepts.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5">
            {/* User Puzzle Rating & Streak */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold font-mono">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>{puzzleRating} Elo</span>
              </div>
              <div className="w-px h-4 bg-slate-700" />
              <div className="flex items-center gap-1 text-orange-400 font-bold font-mono">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{streak} Streak</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Navigation Tabs */}
        <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('rush')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'rush'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-md shadow-orange-500/20'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Flame className={`w-4 h-4 ${activeTab === 'rush' ? 'fill-slate-950' : 'text-orange-400'}`} />
            <span>Puzzle Rush</span>
          </button>

          <button
            onClick={() => setActiveTab('trainer')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'trainer'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Daily & Themes</span>
          </button>

          <button
            onClick={() => setActiveTab('primer')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'primer'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Tactical Primer</span>
          </button>
        </div>

        {/* Tab 1: Puzzle Rush */}
        {activeTab === 'rush' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col justify-center">
            <PuzzleRushView pieceTheme={pieceTheme} />
          </div>
        )}

        {/* Tab 2: Tactical Primer Handbook */}
        {activeTab === 'primer' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1">
            <TacticalPrimerView
              pieceTheme={pieceTheme}
              onPracticePuzzle={(puzzleId) => {
                setActiveTab('trainer');
                const pIndex = filteredPuzzles.findIndex((p) => p.id === puzzleId);
                if (pIndex >= 0) {
                  setCurrentPuzzleIndex(pIndex);
                }
              }}
            />
          </div>
        )}

        {/* Tab 3: Daily & Themed Tactical Trainer */}
        {activeTab === 'trainer' && (
          <>
            {/* Theme Pill Filter Bar */}
            <div className="px-4 py-2 bg-slate-950/40 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {themesList.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTheme(t.id);
                    setCurrentPuzzleIndex(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTheme === t.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Main Content: Board on Left, Tactical Dashboard on Right */}
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto flex-1 items-start">
              {/* Chessboard Column */}
              <div className="lg:col-span-7 flex flex-col items-center">
                <div className="w-full max-w-[460px]">
                  <ChessBoard
                    game={puzzleGame}
                    onMove={handlePuzzleMove}
                    orientation={currentPuzzle.turn}
                    interactive={puzzleStatus === 'solving'}
                    lastMove={lastMoveHighlight}
                    pieceTheme={pieceTheme}
                    boardTheme="wood"
                    showCoordinates={true}
                  />
                </div>

                {/* Turn Indicator */}
                <div className="w-full max-w-[460px] mt-3 flex items-center justify-between px-3 py-2 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-slate-200">
                    <span
                      className={`w-3 h-3 rounded-full border border-slate-600 ${
                        currentPuzzle.turn === 'w' ? 'bg-white' : 'bg-slate-900'
                      }`}
                    />
                    {currentPuzzle.turn === 'w' ? 'White to move' : 'Black to move'}
                  </span>
                  <span className="font-mono text-slate-400">
                    Puzzle {currentPuzzleIndex + 1} of {filteredPuzzles.length}
                  </span>
                </div>
              </div>

              {/* Tactical Trainer Controls & Explanations */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {/* Puzzle Title Card */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>
                      Rating: <strong className="text-amber-400">{currentPuzzle.rating}</strong>
                    </span>
                    <span className="text-slate-400">{currentPuzzle.source || 'Tactical Archive'}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-100 font-display">
                    {currentPuzzle.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Find the decisive winning line. Calculate all candidate moves before playing!
                  </p>
                </div>

                {/* Status & Feedback Card */}
                {puzzleStatus === 'correct' && (
                  <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 flex items-start gap-3 animate-in fade-in">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-emerald-300">Puzzle Solved! (+15 Rating)</h4>
                      <p className="text-xs text-emerald-200/90 mt-0.5 leading-relaxed">
                        {currentPuzzle.explanation}
                      </p>
                    </div>
                  </div>
                )}

                {puzzleStatus === 'failed' && (
                  <div className="p-4 rounded-2xl bg-red-950/50 border border-red-500/50 text-red-200 flex items-start gap-3 animate-in fade-in">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-red-300">Incorrect Move</h4>
                      <p className="text-xs text-red-200/90 mt-0.5 leading-relaxed">
                        {feedbackMessage ||
                          'That move does not lead to a decisive advantage. Reset and reconsider your plan.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Grandmaster Coach Mentor Advice */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 to-amber-950/20 border border-amber-500/30 text-xs">
                  <div className="flex items-center gap-2 mb-1.5 text-amber-400 font-bold">
                    <span className="text-base">{coach.avatar}</span>
                    <span>{coach.name}'s Tactical Insight</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed italic">"{coach.evaluationFocus}"</p>
                </div>

                {/* Hint & Solution Toggles */}
                {showHint && (
                  <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 text-xs text-cyan-200 animate-in fade-in">
                    <strong className="text-cyan-300">Hint:</strong> {currentPuzzle.hint}
                  </div>
                )}

                {showSolution && (
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 font-mono animate-in fade-in">
                    <strong className="text-amber-300">Full Solution Line:</strong>{' '}
                    {currentPuzzle.solutionMoves.join(' ')}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {puzzleStatus === 'failed' && (
                    <button
                      onClick={handleRetry}
                      className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Try Again</span>
                    </button>
                  )}

                  {puzzleStatus === 'correct' && (
                    <button
                      onClick={handleNextPuzzle}
                      className="flex-1 py-2.5 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      <span>Next Puzzle</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => setShowHint(true)}
                    disabled={showHint}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-cyan-400" />
                    <span>Hint</span>
                  </button>

                  <button
                    onClick={() => setShowSolution(!showSolution)}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-amber-400" />
                    <span>{showSolution ? 'Hide Solution' : 'Solution'}</span>
                  </button>
                </div>

                {/* Navigation Pagers */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                  <button
                    onClick={handlePrevPuzzle}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <span className="font-mono text-slate-400">
                    #{currentPuzzleIndex + 1}
                  </span>
                  <button
                    onClick={handleNextPuzzle}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
