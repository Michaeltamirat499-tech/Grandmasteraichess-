import React, { useState } from 'react';
import { X, RotateCcw, Trash2, Check, Copy, Play, Sparkles, AlertCircle } from 'lucide-react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { CBURNETT_PIECES, getPieceImgSrc, getPieceFallbackSrc } from '../utils/chessPieces';

interface BoardEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFen?: string;
  initialFen?: string;
  onApplyPosition?: (fen: string, mode: 'play' | 'analyze') => void;
  onApplyFen?: (fen: string, mode: 'play' | 'analyze') => void;
}

const PIECE_TYPES: PieceSymbol[] = ['k', 'q', 'r', 'b', 'n', 'p'];
const DEFAULT_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const BoardEditorModal: React.FC<BoardEditorModalProps> = ({
  isOpen,
  onClose,
  currentFen,
  initialFen,
  onApplyPosition,
  onApplyFen,
}) => {
  const resolvedFen = currentFen || initialFen || DEFAULT_START_FEN;

  // 8x8 representation of squares
  const [boardMatrix, setBoardMatrix] = useState<(string | null)[][]>(() => {
    try {
      const c = new Chess(resolvedFen);
      const b = c.board();
      return b.map((row) => row.map((p) => (p ? `${p.color}${p.type}` : null)));
    } catch {
      const c = new Chess();
      return c.board().map((row) => row.map((p) => (p ? `${p.color}${p.type}` : null)));
    }
  });

  const [selectedPalettePiece, setSelectedPalettePiece] = useState<string | 'trash'>('wp');
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [whiteCastleK, setWhiteCastleK] = useState(true);
  const [whiteCastleQ, setWhiteCastleQ] = useState(true);
  const [blackCastleK, setBlackCastleK] = useState(true);
  const [blackCastleQ, setBlackCastleQ] = useState(true);
  const [enPassant, setEnPassant] = useState('-');
  const [fenInput, setFenInput] = useState<string>(resolvedFen);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      const nextFen = currentFen || initialFen || DEFAULT_START_FEN;
      setFenInput(nextFen);
      try {
        const c = new Chess(nextFen);
        const b = c.board();
        setBoardMatrix(b.map((row) => row.map((p) => (p ? `${p.color}${p.type}` : null))));
        setTurn(c.turn());
        const flags = nextFen.split(' ')[2] || '-';
        setWhiteCastleK(flags.includes('K'));
        setWhiteCastleQ(flags.includes('Q'));
        setBlackCastleK(flags.includes('k'));
        setBlackCastleQ(flags.includes('q'));
        setEnPassant(nextFen.split(' ')[3] || '-');
      } catch {
        // keep current matrix
      }
    }
  }, [isOpen, currentFen, initialFen]);

  if (!isOpen) return null;

  // Convert board matrix + flags to FEN
  const generateFen = (matrix: (string | null)[][]): string => {
    let piecePlacement = '';
    for (let r = 0; r < 8; r++) {
      let emptyCount = 0;
      for (let c = 0; c < 8; c++) {
        const piece = matrix[r][c];
        if (!piece) {
          emptyCount++;
        } else {
          if (emptyCount > 0) {
            piecePlacement += emptyCount;
            emptyCount = 0;
          }
          const char = piece[0] === 'w' ? piece[1].toUpperCase() : piece[1].toLowerCase();
          piecePlacement += char;
        }
      }
      if (emptyCount > 0) piecePlacement += emptyCount;
      if (r < 7) piecePlacement += '/';
    }

    let castling = '';
    if (whiteCastleK) castling += 'K';
    if (whiteCastleQ) castling += 'Q';
    if (blackCastleK) castling += 'k';
    if (blackCastleQ) castling += 'q';
    if (!castling) castling = '-';

    const ep = enPassant && enPassant.trim() ? enPassant.trim() : '-';

    return `${piecePlacement} ${turn} ${castling} ${ep} 0 1`;
  };

  const currentGeneratedFen = generateFen(boardMatrix);

  const handleSquareClick = (r: number, c: number) => {
    setErrorMessage(null);
    const updated = boardMatrix.map((row, ri) =>
      row.map((val, ci) => {
        if (ri === r && ci === c) {
          return selectedPalettePiece === 'trash' ? null : selectedPalettePiece;
        }
        return val;
      })
    );
    setBoardMatrix(updated);
    setFenInput(generateFen(updated));
  };

  const handleClearBoard = () => {
    const empty: (string | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    setBoardMatrix(empty);
    setFenInput(generateFen(empty));
  };

  const handleStartingPosition = () => {
    const c = new Chess();
    const b = c.board().map((row) => row.map((p) => (p ? `${p.color}${p.type}` : null)));
    setBoardMatrix(b);
    setTurn('w');
    setWhiteCastleK(true);
    setWhiteCastleQ(true);
    setBlackCastleK(true);
    setBlackCastleQ(true);
    setEnPassant('-');
    setFenInput(c.fen());
    setErrorMessage(null);
  };

  const handleLoadFenInput = () => {
    try {
      const c = new Chess(fenInput.trim());
      const b = c.board().map((row) => row.map((p) => (p ? `${p.color}${p.type}` : null)));
      setBoardMatrix(b);
      setTurn(c.turn());
      setErrorMessage(null);
    } catch {
      setErrorMessage('Invalid FEN position string.');
    }
  };

  const handleCopyFen = () => {
    navigator.clipboard.writeText(currentGeneratedFen);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const validateAndApply = (mode: 'play' | 'analyze') => {
    try {
      const fen = currentGeneratedFen;
      new Chess(fen); // Validation
      if (onApplyPosition) onApplyPosition(fen, mode);
      if (onApplyFen) onApplyFen(fen, mode);
      onClose();
    } catch (err: any) {
      setErrorMessage('Position is illegal in chess rules (e.g. King missing or adjacent kings).');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div 
        id="board-editor-modal"
        className="w-full max-w-3xl bg-stone-900 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
          <div className="flex items-center gap-2">
            <span className="text-xl">♟️</span>
            <div>
              <h3 className="font-bold text-base text-stone-100">Interactive Board Editor</h3>
              <p className="text-xs text-stone-400">Set up any custom position, endgame study, or tactical puzzle</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col md:flex-row gap-6">
          {/* Left: 8x8 Board Grid */}
          <div className="flex flex-col items-center">
            <div className="w-[280px] sm:w-[320px] aspect-square rounded-xl overflow-hidden border-2 border-[#b58863] shadow-xl grid grid-cols-8 grid-rows-8">
              {boardMatrix.map((row, r) =>
                row.map((pieceKey, c) => {
                  const isDark = (r + c) % 2 === 1;
                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleSquareClick(r, c)}
                      className={`relative flex items-center justify-center cursor-pointer transition-colors ${
                        isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]'
                      } hover:brightness-110 active:scale-95`}
                    >
                      {pieceKey && (
                        <div className="w-[88%] h-[88%] flex items-center justify-center">
                          <img
                            src={getPieceImgSrc(pieceKey)}
                            alt={pieceKey}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = getPieceFallbackSrc(pieceKey);
                            }}
                            draggable={false}
                            className="w-full h-full object-contain drop-shadow-sm select-none pointer-events-none"
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Setup Actions */}
            <div className="flex items-center gap-2 mt-3 w-full justify-between">
              <button
                onClick={handleStartingPosition}
                className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Starting Pos</span>
              </button>
              <button
                onClick={handleClearBoard}
                className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/40 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          {/* Right: Piece Palette & Configuration */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Piece Palette */}
            <div>
              <span className="text-xs font-bold text-stone-300 block mb-1.5">Piece Palette (Click square to place)</span>
              
              {/* White Pieces */}
              <div className="flex gap-1.5 bg-stone-950 p-2 rounded-xl border border-stone-800 mb-2">
                {PIECE_TYPES.map((pType) => {
                  const key = `w${pType}`;
                  const isSelected = selectedPalettePiece === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedPalettePiece(key)}
                      className={`flex-1 aspect-square rounded-lg p-1 flex items-center justify-center transition-all cursor-pointer ${
                        isSelected ? 'bg-amber-500/30 border-2 border-amber-400' : 'hover:bg-stone-800'
                      }`}
                    >
                      <img
                        src={getPieceImgSrc(key)}
                        alt={key}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getPieceFallbackSrc(key);
                        }}
                        draggable={false}
                        className="w-full h-full object-contain pointer-events-none drop-shadow-xs"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Black Pieces */}
              <div className="flex gap-1.5 bg-stone-950 p-2 rounded-xl border border-stone-800 mb-2">
                {PIECE_TYPES.map((pType) => {
                  const key = `b${pType}`;
                  const isSelected = selectedPalettePiece === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedPalettePiece(key)}
                      className={`flex-1 aspect-square rounded-lg p-1 flex items-center justify-center transition-all cursor-pointer ${
                        isSelected ? 'bg-amber-500/30 border-2 border-amber-400' : 'hover:bg-stone-800'
                      }`}
                    >
                      <img
                        src={getPieceImgSrc(key)}
                        alt={key}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getPieceFallbackSrc(key);
                        }}
                        draggable={false}
                        className="w-full h-full object-contain pointer-events-none drop-shadow-xs"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Erase Tool */}
              <button
                onClick={() => setSelectedPalettePiece('trash')}
                className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  selectedPalettePiece === 'trash'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eraser Tool (Click piece to remove)</span>
              </button>
            </div>

            {/* Turn & Castling Rules */}
            <div className="bg-stone-950/70 p-3 rounded-xl border border-stone-800 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-300">Side to Move:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setTurn('w')}
                    className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                      turn === 'w' ? 'bg-stone-200 text-stone-900' : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    White
                  </button>
                  <button
                    onClick={() => setTurn('b')}
                    className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                      turn === 'b' ? 'bg-stone-200 text-stone-900' : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    Black
                  </button>
                </div>
              </div>

              <div className="border-t border-stone-800 pt-2">
                <span className="text-xs font-semibold text-stone-300 block mb-1">Castling Rights:</span>
                <div className="grid grid-cols-2 gap-2 text-xs text-stone-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={whiteCastleK}
                      onChange={(e) => setWhiteCastleK(e.target.checked)}
                      className="accent-emerald-500 rounded"
                    />
                    <span>White O-O (Kingside)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={whiteCastleQ}
                      onChange={(e) => setWhiteCastleQ(e.target.checked)}
                      className="accent-emerald-500 rounded"
                    />
                    <span>White O-O-O (Queenside)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blackCastleK}
                      onChange={(e) => setBlackCastleK(e.target.checked)}
                      className="accent-emerald-500 rounded"
                    />
                    <span>Black O-O (Kingside)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blackCastleQ}
                      onChange={(e) => setBlackCastleQ(e.target.checked)}
                      className="accent-emerald-500 rounded"
                    />
                    <span>Black O-O-O (Queenside)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* FEN String & Copy */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-stone-400">Position FEN</span>
                <button
                  onClick={handleCopyFen}
                  className="text-emerald-400 hover:text-emerald-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied ? 'Copied!' : 'Copy FEN'}</span>
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={fenInput ?? ''}
                  onChange={(e) => setFenInput(e.target.value)}
                  className="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-stone-200 outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleLoadFenInput}
                  className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Load FEN
                </button>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-2.5 bg-red-950/50 border border-red-800/60 rounded-xl text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-stone-800 bg-stone-950/80 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            onClick={() => validateAndApply('analyze')}
            className="w-full sm:w-auto px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Load in Analysis Board</span>
          </button>
          <button
            onClick={() => validateAndApply('play')}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#81b64c] hover:bg-[#8cc453] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Play from Position</span>
          </button>
        </div>
      </div>
    </div>
  );
};
