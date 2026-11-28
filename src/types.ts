export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface MoveRecommendation {
  san: string;
  uci: string;
  classification: 'brilliant' | 'great' | 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' | 'book';
  evaluation: string;
  explanation: string;
  keyThreat?: string;
}

export interface DeepAnalysisResult {
  evaluationScore: number; // e.g. +1.5 or -0.8
  evaluationDisplay: string; // e.g. "+1.5" or "#M3"
  turn: 'w' | 'b';
  openingName?: string;
  winProbability: {
    white: number;
    black: number;
    draw: number;
  };
  bestMoves: MoveRecommendation[];
  grandmasterSummary: string;
  strategicThemes: string[];
  keyTactics: string[];
  suggestedPlan: string;
  coachId?: string;
  coachName?: string;
  coachQuote?: string;
}

export interface FairPlayAgreement {
  accepted: boolean;
  acceptedAt?: string;
  pledgeSignature?: string;
  version: string;
}

export interface ConnectedChessAccount {
  platform: 'chesscom' | 'lichess';
  username: string;
  rating?: number;
  title?: string;
  avatar?: string;
  verified: boolean;
  profileUrl: string;
  lastSynced: string;
  ratingBlitz?: number;
  ratingRapid?: number;
  ratingBullet?: number;
  ratingClassical?: number;
  ratingPuzzle?: number;
  connectedAt?: string;
}

export interface ConnectedAccounts {
  chessCom?: ConnectedChessAccount;
  lichess?: ConnectedChessAccount;
}

export interface UserStats {
  id: string;
  username: string;
  isGuest: boolean;
  avatar: string;
  rating: number;
  peakRating: number;
  seasonTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master' | 'Grandmaster';
  seasonPoints: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestWinStreak: number;
  avgAccuracy: number;
  ratingHistory: { date: string; rating: number; opponent: string; result: 'win' | 'loss' | 'draw' }[];
  fairPlay?: FairPlayAgreement;
  connectedAccounts?: ConnectedAccounts;
  createdAt: string;
}

export interface GMCoach {
  id: string;
  name: string;
  title: string;
  peakRating: number;
  country: string;
  flag: string;
  avatar: string;
  tagline: string;
  style: string;
  playStyle?: string;
  favoriteOpening: string;
  bio: string;
  evaluationFocus: string;
  signatureQuote: string;
  botDepth: number;
}

export type UserProfile = UserStats;
export type ConnectedGameRecord = ExternalChessGame;

export interface ExternalChessGame {
  id: string;
  platform: 'chesscom' | 'lichess';
  white: { username: string; rating?: number; result?: string };
  black: { username: string; rating?: number; result?: string };
  timeControl: string;
  fen?: string;
  pgn?: string;
  date: string;
  url: string;
  userResult?: 'win' | 'loss' | 'draw';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export type TimeControl = '1m' | '3m' | '5m' | '10m' | '15m' | 'unlimited';

export interface LobbyGame {
  id: string;
  code: string;
  whitePlayer: { id: string; name: string; rating: number; connected: boolean; timeLeftMs: number };
  blackPlayer?: { id: string; name: string; rating: number; connected: boolean; timeLeftMs: number };
  timeControl: TimeControl;
  fen: string;
  history: string[]; // SAN moves
  lastMove?: { from: string; to: string };
  turn: 'w' | 'b';
  status: 'waiting' | 'in_progress' | 'checkmate' | 'stalemate' | 'draw_agreed' | 'resigned' | 'timeout';
  winner?: 'w' | 'b' | 'draw';
  reason?: string;
  createdAt: number;
  lastMoveTimestamp: number;
  messages: ChatMessage[];
}

export type GameMode = 'offline_bot' | 'online_lobby' | 'analysis' | 'daily_puzzle';

export interface BotProfile {
  id: string;
  name: string;
  title?: string;
  avatar: string;
  rating: number;
  style: string;
  description: string;
  depth: number;
}

export interface LichessPlayerTop {
  id: string;
  username: string;
  rating: number;
  title?: string;
}

export interface ChessComLeaderboardItem {
  username: string;
  score: number;
  rank: number;
  avatar?: string;
  name?: string;
}

export type PuzzleTheme =
  | 'all'
  | 'daily'
  | 'mate_in_1'
  | 'mate_in_2'
  | 'mate_in_3'
  | 'pin'
  | 'fork'
  | 'skewer'
  | 'queen_sacrifice'
  | 'discovered_attack'
  | 'deflection'
  | 'endgame';

export interface ChessPuzzle {
  id: string;
  title: string;
  theme: PuzzleTheme;
  themeLabel: string;
  fen: string;
  turn: 'w' | 'b';
  rating: number;
  initialMove?: { from: string; to: string; san?: string };
  solutionMoves: string[]; // SAN moves array for the full solution line
  explanation: string;
  hint: string;
  source?: string;
}

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface MoveEvaluation {
  ply: number;
  moveNumber: number;
  san: string;
  turn: 'w' | 'b';
  classification: MoveClassification;
  evaluationScore: number;
  evaluationDisplay: string;
  bestAlternativeSan?: string;
  explanation: string;
  fenBefore: string;
  fenAfter: string;
  from?: string;
  to?: string;
}

export interface ReviewMoveStats {
  brilliant: number;
  great: number;
  best: number;
  good: number;
  book: number;
  inaccuracy: number;
  mistake: number;
  blunder: number;
}

export interface GameReviewResult {
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteStats: ReviewMoveStats;
  blackStats: ReviewMoveStats;
  evalHistory: { ply: number; moveNumber: number; turn: 'w' | 'b'; score: number; display: string }[];
  keyMoments: number[]; // ply indices
  coachSummary: string;
  coachId: string;
  coachName: string;
  moves: MoveEvaluation[];
  openingName?: string;
}

export interface SavedMatch {
  id: string;
  date: string;
  timestamp: number;
  white: { name: string; rating: number; isBot?: boolean; avatar?: string };
  black: { name: string; rating: number; isBot?: boolean; avatar?: string };
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  winner?: 'w' | 'b' | 'draw';
  reason: string;
  timeControl: string;
  pgn: string;
  moves: string[];
  finalFen: string;
  openingName?: string;
  whiteAccuracy?: number;
  blackAccuracy?: number;
  review?: GameReviewResult;
}

export interface OpeningCandidateMove {
  san: string;
  uci: string;
  whiteWins: number;
  draws: number;
  blackWins: number;
  totalGames: number;
}

export interface OpeningExplorerData {
  eco: string;
  name: string;
  moves: string;
  whiteWinPct: number;
  drawPct: number;
  blackWinPct: number;
  totalGames: number;
  candidateMoves: OpeningCandidateMove[];
}

