// ジャン・マネー クエスト（2Dドットのじゃんけんバトル） v0.6.8
// game.js から api を受け取って動く。全120ステージ＝12章×10。いま遊べるのは第1章「いえ」と第2章「学校」
const $ = id => document.getElementById(id);
const HANDS = ['rock', 'scissors', 'paper'];
const ICON = {rock: '✊', scissors: '✌️', paper: '🖐️'}, HNAME = {rock: 'グー', scissors: 'チョキ', paper: 'パー'};
const beats = (a, b) => (a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'paper') || (a === 'paper' && b === 'rock');
const winner = h => HANDS.find(x => beats(x, h));

// ================= ドット絵 =================
const PAL = {k: '#1a1028', w: '#fff7e6', s: '#f2c39a', S: '#d9966a', r: '#e8343a', R: '#9c1f2a', b: '#2f6fe0', B: '#1d3f8a', y: '#ffd23f', Y: '#c8961e',
  g: '#9aa3b5', G: '#4a5262', h: '#6a3c22', n: '#2a2030', o: '#ff9a3c', O: '#b8611c', p: '#ff8fb1', v: '#8a5cf0', V: '#5a36b0', c: '#9ff4ff', e: '#4cc36a', E: '#2a7a44',
  m: '#7a4a22', M: '#4a2a10', l: '#dfe9f5', L: '#b9c3d6', z: '#ffffff', q: '#cfe0ff'};
const SPR = {
  hero: ['......kkkk......', '....kknnnnkk....', '...knnnnnnnnk...', '...knnnnnnnnk...', '..krrrrrrrrrrk..', '...kssssssssk...', '...ksksssskssk..', '...kssssssssk...',
    '....kssSSssk....', '.....kkkkkk.....', '..k.kbbbbbbk....', '.kyk.kbyybbbk...', '.kyksbbbbbbbsk..', '.kmk.kbbbbbbk...', '..k..kBBkkBBk...', '.....kkk..kkk...'],
  clock: ['..kkk......kkk..', '.kyyyk....kyyyk.', '.kyyykkkkkkyyyk.', '..kkrrrrrrrrkk..', '...krwwwwwwrk...', '..krwwwwkwwwrk..', '..krwwwwkwwwrk..', '..krwwwwkwwwrk..',
    '..krwwwwkkkwrk..', '..krwwwwwwwwrk..', '..krwkwwwwkwrk..', '...krwkkkkwrk...', '...kkrrrrrrkk...', '....kRk..kRk....', '....kk....kk....', '................'],
  brother: ['................', '..........kk....', '.....kkkkkkpk...', '....khhhhhhkk...', '...khhhhhhhhk...', '...khssssshhk...', '...kskksskksk...', '...kssssssssk...',
    '....kssppssk....', '.....kkkkkk.....', '....kvwvwvwk....', '...kvwvwvwvwk...', '..ksvwvwvwvwsk..', '...kvwvwvwvwk...', '....kvvkkvvk....', '....kkk..kkk....'],
  cat: ['................', '................', '..k.........k...', '.kok.......kok..', '.koOkkkkkkkOok..', '.kooooooooooook.', '.kowkoooookwok..', '.kookooooookook.',
    '.koooookkoooook.', '..kooooppooook..', '...kkoooooookk..', '...kooowwwooook.', '..kooowwwwwooko.', '..kookwwwwwkook.', '...kkkkkkkkkkko.', '..............k.'],
  fridge: ['...kkkkkkkkkk...', '...klllllllllk..', '...kllkllllllk..', '...kllkllllllk..', '...klllllllllk..', '...kkkkkkkkkkk..', '...klllllllllk..', '...kllkllllllk..',
    '...kllkkllkklk..', '...klllllllllk..', '...kllllkkllllk.', '...kllllllllllk.', '...kllkllllllk..', '...klllllllllk..', '...kLLLLLLLLLk..', '...kkk.....kkk..'],
  robot: ['................', '................', '................', '.......kk.......', '.......kck......', '.....kkkkkkk....', '...kkgggggggkk..', '..kggggggggggggk',
    '..kgkkkkkkkkkkgk', '..kgkcckkkcckkgk', '..kgkkkkkkkkkkgk', '..kggggggggggggk', '..kGGGGGGGGGGGGk', '...kkkkkkkkkkkk.', '....kGk....kGk..', '....kk......kk..'],
  homework: ['................', '......kkkkk.....', '.....kwwwwwk....', '....kkkkkkkkk...', '....kqqqqqqqk...', '...kkkkkkkkkkk..', '...kwwwwwwwwwk..', '..kkkkkkkkkkkk..',
    '..kqqkqqqqkqqk..', '..kqqkqqqqkqqk..', '..kqqqqkkqqqqk..', '.kkkkkkkkkkkkkk.', '.kwwwwwwwwwwwwk.', '.kkkkkkkkkkkkkk.', '.kqqqqqqqqqqqqk.', '.kkkkkkkkkkkkkk.'],
  dad: ['................', '....kkkkkkkk....', '...knnnnnnnnk...', '...knnnnnnnnnk..', '...knssssssssk..', '...ksssssssssk..', '...kskkssskksk..', '...ksssssssssk..',
    '....ksnnnnnsk...', '....kssssssk....', '..kkkwwwwwwkkk..', '.kGGkwwrrwwkGGk.', '.kGGGkwrrwkGGGk.', '.ksGGGkwwkGGGsk.', '..kGGGGGGGGGGk..', '...kkkk..kkkk...'],
  crow: ['................', '................', '......kkkk......', '.....knnnnk.....', '....knnwknnkyy..', '....knnnnnnkyyy.', '...knnnnnnnkk...', '..knnnnnnnnk....',
    '.knnnVnnnnnk....', 'knnnVVnnnnnk....', 'knnVVnnnnnk.....', '.knnnnnnnk......', '..kknnnnk.......', '....kyky........', '...kyk.kyk......', '................'],
  ghost: ['................', '......kkkk......', '....kkwwwwkk....', '...kwwwwwwwwk...', '..kwwwwwwwwwwk..', '..kwwkkwwkkwwk..', '..kwwkzwwkzwwk..', '..kwwwwwwwwwwk..',
    '..kwwwwkkwwwwk..', '..kwwwwwwwwwwk..', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwkwwwkwwwkwwk.', '.kk.kwk.kwk.kwk.', '.....k...k...k..'],
  mom: ['....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhssssssshk..', '..khsssssssshk..', '..khskksssskshk.', '..khssssssssshk.', '..khsssppssshk..',
    '..khhkssssskhk..', '..khk.kkkkk.khk.', '...kkpppppppkk..', '..kspwpwpwpwpsk.', '..kspppppppppsk.', '...kpwpwpwpwpk..', '...kpppppppppk..', '...kkkk...kkkk..'],
  // 第2章 学校
  randoseru: ['................', '....kkkkkkkk....', '...krrrrrrrrk...', '..krrrrrrrrrrk..', '..krRRRRRRRRrk..', '..krrrrrrrrrrk..', '..krrwkrrwkrrk..', '..krrkkrrkkrrk..',
    '..krrrrrrrrrrk..', '..krrrYYYYrrrk..', '..krrrYkkYrrrk..', '..krrrYYYYrrrk..', '..krrrrrrrrrrk..', '..kRRRRRRRRRRk..', '...kkkkkkkkkk...', '................'],
  letter: ['................', '................', '..kkkkkkkkkkkk..', '..kwkwwwwwwkwk..', '..kwwkwwwwkwwk..', '..kwwwkwwkwwwk..', '..kwwwwkkwwwwk..', '..kwwppwwppwwk..',
    '..kwppppppppwk..', '..kwppppppppwk..', '..kwwppppppwwk..', '..kwwwppppwwwk..', '..kwwwwppwwwwk..', '..kkkkkkkkkkkk..', '................', '................'],
  model: ['.....kkkkkk.....', '....ksssRRRk....', '...ksssRRRRRk...', '...kskssRkRRk...', '...ksssRRRRRk...', '...kssskkRRRk...', '....ksssRRRk....', '.....kkkkkk.....',
    '...kkksssRRRkk..', '..kssssssRRRRk..', '..ksksssRRRrRk..', '..ksksssRRRrRk..', '..kskksssRRkRk..', '....ksskkRRk....', '....kssk.kRRk...', '....kkk...kkk...'],
  piano: ['................', '................', '..kkkkkkkkkkkk..', '..knnnnnnnnnnk..', '..knnwknnwknnk..', '..knnnnnnnnnnk..', '..knnnkkkknnnk..', '..kkkkkkkkkkkk..',
    '..kwkwkwwkwkwk..', '..kwkwkwwkwkwk..', '..kwwwwwwwwwwk..', '..kkkkkkkkkkkk..', '...kn......nk...', '...kn......nk...', '...kk......kk...', '................'],
  lunch: ['................', '....kkkkkkkk....', '...kwwwwwwwwk...', '...kwwwwwwwwk...', '...kkkkkkkkkk...', '...kssssssssk...', '...kskkssskkk...', '...kssssssssk...',
    '....ksspppsk....', '.....kkkkkk.....', '..kkkwwwwwwkk...', '.ksskwwwwwwkgk..', '.ksskwwwwwwkgk..', '..kkkwwwwwwkgk..', '....kwwkkwwkk...', '....kkk..kkk....'],
  worm: ['................', '.....kkkk.......', '....keeeek......', '...kkkkkkkk.....', '...kwkeekwk.....', '...kkkeekkk.....', '....keeeek......', '....keppek......',
    '.....keeekkk....', '......keeeeek...', '.kkkkkkkkkkkkkk.', '.kvvvvvvkvvvvvk.', '.kvwwwwvkvwwwwk.', '.kvvvvvvkvvvvvk.', '.kkkkkkkkkkkkkk.', '................'],
  gorilla: ['................', '.....kkkkkk.....', '....knnnnnnk....', '...knnnnnnnnk...', '...knSSSSSSnk...', '...knSkSSkSnk...', '...knSSSSSSnk...', '...knSSkkSSnk...',
    '....knSSSSnk....', '..kkkknnnnkkkk..', '.knnkrrrrrrknnk.', '.knnkrrwyrrknnk.', '.knnkrrrrrrknnk.', '..kk.kBBBBk.kk..', '.....kBkkBk.....', '.....kk..kk.....'],
  kaicho: ['................', '.....kkkkkk.....', '....knnnnnnk....', '...knnnnnnnnk...', '...knsssssssk...', '...kkkkskkkkk...', '...kqkkkkqkk....', '...kssssssssk...',
    '....kssSSssk....', '.....kkkkkk.....', '...kkBBBBBBkk...', '..kBBBkrrkBBBk..', '..ksBBBkrkBBsk..', '...kBBBBBBBBk...', '....kBBkkBBk....', '....kkk..kkk....'],
  tenko: ['.........kpk....', '....kkkkkppk....', '...khhhhhhkk....', '..khhhhhhhhhk...', '..khssssssshk...', '..khskksskkshk..', '..khssssssshk...', '..khsssssssshk..',
    '..khhsspssshhk..', '..khhkkkkkkhhk..', '..kh.kwwwwk.hk..', '...kkwbwwbwkk...', '...kswwbbwwsk...', '....kwwwwwwk....', '....kbbkkbbk....', '....kkk..kkk....'],
  kocho: ['................', '.....kkkkkk.....', '....kssssssk....', '...kssssssssk...', '...kssssssssk...', '..kskkssskksk...', '...kssssssssk...', '...ksnnnnnnsk...',
    '....kssssssk....', '.....kkkkkk.....', '..kkkGwrrwGkk...', '.kGGGkwrrwkGGGk.', '.kGGGGkrrkGGGGk.', '.ksGGGGkkGGGGsk.', '..kGGGGGGGGGGk..', '...kkkk..kkkk...'],
};
function sprite(name) { // 1回だけ小さなキャンバスに描いて使い回す
  if (sprite[name]) return sprite[name];
  const rows = SPR[name], c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d');
  rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch && ch !== '.' && PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); } } });
  return (sprite[name] = c);
}
function spriteURL(name, scale = 4) { const c = document.createElement('canvas'); c.width = c.height = 16 * scale; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sprite(name), 0, 0, 16 * scale, 16 * scale); return c.toDataURL(); }

// 背景（ドットの部屋）
const BG = {
  bedroom: {wall: '#3b2a6e', wall2: '#33245f', floor: '#6b4a2e', floor2: '#5c3f27', win: true, items: [['bed', 0.08]]},
  kitchen: {wall: '#2f5a6e', wall2: '#294f61', floor: '#c9c3b0', floor2: '#b3ad9b', win: true, items: [['shelf', 0.7]]},
  living: {wall: '#5a3a2a', wall2: '#4f3324', floor: '#7a5a3a', floor2: '#6b4e32', win: true, items: [['tv', 0.66]]},
  study: {wall: '#2a4a3a', wall2: '#244033', floor: '#6b4a2e', floor2: '#5c3f27', win: false, items: [['desk', 0.62]]},
  garden: {sky: true, wall: '#6fb8ff', wall2: '#8ec8ff', floor: '#4cc36a', floor2: '#3fae5c', win: false, items: [['fence', 0]]},
  closet: {wall: '#1d1430', wall2: '#181026', floor: '#3a2a1e', floor2: '#30221a', win: false, items: [['box', 0.65]]},
  genkan: {wall: '#4a3a5e', wall2: '#413352', floor: '#8a8a8a', floor2: '#7a7a7a', win: false, items: [['door', 0.62]]},
  road: {sky: true, wall: '#ffb07a', wall2: '#ffd0a8', floor: '#8a8a94', floor2: '#7a7a84', win: false, items: [['gate', 0.6]]},
  lockers: {wall: '#5a6a7e', wall2: '#52617a', floor: '#a88a5e', floor2: '#977a50', win: false, items: [['locker', 0.55]]},
  lab: {wall: '#2e4f5a', wall2: '#294751', floor: '#d8d8d0', floor2: '#c4c4bc', win: true, items: [['flask', 0.66]]},
  music: {wall: '#5a2e3e', wall2: '#502838', floor: '#7a4a2e', floor2: '#6b4027', win: false, items: [['notes', 0.5]]},
  lunch: {wall: '#e8d8a8', wall2: '#dccb98', floor: '#b8c8d8', floor2: '#a6b6c6', win: true, items: [['counter', 0.6]]},
  library: {wall: '#4a3a28', wall2: '#423322', floor: '#6b2e2e', floor2: '#5c2727', win: false, items: [['books', 0.08], ['books', 0.62]]},
  gym: {wall: '#c8a878', wall2: '#bc9c6c', floor: '#d8a860', floor2: '#c89850', win: false, items: [['hoop', 0.66]]},
  classroom: {wall: '#c8d8c8', wall2: '#bccdbc', floor: '#9a6a3a', floor2: '#8a5d32', win: true, items: [['board', 0.04]]},
  roof: {sky: true, wall: '#ff8a5a', wall2: '#ffb48a', floor: '#9aa3b5', floor2: '#8a93a5', win: false, items: [['rail', 0]]},
  office: {wall: '#3a2a4a', wall2: '#332541', floor: '#8a1f2a', floor2: '#7a1a24', win: false, items: [['photo', 0.4], ['trophy', 0.66]]},
};
function drawBg(g, key, W, H, t) {
  const b = BG[key] || BG.bedroom, fy = Math.round(H * 0.58);
  g.fillStyle = b.wall; g.fillRect(0, 0, W, fy);
  if (b.sky) { g.fillStyle = b.wall2; for (let i = 0; i < 3; i++) { const cx = ((i * 47 + t * 3) % (W + 30)) - 15; g.fillRect(cx, 10 + i * 9, 18, 4); g.fillRect(cx + 4, 7 + i * 9, 10, 3); } }
  else { g.fillStyle = b.wall2; for (let x = 0; x < W; x += 8) g.fillRect(x, 0, 1, fy); }
  g.fillStyle = b.floor; g.fillRect(0, fy, W, H - fy);
  g.fillStyle = b.floor2; for (let y = fy + 4; y < H; y += 6) g.fillRect(0, y, W, 1);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, fy, W, 2);
  if (b.win) { const wx = Math.round(W * 0.38), wy = 8; g.fillStyle = '#1a1028'; g.fillRect(wx - 1, wy - 1, 30, 22); g.fillStyle = '#8ec8ff'; g.fillRect(wx, wy, 28, 20); g.fillStyle = '#ffffff'; g.fillRect(wx + 4, wy + 5, 8, 3); g.fillStyle = '#1a1028'; g.fillRect(wx + 13, wy, 2, 20); g.fillRect(wx, wy + 9, 28, 2); }
  for (const [it, px] of b.items) {
    const x = Math.round(W * px);
    if (it === 'bed') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 13, 38, 15); g.fillStyle = '#e8e0f0'; g.fillRect(x, fy - 12, 36, 6); g.fillStyle = '#2f6fe0'; g.fillRect(x + 10, fy - 12, 26, 8); g.fillStyle = '#7a4a22'; g.fillRect(x, fy - 6, 36, 7); }
    if (it === 'shelf') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 31, 26, 32); g.fillStyle = '#e8e0d0'; g.fillRect(x, fy - 30, 24, 30); g.fillStyle = '#b3ad9b'; g.fillRect(x, fy - 16, 24, 2); g.fillStyle = '#e8343a'; g.fillRect(x + 3, fy - 25, 5, 7); g.fillStyle = '#ffd23f'; g.fillRect(x + 12, fy - 24, 7, 6); }
    if (it === 'tv') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 22, 30, 20); g.fillStyle = (t * 2 | 0) % 2 ? '#3a6ab0' : '#4a7ac0'; g.fillRect(x + 1, fy - 20, 26, 15); g.fillStyle = '#4a2a10'; g.fillRect(x - 3, fy - 2, 34, 4); }
    if (it === 'desk') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 13, 36, 14); g.fillStyle = '#9a6a3a'; g.fillRect(x, fy - 12, 34, 4); g.fillRect(x + 1, fy - 8, 3, 8); g.fillRect(x + 30, fy - 8, 3, 8); g.fillStyle = '#ffe9a0'; g.fillRect(x + 22, fy - 22, 4, 10); }
    if (it === 'fence') { g.fillStyle = '#e8e0d0'; for (let fx = 0; fx < W; fx += 7) g.fillRect(fx, fy - 12, 4, 13); g.fillRect(0, fy - 9, W, 2); g.fillRect(0, fy - 4, W, 2); }
    if (it === 'box') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 17, 30, 18); g.fillStyle = '#9a6a3a'; g.fillRect(x, fy - 16, 28, 16); g.fillStyle = '#7a4a22'; g.fillRect(x, fy - 9, 28, 2); g.fillStyle = '#e8e0d0'; g.fillRect(x + 8, fy - 30, 12, 13); g.fillStyle = '#9aa3b5'; g.fillRect(x + 10, fy - 28, 8, 7); }
    if (it === 'gate') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 30, 8, 31); g.fillRect(x + 31, fy - 30, 8, 31); g.fillStyle = '#b9c3d6'; g.fillRect(x, fy - 29, 6, 29); g.fillRect(x + 32, fy - 29, 6, 29); g.fillStyle = '#4a5262'; for (let k = 0; k < 4; k++) g.fillRect(x + 8 + k * 6, fy - 20, 2, 20); g.fillRect(x + 6, fy - 20, 26, 2); g.fillStyle = '#ffd23f'; g.fillRect(x + 1, fy - 24, 4, 6); }
    if (it === 'locker') { for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { g.fillStyle = '#1a1028'; g.fillRect(x + q * 9 - 1, fy - 34 + r * 11, 10, 11); g.fillStyle = '#b9c3d6'; g.fillRect(x + q * 9, fy - 33 + r * 11, 8, 9); g.fillStyle = '#4a5262'; g.fillRect(x + q * 9 + 2, fy - 30 + r * 11, 4, 1); } g.fillStyle = '#ff8fb1'; g.fillRect(x + 20, fy - 21, 4, 3); }
    if (it === 'flask') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 13, 34, 14); g.fillStyle = '#e8e0d0'; g.fillRect(x, fy - 12, 32, 12); g.fillStyle = '#9ff4ff'; g.fillRect(x + 4, fy - 20, 4, 8); g.fillStyle = '#4cc36a'; g.fillRect(x + 13, fy - 19, 6, 7); g.fillRect(x + 15, fy - 24, 2, 5); g.fillStyle = (t * 3 | 0) % 2 ? '#ff8fb1' : '#e8343a'; g.fillRect(x + 23, fy - 18, 5, 6); }
    if (it === 'notes') { g.fillStyle = '#ffd23f'; for (let k = 0; k < 5; k++) { const nx = Math.round(x - 30 + k * 16 + Math.sin(t * 2 + k) * 2), ny = Math.round(8 + (k % 3) * 7 + Math.sin(t * 3 + k) * 2); g.fillRect(nx, ny + 4, 3, 2); g.fillRect(nx + 2, ny, 1, 5); g.fillRect(nx + 2, ny, 3, 1); } g.fillStyle = '#1a1028'; g.fillRect(x + 8, fy - 24, 22, 18); g.fillStyle = '#f2c39a'; g.fillRect(x + 9, fy - 23, 20, 16); g.fillStyle = '#fff7e6'; g.fillRect(x + 9, fy - 23, 20, 5); g.fillStyle = '#1a1028'; g.fillRect(x + 13, fy - 15, 2, 2); g.fillRect(x + 23, fy - 15, 2, 2); }
    if (it === 'counter') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 15, 40, 16); g.fillStyle = '#b9c3d6'; g.fillRect(x, fy - 14, 38, 14); g.fillStyle = '#4a5262'; g.fillRect(x, fy - 14, 38, 2); g.fillStyle = '#e8e0d0'; g.fillRect(x + 4, fy - 20, 10, 6); g.fillRect(x + 22, fy - 20, 10, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 7, fy - 25 - (t * 6 | 0) % 4, 1, 3); g.fillRect(x + 26, fy - 26 - (t * 6 | 0) % 4, 1, 3); }
    if (it === 'books') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 41, 32, 42); g.fillStyle = '#7a4a22'; g.fillRect(x, fy - 40, 30, 40); const cols = ['#e8343a', '#2f6fe0', '#ffd23f', '#4cc36a', '#8a5cf0', '#ff9a3c']; for (let r = 0; r < 3; r++) { for (let q = 0; q < 7; q++) { g.fillStyle = cols[(q + r * 2) % 6]; g.fillRect(x + 2 + q * 4, fy - 38 + r * 13, 3, 10 - (q % 2)); } g.fillStyle = '#4a2a10'; g.fillRect(x, fy - 28 + r * 13, 30, 2); } }
    if (it === 'hoop') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, 5, 26, 18); g.fillStyle = '#fff7e6'; g.fillRect(x, 6, 24, 16); g.fillStyle = '#e8343a'; g.fillRect(x + 7, 12, 10, 1); g.fillRect(x + 7, 12, 1, 6); g.fillRect(x + 16, 12, 1, 6); g.fillStyle = '#ff9a3c'; g.fillRect(x + 6, 22, 12, 2); g.fillStyle = '#e8e0d0'; for (let k = 0; k < 4; k++) g.fillRect(x + 7 + k * 3, 24, 1, 6); }
    if (it === 'board') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, 5, Math.round(W * 0.5) + 2, 24); g.fillStyle = '#2a5a3a'; g.fillRect(x, 6, Math.round(W * 0.5), 22); g.fillStyle = '#fff7e6'; g.fillRect(x + 4, 10, 14, 1); g.fillRect(x + 4, 14, 22, 1); g.fillRect(x + 4, 18, 10, 1); g.fillStyle = '#7a4a22'; g.fillRect(x, 28, Math.round(W * 0.5), 2); }
    if (it === 'rail') { g.fillStyle = '#4a5262'; for (let fx = 0; fx < W; fx += 5) g.fillRect(fx, fy - 14, 1, 15); g.fillRect(0, fy - 14, W, 2); g.fillRect(0, fy - 7, W, 1); g.fillStyle = '#ffd23f'; g.fillRect(Math.round(W * 0.8), 6, 7, 7); }
    if (it === 'photo') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, 5, 52, 14); for (let k = 0; k < 5; k++) { g.fillStyle = '#c8961e'; g.fillRect(x + k * 10, 6, 9, 12); g.fillStyle = '#9aa3b5'; g.fillRect(x + 1 + k * 10, 7, 7, 10); g.fillStyle = '#f2c39a'; g.fillRect(x + 3 + k * 10, 9, 3, 3); } }
    if (it === 'trophy') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 14, 34, 15); g.fillStyle = '#7a4a22'; g.fillRect(x, fy - 13, 32, 13); g.fillStyle = '#ffd23f'; for (let k = 0; k < 3; k++) { g.fillRect(x + 3 + k * 10, fy - 22, 6, 5); g.fillRect(x + 5 + k * 10, fy - 17, 2, 3); g.fillRect(x + 4 + k * 10, fy - 14, 4, 1); } }
    if (it === 'door') { g.fillStyle = '#1a1028'; g.fillRect(x - 1, fy - 41, 26, 42); g.fillStyle = '#7a4a22'; g.fillRect(x, fy - 40, 24, 40); g.fillStyle = '#ffd23f'; g.fillRect(x + 19, fy - 20, 3, 3); g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(x + 4, fy - 36, 16, 12); }
  }
}

// ================= 物語 =================
// 敵の手のくせは会話の中にだけ出す（説明はしない）
const CH1 = [
  {foe: 'clock', name: '目覚まし時計', bg: 'bedroom', hp: 8, atk: 2, ai: {w: [1, 6, 1]},
    before: [['目覚まし時計', 'ジリリリリ！　朝だ朝だ！　チクタク、チョキチョキ！'], ['勇者', 'うるさいなあ……。よし、今日こそ家を出て勇者になるんだ'], ['目覚まし時計', 'このハリで、チョキチョキ切ってやる！']],
    mid: ['目覚まし時計', 'チ、チクタク……チョキしか知らないんだよう'],
    after: [['目覚まし時計', 'ジ……リ……。おはよう、勇者'], ['勇者', 'おはよう。今日のぼくは、ちゃんと起きたぞ']], lose: ['目覚まし時計', 'あと5分、なんて言わせないぞ']},
  {foe: 'brother', name: 'ねぼけた弟', bg: 'bedroom', hp: 14, atk: 3, ai: {repeat: 0.8}, item: ['makura', 1],
    before: [['弟', 'むにゃ……おにいちゃん、どこいくの……'], ['勇者', '冒険だよ。じゃんけんで勝ったら通してくれ'], ['弟', 'むにゃ……さっきとおなじ夢……ずっと、おなじ……']],
    mid: ['弟', 'おなじの……おなじのが、すき……'],
    after: [['弟', 'まけた……。これ、ぼくのまくら。つかれたら、ねてね'], ['勇者', 'ありがとう。おみやげ、いっぱい買ってくる']], lose: ['弟', 'ぐう……']},
  {foe: 'cat', name: '台所のネコ', bg: 'kitchen', hp: 18, atk: 4, ai: {w: [1, 1, 6]}, item: ['onigiri', 2],
    before: [['ネコ', 'ニャ。ここを通りたければ、この肉球に勝つニャ'], ['勇者', 'その手、ずっとひらいてるけど……'], ['ネコ', 'ネコの手は、いつだってひらいてるのニャ']],
    after: [['ネコ', 'ニャ……。おわびに、台所のおにぎりを持っていくニャ'], ['勇者', '母さんのおにぎりだ']], lose: ['ネコ', 'ニャハハ、出直してくるニャ']},
  {foe: 'fridge', name: '冷蔵庫', bg: 'kitchen', hp: 26, atk: 5, ai: {w: [6, 1, 1]},
    before: [['冷蔵庫', 'ブウウン……。わたしはカチコチ。かたいものしか、にぎれない'], ['勇者', 'アイス、ひとつだけ……'], ['冷蔵庫', 'カチコチに勝ったら、考えてあげよう']],
    after: [['冷蔵庫', 'ブウン……。アイスは、帰ってきてからにしなさい'], ['勇者', 'けち']], lose: ['冷蔵庫', '頭、冷えたかい？']},
  {foe: 'robot', name: '掃除機ロボ', bg: 'living', hp: 32, atk: 5, ai: {seq: ['rock', 'scissors', 'paper']},
    before: [['ロボ', 'ピピッ。ソウジチュウ。キマッタ順番デ、キマッタ道ヲ通リマス'], ['勇者', 'じゃまだよ、ロボ'], ['ロボ', 'グー、チョキ、パー。グー、チョキ、パー。ピピッ']],
    after: [['ロボ', 'ピ……。充電ニ、モドリマス。イッテラッシャイ']], lose: ['ロボ', 'ゴミト判定シマシタ']},
  {foe: 'homework', name: '宿題の山', bg: 'study', hp: 40, atk: 6, ai: {copy: 0.8},
    before: [['宿題の山', 'まだ終わってないぞ……やっていけ……'], ['勇者', '冒険から帰ったら、やるよ'], ['宿題の山', 'そうやって、みんなあとまわし……。お前のマネをしてやる……']],
    after: [['宿題の山', '……帰ってきたら、ほんとうにやるんだな'], ['勇者', 'たぶん']], lose: ['宿題の山', 'ほら、また増えた']},
  {foe: 'dad', name: '父', bg: 'living', hp: 52, atk: 9, ai: {counter: 0.75},
    before: [['父', 'おう。冒険に行くんだってな'], ['勇者', '止めないでよ'], ['父', '止めないさ。ただ父さんは、お前がさっき出した手を、いつも見てるぞ']],
    mid: ['父', 'お前は小さい頃から、同じクセがある'],
    after: [['父', '……強くなったな。父さんの若い頃より、ずっとだ'], ['父', '母さんには、父さんから言っておく']], lose: ['父', 'まだまだだな']},
  {foe: 'crow', name: '庭のカラス', bg: 'garden', hp: 50, atk: 9, ai: {w: [1, 1, 1]}, item: ['onigiri', 1],
    before: [['カラス', 'カア！　光るもの、置いてけ！'], ['勇者', '何も持ってないよ'], ['カラス', 'カア……じゃあ、じゃんけんだ。こっちは気まぐれだぞ']],
    after: [['カラス', 'カア。拾ったおにぎりだ。外は広いぞ、気をつけていけ']], lose: ['カラス', 'カア、カア！']},
  {foe: 'ghost', name: '押し入れのオバケ', bg: 'closet', hp: 64, atk: 10, ai: {w: [1, 5, 2]},
    before: [['オバケ', 'うらめしや……。わしと、じゃんけんせい……'], ['勇者', 'その声……じいちゃん？'], ['オバケ', 'わしはチョキが好きでのう。ピースのチョキじゃ']],
    after: [['オバケ', 'ほっほ。ほんに、強うなった'], ['勇者', 'じいちゃん、行かないで'], ['オバケ', 'わしはずっと、押し入れの写真の中におるよ。……いっておいで']], lose: ['オバケ', 'まだまだ、ひよっこじゃのう']},
  {foe: 'mom', name: '母', bg: 'genkan', hp: 90, atk: 12, ai: {w: [1, 2, 6], late: {counter: 0.7}}, item: ['onigiri', 3], boss: true,
    before: [['母', '……本当に、行くのね'], ['勇者', 'うん。日本中のじゃんけんに勝って、お金をいっぱい稼いでくる'], ['母', '最後は母さんよ。あんたのことは、ずっとこの手で包んできたんだから']],
    mid: ['母', '……あんた、父さんと同じクセがあるわね'],
    after: [['母', '……負けたわ'], ['母', 'おにぎり、多めに入れといたから。おなかがすいたら食べなさい'], ['勇者', 'いってきます'], ['母', '……いってらっしゃい。たまには、帰ってくるのよ']], lose: ['母', 'ほら。まだ早いのよ']},
];
// 第2章 学校（下駄箱のラブレターは、最後に校長先生へとどく）
const CH2 = [
  {foe: 'randoseru', name: '通学路のランドセル', bg: 'road', hp: 70, atk: 12, ai: {w: [6, 1, 1]},
    before: [['ランドセル', 'まてまて！　6年ぶんの教科書がつまった、このおもみを見ろ！'], ['勇者', 'ずっとせおってた、ぼくのランドセルじゃないか'], ['ランドセル', 'おいていくなら、このおもたいゲンコツで、なぐってやる！']],
    mid: ['ランドセル', 'おもい……おもいぞ……。にぎりしめるしか、できないんだ'],
    after: [['ランドセル', 'ぐぬぬ……。どうせ、もう背中が大きくなって、せおえないんだろ'], ['勇者', 'うん。でも6年間、ありがとう'], ['ランドセル', '……ふん。いってこい']], lose: ['ランドセル', 'まだまだ、せおわれてやらないぞ']},
  {foe: 'letter', name: '下駄箱のラブレター', bg: 'lockers', hp: 80, atk: 13, ai: {w: [1, 1, 6]},
    before: [['ラブレター', '……あなたが、わたしをひらいてくれるの？'], ['勇者', '下駄箱のおくに、ずっとはさまってたんだね'], ['ラブレター', '50年よ。50年、ひらいてもらえるのを待ってたの。だからわたし、いつもひらいてるの']],
    after: [['ラブレター', '……ねえ。わたしを書いた人に、とどけてくれる？'], ['勇者', '名前がにじんで、読めないや。でも、さがしてみる'], ['ラブレター', 'ありがとう。……きっと、もうおじいちゃんね']], lose: ['ラブレター', 'また、とじられちゃった……']},
  {foe: 'model', name: '理科室の人体模型', bg: 'lab', hp: 92, atk: 14, ai: {next: 0.85},
    before: [['人体模型', 'ケケケ。夜の理科室へようこそ'], ['勇者', 'うわっ、動いた！'], ['人体模型', 'ワタシは毎日、きのうのワタシに勝つために、きたえているのだ。ついさっきのワタシにもな']],
    mid: ['人体模型', 'まえのワタシに、勝つ……！　まえのワタシに、勝つ……！'],
    after: [['人体模型', 'ケケ……。きみの筋肉、なかなかいいぞ'], ['勇者', 'ほめられても、こわいよ']], lose: ['人体模型', 'きみも、模型にならないか？']},
  {foe: 'piano', name: '音楽室のピアノ', bg: 'music', hp: 104, atk: 15, ai: {seq: ['rock', 'rock', 'rock', 'paper']},
    before: [['ピアノ', 'ジャ、ジャ、ジャ、ジャーン！'], ['勇者', 'だれもさわってないのに、鳴ってる……'], ['ピアノ', '運命は、いつも同じリズムでやってくる。ジャ、ジャ、ジャ、ジャーン！']],
    after: [['ピアノ', 'ブラボー……。きみの手は、いい音がする'], ['ピアノ', 'たまには、だれかにひいてほしいものだね']], lose: ['ピアノ', 'フォルテッシモ！']},
  {foe: 'lunch', name: '給食のおばちゃん', bg: 'lunch', hp: 116, atk: 16, ai: {copy: 0.75}, item: ['gyunyu', 2],
    before: [['おばちゃん', 'こら、給食の時間はとっくにおわったよ'], ['勇者', 'おなかへった……'], ['おばちゃん', 'おかわりがほしけりゃ、じゃんけんだよ。おばちゃんはね、あんたと同じものを出すのがすきなの']],
    after: [['おばちゃん', 'まけたまけた。牛乳もっていきな。のめば、ぐんと力が出るよ'], ['おばちゃん', 'おばちゃんもね、むかしはこの学校の生徒だったのよ'], ['勇者', 'へえ……']], lose: ['おばちゃん', 'のこさず食べてから、出直しな']},
  {foe: 'worm', name: '図書室の本の虫', bg: 'library', hp: 128, atk: 17, ai: {w: [1, 6, 1]},
    before: [['本の虫', 'しーっ。図書室では、しずかに'], ['勇者', 'きみ、本を食べてるの？'], ['本の虫', 'ページを、ちょきちょき、かじるのが好きでね。とくに、おしまいのページがおいしい']],
    after: [['本の虫', 'ふう。きみの話のつづきが気になってきたよ'], ['勇者', 'おしまいは、かじらないでね']], lose: ['本の虫', 'きみの話は、ここでおしまい']},
  {foe: 'gorilla', name: 'ゴリラ先生', bg: 'gym', hp: 150, atk: 19, ai: {seq: ['rock', 'paper']},
    before: [['ゴリラ先生', 'ピーッ！　ろうかは走るな！　体育館は走れ！'], ['勇者', 'じゃんけんで勝ったら、通してください'], ['ゴリラ先生', 'よし！　まずはグーパー体操だ！　いち、に！　いち、に！']],
    mid: ['ゴリラ先生', 'いち、に！　いち、に！　リズムをくずすな！'],
    after: [['ゴリラ先生', 'ウホッ……いい汗だ。外の世界でも、その元気をわすれるな']], lose: ['ゴリラ先生', 'グラウンド10周！']},
  {foe: 'kaicho', name: '生徒会長', bg: 'classroom', hp: 165, atk: 20, ai: {counter: 0.75},
    before: [['生徒会長', '学校をぬけ出すつもり？　校則違反よ'], ['勇者', '冒険に行くんだ'], ['生徒会長', 'わたしは全部、記録してるの。あなたがさっき出した手も、ね']],
    mid: ['生徒会長', '記録どおりよ。あなたは、すぐまえの手に引っぱられる'],
    after: [['生徒会長', '……記録をこえるなんて'], ['生徒会長', 'いいわ。今日のあなたは、わたしの記録帳の外の人']], lose: ['生徒会長', '反省文、原稿用紙5枚']},
  {foe: 'tenko', name: '屋上の転校生', bg: 'roof', hp: 175, atk: 21, ai: {repeat: 0.8}, item: ['onigiri', 2],
    before: [['転校生', 'やっぱり来た。きみなら、ここに来ると思ってた'], ['勇者', 'あした、ひっこすんだってね'], ['転校生', 'うん。だからさいごに、いつものじゃんけんしよう。ぼく、いつもの手しか出さないからさ']],
    mid: ['転校生', 'いつもの手だよ。……いつもの、が、もうおわっちゃうんだ'],
    after: [['転校生', 'ははっ、やっぱり勝てないや'], ['転校生', 'ねえ、日本中まわるんだろ。いつか、ぼくの町にも来てよ'], ['勇者', 'ぜったい行く。そのときも、じゃんけんしよう'], ['転校生', 'うん。おにぎり、半分あげる。……またね']], lose: ['転校生', 'もう一回。……まだ、帰りたくないんだ']},
  {foe: 'kocho', name: '校長先生', bg: 'office', hp: 260, atk: 24, ai: {w: [2, 6, 1], late: {counter: 0.75}}, item: ['gyunyu', 3], boss: true,
    before: [['校長先生', 'うおっほん。きみが、学校中を勝ちすすんでいる生徒だね'], ['勇者', '校門をあけてください。外の世界へ行きたいんです'], ['校長先生', 'よろしい。ただし、校長の話は長いぞ。……チョキッと、みじかくまとめるのがにがてでな']],
    mid: ['校長先生', 'ふむ……。わしも若いころ、きみのように、さっき出した手にこだわったものだ'],
    after: [['校長先生', 'ま、まいった……。校門をあけよう'], ['勇者', '校長先生、これ。下駄箱にはさまってたラブレター'], ['校長先生', 'こ、これは……。50年前、わしが書いたものだ'], ['校長先生', '給食の係だった、あの子に……わたせないまま、なくしたと思っていた'], ['勇者', 'あの子って……'], ['校長先生', '……うおっほん。きょうの給食のあとで、わたしてこよう。ありがとう'], ['校長先生', 'いってらっしゃい。外の世界は、学校より広いぞ']], lose: ['校長先生', '話は、まだおわっとらんぞ']},
];
// 全12章（章の名前は、たどり着くまで見せない）
export const CHAPTERS = [
  {name: 'いえ', stages: CH1}, {name: '学校', stages: CH2}, {name: '街'}, {name: '洞窟'}, {name: '海'}, {name: '日本制覇・東'},
  {name: '日本制覇・西'}, {name: '空'}, {name: '宇宙'}, {name: '宇宙人の星'}, {name: '地下帝国'}, {name: '？？？'}];
export const STAGES_PER = 10, TOTAL_STAGES = CHAPTERS.length * STAGES_PER;
const ITEMS = {onigiri: {icon: '🍙', name: 'おにぎり'}, makura: {icon: '🛏️', name: 'まくら'}, gyunyu: {icon: '🥛', name: '牛乳'}};
export const reward = i => Math.floor(2e5 * 1.5 ** i);
export const QDEF = () => ({clear: 0, lv: 0, items: {}, seen: {}});

// ================= 本体 =================
export function questInit(api) {
  const Q = () => api.S.q;
  const tot = () => api.lv('hero') + Q().lv;
  const maxHp = () => 12 + tot() * 3, atk = () => 3 + tot();
  let open = false, mode = 'map', chap = 0, pipOff = false;
  let st = null; // 戦いの状態
  const cv = $('qcv'), g = cv.getContext('2d');
  const pip = $('qpip'), pcv = $('qpipCv'), pg = pcv.getContext('2d');

  // ---------- 開く・閉じる ----------
  function show() {
    open = true; pipOff = false; $('questView').classList.add('on'); $('questView').setAttribute('aria-hidden', 'false');
    chap = Math.min(chap, playableChap()); toMap(); pipState();
  }
  function hide() { open = false; st = null; $('questView').classList.remove('on'); $('questView').setAttribute('aria-hidden', 'true'); talkEnd(); }
  const playableChap = () => Math.min(Math.floor(Q().clear / STAGES_PER), CHAPTERS.length - 1);
  function pipState() { pip.hidden = !open || !api.S.pip || pipOff; $('questView').classList.toggle('pip', !pip.hidden); }

  // ---------- 地図 ----------
  function toMap() {
    mode = 'map'; st = null; T.length = 0; talkQ = null; talkEnd();
    $('qMap').hidden = false; $('qStage').hidden = true; $('qResult').hidden = true; $('qVs').hidden = true;
    $('qTitle').textContent = 'クエスト'; $('qLv').textContent = 'Lv' + tot(); renderMap();
  }
  function renderMap() {
    const chips = $('qChaps'); chips.innerHTML = '';
    CHAPTERS.forEach((C, c) => {
      const reached = api.devOn || c <= playableChap(), b = document.createElement('button');
      b.className = 'qchip' + (c === chap ? ' on' : '') + (reached ? '' : ' lock');
      b.innerHTML = `<small>${c + 1}</small>${reached ? C.name : '？？？'}`;
      b.addEventListener('click', () => { if (!reached) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; } api.sfx('tap', true); chap = c; renderMap(); });
      chips.appendChild(b);
    });
    chips.children[chap]?.scrollIntoView?.({inline: 'center', block: 'nearest'});
    $('qChapName').textContent = `第${chap + 1}章　${CHAPTERS[chap].name}`;
    const path = $('qPath'); path.innerHTML = '';
    for (let i = 0; i < STAGES_PER; i++) {
      const n = chap * STAGES_PER + i, S = CHAPTERS[chap].stages?.[i], done = n < Q().clear;
      const can = !!S && (api.devOn || n <= Q().clear), cur = can && n === Q().clear;
      const b = document.createElement('button'); b.className = 'qnode' + (done ? ' done' : '') + (cur ? ' cur' : '') + (can ? '' : ' lock') + (S?.boss ? ' boss' : '');
      b.style.setProperty('--x', [0, 1, 2, 1, 0, 1, 2, 1, 0, 1][i]);
      b.innerHTML = `<span class="ball">${can ? `<img alt="" src="${spriteURL(S.foe)}">` : '？'}</span><span class="lab"><small>${chap + 1}-${i + 1}</small>${can ? S.name : '？？？'}</span>${done ? '<span class="star">★</span>' : ''}`;
      b.disabled = !can; b.setAttribute('aria-label', `${chap + 1}-${i + 1} ${can ? S.name : 'まだ行けません'}`);
      b.addEventListener('click', () => { api.sfx('tap', true); start(chap, i); });
      path.appendChild(b);
    }
    (globalThis.requestAnimationFrame || setTimeout)(drawPath);
  }
  // マスとマスを点線の道でつなぐ（通った道は金色に光る）
  function drawPath() {
    const path = $('qPath'), balls = [...(path.querySelectorAll?.('.ball') || [])];
    if (balls.length < 2 || !document.createElementNS) return;
    path.querySelector('svg.qline')?.remove();
    const r0 = path.getBoundingClientRect(); if (!r0.width) return;
    const pts = balls.map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - r0.left, r.top + r.height / 2 - r0.top]; });
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'qline'); svg.setAttribute('width', r0.width); svg.setAttribute('height', r0.height); svg.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], my = (y1 + y2) / 2, l = document.createElementNS(ns, 'path');
      l.setAttribute('d', `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`);
      if (chap * STAGES_PER + k + 1 <= Q().clear) l.setAttribute('class', 'on');
      svg.appendChild(l);
    }
    path.prepend(svg);
  }

  // ---------- ステージ ----------
  function start(c, i) {
    const S = CHAPTERS[c].stages[i]; mode = 'stage'; T.length = 0; talkQ = null; $('qGuard').hidden = true;
    st = {c, i, n: c * STAGES_PER + i, S, hp: maxHp(), max: maxHp(), fhp: S.hp, fmax: S.hp, last: null, flast: null, seq: 0, midSaid: false, busy: true, guard: false,
      fx: {h: {x: 0, fl: 0, sh: 0, a: 1}, f: {x: 0, fl: 0, sh: 0, a: 1, y: 0}}, t: 0, over: false, sp: [], lines: 0, pos: {},
      dust: Array.from({length: 16}, () => ({x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05}))};
    $('qMap').hidden = true; $('qStage').hidden = false; $('qResult').hidden = true;
    $('qTitle').textContent = `${c + 1}-${i + 1}　${S.name}`; $('qFoeName').textContent = S.name;
    hands(false); bars(); itemsUI(); fit();
    const seen = Q().seen[st.n], intro = vs(S, seen);
    at(intro, () => {
      $('qSkip').hidden = !seen;
      talk(S.before, () => { Q().seen[st.n] = 1; api.save(); $('qSkip').hidden = true; if (st) { st.busy = false; hands(true); } });
    });
  }
  // VS の登場（ボスは赤い警告から）
  function vs(S, seen) {
    const e = $('qVs'), boss = !!S.boss, out = (boss ? 2.2 : 1.15) - (seen ? 0.3 : 0);
    e.className = 'qvs' + (boss ? ' boss' : ''); e.style.setProperty('--out', out + 's');
    e.innerHTML = `${boss ? '<i class="warn">WARNING</i>' : ''}<div class="half h"><img alt="" src="${spriteURL('hero', 8)}"></div><div class="half f"><img alt="" src="${spriteURL(S.foe, 8)}"></div><b>VS</b><span class="nm">${S.name}</span>`;
    e.hidden = false; void e.offsetWidth;
    api.sfx(boss ? 'lose' : 'call', true);
    at(boss ? 1.35 : 0.25, () => { api.sfx('pon', true); shake(true); flash('gold'); api.buzz('tap'); });
    at(out + 0.4, () => { e.hidden = true; e.innerHTML = ''; });
    return out + 0.15;
  }
  function hands(on) {
    $('qHands').classList.toggle('ready', !!on);
    $('qHands').querySelectorAll('button').forEach(b => { b.disabled = !on; }); $('qItems').querySelectorAll('button').forEach(b => { b.disabled = !on || !(Q().items[b.dataset.k] > 0); }); }
  function bars() {
    if (!st) return;
    const hw = Math.max(0, st.hp / st.max * 100) + '%', fw = Math.max(0, st.fhp / st.fmax * 100) + '%';
    $('qHeroHp').style.width = hw; $('qHeroHpT').style.width = hw; $('qHeroHpN').textContent = `${Math.max(0, st.hp)}/${st.max}`;
    $('qFoeHp').style.width = fw; $('qFoeHpT').style.width = fw;
    $('qHeroHp').classList.toggle('low', st.hp / st.max <= 0.3);
  }
  function itemsUI() {
    const box = $('qItems'); box.innerHTML = '';
    for (const k in ITEMS) {
      const n = Q().items[k] || 0; if (!n) continue;
      const b = document.createElement('button'); b.dataset.k = k; b.innerHTML = `${ITEMS[k].icon}<span>${ITEMS[k].name}</span><b>×${n}</b>`;
      b.addEventListener('click', () => useItem(k)); box.appendChild(b);
    }
    box.hidden = !box.children.length;
  }
  function useItem(k) {
    if (!st || st.busy || !(Q().items[k] > 0)) return;
    if (k === 'onigiri') { if (st.hp >= st.max) { pop('h', 'まんぷく', 'note'); return; } const h = Math.ceil(st.max * 0.5); st.hp = Math.min(st.max, st.hp + h); pop('h', '+' + h, 'heal'); }
    if (k === 'gyunyu') { if (st.power) return; st.power = true; pop('h', 'ちから2倍', 'heal'); }
    if (k === 'makura') { if (st.guard) return; st.guard = true; pop('h', 'まくら', 'heal'); $('qGuard').hidden = false; }
    Q().items[k]--; api.save(); api.sfx('buy', true); bars(); itemsUI(); hands(true);
  }
  // 敵の手
  function foeHand() {
    const S = st.S; let ai = S.ai; if (ai.late && st.fhp <= st.fmax / 2) ai = ai.late;
    const rnd = () => HANDS[Math.random() * 3 | 0];
    if (ai.seq) return ai.seq[st.seq++ % ai.seq.length];
    if (ai.repeat) return st.flast && Math.random() < ai.repeat ? st.flast : rnd();
    if (ai.next) return st.flast && Math.random() < ai.next ? winner(st.flast) : rnd();
    if (ai.copy) return st.last && Math.random() < ai.copy ? st.last : rnd();
    if (ai.counter) return st.last && Math.random() < ai.counter ? winner(st.last) : rnd();
    const w = ai.w, sum = w[0] + w[1] + w[2]; let r = Math.random() * sum;
    for (let i = 0; i < 3; i++) { r -= w[i]; if (r < 0) return HANDS[i]; } return HANDS[2];
  }
  const T = []; // 時間で並べた出来事
  const at = (s, fn) => { T.push({s: st.t + s, fn}); T.sort((a, b) => a.s - b.s); };
  function throwHand(h) {
    if (!st || st.busy || st.over) return;
    st.busy = true; hands(false); talkEnd(); api.sfx('tap', true);
    const f = foeHand();
    at(0, () => { call('ジャン'); api.sfx('call', true); });
    at(0.22, () => { call('ケン'); api.sfx('call', true); });
    at(0.44, () => { call('ポン', 'pon'); api.sfx('pon', true); bubble('h', h); bubble('f', f); st.lines = 0.3; });
    at(0.8, () => resolve(h, f));
  }
  function resolve(h, f) {
    st.last = h; st.flast = f;
    const jitter = v => Math.max(1, Math.round(v * (0.9 + Math.random() * 0.2)));
    if (h === f) { call('あいこ', 'small'); api.sfx('aiko', true); at(0.5, next); return; }
    if (beats(h, f)) {
      const d = jitter(atk()) * (st.power ? 2 : 1); st.power = false; st.fhp -= d; st.fx.h.x = 1; st.fx.f.fl = 0.35; st.fx.f.sh = 0.3; pop('f', '-' + d, 'hit'); api.sfx('win', true); api.buzz('tap'); shake(false); flash(''); sparks('f', '#ffd23f', 14); hpHit('foe');
    } else {
      if (st.guard) { st.guard = false; $('qGuard').hidden = true; pop('h', 'ふせいだ', 'heal'); api.sfx('aiko', true); }
      else { const d = jitter(st.S.atk); st.hp -= d; st.fx.f.x = 1; st.fx.h.fl = 0.35; st.fx.h.sh = 0.3; pop('h', '-' + d, 'hurt'); api.sfx('lose', true); api.buzz('tap'); shake(true); flash('red'); sparks('h', '#ff6a6a', 10); hpHit('me'); }
    }
    bars();
    if (st.fhp <= 0) { st.over = true; at(0.35, () => { call('げきは', 'ko'); flash('gold'); shake(true); sparks('f', '#ffffff', 26); api.buzz('big'); }); at(1.3, win); return; }
    if (st.hp <= 0) { st.over = true; at(0.7, lose); return; }
    if (st.S.mid && !st.midSaid && st.fhp <= st.fmax / 2) { st.midSaid = true; at(0.4, () => talkLine(st.S.mid)); }
    at(0.5, next);
  }
  function next() { if (!st || st.over) return; st.busy = false; hands(true); bubbleClear(); }
  function win() {
    const n = st.n, first = n >= Q().clear, S = st.S;
    st.fx.f.dead = true; bubbleClear();
    talk(S.after, () => {
      const g0 = first ? reward(n) : Math.floor(reward(n) / 5), lv0 = tot();
      if (first) { Q().clear = n + 1; Q().lv = Math.min(100, Q().lv + 1); if (S.item) Q().items[S.item[0]] = (Q().items[S.item[0]] || 0) + S.item[1]; }
      api.addMoney(g0); api.save();
      result(true, [`<b class="qgold">+${api.fmt(g0)}J</b>`, first ? `勇者 Lv${lv0} → <b>Lv${tot()}</b>` : '', first && S.item ? `${ITEMS[S.item[0]].icon} ${ITEMS[S.item[0]].name} ×${S.item[1]}` : ''].filter(Boolean));
    });
    api.sfx('win', true); api.buzz('big');
  }
  function lose() {
    bubbleClear(); talk([st.S.lose], () => result(false, []));
  }
  function result(ok, lines) {
    hands(false); const r = $('qResult'); r.hidden = false; r.classList.toggle('lose', !ok);
    $('qRTitle').textContent = ok ? (st.S.boss ? '第' + (st.c + 1) + '章 クリア！' : 'クリア！') : 'まけた……';
    $('qRLines').innerHTML = lines.map(l => `<div>${l}</div>`).join('');
    // 章の最後を勝ったら、つぎの章の1面へ（その章ができていれば）
    const nx = st.i + 1 < STAGES_PER ? [st.c, st.i + 1] : [st.c + 1, 0], hasNext = ok && st.S && CHAPTERS[nx[0]]?.stages?.[nx[1]];
    if (hasNext) chap = nx[0];
    $('qRNext').hidden = !(hasNext || !ok); $('qRNext').textContent = ok ? 'つぎへ' : 'もう一回';
    $('qRNext').onclick = () => { api.sfx('tap', true); if (ok) start(nx[0], nx[1]); else start(st.c, st.i); };
    $('qRMap').onclick = () => { api.sfx('tap', true); toMap(); };
    (hasNext || !ok ? $('qRNext') : $('qRMap')).focus?.({preventScroll: true});
  }

  // ---------- 会話 ----------
  let talkQ = null, talkDone = null, typing = 0, full = '', shownN = 0, typeT = 0;
  function talk(lines, done) { talkQ = lines.slice(); talkDone = done; $('qTalk').classList.remove('off'); $('qTalk').classList.add('block'); nextLine(); }
  function nextLine() {
    if (!talkQ || !talkQ.length) { const d = talkDone; talkQ = null; talkDone = null; $('qTalk').classList.remove('block'); $('qTalk').classList.add('off'); d && d(); return; }
    const [who, text] = talkQ.shift(); setLine(who, text);
  }
  function setLine(who, text) {
    $('qWho').textContent = who; $('qWho').className = 'who' + (who === '勇者' ? ' me' : '');
    full = text; shownN = 0; typing = 1; typeT = 0; $('qSay').textContent = ''; $('qTalk').classList.remove('ready');
    if (api.reduce) { shownN = full.length; typing = 0; $('qSay').textContent = full; $('qTalk').classList.add('ready'); }
  }
  // 戦いの途中のひとこと（止めない）
  function talkLine([who, text]) { if (talkQ) return; $('qTalk').classList.remove('off'); $('qTalk').classList.remove('block'); setLine(who, text); }
  function talkEnd() { if (talkQ) return; $('qTalk').classList.add('off'); }
  $('qTalk').addEventListener('click', () => {
    if (!talkQ) return;
    if (typing) { shownN = full.length; typing = 0; $('qSay').textContent = full; $('qTalk').classList.add('ready'); return; }
    api.sfx('tap', true); nextLine();
  });
  $('qSkip').addEventListener('click', e => { e.stopPropagation(); if (!talkQ) return; talkQ.length = 0; typing = 0; nextLine(); });

  // ---------- 画面の飾り ----------
  function call(w, kind) { const e = $('qCall'); e.textContent = w; e.className = 'qcall' + (kind ? ' ' + kind : ''); void e.offsetWidth; e.classList.add('go'); }
  function shake(big) { const e = $('qScene'); e.classList.remove('shake', 'shake2'); void e.offsetWidth; e.classList.add(big ? 'shake2' : 'shake'); }
  function flash(kind) { if (api.reduce) return; const e = document.createElement('div'); e.className = 'qflash' + (kind ? ' ' + kind : ''); $('qScene').appendChild(e); setTimeout(() => e.remove(), 320); }
  function hpHit(k) { const e = document.querySelector('.qhp.' + k); if (!e) return; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  // 火花（ドットのまま飛び散る）
  function sparks(who, col, n) {
    if (!st) return; const p = st.pos?.[who]; if (!p) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 45; st.sp.push({x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 18, t: 0.35 + Math.random() * 0.35, col}); }
  }
  function bubble(who, h) { const e = $(who === 'h' ? 'qBubH' : 'qBubF'); e.textContent = ICON[h]; e.setAttribute('aria-label', HNAME[h]); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  function bubbleClear() { $('qBubH').classList.remove('go'); $('qBubF').classList.remove('go'); }
  function pop(who, text, kind) {
    const e = document.createElement('div'); e.className = 'qpop ' + kind; e.textContent = text;
    e.style.left = who === 'h' ? '26%' : '72%'; e.style.top = who === 'h' ? '62%' : '24%'; $('qScene').appendChild(e); setTimeout(() => e.remove(), 1000);
  }
  // キャンバスはドットのまま拡大する（3倍の粗さ）
  let W = 120, H = 90;
  function fit() {
    const r = $('qScene').getBoundingClientRect(); if (!r.width) return;
    const k = Math.max(2, Math.round(r.width / 130)); W = Math.round(r.width / k); H = Math.max(60, Math.round(r.height / k));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }
  addEventListener('resize', () => { if (open && mode === 'stage') fit(); if (open && mode === 'map') drawPath(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (open && mode === 'stage') fit(); }).observe($('qScene'));
  function draw(dt) {
    if (!st) return; st.t += dt;
    while (st && T.length && T[0].s <= st.t) T.shift().fn();
    if (!st) return;
    g.imageSmoothingEnabled = false; drawBg(g, st.S.bg, W, H, st.t);
    const fy = Math.round(H * 0.58), sc = Math.max(2, Math.floor(Math.min(W / 60, H / 40)));
    const ent = (k, spr, bx, by) => {
      const e = st.fx[k]; e.fl = Math.max(0, e.fl - dt); e.sh = Math.max(0, e.sh - dt); e.x = Math.max(0, e.x - dt * 3.2);
      if (e.dead) { e.a = Math.max(0, e.a - dt * 1.5); e.y += dt * 12; }
      const dir = k === 'h' ? 1 : -1, lunge = Math.sin(Math.min(1, e.x) * Math.PI) * 10 * dir;
      const bob = Math.round(Math.sin(st.t * 3 + (k === 'h' ? 0 : 1.5)) * 0.8), shake = e.sh ? Math.round((Math.random() - .5) * 4) : 0;
      const x = Math.round(bx + lunge + shake), y = Math.round(by + bob + e.y), s = 16 * sc;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 3 * sc / 2, by + s - sc, s - 3 * sc, sc + 1);
      g.globalAlpha = e.a; g.drawImage(sprite(spr), x, y, s, s);
      if (e.fl > 0 && (e.fl * 20 | 0) % 2) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff'; g.fillRect(x, y, s, s); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = 1;
    };
    const s = 16 * sc, fx0 = Math.round(W * 0.72 - s / 2), fy0 = Math.round(fy - s * 0.72), hx0 = Math.round(W * 0.26 - s / 2), hy0 = Math.round(H - s - Math.max(6, 60 / (cv.clientWidth ? cv.clientWidth / W : 3)));
    st.pos.f = {x: fx0 + s / 2, y: fy0 + s / 2}; st.pos.h = {x: hx0 + s / 2, y: hy0 + s / 2};
    // ちり（ゆっくり舞う光の粒）
    g.fillStyle = 'rgba(255,230,160,.55)';
    for (const d of st.dust) { d.y -= d.v * dt; if (d.y < 0) { d.y = 1; d.x = Math.random(); } g.fillRect(Math.round(d.x * W + Math.sin(st.t + d.v * 90) * 3), Math.round(d.y * H), 1, 1); }
    ent('f', st.S.foe, fx0, fy0);
    ent('h', 'hero', hx0, hy0);
    // ポンの瞬間の集中線
    if (st.lines > 0) {
      st.lines = Math.max(0, st.lines - dt); const cx = W / 2, cy = H * 0.45, R = Math.max(W, H);
      g.fillStyle = `rgba(255,255,255,${(st.lines / 0.3 * 0.7).toFixed(2)})`;
      for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + st.t, r0 = R * (0.42 + (k % 3) * 0.05); for (let r = r0; r < R; r += 2) g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), 1, 1); }
    }
    // 火花
    for (let k = st.sp.length - 1; k >= 0; k--) {
      const q = st.sp[k]; q.t -= dt; if (q.t <= 0) { st.sp.splice(k, 1); continue; }
      q.vy += 90 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.col; const z = q.t > 0.25 ? 2 : 1; g.fillRect(Math.round(q.x), Math.round(q.y), z, z);
    }
  }

  // ---------- ワイプ（左上でじゃんけんが見える） ----------
  let moneyT = 0;
  function drawPip(src, dt) {
    if (pip.hidden || !src.width) return;
    const w = pcv.width, h = pcv.height, sw = src.width, sh = Math.min(src.height, sw * h / w), sx = 0, sy = 0;
    pg.fillStyle = '#1b0d35'; pg.fillRect(0, 0, w, h);
    try { pg.drawImage(src, sx, sy, sw, sh, 0, 0, w, h); } catch (e) {}
    moneyT -= dt; if (moneyT <= 0) { moneyT = 0.25; $('qPipMoney').textContent = api.fmt(api.money()) + 'J'; }
  }
  pip.addEventListener('click', e => { if (e.target.closest('#qPipX')) return; api.sfx('tap', true); hide(); });
  $('qPipX').addEventListener('click', e => { e.stopPropagation(); pipOff = true; pipState(); api.sfx('tap', true); });
  $('qBack').addEventListener('click', () => { api.sfx('tap', true); if (mode === 'stage') toMap(); else hide(); });
  $('qHands').querySelectorAll('button').forEach(b => b.addEventListener('click', () => throwHand(b.dataset.h)));

  return {
    show, hide, pipState,
    pipOn: () => open && !pip.hidden,
    isOpen: () => open,
    total: tot,
    frame(dt, src) {
      if (!open) return;
      if (typing) { typeT += dt; const n = Math.min(full.length, Math.floor(typeT / 0.035)); if (n !== shownN) { shownN = n; $('qSay').textContent = full.slice(0, n); } if (n >= full.length) { typing = 0; $('qTalk').classList.add('ready'); } }
      if (mode === 'stage') draw(dt); drawPip(src, dt);
    },
    // テスト用
    _st: () => st, _throw: throwHand, _start: start, _talkNext: () => { if (talkQ) { typing = 0; nextLine(); } }, _map: () => mode,
  };
}
