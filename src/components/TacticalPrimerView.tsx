import React, { useState } from 'react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { TacticalMotif, TACTICAL_MOTIFS } from '../data/tacticalPrimer';
import { ChessBoard } from './ChessBoard';
import { PieceTheme } from '../utils/chessPieces';
import { soundEffects } from '../utils/sound';
import {
  BookOpen,
  Lightbulb,
  Crosshair,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Play,
  RotateCcw,
  Zap,
  Target,
  Shield,
  Layers,
  Crown,
  Swords,
  Flame,
} from 'lucide-react';

interface TacticalPrimerViewProps {
  pieceTheme?: PieceTheme;
  onPracticePuzzle?: (puzzleId: string) => void;
}

export const TacticalPrimerView: React.FC<TacticalPrimerViewProps> = ({
  pieceTheme = 'neo',
  onPracticePuzzle,
}) => {
  const [selectedMotifId, setSelectedMotifId] = useState<string>(TACTICAL_MOTIFS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const currentMotif = TACTICAL_MOTIFS.find((m) => m.id === selectedMotifId) || TACTICAL_MOTIFS[0];

  // Interactive mini-board state for current motif
  const [demoGame, setDemoGame] = useState<Chess>(() => new Chess(currentMotif.exampleFen));
  const [moveStep, setMoveStep] = useState<number>(0);
  const [demoStatus, setDemoStatus] = useState<'ready' | 'correct' | 'incorrect'>('ready');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Reset interactive board when selected motif changes
  const handleSelectMotif = (motif: TacticalMotif) => {
    setSelectedMotifId(motif.id);
    try {
      const g = new Chess(motif.exampleFen);
      setDemoGame(g);
      setMoveStep(0);
      setDemoStatus('ready');
      setStatusMessage('');
    } catch {}
  };

  const handleResetDemo = () => {
    try {
      const g = new Chess(currentMotif.exampleFen);
      setDemoGame(g);
      setMoveStep(0);
      setDemoStatus('ready');
      setStatusMessage('');
    } catch {}
  };

  const handleDemoMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    const testGame = new Chess(demoGame.fen());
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

    const expectedSan = currentMotif.solutionMoves[moveStep];
    const isExact = move.san === expectedSan;
    const isAltCheckmate = testGame.isCheckmate();

    if (isExact || isAltCheckmate) {
      soundEffects.playMove();
      setDemoGame(testGame);
      const nextStep = moveStep + 1;
      setMoveStep(nextStep);

      if (nextStep >= currentMotif.solutionMoves.length || isAltCheckmate) {
        soundEffects.playVictory();
        setDemoStatus('correct');
        setStatusMessage('Brilliant! You executed the exact tactical motif.');
      } else {
        // Auto-reply with opponent move if present
        const opponentReplySan = currentMotif.solutionMoves[nextStep];
        if (opponentReplySan) {
          setTimeout(() => {
            try {
              const replyMove = testGame.move(opponentReplySan);
              if (replyMove) {
                soundEffects.playMove();
                setDemoGame(new Chess(testGame.fen()));
                setMoveStep(nextStep + 1);
              }
            } catch {}
          }, 450);
        }
      }
      return true;
    } else {
      soundEffects.playIllegal();
      setDemoStatus('incorrect');
      setStatusMessage(`Not quite. Look for ${currentMotif.keyMoveSan} to exploit the motif.`);
      return false;
    }
  };

  const filteredMotifs = TACTICAL_MOTIFS.filter((m) => {
    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    const matchesQuery =
      searchQuery.trim() === '' ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const getMotifIcon = (iconName: string) => {
    switch (iconName) {
      case 'Fork':
        return <Crosshair className="w-4 h-4 text-orange-400" />;
      case 'Pin':
        return <Target className="w-4 h-4 text-emerald-400" />;
      case 'Skewer':
        return <ArrowRight className="w-4 h-4 text-blue-400" />;
      case 'Discovered':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'Deflection':
        return <RotateCcw className="w-4 h-4 text-purple-400" />;
      case 'Smothered':
        return <Shield className="w-4 h-4 text-cyan-400" />;
      case 'BackRank':
        return <Layers className="w-4 h-4 text-red-400" />;
      case 'GreekGift':
        return <Flame className="w-4 h-4 text-amber-500" />;
      case 'Zwischenzug':
        return <Sparkles className="w-4 h-4 text-pink-400" />;
      case 'Overload':
        return <Swords className="w-4 h-4 text-yellow-400" />;
      case 'Clearance':
        return <Crown className="w-4 h-4 text-indigo-400" />;
      default:
        return <Lightbulb className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full">
      {/* Left Column: Motif Directory & Categories */}
      <div className="w-full lg:w-80 flex flex-col gap-3 shrink-0">
        {/* Search & Filter Bar */}
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Search tactical motifs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />

          {/* Category Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {[
              { id: 'all', label: 'All Motifs' },
              { id: 'fundamental', label: 'Fundamental' },
              { id: 'attack', label: 'Attacking' },
              { id: 'sacrifice', label: 'Sacrifices' },
              { id: 'endgame', label: 'Endgame' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Motif List */}
        <div className="flex-1 overflow-y-auto max-h-[380px] lg:max-h-[500px] space-y-1.5 pr-1">
          {filteredMotifs.map((motif) => {
            const isSelected = motif.id === selectedMotifId;
            return (
              <button
                key={motif.id}
                onClick={() => handleSelectMotif(motif)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-amber-950/40 border-amber-500/50 text-slate-100 shadow-md'
                    : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                  {getMotifIcon(motif.iconName)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">{motif.title}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                        motif.difficulty === 'Beginner'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : motif.difficulty === 'Intermediate'
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          : 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                      }`}
                    >
                      {motif.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{motif.shortDesc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Interactive Diagram & Deep Explanation */}
      <div className="flex-1 flex flex-col md:flex-row gap-5 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
        {/* Left Subsection: The Interactive Board Diagram */}
        <div className="flex flex-col items-center gap-3 shrink-0">
          <div className="flex items-center justify-between w-full max-w-[280px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-slate-200">Interactive Board</span>
            </div>
            <button
              onClick={handleResetDemo}
              className="p-1 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
              title="Reset Position"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-[280px] h-[280px] rounded-xl overflow-hidden shadow-xl border border-slate-800">
            <ChessBoard
              game={demoGame}
              onMove={handleDemoMove}
              orientation={currentMotif.turn}
              interactive={demoStatus !== 'correct'}
              boardTheme="wood"
              pieceTheme={pieceTheme}
            />
          </div>

          <div className="text-center w-full max-w-[280px]">
            <div className="text-[11px] text-slate-400">
              <span className="font-semibold text-amber-400">
                {currentMotif.turn === 'w' ? 'White' : 'Black'} to move
              </span>{' '}
              • Test the motif on the board
            </div>
            {statusMessage && (
              <div
                className={`mt-1.5 p-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  demoStatus === 'correct'
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                    : 'bg-red-950/80 text-red-300 border border-red-500/40'
                }`}
              >
                {demoStatus === 'correct' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                )}
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Subsection: Detailed Motif Guide */}
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                {getMotifIcon(currentMotif.iconName)}
              </div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-100">
                {currentMotif.title}
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                Freq: {currentMotif.frequency}
              </span>
            </div>

            {/* How It Works */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>How the Motif Works</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{currentMotif.explanation}</p>
            </div>

            {/* Grandmaster Rule of Thumb */}
            <div className="bg-amber-950/30 p-3.5 rounded-xl border border-amber-500/30 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>Grandmaster Rule of Thumb</span>
              </div>
              <p className="text-xs text-amber-200/90 leading-relaxed italic">
                "{currentMotif.gmTip}"
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {currentMotif.puzzleIdLink && onPracticePuzzle && (
              <button
                onClick={() => onPracticePuzzle(currentMotif.puzzleIdLink!)}
                className="flex-1 py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>Practice in Trainer Mode</span>
              </button>
            )}
            <button
              onClick={() => {
                try {
                  const g = new Chess(currentMotif.exampleFen);
                  g.move(currentMotif.keyMoveSan);
                  soundEffects.playMove();
                  setDemoGame(g);
                  setMoveStep(1);
                  setDemoStatus('correct');
                  setStatusMessage(`Key move demonstrated: ${currentMotif.keyMoveSan}`);
                } catch {}
              }}
              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Show Key Move ({currentMotif.keyMoveSan})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
