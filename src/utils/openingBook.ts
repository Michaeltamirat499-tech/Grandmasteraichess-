import { OpeningExplorerData, OpeningCandidateMove } from '../types';

// Master Theoretical Opening Database
interface MasterOpeningEntry {
  eco: string;
  name: string;
  moves: string[];
  whiteWinPct: number;
  drawPct: number;
  blackWinPct: number;
  totalGames: number;
  candidates: OpeningCandidateMove[];
}

export const MASTER_OPENING_BOOK: MasterOpeningEntry[] = [
  {
    eco: 'A00',
    name: 'Standard Starting Position',
    moves: [],
    whiteWinPct: 38,
    drawPct: 34,
    blackWinPct: 28,
    totalGames: 2450000,
    candidates: [
      { san: 'e4', uci: 'e2e4', whiteWins: 38, draws: 33, blackWins: 29, totalGames: 1200000 },
      { san: 'd4', uci: 'd2d4', whiteWins: 39, draws: 35, blackWins: 26, totalGames: 850000 },
      { san: 'Nf3', uci: 'g1f3', whiteWins: 37, draws: 37, blackWins: 26, totalGames: 220000 },
      { san: 'c4', uci: 'c2c4', whiteWins: 38, draws: 36, blackWins: 26, totalGames: 180000 },
    ],
  },
  {
    eco: 'B00',
    name: "King's Pawn Game",
    moves: ['e4'],
    whiteWinPct: 38,
    drawPct: 33,
    blackWinPct: 29,
    totalGames: 1200000,
    candidates: [
      { san: 'c5', uci: 'c7c5', whiteWins: 37, draws: 33, blackWins: 30, totalGames: 590000 },
      { san: 'e5', uci: 'e7e5', whiteWins: 39, draws: 34, blackWins: 27, totalGames: 310000 },
      { san: 'e6', uci: 'e7e6', whiteWins: 40, draws: 32, blackWins: 28, totalGames: 140000 },
      { san: 'c6', uci: 'c7c6', whiteWins: 38, draws: 35, blackWins: 27, totalGames: 110000 },
    ],
  },
  {
    eco: 'B20',
    name: 'Sicilian Defense',
    moves: ['e4', 'c5'],
    whiteWinPct: 37,
    drawPct: 33,
    blackWinPct: 30,
    totalGames: 590000,
    candidates: [
      { san: 'Nf3', uci: 'g1f3', whiteWins: 37, draws: 34, blackWins: 29, totalGames: 430000 },
      { san: 'Nc3', uci: 'b1c3', whiteWins: 36, draws: 32, blackWins: 32, totalGames: 58000 },
      { san: 'c3', uci: 'c2c3', whiteWins: 35, draws: 36, blackWins: 29, totalGames: 42000 },
      { san: 'd4', uci: 'd2d4', whiteWins: 38, draws: 29, blackWins: 33, totalGames: 22000 },
    ],
  },
  {
    eco: 'B27',
    name: 'Sicilian Defense: Open Variation',
    moves: ['e4', 'c5', 'Nf3'],
    whiteWinPct: 37,
    drawPct: 34,
    blackWinPct: 29,
    totalGames: 430000,
    candidates: [
      { san: 'd6', uci: 'd7d6', whiteWins: 38, draws: 33, blackWins: 29, totalGames: 190000 },
      { san: 'Nc6', uci: 'b8c6', whiteWins: 37, draws: 34, blackWins: 29, totalGames: 120000 },
      { san: 'e6', uci: 'e7e6', whiteWins: 37, draws: 34, blackWins: 29, totalGames: 95000 },
      { san: 'g6', uci: 'g7g6', whiteWins: 39, draws: 32, blackWins: 29, totalGames: 15000 },
    ],
  },
  {
    eco: 'B90',
    name: 'Sicilian Defense: Najdorf Variation',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    whiteWinPct: 36,
    drawPct: 34,
    blackWinPct: 30,
    totalGames: 92000,
    candidates: [
      { san: 'Be3', uci: 'c1e3', whiteWins: 37, draws: 32, blackWins: 31, totalGames: 32000 },
      { san: 'Bg5', uci: 'c1g5', whiteWins: 38, draws: 33, blackWins: 29, totalGames: 24000 },
      { san: 'h3', uci: 'h2h3', whiteWins: 36, draws: 35, blackWins: 29, totalGames: 14000 },
      { san: 'Be2', uci: 'f1e2', whiteWins: 35, draws: 38, blackWins: 27, totalGames: 11000 },
    ],
  },
  {
    eco: 'C60',
    name: 'Ruy Lopez (Spanish Opening)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    whiteWinPct: 39,
    drawPct: 36,
    blackWinPct: 25,
    totalGames: 175000,
    candidates: [
      { san: 'a6', uci: 'a7a6', whiteWins: 39, draws: 36, blackWins: 25, totalGames: 115000 },
      { san: 'Nf6', uci: 'g8f6', whiteWins: 38, draws: 38, blackWins: 24, totalGames: 38000 },
      { san: 'd6', uci: 'd7d6', whiteWins: 41, draws: 34, blackWins: 25, totalGames: 8500 },
      { san: 'Bc5', uci: 'f8c5', whiteWins: 40, draws: 33, blackWins: 27, totalGames: 4200 },
    ],
  },
  {
    eco: 'C65',
    name: 'Ruy Lopez: Berlin Defense',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6'],
    whiteWinPct: 35,
    drawPct: 45,
    blackWinPct: 20,
    totalGames: 38000,
    candidates: [
      { san: 'O-O', uci: 'e1g1', whiteWins: 36, draws: 44, blackWins: 20, totalGames: 28000 },
      { san: 'd3', uci: 'd2d3', whiteWins: 34, draws: 45, blackWins: 21, totalGames: 8200 },
    ],
  },
  {
    eco: 'C50',
    name: 'Italian Game (Giuoco Piano)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    whiteWinPct: 40,
    drawPct: 34,
    blackWinPct: 26,
    totalGames: 95000,
    candidates: [
      { san: 'Bc5', uci: 'f8c5', whiteWins: 39, draws: 36, blackWins: 25, totalGames: 48000 },
      { san: 'Nf6', uci: 'g8f6', whiteWins: 41, draws: 33, blackWins: 26, totalGames: 41000 },
    ],
  },
  {
    eco: 'C00',
    name: 'French Defense',
    moves: ['e4', 'e6'],
    whiteWinPct: 41,
    drawPct: 32,
    blackWinPct: 27,
    totalGames: 140000,
    candidates: [
      { san: 'd4', uci: 'd2d4', whiteWins: 41, draws: 32, blackWins: 27, totalGames: 125000 },
      { san: 'd3', uci: 'd2d3', whiteWins: 38, draws: 33, blackWins: 29, totalGames: 7500 },
    ],
  },
  {
    eco: 'B10',
    name: 'Caro-Kann Defense',
    moves: ['e4', 'c6'],
    whiteWinPct: 38,
    drawPct: 35,
    blackWinPct: 27,
    totalGames: 110000,
    candidates: [
      { san: 'd4', uci: 'd2d4', whiteWins: 38, draws: 35, blackWins: 27, totalGames: 92000 },
      { san: 'Nc3', uci: 'b1c3', whiteWins: 39, draws: 33, blackWins: 28, totalGames: 12000 },
    ],
  },
  {
    eco: 'D06',
    name: "Queen's Gambit",
    moves: ['d4', 'd5', 'c4'],
    whiteWinPct: 42,
    drawPct: 35,
    blackWinPct: 23,
    totalGames: 280000,
    candidates: [
      { san: 'e6', uci: 'e7e6', whiteWins: 41, draws: 37, blackWins: 22, totalGames: 155000 },
      { san: 'c6', uci: 'c7c6', whiteWins: 39, draws: 38, blackWins: 23, totalGames: 72000 },
      { san: 'dxc4', uci: 'd5c4', whiteWins: 44, draws: 32, blackWins: 24, totalGames: 38000 },
      { san: 'Nc6', uci: 'b8c6', whiteWins: 46, draws: 29, blackWins: 25, totalGames: 9500 },
    ],
  },
  {
    eco: 'D30',
    name: "Queen's Gambit Declined",
    moves: ['d4', 'd5', 'c4', 'e6'],
    whiteWinPct: 41,
    drawPct: 37,
    blackWinPct: 22,
    totalGames: 155000,
    candidates: [
      { san: 'Nc3', uci: 'b1c3', whiteWins: 42, draws: 37, blackWins: 21, totalGames: 95000 },
      { san: 'Nf3', uci: 'g1f3', whiteWins: 40, draws: 38, blackWins: 22, totalGames: 48000 },
    ],
  },
  {
    eco: 'D10',
    name: 'Slav Defense',
    moves: ['d4', 'd5', 'c4', 'c6'],
    whiteWinPct: 39,
    drawPct: 38,
    blackWinPct: 23,
    totalGames: 72000,
    candidates: [
      { san: 'Nf3', uci: 'g1f3', whiteWins: 39, draws: 39, blackWins: 22, totalGames: 42000 },
      { san: 'Nc3', uci: 'b1c3', whiteWins: 40, draws: 37, blackWins: 23, totalGames: 22000 },
    ],
  },
  {
    eco: 'E60',
    name: "King's Indian Defense",
    moves: ['d4', 'Nf6', 'c4', 'g6'],
    whiteWinPct: 39,
    drawPct: 31,
    blackWinPct: 30,
    totalGames: 135000,
    candidates: [
      { san: 'Nc3', uci: 'b1c3', whiteWins: 40, draws: 31, blackWins: 29, totalGames: 92000 },
      { san: 'g3', uci: 'g2g3', whiteWins: 38, draws: 35, blackWins: 27, totalGames: 28000 },
      { san: 'Nf3', uci: 'g1f3', whiteWins: 37, draws: 33, blackWins: 30, totalGames: 12000 },
    ],
  },
  {
    eco: 'A10',
    name: 'English Opening',
    moves: ['c4'],
    whiteWinPct: 38,
    drawPct: 36,
    blackWinPct: 26,
    totalGames: 180000,
    candidates: [
      { san: 'e5', uci: 'e7e5', whiteWins: 37, draws: 36, blackWins: 27, totalGames: 75000 },
      { san: 'Nf6', uci: 'g8f6', whiteWins: 38, draws: 36, blackWins: 26, totalGames: 52000 },
      { san: 'c5', uci: 'c7c5', whiteWins: 36, draws: 40, blackWins: 24, totalGames: 28000 },
      { san: 'e6', uci: 'e7e6', whiteWins: 39, draws: 36, blackWins: 25, totalGames: 18000 },
    ],
  },
  {
    eco: 'A45',
    name: 'Indian Game',
    moves: ['d4', 'Nf6'],
    whiteWinPct: 39,
    drawPct: 35,
    blackWinPct: 26,
    totalGames: 420000,
    candidates: [
      { san: 'c4', uci: 'c2c4', whiteWins: 40, draws: 34, blackWins: 26, totalGames: 260000 },
      { san: 'Nf3', uci: 'g1f3', whiteWins: 37, draws: 37, blackWins: 26, totalGames: 110000 },
      { san: 'Bf4', uci: 'c1f4', whiteWins: 38, draws: 34, blackWins: 28, totalGames: 35000 },
    ],
  },
  {
    eco: 'D02',
    name: 'London System',
    moves: ['d4', 'd5', 'Bf4'],
    whiteWinPct: 40,
    drawPct: 35,
    blackWinPct: 25,
    totalGames: 68000,
    candidates: [
      { san: 'Nf6', uci: 'g8f6', whiteWins: 39, draws: 36, blackWins: 25, totalGames: 42000 },
      { san: 'c5', uci: 'c7c5', whiteWins: 41, draws: 32, blackWins: 27, totalGames: 18000 },
    ],
  },
];

const lichessCache = new Map<string, OpeningExplorerData>();

export function getOpeningFromMoves(moveHistory: string[]): OpeningExplorerData {
  // Find deepest matching opening entry in the master book
  let bestMatch: MasterOpeningEntry = MASTER_OPENING_BOOK[0];
  let maxMatchedLength = 0;

  for (const entry of MASTER_OPENING_BOOK) {
    if (entry.moves.length <= moveHistory.length) {
      let matches = true;
      for (let i = 0; i < entry.moves.length; i++) {
        if (moveHistory[i] !== entry.moves[i]) {
          matches = false;
          break;
        }
      }
      if (matches && entry.moves.length >= maxMatchedLength) {
        maxMatchedLength = entry.moves.length;
        bestMatch = entry;
      }
    }
  }

  return {
    eco: bestMatch.eco,
    name: bestMatch.name,
    moves: bestMatch.moves.join(' '),
    whiteWinPct: bestMatch.whiteWinPct,
    drawPct: bestMatch.drawPct,
    blackWinPct: bestMatch.blackWinPct,
    totalGames: bestMatch.totalGames,
    candidateMoves: bestMatch.candidates,
  };
}

export async function fetchLiveOpeningExplorer(fen: string, moveHistory: string[]): Promise<OpeningExplorerData> {
  const localFallback = getOpeningFromMoves(moveHistory);

  if (!fen) return localFallback;
  if (lichessCache.has(fen)) {
    return lichessCache.get(fen)!;
  }

  try {
    const encodedFen = encodeURIComponent(fen);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(`https://explorer.lichess.ovh/masters?fen=${encodedFen}&moves=4`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const white = data.white || 0;
      const draws = data.draws || 0;
      const black = data.black || 0;
      const total = white + draws + black;

      if (total > 0) {
        const whitePct = Math.round((white / total) * 100);
        const drawPct = Math.round((draws / total) * 100);
        const blackPct = Math.max(0, 100 - whitePct - drawPct);

        const candidates: OpeningCandidateMove[] = (data.moves || []).map((m: any) => {
          const mTotal = (m.white || 0) + (m.draws || 0) + (m.black || 0);
          return {
            san: m.san,
            uci: m.uci,
            whiteWins: mTotal > 0 ? Math.round(((m.white || 0) / mTotal) * 100) : 33,
            draws: mTotal > 0 ? Math.round(((m.draws || 0) / mTotal) * 100) : 34,
            blackWins: mTotal > 0 ? Math.round(((m.black || 0) / mTotal) * 100) : 33,
            totalGames: mTotal,
          };
        });

        const result: OpeningExplorerData = {
          eco: data.opening?.eco || localFallback.eco,
          name: data.opening?.name || localFallback.name,
          moves: localFallback.moves,
          whiteWinPct: whitePct,
          drawPct: drawPct,
          blackWinPct: blackPct,
          totalGames: total,
          candidateMoves: candidates.length > 0 ? candidates : localFallback.candidateMoves,
        };

        lichessCache.set(fen, result);
        return result;
      }
    }
  } catch {
    // Graceful fallback to rich local master book
  }

  return localFallback;
}
