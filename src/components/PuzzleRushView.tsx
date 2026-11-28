import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { ChessPuzzle } from '../types';
import { CHESS_PUZZLES } from '../data/puzzles';
import { ChessBoard } from './ChessBoard';
import { PieceTheme } from '../utils/chessPieces';
import { soundEffects } from '../utils/sound';
import confetti from 'canvas-confetti';
import {
  Flame,
  Zap,
  Timer,
  Trophy,
  RotateCcw,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Heart,
  TrendingUp,
} from 'lucide-react';

export type RushDuration = '3min' | '5min' | 'survival';

interface PuzzleRushViewProps {
  pieceTheme?: PieceTheme;
}

export const PuzzleRushView: React.FC<PuzzleRushViewProps> = ({
  pieceTheme = 'neo',
}) => {
  // Rush state
  const [gameState, setGameState] = useState<'idle' | 'running' | 'gameover'>('idle');
  const [selectedDuration, setSelectedDuration] = useState<RushDuration>('3min');
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [score, setScore] = useState<number>(0);
  const [strikes, setStrikes] = useState<number>(0);
  const [maxStrikes] = useState<number>(3);
  const [puzzleQueueIndex, setPuzzleQueueIndex] = useState<number>(0);
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(0);
  const [strikeShake, setStrikeShake] = useState<boolean>(false);
  const [successFlash, setSuccessFlash] = useState<boolean>(false);

  // Statistics
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('gm_chess_rush_high_score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [totalAttempts, setTotalAttempts] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  // Progressive puzzle ladder: sorted by rating ascending
  const sortedPuzzles = useMemo(() => {
    return [...CHESS_PUZZLES].sort((a, b) => a.rating - b.rating);
  }, []);

  const currentPuzzle: ChessPuzzle = sortedPuzzles[puzzleQueueIndex % sortedPuzzles.length];
  const [boardGame, setBoardGame] = useState<Chess>(new Chess());

  const timerRef = useRef<any>(null);

  // Prepare puzzle on board
  useEffect(() => {
    if (gameState !== 'running' || !currentPuzzle) return;
    try {
      const g = new Chess(currentPuzzle.fen);
      setBoardGame(g);
      setCurrentMoveIndex(0);
    } catch {
      // Fallback
    }
  }, [puzzleQueueIndex, gameState, currentPuzzle]);

  // Timer loop
  useEffect(() => {
    if (gameState === 'running' && selectedDuration !== 'survival') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleGameOver('time');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, selectedDuration]);

  const handleStartRush = () => {
    setScore(0);
    setStrikes(0);
    setTotalAttempts(0);
    setPuzzleQueueIndex(0);
    setCurrentMoveIndex(0);
    setStrikeShake(false);
    setSuccessFlash(false);
    setStartTime(Date.now());

    if (selectedDuration === '3min') setTimeLeft(180);
    else if (selectedDuration === '5min') setTimeLeft(300);
    else setTimeLeft(0);

    setGameState('running');
    soundEffects.playGameStart();
  };

  const handleGameOver = (reason: 'time' | 'strikes') => {
    setGameState('gameover');
    if (timerRef.current) clearInterval(timerRef.current);

    soundEffects.playDefeat();

    // High score check
    setScore((currentScore) => {
      if (currentScore > highScore) {
        setHighScore(currentScore);
        try {
          localStorage.setItem('gm_chess_rush_high_score', currentScore.toString());
        } catch {}
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
      return currentScore;
    });
  };

  const handleRushMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (gameState !== 'running') return false;

    const testGame = new Chess(boardGame.fen());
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
    const isExact = move.san === expectedSan;
    const isAltCheckmate = testGame.isCheckmate();

    setTotalAttempts((prev) => prev + 1);

    if (isExact || isAltCheckmate) {
      // Correct move
      soundEffects.playMove();
      setBoardGame(testGame);
      const nextIndex = currentMoveIndex + 1;
      setCurrentMoveIndex(nextIndex);

      if (nextIndex >= currentPuzzle.solutionMoves.length || isAltCheckmate) {
        // Puzzle solved completely!
        setSuccessFlash(true);
        setTimeout(() => setSuccessFlash(false), 400);

        setScore((prev) => prev + 1);
        soundEffects.playCapture();

        // Advance to next puzzle after quick pause
        setTimeout(() => {
          setPuzzleQueueIndex((prev) => prev + 1);
        }, 220);
      } else {
        // Opponent counter-move
        const opponentReplySan = currentPuzzle.solutionMoves[nextIndex];
        if (opponentReplySan) {
          setTimeout(() => {
            try {
              const replyMove = testGame.move(opponentReplySan);
              if (replyMove) {
                soundEffects.playMove();
                setBoardGame(new Chess(testGame.fen()));
                setCurrentMoveIndex(nextIndex + 1);
              }
            } catch {}
          }, 260);
        }
      }
      return true;
    } else {
      // Strike!
      soundEffects.playIllegal();
      setStrikeShake(true);
      setTimeout(() => setStrikeShake(false), 500);

      const nextStrikes = strikes + 1;
      setStrikes(nextStrikes);

      if (nextStrikes >= maxStrikes) {
        handleGameOver('strikes');
      } else {
        // Advance to next puzzle so player isn't stuck
        setTimeout(() => {
          setPuzzleQueueIndex((prev) => prev + 1);
        }, 400);
      }
      return false;
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full items-center justify-center">
      {/* State 1: Rush Start Screen */}
      {gameState === 'idle' && (
        <div className="w-full max-w-lg p-6 sm:p-8 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-2xl flex flex-col items-center text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 border border-amber-400/30">
            <Flame className="w-9 h-9 text-slate-950 fill-slate-950" />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-100">
              Puzzle Rush
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm">
              Solve as many chess puzzles as you can before time expires or you accumulate 3 strikes!
            </p>
          </div>

          {/* High Score Banner */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div className="text-left">
              <div className="text-[10px] text-amber-400/80 font-bold uppercase tracking-wider">All-Time High Score</div>
              <div className="text-base font-extrabold">{highScore} Puzzles Solved</div>
            </div>
          </div>

          {/* Duration Selector */}
          <div className="w-full space-y-2 text-left">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-orange-400" />
              <span>Select Rush Mode</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: '3min' as RushDuration, label: '3 Minutes', sub: 'Speed Sprint' },
                { id: '5min' as RushDuration, label: '5 Minutes', sub: 'Endurance' },
                { id: 'survival' as RushDuration, label: 'Survival', sub: '3 Strikes Only' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setSelectedDuration(mode.id)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    selectedDuration === mode.id
                      ? 'bg-orange-500/20 border-orange-500/50 text-orange-200 ring-1 ring-orange-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="text-xs font-extrabold">{mode.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{mode.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Start Rush Button */}
          <button
            onClick={handleStartRush}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-orange-500/25 transition-all transform active:scale-95 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>START PUZZLE RUSH</span>
          </button>
        </div>
      )}

      {/* State 2: Active Rush Session */}
      {gameState === 'running' && (
        <div className="flex flex-col lg:flex-row gap-6 items-center w-full max-w-4xl justify-center">
          {/* Rush HUD Stats Panel */}
          <div className="w-full lg:w-64 flex flex-col gap-3 order-2 lg:order-1">
            {/* Score & Flame Card */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                successFlash
                  ? 'bg-emerald-950/80 border-emerald-500 scale-105'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
                    <Flame className="w-5 h-5 fill-orange-400" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Score</div>
                    <div className="text-2xl font-black text-slate-100 font-mono">{score}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Rating</div>
                  <div className="text-xs font-extrabold text-amber-400 font-mono">
                    {currentPuzzle?.rating || 1200}
                  </div>
                </div>
              </div>
            </div>

            {/* Timer Card (if timed) */}
            {selectedDuration !== 'survival' && (
              <div
                className={`p-4 rounded-2xl border ${
                  timeLeft <= 30
                    ? 'bg-red-950/60 border-red-500/60 animate-pulse'
                    : 'bg-slate-950/80 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer
                      className={`w-5 h-5 ${timeLeft <= 30 ? 'text-red-400' : 'text-cyan-400'}`}
                    />
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Time Left</div>
                  </div>
                  <span
                    className={`text-xl font-black font-mono ${
                      timeLeft <= 30 ? 'text-red-400' : 'text-slate-100'
                    }`}
                  >
                    {formatTimer(timeLeft)}
                  </span>
                </div>
              </div>
            )}

            {/* Strikes Life Counter */}
            <div
              className={`p-4 rounded-2xl border ${
                strikeShake
                  ? 'bg-red-950/80 border-red-500 animate-bounce'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2 flex items-center justify-between">
                <span>Strikes</span>
                <span className="text-red-400 font-bold">{strikes} / {maxStrikes}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                      idx < strikes
                        ? 'bg-red-500/20 border-red-500/80 text-red-400 shadow-md shadow-red-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {idx < strikes ? (
                      <XCircle className="w-5 h-5 fill-red-500/20 text-red-400" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-slate-700" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Abort Rush */}
            <button
              onClick={() => handleGameOver('strikes')}
              className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-red-950/50 hover:text-red-300 text-slate-400 border border-slate-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Forfeit Run
            </button>
          </div>

          {/* Active Chess Board Area */}
          <div className="flex flex-col items-center gap-3 order-1 lg:order-2">
            <div className="flex items-center justify-between w-full max-w-[340px] px-1">
              <span className="text-xs font-bold text-slate-300">
                {currentPuzzle?.turn === 'w' ? 'White' : 'Black'} to move
              </span>
              <span className="text-xs font-mono text-amber-400 font-semibold">
                Puzzle #{puzzleQueueIndex + 1}
              </span>
            </div>

            <div
              className={`w-[340px] h-[340px] sm:w-[380px] sm:h-[380px] rounded-2xl overflow-hidden shadow-2xl border transition-all ${
                strikeShake
                  ? 'border-red-500 shadow-red-500/30'
                  : successFlash
                  ? 'border-emerald-500 shadow-emerald-500/30'
                  : 'border-slate-800'
              }`}
            >
              <ChessBoard
                game={boardGame}
                onMove={handleRushMove}
                orientation={currentPuzzle?.turn || 'w'}
                interactive={true}
                boardTheme="wood"
                pieceTheme={pieceTheme}
              />
            </div>

            <div className="text-[11px] text-slate-400 text-center font-medium">
              {currentPuzzle?.title || 'Find the winning move!'}
            </div>
          </div>
        </div>
      )}

      {/* State 3: Game Over Screen */}
      {gameState === 'gameover' && (
        <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-2xl flex flex-col items-center text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 border border-amber-400/30">
            <Trophy className="w-9 h-9 text-slate-950" />
          </div>

          <div className="space-y-1">
            <h2 className="font-display font-black text-2xl text-slate-100">
              Rush Completed!
            </h2>
            <p className="text-xs text-slate-400">
              {score >= highScore && score > 0 ? '🎉 New Personal Record!' : 'Solid tactical effort!'}
            </p>
          </div>

          {/* Big Score Display */}
          <div className="w-full p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-around">
            <div className="text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">Puzzles Solved</div>
              <div className="text-3xl font-black text-amber-400 font-mono">{score}</div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div className="text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">All-Time Best</div>
              <div className="text-3xl font-black text-slate-200 font-mono">{highScore}</div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div className="text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">Accuracy</div>
              <div className="text-3xl font-black text-emerald-400 font-mono">
                {totalAttempts > 0 ? Math.round((score / totalAttempts) * 100) : 100}%
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="w-full space-y-2 pt-2">
            <button
              onClick={handleStartRush}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Rush Again</span>
            </button>
            <button
              onClick={() => setGameState('idle')}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-800 transition-colors cursor-pointer"
            >
              Back to Rush Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
