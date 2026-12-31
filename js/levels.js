// Level layouts and ball speeds, in play order.

// Each row is 11 characters, one per column. '.' is a gap. The letters are
// G gray (2 hits), R red, M magenta, H hotpink, Y yellow, V green and C cyan.
const LEVELS = [
  {
    ballSpeed: 420, // px/s
    rows: [
      'GGGGGGGGGGG',
      '.RRRRRRRRR.',
      '.MMMMMMMMM.',
      '..HHHHHHH..',
      '...YYYYY...',
      '....VVV....',
      '.....C.....',
    ],
  },
  {
    ballSpeed: 450,
    rows: [
      'GG.GG.GG.GG',
      'RR.RR.RR.RR',
      'MM.MM.MM.MM',
      'HH.HH.HH.HH',
      'YY.YY.YY.YY',
      'VV.VV.VV.VV',
      'GG.CC.CC.GG',
    ],
  },
  {
    ballSpeed: 480,
    rows: [
      '.....G.....',
      '....GRG....',
      '...GRMRG...',
      '..GRMHMRG..',
      '.GRMHGHMRG.',
      '..GRMHMRG..',
      '...GRMRG...',
      '....GRG....',
      '.....G.....',
    ],
  },
  {
    ballSpeed: 510,
    rows: [
      'GGGGGGGGGGG',
      'G.........G',
      'G.RRRRRRR.G',
      'G.R.....R.G',
      'G.R.MMM.R.G',
      'G.R.....R.G',
      'G.RRRRRRR.G',
    ],
  },
  {
    ballSpeed: 540,
    rows: [
      'GGGGGGGGGGG',
      'RRRRRRRRRRR',
      'GGGGG.GGGGG',
      'MMMMMMMMMMM',
      'GGG.GGG.GGG',
      'HHHHHHHHHHH',
      'YYYYYYYYYYY',
    ],
  },
];
