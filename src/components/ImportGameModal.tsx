import React, { useState } from 'react';
import { X, Upload, FileText, Globe, Play, Sparkles, Check, AlertCircle } from 'lucide-react';
import { Chess } from 'chess.js';

interface ImportGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportPgn: (pgn: string) => void;
  onImportFen: (fen: string) => void;
}

interface HistoricalGame {
  id: string;
  title: string;
  white: string;
  black: string;
  year: string;
  event: string;
  description: string;
  pgn: string;
}

const HISTORICAL_GAMES: HistoricalGame[] = [
  {
    id: 'opera_game',
    title: 'The Opera Game',
    white: 'Paul Morphy',
    black: 'Duke of Brunswick & Count Isouard',
    year: '1858',
    event: 'Paris Opera House',
    description: 'The archetype of rapid development, open diagonals, and spectacular queen sacrifice for checkmate.',
    pgn: `[Event "Paris Opera House"]
[Site "Paris"]
[Date "1858.??.??"]
[White "Paul Morphy"]
[Black "Duke of Brunswick and Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    id: 'game_of_century',
    title: 'Game of the Century',
    white: 'Donald Byrne',
    black: 'Bobby Fischer (Age 13)',
    year: '1956',
    event: 'Rosenwald Memorial, NYC',
    description: 'A 13-year-old Bobby Fischer dazzles with an unbelievable queen sacrifice on move 17.',
    pgn: `[Event "Third Rosenwald Trophy"]
[Site "New York, NY USA"]
[Date "1956.10.17"]
[White "Donald Byrne"]
[Black "Robert James Fischer"]
[Result "0-1"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  },
  {
    id: 'immortal_game',
    title: 'The Immortal Game',
    white: 'Adolf Anderssen',
    black: 'Lionel Kieseritzky',
    year: '1851',
    event: 'London Casual Game',
    description: 'Anderssen sacrifices both rooks, a bishop, and the queen to deliver mate with his remaining minor pieces.',
    pgn: `[Event "London Casual Game"]
[Site "London"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  },
];

export const ImportGameModal: React.FC<ImportGameModalProps> = ({
  isOpen,
  onClose,
  onImportPgn,
  onImportFen,
}) => {
  const [activeTab, setActiveTab] = useState<'pgn' | 'fen' | 'historical' | 'platform'>('pgn');
  const [pgnText, setPgnText] = useState('');
  const [fenText, setFenText] = useState('');
  const [platformUrl, setPlatformUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleApplyPgn = () => {
    if (!pgnText.trim()) {
      setErrorMessage('Please paste PGN notation first.');
      return;
    }
    try {
      const c = new Chess();
      c.loadPgn(pgnText.trim());
      onImportPgn(pgnText.trim());
      onClose();
    } catch (err: any) {
      setErrorMessage('Invalid PGN format. Ensure standard algebraic move notation.');
    }
  };

  const handleApplyFen = () => {
    if (!fenText.trim()) {
      setErrorMessage('Please paste FEN string first.');
      return;
    }
    try {
      new Chess(fenText.trim());
      onImportFen(fenText.trim());
      onClose();
    } catch (err: any) {
      setErrorMessage('Invalid FEN position string.');
    }
  };

  const handlePlatformImport = async () => {
    if (!platformUrl.trim()) {
      setErrorMessage('Please enter a Chess.com or Lichess URL.');
      return;
    }
    setLoading(true);
    setErrorMessage(null);

    try {
      // Check if Lichess URL
      if (platformUrl.includes('lichess.org/')) {
        const match = platformUrl.match(/lichess\.org\/([a-zA-Z0-9]{8})/);
        const gameId = match ? match[1] : platformUrl.split('/').pop()?.substring(0, 8);
        if (!gameId) throw new Error('Could not extract Lichess game ID');

        const res = await fetch(`https://lichess.org/game/export/${gameId}?pgnInJson=true`, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Failed to fetch game from Lichess');
        const data = await res.json();
        if (data.pgn) {
          onImportPgn(data.pgn);
          onClose();
          return;
        }
      }

      // Check if Chess.com URL
      if (platformUrl.includes('chess.com/game/live/') || platformUrl.includes('chess.com/game/daily/')) {
        const parts = platformUrl.split('/');
        const gameId = parts[parts.length - 1];
        // Fetch through backend proxy or fallback
        const res = await fetch(`/api/integrations/chesscom/game/${gameId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.pgn) {
            onImportPgn(data.pgn);
            onClose();
            return;
          }
        }
      }

      throw new Error('Could not automatically parse platform URL. Please copy & paste the PGN directly into the PGN tab.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to import online match');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div 
        id="import-game-modal"
        className="w-full max-w-2xl bg-stone-900 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
          <div className="flex items-center gap-2">
            <span className="text-xl">📥</span>
            <div>
              <h3 className="font-bold text-base text-stone-100">Import Chess Game</h3>
              <p className="text-xs text-stone-400">Load PGN text, FEN positions, online matches, or famous historic games</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-stone-800 bg-stone-950/40 px-4 pt-2 gap-2 overflow-x-auto">
          <button
            onClick={() => { setActiveTab('pgn'); setErrorMessage(null); }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'pgn' ? 'border-[#81b64c] text-white' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste PGN</span>
          </button>

          <button
            onClick={() => { setActiveTab('fen'); setErrorMessage(null); }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'fen' ? 'border-[#81b64c] text-white' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <span>FEN Position</span>
          </button>

          <button
            onClick={() => { setActiveTab('historical'); setErrorMessage(null); }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'historical' ? 'border-[#81b64c] text-white' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Famous Masterpieces</span>
          </button>

          <button
            onClick={() => { setActiveTab('platform'); setErrorMessage(null); }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'platform' ? 'border-[#81b64c] text-white' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>Chess.com / Lichess URL</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-3">
          {activeTab === 'pgn' && (
            <div className="flex flex-col gap-2">
              <label className="text-xs text-stone-400 font-semibold">Paste PGN notation below:</label>
              <textarea
                rows={8}
                value={pgnText ?? ''}
                onChange={(e) => setPgnText(e.target.value)}
                placeholder={`[Event "Casual Game"]\n[White "Player1"]\n[Black "Player2"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6...`}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 font-mono text-xs text-stone-200 placeholder:text-stone-600 focus:border-[#81b64c] focus:outline-none resize-none"
              />
              <button
                onClick={handleApplyPgn}
                className="w-full py-2.5 bg-[#81b64c] hover:bg-[#8cc453] text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Load PGN Game to Board</span>
              </button>
            </div>
          )}

          {activeTab === 'fen' && (
            <div className="flex flex-col gap-2">
              <label className="text-xs text-stone-400 font-semibold">Paste Forsyth-Edwards Notation (FEN):</label>
              <input
                type="text"
                value={fenText ?? ''}
                onChange={(e) => setFenText(e.target.value)}
                placeholder="r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 font-mono text-xs text-stone-200 placeholder:text-stone-600 focus:border-[#81b64c] focus:outline-none"
              />
              <button
                onClick={handleApplyFen}
                className="w-full py-2.5 bg-[#81b64c] hover:bg-[#8cc453] text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Load FEN Position</span>
              </button>
            </div>
          )}

          {activeTab === 'historical' && (
            <div className="flex flex-col gap-3">
              {HISTORICAL_GAMES.map((hg) => (
                <div
                  key={hg.id}
                  className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-sm text-stone-100">{hg.title}</h4>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-semibold">
                        {hg.year}
                      </span>
                    </div>
                    <p className="text-xs text-stone-300 mb-1">
                      <span className="font-semibold text-stone-100">{hg.white}</span> vs <span className="font-semibold text-stone-100">{hg.black}</span> • {hg.event}
                    </p>
                    <p className="text-xs text-stone-400 leading-relaxed">{hg.description}</p>
                  </div>
                  <button
                    onClick={() => {
                      onImportPgn(hg.pgn);
                      onClose();
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-[#81b64c] hover:bg-[#8cc453] text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-md"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Load & Analyze</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'platform' && (
            <div className="flex flex-col gap-3">
              <label className="text-xs text-stone-400 font-semibold">
                Enter Chess.com or Lichess match URL:
              </label>
              <input
                type="url"
                value={platformUrl ?? ''}
                onChange={(e) => setPlatformUrl(e.target.value)}
                placeholder="https://lichess.org/AbCdEfGh or https://www.chess.com/game/live/12345678"
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 text-xs text-stone-200 placeholder:text-stone-600 focus:border-cyan-500 focus:outline-none font-mono"
              />
              <p className="text-[11px] text-stone-400 leading-relaxed">
                Tip: You can also paste PGN text directly from your Chess.com or Lichess game archive into the "Paste PGN" tab.
              </p>
              <button
                onClick={handlePlatformImport}
                disabled={loading}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>{loading ? 'Fetching match...' : 'Fetch & Import Match'}</span>
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs flex items-center gap-2 mt-1">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
