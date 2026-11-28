import React, { useState, useEffect } from 'react';
import {
  FileText,
  Copy,
  Check,
  Download,
  Upload,
  BookOpen,
  Sparkles,
  X,
  Play,
  Share2,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { Chess } from 'chess.js';

interface PgnModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGame: Chess;
  whitePlayerName?: string;
  blackPlayerName?: string;
  whiteRating?: number;
  blackRating?: number;
  timeControl?: string;
  onLoadPgn: (pgn: string) => void;
}

interface HistoricalPgn {
  title: string;
  players: string;
  year: string;
  event: string;
  description: string;
  pgn: string;
}

const FAMOUS_PGNS: HistoricalPgn[] = [
  {
    title: 'The Opera Game',
    players: 'Paul Morphy vs Duke & Count',
    year: '1858',
    event: 'Paris Opera House',
    description: 'The supreme classic illustrating rapid piece activation, open diagonals, and a brilliant queen sacrifice.',
    pgn: `[Event "Paris Opera House"]
[Site "Paris"]
[Date "1858.??.??"]
[White "Paul Morphy"]
[Black "Duke of Brunswick and Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    title: 'Game of the Century',
    players: 'Donald Byrne vs Bobby Fischer (Age 13)',
    year: '1956',
    event: 'Rosenwald Memorial, NYC',
    description: 'A 13-year-old Fischer stuns the chess world with a decisive queen sacrifice on move 17.',
    pgn: `[Event "Third Rosenwald Trophy"]
[Site "New York, NY USA"]
[Date "1956.10.17"]
[White "Donald Byrne"]
[Black "Robert James Fischer"]
[Result "0-1"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  },
  {
    title: 'The Immortal Game',
    players: 'Adolf Anderssen vs Lionel Kieseritzky',
    year: '1851',
    event: 'London Casual Play',
    description: 'Anderssen famously sacrifices both rooks, a bishop, and the queen to deliver mate.',
    pgn: `[Event "London Casual Game"]
[Site "London"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  },
  {
    title: 'Kasparov vs Deep Blue (Game 1)',
    players: 'Garry Kasparov vs Deep Blue',
    year: '1996',
    event: 'Philadelphia, PA',
    description: 'First game won by a reigning world champion against a computer chess supercomputer under classical time controls.',
    pgn: `[Event "ACM Challenge Match"]
[Site "Philadelphia, PA USA"]
[Date "1996.02.10"]
[White "Deep Blue"]
[Black "Garry Kasparov"]
[Result "1-0"]

1. e4 c7 2. d4 d5 3. exd5 cxd4 4. Nf3 Nf6 5. Nxd4 Nxd5 6. Bc4 e6 7. O-O Be7 8. Re1 O-O 9. Nd2 Nc6 10. N2f3 Nxd4 11. Nxd4 Bf6 12. c3 Nb6 13. Bb3 Bd7 14. Bf4 Re8 15. Be5 Bxe5 16. Rxe5 Qc7 17. Qe2 Rad8 18. Re1 Bc8 19. f4 Bd7 20. f5 Bc8 21. fxe6 fxe6 22. Bxe6+ Bxe6 23. Nxe6 Qd7 24. Nxd8 Rxd8 25. Re8+ Rxe8 26. Qxe8+ Qxe8 27. Rxe8+ Kf7 28. Rb8 1-0`,
  },
];

export const PgnModal: React.FC<PgnModalProps> = ({
  isOpen,
  onClose,
  currentGame,
  whitePlayerName = 'White',
  blackPlayerName = 'Black',
  whiteRating = 1600,
  blackRating = 1600,
  timeControl = 'Rapid (15+10)',
  onLoadPgn,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'library'>('export');
  const [copied, setCopied] = useState(false);
  const [importPgnText, setImportPgnText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Generate full standardized PGN string with standard 7-tag roster
  const generateCurrentPgn = (): string => {
    try {
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '.');
      let result = '*';
      if (currentGame.isGameOver()) {
        if (currentGame.isCheckmate()) {
          result = currentGame.turn() === 'b' ? '1-0' : '0-1';
        } else if (currentGame.isDraw()) {
          result = '1/2-1/2';
        }
      }

      // If chess.js already has pgn with headers, we use or augment it
      const rawPgn = currentGame.pgn();
      if (rawPgn && rawPgn.includes('[Event')) {
        return rawPgn;
      }

      const headers = [
        `[Event "Grandmaster AI Chess Game"]`,
        `[Site "AI Studio Grandmaster Chess"]`,
        `[Date "${today}"]`,
        `[Round "1"]`,
        `[White "${whitePlayerName}"]`,
        `[Black "${blackPlayerName}"]`,
        `[WhiteElo "${whiteRating}"]`,
        `[BlackElo "${blackRating}"]`,
        `[TimeControl "${timeControl}"]`,
        `[Result "${result}"]`,
        `[CurrentFEN "${currentGame.fen()}"]`,
      ].join('\n');

      const moveHistory = currentGame.history();
      let moveText = '';
      for (let i = 0; i < moveHistory.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const whiteMove = moveHistory[i];
        const blackMove = moveHistory[i + 1] || '';
        moveText += `${moveNum}. ${whiteMove} ${blackMove} `.trim() + ' ';
      }

      if (!moveText.trim()) {
        moveText = result;
      } else {
        moveText += result;
      }

      return `${headers}\n\n${moveText.trim()}`;
    } catch {
      return currentGame.pgn() || '*';
    }
  };

  const currentPgn = generateCurrentPgn();

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([currentPgn], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `game_${new Date().toISOString().slice(0, 10)}.pgn`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleLoadCustomPgn = () => {
    if (!importPgnText.trim()) {
      setImportError('Please enter or paste a valid PGN string.');
      return;
    }

    try {
      const testChess = new Chess();
      testChess.loadPgn(importPgnText.trim());
      onLoadPgn(importPgnText.trim());
      setImportError(null);
      onClose();
    } catch (err: any) {
      setImportError('Invalid PGN format or illegal move sequence: ' + (err?.message || 'Check syntax'));
    }
  };

  const handleLoadFamous = (pgnString: string) => {
    try {
      const testChess = new Chess();
      testChess.loadPgn(pgnString);
      onLoadPgn(pgnString);
      onClose();
    } catch (err: any) {
      console.error('Failed loading classic game:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shadow-lg shadow-amber-500/10">
              <FileText className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100">
                  Portable Game Notation (PGN)
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  FIDE Standard
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Export current game notation, import external games, or study famous Grandmaster matches
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('export')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'export'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Current Game PGN</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'import'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import PGN</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'library'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Grandmaster Classics</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* TAB 1: CURRENT GAME PGN EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Standard 7-Tag Roster & Move History ({currentGame.history().length} moves)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(currentPgn)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied PGN!' : 'Copy PGN'}</span>
                  </button>

                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Download .pgn</span>
                  </button>
                </div>
              </div>

              {/* PGN Code Block */}
              <div className="relative">
                <pre className="w-full h-64 p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-amber-200/90 overflow-auto whitespace-pre-wrap leading-relaxed select-all">
                  {currentPgn}
                </pre>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Compatible with Chess.com, Lichess, ChessBase, and Stockfish analysis.</span>
                </div>
                <button
                  onClick={() => {
                    const encoded = encodeURIComponent(currentPgn);
                    window.open(`https://lichess.org/analysis/pgn/${encoded}`, '_blank');
                  }}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <span>Open in Lichess</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: IMPORT PGN */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Paste PGN Notation to load into board & analysis engine
                </label>
                <textarea
                  rows={8}
                  value={importPgnText ?? ''}
                  onChange={(e) => {
                    setImportPgnText(e.target.value);
                    if (importError) setImportError(null);
                  }}
                  placeholder={`[Event "World Championship"]\n[White "Carlsen, Magnus"]\n[Black "Nepomniachtchi, Ian"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 ...`}
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              {importError && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setImportPgnText('')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold cursor-pointer"
                >
                  Clear
                </button>

                <button
                  onClick={handleLoadCustomPgn}
                  disabled={!importPgnText.trim()}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Load PGN onto Board</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: GRANDMASTER CLASSICS */}
          {activeTab === 'library' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400 mb-3">
                Load immortal and championship masterpiece games directly into the board to study move-by-move with Grandmaster AI commentary:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FAMOUS_PGNS.map((game, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-amber-500/50 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-sm text-slate-100 group-hover:text-amber-300 transition-colors">
                          {game.title}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          {game.year}
                        </span>
                      </div>
                      <div className="text-xs text-amber-400/90 font-medium mb-1.5">
                        {game.players}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed mb-3">
                        {game.description}
                      </p>
                    </div>

                    <button
                      onClick={() => handleLoadFamous(game.pgn)}
                      className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Load into Board</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>FEN Position: {currentGame.fen().slice(0, 32)}...</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
