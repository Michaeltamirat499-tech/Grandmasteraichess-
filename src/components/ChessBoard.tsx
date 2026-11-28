import React, { useState, useMemo } from 'react';
import { Chess, Square, PieceSymbol, Color } from 'chess.js';
import { soundEffects } from '../utils/sound';
import { CBURNETT_PIECES, PieceTheme, getPieceImgSrc, getPieceFallbackSrc } from '../utils/chessPieces';

interface ChessBoardProps {
  game: Chess;
  onMove: (from: Square, to: Square, promotion?: PieceSymbol) => boolean;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  lastMove?: { from: string; to: string } | null;
  bestMoveHighlight?: { from: string; to: string } | null;
  boardTheme?: 'wood' | 'emerald' | 'slate';
  pieceTheme?: PieceTheme;
  showCoordinates?: boolean;
  showMoveArrows?: boolean;
  isAdjustMode?: boolean;
  onAdjustPiece?: (square: Square) => void;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  game,
  onMove,
  orientation = 'w',
  interactive = true,
  lastMove,
  bestMoveHighlight,
  boardTheme = 'wood',
  pieceTheme = 'neo',
  showCoordinates = true,
  showMoveArrows = true,
  isAdjustMode = false,
  onAdjustPiece,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [draggedSquare, setDraggedSquare] = useState<Square | null>(null);

  // Available valid legal moves from selected square
  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare) return [];
    try {
      return game.moves({ square: selectedSquare, verbose: true });
    } catch {
      return [];
    }
  }, [game, selectedSquare]);

  const legalDestinationSquares = useMemo(() => {
    const map = new Map<Square, boolean>();
    legalMovesForSelected.forEach((m) => {
      map.set(m.to as Square, !!m.captured);
    });
    return map;
  }, [legalMovesForSelected]);

  // King in check square detection
  const checkSquare = useMemo<Square | null>(() => {
    if (!game.inCheck()) return null;
    const turn = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          const file = String.fromCharCode(97 + c);
          const rank = 8 - r;
          return `${file}${rank}` as Square;
        }
      }
    }
    return null;
  }, [game]);

  const handleSquareClick = (square: Square) => {
    if (!interactive) return;

    // Handle "J'adoube" / I Adjust mode without forcing move
    if (isAdjustMode) {
      soundEffects.playMove();
      if (onAdjustPiece) onAdjustPiece(square);
      return;
    }

    // If waiting for promotion selection, cancel or ignore
    if (pendingPromotion) {
      setPendingPromotion(null);
    }

    if (selectedSquare) {
      // If clicking the same square, deselect
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }

      // Check if this is a legal move
      const move = legalMovesForSelected.find((m) => m.to === square);
      if (move) {
        // Check for promotion (Pawn reaching 8th rank for white or 1st rank for black)
        if (move.promotion) {
          setPendingPromotion({ from: selectedSquare, to: square });
          return;
        }

        const success = onMove(selectedSquare, square);
        if (success) {
          setSelectedSquare(null);
          return;
        }
      }
    }

    // Select new piece if it belongs to active turn
    const piece = game.get(square);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePromotionSelect = (pieceType: PieceSymbol) => {
    if (!pendingPromotion) return;
    onMove(pendingPromotion.from, pendingPromotion.to, pieceType);
    setPendingPromotion(null);
    setSelectedSquare(null);
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, square: Square) => {
    if (!interactive || isAdjustMode) {
      e.preventDefault();
      return;
    }
    const piece = game.get(square);
    if (!piece || piece.color !== game.turn()) {
      e.preventDefault();
      return;
    }
    setDraggedSquare(square);
    setSelectedSquare(square);
    e.dataTransfer.setData('text/plain', square);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetSquare: Square) => {
    e.preventDefault();
    const fromSquare = draggedSquare || (e.dataTransfer.getData('text/plain') as Square);
    setDraggedSquare(null);

    if (!fromSquare || fromSquare === targetSquare) return;

    const moves = game.moves({ square: fromSquare, verbose: true });
    const move = moves.find((m) => m.to === targetSquare);

    if (move) {
      if (move.promotion) {
        setPendingPromotion({ from: fromSquare, to: targetSquare });
      } else {
        onMove(fromSquare, targetSquare);
        setSelectedSquare(null);
      }
    }
  };

  // Color theme palettes - default 'wood' matches Chess.com exactly (Screenshot 1)
  const themeClasses = useMemo(() => {
    switch (boardTheme) {
      case 'wood':
        return {
          light: 'bg-[#f0d9b5]',
          dark: 'bg-[#b58863]',
          lightText: 'text-[#b58863]',
          darkText: 'text-[#f0d9b5]',
          border: 'border-[#8c6747]',
        };
      case 'slate':
        return {
          light: 'bg-slate-300',
          dark: 'bg-slate-600',
          lightText: 'text-slate-600',
          darkText: 'text-slate-300',
          border: 'border-slate-800',
        };
      case 'emerald':
      default:
        return {
          light: 'bg-[#ebecd0]',
          dark: 'bg-[#739552]',
          lightText: 'text-[#739552]',
          darkText: 'text-[#ebecd0]',
          border: 'border-[#4a6333]',
        };
    }
  }, [boardTheme]);

  // Construct files and ranks according to orientation
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const displayRanks = orientation === 'w' ? ranks : [...ranks].reverse();
  const displayFiles = orientation === 'w' ? files : [...files].reverse();

  // Helper to get center percentage of a square (col and row index 0..7)
  const getSquareCenter = (squareStr: string) => {
    const file = squareStr[0];
    const rank = squareStr[1];
    const col = displayFiles.indexOf(file);
    const row = displayRanks.indexOf(rank);
    if (col === -1 || row === -1) return null;
    return {
      x: (col + 0.5) * 12.5,
      y: (row + 0.5) * 12.5,
    };
  };

  // Arrow calculations for lastMove or bestMoveHighlight (Screenshot 1 style)
  const arrowConfig = useMemo(() => {
    if (!showMoveArrows) return null;
    const move = lastMove || bestMoveHighlight;
    if (!move) return null;

    const fromCenter = getSquareCenter(move.from);
    const toCenter = getSquareCenter(move.to);
    if (!fromCenter || !toCenter) return null;

    const isBest = !!bestMoveHighlight && move === bestMoveHighlight;

    return {
      x1: fromCenter.x,
      y1: fromCenter.y,
      x2: toCenter.x,
      y2: toCenter.y,
      color: isBest ? 'rgba(6, 182, 212, 0.75)' : 'rgba(164, 146, 130, 0.7)',
    };
  }, [lastMove, bestMoveHighlight, showMoveArrows, displayFiles, displayRanks]);

  return (
    <div className="relative select-none flex flex-col items-center justify-center w-full max-w-[min(90vw,540px)] mx-auto">
      {/* Promotion Dialog Modal */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs rounded-xl p-4 animate-in fade-in">
          <div className="bg-[#262421] border border-amber-500/50 rounded-2xl p-4 shadow-2xl text-center max-w-xs">
            <h4 className="text-amber-400 font-bold text-sm mb-3">Choose Promotion Piece</h4>
            <div className="flex gap-2 justify-center">
              {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((pType) => {
                const colorKey = `${game.turn()}${pType}`;
                return (
                  <button
                    key={pType}
                    onClick={() => handlePromotionSelect(pType)}
                    className="w-14 h-14 bg-[#302e2b] hover:bg-amber-600/30 active:scale-95 border border-stone-700 hover:border-amber-400 rounded-xl flex items-center justify-center transition-all p-1 shadow-md cursor-pointer"
                  >
                    <img
                      src={getPieceImgSrc(colorKey, pieceTheme)}
                      alt={colorKey}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPieceFallbackSrc(colorKey, pieceTheme);
                      }}
                      draggable={false}
                      className="w-11 h-11 object-contain drop-shadow-sm select-none pointer-events-none"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Chess Board Grid */}
      <div
        id="chess-board-container"
        className={`w-full aspect-square rounded-xl overflow-hidden shadow-2xl border-4 ${themeClasses.border} relative grid grid-cols-8 grid-rows-8`}
      >
        {displayRanks.map((rank, rankIdx) =>
          displayFiles.map((file, fileIdx) => {
            const square = `${file}${rank}` as Square;
            // Real chess rule: alternating squares, light square bottom-right
            // (rankIdx + fileIdx) % 2 === 0 is Light, % 2 === 1 is Dark
            const isDark = (rankIdx + fileIdx) % 2 === 1;
            const piece = game.get(square);
            const isSelected = selectedSquare === square;
            const isLegalDest = legalDestinationSquares.has(square);
            const isCapture = legalDestinationSquares.get(square);
            const isLastMoveSquare = lastMove && (lastMove.from === square || lastMove.to === square);
            const isCheckSquare = checkSquare === square;
            const isBestMoveSq = bestMoveHighlight && (bestMoveHighlight.from === square || bestMoveHighlight.to === square);

            const pieceKey = piece ? `${piece.color}${piece.type}` : null;

            // Coordinate visibility (Screenshot 1: rank in top-right of file 'h', file in bottom-left of rank 1)
            const isRightmostCol = fileIdx === 7;
            const isBottomRow = rankIdx === 7;

            return (
              <div
                key={square}
                id={`square-${square}`}
                onClick={() => handleSquareClick(square)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, square)}
                className={`relative flex items-center justify-center transition-colors cursor-pointer ${
                  isDark ? themeClasses.dark : themeClasses.light
                } ${
                  isSelected ? 'bg-[#baca44]!' : ''
                } ${
                  isLastMoveSquare ? 'bg-[#f5f682]/50!' : ''
                } ${
                  isCheckSquare ? 'bg-red-600/75! animate-pulse' : ''
                }`}
              >
                {/* Board Rank Coordinate (Top-Right inside square, screenshot 1 style) */}
                {showCoordinates && isRightmostCol && (
                  <span
                    className={`absolute top-0.5 right-1 text-[11px] font-bold select-none pointer-events-none ${
                      isDark ? themeClasses.darkText : themeClasses.lightText
                    }`}
                  >
                    {rank}
                  </span>
                )}

                {/* Board File Coordinate (Bottom-Left inside square, screenshot 1 style) */}
                {showCoordinates && isBottomRow && (
                  <span
                    className={`absolute bottom-0.5 left-1 text-[11px] font-bold select-none pointer-events-none ${
                      isDark ? themeClasses.darkText : themeClasses.lightText
                    }`}
                  >
                    {file}
                  </span>
                )}

                {/* Best Move AI Recommendation Highlight */}
                {isBestMoveSq && (
                  <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-cyan-400 bg-cyan-400/20 z-10" />
                )}

                {/* Legal Move Dot (Empty Square) */}
                {isLegalDest && !isCapture && (
                  <div className="w-3.5 h-3.5 rounded-full bg-black/20 pointer-events-none z-10" />
                )}

                {/* Legal Move Capture Ring (Opponent Piece Occupied) */}
                {isLegalDest && isCapture && (
                  <div className="w-[82%] h-[82%] rounded-full border-4 border-black/20 pointer-events-none z-10" />
                )}

                {/* Authentic Chess.com Piece */}
                {piece && pieceKey && (
                  <div
                    draggable={interactive && !isAdjustMode && piece.color === game.turn()}
                    onDragStart={(e) => handleDragStart(e, square)}
                    className="w-full h-full p-0.5 flex items-center justify-center transition-transform active:scale-105 z-20"
                  >
                    <img
                      src={getPieceImgSrc(pieceKey, pieceTheme)}
                      alt={pieceKey}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPieceFallbackSrc(pieceKey, pieceTheme);
                      }}
                      draggable={false}
                      className="w-[92%] h-[92%] object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] select-none pointer-events-none transition-transform"
                    />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* SVG Arrow Overlay (Last Move / Move Guidance as in Screenshot 1) */}
        {arrowConfig && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="6"
                markerHeight="6"
                refX="4"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 6 3, 0 6" fill={arrowConfig.color} />
              </marker>
            </defs>
            <line
              x1={`${arrowConfig.x1}%`}
              y1={`${arrowConfig.y1}%`}
              x2={`${arrowConfig.x2}%`}
              y2={`${arrowConfig.y2}%`}
              stroke={arrowConfig.color}
              strokeWidth="5.5"
              strokeLinecap="round"
              markerEnd="url(#arrowhead)"
              opacity="0.85"
            />
          </svg>
        )}
      </div>
    </div>
  );
};
