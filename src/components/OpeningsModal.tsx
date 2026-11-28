import React, { useState } from 'react';
import { X, BookOpen, Search, ArrowRight, Play, Award, Zap } from 'lucide-react';

export interface ChessOpening {
  id: string;
  name: string;
  eco: string;
  moves: string[];
  fen: string;
  category: 'e4' | 'd4' | 'flank' | 'gambit';
  winRates: { white: number; draw: number; black: number };
  description: string;
  famousPlayers: string[];
}

export const CHESS_OPENINGS: ChessOpening[] = [
  {
    id: 'sicilian_defense',
    name: 'Sicilian Defense',
    eco: 'B20',
    moves: ['e4', 'c5'],
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2',
    category: 'e4',
    winRates: { white: 37, draw: 33, black: 30 },
    description: 'The most popular and aggressive response to 1.e4. Black fights for the center from the flank, creating an asymmetrical struggle with high winning chances.',
    famousPlayers: ['Garry Kasparov', 'Bobby Fischer', 'Magnus Carlsen'],
  },
  {
    id: 'ruy_lopez',
    name: 'Ruy Lopez (Spanish Opening)',
    eco: 'C60',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    category: 'e4',
    winRates: { white: 39, draw: 36, black: 25 },
    description: 'One of the oldest and most classical openings. White targets Black’s knight defending the central e5 pawn, leading to deep strategic battles.',
    famousPlayers: ['Magnus Carlsen', 'Anatoly Karpov', 'Fabiano Caruana'],
  },
  {
    id: 'french_defense',
    name: 'French Defense',
    eco: 'C00',
    moves: ['e4', 'e6'],
    fen: 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    category: 'e4',
    winRates: { white: 41, draw: 32, black: 27 },
    description: 'Solid and resilient. Black builds a locked central pawn chain with d5, planning counterattacks on White’s base at d4.',
    famousPlayers: ['Mikhail Botvinnik', 'Hikaru Nakamura', 'Viktor Korchnoi'],
  },
  {
    id: 'caro_kann',
    name: 'Caro-Kann Defense',
    eco: 'B10',
    moves: ['e4', 'c6'],
    fen: 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    category: 'e4',
    winRates: { white: 38, draw: 35, black: 27 },
    description: 'Renowned for its rock-solid pawn structure and safety for Black’s light-squared bishop, avoiding the weaknesses common in the French Defense.',
    famousPlayers: ['Anatoly Karpov', 'Ding Liren', 'Alireza Firouzja'],
  },
  {
    id: 'queens_gambit',
    name: "Queen's Gambit",
    eco: 'D06',
    moves: ['d4', 'd5', 'c4'],
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2',
    category: 'd4',
    winRates: { white: 42, draw: 35, black: 23 },
    description: 'White offers a flank pawn on c4 to gain total dominance in the center. One of the most prestigious openings in World Championship history.',
    famousPlayers: ['Garry Kasparov', 'Vladimir Kramnik', 'Viswanathan Anand'],
  },
  {
    id: 'kings_indian',
    name: "King's Indian Defense",
    eco: 'E60',
    moves: ['d4', 'Nf6', 'c4', 'g6'],
    fen: 'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
    category: 'd4',
    winRates: { white: 39, draw: 31, black: 30 },
    description: 'A fiercely hypermodern opening. Black allows White to occupy the center, then launches a blistering kingside pawn storm against White’s monarch.',
    famousPlayers: ['Garry Kasparov', 'Bobby Fischer', 'Hikaru Nakamura'],
  },
  {
    id: 'italian_game',
    name: 'Italian Game (Giuoco Piano)',
    eco: 'C50',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    category: 'e4',
    winRates: { white: 40, draw: 34, black: 26 },
    description: 'Quick piece development aiming directly at Black’s vulnerable f7 pawn, favoring rapid open tactics or quiet positional maneuvering.',
    famousPlayers: ['Magnus Carlsen', 'Paul Morphy', 'Fabiano Caruana'],
  },
  {
    id: 'english_opening',
    name: 'English Opening',
    eco: 'A10',
    moves: ['c4'],
    fen: 'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq c3 0 1',
    category: 'flank',
    winRates: { white: 38, draw: 38, black: 24 },
    description: 'A flexible flank opening controlling the d5 square without committing the central pawns immediately, often transposing into Queen’s Pawn setups.',
    famousPlayers: ['Mikhail Botvinnik', 'Garry Kasparov', 'Levon Aronian'],
  },
];

interface OpeningsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOpening: (opening: ChessOpening) => void;
}

export const OpeningsModal: React.FC<OpeningsModalProps> = ({ isOpen, onClose, onSelectOpening }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'e4' | 'd4' | 'flank'>('all');

  if (!isOpen) return null;

  const filtered = CHESS_OPENINGS.filter((op) => {
    const matchesCategory = selectedCategory === 'all' || op.category === selectedCategory;
    const matchesSearch =
      op.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.eco.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.moves.join(' ').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div 
        id="openings-explorer-dialog"
        className="w-full max-w-2xl bg-stone-900 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-stone-100">Master Openings Explorer</h3>
              <p className="text-xs text-stone-400">Study grandmaster theory, move orders, and win rates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Categories */}
        <div className="p-4 border-b border-stone-800/80 bg-stone-900/40 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search openings by name, ECO (e.g. B20), or moves..."
              value={searchTerm ?? ''}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(['all', 'e4', 'd4', 'flank'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                {cat === 'all' ? 'All Openings' : `${cat.toUpperCase()}`}
              </button>
            ))}
          </div>
        </div>

        {/* Openings List */}
        <div className="p-4 overflow-y-auto flex flex-col gap-3 flex-1">
          {filtered.map((op) => (
            <div
              key={op.id}
              className="bg-stone-950/80 hover:bg-stone-950 border border-stone-800 hover:border-emerald-500/40 rounded-xl p-3.5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 group"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[11px] font-mono font-bold">
                    {op.eco}
                  </span>
                  <h4 className="font-bold text-stone-100 text-sm">{op.name}</h4>
                </div>

                <div className="flex items-center gap-1 text-stone-300 font-mono text-xs mb-2">
                  <span className="text-emerald-400 font-semibold">Moves:</span>
                  <span>{op.moves.join(' ')}</span>
                </div>

                <p className="text-xs text-stone-400 leading-relaxed mb-2.5 line-clamp-2">{op.description}</p>

                {/* Win Rates Bar */}
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-stone-400">Win Rate:</span>
                  <div className="w-32 h-2 rounded-full overflow-hidden flex bg-stone-800">
                    <div style={{ width: `${op.winRates.white}%` }} className="bg-stone-100" title={`White: ${op.winRates.white}%`} />
                    <div style={{ width: `${op.winRates.draw}%` }} className="bg-stone-500" title={`Draw: ${op.winRates.draw}%`} />
                    <div style={{ width: `${op.winRates.black}%` }} className="bg-stone-900 border-l border-stone-700" title={`Black: ${op.winRates.black}%`} />
                  </div>
                  <span className="text-stone-300 font-mono">{op.winRates.white}% W / {op.winRates.draw}% D / {op.winRates.black}% B</span>
                </div>
              </div>

              <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 border-stone-800/60 pt-2 md:pt-0">
                <button
                  onClick={() => {
                    onSelectOpening(op);
                    onClose();
                  }}
                  className="w-full md:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md hover:shadow-emerald-600/30 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Load to Board</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
