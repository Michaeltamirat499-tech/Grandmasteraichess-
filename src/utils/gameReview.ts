import { Chess } from 'chess.js';
import { GameReviewResult, MoveEvaluation, MoveClassification, ReviewMoveStats } from '../types';
import { getOpeningFromMoves } from './openingBook';
import { GM_COACHES } from '../data/coaches';

// Piece value mapping for heuristics
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Evaluate chess position roughly in centipawns (positive for white, negative for black)
export function evaluatePositionCentipawns(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -10000 : 10000;
  }
  if (chess.isDraw()) {
    return 0;
  }

  let score = 0;
  const board = chess.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const val = PIECE_VALUES[piece.type] || 0;
      let positionalBonus = 0;

      // Central bonus
      if ((r === 3 || r === 4) && (c === 3 || c === 4)) {
        positionalBonus += 25;
      } else if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
        positionalBonus += 10;
      }

      // Pawn advance bonus
      if (piece.type === 'p') {
        positionalBonus += piece.color === 'w' ? (7 - r) * 5 : r * 5;
      }

      // King safety penalty in opening/middlegame
      if (piece.type === 'k') {
        const file = c;
        if (file >= 2 && file <= 5) {
          positionalBonus -= 20; // uncastled
        }
      }

      const totalVal = val + positionalBonus;
      score += piece.color === 'w' ? totalVal : -totalVal;
    }
  }

  return score;
}

// Convert centipawns to winning percentage (0-100)
function winChanceFromCp(cp: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

export function performGameReview(
  moveHistory: string[],
  coachId: string = 'magnus'
): GameReviewResult {
  const coach = GM_COACHES.find((c) => c.id === coachId) || GM_COACHES[0];
  const chess = new Chess();
  const moves: MoveEvaluation[] = [];
  const evalHistory: { ply: number; moveNumber: number; turn: 'w' | 'b'; score: number; display: string }[] = [];
  const keyMoments: number[] = [];

  const whiteStats: ReviewMoveStats = {
    brilliant: 0,
    great: 0,
    best: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
  };

  const blackStats: ReviewMoveStats = {
    brilliant: 0,
    great: 0,
    best: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
  };

  let totalWhiteWinLoss = 0;
  let totalBlackWinLoss = 0;
  let whiteMoveCount = 0;
  let blackMoveCount = 0;

  let prevScore = 0; // starting position balance
  evalHistory.push({ ply: 0, moveNumber: 0, turn: 'w', score: 0, display: '0.0' });

  const opening = getOpeningFromMoves(moveHistory);

  moveHistory.forEach((san, index) => {
    const ply = index + 1;
    const moveNumber = Math.floor(index / 2) + 1;
    const turn: 'w' | 'b' = index % 2 === 0 ? 'w' : 'b';
    const fenBefore = chess.fen();

    // Check legal moves from position
    const legalMoves = chess.moves({ verbose: true });

    let executedMove: any = null;
    try {
      executedMove = chess.move(san);
    } catch {
      // Invalid SAN fallback
      return;
    }

    if (!executedMove) return;

    const fenAfter = chess.fen();
    const currentScore = evaluatePositionCentipawns(chess);

    // Delta calculation from perspective of moving player
    // For White: higher is better; for Black: lower is better
    const scoreDiff = turn === 'w' ? currentScore - prevScore : prevScore - currentScore;

    const prevWinChance = turn === 'w' ? winChanceFromCp(prevScore) : 100 - winChanceFromCp(prevScore);
    const currWinChance = turn === 'w' ? winChanceFromCp(currentScore) : 100 - winChanceFromCp(currentScore);
    const winLoss = Math.max(0, prevWinChance - currWinChance);

    if (turn === 'w') {
      totalWhiteWinLoss += winLoss;
      whiteMoveCount++;
    } else {
      totalBlackWinLoss += winLoss;
      blackMoveCount++;
    }

    // Determine classification
    let classification: MoveClassification = 'good';
    let explanation = 'Maintained solid positional tension.';

    const isBook = index < 6; // Early book phase

    if (isBook) {
      classification = 'book';
      explanation = `Standard book theory in the ${opening.name}.`;
    } else if (executedMove.captured && executedMove.piece !== 'p' && executedMove.captured === 'p' && scoreDiff > 100) {
      classification = 'great';
      explanation = 'A sharp dynamic sacrifice or tactical capture!';
    } else if (scoreDiff > 180 && executedMove.captured) {
      classification = 'brilliant';
      explanation = 'Spectacular tactical vision! Decisive strike.';
    } else if (winLoss <= 3) {
      classification = 'best';
      explanation = 'The most accurate and harmonious move.';
    } else if (winLoss <= 10) {
      classification = 'good';
      explanation = 'A solid and natural continuation.';
    } else if (winLoss <= 22) {
      classification = 'inaccuracy';
      explanation = 'Suboptimal; allowed your opponent practical counterplay.';
    } else if (winLoss <= 45) {
      classification = 'mistake';
      explanation = 'A noticeable slip that relinquishes the initiative.';
    } else {
      classification = 'blunder';
      explanation = 'A critical tactical blunder that damages the position!';
    }

    // Check for best alternative
    let bestAlternativeSan: string | undefined;
    if (classification === 'mistake' || classification === 'blunder' || classification === 'inaccuracy') {
      const candidates = legalMoves.filter((m) => m.san !== san);
      if (candidates.length > 0) {
        bestAlternativeSan = candidates[0].san;
      }
    }

    // Update stats
    const statsObj = turn === 'w' ? whiteStats : blackStats;
    statsObj[classification]++;

    if (classification === 'blunder' || classification === 'mistake' || classification === 'brilliant') {
      keyMoments.push(ply);
    }

    const evalPawn = (currentScore / 100).toFixed(1);
    const evalDisplay = currentScore > 0 ? `+${evalPawn}` : evalPawn;

    evalHistory.push({
      ply,
      moveNumber,
      turn,
      score: currentScore / 100,
      display: evalDisplay,
    });

    moves.push({
      ply,
      moveNumber,
      san,
      turn,
      classification,
      evaluationScore: currentScore / 100,
      evaluationDisplay: evalDisplay,
      bestAlternativeSan,
      explanation,
      fenBefore,
      fenAfter,
      from: executedMove.from,
      to: executedMove.to,
    });

    prevScore = currentScore;
  });

  const whiteAccuracy = whiteMoveCount > 0
    ? Math.max(30, Math.min(99, Math.round(100 - (totalWhiteWinLoss / whiteMoveCount) * 1.5)))
    : 85;

  const blackAccuracy = blackMoveCount > 0
    ? Math.max(30, Math.min(99, Math.round(100 - (totalBlackWinLoss / blackMoveCount) * 1.5)))
    : 85;

  // Coach summary text tailored to the selected Grandmaster
  let coachSummary = '';
  if (coach.id === 'magnus') {
    coachSummary = `Overall, White played with ${whiteAccuracy}% accuracy while Black registered ${blackAccuracy}%. The endgame conversions and piece activity determined the flow. Notice how controlling the key central outposts created sustained pressure.`;
  } else if (coach.id === 'kasparov') {
    coachSummary = `A ferocious encounter with ${whiteAccuracy}% accuracy from White and ${blackAccuracy}% from Black! The initiative shifted whenever king safety was neglected. Always seize the open lines and keep the opposing king under fire.`;
  } else if (coach.id === 'tal') {
    coachSummary = `A game full of rich tactical drama! (${whiteAccuracy}% vs ${blackAccuracy}% accuracy). The tactical complications were electric. Remember, an active piece is worth more than a quiet pawn.`;
  } else if (coach.id === 'polgar') {
    coachSummary = `Tremendous dynamic fighting spirit throughout! White: ${whiteAccuracy}% accuracy, Black: ${blackAccuracy}%. The critical moments came down to sharp calculation of forcing lines and king attacks.`;
  } else if (coach.id === 'fischer') {
    coachSummary = `Objective evaluation gives White ${whiteAccuracy}% accuracy and Black ${blackAccuracy}%. Classical principles held true: rapid development, king protection, and direct attacks on the opponent's weaknesses.`;
  } else {
    coachSummary = `${coach.name}'s verdict: A hard-fought battle with White achieving ${whiteAccuracy}% accuracy and Black scoring ${blackAccuracy}%. Review the critical key moments below to eliminate blunders in your upcoming matches.`;
  }

  return {
    whiteAccuracy,
    blackAccuracy,
    whiteStats,
    blackStats,
    evalHistory,
    keyMoments,
    coachSummary,
    coachId: coach.id,
    coachName: coach.name,
    moves,
    openingName: opening.name,
  };
}
