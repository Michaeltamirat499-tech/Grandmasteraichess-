// Colin M.L. Burnett (cburnett / Chess.com / Lichess standard) vector chess piece SVGs
// ViewBox: 0 0 45 45 - standard crisp vector geometry matching official FIDE / Chess.com pieces

export const CBURNETT_PIECES: Record<string, string> = {
  // ================= WHITE PIECES =================
  wp: `
    <path d="M 22.5,9 C 19.6,9 17.5,11.1 17.5,14 C 17.5,15.6 18.3,17 19.5,17.9 C 17.2,19.2 16,21.5 16,24.5 C 16,26.8 17,28.8 18.5,30.2 C 15.5,31.5 12,35.5 12,41.5 L 33,41.5 C 33,35.5 29.5,31.5 26.5,30.2 C 28,28.8 29,26.8 29,24.5 C 29,21.5 27.8,19.2 25.5,17.9 C 26.7,17 27.5,15.6 27.5,14 C 27.5,11.1 25.4,9 22.5,9 z" 
          fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
  `,

  wn: `
    <path d="M 22,10 C 20,10 17,11.5 16,13.5 C 14,14 12,17 12,19.5 C 12,21.5 13,22 14,22 C 14.5,22 15,21.5 15,21 C 15,19 16,18 17.5,18 C 17,19 16.5,20.5 16.5,22 C 16.5,24 17.5,26 19.5,27.5 L 17,31 C 15,31.5 13.5,33 13,35.5 C 12.5,38 12.5,41.5 12.5,41.5 L 32.5,41.5 C 32.5,41.5 32.5,36 30.5,33 C 28.5,30 29.5,27 30,24 C 30.5,21 30.5,18 29,15.5 C 27.5,13 25,10 22,10 z"
          fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 19,15 C 19,15.8 18.3,16.5 17.5,16.5 C 16.7,16.5 16,15.8 16,15 C 16,14.2 16.7,13.5 17.5,13.5 C 18.3,13.5 19,14.2 19,15 z"
          fill="#1c1917" />
    <path d="M 24,19.5 C 23.5,18 22,17.5 20.5,18"
          fill="none" stroke="#1c1917" stroke-width="1.4" stroke-linecap="round" />
  `,

  wb: `
    <g fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,36 C 12.4,35.5 19.5,34.8 22.5,34.8 C 25.5,34.8 32.6,35.5 36,36 C 36,36 37.6,39.5 37.6,41.5 L 7.4,41.5 C 7.4,39.5 9,36 9,36 z" />
      <path d="M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,29 29,27.5 C 26.5,24 28,17 28,14.5 C 28,10.5 25.5,8 22.5,8 C 19.5,8 17,10.5 17,14.5 C 17,17 18.5,24 16,27.5 C 15,29 14.5,30.5 15,32 z" />
      <path d="M 22.5,5 L 22.5,7.5 M 21.25,6.25 L 23.75,6.25" stroke-width="1.4" />
      <path d="M 17.5,26 C 20,28.5 25,28.5 27.5,26" fill="none" />
      <path d="M 20,18 C 22,14 25,18 24.5,21" fill="none" stroke-width="1.4" />
    </g>
  `,

  wr: `
    <g fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,39 L 36,39 L 36,41.5 L 9,41.5 z" />
      <path d="M 12,36 L 12,39 L 33,39 L 33,36 z" />
      <path d="M 11,14 L 11,9 L 15,9 L 15,11.5 L 20,11.5 L 20,9 L 25,9 L 25,11.5 L 30,11.5 L 30,9 L 34,9 L 34,14 z" />
      <path d="M 12,36 L 14,14 L 31,14 L 33,36 z" />
      <path d="M 14,29.5 L 31,29.5" fill="none" stroke-width="1.4" />
      <path d="M 14,16.5 L 31,16.5" fill="none" stroke-width="1.4" />
    </g>
  `,

  wq: `
    <g fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,38 C 10.5,36.5 12,36 15,36 C 18,36 21,37 22.5,37 C 24,37 27,36 30,36 C 33,36 34.5,36.5 36,38 C 36,38 37.5,40 37.5,41.5 L 7.5,41.5 C 7.5,40 9,38 9,38 z" />
      <path d="M 9,38 C 10.5,34.5 11,28.5 8,16 C 12,21 16,21 18,17 C 20,23 25,23 27,17 C 29,21 33,21 37,16 C 34,28.5 34.5,34.5 36,38 z" />
      <circle cx="6" cy="12" r="2.2" />
      <circle cx="14" cy="9" r="2.2" />
      <circle cx="22.5" cy="8" r="2.2" />
      <circle cx="31" cy="9" r="2.2" />
      <circle cx="39" cy="12" r="2.2" />
      <path d="M 11.5,30 C 15,32 30,32 33.5,30" fill="none" stroke-width="1.4" />
      <path d="M 12,33.5 C 15.5,35.5 29.5,35.5 33,33.5" fill="none" stroke-width="1.4" />
    </g>
  `,

  wk: `
    <g fill="#ffffff" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 22.5,11.5 L 22.5,4.5 M 19,8 L 26,8" stroke-width="1.6" />
      <path d="M 11.5,37 C 17,40.5 28,40.5 33.5,37 C 35,35 36.5,33 36.5,30 C 36.5,23 29,19 22.5,19 C 16,19 8.5,23 8.5,30 C 8.5,33 10,35 11.5,37 z" />
      <path d="M 11.5,30 C 15,27 30,27 33.5,30" fill="none" stroke-width="1.4" />
      <path d="M 11.5,33.5 C 15,30.5 30,30.5 33.5,33.5" fill="none" stroke-width="1.4" />
      <path d="M 10,39.5 C 13,38 32,38 35,39.5 L 36.5,41.5 L 8.5,41.5 z" />
    </g>
  `,

  // ================= BLACK PIECES =================
  bp: `
    <path d="M 22.5,9 C 19.6,9 17.5,11.1 17.5,14 C 17.5,15.6 18.3,17 19.5,17.9 C 17.2,19.2 16,21.5 16,24.5 C 16,26.8 17,28.8 18.5,30.2 C 15.5,31.5 12,35.5 12,41.5 L 33,41.5 C 33,35.5 29.5,31.5 26.5,30.2 C 28,28.8 29,26.8 29,24.5 C 29,21.5 27.8,19.2 25.5,17.9 C 26.7,17 27.5,15.6 27.5,14 C 27.5,11.1 25.4,9 22.5,9 z" 
          fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 17,40 C 17,35 19,32.5 22.5,32.5 C 26,32.5 28,35 28,40" 
          fill="none" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round" />
  `,

  bn: `
    <path d="M 22,10 C 20,10 17,11.5 16,13.5 C 14,14 12,17 12,19.5 C 12,21.5 13,22 14,22 C 14.5,22 15,21.5 15,21 C 15,19 16,18 17.5,18 C 17,19 16.5,20.5 16.5,22 C 16.5,24 17.5,26 19.5,27.5 L 17,31 C 15,31.5 13.5,33 13,35.5 C 12.5,38 12.5,41.5 12.5,41.5 L 32.5,41.5 C 32.5,41.5 32.5,36 30.5,33 C 28.5,30 29.5,27 30,24 C 30.5,21 30.5,18 29,15.5 C 27.5,13 25,10 22,10 z"
          fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 19,15 C 19,15.8 18.3,16.5 17.5,16.5 C 16.7,16.5 16,15.8 16,15 C 16,14.2 16.7,13.5 17.5,13.5 C 18.3,13.5 19,14.2 19,15 z"
          fill="#f8fafc" />
    <path d="M 24,19.5 C 23.5,18 22,17.5 20.5,18"
          fill="none" stroke="#f8fafc" stroke-width="1.4" stroke-linecap="round" />
    <path d="M 15.5,39.5 C 16,36 20,34 26,34" 
          fill="none" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round" />
  `,

  bb: `
    <g fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,36 C 12.4,35.5 19.5,34.8 22.5,34.8 C 25.5,34.8 32.6,35.5 36,36 C 36,36 37.6,39.5 37.6,41.5 L 7.4,41.5 C 7.4,39.5 9,36 9,36 z" />
      <path d="M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,29 29,27.5 C 26.5,24 28,17 28,14.5 C 28,10.5 25.5,8 22.5,8 C 19.5,8 17,10.5 17,14.5 C 17,17 18.5,24 16,27.5 C 15,29 14.5,30.5 15,32 z" />
      <path d="M 22.5,5 L 22.5,7.5 M 21.25,6.25 L 23.75,6.25" stroke="#f8fafc" stroke-width="1.4" />
      <path d="M 17.5,26 C 20,28.5 25,28.5 27.5,26" fill="none" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 20,18 C 22,14 25,18 24.5,21" fill="none" stroke="#f8fafc" stroke-width="1.4" />
    </g>
  `,

  br: `
    <g fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,39 L 36,39 L 36,41.5 L 9,41.5 z" />
      <path d="M 12,36 L 12,39 L 33,39 L 33,36 z" />
      <path d="M 11,14 L 11,9 L 15,9 L 15,11.5 L 20,11.5 L 20,9 L 25,9 L 25,11.5 L 30,11.5 L 30,9 L 34,9 L 34,14 z" />
      <path d="M 12,36 L 14,14 L 31,14 L 33,36 z" />
      <path d="M 14,29.5 L 31,29.5" fill="none" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 14,16.5 L 31,16.5" fill="none" stroke="#f8fafc" stroke-width="1.2" />
    </g>
  `,

  bq: `
    <g fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 9,38 C 10.5,36.5 12,36 15,36 C 18,36 21,37 22.5,37 C 24,37 27,36 30,36 C 33,36 34.5,36.5 36,38 C 36,38 37.5,40 37.5,41.5 L 7.5,41.5 C 7.5,40 9,38 9,38 z" />
      <path d="M 9,38 C 10.5,34.5 11,28.5 8,16 C 12,21 16,21 18,17 C 20,23 25,23 27,17 C 29,21 33,21 37,16 C 34,28.5 34.5,34.5 36,38 z" />
      <circle cx="6" cy="12" r="2.2" stroke="#f8fafc" stroke-width="1.2" />
      <circle cx="14" cy="9" r="2.2" stroke="#f8fafc" stroke-width="1.2" />
      <circle cx="22.5" cy="8" r="2.2" stroke="#f8fafc" stroke-width="1.2" />
      <circle cx="31" cy="9" r="2.2" stroke="#f8fafc" stroke-width="1.2" />
      <circle cx="39" cy="12" r="2.2" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 11.5,30 C 15,32 30,32 33.5,30" fill="none" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 12,33.5 C 15.5,35.5 29.5,35.5 33,33.5" fill="none" stroke="#f8fafc" stroke-width="1.2" />
    </g>
  `,

  bk: `
    <g fill="#1c1917" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 22.5,11.5 L 22.5,4.5 M 19,8 L 26,8" stroke="#f8fafc" stroke-width="1.6" />
      <path d="M 11.5,37 C 17,40.5 28,40.5 33.5,37 C 35,35 36.5,33 36.5,30 C 36.5,23 29,19 22.5,19 C 16,19 8.5,23 8.5,30 C 8.5,33 10,35 11.5,37 z" />
      <path d="M 11.5,30 C 15,27 30,27 33.5,30" fill="none" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 11.5,33.5 C 15,30.5 30,30.5 33.5,33.5" fill="none" stroke="#f8fafc" stroke-width="1.2" />
      <path d="M 10,39.5 C 13,38 32,38 35,39.5 L 36.5,41.5 L 8.5,41.5 z" />
    </g>
  `,
};

// ==========================================
// CHESS.COM AUTHENTIC PIECE SETS (NEO & CLASSIC)
// ==========================================
export type PieceTheme = 'neo' | 'classic';

export const CHESS_COM_PIECES: Record<string, string> = {
  wp: '/pieces/neo/wp.png',
  wn: '/pieces/neo/wn.png',
  wb: '/pieces/neo/wb.png',
  wr: '/pieces/neo/wr.png',
  wq: '/pieces/neo/wq.png',
  wk: '/pieces/neo/wk.png',
  bp: '/pieces/neo/bp.png',
  bn: '/pieces/neo/bn.png',
  bb: '/pieces/neo/bb.png',
  br: '/pieces/neo/br.png',
  bq: '/pieces/neo/bq.png',
  bk: '/pieces/neo/bk.png',
};

export const getPieceImgSrc = (pieceKey: string, theme: PieceTheme | string = 'neo'): string => {
  return `/pieces/${theme}/${pieceKey}.png`;
};

export const getPieceFallbackSrc = (pieceKey: string, theme: PieceTheme | string = 'neo'): string => {
  return `https://images.chesscomfiles.com/chess-themes/pieces/${theme}/150/${pieceKey}.png`;
};

