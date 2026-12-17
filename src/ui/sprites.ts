// 12×12 pixel art. '.' empty · 'a' accent (per use) · other letters map to the palette, which is theme.css's tokens.
export const SPRITE_PALETTE: Record<string, string> = {
  d: 'var(--ink)', w: 'var(--text)', s: 'var(--sprite-s)', g: 'var(--sprite-g)', y: 'var(--amber)', r: 'var(--red)', o: 'var(--orange)',
  b: 'var(--cyan)', f: 'var(--sprite-f)', l: 'var(--green)',
}

export const SPRITES: Record<string, string[]> = {
  hand: [
    '....dd......', '...dwwd.....', '...dwwd.....', '...dwwd.....', '...dwwddd...', '...dwwwwwdd.',
    '.ddwwwwwwwwd', 'dwwwwwwwwwwd', 'dwwwwwwwwwwd', '.dwwwwwwwwd.', '..dwwwwwwd..', '..dddddddd..',
  ],
  Engine: [
    '............', '..ss..ss....', '..dd..dd....', '.aaaaaaaaa..', '.addaddada.s', '.aaaaaaaaass',
    '.awwawwawa.s', '.aaaaaaaaa..', '.daaaaaaad..', '..dd...dd...', '............', '............',
  ],
  Tires: [
    '....dddd....', '..dddddddd..', '.dddssssddd.', '.ddssaassdd.', 'ddssaaaassdd', 'ddssaddassdd',
    'ddssaddassdd', 'ddssaaaassdd', '.ddssaassdd.', '.dddssssddd.', '..dddddddd..', '....dddd....',
  ],
  Aero: [
    '............', 'a..........a', 'a..........a', 'aaaaaaaaaaaa', 'awwwwwwwwwwa', 'aaaaaaaaaaaa',
    'a....dd....a', 'a....dd....a', '.....dd.....', '....dddd....', '............', '............',
  ],
  Chassis: [
    '............', '............', '....aaaa....', '...awwwaa...', '..aaaaaaaaa.', 'aaaaaaaaaaaa',
    'aaaaaaaaaaaa', '.dd.aaaa.dd.', 'dssd....dssd', '.dd......dd.', '............', '............',
  ],
  Brakes: [
    '....ssss....', '..ssssssss..', '.sssdssdsss.', '.ssdssssdss.', 'sssssddsssaa', 'ssssddddsaaa',
    'ssssddddsaaa', 'sssssddsssaa', '.ssdssssdss.', '.sssdssdsss.', '..ssssssss..', '....ssss....',
  ],
  Electronics: [
    '..d.d.d.d...', '.aaaaaaaaa..', 'daaaaayaaad.', '.aaaayyaaa..', 'daaayyaaaad.', '.aayyyyyaa..',
    'daaaayyaaad.', '.aaayyaaaa..', 'daaayaaaaad.', '.aaaaaaaaa..', '..d.d.d.d...', '............',
  ],
  brake: [
    '............', '..aa....aa..', '...aa..aa...', '....aaaa....', '.....aa.....', '..aa....aa..',
    '...aa..aa...', '....aaaa....', '.....aa.....', '............', '............', '............',
  ],
  line: [
    '............', '.....aaaaa..', '...aaa......', '..aa........', '..aa........', '...aaaa.....',
    '.....aaaa...', '........aa..', '........aa..', '......aaa...', '..aaaaa.....', '............',
  ],
  kerb: [
    '............', '.rrww.......', '.rrww.......', '...wwrr.....', '...wwrr.....', '.....rrww...',
    '.....rrww...', '.......wwrr.', '.......wwrr.', '............', '............', '............',
  ],
  coast: [
    '............', '............', '.aaaaaaa....', '............', '...aaaaaaa..', '............',
    '.aaaaa......', '............', '....aaaaaa..', '............', '............', '............',
  ],
  dive: [
    '............', '.aa.........', '..aa........', '...aa.......', '....aa......', '.....aa..a..',
    '......aa.a..', '.......aaa..', '....aaaaaa..', '............', '............', '............',
  ],
  'sec-straight': [
    '............', '.....aa.....', '....aaaa....', '...aaaaaa...', '.....aa.....', '.....aa.....',
    '.....aa.....', '.....aa.....', '.....aa.....', '.....aa.....', '.....aa.....', '............',
  ],
  'sec-climb': [
    '............', '.........aa.', '........aaa.', '.......aaaa.', '......aaaaa.', '.....aaaaaa.',
    '....aaaaaaa.', '...aaaaaaaa.', '..aaaaaaaaa.', '.aaaaaaaaaa.', '............', '............',
  ],
  'sec-sweeper': [
    '............', '............', '...aaaaaaa..', '..aaa....aa.', '.aa.........', '.aa.........',
    '.aa.........', '.aa.........', '.aa.........', '.aa.........', '............', '............',
  ],
  'sec-hairpin': [
    '............', '..aaaaaaa...', '.aaa...aaa..', '.aa.....aa..', '.aa.....aa..', '.aa.....aa..',
    '.aa.....aa..', '.aa.....aa..', '.aa.........', '.aa.........', '.aa.........', '............',
  ],
  'sec-chicane': [
    '............', '......aaaa..', '......aa....', '......aa....', '....aaaa....', '....aa......',
    '....aa......', '..aaaa......', '..aa........', '..aa........', '..aa........', '............',
  ],
  push: [
    '............', '.....aa.....', '....aaaa....', '...aa..aa...', '..aa....aa..', '.....aa.....',
    '....aaaa....', '...aa..aa...', '..aa....aa..', '............', '............', '............',
  ],
  defend: [
    '............', '.aaaaaaaaaa.', '.asssssaaaa.', '.asssssaaaa.', '.asssssaaaa.', '.aaaaasssaa.',
    '.aaaaasssaa.', '..aaaassaa..', '...aaasaa...', '....aaaa....', '.....aa.....', '............',
  ],
  overboost: [
    '.....r......', '....rr......', '....rrr..r..', '...rrrr.rr..', '..rryyrrrr..', '..ryyyyrrr..',
    '.rryywyyrr..', '.rryywwyrr..', '.rryywwyrr..', '..rryyyrr...', '...rrrrr....', '............',
  ],
  repair: [
    '............', '.......aaa..', '......aa....', '......aa..a.', '......aaaaa.', '.....aaaa...',
    '....aaa.....', '...aaa......', '..aaa.......', '.aaa........', '.aa.........', '............',
  ],
  wet: [
    '.....b......', '.....bb.....', '....bbb.....', '....bbbb....', '...bbbbbb...', '..bbwbbbbb..',
    '..bwbbbbbb..', '..bwbbbbbb..', '..bbbbbbbb..', '...bbbbbb...', '....bbbb....', '............',
  ],
  fullsend: [
    '............', '...wwwwww...', '..wwwwwwww..', '.wwwwwwwwww.', '.wddwwwwddw.', '.wddwwwwddw.',
    '.wwwwddwwww.', '..wwwwwwww..', '...wdwwdw...', '...wdwwdw...', '............', '............',
  ],
  slip: [
    '............', '..aaaaaa....', '........a...', '.aaaaaaa..a.', '..........aa', 'aaaaaaaaaaaa',
    '..........aa', '.aaaaaaa..a.', '........a...', '..aaaaaa....', '............', '............',
  ],
  dry: [
    '.....y......', '.y...y...y..', '..y.....y...', '....yyy.....', '...yyyyy....', 'yy.yyyyy.yy.',
    '...yyyyy....', '....yyy.....', '..y.....y...', '.y...y...y..', '.....y......', '............',
  ],
  hot: [
    '....www.....', '....wow.....', '....wow.....', '....wow.....', '....wow.....', '....wow.....',
    '...wwoww....', '..wooooow...', '..wooooow...', '..wooooow...', '...wwwww....', '............',
  ],
  cold: [
    '.....b......', '..b..b..b...', '...b.b.b....', '....bbb.....', '.bbbbwbbbb..', '....bbb.....',
    '...b.b.b....', '..b..b..b...', '.....b......', '............', '............', '............',
  ],
  rain: [
    '............', '....www.....', '..wwwwwww...', '.wwwwwwwwww.', '.wwwwwwwwww.', '..wwwwwwww..',
    '............', '..b..b..b...', '.b..b..b....', '............', '..b..b..b...', '............',
  ],
  wind: [
    '............', '.....www....', '........w...', 'wwwwwwww....', '............', 'wwwwwwwwww..',
    '..........w.', 'wwwwww...w..', '......w.....', '....ww......', '............', '............',
  ],
  storm: [
    '....sss.....', '..sssssss...', '.ssssssssss.', '.ssssssssss.', '............', '.....lll....',
    '....lll.....', '...lllll....', '.....ll.....', '....ll......', '....l.......', '............',
  ],
  crew: [
    '............', '...dddddd...', '..dddddddd..', '..dffffffd..', '.adfdffdfda.', '.adffffffda.',
    '..dffffffd..', '...ffddff...', '....ffff....', '..aaaaaaaa..', '.aaaaaaaaaa.', '.aaaaaaaaaa.',
  ],
  trophy: [
    '............', '.yyyyyyyyyy.', 'yyywwyyyyyyy', 'y.ywyyyyyy.y', 'y.yyyyyyyy.y', '.yyyyyyyyyy.',
    '..yyyyyyyy..', '....yyyy....', '.....yy.....', '....yyyy....', '...dddddd...', '...dddddd...',
  ],
  /** A racing helmet; the shell takes the accent colour. */
  helmet: [
    '....dddd....', '..ddaaaadd..', '.daaaaaaaad.', 'daaawwwaaaad', 'daaaaaaaaaad', 'daaddddddddd',
    'daadbbbbbbbd', 'daadbbbbbbbd', 'daaddddddddd', '.daaaaaaaad.', '..dddddddd..', '............',
  ],
  /** The padlock with its shackle lifted: something just opened up. */
  unlocked: [
    '...ssss.....', '..ss..ss....', '..s....s....', '..s....s....', '.......s....', '..yyyyyyyy..',
    '..yyyddyyy..', '..yyyddyyy..', '..yyyydyyy..', '..yyyyyyyy..', '............', '............',
  ],
  lock: [
    '............', '....ssss....', '...ss..ss...', '...s....s...', '...s....s...', '..yyyyyyyy..',
    '..yyyddyyy..', '..yyyddyyy..', '..yyyydyyy..', '..yyyyyyyy..', '............', '............',
  ],
}
