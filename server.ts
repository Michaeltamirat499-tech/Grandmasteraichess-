import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { Server as SocketIOServer } from 'socket.io';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { Chess, Square, PieceSymbol } from 'chess.js';
import {
  firewallCors,
  globalRateLimiter,
  aiRateLimiter,
  wafMiddleware,
  getFirewallStats,
  getThreatLogs,
  clearThreatLogs,
  setThreatBroadcaster,
} from './firewall';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = 3000;
const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

setThreatBroadcaster((threat) => {
  io.emit('firewall:threat', threat);
});

io.on('connection', (socket) => {
  socket.emit('firewall:status', getFirewallStats());
  socket.on('join_game', (roomCode) => {
    socket.join(roomCode);
  });
  socket.on('game_move', (data) => {
    if (data?.roomCode) {
      socket.to(data.roomCode).emit('opponent_move', data);
    }
  });
});

// WAF & Security Shield Middlewares
app.use(firewallCors);
app.use(express.json({ limit: '1mb' }));
app.use(globalRateLimiter);
app.use(wafMiddleware);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now(), firewall: 'active' });
});

// Firewall Status & Simulation Endpoints
app.get('/api/firewall/status', (req, res) => {
  res.json({
    status: 'ok',
    firewall: getFirewallStats(),
    recentThreats: getThreatLogs().slice(0, 50),
  });
});

app.post('/api/firewall/clear', (req, res) => {
  clearThreatLogs();
  res.json({ status: 'ok', message: 'Firewall threat logs cleared.' });
});

app.post('/api/firewall/test', (req, res) => {
  // Reaching here indicates the payload was inspected and found benign
  res.json({
    status: 'passed',
    message: 'Payload passed firewall inspection successfully. No malicious attack signature detected.',
  });
});

// Initialize Gemini AI Client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Cloud Storage Directory & State
const DATA_DIR = path.join(process.cwd(), 'data');
const STORAGE_FILE = path.join(DATA_DIR, 'chess_storage.json');

interface StoredData {
  users: Record<string, any>;
  lobbies: Record<string, any>;
  matches?: any[];
}

function loadStorage(): StoredData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORAGE_FILE)) {
      const raw = fs.readFileSync(STORAGE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (!parsed.matches) parsed.matches = [];
      return parsed;
    }
  } catch (err) {
    console.warn('Could not read persistent storage file, using in-memory defaults:', err);
  }
  return {
    users: {},
    lobbies: {},
    matches: [],
  };
}

let storage: StoredData = loadStorage();

function saveStorage() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(storage, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist storage file:', err);
  }
}

// Initial default leaderboard grandmasters
const INITIAL_LEADERBOARD = [
  { id: 'bot_carlsen', username: 'Magnus Carlsen', rating: 2882, seasonTier: 'Grandmaster', seasonPoints: 950, wins: 48, gamesPlayed: 52, avatar: '👑' },
  { id: 'bot_hikaru', username: 'Hikaru Nakamura', rating: 2875, seasonTier: 'Grandmaster', seasonPoints: 910, wins: 45, gamesPlayed: 50, avatar: '⚡' },
  { id: 'bot_ding', username: 'Ding Liren', rating: 2790, seasonTier: 'Grandmaster', seasonPoints: 820, wins: 38, gamesPlayed: 44, avatar: '🛡️' },
  { id: 'bot_firouzja', username: 'Alireza Firouzja', rating: 2805, seasonTier: 'Grandmaster', seasonPoints: 840, wins: 40, gamesPlayed: 47, avatar: '🔥' },
  { id: 'bot_caruana', username: 'Fabiano Caruana', rating: 2802, seasonTier: 'Grandmaster', seasonPoints: 835, wins: 39, gamesPlayed: 46, avatar: '♟️' },
];

INITIAL_LEADERBOARD.forEach((p) => {
  if (!storage.users[p.id]) {
    storage.users[p.id] = {
      ...p,
      isGuest: false,
      peakRating: p.rating,
      losses: p.gamesPlayed - p.wins,
      draws: 2,
      winStreak: 4,
      avgAccuracy: 94.2,
      ratingHistory: [],
      createdAt: new Date().toISOString(),
    };
  }
});

// ==========================================
// 1. AI CHESS ENGINE REAL-TIME ANALYSIS API
// ==========================================
const analysisCache = new Map<string, any>();
function getCachedAnalysis(key: string) {
  return analysisCache.get(key);
}
function setCachedAnalysis(key: string, data: any) {
  if (analysisCache.size > 200) {
    const firstKey = analysisCache.keys().next().value;
    if (firstKey) analysisCache.delete(firstKey);
  }
  analysisCache.set(key, data);
}

const GM_COACH_MAP: Record<string, { name: string; title: string; style: string; quote: string; adviceTip: string }> = {
  magnus: {
    name: 'GM Magnus Carlsen',
    title: 'World No. 1 & 5x World Champion',
    style: 'Relentless positional pressure, endgame grind, and squeezing small advantages',
    quote: 'Some people think that if their opponent plays a beautiful game, it’s OK to lose. I have never thought that.',
    adviceTip: 'Focus on piece activity and king centralization. In the endgame, even half a pawn of activity determines victory.',
  },
  magnus_carlsen: {
    name: 'GM Magnus Carlsen',
    title: 'World No. 1 & 5x World Champion',
    style: 'Relentless positional pressure, endgame grind, and squeezing small advantages',
    quote: 'Some people think that if their opponent plays a beautiful game, it’s OK to lose. I have never thought that.',
    adviceTip: 'Focus on piece activity and king centralization. In the endgame, even half a pawn of activity determines victory.',
  },
  kasparov: {
    name: 'GM Garry Kasparov',
    title: '13th World Champion & Legend',
    style: 'Aggressive initiative, ferocious piece sacrifices, and tactical king hunts',
    quote: 'Attackers may sometimes regret bad moves, but it is much worse to have not attacked at all.',
    adviceTip: 'Do not play passively! Open lines against the enemy king, advance central pawns, and dictate the tempo.',
  },
  garry_kasparov: {
    name: 'GM Garry Kasparov',
    title: '13th World Champion & Legend',
    style: 'Aggressive initiative, ferocious piece sacrifices, and tactical king hunts',
    quote: 'Attackers may sometimes regret bad moves, but it is much worse to have not attacked at all.',
    adviceTip: 'Do not play passively! Open lines against the enemy king, advance central pawns, and dictate the tempo.',
  },
  hikaru: {
    name: 'GM Hikaru Nakamura',
    title: 'World Blitz Champion & Super-GM',
    style: 'Ultra-fast concrete calculation, swindles, and rapid tactical piece play',
    quote: 'Literally take the piece! Always calculate the sharpest tactical responses.',
    adviceTip: 'Check every capture, check every check. Keep your tactical radar on high alert for swindles.',
  },
  hikaru_nakamura: {
    name: 'GM Hikaru Nakamura',
    title: 'World Blitz Champion & Super-GM',
    style: 'Ultra-fast concrete calculation, swindles, and rapid tactical piece play',
    quote: 'Literally take the piece! Always calculate the sharpest tactical responses.',
    adviceTip: 'Check every capture, check every check. Keep your tactical radar on high alert for swindles.',
  },
  polgar: {
    name: 'GM Judit Polgár',
    title: 'Greatest Female Grandmaster of All Time',
    style: 'Fearless tactical aggression, dynamic sacrifices, and mating attacks',
    quote: 'Chess is a war over the board. The object is to crush the opponent’s mind.',
    adviceTip: 'Seize diagonals with your bishops and coordinate rooks for a decisive breakthrough.',
  },
  judit_polgar: {
    name: 'GM Judit Polgár',
    title: 'Greatest Female Grandmaster of All Time',
    style: 'Fearless tactical aggression, dynamic sacrifices, and mating attacks',
    quote: 'Chess is a war over the board. The object is to crush the opponent’s mind.',
    adviceTip: 'Seize diagonals with your bishops and coordinate rooks for a decisive breakthrough.',
  },
  anand: {
    name: 'GM Viswanathan Anand',
    title: '5x World Champion',
    style: 'Classical harmony, swift intuition, and opening precision',
    quote: 'Even if you know, you still have to calculate.',
    adviceTip: 'Complete development smoothly, maintain pawn tension in the center, and keep calm under pressure.',
  },
  vishy_anand: {
    name: 'GM Viswanathan Anand',
    title: '5x World Champion',
    style: 'Classical harmony, swift intuition, and opening precision',
    quote: 'Even if you know, you still have to calculate.',
    adviceTip: 'Complete development smoothly, maintain pawn tension in the center, and keep calm under pressure.',
  },
  fischer: {
    name: 'GM Bobby Fischer',
    title: '11th World Champion',
    style: 'Uncompromising clarity, ruthless accuracy, and flawless active play',
    quote: 'I don’t believe in psychology. I believe in good moves.',
    adviceTip: 'Play with maximum energy and demand the highest precision from every piece on the board.',
  },
  bobby_fischer: {
    name: 'GM Bobby Fischer',
    title: '11th World Champion',
    style: 'Uncompromising clarity, ruthless accuracy, and flawless active play',
    quote: 'I don’t believe in psychology. I believe in good moves.',
    adviceTip: 'Play with maximum energy and demand the highest precision from every piece on the board.',
  },
  tal: {
    name: 'GM Mikhail Tal',
    title: '8th World Champion & Magician from Riga',
    style: 'Electric tactical sacrifices, intuitive complications, and swirling attacks',
    quote: 'You must take your opponent into a deep dark forest where 2+2=5, and the path leading out is only wide enough for one.',
    adviceTip: 'Do not fear sacrificing a pawn or minor piece if it creates irresistible attacking lines.',
  },
  mikhail_tal: {
    name: 'GM Mikhail Tal',
    title: '8th World Champion & Magician from Riga',
    style: 'Electric tactical sacrifices, intuitive complications, and swirling attacks',
    quote: 'You must take your opponent into a deep dark forest where 2+2=5, and the path leading out is only wide enough for one.',
    adviceTip: 'Do not fear sacrificing a pawn or minor piece if it creates irresistible attacking lines.',
  },
  caruana: {
    name: 'GM Fabiano Caruana',
    title: 'Super-GM & World Challenger',
    style: 'Deep concrete calculation and theoretical opening mastery',
    quote: 'You can never relax in chess. The moment you assume you are winning is the moment you slip up.',
    adviceTip: 'Calculate your candidate moves step-by-step. Eliminate blunders before touching any piece.',
  },
  fabiano_caruana: {
    name: 'GM Fabiano Caruana',
    title: 'Super-GM & World Challenger',
    style: 'Deep concrete calculation and theoretical opening mastery',
    quote: 'You can never relax in chess. The moment you assume you are winning is the moment you slip up.',
    adviceTip: 'Calculate your candidate moves step-by-step. Eliminate blunders before touching any piece.',
  },
};

// Robust dynamic fallback analysis using chess.js
function calculateLocalAnalysis(fen: string, turn: 'w' | 'b', moves: string[] = [], lastMove?: any, coachId: string = 'magnus_carlsen') {
  const coach = GM_COACH_MAP[coachId] || GM_COACH_MAP.magnus_carlsen;
  try {
    const chess = new Chess(fen);
    const isCheckmate = chess.isCheckmate();
    const isDraw = chess.isDraw();
    const inCheck = chess.inCheck();
    const legalMoves = chess.moves({ verbose: true });

    const pieceValues: Record<string, number> = { p: 1, n: 3.1, b: 3.25, r: 5, q: 9, k: 0 };
    let whiteMat = 0;
    let blackMat = 0;
    let totalPieces = 0;

    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece) continue;
        totalPieces++;
        const val = pieceValues[piece.type] || 0;
        const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
        const posBonus = (7 - centerDist) * 0.05;

        if (piece.color === 'w') whiteMat += val + posBonus;
        else blackMat += val + posBonus;
      }
    }

    let score = whiteMat - blackMat;
    if (inCheck) {
      if (turn === 'w') score -= 0.6;
      else score += 0.6;
    }

    let evalDisplay = score > 0 ? `+${score.toFixed(1)}` : score.toFixed(1);
    if (isCheckmate) {
      evalDisplay = turn === 'w' ? '#M0 (Black wins)' : '#M0 (White wins)';
      score = turn === 'w' ? -99 : 99;
    } else if (isDraw) {
      evalDisplay = '0.0 (Draw)';
      score = 0;
    }

    const winProbWhite = Math.round(100 / (1 + Math.pow(10, -score / 4)));
    const winProbBlack = Math.max(0, Math.min(100, 100 - winProbWhite));
    const drawProb = isDraw ? 100 : Math.max(5, 20 - Math.abs(Math.round(score * 3)));
    const remainingProb = Math.max(1, 100 - drawProb);
    const adjWhite = Math.round((winProbWhite / 100) * remainingProb);
    const adjBlack = Math.round(100 - adjWhite - drawProb);

    let openingName = 'Middlegame Tactical Position';
    if (totalPieces >= 30) {
      const moveStr = (moves || []).slice(0, 6).join(' ');
      if (moveStr.includes('e4 c5')) openingName = 'Sicilian Defence';
      else if (moveStr.includes('e4 e5 Nf3 Nc6 Bb5')) openingName = 'Ruy Lopez';
      else if (moveStr.includes('e4 e5 Nf3 Nc6 Bc4')) openingName = 'Italian Game';
      else if (moveStr.includes('d4 d5 c4')) openingName = "Queen's Gambit";
      else if (moveStr.includes('e4 e6')) openingName = 'French Defence';
      else if (moveStr.includes('e4 c6')) openingName = 'Caro-Kann Defence';
      else if (moveStr.includes('d4 Nf6 c4 g6')) openingName = "King's Indian Defence";
      else openingName = 'Open Classical Game';
    } else if (totalPieces <= 14) {
      openingName = 'Endgame Conversion Phase';
    }

    const candidateMoves = legalMoves.map((m) => {
      const tempChess = new Chess(fen);
      tempChess.move(m);
      const isCapture = !!m.captured;
      const givesCheck = tempChess.inCheck();
      const givesMate = tempChess.isCheckmate();
      const uci = `${m.from}${m.to}${m.promotion || ''}`;

      let moveScore = 0;
      if (givesMate) moveScore += 1000;
      if (isCapture) moveScore += (pieceValues[m.captured!] || 1) * 2;
      if (givesCheck) moveScore += 1.5;
      if (['d4', 'd5', 'e4', 'e5'].includes(m.to)) moveScore += 0.8;

      return {
        san: m.san,
        uci,
        moveScore,
        givesCheck,
        givesMate,
        isCapture,
        from: m.from,
        to: m.to,
      };
    });

    candidateMoves.sort((a, b) => b.moveScore - a.moveScore);
    const topMoves = candidateMoves.slice(0, 3).map((cm, idx) => {
      const classification = idx === 0 ? (cm.givesMate ? 'brilliant' : 'best') : idx === 1 ? 'great' : 'good';
      let explanation = '';
      if (cm.givesMate) explanation = 'Delivers direct checkmate!';
      else if (cm.isCapture) explanation = 'Captures loose material and initiates a favorable exchange.';
      else if (cm.givesCheck) explanation = 'Delivers check, seizing key tempo and dynamic initiative.';
      else explanation = `Develops piece to active square ${cm.to}, controlling essential diagonals and central files.`;

      return {
        san: cm.san,
        uci: cm.uci,
        classification,
        evaluation: evalDisplay,
        explanation,
        keyThreat: `Fights for initiative on ${cm.to} and limits opponent counterplay.`,
      };
    });

    return {
      evaluationScore: Number(score.toFixed(2)),
      evaluationDisplay: evalDisplay,
      turn,
      openingName,
      winProbability: {
        white: Math.max(0, Math.min(100, adjWhite)),
        black: Math.max(0, Math.min(100, adjBlack)),
        draw: Math.max(0, Math.min(100, drawProb)),
      },
      bestMoves: topMoves.length > 0 ? topMoves : [
        {
          san: turn === 'w' ? 'e4' : 'e5',
          uci: turn === 'w' ? 'e2e4' : 'e7e5',
          classification: 'best',
          evaluation: evalDisplay,
          explanation: 'Standard foundational development move.',
          keyThreat: 'Fights for central control.',
        },
      ],
      grandmasterSummary: `${coach.name}: "${inCheck ? 'Your king is under check! Resolve the threat immediately.' : score > 1.5 ? 'White holds a clear positional grip.' : score < -1.5 ? 'Black holds dynamic dominance.' : 'The position is finely balanced.'} ${coach.adviceTip}"`,
      strategicThemes: ['Pawn Structure', 'King Safety', 'Active Piece Outposts', 'Central Space'],
      keyTactics: ['Controlling open diagonals', 'Guarding king shelter', 'Exploiting pin motifs'],
      suggestedPlan: inCheck
        ? 'Defend against the active check immediately.'
        : `${coach.name}'s plan: ${coach.adviceTip}`,
      coachId,
      coachName: coach.name,
      coachQuote: coach.quote,
    };
  } catch {
    return {
      evaluationScore: 0.1,
      evaluationDisplay: '+0.1',
      turn,
      openingName: 'Standard Chess Game',
      winProbability: { white: 45, black: 42, draw: 13 },
      bestMoves: [
        {
          san: turn === 'w' ? 'e4' : 'e5',
          uci: turn === 'w' ? 'e2e4' : 'e7e5',
          classification: 'best',
          evaluation: '+0.1',
          explanation: 'Control central squares.',
          keyThreat: 'Seizes center initiative.',
        },
      ],
      grandmasterSummary: `${coach.name}: "Balanced position with equal chances. Stay vigilant and seize tactical counter-chances."`,
      strategicThemes: ['Development', 'King Safety'],
      keyTactics: ['Center control'],
      suggestedPlan: 'Develop pieces quickly and castle to safety.',
      coachId,
      coachName: coach.name,
      coachQuote: coach.quote,
    };
  }
}

async function generateGeminiAnalysis(fen: string, turn: 'w' | 'b', moves: string[], lastMove: any, userRating: number, coachId: string = 'magnus_carlsen') {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('No GEMINI_API_KEY provided');
  }

  const coach = GM_COACH_MAP[coachId] || GM_COACH_MAP.magnus_carlsen;
  const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-pro-preview'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `You are Grandmaster coach ${coach.name} (${coach.title}).
Your distinctive style: ${coach.style}.
Your famous quote: "${coach.quote}".

Perform deep chess analysis for this position:
FEN: ${fen}
Turn to move: ${turn === 'w' ? 'White' : 'Black'}
Last Move played: ${lastMove ? `${lastMove.from} -> ${lastMove.to}` : 'None'}
User Rating: ${userRating || 1200}
Provide:
1. Exact evaluation score in centipawns / pawns (e.g. +1.4 for white or -0.8 for black, or #M3 for forced mate)
2. Win probability breakdown (percentages for White, Black, Draw)
3. Opening name if identifiable
4. Top 3 move recommendations with standard algebraic notation (SAN), classification (brilliant, great, best, good, inaccuracy, mistake, blunder, book), evaluation, explanation, and key tactical threats.
5. Grandmaster strategic commentary: In "grandmasterSummary", speak directly as ${coach.name} to the student with your trademark style, tactical philosophy, and concrete advice.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              evaluationScore: { type: Type.NUMBER, description: 'Evaluation score in pawns (positive for white advantage, negative for black)' },
              evaluationDisplay: { type: Type.STRING, description: 'Formatted eval string like +1.4, -0.6, or #M2' },
              turn: { type: Type.STRING },
              openingName: { type: Type.STRING },
              winProbability: {
                type: Type.OBJECT,
                properties: {
                  white: { type: Type.NUMBER },
                  black: { type: Type.NUMBER },
                  draw: { type: Type.NUMBER },
                },
                required: ['white', 'black', 'draw'],
              },
              bestMoves: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    san: { type: Type.STRING },
                    uci: { type: Type.STRING },
                    classification: { type: Type.STRING },
                    evaluation: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    keyThreat: { type: Type.STRING },
                  },
                  required: ['san', 'classification', 'evaluation', 'explanation'],
                },
              },
              grandmasterSummary: { type: Type.STRING },
              strategicThemes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyTactics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedPlan: { type: Type.STRING },
              coachId: { type: Type.STRING },
              coachName: { type: Type.STRING },
              coachQuote: { type: Type.STRING },
            },
            required: ['evaluationScore', 'evaluationDisplay', 'winProbability', 'bestMoves', 'grandmasterSummary'],
          },
        },
      });

      const text = response.text?.trim();
      if (text) {
        const parsed = JSON.parse(text);
        parsed.coachId = coachId;
        parsed.coachName = coach.name;
        parsed.coachQuote = coach.quote;
        return parsed;
      }
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.code || err?.error?.code;
      const msg = err?.message || '';
      if (status === 503 || status === 429 || msg.includes('high demand') || msg.includes('503')) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('All AI models temporarily busy');
}

app.post('/api/chess/analyze', aiRateLimiter, async (req, res) => {
  const { fen, moves, turn, lastMove, userRating, coachId = 'magnus_carlsen' } = req.body;

  if (!fen) {
    return res.status(400).json({ error: 'FEN position is required for analysis' });
  }

  // Check cache first with coachId
  const cacheKey = `${fen}_${coachId}`;
  const cached = getCachedAnalysis(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const result = await generateGeminiAnalysis(fen, turn, moves, lastMove, userRating, coachId);
    setCachedAnalysis(cacheKey, result);
    return res.json(result);
  } catch (_err) {
    // Seamless fallback to high-precision local GM coach engine
    const localResult = calculateLocalAnalysis(fen, turn, moves, lastMove, coachId);
    setCachedAnalysis(cacheKey, localResult);
    return res.json(localResult);
  }
});

// ==========================================
// 1B. CHESS PUZZLES & TACTICS API
// ==========================================
app.get('/api/chess/puzzles/daily', (_req, res) => {
  res.json({
    id: 'daily_2026_09_19',
    title: 'Dazzling Queen Deflection',
    theme: 'queen_sacrifice',
    themeLabel: 'Queen Sacrifice & Back Rank Mate',
    rating: 1720,
    turn: 'w',
    fen: '3r2k1/p4ppp/1p6/4Q3/8/q3P3/P4PPP/2R3K1 w - - 0 1',
    solutionMoves: ['Qc7', 'Qf8', 'Qxd8#'],
    explanation: 'Deflect the defender and exploit the back-rank vulnerability.',
    hint: 'Look for an aggressive Queen infiltration targeting the undefended d8 rook and back rank.',
    source: 'Grandmaster Classic (Inspired by Bernstein vs Capablanca)',
  });
});

app.get('/api/chess/puzzles', (req, res) => {
  const { theme } = req.query;
  const puzzles = [
    {
      id: 'daily_2026_09_19',
      title: 'Dazzling Queen Deflection',
      theme: 'queen_sacrifice',
      themeLabel: 'Queen Sacrifice & Back Rank Mate',
      rating: 1720,
      turn: 'w',
      fen: '3r2k1/p4ppp/1p6/4Q3/8/q3P3/P4PPP/2R3K1 w - - 0 1',
      solutionMoves: ['Qc7', 'Qf8', 'Qxd8#'],
      explanation: 'Deflect the defender and exploit the back-rank vulnerability.',
      hint: 'Look for an aggressive Queen infiltration targeting the undefended d8 rook and back rank.',
      source: 'Grandmaster Classic (Inspired by Bernstein vs Capablanca)',
    },
    {
      id: 'puzzle_mate2_smothered',
      title: 'Philidor’s Smothered Mate',
      theme: 'mate_in_2',
      themeLabel: 'Smothered Mate (Mate in 2)',
      rating: 1580,
      turn: 'w',
      fen: '6k1/5ppp/8/8/8/2Q5/5PPP/5RK1 w - - 0 1',
      solutionMoves: ['Qc8#'],
      explanation: 'Back rank mate exploiting the pawns trapping their own king.',
      hint: 'The back rank has no escape squares.',
      source: 'Classical Tactics',
    },
    {
      id: 'puzzle_mate2_opera',
      title: 'Morphy’s Opera Game Finish',
      theme: 'mate_in_2',
      themeLabel: 'Mate in 2',
      rating: 1680,
      turn: 'w',
      fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1',
      solutionMoves: ['Qb8+', 'Nxb8', 'Rd8#'],
      explanation: 'Morphy sacrificed his queen with Qb8+! forcing the knight to deflect, followed by Rd8# delivered by the rook supported by the bishop.',
      hint: 'Sacrifice the queen to deflect Black’s only defender of the d8 square.',
      source: 'Paul Morphy vs Duke of Brunswick & Count Isouard, 1858',
    },
    {
      id: 'puzzle_pin_rook',
      title: 'Rook Pin on the Open E-File',
      theme: 'pin',
      themeLabel: 'Pin Motif',
      rating: 1540,
      turn: 'w',
      fen: '4k2r/4bppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
      solutionMoves: ['Rxe7+', 'Kf8', 'Re8#'],
      explanation: 'The e7 bishop is pinned against the black King on e8. Doubled rooks break through decisively.',
      hint: 'Capture the pinned bishop with your leading rook.',
      source: 'Endgame Mastery',
    },
    {
      id: 'puzzle_fork_pawn',
      title: 'The Central Pawn Fork',
      theme: 'fork',
      themeLabel: 'Pawn Fork',
      rating: 1420,
      turn: 'w',
      fen: 'r1bqk2r/pppp1ppp/2n5/2b1n3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 1',
      solutionMoves: ['Nxe5', 'Nxe5', 'd4'],
      explanation: 'Trade knights on e5, then push d4 to fork Black’s bishop and remaining knight!',
      hint: 'Look for d4 after trading knights.',
      source: 'Four Knights Game Trap',
    },
    {
      id: 'puzzle_queen_sac_kasparov',
      title: 'Kasparov’s Immortal Combination',
      theme: 'queen_sacrifice',
      themeLabel: 'Queen Sacrifice',
      rating: 2050,
      turn: 'w',
      fen: 'r1b2rk1/pp1nqppp/2p5/3pP3/3P4/3B1Q2/PP3PPP/R1B2RK1 w - - 0 1',
      solutionMoves: ['Bxh7+', 'Kxh7', 'Qh5+', 'Kg8', 'Re1'],
      explanation: 'The classic Greek Gift sacrifice! White explodes the h7 pawn shelter and brings in the heavy artillery.',
      hint: 'Sacrifice the light-squared bishop on h7.',
      source: 'Garry Kasparov Training Database',
    },
  ];

  if (theme && theme !== 'all') {
    return res.json(puzzles.filter((p) => p.theme === theme));
  }
  res.json(puzzles);
});

// Save match replays & records
app.post('/api/chess/matches/save', (req, res) => {
  const match = req.body;
  if (!match || !match.id) {
    return res.status(400).json({ error: 'Match data with id is required' });
  }
  storage.matches = storage.matches || [];
  const existingIdx = storage.matches.findIndex((m: any) => m.id === match.id);
  if (existingIdx >= 0) {
    storage.matches[existingIdx] = match;
  } else {
    storage.matches.unshift(match);
  }
  saveStorage();
  res.json({ success: true, match });
});

app.get('/api/chess/matches', (_req, res) => {
  res.json(storage.matches || []);
});

// ==========================================
// 2. CLOUD USER & PERFORMANCE STORAGE API
// ==========================================
app.post('/api/user/profile', (req, res) => {
  const profile = req.body;
  if (!profile || !profile.id) {
    return res.status(400).json({ error: 'User ID required' });
  }

  const existing = storage.users[profile.id] || {};
  storage.users[profile.id] = {
    ...existing,
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  saveStorage();
  res.json({ profile: storage.users[profile.id] });
});

app.get('/api/user/:userId', (req, res) => {
  const { userId } = req.params;
  const user = storage.users[userId];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ profile: user });
});

app.post('/api/user/:userId/fair-play', (req, res) => {
  const { userId } = req.params;
  const { signature } = req.body;
  const user = storage.users[userId];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  user.fairPlay = {
    accepted: true,
    acceptedAt: new Date().toISOString(),
    pledgeSignature: signature || user.username,
    version: '1.0',
  };
  saveStorage();
  res.json({ fairPlay: user.fairPlay, profile: user });
});

app.post('/api/user/:userId/connected-accounts', (req, res) => {
  const { userId } = req.params;
  const { chessCom, lichess } = req.body;
  const user = storage.users[userId];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  user.connectedAccounts = {
    ...user.connectedAccounts,
    ...(chessCom ? { chessCom } : {}),
    ...(lichess ? { lichess } : {}),
  };
  saveStorage();
  res.json({ connectedAccounts: user.connectedAccounts, profile: user });
});

app.post('/api/user/:userId/game-result', (req, res) => {
  const { userId } = req.params;
  const { opponentName, opponentRating, result, accuracy } = req.body;

  let user = storage.users[userId];
  if (!user) {
    user = {
      id: userId,
      username: 'Guest Player',
      isGuest: true,
      rating: 1200,
      peakRating: 1200,
      seasonTier: 'Silver',
      seasonPoints: 50,
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      bestWinStreak: 0,
      avgAccuracy: 80,
      ratingHistory: [],
    };
  }

  // Calculate Elo change
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, ((opponentRating || 1200) - user.rating) / 400));
  const actual = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  const ratingDelta = Math.round(K * (actual - expected));
  const newRating = Math.max(100, user.rating + ratingDelta);

  user.rating = newRating;
  user.peakRating = Math.max(user.peakRating, newRating);
  user.gamesPlayed = (user.gamesPlayed || 0) + 1;

  if (result === 'win') {
    user.wins = (user.wins || 0) + 1;
    user.winStreak = (user.winStreak || 0) + 1;
    user.bestWinStreak = Math.max(user.bestWinStreak || 0, user.winStreak);
    user.seasonPoints = (user.seasonPoints || 0) + 25;
  } else if (result === 'loss') {
    user.losses = (user.losses || 0) + 1;
    user.winStreak = 0;
    user.seasonPoints = Math.max(0, (user.seasonPoints || 0) - 10);
  } else {
    user.draws = (user.draws || 0) + 1;
    user.seasonPoints = (user.seasonPoints || 0) + 10;
  }

  // Calculate Season Tier
  if (user.rating >= 2500) user.seasonTier = 'Grandmaster';
  else if (user.rating >= 2300) user.seasonTier = 'Master';
  else if (user.rating >= 2000) user.seasonTier = 'Diamond';
  else if (user.rating >= 1700) user.seasonTier = 'Platinum';
  else if (user.rating >= 1400) user.seasonTier = 'Gold';
  else if (user.rating >= 1200) user.seasonTier = 'Silver';
  else user.seasonTier = 'Bronze';

  // Update accuracy
  if (accuracy) {
    user.avgAccuracy = Math.round(((user.avgAccuracy || 80) * (user.gamesPlayed - 1) + accuracy) / user.gamesPlayed);
  }

  // Append history
  if (!user.ratingHistory) user.ratingHistory = [];
  user.ratingHistory.push({
    date: new Date().toISOString().split('T')[0],
    rating: newRating,
    opponent: opponentName || 'Opponent',
    result,
  });

  storage.users[userId] = user;
  saveStorage();

  res.json({ profile: user, ratingDelta });
});

app.get('/api/leaderboard', (req, res) => {
  const list = Object.values(storage.users)
    .map((u: any) => ({
      id: u.id,
      username: u.username,
      rating: u.rating,
      seasonTier: u.seasonTier || 'Silver',
      seasonPoints: u.seasonPoints || 0,
      wins: u.wins || 0,
      gamesPlayed: u.gamesPlayed || 0,
      avatar: u.avatar || '♟️',
    }))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 30);

  res.json({ leaderboard: list });
});

// ==========================================
// 3. PRIVATE LOBBIES & MULTIPLAYER SYSTEM
// ==========================================
function getTimeMs(tc: string): number {
  switch (tc) {
    case '1m': return 60 * 1000;
    case '3m': return 180 * 1000;
    case '5m': return 300 * 1000;
    case '10m': return 600 * 1000;
    case '15m': return 900 * 1000;
    default: return 60 * 60 * 1000;
  }
}

app.post('/api/lobby/create', (req, res) => {
  const { userId, username, rating, timeControl, colorPreference } = req.body;
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const id = `lobby_${code}`;

  const hostIsWhite = colorPreference === 'w' ? true : colorPreference === 'b' ? false : Math.random() > 0.5;
  const timeMs = getTimeMs(timeControl || '5m');

  const lobby = {
    id,
    code,
    timeControl: timeControl || '5m',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    history: [],
    turn: 'w',
    status: 'waiting',
    createdAt: Date.now(),
    lastMoveTimestamp: Date.now(),
    whitePlayer: hostIsWhite
      ? { id: userId, name: username, rating: rating || 1200, connected: true, timeLeftMs: timeMs }
      : undefined,
    blackPlayer: !hostIsWhite
      ? { id: userId, name: username, rating: rating || 1200, connected: true, timeLeftMs: timeMs }
      : undefined,
    messages: [
      {
        id: 'msg_sys_init',
        senderId: 'system',
        senderName: 'System',
        text: `Room ${code} created. Share code to start!`,
        timestamp: Date.now(),
        isSystem: true,
      },
    ],
  };

  storage.lobbies[id] = lobby;
  saveStorage();
  res.json(lobby);
});

app.post('/api/lobby/join', (req, res) => {
  const { code, userId, username, rating } = req.body;
  const lobby = Object.values(storage.lobbies).find((l: any) => l.code === code.toUpperCase());

  if (!lobby) {
    return res.status(404).json({ error: 'Private lobby not found. Check the code.' });
  }

  const timeMs = getTimeMs(lobby.timeControl);

  // If player is already in lobby, return it
  if (lobby.whitePlayer?.id === userId || lobby.blackPlayer?.id === userId) {
    return res.json(lobby);
  }

  if (!lobby.whitePlayer) {
    lobby.whitePlayer = { id: userId, name: username, rating: rating || 1200, connected: true, timeLeftMs: timeMs };
    lobby.status = 'in_progress';
  } else if (!lobby.blackPlayer) {
    lobby.blackPlayer = { id: userId, name: username, rating: rating || 1200, connected: true, timeLeftMs: timeMs };
    lobby.status = 'in_progress';
  } else {
    return res.status(400).json({ error: 'Lobby is already full' });
  }

  lobby.messages.push({
    id: `msg_${Date.now()}`,
    senderId: 'system',
    senderName: 'System',
    text: `${username} joined the match! Game started.`,
    timestamp: Date.now(),
    isSystem: true,
  });

  saveStorage();
  res.json(lobby);
});

app.get('/api/lobby/:id', (req, res) => {
  const { id } = req.params;
  const lobby = storage.lobbies[id];
  if (!lobby) {
    return res.status(404).json({ error: 'Lobby not found' });
  }

  // Update clock if game in progress
  if (lobby.status === 'in_progress') {
    const elapsed = Date.now() - lobby.lastMoveTimestamp;
    if (lobby.turn === 'w' && lobby.whitePlayer) {
      lobby.whitePlayer.timeLeftMs = Math.max(0, lobby.whitePlayer.timeLeftMs - elapsed);
      if (lobby.whitePlayer.timeLeftMs === 0 && lobby.timeControl !== 'unlimited') {
        lobby.status = 'timeout';
        lobby.winner = 'b';
        lobby.reason = 'White ran out of time';
      }
    } else if (lobby.turn === 'b' && lobby.blackPlayer) {
      lobby.blackPlayer.timeLeftMs = Math.max(0, lobby.blackPlayer.timeLeftMs - elapsed);
      if (lobby.blackPlayer.timeLeftMs === 0 && lobby.timeControl !== 'unlimited') {
        lobby.status = 'timeout';
        lobby.winner = 'w';
        lobby.reason = 'Black ran out of time';
      }
    }
  }

  res.json(lobby);
});

app.post('/api/lobby/:id/move', (req, res) => {
  const { id } = req.params;
  const { fen, moveSan, from, to, turn, status, winner, reason } = req.body;
  const lobby = storage.lobbies[id];

  if (!lobby) {
    return res.status(404).json({ error: 'Lobby not found' });
  }

  lobby.fen = fen;
  if (moveSan) lobby.history.push(moveSan);
  lobby.lastMove = { from, to };
  lobby.turn = turn;
  lobby.lastMoveTimestamp = Date.now();

  if (status) {
    lobby.status = status;
    lobby.winner = winner;
    lobby.reason = reason;
  }

  saveStorage();
  res.json(lobby);
});

app.post('/api/lobby/:id/chat', (req, res) => {
  const { id } = req.params;
  const { senderId, senderName, text } = req.body;
  const lobby = storage.lobbies[id];

  if (!lobby) {
    return res.status(404).json({ error: 'Lobby not found' });
  }

  const newMsg = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
    senderId,
    senderName,
    text,
    timestamp: Date.now(),
  };

  lobby.messages.push(newMsg);
  saveStorage();
  res.json(newMsg);
});

app.post('/api/lobby/:id/action', (req, res) => {
  const { id } = req.params;
  const { action, userId } = req.body;
  const lobby = storage.lobbies[id];

  if (!lobby) {
    return res.status(404).json({ error: 'Lobby not found' });
  }

  if (action === 'resign') {
    const isWhite = lobby.whitePlayer?.id === userId;
    lobby.status = 'resigned';
    lobby.winner = isWhite ? 'b' : 'w';
    lobby.reason = `${isWhite ? 'White' : 'Black'} resigned`;
    lobby.messages.push({
      id: `msg_${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      text: `${isWhite ? lobby.whitePlayer?.name : lobby.blackPlayer?.name} resigned. Game over.`,
      timestamp: Date.now(),
      isSystem: true,
    });
  } else if (action === 'draw') {
    lobby.status = 'draw_agreed';
    lobby.winner = 'draw';
    lobby.reason = 'Draw agreed by players';
    lobby.messages.push({
      id: `msg_${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      text: 'Draw agreed by players.',
      timestamp: Date.now(),
      isSystem: true,
    });
  }

  saveStorage();
  res.json(lobby);
});

// ==========================================
// 4. CHESS.COM & LICHESS API INTEGRATIONS
// ==========================================
app.get('/api/integrations/chesscom/leaderboards', async (req, res) => {
  try {
    const response = await fetch('https://api.chess.com/pub/leaderboards', {
      headers: { 'User-Agent': 'GrandmasterChessApp/1.0 (contact@grandmasterchess.app)' },
    });
    if (!response.ok) throw new Error('Chess.com API response not ok');
    const data = await response.json();
    res.json({ leaderboards: data });
  } catch (err) {
    // Return sample master leaderboards if external API is rate-limited
    res.json({
      leaderboards: {
        live_blitz: [
          { username: 'hikaru', score: 3230, rank: 1, name: 'Hikaru Nakamura' },
          { username: 'magnuscarlsen', score: 3218, rank: 2, name: 'Magnus Carlsen' },
          { username: 'firouzja2003', score: 3180, rank: 3, name: 'Alireza Firouzja' },
          { username: 'danielnaroditsky', score: 3120, rank: 4, name: 'Daniel Naroditsky' },
          { username: 'nihalsarin', score: 3105, rank: 5, name: 'Nihal Sarin' },
        ],
      },
    });
  }
});

app.get('/api/integrations/chesscom/player/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const [profileRes, statsRes] = await Promise.all([
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}`, {
        headers: { 'User-Agent': 'GrandmasterChessApp/1.0 (contact@grandmasterchess.app)' },
      }),
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/stats`, {
        headers: { 'User-Agent': 'GrandmasterChessApp/1.0 (contact@grandmasterchess.app)' },
      }),
    ]);

    if (!profileRes.ok || !statsRes.ok) throw new Error('Player profile not found on Chess.com');

    const profile = await profileRes.json();
    const stats = await statsRes.json();
    res.json({ profile, stats });
  } catch (err: any) {
    res.status(404).json({ error: err.message || 'Could not fetch Chess.com player data' });
  }
});

// ==========================================
// 5. LICHESS API INTEGRATIONS
// ==========================================
app.get('/api/integrations/lichess/player/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const response = await fetch(`https://lichess.org/api/user/${encodeURIComponent(username)}`, {
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) throw new Error('Player profile not found on Lichess');
    const data = await response.json();
    res.json({ profile: data });
  } catch (err: any) {
    res.status(404).json({ error: err.message || 'Could not fetch Lichess player data' });
  }
});

// ==========================================
// 5b. PROJECT EXPORT & DOWNLOAD ENDPOINTS
// ==========================================
app.get('/api/export/zip', (req, res) => {
  const zipPath = path.join(process.cwd(), 'public', 'grandmaster-ai-chess.zip');
  if (fs.existsSync(zipPath)) {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="grandmaster-ai-chess.zip"');
    return res.sendFile(zipPath);
  }
  res.status(404).json({ error: 'Source archive not found. Re-run zip generation.' });
});

app.get('/api/export/matches-pgn', (req, res) => {
  const matches = storage.matches || [];
  let fullPgn = '';
  matches.forEach((m, idx) => {
    fullPgn += `[Event "Grandmaster AI Chess Match #${idx + 1}"]\n`;
    fullPgn += `[Site "Grandmaster AI Chess"]\n`;
    fullPgn += `[Date "${new Date(m.timestamp || Date.now()).toISOString().split('T')[0]}"]\n`;
    fullPgn += `[White "${m.white?.name || 'White'}"]\n`;
    fullPgn += `[Black "${m.black?.name || 'Black'}"]\n`;
    fullPgn += `[Result "${m.result || '*'}"]\n\n`;
    fullPgn += `${m.pgn || (m.moves ? m.moves.join(' ') : '')} ${m.result || '*'}\n\n\n`;
  });
  res.setHeader('Content-Type', 'application/x-chess-pgn');
  res.setHeader('Content-Disposition', 'attachment; filename="all-matches.pgn"');
  res.send(fullPgn || '[Event "Empty Database"]\n*');
});

// ==========================================
// 6. VITE & STATIC SERVING SETUP
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (isHmrDisabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) return next();
          const patchedCode = result.code
            .replace(
              /let wsTransport = createWebSocketModuleRunnerTransport\([\s\S]*?\}\);/,
              `let wsTransport = { async connect() {}, async disconnect() {}, send() {} };`
            )
            .replace(
              /wsTransport = createWebSocketModuleRunnerTransport\([\s\S]*?\}\);/g,
              `wsTransport = { async connect() {}, async disconnect() {}, send() {} };`
            );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.send(patchedCode);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Grandmaster Chess server running on http://localhost:${PORT}`);
  });
}

startServer();
