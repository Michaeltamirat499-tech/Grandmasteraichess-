export interface TacticalMotif {
  id: string;
  title: string;
  shortDesc: string;
  category: 'fundamental' | 'attack' | 'endgame' | 'sacrifice';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  frequency: 'Very High' | 'High' | 'Medium' | 'Rare';
  iconName: 'Pin' | 'Fork' | 'Skewer' | 'Discovered' | 'Deflection' | 'Smothered' | 'BackRank' | 'GreekGift' | 'Zwischenzug' | 'Overload' | 'Clearance';
  explanation: string;
  gmTip: string;
  exampleFen: string;
  turn: 'w' | 'b';
  keyMoveSan: string;
  solutionMoves: string[];
  puzzleIdLink?: string;
}

export const TACTICAL_MOTIFS: TacticalMotif[] = [
  {
    id: 'motif_fork',
    title: 'The Fork (Double Attack)',
    shortDesc: 'One piece attacks two or more opponent targets simultaneously.',
    category: 'fundamental',
    difficulty: 'Beginner',
    frequency: 'Very High',
    iconName: 'Fork',
    explanation:
      'A fork occurs when a single piece attacks two or more enemy pieces at the same time. Knights and pawns are the most lethal forking pieces because their movement cannot be blocked, making it impossible for the opponent to defend both attacked targets in a single move.',
    gmTip:
      'Look for unprotected pieces sitting on squares of the same color or along the same rank/file. Knights especially jump onto outposts like d6 or e7 for royal forks.',
    exampleFen: 'r1b1k3/pp3ppp/8/8/4N3/8/PPP2PPP/R3K2R w KQq - 0 1',
    turn: 'w',
    keyMoveSan: 'Nd6+',
    solutionMoves: ['Nd6+', 'Ke7', 'Nxc8+'],
    puzzleIdLink: 'puzzle_fork_royal',
  },
  {
    id: 'motif_pin',
    title: 'The Pin (Absolute & Relative)',
    shortDesc: 'A piece is paralyzed because moving it exposes a higher-value target behind it.',
    category: 'fundamental',
    difficulty: 'Beginner',
    frequency: 'Very High',
    iconName: 'Pin',
    explanation:
      'An absolute pin occurs when the piece behind is the King—moving the pinned piece is strictly illegal. A relative pin occurs when a higher-value piece (like the Queen or a Rook) is behind. Pinned pieces cannot effectively defend other squares and can be piled on with pawn advances.',
    gmTip:
      'Always attack the pinned piece with pawns or lower-value pieces! A piece pinned against the king is essentially paralyzed.',
    exampleFen: '4k2r/4bppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Rxe7+',
    solutionMoves: ['Rxe7+', 'Kf8', 'Re8#'],
    puzzleIdLink: 'puzzle_pin_rook',
  },
  {
    id: 'motif_skewer',
    title: 'The Skewer (Reverse Pin)',
    shortDesc: 'A valuable piece is attacked, forcing it to move and expose a piece behind it.',
    category: 'fundamental',
    difficulty: 'Intermediate',
    frequency: 'High',
    iconName: 'Skewer',
    explanation:
      'Unlike a pin where the less valuable piece is in front, a skewer attacks the more valuable piece directly. When that piece flees (such as a King stepping out of check or a Queen retreating), the piece lurking directly behind is captured.',
    gmTip:
      'Bishops and Rooks are the primary skewering pieces. Keep an eye on open diagonals and open ranks where the enemy King and Queen align.',
    exampleFen: '4k3/8/8/8/8/8/1B6/r3K3 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Bxa1',
    solutionMoves: ['Bxa1'],
    puzzleIdLink: 'puzzle_skewer_bishop',
  },
  {
    id: 'motif_discovered',
    title: 'Discovered Attack & Double Check',
    shortDesc: 'Moving one piece unleashes an ambush attack from a piece standing behind it.',
    category: 'attack',
    difficulty: 'Intermediate',
    frequency: 'High',
    iconName: 'Discovered',
    explanation:
      'A discovered attack happens when a piece moves away, opening a line of sight for another friendly piece (Bishop, Rook, or Queen) to attack an enemy target. If both the moving piece and the revealed piece deliver check simultaneously, it is a Double Check—the opponent MUST move their king, as no block or single capture can stop two checks!',
    gmTip:
      'Double checks are the most lethal weapon in chess. The enemy cannot capture both checking pieces nor block both lines—the King is forced to flee.',
    exampleFen: 'r1b1k2r/pppp1Npp/8/4p3/2Bn3q/8/PPPP2PP/RNBQ1K1R w kq - 0 1',
    turn: 'w',
    keyMoveSan: 'Nxh8',
    solutionMoves: ['Nxh8', 'Qf6+', 'Kg1'],
    puzzleIdLink: 'puzzle_discovered_tal',
  },
  {
    id: 'motif_backrank',
    title: 'Back-Rank Mate Corridor',
    shortDesc: 'A Rook or Queen delivers checkmate along the back rank blocked by friendly pawns.',
    category: 'endgame',
    difficulty: 'Beginner',
    frequency: 'Very High',
    iconName: 'BackRank',
    explanation:
      'When a castled King has not pushed any of the f, g, or h pawns forward (a "luft" or breathing escape square), an enemy heavy piece infiltrating the 1st or 8th rank creates an inescapable checkmate corridor.',
    gmTip:
      'Always consider pushing h3 or g3 (creating "luft") when enters the endgame, and watch for opportunities to deflect the defender guarding the 8th rank.',
    exampleFen: '6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Re8#',
    solutionMoves: ['Re8#'],
    puzzleIdLink: 'puzzle_mate1_backrank',
  },
  {
    id: 'motif_deflection',
    title: 'Deflection & Decoy',
    shortDesc: 'Forcing an opponent piece away from its critical defensive responsibility.',
    category: 'sacrifice',
    difficulty: 'Intermediate',
    frequency: 'High',
    iconName: 'Deflection',
    explanation:
      'Deflection forces an enemy piece to abandon an essential duty (such as guarding against checkmate or protecting another piece). Decoy lures an enemy piece (often the King) onto an unfavorable square where a subsequent tactic executes it.',
    gmTip:
      'Identify what piece is holding the opponent position together. Ask yourself: "If that defender wasn\'t there, what crushing move could I play?" Then find a way to distract it.',
    exampleFen: '3r2k1/5ppp/p7/1p6/8/2Q1P3/PP3PPP/3R2K1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Rxd8#',
    solutionMoves: ['Rxd8#'],
    puzzleIdLink: 'puzzle_deflection_polgar',
  },
  {
    id: 'motif_smothered',
    title: 'Philidor’s Smothered Mate',
    shortDesc: 'A Knight delivers checkmate to a King totally suffocated by its own pieces.',
    category: 'attack',
    difficulty: 'Intermediate',
    frequency: 'Medium',
    iconName: 'Smothered',
    explanation:
      'A smothered checkmate occurs when a King has zero legal moves because it is entirely surrounded and boxed in by its own friendly pieces, and a Knight hops in to deliver the final lethal blow. Because a knight can jump over pieces, the King has no escape.',
    gmTip:
      'Classic pattern: Queen check on g8/g1 forces the rook to capture and block the king, followed by Nf7# delivering the smothered mate!',
    exampleFen: '6k1/5ppp/8/8/8/2Q5/5PPP/5RK1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Qc8#',
    solutionMoves: ['Qc8#'],
    puzzleIdLink: 'puzzle_mate2_smothered',
  },
  {
    id: 'motif_greekgift',
    title: 'The Greek Gift Sacrifice (Bxh7+)',
    shortDesc: 'Sacrificing a Bishop on h7/h2 to smash open the castled King shelter.',
    category: 'sacrifice',
    difficulty: 'Advanced',
    frequency: 'Medium',
    iconName: 'GreekGift',
    explanation:
      'The classic classical sacrifice where White plays Bxh7+! against a kingside castled King. If Black accepts Kxh7, White follows with Ng5+ and Qh5, flooding the h-file with devastating mating attacks.',
    gmTip:
      'Checklist for Greek Gift: 1) You have a Bishop on d3, 2) Knight ready to jump to g5, 3) Queen ready to enter h5, 4) The e5 pawn stops Black from placing a knight on f6.',
    exampleFen: 'r1b2rk1/pp1nqppp/2p5/3pP3/3P4/3B1Q2/PP3PPP/R1B2RK1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Bxh7+',
    solutionMoves: ['Bxh7+', 'Kxh7', 'Qh5+', 'Kg8', 'Re1'],
    puzzleIdLink: 'puzzle_queen_sac_kasparov',
  },
  {
    id: 'motif_zwischenzug',
    title: 'Zwischenzug (In-Between Move)',
    shortDesc: 'Inserting an unexpected intermediate check or threat before an expected recapture.',
    category: 'attack',
    difficulty: 'Advanced',
    frequency: 'High',
    iconName: 'Zwischenzug',
    explanation:
      'A German term meaning "in-between move." Instead of playing the obvious, expected move (like immediately recapturing a piece), a player inserts a venomous intermediate move (usually a check or a threat on the opponent queen) that alters the outcome of the trade.',
    gmTip:
      'Never play automatic recaptures! Always pause and ask: "Do I have an intermediate check or an in-between threat that ruins my opponent\'s plan?"',
    exampleFen: 'r3r1k1/ppp2ppp/2n5/3q4/3P4/5B2/PPP2PPP/R2QR1K1 w - - 0 1',
    turn: 'w',
    keyMoveSan: 'Rxe8+',
    solutionMoves: ['Rxe8+', 'Rxe8', 'Bxd5'],
    puzzleIdLink: 'puzzle_pin_fischer',
  },
  {
    id: 'motif_overload',
    title: 'Overloaded Piece',
    shortDesc: 'Exploiting a defensive piece that has been tasked with one too many duties.',
    category: 'fundamental',
    difficulty: 'Intermediate',
    frequency: 'High',
    iconName: 'Overload',
    explanation:
      'When a single piece is the sole defender of two critical squares or pieces at the same time, it is "overloaded." By attacking one of the defended items, the defender is forced to surrender the other.',
    gmTip:
      'Look for enemy pieces that are juggling multiple defensive jobs. Strike at one target, and the entire defensive structure will collapse.',
    exampleFen: 'r1b1k2r/ppppqppp/2n5/4n3/1bP2B2/5N2/PP1NPPPP/R2QKB1R w KQkq - 0 1',
    turn: 'w',
    keyMoveSan: 'Nxe5',
    solutionMoves: ['Nxe5', 'Nxe5', 'Bxe5', 'Qxe5'],
    puzzleIdLink: 'puzzle_pin_queen',
  },
  {
    id: 'motif_clearance',
    title: 'Clearance Sacrifice',
    shortDesc: 'Sacrificing or vacating a piece to open a vital line or square for a decisive attack.',
    category: 'sacrifice',
    difficulty: 'Advanced',
    frequency: 'Medium',
    iconName: 'Clearance',
    explanation:
      'A clearance sacrifice gives up a piece solely to clear an essential square or diagonal so that a more powerful piece can occupy it with devastating results, often delivering checkmate.',
    gmTip:
      'If your own piece is in the way of a brilliant tactical combination, look for a forcing sacrifice that removes your own roadblock!',
    exampleFen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1',
    turn: 'w',
    keyMoveSan: 'Qb8+',
    solutionMoves: ['Qb8+', 'Nxb8', 'Rd8#'],
    puzzleIdLink: 'puzzle_mate2_opera',
  },
];
