import { Chess, Square, PieceSymbol, Move } from 'chess.js';
import { BotProfile } from '../types';

export const BOT_PROFILES: BotProfile[] = [
  {
    id: 'magnus_carlsen',
    name: 'GM Magnus Carlsen',
    title: 'GM',
    avatar: '👑',
    rating: 2882,
    style: 'Endgame Mastery & Positional Grinding',
    description: '5-time World Champion & World No. 1. Converts microscopic advantages with relentless precision.',
    depth: 4,
  },
  {
    id: 'garry_kasparov',
    name: 'GM Garry Kasparov',
    title: 'GM',
    avatar: '⚔️',
    rating: 2851,
    style: 'Dynamic Initiative & Direct King Attacks',
    description: '13th World Champion. Known for ferocious sacrifices, unrelenting tactical initiative, and aggressive pressure.',
    depth: 3,
  },
  {
    id: 'hikaru_nakamura',
    name: 'GM Hikaru Nakamura',
    title: 'GM',
    avatar: '⚡',
    rating: 2875,
    style: 'Speed Calculation & Swindle Tactics',
    description: 'World Blitz Champion and streaming legend. Punishes slight inaccuracies with laser-sharp tactical blows.',
    depth: 3,
  },
  {
    id: 'judit_polgar',
    name: 'GM Judit Polgár',
    title: 'GM',
    avatar: '🔥',
    rating: 2735,
    style: 'Attacking Brilliance & Tactical Fireworks',
    description: 'Strongest female player in chess history. Relentlessly hunts opposing kings with fearless piece sacrifices.',
    depth: 3,
  },
  {
    id: 'vishy_anand',
    name: 'GM Viswanathan Anand',
    title: 'GM',
    avatar: '🧘',
    rating: 2795,
    style: 'Intuitive Speed & Harmonious Coordination',
    description: '5-time World Champion, "Tiger of Madras". Intuitive opening brilliance and fluid piece play.',
    depth: 3,
  },
  {
    id: 'fabiano_caruana',
    name: 'GM Fabiano Caruana',
    title: 'GM',
    avatar: '🎯',
    rating: 2842,
    style: 'Theoretical Precision & Concrete Calculation',
    description: 'World Championship Challenger. Meticulous opening preparation and deep concrete calculation.',
    depth: 3,
  },
];

// Piece base values in centipawns
const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece square tables (White perspective; flipped for Black)
const PAWN_PST = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 25, 25, 10,  5,  5,
   0,  0,  0, 20, 20,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_PST = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50,
];

const BISHOP_PST = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20,
];

const ROOK_PST = [
    0,  0,  0,  0,  0,  0,  0,  0,
    5, 10, 10, 10, 10, 10, 10,  5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
    0,  0,  0,  5,  5,  0,  0,  0
];

const QUEEN_PST = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
   -5,  0,  5,  5,  5,  5,  0, -5,
    0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const KING_MIDGAME_PST = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
   20, 20,  0,  0,  0,  0, 20, 20,
   20, 30, 10,  0,  0, 10, 30, 20
];

function getSquareIndex(square: Square, isWhite: boolean): number {
  const file = square.charCodeAt(0) - 97; // 0-7
  const rank = parseInt(square[1], 10) - 1; // 0-7
  if (isWhite) {
    return (7 - rank) * 8 + file;
  } else {
    return rank * 8 + file;
  }
}

export function evaluateBoardScore(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.isDraw() || game.isThreefoldRepetition() || game.isInsufficientMaterial()) {
    return 0;
  }

  let whiteScore = 0;
  let blackScore = 0;

  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const file = String.fromCharCode(97 + c);
      const rank = 8 - r;
      const sq = `${file}${rank}` as Square;
      const isWhite = piece.color === 'w';
      const idx = getSquareIndex(sq, isWhite);

      let pieceVal = PIECE_VALUES[piece.type];
      let pstVal = 0;

      switch (piece.type) {
        case 'p':
          pstVal = PAWN_PST[idx];
          break;
        case 'n':
          pstVal = KNIGHT_PST[idx];
          break;
        case 'b':
          pstVal = BISHOP_PST[idx];
          break;
        case 'r':
          pstVal = ROOK_PST[idx];
          break;
        case 'q':
          pstVal = QUEEN_PST[idx];
          break;
        case 'k':
          pstVal = KING_MIDGAME_PST[idx];
          break;
      }

      const totalVal = pieceVal + pstVal;
      if (isWhite) {
        whiteScore += totalVal;
      } else {
        blackScore += totalVal;
      }
    }
  }

  // Factor in check penalty
  if (game.inCheck()) {
    if (game.turn() === 'w') whiteScore -= 40;
    else blackScore -= 40;
  }

  return whiteScore - blackScore;
}

/**
 * Minimax with Alpha-Beta pruning for fast client-side offline play
 */
export function findBestMoveOffline(game: Chess, bot: BotProfile): { move: Move | null; score: number } {
  const isMaximizing = game.turn() === 'w';
  const moves = game.moves({ verbose: true });

  if (moves.length === 0) return { move: null, score: 0 };

  // Novice bot introduces intentional tactical imperfections or random moves
  if (bot.id === 'novice' && Math.random() < 0.35) {
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    return { move: randomMove, score: 0 };
  }

  // Sort moves for better alpha-beta pruning (captures and checks first)
  moves.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.captured) scoreA += PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece];
    if (b.captured) scoreB += PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece];
    if (a.promotion) scoreA += 800;
    if (b.promotion) scoreB += 800;
    return scoreB - scoreA;
  });

  let bestMove = moves[0];
  let alpha = -Infinity;
  let beta = Infinity;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  const targetDepth = bot.depth;

  for (const move of moves) {
    game.move(move);
    const score = minimax(game, targetDepth - 1, alpha, beta, !isMaximizing);
    game.undo();

    if (isMaximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
      beta = Math.min(beta, bestScore);
    }

    if (beta <= alpha) {
      break;
    }
  }

  return { move: bestMove, score: bestScore };
}

function minimax(game: Chess, depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoardScore(game);
  }

  const moves = game.moves({ verbose: true });

  // Move ordering
  moves.sort((a, b) => {
    let scoreA = a.captured ? PIECE_VALUES[a.captured] * 10 : 0;
    let scoreB = b.captured ? PIECE_VALUES[b.captured] * 10 : 0;
    return scoreB - scoreA;
  });

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}
