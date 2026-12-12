// ジャン・マネー クエスト（2Dドットのじゃんけんバトル） v0.28.1
// game.js から api を受け取って動く。全120ステージ＝12章×10。いま遊べるのは第1章「いえ」から第6章「日本制覇・東」まで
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
  if (typeof HSPR11 !== 'undefined' && HSPR11[name]) { const c = document.createElement('canvas'); c.width = c.height = 176; HSPR11[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR10 !== 'undefined' && HSPR10[name]) { const c = document.createElement('canvas'); c.width = c.height = 160; HSPR10[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR9 !== 'undefined' && HSPR9[name]) { const c = document.createElement('canvas'); c.width = c.height = 144; HSPR9[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR8 !== 'undefined' && HSPR8[name]) { const c = document.createElement('canvas'); c.width = c.height = 128; HSPR8[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR7 !== 'undefined' && HSPR7[name]) { const c = document.createElement('canvas'); c.width = c.height = 112; HSPR7[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR6 !== 'undefined' && HSPR6[name]) { const c = document.createElement('canvas'); c.width = c.height = 96; HSPR6[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR5 !== 'undefined' && HSPR5[name]) { const c = document.createElement('canvas'); c.width = c.height = 80; HSPR5[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR4 !== 'undefined' && HSPR4[name]) { const c = document.createElement('canvas'); c.width = c.height = 64; HSPR4[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (typeof HSPR3 !== 'undefined' && HSPR3[name]) { const c = document.createElement('canvas'); c.width = c.height = 48; HSPR3[name](ink(c.getContext('2d'))); shade3(c); return (sprite[name] = c); }
  if (HSPR[name]) { const c = document.createElement('canvas'); c.width = c.height = 32; HSPR[name](ink(c.getContext('2d'))); crisp(c); return (sprite[name] = c); }
  const rows = SPR[name], c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d');
  rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch && ch !== '.' && PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); } } });
  return (sprite[name] = c);
}
function spriteURL(name, scale = 4) { const src = sprite(name), n = src.width * Math.max(1, Math.round(16 * scale / src.width)), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, n, n); return c.toDataURL(); }
// ピカッと白くなる時のかげ（キャラの形だけ白く）
function silhouette(name) {
  const k = name + '#w'; if (sprite[k]) return sprite[k];
  const src = sprite(name), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); return (sprite[k] = c);
}

// ================= 高精細（第3章から：32ドット・陰影つき） =================
// 章ごとに少しずつリアルに。形は手で描き、光と影はグラデーションで付ける。
const hexRGB = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).slice(0, 3).map(Number);
const tone = (c, f) => { const [r, gg, b] = hexRGB(c), m = v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); return `rgb(${m(r)},${m(gg)},${m(b)})`; };
function ink(g) { // 塗りの道具（左上から光が当たる）
  const lin = (c, x, y, w, h, lit = 0.38, dk = -0.42) => { const gr = g.createLinearGradient(x, y, x + w * 0.5, y + h); gr.addColorStop(0, tone(c, lit)); gr.addColorStop(0.45, c); gr.addColorStop(1, tone(c, dk)); return gr; };
  const rad = (c, cx, cy, rx, ry) => { const R = Math.max(rx, ry), gr = g.createRadialGradient(cx - rx * 0.38, cy - ry * 0.42, R * 0.08, cx, cy, R * 1.08); gr.addColorStop(0, tone(c, 0.45)); gr.addColorStop(0.5, c); gr.addColorStop(1, tone(c, -0.5)); return gr; };
  const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  return {
    g,
    rect(x, y, w, h, c, flat) { g.fillStyle = flat ? c : lin(c, x, y, w, h); g.fillRect(x, y, w, h); },
    box(x, y, w, h, r, c, flat) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = flat ? c : lin(c, x, y, w, h); g.fill(); },
    ell(cx, cy, rx, ry, c, flat) { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = flat ? c : rad(c, cx, cy, rx, ry); g.fill(); },
    poly(pts, c, flat) { path(pts); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); g.fillStyle = flat ? c : lin(c, x, y, Math.max(...xs) - x, Math.max(...ys) - y); g.fill(); },
    line(x1, y1, x2, y2, c, w = 1) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); },
    dot(x, y, c, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); },
    eye(x, y, c = '#1a1028') { g.fillStyle = c; g.fillRect(x, y, 2, 3); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); },
  };
}
// ふちを1ドットでくっきり（半透明をなくして、外側に濃い線）
function crisp(c) {
  try {
    const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { a[i] = d[i * 4 + 3] >= 100 ? 1 : 0; d[i * 4 + 3] = a[i] ? 255 : 0; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (a[i]) continue;
      if ((x > 0 && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y > 0 && a[i - w]) || (y < h - 1 && a[i + w])) { d[i * 4] = 26; d[i * 4 + 1] = 16; d[i * 4 + 2] = 40; d[i * 4 + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
  } catch (e) {}
}
const HSPR = {
  hero2(P) { // 勇者（赤いハチマキ・青い服・剣）
    P.rect(11, 24, 4, 5, '#1d3f8a'); P.rect(17, 24, 4, 5, '#1d3f8a');
    P.ell(13, 29.5, 3.2, 1.6, '#6a4228'); P.ell(19.5, 29.5, 3.2, 1.6, '#6a4228');
    P.box(9, 15, 14, 11, 4, '#2f6fe0'); P.rect(9, 22, 14, 2, '#7a4a22', 1); P.dot(15, 22, '#ffd23f', 2, 2);
    P.poly([[13, 15], [16, 19], [19, 15]], '#fff7e6');
    P.ell(8, 19.5, 2.6, 4.2, '#2a62cc'); P.ell(7.5, 24, 2.4, 2.4, '#f2c39a');
    P.rect(25.2, 4, 2.2, 16, '#dfe6f0'); P.poly([[25.2, 4], [26.3, 1.5], [27.4, 4]], '#ffffff', 1); P.dot(25.6, 5, '#ffffff', 0.8, 13);
    P.rect(22.5, 19.5, 7, 2, '#ffd23f'); P.rect(25.3, 21.5, 2, 4, '#7a4a22');
    P.ell(24, 18.5, 2.6, 4, '#2a62cc'); P.ell(25.5, 22, 2.5, 2.4, '#f2c39a');
    P.ell(16, 10.5, 7, 6.8, '#f2c39a');
    P.ell(16, 6.2, 7.6, 4.4, '#3a2416'); P.poly([[9, 6], [11, 1.5], [13.5, 4], [16, 0.8], [18.5, 4], [21, 1.5], [23, 6]], '#3a2416');
    P.rect(8.6, 6.6, 14.8, 2.6, '#e8343a'); P.poly([[9.5, 7.5], [4, 5], [5.5, 9.5], [3, 12], [9.5, 9]], '#c8202a');
    P.eye(12, 10); P.eye(18, 10); P.dot(10.5, 13, 'rgba(255,120,120,.55)', 2, 1); P.dot(19.5, 13, 'rgba(255,120,120,.55)', 2, 1); P.dot(15, 14, '#9c4a3a', 2, 1);
  },
  signal(P) { // 信号機
    P.ell(16, 29.6, 7, 1.6, '#3a4252'); P.rect(14, 16, 4, 14, '#8a93a5');
    P.line(14.5, 21, 8, 24.5, '#8a93a5', 2); P.line(17.5, 21, 24, 18, '#8a93a5', 2); P.ell(7.5, 25, 2.2, 2.2, '#fff7e6'); P.ell(24.5, 17.5, 2.2, 2.2, '#fff7e6');
    P.box(2.5, 4, 27, 13, 3, '#3a4252');
    [[8, '#21c49a'], [16, '#ffd23f'], [24, '#e8343a']].forEach(([x, c], i) => { P.poly([[x - 4, 6], [x + 4, 6], [x + 3.5, 3.5], [x - 3.5, 3.5]], '#2a3040', 1); P.ell(x, 10, 3.4, 3.4, '#1a1028', 1); P.ell(x, 10, 3, 3, i === 2 ? c : tone(c, -0.2)); P.dot(x - 1.5, 8.3, 'rgba(255,255,255,.5)', 1.2, 1.2); });
    P.ell(24, 10, 3, 3, '#e8343a'); P.dot(22.5, 8.5, '#ffffff', 1.5, 1.5);
    P.box(10, 17.5, 12, 6, 2, '#3a4252'); P.eye(12.5, 19); P.eye(17.5, 19); P.dot(11.5, 18, '#1a1028', 3, 0.8); P.dot(17.5, 18, '#1a1028', 3, 0.8); P.dot(14.5, 22.3, '#1a1028', 3, 0.8);
  },
  maneki(P) { // 招き猫
    P.ell(16, 23, 9.5, 7, '#fff7e6'); P.ell(23.5, 13.5, 2.6, 4.2, '#fff7e6'); P.ell(24.5, 8.5, 3.2, 3.4, '#fff7e6'); P.dot(23.5, 8.5, '#ff8fb1', 2, 2);
    P.poly([[7.5, 8], [9, 1], [13.5, 5]], '#fff7e6'); P.poly([[24.5, 8], [23, 1], [18.5, 5]], '#fff7e6'); P.poly([[9, 6], [9.7, 3], [12, 5.2]], '#ff8fb1', 1);
    P.ell(16, 11.5, 9, 7.8, '#fff7e6'); P.ell(21, 7.5, 3.5, 2.5, '#e8963c'); P.ell(11, 6.5, 2.6, 1.8, '#3a2416');
    P.dot(10.5, 11.5, '#1a1028', 3, 1); P.dot(10, 10.5, '#1a1028', 1, 1); P.dot(13, 10.5, '#1a1028', 1, 1); P.dot(18.5, 11.5, '#1a1028', 3, 1); P.dot(18, 10.5, '#1a1028', 1, 1); P.dot(21, 10.5, '#1a1028', 1, 1);
    P.dot(15, 13.5, '#ff8fb1', 2, 1); P.dot(14, 15, '#1a1028', 1, 1); P.dot(17, 15, '#1a1028', 1, 1); P.dot(15, 15.5, '#1a1028', 2, 1);
    P.line(6, 13, 9.5, 14, '#c8b8a8', 0.6); P.line(22.5, 14, 26, 13, '#c8b8a8', 0.6);
    P.rect(8, 18, 16, 2.2, '#e8343a'); P.ell(16, 21.2, 2.3, 2.3, '#ffd23f'); P.dot(15.5, 21.6, '#7a5a10', 1, 1.5);
    P.ell(11, 25, 4.2, 5.2, '#ffd23f'); P.dot(10.5, 22.5, '#c8961e', 1, 5); P.dot(9, 23, '#fff0a0', 1, 3);
    P.ell(8, 27, 2.6, 2, '#fff7e6');
  },
  vending(P) { // 自販機
    P.box(5, 1.5, 22, 28, 2, '#e8343a'); P.rect(7, 3.5, 18, 11, '#c8eaff');
    const cans = ['#2f6fe0', '#ffd23f', '#4cc36a', '#ff8fb1', '#ffffff', '#8a5cf0'];
    for (let r = 0; r < 2; r++) for (let q = 0; q < 5; q++) { P.box(8 + q * 3.4, 4.6 + r * 5, 2.4, 3.8, 0.8, cans[(q + r * 3) % 6]); P.dot(8.4 + q * 3.4, 8.8 + r * 5, '#e8343a', 1.6, 0.6); }
    P.dot(7, 3.5, 'rgba(255,255,255,.6)', 18, 1);
    P.eye(11, 16.5); P.eye(19, 16.5); P.dot(9.5, 15.3, '#1a1028', 4, 1); P.dot(18.5, 15.3, '#1a1028', 4, 1);
    P.box(22.5, 16, 3, 5, 0.6, '#4a5262'); P.dot(23.5, 17, '#1a1028', 1, 3);
    P.box(8, 22, 16, 5.5, 1, '#1a1028', 1); P.dot(9, 22.5, '#fff7e6', 2, 1.5); P.dot(12, 22.5, '#fff7e6', 2, 1.5); P.dot(19, 22.5, '#fff7e6', 2, 1.5); P.dot(22, 22.5, '#fff7e6', 1, 1.5);
    P.rect(6, 29, 3, 2, '#4a5262'); P.rect(23, 29, 3, 2, '#4a5262');
  },
  hato(P) { // ハト
    P.poly([[5, 19], [1, 24], [4, 25], [9, 22]], '#5a6272');
    P.ell(14.5, 20, 9, 7, '#9aa3b5'); P.ell(12.5, 19, 6.5, 4.6, '#7a8395'); P.dot(10, 19, '#3a4252', 4, 1); P.dot(11, 21, '#3a4252', 4, 1);
    P.line(13, 26, 12, 30, '#e8807a', 1.2); P.line(17, 26, 18, 30, '#e8807a', 1.2); P.line(10, 30.4, 14, 30.4, '#e8807a', 1); P.line(16, 30.4, 20, 30.4, '#e8807a', 1);
    P.ell(20, 13.5, 4.6, 5.2, '#4a8a7a'); P.dot(18, 12, '#9a6ab0', 3, 2);
    P.ell(21.5, 8.8, 4.4, 4.2, '#8a93a5'); P.poly([[25.3, 8.2], [29.5, 9.8], [25.3, 10.6]], '#e8b35a'); P.dot(25, 7.7, '#fff7e6', 1.5, 1);
    P.ell(22.5, 7.8, 1.4, 1.4, '#ff8a3a', 1); P.dot(22.5, 7.5, '#1a1028', 1, 1);
  },
  singer(P) { // ストリートミュージシャン
    P.rect(11, 23, 4, 6, '#2a3a5a'); P.rect(17, 23, 4, 6, '#2a3a5a'); P.ell(13, 29.5, 3, 1.5, '#4a3a2e'); P.ell(19.5, 29.5, 3, 1.5, '#4a3a2e');
    P.box(8.5, 13.5, 15, 12, 4, '#6a7a4a'); P.poly([[13, 13.5], [16, 17], [19, 13.5]], '#4f5c36', 1);
    P.ell(15, 7.8, 5.6, 6, '#f2c39a'); P.poly([[9, 7], [9.5, 14], [12, 12], [11.5, 7]], '#4a2e1e'); P.poly([[21, 7], [20.5, 14], [18.5, 12], [18.5, 7]], '#4a2e1e');
    P.ell(15, 3.8, 6.2, 3.6, '#4a5262'); P.rect(8.8, 4.5, 12.4, 2, '#3a4252');
    P.dot(12, 8.5, '#1a1028', 2, 1); P.dot(16.5, 8.5, '#1a1028', 2, 1); P.dot(14, 11.5, '#9c4a3a', 2, 1);
    P.line(20.5, 19.5, 29.5, 10, '#6a3a1a', 2.2); P.rect(28.5, 8.5, 2.5, 2.5, '#3a2416');
    P.ell(16.5, 21.5, 6.3, 4.6, '#c87a2e'); P.ell(13.5, 22.5, 3.4, 3, '#b86a22'); P.ell(17.5, 21, 1.6, 1.6, '#3a1e10', 1); P.dot(12, 22.5, '#1a1028', 3, 0.8);
    P.ell(9, 21.5, 2.2, 2.2, '#f2c39a'); P.ell(22, 18.5, 2.2, 2.2, '#f2c39a');
  },
  police(P) { // おまわりさん
    P.rect(11, 23, 4, 6, '#1d2f5a'); P.rect(17, 23, 4, 6, '#1d2f5a'); P.ell(13, 29.5, 3.2, 1.5, '#1a1028', 1); P.ell(19.5, 29.5, 3.2, 1.5, '#1a1028', 1);
    P.box(8, 15, 16, 10.5, 3.5, '#2a4a8a'); P.rect(8.5, 19, 15, 2, '#c8ff3a', 1); P.rect(15.3, 15, 1.4, 10, '#1d3570', 1); P.dot(18, 16.5, '#ffd23f', 2, 2);
    P.rect(8, 23.5, 16, 1.6, '#1a1028', 1);
    P.ell(7.5, 19.5, 2.4, 3.6, '#2a4a8a'); P.ell(7.5, 23.5, 2.2, 2.2, '#f2c39a');
    P.ell(25, 13.5, 2.4, 3.8, '#2a4a8a'); P.box(23, 6.5, 4.5, 5, 1.8, '#f2c39a');
    P.ell(16, 10.5, 6, 5.6, '#f2c39a');
    P.box(9, 2, 14, 5.2, 2.2, '#1d3f8a'); P.rect(8.2, 6.3, 15.6, 1.8, '#1a1028', 1); P.ell(16, 4.3, 1.5, 1.5, '#ffd23f');
    P.dot(11.5, 9.2, '#1a1028', 3, 1); P.dot(17.5, 9.2, '#1a1028', 3, 1); P.eye(12, 10.5); P.eye(18, 10.5); P.dot(14.5, 14, '#9c4a3a', 3, 1);
  },
  taisho(P) { // ラーメン屋の大将
    P.rect(10.5, 26, 4.5, 4, '#3a2a1e'); P.rect(17, 26, 4.5, 4, '#3a2a1e');
    P.box(6.5, 15.5, 19, 12, 4, '#fff7e6'); P.rect(10, 21, 12, 7, '#1a1028', 1); P.dot(11, 22, '#3a2a40', 10, 1);
    P.poly([[13, 15.5], [16, 19.5], [19, 15.5]], '#e0d8c8', 1);
    P.box(7, 18, 18, 4.5, 2.2, '#f0e8d8'); P.ell(10, 20.3, 2.4, 1.8, '#e8b48a'); P.ell(22, 20.3, 2.4, 1.8, '#e8b48a');
    P.ell(16, 10.5, 7, 6.5, '#e8b48a'); P.ell(16, 5.5, 6.8, 3, '#2a2a2a');
    P.rect(8.8, 5.5, 14.4, 3, '#fff7e6'); P.dot(9, 7, '#c8c0b0', 14, 0.8); P.poly([[22, 6], [26, 3.5], [25.5, 8]], '#fff7e6');
    P.dot(10.8, 9.2, '#1a1028', 4, 1.4); P.dot(17.4, 9.2, '#1a1028', 4, 1.4); P.dot(12, 11, '#1a1028', 2, 1.5); P.dot(18, 11, '#1a1028', 2, 1.5);
    P.poly([[12, 14], [16, 12.8], [20, 14], [16, 15]], '#2a2a2a'); P.ell(16, 12.6, 1.4, 1.1, '#d8946a');
  },
  maigo(P) { // 迷子の女の子
    P.line(22, 19, 27.5, 7, '#fff7e6', 0.6); P.ell(27, 5, 3.6, 4.2, '#e8343a'); P.dot(25.5, 2.8, '#ffffff', 1.5, 1.5); P.poly([[26.5, 9], [27.5, 9], [27, 10]], '#c8202a', 1);
    P.rect(12.5, 26, 2.5, 3.5, '#f2c39a'); P.rect(17, 26, 2.5, 3.5, '#f2c39a'); P.ell(13.5, 29.7, 2.4, 1.3, '#e8343a'); P.ell(18.5, 29.7, 2.4, 1.3, '#e8343a');
    P.poly([[12, 18], [20, 18], [24, 27], [8, 27]], '#ff8fb1'); P.rect(8, 25.5, 16, 1.5, '#fff7e6', 1);
    P.ell(10, 21, 1.8, 1.8, '#f2c39a'); P.ell(22, 19.5, 1.8, 1.8, '#f2c39a');
    P.ell(7.5, 13, 2.8, 4, '#5a3a22'); P.ell(24.5, 13, 2.8, 4, '#5a3a22');
    P.ell(16, 12.5, 7, 6.8, '#f2c39a'); P.ell(16, 8.5, 7.5, 4.6, '#5a3a22'); P.poly([[9, 9], [12, 6], [15, 9.5]], '#5a3a22', 1);
    P.poly([[19, 5], [23, 3], [23, 7.5]], '#ff5a9a'); P.poly([[19, 5], [16, 3], [16.5, 7]], '#ff5a9a'); P.ell(19, 5.2, 1.2, 1.2, '#c8306a', 1);
    P.eye(12, 12); P.eye(18, 12); P.dot(12, 15, '#7ac8ff', 1, 2); P.dot(19.8, 15.2, '#7ac8ff', 1, 1.5);
    P.dot(15, 16.3, '#9c4a3a', 2, 1);
  },
  norainu(P) { // 夕暮れの野良犬
    P.ell(6.5, 17, 3, 3.3, '#c8823e'); P.ell(6.5, 17, 1.4, 1.5, '#a8642a', 1);
    P.ell(14, 22.5, 8.5, 7, '#c8823e'); P.ell(11, 24, 3, 2, '#8a5a2e', 1);
    P.rect(9, 26, 3.5, 4, '#c8823e'); P.ell(10.8, 29.8, 2.6, 1.3, '#fff0d8'); P.rect(18, 25, 3.5, 5, '#c8823e'); P.ell(19.8, 29.8, 2.6, 1.3, '#fff0d8');
    P.ell(19.5, 21.5, 4, 5, '#fff0d8');
    P.poly([[15.5, 7], [16, 1.5], [19.5, 5]], '#b8722e'); P.poly([[22.5, 5], [26, 1.8], [25.5, 7.5]], '#b8722e'); P.poly([[16.5, 6], [16.7, 3], [18.5, 5]], '#e8a8a0', 1);
    P.ell(21, 10.5, 6.2, 5.8, '#c8823e'); P.ell(25.3, 12.8, 3.4, 2.6, '#fff0d8'); P.ell(27.6, 12, 1.3, 1.1, '#1a1028', 1);
    P.dot(19, 9, '#1a1028', 2, 2.5); P.dot(23, 9, '#1a1028', 2, 2.5); P.dot(19, 9, '#ffffff', 1, 1); P.dot(18, 7.3, '#5a3a1e', 3, 0.9); P.dot(22.5, 7.3, '#5a3a1e', 3, 0.9);
    P.rect(15.5, 15, 9, 2, '#9c1f2a', 1); P.dot(19.5, 16.5, '#c8961e', 1.5, 1.5);
  },
  owner(P) { // ショッピングモールのオーナー
    P.rect(10, 26, 5, 4, '#3a1a4a'); P.rect(17, 26, 5, 4, '#3a1a4a'); P.ell(12.5, 29.8, 3.6, 1.4, '#1a1028', 1); P.ell(19.5, 29.8, 3.6, 1.4, '#1a1028', 1);
    P.box(4.5, 14.5, 23, 13.5, 5, '#6a2e8a'); P.poly([[12.5, 14.5], [16, 21], [19.5, 14.5]], '#fff7e6', 1); P.poly([[15, 15.5], [17, 15.5], [17.6, 21.5], [16, 23], [14.4, 21.5]], '#ffd23f');
    P.poly([[11, 14.5], [15, 20], [10.5, 24]], '#5a2478', 1); P.poly([[21, 14.5], [17, 20], [21.5, 24]], '#5a2478', 1);
    P.ell(5.5, 21.5, 2.8, 5, '#6a2e8a'); P.ell(5.5, 26, 2.4, 2.2, '#f2c39a'); P.dot(4.5, 25, '#ffd23f', 1.5, 1.5);
    P.box(22.5, 18.5, 8.5, 5.5, 1, '#5ac36a'); P.dot(22.5, 19.6, '#3a9a4a', 8.5, 0.8); P.rect(25.5, 18.5, 2.2, 5.5, '#fff7e6', 1); P.ell(25, 23, 2.4, 2.2, '#f2c39a'); P.dot(24, 22, '#ffd23f', 1.5, 1.5);
    P.ell(16, 9.5, 7, 7, '#f2c39a'); P.ell(16, 3.6, 7, 2.6, '#1a1028'); P.dot(11, 2.6, '#5a5a6a', 6, 0.8);
    P.box(9.5, 8, 13, 3.4, 1, '#1a1028', 1); P.dot(10.5, 8.6, '#8a7ab0', 3, 1); P.dot(17.5, 8.6, '#8a7ab0', 3, 1);
    P.poly([[11, 13.5], [16, 12], [21, 13.5], [16, 14.5]], '#3a2a2a'); P.dot(14, 15, '#9c4a3a', 4, 1);
  },
};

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

// 高精細の背景（街）：動かない部分は一度だけ描いてとっておき、毎回は光や人や湯気だけ描く
const seeded = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
function glow(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function oval(g, x, y, rx, ry, col) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
function shape(g, pts, col) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = col; g.fill(); }
function city(g, W, base, top, seed, col, win, p, maxH) { // ビルの並び（窓あかり）
  const R = seeded(seed); let x = -4;
  while (x < W) {
    const w = 10 + (R() * 18 | 0), h = Math.round(top + R() * ((maxH || top + (base - top) * 0.85) - top)), y = base - h;
    g.fillStyle = col; g.fillRect(x, y, w, h + 1);
    if (R() < 0.3) g.fillRect(x + (w >> 2), y - 3, 2, 3);
    if (win) for (let wy = y + 3; wy < base - 2; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (R() < p) { g.fillStyle = win; g.fillRect(wx, wy, 1, 2); }
    x += w + (R() < 0.3 ? 2 : 0);
  }
}
function people(g, W, fy, t, n, seed, cols, s = 1) { // 行き交う人のかげ
  const R = seeded(seed);
  for (let i = 0; i < n; i++) {
    const dir = R() < 0.5 ? 1 : -1, sp = (6 + R() * 8) * s, y = fy - 2 + R() * 4 * s, h = (9 + R() * 3) * s, x = ((R() * (W + 40) + dir * t * sp) % (W + 40) + W + 40) % (W + 40) - 20;
    const c = cols[i % cols.length], step = Math.sin(t * sp * 0.9 + i) * 1.5 * s;
    g.fillStyle = c; g.fillRect(x - 1.5 * s, y - h, 3 * s, h * 0.55); oval(g, x, y - h - 1.4 * s, 1.5 * s, 1.6 * s, c);
    g.fillRect(x - 1.2 * s + step * 0.4, y - h * 0.45, 1.1 * s, h * 0.45); g.fillRect(x + 0.2 * s - step * 0.4, y - h * 0.45, 1.1 * s, h * 0.45);
  }
}
function floorTiles(g, W, H, fy, top, bot, line, vx) { // 奥へすぼまる床
  g.fillStyle = lg(g, 0, fy, 0, H, [top, bot]); g.fillRect(0, fy, W, H - fy);
  g.strokeStyle = line; g.lineWidth = 1;
  for (let k = 1; k < 12; k++) { const y = fy + (H - fy) * (k / 12) ** 1.6; g.beginPath(); g.moveTo(0, Math.round(y) + 0.5); g.lineTo(W, Math.round(y) + 0.5); g.stroke(); }
  for (let k = -10; k <= 10; k++) { g.beginPath(); g.moveTo(vx + k * W * 0.05, fy); g.lineTo(vx + k * W * 0.16, H); g.stroke(); }
}
const BG2 = {
  crossing: { // 交差点（昼）
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#3a86e0', '#8cc2f2', '#dcedf8']); g.fillRect(0, 0, W, fy);
      glow(g, W * 0.86, fy * 0.12, W * 0.4, 'rgba(255,250,225,.75)');
      city(g, W, fy - 3, fy * 0.3, 11, '#a8bcd2'); city(g, W, fy - 2, fy * 0.5, 7, '#61718a', '#d8ecff', 0.35);
      g.fillStyle = lg(g, 0, fy - 16, 0, fy, ['rgba(225,238,250,0)', 'rgba(225,238,250,.55)']); g.fillRect(0, fy - 16, W, 16);
      g.fillStyle = '#ccc4b6'; g.fillRect(0, fy - 2, W, 5); g.fillStyle = '#8a8478'; g.fillRect(0, fy + 3, W, 1);
      g.fillStyle = lg(g, 0, fy + 4, 0, H, ['#666a74', '#33353d']); g.fillRect(0, fy + 4, W, H - fy - 4);
      for (let k = -7; k <= 7; k++) shape(g, [[W / 2 + k * W * 0.065, fy + 7], [W / 2 + k * W * 0.065 + W * 0.038, fy + 7], [W / 2 + k * W * 0.13 + W * 0.075, H], [W / 2 + k * W * 0.13, H]], 'rgba(240,240,236,.85)');
      g.fillStyle = '#4a4a52'; g.fillRect(Math.round(W * 0.06), fy * 0.12, 3, fy * 0.9); g.strokeStyle = 'rgba(40,40,50,.6)'; g.beginPath(); g.moveTo(0, fy * 0.2); g.quadraticCurveTo(W * 0.5, fy * 0.32, W, fy * 0.18); g.lineTo(W, fy * 0.18); g.stroke();
    },
    dy(g, W, H, fy, t) { for (let i = 0; i < 4; i++) { const x = ((i * 83 + t * (3 + i)) % (W + 70)) - 35, y = 8 + i * fy * 0.12; oval(g, x, y, 14 + i * 3, 4, 'rgba(255,255,255,.75)'); oval(g, x + 6, y - 3, 9, 4, 'rgba(255,255,255,.8)'); } },
  },
  arcade: { // さびれた商店街
    st(g, W, H, fy) {
      g.fillStyle = '#2e2426'; g.fillRect(0, 0, W, fy);
      g.fillStyle = lg(g, 0, 0, 0, fy * 0.3, ['#c8dce4', '#7a909a']); g.fillRect(W * 0.2, 0, W * 0.6, fy * 0.24);
      g.fillStyle = '#3a3034'; for (let x = W * 0.2; x <= W * 0.8; x += W * 0.06) g.fillRect(Math.round(x), 0, 1, fy * 0.24);
      shape(g, [[0, 0], [W * 0.2, 0], [W * 0.2, fy * 0.24], [0, fy * 0.36]], '#3a2e30'); shape(g, [[W, 0], [W * 0.8, 0], [W * 0.8, fy * 0.24], [W, fy * 0.36]], '#3a2e30');
      const n = 6, uw = W / n, R = seeded(5);
      for (let i = 0; i < n; i++) {
        const x = Math.round(i * uw), y = Math.round(fy * 0.4), h = fy - y, open = i === 1 || i === 4;
        g.fillStyle = ['#c84a3a', '#3a7ac8', '#e8b83a', '#4aa86a', '#a85ac8', '#e87a3a'][i]; g.fillRect(x + 1, y - 7, uw - 2, 6); g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + k * (uw - 8) / 4, y - 5, 3, 2);
        if (open) {
          g.fillStyle = lg(g, 0, y, 0, fy, ['#ffe2a0', '#e8a050']); g.fillRect(x + 1, y, uw - 2, h);
          g.fillStyle = 'rgba(90,50,20,.55)'; for (let k = 0; k < 3; k++) g.fillRect(x + 3, y + 4 + k * h / 3.5, uw - 6, 1); for (let k = 0; k < 8; k++) { g.fillStyle = ['#e84a3a', '#4aa86a', '#ffd23f', '#fff7e6'][k % 4]; g.fillRect(x + 4 + (k % 4) * (uw - 8) / 4, y + 1 + (k >> 2) * h / 3.5, 2, 3); }
          for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff7e6' : '#d83a3a'; shape(g, [[x + k * uw / 6, y], [x + (k + 1) * uw / 6, y], [x + (k + 1) * uw / 6 + 1, y + 4], [x + k * uw / 6 + 1, y + 4]], g.fillStyle); }
        } else {
          g.fillStyle = lg(g, 0, y, 0, fy, ['#a4aab2', '#6a7078']); g.fillRect(x + 1, y, uw - 2, h);
          g.fillStyle = 'rgba(40,44,52,.35)'; for (let yy = y + 2; yy < fy; yy += 2) g.fillRect(x + 1, yy, uw - 2, 1);
          if (R() < 0.6) { g.fillStyle = 'rgba(255,255,240,.85)'; g.fillRect(x + uw * 0.35, y + h * 0.35, uw * 0.3, h * 0.22); }
        }
        g.fillStyle = '#1e1618'; g.fillRect(x, y - 8, 1, h + 8);
      }
      floorTiles(g, W, H, fy, '#8a7a6c', '#4a3e36', 'rgba(30,20,20,.25)', W / 2);
      glow(g, W * 0.29, fy, W * 0.25, 'rgba(255,190,110,.25)'); glow(g, W * 0.79, fy, W * 0.25, 'rgba(255,190,110,.25)');
    },
    dy(g, W, H, fy, t) { for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.2), sw = Math.sin(t * 1.2 + i) * 1.2, y = fy * 0.3; g.fillStyle = '#2a1e1e'; g.fillRect(x, fy * 0.24, 1, y - fy * 0.24 - 3); glow(g, x + sw, y, 10, 'rgba(255,120,80,.35)'); oval(g, x + sw, y, 3, 4, '#e8402e'); g.fillStyle = '#1a1010'; g.fillRect(x + sw - 2, y - 4.5, 4, 1); g.fillRect(x + sw - 2, y + 3.5, 4, 1); } },
  },
  alley: { // 夜の路地と自販機
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#070a1c', '#1a2048', '#2e2a5a']); g.fillRect(0, 0, W, fy);
      const R = seeded(3); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; g.fillRect(R() * W | 0, R() * fy * 0.6 | 0, 1, 1); }
      oval(g, W * 0.8, fy * 0.16, 6, 6, '#f8f0d0'); glow(g, W * 0.8, fy * 0.16, 22, 'rgba(240,230,200,.25)');
      city(g, W, fy - 4, fy * 0.35, 21, '#121834', '#ffd890', 0.12);
      g.fillStyle = '#3a3a48'; g.fillRect(0, fy * 0.55, W, fy * 0.45); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = fy * 0.55; y < fy; y += 5) g.fillRect(0, Math.round(y), W, 1); for (let y = fy * 0.55, r = 0; y < fy; y += 5, r++) for (let x = (r % 2) * 6; x < W; x += 12) g.fillRect(x, Math.round(y), 1, 5);
      g.fillStyle = lg(g, 0, fy, 0, H, ['#2c2c38', '#15151c']); g.fillRect(0, fy, W, H - fy);
      for (let k = 0; k < 3; k++) { const x = Math.round(W * (0.06 + k * 0.09)), y = Math.round(fy - 26); g.fillStyle = ['#c83a3a', '#3a6ac8', '#e8e0d0'][k]; g.fillRect(x, y, 15, 26); g.fillStyle = '#eaf6ff'; g.fillRect(x + 2, y + 2, 11, 10); for (let q = 0; q < 8; q++) { g.fillStyle = ['#2f6fe0', '#ffd23f', '#4cc36a', '#ff8fb1'][q % 4]; g.fillRect(x + 3 + (q % 4) * 2.5, y + 3 + (q >> 2) * 4.5, 1.5, 3); } g.fillStyle = '#1a1028'; g.fillRect(x + 3, y + 19, 9, 4); }
      g.globalCompositeOperation = 'lighter'; glow(g, W * 0.2, fy - 14, W * 0.22, 'rgba(120,170,255,.35)'); glow(g, W * 0.2, fy + 6, W * 0.24, 'rgba(120,170,255,.22)'); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#26222c'; g.fillRect(Math.round(W * 0.88), 0, 4, fy + 2); g.strokeStyle = 'rgba(20,20,30,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, fy * 0.12); g.lineTo(W * 0.88, fy * 0.1); g.moveTo(0, fy * 0.2); g.lineTo(W * 0.88, fy * 0.14); g.stroke();
      g.fillStyle = '#26222c'; g.fillRect(Math.round(W * 0.82), Math.round(fy * 0.22), W * 0.06, 2);
    },
    dy(g, W, H, fy, t) {
      const lx = W * 0.83, ly = fy * 0.22 + 3, f = 0.85 + Math.sin(t * 13) * 0.05 + (Math.sin(t * 2.3) > 0.97 ? -0.3 : 0);
      shape(g, [[lx - 2, ly], [lx + 3, ly], [lx + W * 0.12, H * 0.82], [lx - W * 0.14, H * 0.82]], `rgba(255,236,170,${(0.12 * f).toFixed(3)})`);
      g.globalCompositeOperation = 'lighter'; glow(g, lx, H * 0.78, W * 0.16, `rgba(255,230,160,${(0.25 * f).toFixed(3)})`); glow(g, lx, ly, 8, `rgba(255,240,190,${(0.9 * f).toFixed(3)})`); g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(255,250,220,.9)'; for (let i = 0; i < 3; i++) { const a = t * (3 + i) + i * 2; g.fillRect(Math.round(lx + Math.cos(a) * (5 + i * 2)), Math.round(ly + 4 + Math.sin(a * 1.3) * 4), 1, 1); }
    },
  },
  park: { // 公園
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#4aa4ec', '#9ed2f6', '#e4f4fc']); g.fillRect(0, 0, W, fy);
      const R = seeded(9); for (let i = 0; i < 26; i++) { const x = R() * W, r = 6 + R() * 8, y = fy - 4 - R() * 10; oval(g, x, y, r, r * 0.9, i % 2 ? '#3f8a50' : '#4a9a5a'); oval(g, x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.4, 'rgba(160,220,140,.35)'); }
      g.fillStyle = lg(g, 0, fy - 4, 0, H, ['#7cd07a', '#4aa85a', '#2e7a3e']); g.fillRect(0, fy - 4, W, H - fy + 4);
      shape(g, [[W * 0.44, fy - 2], [W * 0.56, fy - 2], [W * 0.78, H], [W * 0.22, H]], '#d8c294'); shape(g, [[W * 0.47, fy - 2], [W * 0.53, fy - 2], [W * 0.6, H], [W * 0.4, H]], 'rgba(255,240,210,.25)');
      oval(g, W * 0.5, fy - 1, W * 0.12, 4, '#9aa3b5'); oval(g, W * 0.5, fy - 2, W * 0.1, 2.5, '#7ac8ff');
      g.fillStyle = '#5a3a22'; g.fillRect(Math.round(W * 0.08), fy * 0.35, 5, fy * 0.65); oval(g, W * 0.09, fy * 0.3, W * 0.13, fy * 0.24, '#2e7a3e'); oval(g, W * 0.06, fy * 0.24, W * 0.08, fy * 0.13, '#4aa85a'); oval(g, W * 0.04, fy * 0.2, W * 0.04, fy * 0.07, 'rgba(180,240,150,.4)');
      const bx = Math.round(W * 0.8), by = fy - 2; g.fillStyle = '#5a3a22'; g.fillRect(bx, by - 9, 26, 2); g.fillRect(bx, by - 6, 26, 2); g.fillStyle = '#8a5a32'; g.fillRect(bx, by - 4, 26, 2); g.fillStyle = '#3a3a44'; g.fillRect(bx + 2, by - 4, 2, 5); g.fillRect(bx + 22, by - 4, 2, 5);
    },
    dy(g, W, H, fy, t) {
      for (let i = 0; i < 14; i++) { const p = (t * 0.9 + i / 14) % 1, a = (i / 14 - 0.5) * 1.6; g.fillStyle = `rgba(220,245,255,${(0.9 - p * 0.6).toFixed(2)})`; g.fillRect(Math.round(W * 0.5 + a * p * 10), Math.round(fy - 3 - Math.sin(p * Math.PI) * 14), 1, 2); }
      for (let i = 0; i < 4; i++) { const p = (t * 0.06 + i * 0.27) % 1; g.fillStyle = '#5aae4a'; g.fillRect(Math.round(W * (0.05 + i * 0.08) + Math.sin(t * 2 + i) * 4), Math.round(p * H), 2, 1); }
    },
  },
  station: { // 夕方の駅前
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#2a2458', '#8a4a7a', '#f08a6a', '#ffc890']); g.fillRect(0, 0, W, fy);
      city(g, W, fy - 2, fy * 0.4, 15, '#5a3a5e', '#ffd890', 0.2);
      const sx = W * 0.25, sw = W * 0.5, sy = fy * 0.3;
      g.fillStyle = lg(g, 0, sy, 0, fy, ['#5a5068', '#3a3448']); g.fillRect(sx, sy, sw, fy - sy); shape(g, [[sx - 4, sy], [sx + sw + 4, sy], [sx + sw - 6, sy - 8], [sx + 6, sy - 8]], '#2e2838');
      for (let k = 0; k < 5; k++) { const x = sx + 4 + k * (sw - 8) / 5; g.fillStyle = lg(g, 0, sy + 10, 0, fy, ['#ffe6a8', '#f0a858']); g.fillRect(Math.round(x), Math.round(sy + 12), Math.round((sw - 8) / 5 - 3), Math.round(fy - sy - 14)); g.fillStyle = 'rgba(80,50,40,.4)'; g.fillRect(Math.round(x), Math.round(sy + 20), Math.round((sw - 8) / 5 - 3), 1); }
      oval(g, W / 2, sy + 4, 6, 6, '#2e2838'); oval(g, W / 2, sy + 4, 5, 5, '#fff7e6'); g.fillStyle = '#1a1028'; g.fillRect(W / 2 - 0.5, sy + 0.5, 1, 4); g.fillRect(W / 2, sy + 3.5, 3, 1);
      floorTiles(g, W, H, fy, '#8a7a86', '#3e3644', 'rgba(20,10,30,.25)', W / 2);
      g.globalCompositeOperation = 'lighter'; glow(g, W / 2, fy + 4, W * 0.35, 'rgba(255,190,120,.28)'); g.globalCompositeOperation = 'source-over';
      for (const x of [W * 0.1, W * 0.9]) { g.fillStyle = '#2a2430'; g.fillRect(Math.round(x), fy * 0.25, 2, fy * 0.75); g.fillRect(Math.round(x) - 3, fy * 0.25, 8, 2); }
    },
    dy(g, W, H, fy, t) { g.globalCompositeOperation = 'lighter'; for (const x of [W * 0.1, W * 0.9]) glow(g, x + 1, fy * 0.27, 12 + Math.sin(t * 3) * 0.5, 'rgba(255,220,150,.6)'); g.globalCompositeOperation = 'source-over'; people(g, W, fy - 1, t, 7, 4, ['#3a2e40', '#4a3a4e', '#2e2636']); },
  },
  koban: { // 交番
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#7ab8ec', '#c4e0f4', '#f4e6c8']); g.fillRect(0, 0, W, fy);
      const R = seeded(31); let x = -6; while (x < W) { const w = 22 + R() * 14, h = fy * (0.3 + R() * 0.2); g.fillStyle = ['#d8ccb8', '#c8b8a4', '#e0d8c8'][x % 3 | 0 ? 1 : 0]; g.fillRect(x, fy - h, w, h); shape(g, [[x - 2, fy - h], [x + w + 2, fy - h], [x + w / 2, fy - h - 8]], '#5a4a5e'); g.fillStyle = '#8ab0c8'; g.fillRect(x + 5, fy - h + 5, 5, 5); g.fillRect(x + w - 10, fy - h + 5, 5, 5); x += w + 3; }
      const kx = Math.round(W * 0.56), kw = Math.round(W * 0.3), ky = Math.round(fy * 0.32);
      g.fillStyle = lg(g, kx, 0, kx + kw, 0, ['#f4eee2', '#cfc6b6']); g.fillRect(kx, ky, kw, fy - ky); g.fillStyle = '#3a3448'; g.fillRect(kx - 3, ky - 4, kw + 6, 5);
      g.fillStyle = '#1d3f8a'; g.fillRect(kx + kw * 0.2, ky + 3, kw * 0.6, 5); g.fillStyle = '#fff7e6'; for (let k = 0; k < 4; k++) g.fillRect(kx + kw * 0.25 + k * kw * 0.13, ky + 4.5, 3, 2);
      g.fillStyle = lg(g, 0, ky + 12, 0, fy, ['#3a3a48', '#1e1e28']); g.fillRect(kx + kw * 0.3, ky + 12, kw * 0.4, fy - ky - 12); g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(kx + kw * 0.33, ky + 14, kw * 0.12, fy - ky - 16);
      g.strokeStyle = '#3a3a48'; g.lineWidth = 1; const bx = W * 0.9; for (const cx of [bx - 6, bx + 6]) { g.beginPath(); g.ellipse(cx, fy - 4, 4, 4, 0, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(bx - 6, fy - 4); g.lineTo(bx - 1, fy - 10); g.lineTo(bx + 6, fy - 4); g.moveTo(bx - 1, fy - 10); g.lineTo(bx + 3, fy - 11); g.stroke();
      floorTiles(g, W, H, fy, '#c8bca8', '#7a7064', 'rgba(60,50,40,.22)', W * 0.6);
    },
    dy(g, W, H, fy, t) { const x = W * 0.56 + W * 0.15, y = fy * 0.32 - 7, a = 0.55 + Math.sin(t * 2.2) * 0.25; g.globalCompositeOperation = 'lighter'; glow(g, x, y, 14, `rgba(255,60,50,${a.toFixed(2)})`); g.globalCompositeOperation = 'source-over'; oval(g, x, y, 3, 3, '#ff3a30'); g.fillStyle = '#ffd0c8'; g.fillRect(Math.round(x - 1.5), Math.round(y - 1.5), 1, 1); },
  },
  ramen: { // ラーメン屋の店内
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#4a2a18', '#7a4a2a', '#5a3420']); g.fillRect(0, 0, W, fy); g.fillStyle = 'rgba(30,15,8,.35)'; for (let x = 0; x < W; x += 7) g.fillRect(x, 0, 1, fy);
      for (let k = 0; k < 9; k++) { const x = Math.round(W * 0.05 + k * W * 0.1), y = Math.round(fy * 0.08); g.fillStyle = '#f4e8cc'; g.fillRect(x, y, Math.round(W * 0.07), Math.round(fy * 0.3)); g.fillStyle = '#3a2418'; for (let q = 0; q < 3; q++) g.fillRect(x + 2 + q * 3, y + 3, 1, fy * 0.3 - 6 - (q * 3) % 5); if (k % 3 === 1) { g.fillStyle = '#c8302a'; g.fillRect(x + Math.round(W * 0.07) - 3, y + 2, 2, 2); } }
      const ky = Math.round(fy * 0.48); g.fillStyle = lg(g, 0, ky, 0, fy, ['#c4ccd8', '#7a8494']); g.fillRect(0, ky, W, fy - ky); g.fillStyle = 'rgba(40,40,60,.3)'; for (let x = 0; x < W; x += 16) g.fillRect(x, ky, 1, fy - ky);
      for (const px of [0.2, 0.42, 0.64]) { const x = W * px, y = fy - 6; g.fillStyle = lg(g, x - 10, 0, x + 10, 0, ['#e8eef4', '#8a94a4']); g.fillRect(x - 10, y - 8, 20, 9); oval(g, x, y - 8, 10, 2.5, '#c8a868'); }
      g.fillStyle = lg(g, 0, fy - 2, 0, fy + 6, ['#e8b878', '#a8703a']); g.fillRect(0, fy - 2, W, 7); g.fillStyle = lg(g, 0, fy + 5, 0, H, ['#5a3018', '#2e180c']); g.fillRect(0, fy + 5, W, H - fy - 5);
      g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(0, fy + 5, W, 2);
      g.fillStyle = '#1e2a4a'; for (let k = 0; k < 4; k++) g.fillRect(Math.round(W * 0.82 + k * W * 0.045), 0, Math.round(W * 0.042), Math.round(fy * 0.42)); g.fillStyle = '#fff7e6'; g.fillRect(Math.round(W * 0.85), Math.round(fy * 0.18), 3, 3); g.fillRect(Math.round(W * 0.93), Math.round(fy * 0.18), 3, 3);
    },
    dy(g, W, H, fy, t) {
      for (const px of [0.2, 0.42, 0.64]) for (let i = 0; i < 5; i++) { const p = (t * 0.35 + i / 5 + px) % 1, x = W * px + Math.sin(t * 1.5 + i * 2) * 3 * p, y = fy - 14 - p * fy * 0.45; oval(g, x, y, 2 + p * 6, 1.5 + p * 4, `rgba(255,255,255,${(0.32 * (1 - p)).toFixed(3)})`); }
      g.globalCompositeOperation = 'lighter'; for (const px of [0.3, 0.7]) { g.fillStyle = '#2a1a10'; g.fillRect(W * px, 0, 1, fy * 0.1); glow(g, W * px, fy * 0.12, W * 0.2, 'rgba(255,190,110,.22)'); } g.globalCompositeOperation = 'source-over';
      for (const px of [0.3, 0.7]) { shape(g, [[W * px - 5, fy * 0.13], [W * px + 5, fy * 0.13], [W * px + 3, fy * 0.08], [W * px - 3, fy * 0.08]], '#c83a2a'); oval(g, W * px, fy * 0.135, 3, 1, '#fff0c0'); }
    },
  },
  plaza: { // 人でいっぱいの広場
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#5aa8ec', '#a8d4f4', '#eaf4fc']); g.fillRect(0, 0, W, fy);
      const R = seeded(44); let x = -5;
      while (x < W) { const w = 18 + R() * 20, h = fy * (0.55 + R() * 0.4), y = fy - h; g.fillStyle = lg(g, x, y, x + w, fy, ['#8ab4d8', '#4a6a92', '#2e4466']); g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; for (let wy = y + 3; wy < fy; wy += 5) g.fillRect(x + 1, wy, w - 2, 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 2, 2, h * 0.6); x += w + 2; }
      g.fillStyle = '#1a1028'; g.fillRect(Math.round(W * 0.58), Math.round(fy * 0.2), Math.round(W * 0.26), Math.round(fy * 0.28));
      floorTiles(g, W, H, fy, '#d8ccc0', '#8a7e76', 'rgba(70,60,60,.2)', W / 2);
      for (let k = 0; k < 7; k++) oval(g, W * (0.04 + k * 0.025), fy + 2, 4, 3, ['#ff5a7a', '#ffd23f', '#ff8fb1', '#ffffff'][k % 4]);
    },
    dy(g, W, H, fy, t) {
      const x = Math.round(W * 0.58) + 1, y = Math.round(fy * 0.2) + 1, w = Math.round(W * 0.26) - 2, h = Math.round(fy * 0.28) - 2, k = (t * 0.4 | 0) % 3;
      g.fillStyle = lg(g, x, y, x + w, y + h, [['#ff5a7a', '#ffd23f'], ['#3ad0ff', '#8a5cf0'], ['#4cc36a', '#fff7a0']][k]); g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + w * 0.1, y + h * 0.4, w * (0.3 + (t % 1) * 0.5), 2);
      people(g, W, fy - 1, t, 14, 8, ['#5a4a6a', '#7a5a4a', '#4a5a7a', '#6a4a5a', '#3a4a5a']); people(g, W, fy + 3, t * 0.8, 6, 17, ['#3e3444', '#4a3a36'], 1.25);
    },
  },
  river: { // 夕暮れの河原
    st(g, W, H, fy) {
      const ry = Math.round(fy * 0.86);
      g.fillStyle = lg(g, 0, 0, 0, ry, ['#2a1e4a', '#7a3a6a', '#e8704a', '#ffc47a']); g.fillRect(0, 0, W, ry);
      g.globalCompositeOperation = 'lighter'; glow(g, W * 0.64, ry - H * 0.2, H * 0.5, 'rgba(255,170,90,.45)'); g.globalCompositeOperation = 'source-over'; oval(g, W * 0.64, ry - H * 0.2, H * 0.07, H * 0.07, '#fff0c0');
      city(g, W, ry, ry * 0.06, 61, '#4a2a4e', '#ffc880', 0.1, ry * 0.24);
      const by = Math.round(ry * 0.62); g.fillStyle = '#2a1a30'; g.fillRect(0, by, W, 3); for (let x = -10; x < W; x += 34) { g.fillRect(x + 14, by, 4, ry - by); g.beginPath(); g.moveTo(x - 3, by + 3); g.quadraticCurveTo(x + 16, by + 14, x + 35, by + 3); g.lineTo(x + 35, by + 4); g.quadraticCurveTo(x + 16, by + 16, x - 3, by + 4); g.fill(); }
      g.fillStyle = lg(g, 0, ry, 0, fy + 6, ['#ffb070', '#a04a5a', '#4a2a4a']); g.fillRect(0, ry, W, fy + 6 - ry);
      g.fillStyle = lg(g, 0, fy + 4, 0, H, ['#4a5a2e', '#2a3418', '#141a0c']); g.fillRect(0, fy + 4, W, H - fy - 4);
    },
    dy(g, W, H, fy, t) {
      const ry = Math.round(fy * 0.86); for (let i = 0; i < 16; i++) { const y = ry + 2 + (i % 6) * ((fy + 3 - ry) / 6), w = 3 + (i * 7) % 9, x = W * 0.64 - w / 2 + Math.sin(t * 2 + i * 1.7) * (4 + (i % 6) * 3); g.fillStyle = `rgba(255,236,190,${(0.35 + 0.35 * Math.sin(t * 4 + i)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), w, 1); }
      g.fillStyle = '#0e1208'; for (let i = 0; i < 26; i++) { const x = (i * 37) % W, h = 6 + (i * 13) % 10, sw = Math.sin(t * 1.4 + i * 0.7) * 2; shape(g, [[x, H], [x + 2, H], [x + 1 + sw, H - h - 8]], '#0e1208'); }
      const bx = (t * 9) % (W + 40) - 20; g.fillStyle = '#1a1020'; g.fillRect(Math.round(bx), Math.round(fy * 0.25 + Math.sin(t * 5) * 1), 3, 1); g.fillRect(Math.round(bx) + 1, Math.round(fy * 0.25 - 1 + Math.sin(t * 5)), 1, 1);
    },
  },
  mall: { // ショッピングモール
    st(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#f8f4ec', '#e8dcc8', '#cfc0a8']); g.fillRect(0, 0, W, fy);
      g.fillStyle = lg(g, 0, 0, 0, fy * 0.16, ['#9ed0f4', '#d8ecf8']); g.fillRect(0, 0, W, fy * 0.16); g.fillStyle = 'rgba(255,255,255,.8)'; for (let x = 0; x < W; x += 12) g.fillRect(x, 0, 1, fy * 0.16); g.fillRect(0, Math.round(fy * 0.08), W, 1);
      for (let f = 0; f < 3; f++) { const y = Math.round(fy * (0.2 + f * 0.26)), h = Math.round(fy * 0.2);
        for (let k = 0; k < 8; k++) { const x = Math.round(k * W / 8); g.fillStyle = lg(g, 0, y, 0, y + h, [['#ffe8b0', '#ffd0d8', '#d0ecff', '#e0ffd8'][(k + f) % 4], '#f0c890']); g.fillRect(x + 2, y + 2, Math.round(W / 8) - 4, h - 4); g.fillStyle = ['#c8302a', '#2f6fe0', '#c8961e', '#8a5cf0'][(k + f * 3) % 4]; g.fillRect(x + 4, y + 2, Math.round(W / 8) - 8, 2); }
        g.fillStyle = 'rgba(180,220,240,.35)'; g.fillRect(0, y + h - 5, W, 4); g.fillStyle = '#c8b898'; g.fillRect(0, y + h - 1, W, 2); }
      for (const px of [0.12, 0.88]) { const x = Math.round(W * px); g.fillStyle = lg(g, x - 3, 0, x + 3, 0, ['#ffe9a0', '#c8961e', '#8a6410']); g.fillRect(x - 3, 0, 7, fy); }
      g.fillStyle = 'rgba(80,80,90,.55)'; shape(g, [[W * 0.36, fy], [W * 0.42, fy], [W * 0.62, fy * 0.46], [W * 0.56, fy * 0.46]], g.fillStyle);
      for (const px of [0.25, 0.75]) { g.fillStyle = '#c8302a'; shape(g, [[W * px - 6, fy * 0.16], [W * px + 6, fy * 0.16], [W * px + 6, fy * 0.42], [W * px, fy * 0.38], [W * px - 6, fy * 0.42]], '#c8302a'); g.fillStyle = '#ffd23f'; g.fillRect(Math.round(W * px - 3), Math.round(fy * 0.24), 6, 6); }
      g.fillStyle = lg(g, 0, fy, 0, H, ['#f4ece0', '#c8b8a0', '#a8987e']); g.fillRect(0, fy, W, H - fy);
      for (let k = 0; k < 8; k++) { const x = (k + 0.5) * W / 8; g.fillStyle = lg(g, 0, fy, 0, fy + (H - fy) * 0.6, ['rgba(255,240,200,.45)', 'rgba(255,240,200,0)']); g.fillRect(Math.round(x - 3), fy, 6, (H - fy) * 0.6); }
      g.fillStyle = 'rgba(120,100,70,.2)'; for (let k = 1; k < 8; k++) g.fillRect(0, Math.round(fy + (H - fy) * (k / 8) ** 1.5), W, 1);
    },
    dy(g, W, H, fy, t) {
      g.fillStyle = 'rgba(40,40,50,.6)'; for (let k = 0; k < 8; k++) { const p = (k / 8 + t * 0.15) % 1; g.fillRect(Math.round(W * (0.39 + p * 0.2)), Math.round(fy - p * fy * 0.54), 3, 1); }
      for (let i = 0; i < 6; i++) { const a = Math.sin(t * 3 + i * 2.1); if (a < 0.6) continue; const x = W * ((i * 0.37) % 1), y = fy * ((i * 0.53) % 0.9); g.fillStyle = `rgba(255,255,255,${((a - 0.6) * 2.5).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y) - 2, 1, 5); g.fillRect(Math.round(x) - 2, Math.round(y), 5, 1); }
      people(g, W, fy - 1, t, 9, 23, ['#8a7a8e', '#9a8a7a', '#7a8a9a'], 0.8);
    },
  },
};
const bgCache = {};
function drawBg2(g, key, W, H, t) {
  const B = BG2[key] || BG2.crossing, fy = Math.round(H * 0.58), id = `${key}|${W}|${H}`;
  let c = bgCache[id];
  if (!c) { for (const k in bgCache) delete bgCache[k]; c = bgCache[id] = document.createElement('canvas'); c.width = W; c.height = H; const cg = c.getContext('2d');
    B.st(cg, W, H, fy);
    const v = cg.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,20,.42)'); cg.fillStyle = v; cg.fillRect(0, 0, W, H); }
  g.drawImage(c, 0, 0); B.dy(g, W, H, fy, t);
}


// ================= 第4章から：48ドット・光の計算 =================
// ふちの線は黒一色にせず、となりの色を濃くした線にする。光の当たる側は明るく、反対側は暗く。
function shade3(c) {
  try {
    const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { a[i] = d[i * 4 + 3] >= 100 ? 1 : 0; d[i * 4 + 3] = a[i] ? 255 : 0; }
    const s = new Uint8ClampedArray(d), A = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? a[y * w + x] : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4;
      if (a[i]) {
        let f = 0;
        if (!A(x - 1, y) || !A(x, y - 1)) f = 0.26; else if (!A(x + 1, y) || !A(x, y + 1)) f = -0.34; else if (!A(x + 2, y) || !A(x, y + 2) || !A(x + 1, y + 1)) f = -0.15;
        if (f) for (let k = 0; k < 3; k++) d[j + k] = f > 0 ? s[j + k] + (255 - s[j + k]) * f : s[j + k] * (1 + f);
      } else {
        const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([u, v]) => A(u, v)); if (!n) continue;
        const q = (n[1] * w + n[0]) * 4; d[j] = s[q] * 0.32 + 14; d[j + 1] = s[q + 1] * 0.28 + 8; d[j + 2] = s[q + 2] * 0.32 + 22; d[j + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  } catch (e) {}
}
// 光が当たる側のふちだけを光らせる型（向き8つ × 光の色）
const RIM_DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
function rimSprite(name, dir, col) {
  const k = `${name}#r${dir}${col}`; if (sprite[k]) return sprite[k];
  const src = sprite(name), w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  try {
    const sd = src.getContext('2d').getImageData(0, 0, w, h).data, g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, [r, gg, b] = hexRGB(col), [dx, dy] = RIM_DIR[dir];
    const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && sd[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!A(x, y)) continue; const e1 = !A(x + dx, y + dy), e2 = !A(x + dx * 2, y + dy * 2); if (!e1 && !e2) continue;
      const j = (y * w + x) * 4; d[j] = r; d[j + 1] = gg; d[j + 2] = b; d[j + 3] = e1 ? 255 : 120;
    }
    g.putImageData(im, 0, 0);
  } catch (e) {}
  return (sprite[k] = c);
}
const HSPR3 = {
  hero3(P) { // 勇者（ランタンを持って洞窟へ）
    P.poly([[15, 22], [33, 22], [37, 42], [11, 42]], '#a8202a');
    P.rect(17, 35, 5, 8, '#1d3f8a'); P.rect(26, 35, 5, 8, '#1d3f8a');
    P.ell(19.3, 44.2, 4.6, 2.2, '#6a4228'); P.ell(28.8, 44.2, 4.6, 2.2, '#6a4228');
    P.box(14, 22, 20, 15, 6, '#2f6fe0'); P.dot(16, 25, 'rgba(255,255,255,.18)', 2, 8);
    P.rect(14, 32, 20, 3, '#7a4a22', 1); P.rect(22.5, 31.6, 3.4, 3.8, '#ffd23f'); P.dot(23.5, 32.6, '#8a6a10', 1.4, 1.8);
    P.poly([[19, 22], [24, 28.5], [29, 22]], '#fff7e6'); P.line(24, 28.5, 24, 31, '#1d3f8a', 0.8);
    P.ell(12.5, 28, 3.6, 6, '#2a62cc'); P.ell(11.5, 34.5, 3.3, 3.2, '#f2c39a');
    P.line(11.3, 35.5, 11.3, 37.5, '#3a2416', 1);
    P.poly([[6.6, 37.6], [16, 37.6], [11.3, 35]], '#3a2416'); P.box(7, 37.5, 8.6, 9, 1.6, '#5a3a1e');
    P.box(8.4, 38.8, 5.8, 6.4, 1, '#ffd86a'); P.ell(11.3, 42, 1.7, 2.3, '#fff8d8', 1); P.dot(11, 38.8, '#5a3a1e', 0.8, 6.4);
    P.rect(37.4, 6, 3.4, 24, '#dfe6f0'); P.poly([[37.4, 6], [39.1, 1.8], [40.8, 6]], '#ffffff', 1); P.dot(38, 7.5, '#ffffff', 0.9, 21); P.dot(40, 8, '#a8b4c8', 0.8, 21);
    P.rect(33.5, 29, 11.2, 3, '#ffd23f'); P.rect(37.8, 32, 2.7, 6, '#7a4a22'); P.ell(39.1, 38.7, 1.7, 1.7, '#ffd23f');
    P.ell(35.6, 27, 3.6, 6, '#2a62cc'); P.ell(38.6, 31.8, 3.5, 3.3, '#f2c39a');
    P.ell(14.5, 16.5, 1.8, 2.6, '#e8b08a'); P.ell(33.5, 16.5, 1.8, 2.6, '#e8b08a');
    P.ell(24, 15.5, 9.8, 9.6, '#f2c39a');
    P.ell(24, 9, 11, 6, '#3a2416'); P.poly([[13, 9.5], [15.3, 2], [19, 6], [24, 0.6], [29, 6], [32.7, 2], [35, 9.5]], '#3a2416');
    P.poly([[14, 9], [13.6, 18], [17, 12.5]], '#3a2416'); P.poly([[34, 9], [34.4, 18], [31, 12.5]], '#3a2416'); P.dot(19, 4.5, '#5a3a26', 3, 1.2); P.dot(25, 3, '#5a3a26', 3, 1.2);
    P.rect(12.8, 9.4, 22.4, 3.6, '#e8343a'); P.dot(13, 10, 'rgba(255,255,255,.35)', 22, 0.8);
    P.poly([[14, 10.5], [6, 6.5], [7.8, 12.5], [3.5, 17], [13.5, 13.5]], '#c8202a');
    for (const x of [18.5, 27.5]) { P.dot(x, 14.4, '#1a1028', 3.2, 4.6); P.dot(x + 1, 16.4, '#3a5aa0', 1.6, 2); P.dot(x, 14.4, '#ffffff', 1.3, 1.3); P.dot(x + 2, 18, '#8aa8e0', 0.9, 0.9); }
    P.dot(17.8, 12.6, '#3a2416', 4, 1); P.dot(27, 12.6, '#3a2416', 4, 1);
    P.dot(15.6, 19.5, 'rgba(255,110,110,.55)', 3, 1.4); P.dot(29.6, 19.5, 'rgba(255,110,110,.55)', 3, 1.4);
    P.dot(22.3, 21, '#9c4a3a', 3.4, 1); P.dot(23, 22, '#c86a5a', 2, 0.8);
  },
  koumori(P) { // コウモリ（ハネを大きくひろげる）
    const wing = s => { const m = ([x, y]) => [24 + (x - 24) * s, y];
      P.poly([[21, 21], [5, 11], [1, 22], [6, 20.5], [6.5, 28], [11, 24], [13, 31], [17, 26.5], [21, 29]].map(m), '#4a3a6e');
      for (const [x, y] of [[5, 11], [6.5, 28], [13, 31]]) P.line(...m([21, 21]), ...m([x, y]), '#2a1e40', 1);
      P.ell(...m([5.5, 11.5]), 1.1, 1.1, '#cfc4e0', 1); };
    wing(1); wing(-1);
    P.ell(24, 26, 6.4, 8.6, '#3a2a54'); P.ell(24, 28.5, 3.8, 5.4, '#6a5a86');
    for (let k = 0; k < 4; k++) P.dot(22 + (k % 2) * 2.4, 25 + k * 2, '#4a3a64', 1.6, 0.8);
    P.poly([[18.5, 17], [17, 7.5], [22.5, 14.5]], '#3a2a54'); P.poly([[29.5, 17], [31, 7.5], [25.5, 14.5]], '#3a2a54');
    P.poly([[19, 15.5], [18.4, 10], [21.5, 14.5]], '#c86a8a', 1); P.poly([[29, 15.5], [29.6, 10], [26.5, 14.5]], '#c86a8a', 1);
    P.ell(24, 18.5, 6.6, 5.8, '#3a2a54');
    P.ell(21, 18, 1.7, 1.9, '#ff4a4a', 1); P.ell(27, 18, 1.7, 1.9, '#ff4a4a', 1); P.dot(20.4, 17, '#ffd0d0', 1, 1); P.dot(26.4, 17, '#ffd0d0', 1, 1);
    P.ell(24, 21.2, 1.6, 1, '#c86a8a', 1); P.poly([[22, 22.4], [23, 24.6], [23.6, 22.4]], '#ffffff', 1); P.poly([[24.4, 22.4], [25, 24.6], [26, 22.4]], '#ffffff', 1);
    P.line(21.5, 34, 20.5, 37, '#2a1e40', 1.2); P.line(26.5, 34, 27.5, 37, '#2a1e40', 1.2);
  },
  kinoko(P) { // 光るキノコ
    P.ell(24, 45, 18, 2.6, '#3a2e3e', 1);
    P.ell(9, 39.5, 5.2, 3.6, '#3ac8d8'); P.rect(7.6, 40, 2.8, 5, '#e8e0d0'); P.dot(7.5, 38.2, '#c8fff8', 1.4, 1.2);
    P.ell(39.5, 41.5, 3.6, 2.6, '#3ac8d8'); P.rect(38.6, 42, 1.8, 3.4, '#e8e0d0');
    P.box(17, 23, 14, 21, 6, '#ece4d2'); P.dot(18.5, 26, '#ffffff', 1.4, 14);
    P.ell(24, 24.5, 16.5, 4, '#2a7a8a'); for (let k = -6; k <= 6; k++) P.line(24 + k * 0.8, 24, 24 + k * 2.3, 27.6, '#1e5a68', 0.6);
    P.ell(24, 17.5, 19, 11.5, '#36c0d2'); P.rect(5, 18, 38, 6, '#36c0d2', 1); P.ell(24, 23.6, 19, 1.8, '#2a9aaa', 1);
    for (const [x, y, r] of [[15, 12, 3], [28, 9, 2.4], [34, 16, 2.6], [21, 19, 1.8], [9, 19, 1.7], [39.5, 21, 1.3]]) { P.ell(x, y, r, r * 0.85, '#d8fffa', 1); P.dot(x - r * 0.4, y - r * 0.4, '#ffffff', 1, 1); }
    P.dot(19.5, 31, '#1a1028', 2.2, 3); P.dot(26.5, 31, '#1a1028', 2.2, 3); P.dot(19.5, 31, '#ffffff', 1, 1); P.dot(26.5, 31, '#ffffff', 1, 1);
    P.dot(17.6, 34.5, 'rgba(255,140,160,.6)', 2.4, 1); P.dot(28, 34.5, 'rgba(255,140,160,.6)', 2.4, 1);
    P.poly([[22, 35], [26, 35], [24, 37.4]], '#7a3a4a', 1);
  },
  mogura(P) { // 穴ほりモグラ（ヘルメットとライト）
    P.ell(24, 44.6, 17, 2.6, '#4a3424', 1);
    P.ell(24, 32, 15.5, 12.5, '#5e4a40'); P.ell(24, 35, 9, 8, '#8a7262');
    for (let k = 0; k < 7; k++) P.line(12 + k * 4, 22 + (k % 2), 11 + k * 4, 25, '#7a6458', 0.6);
    P.ell(24, 26.5, 4.8, 3.6, '#ff9ab0'); P.ell(24, 25.4, 2.2, 1.5, '#e85a7a'); P.dot(23.4, 24.8, '#ffd0dc', 1, 0.8);
    P.dot(17.5, 22.5, '#1a1028', 2, 1.6); P.dot(28.5, 22.5, '#1a1028', 2, 1.6);
    P.line(19, 27, 12, 25.5, '#c8b0a0', 0.5); P.line(19, 28, 12, 29, '#c8b0a0', 0.5); P.line(29, 27, 36, 25.5, '#c8b0a0', 0.5); P.line(29, 28, 36, 29, '#c8b0a0', 0.5);
    for (const s of [-1, 1]) { const x = 24 + s * 16; P.ell(x, 33, 5.6, 4.6, '#f0b8a8'); for (let k = -1; k <= 1; k++) { P.line(x + s * 3, 33 + k * 2.6, x + s * 7.5, 32 + k * 3.4, '#f8f0e8', 1.4); } }
    P.ell(15, 44, 4, 2, '#f0b8a8'); P.ell(33, 44, 4, 2, '#f0b8a8');
    P.ell(24, 15, 12, 7.5, '#ffd23f'); P.rect(11, 15, 26, 3, '#e8b020'); P.rect(10, 17.5, 28, 1.8, '#c89018', 1);
    P.box(21, 8, 6, 6, 1.4, '#6a6a72'); P.ell(24, 11, 2.3, 2.3, '#fff8d0', 1); P.dot(23, 10, '#ffffff', 1, 1);
  },
  shonyu(P) { // しずくの鍾乳石
    P.poly([[6, 0], [42, 0], [38, 12], [31, 30], [26, 42], [24, 46], [22, 42], [17, 30], [10, 12]], '#c8b89a');
    for (let k = 0; k < 6; k++) { const y = 4 + k * 6.2, hw = 17 - k * 2.6; P.poly([[24 - hw, y], [24 + hw, y], [24 + hw - 0.6, y + 1.2], [24 - hw + 0.6, y + 1.2]], '#a8987a', 1); }
    P.poly([[10, 0], [13, 0], [14, 14], [12, 10]], '#e8dcc0', 1);
    P.ell(17, 6, 4, 6, '#b8a88a'); P.ell(32, 5, 3, 5, '#d8caac');
    P.dot(18, 15, '#1a1028', 4.4, 1.2); P.dot(26, 15, '#1a1028', 4.4, 1.2); P.dot(18.5, 14, '#5a4a3a', 3.4, 0.8); P.dot(26.5, 14, '#5a4a3a', 3.4, 0.8);
    P.ell(24, 21, 2.4, 1.6, '#5a3a3a', 1);
    P.ell(24, 46.6, 1.5, 1.3, '#9ae0ff', 1); P.dot(23.6, 46, '#ffffff', 0.8, 0.8);
  },
  mimic(P) { // 宝箱のミミック
    for (const [x, y] of [[9, 44], [14, 45.5], [36, 45], [40, 43.5], [31, 46]]) { P.ell(x, y, 2.6, 1.4, '#ffd23f'); P.dot(x - 1, y - 0.6, '#fff0a0', 1, 0.6); }
    P.box(7, 25, 34, 19, 3, '#8a5a2a'); for (const x of [7, 22, 37]) P.rect(x, 25, 4, 19, '#c8a040'); P.rect(7, 39, 34, 3, '#6a4220', 1);
    for (const x of [8.5, 23.5, 38.5]) { P.dot(x, 27, '#fff0a0', 1, 1); P.dot(x, 41, '#fff0a0', 1, 1); }
    P.box(20.5, 28.5, 7, 7, 1.4, '#d8b048'); P.ell(24, 31.4, 1.2, 1.4, '#3a2416', 1); P.rect(23.5, 32, 1, 2.2, '#3a2416', 1);
    P.poly([[8, 9], [40, 9], [41, 25], [7, 25]], '#2a0410', 1); P.poly([[7, 25], [41, 25], [39, 21], [9, 21]], '#5a0a1a', 1); P.poly([[9, 22.5], [39, 22.5], [36, 25], [12, 25]], '#2a0410', 1);
    P.ell(24, 23.5, 7, 2.6, '#e84a6a'); P.dot(22, 22.6, '#ff9ab0', 3, 0.8);
    for (let x = 10; x < 39; x += 3.4) { P.poly([[x, 25], [x + 2.4, 25], [x + 1.2, 22.6]], '#fff7e6', 1); P.poly([[x + 1, 9.2], [x + 3.4, 9.2], [x + 2.2, 11.6]], '#fff7e6', 1); }
    P.poly([[7, 9], [41, 9], [39, 2], [9, 2]], '#9a6a32'); for (const x of [7, 22, 37]) P.poly([[x, 9], [x + 4, 9], [x + 3.6, 2], [x + 0.4, 2]], '#c8a040');
    P.rect(7, 8, 34, 1.4, '#6a4220', 1);
    P.ell(16.5, 16, 2.6, 2, '#ffd23f', 1); P.ell(31.5, 16, 2.6, 2, '#ffd23f', 1); P.dot(16.2, 15, '#1a1028', 1, 2.2); P.dot(31.2, 15, '#1a1028', 1, 2.2);
  },
  nushi(P) { // 地底湖のヌシ（白いサンショウウオ）
    P.ell(24, 44.6, 21, 2.8, '#2a5a8a', 1); P.ell(24, 44.4, 15, 1.6, '#6aa8d8', 1);
    P.poly([[14, 33], [2, 38], [1, 42], [8, 41], [16, 38]], '#ecc4c4');
    P.ell(22, 35, 14, 8.6, '#f2cccc'); P.ell(22, 38.5, 10, 4, '#fae0dc');
    for (const [x, y] of [[13, 41], [29, 41.5]]) { P.ell(x, y + 1.5, 2.4, 3.4, '#f2cccc'); P.dot(x - 2, y + 4, '#e8b4b4', 4, 1); }
    P.ell(33, 24, 10.5, 8, '#f6d6d6'); P.ell(35, 27.5, 7, 2.6, '#ecc0c0', 1);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = 33 + s * 9.5, by = 20 + k * 3.6, ex = bx + s * 6, ey = by - 3 + k * 1.6; P.line(bx, by, ex, ey, '#e85a7a', 1.6); for (let m = 1; m < 4; m++) P.dot(bx + (ex - bx) * m / 4 - 0.5, by + (ey - by) * m / 4 - 1.6, '#ff8aa0', 1, 1.4); }
    P.dot(28, 22, '#d8a8a8', 1.6, 1); P.dot(37, 22, '#d8a8a8', 1.6, 1);
    P.dot(30, 29.2, '#b87a7a', 8, 0.9); P.dot(31, 28.3, '#c88a8a', 6, 0.6);
    P.dot(17, 30, '#ffffff', 5, 1); P.dot(29, 18.5, '#ffffff', 3, 1);
  },
  torokko(P) { // 廃坑のトロッコ
    P.rect(0, 45, 48, 2, '#8a8a92', 1); P.rect(0, 47, 48, 1, '#4a4a52', 1); for (let x = 2; x < 48; x += 7) P.rect(x, 44, 3, 1, '#6a4a2a', 1);
    for (const [x, y, r, c] of [[14, 15, 6, '#7a7a84'], [24, 13, 7, '#8a8a94'], [33, 15, 6, '#6a6a74'], [20, 11, 3, '#ffd23f'], [29, 10.5, 2.6, '#ffd23f'], [36, 12, 2, '#7af0ff']]) P.ell(x, y, r, r * 0.8, c);
    P.poly([[5, 16], [43, 16], [40, 37], [8, 37]], '#7a7a82'); P.poly([[5, 16], [43, 16], [42.4, 19], [5.6, 19]], '#9a9aa2');
    for (const [x, y, w, h] of [[10, 22, 6, 5], [30, 28, 7, 4], [36, 20, 4, 6]]) P.ell(x + w / 2, y + h / 2, w / 2, h / 2, '#9a5a32');
    for (let x = 8; x < 41; x += 5.4) { P.dot(x, 18, '#cfcfd8', 1, 1); P.dot(x + 1, 34.6, '#cfcfd8', 1, 1); }
    P.dot(14, 24, '#1a1028', 4.5, 1.6); P.dot(29.5, 24, '#1a1028', 4.5, 1.6); P.poly([[13, 21], [19, 22.6], [19, 23.4], [13, 22]], '#2a2a32', 1); P.poly([[35, 21], [29, 22.6], [29, 23.4], [35, 22]], '#2a2a32', 1);
    P.dot(15, 24, '#ffd23f', 1.4, 1.4); P.dot(30.5, 24, '#ffd23f', 1.4, 1.4);
    P.rect(17, 29, 14, 3, '#2a2a32', 1); for (let x = 18; x < 30; x += 2.6) P.rect(x, 29, 1.4, 1.4, '#e8e8f0', 1);
    for (const x of [13, 35]) { P.ell(x, 39.5, 5, 5, '#3a3a44'); P.ell(x, 39.5, 2.2, 2.2, '#8a8a94'); P.dot(x - 0.5, 39, '#cfcfd8', 1, 1); }
  },
  tanken(P) { // 迷子の探検家（年をとったおじいさん）
    P.line(37, 18, 40, 45, '#6a4a2a', 1.8); P.ell(37, 18, 1.6, 1.6, '#8a6a3a');
    P.box(9, 20, 9, 15, 2, '#6a5a3a'); P.rect(9, 24, 9, 1.4, '#4a3a22', 1); P.ell(13.5, 19, 4, 2, '#8a2a2a');
    P.rect(18, 35, 5, 8, '#7a6a48'); P.rect(25, 35, 5, 8, '#7a6a48'); P.dot(19, 38, '#5a4a30', 3, 2);
    P.ell(20.5, 44.2, 4.4, 2, '#4a3424'); P.ell(28, 44.2, 4.4, 2, '#4a3424');
    P.box(15, 22, 18, 15, 5, '#a89060'); P.poly([[19, 22], [24, 27], [29, 22]], '#d8c8a0'); for (const y of [27, 31]) P.dot(17, y, '#7a6440', 4, 3);
    P.rect(15, 33, 18, 2.2, '#5a3a22', 1);
    P.ell(14, 28, 3.2, 5.6, '#a08858'); P.ell(34, 26, 3.2, 5.6, '#a08858'); P.ell(36.8, 21, 2.6, 2.6, '#e8c0a0');
    P.box(9, 29, 10, 7, 1, '#e8d8a8'); P.line(10, 31, 17, 34, '#c84a3a', 0.6); P.dot(15.5, 33.6, '#c84a3a', 1.4, 1.4); P.dot(10.5, 32, '#a89870', 4, 0.6); P.ell(13, 33, 2.4, 2.2, '#e8c0a0');
    P.ell(24, 15, 8.4, 8, '#e8c0a0');
    P.poly([[17, 16], [31, 16], [30, 27], [24, 31], [18, 27]], '#f4f0ea'); P.dot(20, 19, '#dcd6cc', 1, 8); P.dot(26, 20, '#dcd6cc', 1, 8);
    P.dot(20, 18.4, '#c8a088', 8, 2.2);
    P.ell(20, 14.5, 2.8, 2.4, '#d8e8f0', 1); P.ell(28, 14.5, 2.8, 2.4, '#d8e8f0', 1); P.dot(17.6, 12.4, '#5a4a3a', 12.8, 0.9); P.dot(19.4, 14.4, '#1a1028', 1.4, 1.4); P.dot(27.4, 14.4, '#1a1028', 1.4, 1.4);
    P.dot(17, 11.4, '#f4f0ea', 4, 1.2); P.dot(27, 11.4, '#f4f0ea', 4, 1.2);
    P.ell(24, 8.5, 11, 5, '#c8b07a'); P.ell(24, 6.5, 8, 5.4, '#d8c088'); P.rect(15.5, 8.8, 17, 1.6, '#7a5a30', 1);
  },
  golem(P) { // 水晶の番人
    P.rect(13, 34, 8, 10, '#4a4a58'); P.rect(27, 34, 8, 10, '#4a4a58'); P.rect(11, 42, 11, 4, '#3a3a46'); P.rect(26, 42, 11, 4, '#3a3a46');
    P.box(10, 15, 28, 22, 6, '#5a5a6c'); for (const [x, y, w] of [[14, 20, 5], [26, 27, 6], [18, 31, 4]]) P.dot(x, y, '#46465a', w, 1);
    P.ell(6, 24, 5, 7, '#5a5a6c'); P.box(1, 29, 10, 9, 3, '#4e4e60'); P.ell(42, 24, 5, 7, '#5a5a6c'); P.box(37, 29, 10, 9, 3, '#4e4e60');
    for (const [x, y, h, w] of [[8, 16, 10, 3], [12, 15, 7, 2.4], [40, 16, 11, 3], [36, 15, 6, 2.2], [24, 32, 6, 2.6], [3, 30, 5, 2]]) { P.poly([[x - w, y], [x, y - h], [x + w, y]], '#7aeaff'); P.poly([[x - w * 0.3, y], [x, y - h * 0.9], [x + w * 0.1, y]], '#e8ffff', 1); }
    P.box(16, 4, 16, 13, 4, '#62627a'); P.rect(18, 9, 12, 3, '#1a1a2a', 1); P.rect(19, 9.6, 10, 1.8, '#7af0ff', 1); P.dot(20, 9.8, '#ffffff', 2, 1);
    P.poly([[22, 4], [24, -1], [26, 4]], '#7aeaff');
  },
  ryu(P) { // 地底の竜
    P.poly([[30, 12], [47, 4], [44, 18], [47, 26], [36, 26]], '#1e4a3a'); for (const [x, y] of [[47, 4], [44, 18], [47, 26]]) P.line(32, 16, x, y, '#123428', 1);
    P.poly([[30, 36], [44, 34], [48, 42], [40, 40], [34, 44]], '#2a6a4a');
    P.ell(30, 32, 12, 12, '#2a6a4a'); P.ell(27, 35, 7, 8, '#e8c87a'); for (let k = 0; k < 4; k++) P.dot(22.5, 29 + k * 3, '#c8a85a', 9, 0.8);
    for (let k = 0; k < 5; k++) P.poly([[34 + k * 2.6, 20 + k * 1.4], [37 + k * 2.6, 17 + k * 1.6], [37.4 + k * 2.6, 22 + k * 1.4]], '#e8a83a');
    P.ell(22, 44, 4.6, 2.4, '#2a6a4a'); P.ell(34, 44.4, 4.6, 2.2, '#2a6a4a'); for (const x of [18.5, 21, 23.5, 31, 33.5, 36]) P.poly([[x, 45], [x - 1, 47], [x + 1, 47]], '#f4f0e0', 1);
    P.ell(24, 30, 3.4, 5, '#2a6a4a'); P.poly([[20, 34], [19, 37], [21.5, 35]], '#f4f0e0', 1);
    P.poly([[24, 20], [33, 22], [32, 30], [24, 28]], '#2a6a4a');
    P.ell(20, 16, 11, 8, '#2e7450'); P.poly([[10, 15], [1, 18], [2, 23], [12, 22]], '#2e7450'); P.poly([[2, 22.5], [12, 22], [12, 24.5], [3, 25.5]], '#1e4a3a');
    for (const x of [3.5, 6, 8.5]) P.poly([[x, 22], [x + 1, 24.2], [x + 2, 22]], '#ffffff', 1);
    P.ell(3, 19, 1, 0.8, '#0a1a14', 1);
    P.poly([[22, 9], [30, 1], [27, 10]], '#e8dcc0'); P.poly([[25, 10], [37, 6], [30, 13]], '#d8ccb0');
    for (let k = 0; k < 4; k++) P.poly([[26 + k * 2.2, 10 + k * 1.2], [29 + k * 2.6, 9 + k * 1.6], [28 + k * 2.4, 13 + k * 1.2]], '#e8a83a');
    P.poly([[12, 13], [19, 11.5], [18, 15]], '#ffd23f'); P.dot(14.5, 12.6, '#1a1028', 1.4, 2.4); P.dot(13.4, 12.4, '#fff8c0', 1, 0.8);
    P.dot(11, 12, '#123428', 9, 1);
  },
};

// 洞窟の背景（第4章）：奥・中・手前の3枚を別々に描き、ゆっくり動くカメラで奥行きを出す。光は最後に計算する。
const flick = (t, i, a = 0.1) => 1 + Math.sin(t * 11 + i * 3.7) * a * 0.6 + Math.sin(t * 6.3 + i * 1.3) * a * 0.4;
function stal(g, x, y, len, w, col, hc) { shape(g, [[x - w, y - 2], [x + w, y - 2], [x + w * 0.3, y + len * 0.75], [x, y + len], [x - w * 0.35, y + len * 0.7]], col); if (hc) shape(g, [[x - w * 0.8, y], [x - w * 0.4, y], [x - w * 0.12, y + len * 0.72]], hc); }
function stag(g, x, y, len, w, col, hc) { shape(g, [[x - w, y + 2], [x + w, y + 2], [x + w * 0.35, y - len * 0.7], [x, y - len], [x - w * 0.3, y - len * 0.75]], col); if (hc) shape(g, [[x - w * 0.8, y], [x - w * 0.4, y], [x - w * 0.1, y - len * 0.7]], hc); }
function ceil3(g, W, y, amp, R, col, n, len, hc) { // 天井の岩と、つらら石
  const pts = [[W + 4, -4], [-4, -4]]; for (let k = 0; k <= 24; k++) pts.push([W * k / 24, y + (R() - 0.5) * amp * 2]); shape(g, pts, col);
  for (let k = 0; k < n; k++) { const x = R() * W, l = len * (0.3 + R() * 0.9); stal(g, x, y - 1, l, 1.2 + l * 0.14, col, hc); }
}
function wall3(g, W, H, side, x1, R, col, hc) { // 左右の岩かべ
  const pts = []; for (let k = 0; k <= 16; k++) { const y = H * k / 16; pts.push([side < 0 ? x1 + (R() - 0.5) * W * 0.04 - Math.sin(k / 16 * Math.PI) * W * 0.03 : W - x1 + (R() - 0.5) * W * 0.04 + Math.sin(k / 16 * Math.PI) * W * 0.03, y]); }
  pts.push(side < 0 ? [-4, H + 4] : [W + 4, H + 4], side < 0 ? [-4, -4] : [W + 4, -4]); shape(g, pts, col);
  if (hc) for (let k = 0; k < 16; k++) { const p = pts[k]; g.fillStyle = hc; g.fillRect(Math.round(p[0] - (side < 0 ? 2 : 0)), Math.round(p[1]), 2, Math.round(H / 16)); }
}
function floor3(g, W, H, fy, top, bot, R, n, pc, hc) { // 奥へすぼまる岩の床と小石
  g.fillStyle = lg(g, 0, fy, 0, H, [top, bot]); g.fillRect(-W, fy, W * 3, H - fy);
  for (let k = 0; k < n; k++) { const q = R() ** 1.3, y = fy + 2 + (H - fy) * q, s = 0.6 + q * 4 * (0.4 + R()), x = R() * W; oval(g, x, y, s * 1.6, s * 0.7, pc); oval(g, x - s * 0.4, y - s * 0.25, s * 0.8, s * 0.3, hc); }
}
function crystal3(g, x, yb, h, w, col, lean = 0) { // 水晶
  const tx = x + lean * h; shape(g, [[x - w, yb], [x - w * 0.9, yb - h * 0.75], [tx, yb - h], [x + w * 0.9, yb - h * 0.75], [x + w, yb]], col);
  shape(g, [[x - w * 0.9, yb - h * 0.75], [tx, yb - h], [x - w * 0.1, yb - h * 0.7], [x - w * 0.2, yb]], 'rgba(255,255,255,.35)');
  shape(g, [[x + w * 0.9, yb - h * 0.75], [x + w, yb], [x + w * 0.45, yb], [x + w * 0.4, yb - h * 0.72]], 'rgba(0,0,40,.25)');
}
function shroom3(g, x, yb, s, cap) { g.fillStyle = '#d8d0c0'; g.fillRect(Math.round(x - s * 0.2), Math.round(yb - s), Math.max(1, Math.round(s * 0.4)), Math.round(s)); oval(g, x, yb - s, s * 0.75, s * 0.45, cap); oval(g, x - s * 0.25, yb - s * 1.15, s * 0.18, s * 0.1, 'rgba(255,255,255,.7)'); }
function beam(g, x, y, w1, x2, y2, w2, col) { const gr = g.createLinearGradient(x, y, x2, y2); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w1, y); g.lineTo(x + w1, y); g.lineTo(x2 + w2, y2); g.lineTo(x2 - w2, y2); g.closePath(); g.fill(); }
function motes(g, W, H, t, n, seed, col, x0, x1, y0, y1) { const R = seeded(seed); g.fillStyle = col; for (let i = 0; i < n; i++) { const sp = 2 + R() * 5, x = x0 + (x1 - x0) * R() + Math.sin(t * 0.7 + i) * 3, y = y1 - ((R() * (y1 - y0) + t * sp) % (y1 - y0)); g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
function sparkle(g, x, y, a, col) { if (a <= 0) return; a = Math.min(1, a); g.fillStyle = col.replace('A', (a * 0.55).toFixed(2)); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); g.fillStyle = col.replace('A', a.toFixed(2)); g.fillRect(Math.round(x), Math.round(y), 1, 1); }
const ROCK = {d: '#120e1c', m: '#241c30', l: '#3a2e44', h: 'rgba(160,140,190,.18)'};
const BG3 = {
  entrance: { // 洞窟の入り口（うしろから外の光）
    amb: 'rgba(6,4,14,.62)',
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#0e0a16', '#1c1626', '#2a2232']); g.fillRect(0, 0, W, fy + 4);
      glow(g, W * 0.62, fy * 0.72, W * 0.16, 'rgba(4,2,10,.85)');
      const R = seeded(41); for (let k = 0; k < 7; k++) { const x = W * (0.3 + k * 0.1), h = fy * (0.3 + R() * 0.4); stag(g, x, fy + 2, h, 4 + R() * 6, '#1a1422', 'rgba(255,230,190,.06)'); }
    },
    mid(g, W, H, fy) { const R = seeded(7);
      floor3(g, W, H, fy, '#3a2e30', '#16101a', R, 70, '#2a2026', 'rgba(255,220,170,.16)');
      ceil3(g, W, H * 0.12, H * 0.04, R, ROCK.m, 14, H * 0.16, 'rgba(255,230,190,.1)');
      wall3(g, W, H, -1, W * 0.08, R, ROCK.m, 'rgba(255,220,170,.12)'); wall3(g, W, H, 1, W * 0.06, R, ROCK.m);
      for (let k = 0; k < 5; k++) { const x = W * (0.12 + R() * 0.3), y = fy + (H - fy) * (0.2 + R() * 0.7); oval(g, x, y, 1.5, 0.8, '#5a7a3a'); oval(g, x + 2, y - 1, 1.2, 1.4, '#6a8a42'); }
    },
    near(g, W, H, fy) { const R = seeded(3); stal(g, W * 0.12, -2, H * 0.36, W * 0.07, '#07050c', 'rgba(255,230,190,.08)'); stal(g, W * 0.94, -2, H * 0.26, W * 0.05, '#07050c'); stag(g, W * 0.03, H + 2, H * 0.3, W * 0.06, '#07050c', 'rgba(255,230,190,.1)'); stag(g, W * 0.99, H + 2, H * 0.22, W * 0.05, '#07050c'); for (let k = 0; k < 6; k++) oval(g, W * (0.04 + R() * 0.2), H - R() * 6, 6 + R() * 8, 4, '#09070f'); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 4; i++) { const p = (t * (0.05 + i * 0.013) + i * 0.27) % 1, x = W * (0.95 - p * 0.75), y = fy * (0.35 + Math.sin(p * 9 + i) * 0.08), w = 3 + Math.abs(Math.sin(t * 14 + i)) * 3; g.fillStyle = '#0a0612'; g.fillRect(Math.round(x - w), Math.round(y), Math.round(w * 2), 1); g.fillRect(Math.round(x - 1), Math.round(y), 2, 2); } },
    fx(g, W, H, fy, t) { beam(g, W * 0.1, 0, W * 0.08, W * 0.36, H, W * 0.16, 'rgba(255,236,200,.28)'); beam(g, W * 0.18, 0, W * 0.03, W * 0.5, H, W * 0.06, 'rgba(255,236,200,.14)'); motes(g, W, H, t, 26, 9, 'rgba(255,240,210,.7)', W * 0.05, W * 0.5, 0, H); },
    lights: (W, H, fy, t) => [{x: W * 0.12, y: H * 0.05, r: W * 0.62, h: '#fff0d0', a: 0.3, s: 1}],
  },
  grotto: { // 光るキノコの森
    amb: 'rgba(4,4,16,.74)',
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#06081a', '#0e1428', '#14203a']); g.fillRect(0, 0, W, fy + 4);
      const R = seeded(12); for (let k = 0; k < 16; k++) shroom3(g, R() * W, fy + 1 - R() * 3, 3 + R() * 4, R() < 0.5 ? '#2a7a8a' : '#6a3a8a');
      g.fillStyle = 'rgba(80,160,200,.12)'; g.fillRect(0, fy - 8, W, 8);
    },
    mid(g, W, H, fy) { const R = seeded(31);
      floor3(g, W, H, fy, '#1c2234', '#0a0c16', R, 50, '#141a2a', 'rgba(120,220,255,.14)');
      ceil3(g, W, H * 0.1, H * 0.05, R, '#141a2c', 10, H * 0.14, 'rgba(120,220,255,.1)');
      for (let k = 0; k < 9; k++) { const x = R() * W, y = H * (0.08 + R() * 0.05); g.strokeStyle = 'rgba(90,200,170,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + H * 0.1, x - 2, y + H * (0.12 + R() * 0.15)); g.stroke(); }
      for (const [x, s, c] of [[0.06, 16, '#36c0d2'], [0.17, 9, '#a85ae0'], [0.9, 14, '#36c0d2'], [0.97, 8, '#e05aa8'], [0.42, 7, '#a85ae0'], [0.55, 5, '#36c0d2']]) shroom3(g, W * x, fy + (x < 0.3 || x > 0.8 ? (H - fy) * 0.4 : 3), s * W / 300, c);
    },
    near(g, W, H, fy) { shroom3(g, W * 0.02, H + 2, W * 0.09, '#1a3a48'); shroom3(g, W * 1.0, H + 4, W * 0.07, '#2a1a40'); stal(g, W * 0.82, -2, H * 0.22, W * 0.04, '#05050c'); },
    dy(g, W, H, fy, t) { },
    fx(g, W, H, fy, t) { const R = seeded(77); for (let i = 0; i < 30; i++) { const sp = 3 + R() * 6, x = R() * W + Math.sin(t * 0.8 + i) * 4, y = H - ((R() * H + t * sp) % H), a = 0.35 + 0.35 * Math.sin(t * 2 + i); g.fillStyle = `rgba(${i % 3 ? '120,255,240' : '220,150,255'},${a.toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } },
    lights: (W, H, fy, t) => [[0.06, 0.32, '#5af0ff'], [0.17, 0.25, '#c87aff'], [0.9, 0.3, '#5af0ff'], [0.97, 0.2, '#ff7ac8'], [0.42, 0.2, '#c87aff'], [0.55, 0.18, '#5af0ff']].map(([x, r, h], i) => ({x: W * x, y: x < 0.3 || x > 0.8 ? fy + (H - fy) * 0.3 : fy - 4, r: W * r * (0.92 + 0.08 * Math.sin(t * 1.7 + i)), h, a: 0.28, s: 0.7})),
  },
  tunnel: { // モグラのトンネル（土と根っこ）
    amb: 'rgba(8,5,4,.66)',
    far(g, W, H, fy) { g.fillStyle = '#4a3624'; g.fillRect(0, 0, W, H); const R = seeded(6); for (let k = 9; k >= 1; k--) { const pts = []; for (let a = 0; a < 18; a++) { const q = a / 18 * Math.PI * 2, j = 1 + (R() - 0.5) * 0.12; pts.push([W * 0.55 + Math.cos(q) * W * 0.03 * k * j, fy * 0.78 + Math.sin(q) * fy * 0.055 * k * j]); } shape(g, pts, `rgb(${74 - k * 7},${54 - k * 5},${36 - k * 3})`); } glow(g, W * 0.55, fy * 0.78, W * 0.08, 'rgba(0,0,0,.6)'); },
    mid(g, W, H, fy) { const R = seeded(53);
      g.fillStyle = '#4a3624'; g.fillRect(0, 0, W, H * 0.16); shape(g, [[0, H * 0.16], [W, H * 0.16], [W * 0.8, H * 0.3], [W * 0.3, H * 0.3]], '#3e2c1e');
      floor3(g, W, H, fy, '#5a4230', '#22180f', R, 60, '#3a2a1c', 'rgba(255,210,160,.14)');
      wall3(g, W, H, -1, W * 0.14, R, '#3e2c1e', 'rgba(255,200,150,.1)'); wall3(g, W, H, 1, W * 0.12, R, '#3e2c1e');
      for (let k = 0; k < 120; k++) { const x = R() * W, y = R() * H; if (y > H * 0.3 && x > W * 0.2 && x < W * 0.86 && y < fy) continue; g.fillStyle = R() < 0.5 ? 'rgba(20,12,8,.5)' : 'rgba(140,100,70,.35)'; g.fillRect(Math.round(x), Math.round(y), 1 + (R() * 2 | 0), 1); }
      for (let k = 0; k < 8; k++) { const x = W * (0.15 + R() * 0.7); g.strokeStyle = '#6a4a30'; g.lineWidth = 1 + (R() * 2 | 0); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (R() - 0.5) * 20, H * 0.15, x + (R() - 0.5) * 14, H * (0.2 + R() * 0.15)); g.stroke(); }
      for (const x of [0.2, 0.84]) { g.fillStyle = lg(g, W * x, 0, W * x + 6, 0, ['#8a6a42', '#5a4228']); g.fillRect(Math.round(W * x), Math.round(H * 0.12), 6, Math.round(fy - H * 0.06)); }
      g.fillStyle = lg(g, 0, H * 0.12, 0, H * 0.12 + 6, ['#8a6a42', '#4a3422']); g.fillRect(Math.round(W * 0.2), Math.round(H * 0.12), Math.round(W * 0.64 + 6), 6);
      g.fillStyle = '#2a2a30'; g.fillRect(Math.round(W * 0.21), Math.round(H * 0.24), 4, 2); g.fillStyle = '#3a2a1a'; g.fillRect(Math.round(W * 0.215), Math.round(H * 0.26), 3, 5); g.fillStyle = '#ffd890'; g.fillRect(Math.round(W * 0.215) + 1, Math.round(H * 0.27), 2, 3);
    },
    near(g, W, H, fy) { const R = seeded(8); for (let k = 0; k < 7; k++) oval(g, W * (k < 4 ? R() * 0.12 : 0.9 + R() * 0.12), H - R() * H * 0.1, 8 + R() * 12, 6 + R() * 6, '#0e0806'); g.strokeStyle = '#120a06'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.7, -2); g.quadraticCurveTo(W * 0.74, H * 0.12, W * 0.72, H * 0.22); g.stroke(); },
    dy(g, W, H, fy, t) { const R = seeded(19); g.fillStyle = '#6a5038'; for (let i = 0; i < 6; i++) { const x = W * (0.25 + R() * 0.55), p = (t * (0.3 + R() * 0.3) + R()) % 1; if (p < 0.6) g.fillRect(Math.round(x), Math.round(H * 0.16 + p / 0.6 * (fy - H * 0.16)), 1, 1); } },
    fx(g, W, H, fy, t) { motes(g, W, H, t, 14, 4, 'rgba(255,220,160,.5)', W * 0.15, W * 0.4, H * 0.1, H * 0.6); },
    lights: (W, H, fy, t) => [{x: W * 0.22, y: H * 0.285, r: W * 0.36 * flick(t, 1, 0.08), h: '#ffc070', a: 0.3, s: 0.8}],
  },
  drips: { // しずくの広間（鍾乳石がいっぱい）
    amb: 'rgba(4,6,14,.66)',
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#0a0e18', '#16202e', '#1e2a38']); g.fillRect(0, 0, W, fy + 4); const R = seeded(22); for (let k = 0; k < 18; k++) { const x = R() * W; stal(g, x, 0, fy * (0.15 + R() * 0.4), 2 + R() * 4, '#1a2230'); stag(g, R() * W, fy + 2, fy * (0.1 + R() * 0.3), 2 + R() * 5, '#1a2230'); } },
    mid(g, W, H, fy) { const R = seeded(44);
      floor3(g, W, H, fy, '#3a4048', '#12161c', R, 40, '#2a3038', 'rgba(200,230,255,.16)');
      for (const [x, y, rx] of [[0.3, 0.75, 0.12], [0.62, 0.66, 0.08], [0.82, 0.9, 0.1]]) { oval(g, W * x, fy + (H - fy) * y, W * rx, (H - fy) * 0.06, '#1a2a3a'); oval(g, W * x - W * rx * 0.3, fy + (H - fy) * y - 1, W * rx * 0.4, 1, 'rgba(160,210,255,.35)'); }
      ceil3(g, W, H * 0.08, H * 0.03, R, '#2a3240', 22, H * 0.3, 'rgba(200,230,255,.12)');
      for (let k = 0; k < 6; k++) stag(g, W * (0.05 + R() * 0.9), fy + (H - fy) * (0.1 + R() * 0.3), H * (0.08 + R() * 0.12), 3 + R() * 4, '#3a4250', 'rgba(220,240,255,.12)');
    },
    near(g, W, H, fy) { stal(g, W * 0.06, -2, H * 0.46, W * 0.06, '#05070c', 'rgba(200,230,255,.08)'); stal(g, W * 0.2, -2, H * 0.24, W * 0.03, '#05070c'); stal(g, W * 0.9, -2, H * 0.38, W * 0.05, '#05070c'); stag(g, W * 0.97, H + 2, H * 0.3, W * 0.05, '#05070c'); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 7; i++) { const x = W * (0.1 + ((i * 0.37) % 0.85)), y0 = H * (0.18 + (i % 3) * 0.06), yb = fy + (H - fy) * (0.15 + (i % 4) * 0.2), per = 1.6 + i * 0.37, p = ((t + i * 0.9) % per) / per, T = 0.45; if (p < T) { const y = y0 + (yb - y0) * (p / T) ** 2; g.fillStyle = 'rgba(180,220,255,.85)'; g.fillRect(Math.round(x), Math.round(y), 1, 2); } else if (p < T + 0.35) { const q = (p - T) / 0.35; g.strokeStyle = `rgba(180,220,255,${(0.7 * (1 - q)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, yb, 1 + q * 7, 0.5 + q * 2, 0, 0, Math.PI * 2); g.stroke(); } } },
    fx(g, W, H, fy, t) { beam(g, W * 0.48, 0, W * 0.025, W * 0.52, fy + 10, W * 0.08, 'rgba(190,225,255,.22)'); motes(g, W, H, t, 16, 5, 'rgba(210,235,255,.6)', W * 0.42, W * 0.6, 0, fy); },
    lights: (W, H, fy, t) => [{x: W * 0.5, y: H * 0.02, r: W * 0.5, h: '#c8e4ff', a: 0.22, s: 0.9}],
  },
  treasure: { // 宝の部屋（たいまつ）
    amb: 'rgba(8,4,6,.7)',
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#140c0c', '#22161a', '#2a1c1e']); g.fillRect(0, 0, W, fy + 4); for (let r = 0; r < 6; r++) for (let c = -1; c < W / 14 + 1; c++) { g.fillStyle = (r + c) % 3 ? '#2e2022' : '#342426'; g.fillRect(Math.round(c * 14 + (r % 2) * 7), Math.round(fy * 0.3 + r * fy * 0.12), 13, Math.round(fy * 0.12) - 1); } },
    mid(g, W, H, fy) { const R = seeded(61);
      floor3(g, W, H, fy, '#3a2a24', '#140c0a', R, 30, '#2a1c18', 'rgba(255,200,140,.14)');
      for (const [x, w, h] of [[0.12, 0.14, 0.2], [0.88, 0.16, 0.24], [0.5, 0.1, 0.1]]) { const cx = W * x, by = fy + 4; for (let k = 0; k < 40; k++) { const a = R() * Math.PI, rr = R(); oval(g, cx + Math.cos(a) * W * w * rr, by - Math.sin(a) * H * h * rr * 0.9, 2.4, 1.3, R() < 0.8 ? '#d8a830' : '#f0d060'); } oval(g, cx, by - H * h * 0.15, W * w * 0.4, 2, 'rgba(255,240,170,.5)'); }
      ceil3(g, W, H * 0.07, H * 0.02, R, ROCK.d, 8, H * 0.1);
      for (const x of [0.28, 0.72]) { const tx = W * x, ty = fy * 0.42; g.fillStyle = '#3a3a42'; g.fillRect(Math.round(tx - 3), Math.round(ty + 6), 6, 2); g.fillStyle = '#5a3a1e'; g.fillRect(Math.round(tx - 1), Math.round(ty), 2, 10); }
      
    },
    near(g, W, H, fy) { const R = seeded(2); for (let k = 0; k < 12; k++) oval(g, W * (k < 6 ? R() * 0.14 : 0.88 + R() * 0.14), H - R() * 8, 3 + R() * 5, 2 + R() * 2, k % 3 ? '#1a1006' : '#2a1a08'); stal(g, W * 0.95, -2, H * 0.3, W * 0.05, '#070406'); },
    dy(g, W, H, fy, t) { for (const [i, x] of [[0, 0.28], [1, 0.72]]) { const tx = W * x, ty = fy * 0.42, f = flick(t, i, 0.3); oval(g, tx, ty - 2, 2.6 * f, 4 * f, '#ff8a2a'); oval(g, tx, ty - 1, 1.4, 2.4 * f, '#ffe080'); } },
    fx(g, W, H, fy, t) { const R = seeded(90); for (let i = 0; i < 9; i++) { const x = W * (R() < 0.5 ? 0.05 + R() * 0.2 : 0.75 + R() * 0.2), y = fy - R() * H * 0.15, a = Math.sin(t * 2.4 + i * 1.7); sparkle(g, x, y, (a - 0.5) * 2, 'rgba(255,250,210,A)'); } for (const [i, x] of [[0, 0.28], [1, 0.72]]) { const tx = W * x, ty = fy * 0.42; for (let k = 0; k < 4; k++) { const p = (t * 0.9 + k * 0.25 + i * 0.1) % 1; g.fillStyle = `rgba(255,180,80,${(1 - p).toFixed(2)})`; g.fillRect(Math.round(tx + Math.sin(t * 3 + k) * 3), Math.round(ty - 4 - p * 18), 1, 1); } } },
    lights: (W, H, fy, t) => [0.28, 0.72].map((x, i) => ({x: W * x, y: fy * 0.42 - 2, r: W * 0.42 * flick(t, i, 0.12), h: '#ffa040', a: 0.32, s: 0.9})),
  },
  lake: { // 地底湖（天井に光る虫）
    amb: 'rgba(2,6,14,.7)',
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#04060e', '#0a1420', '#0e1c2c']); g.fillRect(0, 0, W, fy + 4); const R = seeded(5); for (let k = 0; k < 9; k++) stag(g, R() * W, fy - 4, fy * (0.06 + R() * 0.12), 4 + R() * 8, '#0a121c'); g.fillStyle = '#0a121c'; g.fillRect(0, fy - 6, W, 6); },
    mid(g, W, H, fy) { const R = seeded(70);
      g.fillStyle = lg(g, 0, fy, 0, H, ['#0e2a44', '#071420']); g.fillRect(0, fy, W, H - fy);
      for (let k = 0; k < 14; k++) { const y = fy + (H - fy) * (k / 14) ** 1.5 + 2; g.fillStyle = 'rgba(120,200,255,.08)'; g.fillRect(0, Math.round(y), W, 1); }
      shape(g, [[-4, H + 4], [-4, fy + (H - fy) * 0.55], [W * 0.18, fy + (H - fy) * 0.62], [W * 0.4, fy + (H - fy) * 0.86], [W * 0.46, H + 4]], '#1e242e'); oval(g, W * 0.2, fy + (H - fy) * 0.64, W * 0.12, 1, 'rgba(160,210,255,.3)');
      ceil3(g, W, H * 0.12, H * 0.04, R, '#0c1018', 12, H * 0.14);
    },
    near(g, W, H, fy) { stag(g, W * 0.98, H + 2, H * 0.36, W * 0.06, '#03050a', 'rgba(140,200,255,.08)'); stal(g, W * 0.3, -2, H * 0.2, W * 0.04, '#03050a'); },
    dy(g, W, H, fy, t) { const R = seeded(13); for (let i = 0; i < 60; i++) { const x = R() * W, y = H * (0.02 + R() * 0.16), a = 0.45 + 0.45 * Math.sin(t * (0.8 + R()) + i); g.fillStyle = `rgba(120,255,220,${a.toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } for (let i = 0; i < 40; i++) { const x = R() * W, y = fy + 3 + R() * (H - fy) * 0.5, a = 0.2 + 0.2 * Math.sin(t * 1.3 + i + x * 0.1); g.fillStyle = `rgba(120,255,220,${a.toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(t + i) * 1.5), Math.round(y), 2, 1); } for (let k = 0; k < 3; k++) { const q = (t * 0.25 + k / 3) % 1; g.strokeStyle = `rgba(150,220,255,${(0.4 * (1 - q)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.72, fy + (H - fy) * 0.5, W * 0.05 + q * W * 0.22, 2 + q * 7, 0, 0, Math.PI * 2); g.stroke(); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy, t) => [{x: W * 0.72, y: fy + (H - fy) * 0.5, r: W * 0.42, h: '#6ad8ff', a: 0.22, s: 0.75}, {x: W * 0.5, y: H * 0.08, r: W * 0.5, h: '#7affe0', a: 0.12, s: 0.4}],
  },
  mine: { // 廃坑（ゆれるランプとレール）
    amb: 'rgba(6,5,8,.7)',
    far(g, W, H, fy) { g.fillStyle = '#0a0808'; g.fillRect(0, 0, W, H); for (let k = 6; k >= 1; k--) { const w = W * 0.07 * k, h = fy * 0.15 * k, x = W * 0.5 - w / 2, y = fy * 0.95 - h; g.fillStyle = ['#050404', '#141010', '#1e1814', '#2a2018', '#34281e', '#3e3024'][k - 1]; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h + 3)); } },
    mid(g, W, H, fy) { const R = seeded(88);
      floor3(g, W, H, fy, '#3e3430', '#14100e', R, 40, '#2a2220', 'rgba(255,220,170,.12)');
      for (const s of [-1, 1]) { g.strokeStyle = '#8a8a92'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.5 + s * W * 0.02, fy); g.lineTo(W * 0.5 + s * W * 0.3, H); g.stroke(); }
      for (let k = 0; k < 9; k++) { const q = (k / 9) ** 1.6, y = fy + (H - fy) * q, hw = W * (0.03 + q * 0.32); g.fillStyle = '#4a3220'; g.fillRect(Math.round(W * 0.5 - hw), Math.round(y), Math.round(hw * 2), Math.max(1, Math.round(1 + q * 4))); }
      for (const [x, w] of [[0.08, 0.06], [0.86, 0.06], [0.3, 0.03], [0.67, 0.03]]) { const h = x > 0.2 && x < 0.8 ? fy * 0.7 : H; g.fillStyle = lg(g, W * x, 0, W * (x + w), 0, ['#8a6a42', '#4a3420']); g.fillRect(Math.round(W * x), Math.round(x > 0.2 && x < 0.8 ? fy * 0.25 : 0), Math.round(W * w), Math.round(h)); }
      g.fillStyle = '#6a4a2c'; g.fillRect(0, Math.round(H * 0.06), W, Math.round(H * 0.05)); g.fillRect(Math.round(W * 0.3), Math.round(fy * 0.25), Math.round(W * 0.4), Math.round(H * 0.03));
      for (let k = 0; k < 14; k++) { const x = R() * W, y = H * (0.12 + R() * 0.4); oval(g, x, y, 1.6, 1, R() < 0.5 ? '#d8b040' : '#7ae0ff'); }
      wall3(g, W, H, -1, W * 0.04, R, '#1a1614'); wall3(g, W, H, 1, W * 0.03, R, '#1a1614');
    },
    near(g, W, H, fy) { g.fillStyle = '#0c0806'; g.fillRect(0, 0, W, Math.round(H * 0.05)); g.fillRect(Math.round(W * 0.97), 0, Math.round(W * 0.05), H); g.fillRect(-2, 0, Math.round(W * 0.035), H); },
    dy(g, W, H, fy, t) { const a = Math.sin(t * 1.4) * 0.35, px = W * 0.4, py = H * 0.11, l = H * 0.12, lx = px + Math.sin(a) * l, ly = py + Math.cos(a) * l; g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(lx, ly); g.stroke(); g.fillStyle = '#3a3a42'; g.fillRect(Math.round(lx - 3), Math.round(ly), 6, 2); g.fillStyle = '#ffe0a0'; g.fillRect(Math.round(lx - 2), Math.round(ly + 2), 4, 4); g.fillStyle = '#3a3a42'; g.fillRect(Math.round(lx - 3), Math.round(ly + 6), 6, 1); },
    fx(g, W, H, fy, t) { const R = seeded(31); for (let i = 0; i < 8; i++) { const x = R() * W, y = H * (0.12 + R() * 0.4), a = Math.sin(t * 2 + i * 2.3); sparkle(g, x, y, (a - 0.6) * 2.5, 'rgba(255,255,220,A)'); } },
    lights: (W, H, fy, t) => { const a = Math.sin(t * 1.4) * 0.35; return [{x: W * 0.4 + Math.sin(a) * H * 0.12, y: H * 0.11 + Math.cos(a) * H * 0.12 + 4, r: W * 0.48, h: '#ffd080', a: 0.3, s: 1}]; },
  },
  camp: { // 探検家のキャンプ（たき火）
    amb: 'rgba(6,4,10,.74)',
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#08060c', '#120e16', '#1a141c']); g.fillRect(0, 0, W, fy + 4); const R = seeded(36); for (let k = 0; k < 8; k++) stag(g, R() * W, fy + 2, fy * (0.2 + R() * 0.3), 5 + R() * 7, '#141018'); },
    mid(g, W, H, fy) { const R = seeded(48);
      floor3(g, W, H, fy, '#30262a', '#100c0e', R, 50, '#221a1e', 'rgba(255,200,140,.14)');
      ceil3(g, W, H * 0.1, H * 0.04, R, ROCK.d, 12, H * 0.16);
      const tx = W * 0.14, ty = fy + 6; shape(g, [[tx - W * 0.1, ty], [tx, ty - H * 0.22], [tx + W * 0.1, ty]], '#6a5a3a'); shape(g, [[tx - W * 0.02, ty], [tx, ty - H * 0.2], [tx + W * 0.03, ty]], '#1a120c'); shape(g, [[tx, ty - H * 0.22], [tx + W * 0.1, ty], [tx + W * 0.07, ty]], '#4e422a');
      const fx = W * 0.5, fyy = fy + (H - fy) * 0.25; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; oval(g, fx + Math.cos(a) * 9, fyy + Math.sin(a) * 3, 3, 2, '#4a4248'); }
      g.strokeStyle = '#3a2414'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx - 7, fyy + 1); g.lineTo(fx + 6, fyy - 3); g.moveTo(fx + 7, fyy + 1); g.lineTo(fx - 6, fyy - 3); g.stroke();
      for (const [x, y] of [[0.26, 0.15], [0.3, 0.2], [0.85, 0.3]]) { g.fillStyle = '#d8c8a0'; g.fillRect(Math.round(W * x), Math.round(fy + (H - fy) * y), 6, 4); g.fillStyle = '#8a7a5a'; g.fillRect(Math.round(W * x) + 1, Math.round(fy + (H - fy) * y) + 1, 4, 1); }
    },
    near(g, W, H, fy) { stag(g, W * 0.02, H + 2, H * 0.34, W * 0.06, '#050307'); stal(g, W * 0.9, -2, H * 0.32, W * 0.05, '#050307'); },
    dy(g, W, H, fy, t) { const fx = W * 0.5, fyy = fy + (H - fy) * 0.25; for (let k = 0; k < 3; k++) { const f = flick(t, k, 0.35); oval(g, fx + (k - 1) * 3, fyy - 3 * f, 3 * f, 6 * f, k === 1 ? '#ffb040' : '#ff6a20'); } oval(g, fx, fyy - 3, 2, 4 * flick(t, 5, 0.3), '#fff0a0'); },
    fx(g, W, H, fy, t) { const fx = W * 0.5, fyy = fy + (H - fy) * 0.25; for (let k = 0; k < 10; k++) { const p = (t * 0.5 + k / 10) % 1; g.fillStyle = `rgba(255,170,70,${(1 - p).toFixed(2)})`; g.fillRect(Math.round(fx + Math.sin(t * 2 + k * 2) * (3 + p * 10)), Math.round(fyy - 8 - p * H * 0.4), 1, 1); } },
    lights: (W, H, fy, t) => [{x: W * 0.5, y: fy + (H - fy) * 0.25 - 4, r: W * 0.55 * flick(t, 2, 0.1), h: '#ff9a40', a: 0.35, s: 1}],
  },
  crystal: { // 水晶の洞窟
    amb: 'rgba(6,4,18,.68)',
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#0a0618', '#160e2c', '#1e1438']); g.fillRect(0, 0, W, fy + 4); const R = seeded(57); for (let k = 0; k < 14; k++) crystal3(g, R() * W, fy + 2, fy * (0.15 + R() * 0.35), 3 + R() * 5, R() < 0.5 ? '#3a4a8a' : '#5a3a8a', (R() - 0.5) * 0.3); },
    mid(g, W, H, fy) { const R = seeded(66);
      floor3(g, W, H, fy, '#2a2240', '#0c0a18', R, 40, '#1e1830', 'rgba(170,220,255,.16)');
      ceil3(g, W, H * 0.08, H * 0.04, R, '#120c22', 8, H * 0.12);
      for (let k = 0; k < 7; k++) crystal3(g, W * (0.5 + (R() - 0.5) * 0.5), H * 0.09, -H * (0.06 + R() * 0.1), 2 + R() * 3, '#5aa8e8');
      for (const [x, y, h, w, c, l] of [[0.06, 0.95, 0.5, 0.05, '#4ad0f0', 0.15], [0.14, 0.8, 0.32, 0.035, '#8a6af0', -0.1], [0.92, 0.9, 0.46, 0.05, '#4ad0f0', -0.12], [0.84, 0.7, 0.25, 0.03, '#c86af0', 0.1], [0.45, 0.12, 0.1, 0.015, '#8a6af0', 0], [0.58, 0.1, 0.14, 0.02, '#4ad0f0', 0.1]]) crystal3(g, W * x, fy + (H - fy) * y, H * h, W * w, c, l);
    },
    near(g, W, H, fy) { crystal3(g, W * 0.01, H + 2, H * 0.4, W * 0.05, '#0e1030', 0.25); crystal3(g, W * 0.99, H + 4, H * 0.5, W * 0.06, '#0e1030', -0.2); },
    dy(g, W, H, fy, t) { },
    fx(g, W, H, fy, t) { const R = seeded(29); for (let i = 0; i < 14; i++) { const x = R() * W, y = H * (0.1 + R() * 0.8), a = Math.sin(t * 1.8 + i * 1.9); sparkle(g, x, y, (a - 0.55) * 2.2, 'rgba(210,240,255,A)'); } const s = (t * 0.12) % 1; beam(g, W * 0.06, fy + (H - fy) * 0.5, 2, W * (0.3 + s * 0.4), 0, W * 0.04, 'rgba(140,220,255,.12)'); },
    lights: (W, H, fy, t) => [[0.06, 0.6, '#5ad8ff'], [0.92, 0.58, '#5ad8ff'], [0.14, 0.62, '#a87aff'], [0.84, 0.5, '#ff7aff']].map(([x, y, h], i) => ({x: W * x, y: fy + (H - fy) * y - H * 0.18, r: W * 0.3 * (0.88 + 0.12 * Math.sin(t * 1.5 + i * 1.7)), h, a: 0.26, s: 0.75})),
  },
  lair: { // 竜の寝床（奥に海へぬける穴）
    amb: 'rgba(6,6,14,.64)',
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy, ['#0c0a14', '#18141e', '#201a22']); g.fillRect(0, 0, W, fy + 4);
      const ox = W * 0.78, oy = fy * 0.55; oval(g, ox, oy, W * 0.15, fy * 0.34, '#2a2a3a');
      g.fillStyle = lg(g, 0, oy - fy * 0.3, 0, oy + fy * 0.3, ['#8ad0ff', '#d8f0ff', '#3a8ad8', '#1a5aa8']); g.beginPath(); g.ellipse(ox, oy, W * 0.13, fy * 0.3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(ox - W * 0.13), Math.round(oy + fy * 0.02), Math.round(W * 0.26), 1);
      oval(g, ox - W * 0.05, oy - fy * 0.15, 5, 2, 'rgba(255,255,255,.9)'); oval(g, ox + W * 0.04, oy - fy * 0.2, 7, 2, 'rgba(255,255,255,.8)');
      const R = seeded(16); for (let k = 0; k < 10; k++) stag(g, R() * W, fy + 2, fy * (0.1 + R() * 0.25), 4 + R() * 8, '#181420');
    },
    mid(g, W, H, fy) { const R = seeded(95);
      floor3(g, W, H, fy, '#34302e', '#100e10', R, 45, '#262224', 'rgba(220,235,255,.14)');
      for (let k = 0; k < 60; k++) { const a = R() * Math.PI, rr = R(); oval(g, W * 0.72 + Math.cos(a) * W * 0.22 * rr, fy + 6 - Math.sin(a) * H * 0.08 * rr, 2.4, 1.3, R() < 0.8 ? '#c89a30' : '#f0d060'); }
      for (let k = 0; k < 5; k++) { const x = W * (0.1 + R() * 0.3), y = fy + (H - fy) * (0.3 + R() * 0.5); oval(g, x, y, 4, 1.4, '#d8d0c0'); oval(g, x + 4, y - 1, 1.6, 1.6, '#d8d0c0'); }
      ceil3(g, W, H * 0.07, H * 0.03, R, ROCK.d, 16, H * 0.2, 'rgba(200,230,255,.08)');
    },
    near(g, W, H, fy) { stal(g, W * 0.04, -2, H * 0.5, W * 0.07, '#04040a', 'rgba(200,230,255,.08)'); stal(g, W * 0.2, -2, H * 0.22, W * 0.03, '#04040a'); stag(g, W * 0.0, H + 2, H * 0.3, W * 0.08, '#04040a'); for (let k = 0; k < 5; k++) oval(g, W * (0.92 + k * 0.03), H - (k % 2) * 4, 8, 5, '#04040a'); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 2; i++) { const p = (t * 0.03 + i * 0.5) % 1, x = W * (0.7 + p * 0.16), y = fy * (0.4 + Math.sin(t * 2 + i) * 0.02); g.fillStyle = '#2a3a5a'; g.fillRect(Math.round(x - 2), Math.round(y), 2, 1); g.fillRect(Math.round(x), Math.round(y - 1), 2, 1); g.fillRect(Math.round(x + 2), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { beam(g, W * 0.78, fy * 0.55, W * 0.1, W * 0.35, H, W * 0.3, 'rgba(190,230,255,.2)'); motes(g, W, H, t, 24, 11, 'rgba(220,240,255,.6)', W * 0.3, W * 0.9, fy * 0.3, H); },
    lights: (W, H, fy, t) => [{x: W * 0.78, y: fy * 0.55, r: W * 0.7, h: '#cfeaff', a: 0.3, s: 1}],
  },
};
// 光の計算：暗やみの板に光の穴をあけて重ね、光の色を足す
let darkC = null;
function lightPass(g, W, H, amb, lights) {
  if (!darkC) darkC = document.createElement('canvas');
  if (darkC.width !== W || darkC.height !== H) { darkC.width = W; darkC.height = H; }
  const dg = darkC.getContext('2d'); dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H);
  const v = dg.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.2, W / 2, H * 0.55, Math.max(W, H) * 0.75); v.addColorStop(0, amb); v.addColorStop(1, 'rgba(2,1,6,.92)'); dg.fillStyle = v; dg.fillRect(0, 0, W, H);
  dg.globalCompositeOperation = 'destination-out';
  for (const L of lights) { const gr = dg.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, L.s).toFixed(2)})`); gr.addColorStop(0.45, `rgba(0,0,0,${(L.s * 0.55).toFixed(2)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = gr; dg.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  dg.globalCompositeOperation = 'source-over'; g.drawImage(darkC, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const L of lights) { if (!L.a) continue; const [r, gg, b] = hexRGB(L.h); glow(g, L.x, L.y, L.r * 0.6, `rgba(${r},${gg},${b},${L.a.toFixed(2)})`); }
  g.globalCompositeOperation = 'source-over';
}
const bg3Cache = {};
function bg3Layer(key, part, w, H) {
  const id = `${key}|${part}|${w}|${H}`; let c = bg3Cache[id];
  if (!c) { if (Object.keys(bg3Cache).length > 9) for (const k in bg3Cache) delete bg3Cache[k];
    c = bg3Cache[id] = document.createElement('canvas'); c.width = w; c.height = H; BG3[key][part](c.getContext('2d'), w, H, Math.round(H * 0.58)); if (part === 'far' && BG3[key].dof) soft5(c, BG3[key].dof); if (part === 'near' && BG3[key].ndof) soft5(c, BG3[key].ndof); }
  return c;
}
// cam：カメラのゆれ。奥は逆に少し、手前は大きく動く
function drawBg3(g, key, W, H, t, cam) {
  const B = BG3[key] || BG3.entrance, p = Math.ceil(W * 0.06), fy = Math.round(H * 0.58);
  g.drawImage(bg3Layer(key, 'far', W + p * 2, H), Math.round(-p - cam * 0.5), 0);
  g.drawImage(bg3Layer(key, 'mid', W, H), 0, 0); B.dy(g, W, H, fy, t);
}
function drawNear3(g, key, W, H, cam) { const p = Math.ceil(W * 0.06); g.drawImage(bg3Layer(key in BG3 ? key : 'entrance', 'near', W + p * 2, H), Math.round(-p + cam * 1.6), 0); }
// 光るもの（キャラが持っている明かり）：スプライトの中の場所、色、明るさの届く広さ
const GLOW3 = {hero3: [11.3, 42, '#ffc870', 0.42], kinoko: [24, 18, '#5af0ff', 0.4], mogura: [24, 11, '#fff0b0', 0.36], golem: [24, 10, '#7af0ff', 0.32], ryu: [14, 13, '#ffd23f', 0.18]};
// キャラを描いたあと：手前の岩 → 光の計算 → 光の粒 → キャラのふちの光
function post3(g, key, W, H, t, cam, ents) {
  const B = BG3[key] || BG3.entrance, fy = Math.round(H * 0.58);
  drawNear3(g, key, W, H, cam);
  const L = B.lights(W, H, fy, t).slice();
  for (const e of ents) L.push({x: e.x + e.s / 2, y: e.y + e.s * 0.45, r: e.s * 0.9, h: '#ffffff', a: 0, s: 0.5 * e.a, fill: 1});
  for (const e of ents) { const f = GLOW3[e.spr]; if (f && e.a > 0.05) L.push({x: e.x + f[0] / 48 * e.s, y: e.y + f[1] / 48 * e.s, r: W * f[3] * flick(t, e.spr.length, e.spr === 'hero3' ? 0.07 : 0.03), h: f[2], a: 0.2, s: 0.95 * e.a, own: e}); }
  lightPass(g, W, H, B.amb, L);
  g.globalCompositeOperation = 'lighter'; B.fx(g, W, H, fy, t); if (B.over) { g.globalCompositeOperation = 'source-over'; B.over(g, W, H, fy, t); g.globalCompositeOperation = 'lighter'; }
  for (const e of ents) {
    if (e.a <= 0.05) continue; let best = null, bw = 0; const cx = e.x + e.s / 2, cy = e.y + e.s / 2;
    for (const l of L) { if (l.own === e || l.fill) continue; const dd = Math.hypot(l.x - cx, l.y - cy), w = l.s * Math.max(0, 1 - dd / (l.r * 1.5)); if (w > bw) { bw = w; best = l; } }
    if (!best || bw < 0.04) continue;
    const dir = ((Math.round(Math.atan2(best.y - cy, best.x - cx) / (Math.PI / 4)) % 8) + 8) % 8;
    g.globalAlpha = Math.min(0.9, 0.25 + bw) * e.a; g.drawImage(rimSprite(e.spr, dir, best.h), Math.round(e.x), Math.round(e.y), e.s, e.s); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'source-over';
}

// ================= 第5章から：64ドット =================
// 形は細かく、目と口にも小さな光。ふちと影は shade3 で付ける。
const HSPR4 = {
  hero4(P) { // 勇者（海へ。ランタンをおき、貝のお守りをさげる）
    const g = P.g; g.save(); g.scale(4 / 3, 4 / 3);
    P.poly([[15, 22], [33, 22], [37, 42], [11, 42]], '#a8202a');
    P.rect(17, 35, 5, 8, '#1d3f8a'); P.rect(26, 35, 5, 8, '#1d3f8a');
    P.ell(19.3, 44.2, 4.6, 2.2, '#6a4228'); P.ell(28.8, 44.2, 4.6, 2.2, '#6a4228');
    P.box(14, 22, 20, 15, 6, '#2f6fe0'); P.dot(16, 25, 'rgba(255,255,255,.18)', 2, 8);
    P.rect(14, 32, 20, 3, '#7a4a22', 1); P.rect(22.5, 31.6, 3.4, 3.8, '#ffd23f'); P.dot(23.5, 32.6, '#8a6a10', 1.4, 1.8);
    P.poly([[19, 22], [24, 28.5], [29, 22]], '#fff7e6'); P.line(24, 28.5, 24, 31, '#1d3f8a', 0.8);
    P.ell(12.2, 28, 3.6, 6, '#2a62cc'); P.ell(11.4, 34.3, 3.3, 3.2, '#f2c39a');
    P.rect(37.4, 6, 3.4, 24, '#dfe6f0'); P.poly([[37.4, 6], [39.1, 1.8], [40.8, 6]], '#ffffff', 1); P.dot(38, 7.5, '#ffffff', 0.9, 21); P.dot(40, 8, '#a8b4c8', 0.8, 21);
    P.rect(33.5, 29, 11.2, 3, '#ffd23f'); P.rect(37.8, 32, 2.7, 6, '#7a4a22'); P.ell(39.1, 38.7, 1.7, 1.7, '#ffd23f');
    P.ell(35.6, 27, 3.6, 6, '#2a62cc'); P.ell(38.6, 31.8, 3.5, 3.3, '#f2c39a');
    P.ell(14.5, 16.5, 1.8, 2.6, '#e8b08a'); P.ell(33.5, 16.5, 1.8, 2.6, '#e8b08a');
    P.ell(24, 15.5, 9.8, 9.6, '#f2c39a');
    P.ell(24, 9, 11, 6, '#3a2416'); P.poly([[13, 9.5], [15.3, 2], [19, 6], [24, 0.6], [29, 6], [32.7, 2], [35, 9.5]], '#3a2416');
    P.poly([[14, 9], [13.6, 18], [17, 12.5]], '#3a2416'); P.poly([[34, 9], [34.4, 18], [31, 12.5]], '#3a2416');
    P.rect(12.8, 9.4, 22.4, 3.6, '#e8343a'); P.dot(13, 10, 'rgba(255,255,255,.35)', 22, 0.8);
    P.poly([[14, 10.5], [6, 6.5], [7.8, 12.5], [3.5, 17], [13.5, 13.5]], '#c8202a');
    g.restore();
    // 64ドットで足すこまかいところ
    for (const [x, y, l] of [[22, 3, 5], [28, 2.5, 6], [34, 3.5, 5], [40, 4, 4]]) P.line(x, y, x + 2.5, y + l, '#5a3a26', 0.7);
    for (const x of [24.2, 36.4]) { P.ell(x + 1.4, 20.3, 2.3, 3.2, '#1a1028', 1); P.ell(x + 1.9, 21.6, 1.1, 1.3, '#3a6ac0', 1); P.dot(x + 0.6, 18.6, '#ffffff', 1.4, 1.4); P.dot(x + 2.6, 22.6, '#a8c8f0', 0.8, 0.8); }
    P.line(23.4, 16.4, 28.4, 16.6, '#3a2416', 1); P.line(35.4, 16.6, 40.4, 16.4, '#3a2416', 1);
    P.ell(21.5, 26.2, 2.4, 1.1, 'rgba(255,110,110,.5)', 1); P.ell(42.5, 26.2, 2.4, 1.1, 'rgba(255,110,110,.5)', 1);
    P.poly([[29.5, 27.6], [34.5, 27.6], [32, 29.6]], '#9c4a3a', 1); P.dot(31, 28.2, '#e88a7a', 2, 0.8);
    P.line(25, 31.2, 32, 38.4, '#e8dcc0', 0.6); P.line(39, 31.2, 32, 38.4, '#e8dcc0', 0.6);
    P.poly([[29.4, 37.6], [34.6, 37.6], [33.6, 41.6], [30.4, 41.6]], '#ffc8b8'); for (const x of [30.6, 32, 33.4]) P.line(32, 37.8, x, 41.4, '#e08a8a', 0.4);
    P.line(24, 45, 25, 49, 'rgba(20,40,110,.5)', 0.7); P.line(39, 44, 38.4, 49, 'rgba(20,40,110,.5)', 0.7);
    P.dot(53.5, 10, '#ffffff', 0.8, 26); P.line(50, 7, 54.5, 3, 'rgba(255,255,255,.8)', 0.6);
  },
  kani(P) { // 浜辺のカニ（大きなハサミ）
    for (const s of [1, -1]) { const X = x => 32 + (x - 32) * s;
      for (const [a, b, c, d] of [[18, 46, 8, 50], [19, 49, 7, 55], [21, 51, 11, 59]]) { P.line(X(a), b, X(c), d, '#c8402a', 2.4); P.line(X(c), d, X(c) + (s > 0 ? -2 : 2), d + 3, '#a8301e', 1.8); }
      P.line(X(20), 40, X(12), 32, '#d84a30', 3.4); P.line(X(12), 32, X(11), 25, '#d84a30', 3.4);
      P.poly([[X(5), 25], [X(17), 23], [X(17), 16], [X(10), 7], [X(3), 12]], '#e85a36');
      P.poly([[X(13), 7.5], [X(19), 1.5], [X(21), 9], [X(16.5), 16]], '#e85a36');
      P.poly([[X(10), 8.5], [X(13.8), 9.2], [X(16), 15.5]], '#5a1a14', 1);
      for (const [x, y] of [[6, 13], [9, 11], [17, 5], [19, 7]]) P.dot(X(x), y, '#ffd0b0', 1, 1);
      P.dot(X(6), 16, 'rgba(255,240,220,.5)', 1.4, 6); }
    P.ell(32, 44, 19, 12, '#e0502e'); P.ell(32, 47.5, 14, 6, '#f08a60');
    for (const x of [21, 27, 37, 43]) P.ell(x, 39, 1.6, 1.2, '#f8a080');
    P.line(26, 34, 25, 27, '#c8402a', 2); P.line(38, 34, 39, 27, '#c8402a', 2);
    for (const x of [25, 39]) { P.ell(x, 25, 3.4, 3.6, '#ffffff'); P.ell(x + 0.4, 25.6, 2.1, 2.4, '#1a1028', 1); P.dot(x - 0.6, 24, '#ffffff', 1.2, 1.2); }
    P.poly([[29, 49], [35, 49], [32, 51.5]], '#7a1a14', 1);
    for (const [x, y, r] of [[37, 47, 1.6], [40, 44, 1.2], [42, 41, 0.9]]) { P.ell(x, y, r, r, 'rgba(220,250,255,.75)', 1); P.dot(x - r * 0.4, y - r * 0.5, '#ffffff', 0.7, 0.7); }
  },
  kamome(P) { // 港のカモメ（翼を半分ひろげる）
    P.line(28, 50, 27, 58, '#e8a040', 1.6); P.line(36, 50, 37, 58, '#e8a040', 1.6); P.line(24, 58.5, 30, 58.5, '#e8a040', 1.2); P.line(34, 58.5, 40, 58.5, '#e8a040', 1.2);
    for (const s of [1, -1]) { const X = x => 32 + (x - 32) * s;
      P.poly([[X(24), 30], [X(4), 18], [X(0), 24], [X(5), 26], [X(2), 31], [X(8), 32], [X(6), 37], [X(14), 37], [X(24), 42]], '#b8c4d0');
      P.poly([[X(4), 18], [X(0), 24], [X(5), 26], [X(2), 31], [X(8), 32], [X(9), 26]], '#2a2a34');
      for (const k of [0, 1, 2]) P.line(X(22 - k * 4), 32 + k, X(10 - k * 2), 27 + k * 3, 'rgba(90,100,120,.6)', 0.6); }
    P.ell(32, 40, 11, 12, '#f4f6f8'); P.ell(32, 44, 8, 7, '#ffffff');
    P.poly([[26, 48], [38, 48], [36, 54], [28, 54]], '#e8ecf0');
    P.ell(32, 22, 8.5, 8, '#f8f9fa');
    P.poly([[36, 21], [49, 23], [47.5, 25.4], [36, 25]], '#f0c030'); P.ell(44.5, 24.6, 1.4, 1.1, '#e83a2a', 1); P.line(37, 23.4, 48, 24, '#b88a20', 0.5);
    P.ell(34, 19.5, 2.2, 2.4, '#fff2c0'); P.ell(34.4, 19.8, 1.3, 1.6, '#1a1028', 1); P.dot(33.6, 18.6, '#ffffff', 0.9, 0.9);
    P.line(31, 16.8, 36.5, 17.8, '#7a8090', 0.8);
  },
  yadokari(P) { // 磯のヤドカリ（大きな巻き貝の家）
    P.ell(36, 33, 20, 20, '#d8a888');
    for (let k = 0; k < 4; k++) { const r = 17 - k * 4.4; g4arc(P.g, 37 + k * 0.8, 32 - k * 0.6, r, '#9a6a5a', 1.6); }
    P.ell(40, 30, 3.4, 3.4, '#f4d4c0'); P.ell(29, 22, 6, 3, 'rgba(255,240,230,.55)', 1);
    for (const [x, y] of [[22, 42], [46, 18], [52, 36], [30, 49], [24, 28]]) P.ell(x, y, 1.8, 1.8, '#f0c8b0');
    P.ell(20, 47, 11, 8, '#d0442e');
    for (const [a, b, c, d] of [[14, 50, 7, 56], [18, 52, 13, 59], [23, 52, 21, 59]]) { P.line(a, b, c, d, '#c03a28', 2.2); }
    P.line(14, 44, 8, 38, '#d0442e', 3); P.poly([[3, 40], [13, 38], [11, 30], [4, 31]], '#e05a3a'); P.line(4, 35, 10, 34, '#7a1e14', 0.8);
    P.line(17, 40, 15, 32, '#c03a28', 1.6); P.line(22, 40, 23, 32, '#c03a28', 1.6);
    for (const x of [15, 23]) { P.ell(x, 30.5, 2.6, 2.8, '#ffffff'); P.ell(x + 0.3, 31, 1.6, 1.9, '#1a1028', 1); P.dot(x - 0.6, 29.6, '#ffffff', 1, 1); }
    P.dot(16, 50, '#7a1e14', 4, 1);
  },
  umigame(P) { // 年老いたウミガメ
    P.poly([[12, 44], [1, 52], [4, 56], [16, 52]], '#8aa070'); P.poly([[52, 44], [63, 52], [60, 56], [48, 52]], '#8aa070');
    P.poly([[16, 52], [11, 59], [18, 59], [22, 54]], '#7a9060'); P.poly([[48, 52], [53, 59], [46, 59], [42, 54]], '#7a9060');
    P.ell(34, 42, 23, 15, '#4a7a4a'); P.ell(34, 51, 21, 5, '#d8c890', 1);
    const hex = (x, y, r, c) => P.poly([0, 1, 2, 3, 4, 5].map(k => [x + Math.cos(k * Math.PI / 3) * r, y + Math.sin(k * Math.PI / 3) * r * 0.75]), c);
    for (const [x, y, r] of [[34, 36, 6], [24, 40, 5], [44, 40, 5], [29, 47, 4.4], [39, 47, 4.4], [18, 46, 3.6], [50, 46, 3.6], [34, 28.5, 4.2]]) hex(x, y, r, '#6a9a5a');
    for (const [x, y] of [[46, 32], [50, 35], [22, 33]]) { P.ell(x, y, 1.8, 1.5, '#e0dccc'); P.dot(x - 0.4, y - 0.6, '#a8a498', 0.8, 0.8); }
    P.ell(10, 36, 9, 7.5, '#9ab07a'); P.ell(8, 39.5, 5, 3, '#a8bc88');
    P.ell(6.5, 34.5, 2.4, 2.2, '#2a2a20', 1); P.dot(5.6, 33.6, '#ffffff', 0.9, 0.9); P.line(3.5, 32, 9.5, 32.6, '#6a7a50', 0.9); P.line(4.5, 37.5, 9, 37.8, '#6a7a50', 0.6);
    P.line(2.5, 40.2, 8.5, 41.2, '#4a5a38', 0.9);
    for (const [x, y] of [[11, 31], [14, 34], [13, 39]]) P.line(x, y, x + 2.5, y + 0.5, 'rgba(90,100,60,.6)', 0.5);
  },
  kurage(P) { // クラゲ（すきとおる笠、ゆらゆらの足）
    for (let k = 0; k < 7; k++) { const x0 = 18 + k * 4.6, ph = k * 1.3; let px = x0, py = 32; for (let s = 1; s <= 12; s++) { const x = x0 + Math.sin(s * 0.7 + ph) * 3, y = 32 + s * 2.3; P.line(px, py, x, y, k % 2 ? '#e0a8e8' : '#b8d8f8', s < 6 ? 1.4 : 0.9); px = x; py = y; } }
    for (const [x, s] of [[26, 1], [38, -1]]) { let px = x, py = 32; for (let k = 1; k <= 8; k++) { const xx = x + Math.sin(k * 0.6) * 4 * s, y = 32 + k * 2.6; P.line(px, py, xx, y, '#f0c0d8', 2.6); px = xx; py = y; } }
    P.ell(32, 22, 19, 14, '#c8d8f8'); P.rect(13, 22, 38, 9, '#c8d8f8', 1);
    P.ell(32, 31, 19, 2.6, '#a8b8e8', 1); for (let k = 0; k < 9; k++) P.ell(15 + k * 4.25, 31.5, 2.2, 1.6, '#e0e8ff', 1);
    for (const [x, y] of [[26, 19], [38, 19], [32, 14], [32, 24]]) P.ell(x, y, 3.4, 3, 'rgba(230,140,220,.75)', 1);
    P.ell(24, 13, 5, 3, 'rgba(255,255,255,.7)', 1); P.dot(21, 12, '#ffffff', 2, 1.2);
    P.ell(27, 26.5, 1.4, 1.8, '#3a3a6a', 1); P.ell(37, 26.5, 1.4, 1.8, '#3a3a6a', 1); P.dot(26.6, 25.8, '#ffffff', 0.7, 0.7); P.dot(36.6, 25.8, '#ffffff', 0.7, 0.7);
    P.line(30, 29, 34, 29, '#6a5aa0', 0.6);
  },
  gaikotsu(P) { // 沈没船のガイコツ船長
    P.line(27, 50, 26, 58, '#e8e2cc', 2.2); P.line(37, 50, 38, 58, '#e8e2cc', 2.2); P.ell(25, 59, 3.4, 1.4, '#3a2a20'); P.ell(39, 59, 3.4, 1.4, '#3a2a20');
    P.poly([[20, 30], [44, 30], [47, 54], [40, 51], [36, 55], [32, 51], [27, 55], [23, 51], [17, 54]], '#8a1e28');
    P.poly([[26, 30], [38, 30], [36, 50], [28, 50]], '#2a1a1e'); for (let y = 33; y < 48; y += 3) P.line(28, y, 36, y, '#e8e2cc', 1.2); P.line(32, 31, 32, 49, '#d8d2bc', 1);
    for (const y of [36, 42]) { P.ell(22.5, y, 1.1, 1.1, '#ffd23f'); P.ell(41.5, y, 1.1, 1.1, '#ffd23f'); }
    P.ell(16, 37, 3.4, 7, '#8a1e28'); P.line(15, 43, 14, 49, '#e8e2cc', 1.6); P.ell(14, 50, 2, 1.8, '#e8e2cc');
    P.ell(48, 37, 3.4, 7, '#8a1e28'); P.line(49, 43, 50, 46, '#e8e2cc', 1.6);
    P.line(50, 46, 58, 24, '#c8d0d8', 2.4); P.line(50.6, 46, 58.6, 24, '#ffffff', 0.6); P.rect(46, 44.5, 8, 2.4, '#b8862a'); P.ell(50, 48.5, 2, 2, '#b8862a');
    P.ell(32, 20, 10, 10, '#f0ead4'); P.poly([[25, 25], [39, 25], [37, 31], [27, 31]], '#e8e2cc');
    for (const x of [27.5, 36.5]) { P.ell(x, 20, 3.3, 3.6, '#1a1218', 1); P.ell(x, 20.4, 1.3, 1.3, '#5af0c8', 1); }
    P.poly([[31, 24], [33, 24], [32, 26.4]], '#1a1218', 1); for (let k = 0; k < 5; k++) P.dot(27.5 + k * 2, 28, '#3a2a28', 0.6, 2.6); P.line(27, 28, 37, 28, '#3a2a28', 0.5);
    P.poly([[16, 12], [48, 12], [44, 6], [32, 9], [20, 6]], '#1e1a24'); P.poly([[18, 12.5], [46, 12.5], [42, 15], [22, 15]], '#2a2430');
    P.line(17, 11.6, 47, 11.6, '#c8a040', 0.8); P.ell(32, 8.8, 2.2, 2, '#f0ead4'); P.line(29.6, 11.4, 34.4, 6.6, '#f0ead4', 0.7); P.line(29.6, 6.6, 34.4, 11.4, '#f0ead4', 0.7);
    for (const [x, y] of [[23, 33], [41, 47], [20, 50]]) P.dot(x, y, '#4a0e14', 2, 1.4);
  },
  ankou(P) { // チョウチンアンコウ（頭の上のあかり）
    P.line(30, 20, 34, 8, '#3a3a52', 1.4); P.line(34, 8, 42, 5, '#3a3a52', 1.4); P.ell(44, 6, 4, 4, '#fff6b0'); P.ell(43, 5, 1.6, 1.6, '#ffffff', 1);
    P.poly([[54, 38], [64, 28], [62, 40], [64, 52]], '#2c2c44');
    P.ell(32, 39, 25, 18, '#3a3a5a'); P.ell(32, 47, 20, 8, '#4a4a6a');
    for (const [x, y] of [[20, 30], [40, 27], [48, 40], [28, 52]]) P.dot(x, y, 'rgba(120,130,180,.5)', 2, 1);
    P.poly([[8, 36], [30, 38], [50, 44], [30, 56], [10, 50]], '#1a0e1e');
    P.poly([[10, 50], [30, 56], [20, 59], [9, 55]], '#3a3a5a');
    for (let k = 0; k < 8; k++) { const x = 11 + k * 4.6; P.poly([[x, 38.5 + k * 0.4], [x + 2.4, 38.5 + k * 0.4], [x + 1.2, 43 + k * 0.3]], '#f0ece0', 1); }
    for (let k = 0; k < 6; k++) { const x = 13 + k * 5; P.poly([[x, 53 - k * 0.2], [x + 2.4, 53 - k * 0.2], [x + 1.2, 49.4 - k * 0.2]], '#f0ece0', 1); }
    P.ell(36, 28, 4.6, 4.6, '#f0f0d0'); P.ell(36.6, 28.4, 2.6, 2.6, '#1a1028', 1); P.dot(35, 26.6, '#ffffff', 1.4, 1.4);
    P.poly([[22, 46], [14, 60], [26, 54]], '#2c2c44'); P.poly([[42, 52], [46, 61], [50, 52]], '#2c2c44');
  },
  iruka(P) { // イルカ（はねる）
    P.poly([[50, 40], [62, 44], [60, 34]], '#5a8ab8'); P.poly([[50, 40], [60, 50], [62, 44]], '#4a7aa8');
    P.ell(36, 32, 19, 12, '#6a9ac8'); P.ell(34, 37, 15, 6, '#e8f0f8', 1);
    P.ell(20, 29, 10, 8.5, '#78a8d4'); P.ell(18, 33, 7, 3.4, '#eef4fa', 1);
    P.poly([[10, 30], [2, 33], [3, 35.5], [12, 34.5]], '#78a8d4'); P.line(3, 34.2, 11, 33, '#3a5a80', 0.6);
    P.ell(16, 27, 2, 2.2, '#1a1028', 1); P.dot(15.2, 26, '#ffffff', 0.9, 0.9); P.line(14, 24.6, 18, 24.2, '#4a6a90', 0.5);
    P.poly([[34, 21], [42, 11], [44, 22]], '#5a8ab8');
    P.poly([[30, 40], [24, 50], [34, 44]], '#5a8ab8');
    P.ell(30, 25, 9, 2.2, 'rgba(255,255,255,.5)', 1);
    for (const [x, y, r] of [[8, 46, 1.6], [12, 51, 1.2], [54, 54, 1.8], [46, 56, 1.1]]) P.ell(x, y, r, r, 'rgba(200,240,255,.85)', 1);
  },
  todai(P) { // 灯台守のおばあさん（黄色い雨がっぱ）
    P.ell(26, 58, 4.4, 2, '#2a2a30'); P.ell(38, 58, 4.4, 2, '#2a2a30');
    P.poly([[22, 30], [42, 30], [47, 57], [17, 57]], '#f0c020'); P.line(32, 31, 32, 56, '#c89a10', 0.8);
    for (const y of [36, 42, 48]) P.ell(33.6, y, 0.9, 0.9, '#6a5010');
    P.ell(18, 40, 4, 8, '#e8b818'); P.ell(17.6, 48, 3, 3, '#e8c8a8');
    P.ell(46, 38, 4, 7, '#e8b818'); P.ell(48, 44.5, 3, 3, '#e8c8a8');
    P.line(48, 44, 49, 37, '#4a3a2a', 0.9); P.box(45, 44, 8, 10, 1.4, '#3a3a40'); P.box(46.4, 45.6, 5.2, 6.6, 1, '#fff0a0'); P.ell(49, 49, 1.6, 2.2, '#ffffff', 1);
    P.ell(32, 21, 9, 9.5, '#e8c8a8');
    P.ell(32, 13.5, 10, 5.5, '#d8d8e0'); P.ell(32, 7.5, 4.6, 4, '#e0e0e8'); P.dot(30, 6, '#ffffff', 2, 1);
    P.poly([[22, 15], [21.6, 22], [25, 17]], '#d8d8e0'); P.poly([[42, 15], [42.4, 22], [39, 17]], '#d8d8e0');
    for (const x of [28, 36]) { P.ell(x, 20.5, 3.3, 3, 'rgba(255,255,255,.35)', 1); P.ell(x, 20.8, 1.2, 1.3, '#2a2028', 1); }
    P.line(31.3, 20.4, 32.7, 20.4, '#6a6a70', 0.7); P.line(24.7, 20, 22.8, 19.4, '#6a6a70', 0.6); P.line(39.3, 20, 41.2, 19.4, '#6a6a70', 0.6);
    P.ell(25, 24.5, 1.8, 1, 'rgba(240,120,120,.5)', 1); P.ell(39, 24.5, 1.8, 1, 'rgba(240,120,120,.5)', 1);
    P.line(29.6, 26, 34.4, 26, '#9a5a4a', 0.9); P.line(29, 25.2, 29.6, 26, '#9a5a4a', 0.6); P.line(35, 25.2, 34.4, 26, '#9a5a4a', 0.6);
    P.line(25, 23, 26.6, 24, 'rgba(160,110,90,.6)', 0.5); P.line(39, 23, 37.4, 24, 'rgba(160,110,90,.6)', 0.5);
  },
  tako(P) { // 嵐の大ダコ
    const arm = (pts, w) => { for (let k = 1; k < pts.length; k++) P.line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], '#a8303e', w * (1 - k / pts.length * 0.6)); for (let k = 1; k < pts.length - 1; k++) P.ell(pts[k][0], pts[k][1] + w * 0.25, w * 0.2, w * 0.16, '#f0b0a8', 1); };
    arm([[14, 44], [6, 48], [2, 40], [5, 32], [10, 30]], 5);
    arm([[50, 44], [58, 48], [62, 40], [59, 32], [54, 31]], 5);
    arm([[18, 48], [12, 56], [5, 59], [1, 56]], 5.4); arm([[46, 48], [52, 56], [59, 59], [63, 56]], 5.4);
    arm([[25, 50], [22, 58], [16, 61]], 5.4); arm([[39, 50], [42, 58], [48, 61]], 5.4); arm([[30, 51], [30, 60]], 5); arm([[34, 51], [35, 60]], 5);
    P.ell(32, 42, 15, 9, '#b8344a');
    P.ell(32, 22, 20, 19, '#c83a50');
    for (const [x, y, r] of [[22, 12, 2.4], [40, 9, 1.8], [44, 22, 2], [18, 26, 1.6], [30, 6, 1.4]]) P.ell(x, y, r, r * 0.8, '#e06a78', 1);
    P.ell(25, 10, 6, 3.6, 'rgba(255,220,220,.45)', 1);
    for (const x of [23.5, 40.5]) { P.ell(x, 33, 5.6, 5, '#fff4d8'); P.ell(x, 33.6, 3.6, 3.2, '#f0b020', 1); P.rect(x - 2.6, 33, 5.2, 1.3, '#1a1018', 1); P.dot(x - 2, 31, '#ffffff', 1.6, 1.4); }
    P.line(17, 26.6, 28, 29, '#7a1828', 1.6); P.line(47, 26.6, 36, 29, '#7a1828', 1.6);
    P.ell(32, 41, 3.4, 2.6, '#7a1828'); P.ell(32, 41, 1.8, 1.4, '#3a0a14', 1);
  },
};
// 巻き貝の線（半円をつないだうず）
function g4arc(g, x, y, r, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, Math.PI * 0.75, Math.PI * 2.35); g.stroke(); }

// ================= 第5章から：海（64ドット・うつりこみ・光のゆらぎ・色の調子） =================
function cloud4(g, x, y, w, col, hc) { // ふわっとした雲（下は平ら）
  const R = seeded(Math.round(x * 7 + y * 13) + 5);
  for (let k = 0; k < 7; k++) { const u = k / 6 - 0.5; oval(g, x + u * w * 0.9, y - Math.cos(u * Math.PI) * w * 0.1 * (0.7 + R() * 0.6), w * (0.15 + R() * 0.08), w * (0.09 + R() * 0.05), col); }
  oval(g, x, y + w * 0.03, w * 0.52, w * 0.05, col);
  if (hc) for (let k = 0; k < 4; k++) { const u = k / 3 - 0.6; oval(g, x + u * w * 0.7, y - w * 0.12 - Math.cos(u * Math.PI) * w * 0.05, w * 0.1, w * 0.045, hc); }
}
function sea4(g, W, y0, y1, cols, R, n, glint) { // 水平線から手前へ。遠くは細く、近くは長い波の線
  g.fillStyle = lg(g, 0, y0, 0, y1, cols); g.fillRect(0, y0, W, y1 - y0 + 1);
  for (let i = 0; i < n; i++) { const q = R() ** 1.7, y = Math.round(y0 + (y1 - y0) * q), l = 2 + q * W * 0.06 * (0.4 + R()); g.fillStyle = glint; g.fillRect(Math.round(R() * W), y, Math.round(l), 1); }
}
function sand4(g, W, y0, H, top, bot, R, n, dc, lc) { // 砂浜：粒と風もん
  g.fillStyle = lg(g, 0, y0, 0, H, [top, bot]); g.fillRect(0, y0, W, H - y0);
  for (let i = 0; i < n; i++) { const q = R(), y = y0 + (H - y0) * q ** 0.8, x = R() * W; g.fillStyle = R() < 0.5 ? dc : lc; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  g.strokeStyle = dc; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = y0 + (H - y0) * (0.25 + i * 0.09), a = 2 + i; g.beginPath(); for (let x = 0; x <= W; x += 4) { const yy = y + Math.sin(x * 0.04 + i * 1.7) * a * 0.5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.globalAlpha = 0.25; g.stroke(); g.globalAlpha = 1; }
}
function shell4(g, x, y, s, col) { shape(g, [[x - s, y], [x, y - s * 1.2], [x + s, y]], col); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(x - s * 0.3), Math.round(y - s * 0.6), 1, 1); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(x - s), Math.round(y), Math.round(s * 2), 1); }
function star4(g, x, y, r, col) { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.42 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6]); } shape(g, p, col); }
function palm4(g, x, yb, h, dir, col, lc) { // ヤシの木（手前の影絵）
  g.strokeStyle = col; g.lineCap = 'round'; let px = x, py = yb;
  for (let k = 1; k <= 12; k++) { const q = k / 12, nx = x + dir * h * 0.35 * q * q, ny = yb - h * q; g.lineWidth = Math.max(2, h * 0.07 * (1 - q * 0.5)); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; }
  for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.05 + k * 0.15), L = h * (0.5 + (k % 3) * 0.08); let qx = px, qy = py; g.lineWidth = 2;
    for (let s = 1; s <= 10; s++) { const u = s / 10, nx = px + Math.cos(a) * L * u, ny = py + Math.sin(a) * L * u + L * 0.45 * u * u; g.strokeStyle = col; g.beginPath(); g.moveTo(qx, qy); g.lineTo(nx, ny); g.stroke(); shape(g, [[nx, ny], [nx + Math.cos(a + 1.2) * 5 * (1 - u * 0.5), ny + 5], [qx, qy]], col); qx = nx; qy = ny; } }
  if (lc) { oval(g, px - 3, py + 3, 3, 3, lc); oval(g, px + 3, py + 4, 3, 3, lc); }
  g.lineCap = 'butt';
}
function boards4(g, W, y0, H, top, bot, gap, R, hl) { // 甲板・桟橋の板（奥へすぼまる）
  g.fillStyle = lg(g, 0, y0, 0, H, [top, bot]); g.fillRect(0, y0, W, H - y0);
  g.strokeStyle = gap; g.lineWidth = 1; const vx = W * 0.5;
  for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(vx + k * W * 0.02, y0); g.lineTo(vx + k * W * 0.12, H); g.stroke(); }
  for (let k = 0; k < 7; k++) { const y = Math.round(y0 + (H - y0) * (k / 7) ** 1.5); g.fillStyle = gap; g.fillRect(0, y, W, 1); }
  for (let i = 0; i < 40; i++) { g.fillStyle = hl; g.fillRect(Math.round(R() * W), Math.round(y0 + (H - y0) * R()), Math.round(2 + R() * 8), 1); }
}
function rail4(g, W, y, col, hc) { g.fillStyle = col; g.fillRect(0, y, W, 3); if (hc) { g.fillStyle = hc; g.fillRect(0, y, W, 1); } for (let x = 6; x < W; x += Math.round(W * 0.09)) g.fillRect(x, y, 3, Math.round(W)); }
function rock4(g, x, yb, w, h, col, hc, dc) { // 磯の岩（光の当たる面と影）
  shape(g, [[x - w, yb], [x - w * 0.8, yb - h * 0.6], [x - w * 0.3, yb - h], [x + w * 0.4, yb - h * 0.85], [x + w, yb - h * 0.3], [x + w, yb]], col);
  if (hc) shape(g, [[x - w * 0.75, yb - h * 0.55], [x - w * 0.3, yb - h * 0.95], [x + w * 0.1, yb - h * 0.88], [x - w * 0.2, yb - h * 0.5]], hc);
  if (dc) shape(g, [[x + w * 0.2, yb], [x + w * 0.45, yb - h * 0.7], [x + w, yb - h * 0.3], [x + w, yb]], dc);
}
function weed4(g, x, yb, h, col, t, n = 3) { g.strokeStyle = col; g.lineWidth = 2; for (let k = 0; k < n; k++) { let px = x + k * 3, py = yb; g.beginPath(); g.moveTo(px, py); for (let s = 1; s <= 8; s++) { const u = s / 8; px = x + k * 3 + Math.sin(u * 3 + k + t * 1.4) * 3 * u; py = yb - h * u * (0.8 + k * 0.1); g.lineTo(px, py); } g.stroke(); } }
function coral4(g, x, yb, s, col, hc) { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.42, L = s * (0.7 + (k % 2) * 0.35); g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.14); g.beginPath(); g.moveTo(x, yb); const mx = x + Math.cos(a) * L * 0.5, my = yb + Math.sin(a) * L * 0.5; g.lineTo(mx, my); g.lineTo(x + Math.cos(a) * L, yb + Math.sin(a) * L); g.stroke(); oval(g, x + Math.cos(a) * L, yb + Math.sin(a) * L, s * 0.1, s * 0.1, hc || col); } }
function ripples4(g, W, y0, y1, t, n, seed, col) { // 水面のきらめき（動く）
  const R = seeded(seed);
  for (let i = 0; i < n; i++) { const q = R() ** 1.4, y = Math.round(y0 + (y1 - y0) * q), sp = 3 + R() * 6, x = ((R() * W + t * sp * (R() < 0.5 ? 1 : -1)) % W + W) % W, l = Math.round(1 + q * W * 0.03 * (0.5 + R())), a = 0.5 + 0.5 * Math.sin(t * (1.5 + R() * 2) + i);
    if (a < 0.25) continue; g.fillStyle = col.replace('A', (a * (0.4 + q * 0.6)).toFixed(2)); g.fillRect(Math.round(x), y, l, 1); }
}
function foam4(g, W, y, t, amp, col) { // 打ちよせる波の泡
  const p = Math.sin(t * 0.7) * amp, yy = y + p;
  g.fillStyle = col.replace('A', '0.18'); g.fillRect(0, Math.round(yy) - 2, W, Math.round(amp * 2 + 4) + Math.round(-p));
  g.strokeStyle = col.replace('A', '0.85'); g.lineWidth = 1.5; g.beginPath();
  for (let x = 0; x <= W; x += 3) { const v = yy + Math.sin(x * 0.05 + t * 1.2) * 1.6 + Math.sin(x * 0.13 - t) * 0.8; x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke();
  const R = seeded(77); g.fillStyle = col.replace('A', '0.7'); for (let i = 0; i < 60; i++) { const x = R() * W, d = R() * 4; g.fillRect(Math.round(x), Math.round(yy + 1 + d), 1, 1); }
}
function caustic4(g, W, y0, y1, t, col) { // 水の底でゆれる光のあみ目
  g.strokeStyle = col; g.lineWidth = 1;
  for (let k = 0; k < 14; k++) { const yb = y0 + (y1 - y0) * (k / 14), sc = 0.4 + (k / 14) * 0.9; g.beginPath();
    for (let x = -4; x <= W + 4; x += 4) { const yy = yb + (Math.sin(x * 0.045 / sc + t * 1.1 + k * 2.1) + Math.sin(x * 0.11 / sc - t * 0.8 + k)) * 3 * sc; x > -4 ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
  for (let k = 0; k < 10; k++) { const xb = W * (k / 10), sc = 1; g.beginPath();
    for (let y = y0; y <= y1; y += 4) { const xx = xb + (Math.sin(y * 0.09 + t * 0.9 + k * 1.7) + Math.sin(y * 0.05 - t * 1.3 + k)) * 6 * sc; y > y0 ? g.lineTo(xx, y) : g.moveTo(xx, y); } g.stroke(); }
}
function rays4(g, W, H, x, t, n, col, spread) { // 水面から下りる光の筋
  for (let k = 0; k < n; k++) { const a = Math.sin(t * 0.4 + k * 1.9) * 0.5 + 0.5, x0 = x + (k - n / 2) * W * 0.09 + Math.sin(t * 0.3 + k) * W * 0.02; beam(g, x0, -2, W * 0.015, x0 + spread * W, H, W * (0.05 + (k % 3) * 0.02), col.replace('A', (0.05 + a * 0.12).toFixed(3))); }
}
function bubbles4(g, x, y0, y1, t, n, seed, col) { const R = seeded(seed); g.fillStyle = col; for (let i = 0; i < n; i++) { const sp = 8 + R() * 14, h = y0 - y1, q = ((t * sp + R() * h) % h), yy = y0 - q, xx = x + (R() - 0.5) * 20 + Math.sin(t * 2 + i) * 2, r = R() < 0.3 ? 2 : 1; g.fillRect(Math.round(xx), Math.round(yy), r, r); if (r > 1) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(Math.round(xx), Math.round(yy), 1, 1); g.fillStyle = col; } } }
function fish4(g, x, y, s, col, dir) { shape(g, [[x - s * dir, y], [x, y - s * 0.35], [x + s * 0.7 * dir, y], [x, y + s * 0.35]], col); shape(g, [[x + s * 0.6 * dir, y], [x + s * dir, y - s * 0.35], [x + s * dir, y + s * 0.35]], col); }
function hull4(g, x, y, w, h, col, hc) { shape(g, [[x - w, y], [x + w, y], [x + w * 0.8, y + h], [x - w * 0.85, y + h]], col); if (hc) g.fillStyle = hc, g.fillRect(Math.round(x - w), Math.round(y), Math.round(w * 2), 1); }

const BG4 = {
  beach: { // 朝の浜辺：左上から朝日
    wet: 0.38, sun: [0.16, 0.1], grade: {mul: ['#fff4e6', '#f4f0ff'], add: 'rgba(255,200,140,.05)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.62);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#5a9ae8', '#8ec0f2', '#d6e6f4', '#ffe0c0']); g.fillRect(0, 0, W, hy + 1);
      glow(g, W * 0.16, fy * 0.1, W * 0.45, 'rgba(255,240,200,.55)'); oval(g, W * 0.16, fy * 0.1, W * 0.035, W * 0.035, '#fffbea');
      cloud4(g, W * 0.48, fy * 0.2, W * 0.26, '#f6f2f0', '#fffcf4'); cloud4(g, W * 0.82, fy * 0.33, W * 0.18, '#ece4ea'); cloud4(g, W * 0.68, fy * 0.5, W * 0.1, '#f4dcd0');
      shape(g, [[W * 0.62, hy], [W * 0.7, hy - fy * 0.05], [W * 0.8, hy - fy * 0.07], [W * 0.95, hy - fy * 0.03], [W, hy]], '#7a9ab0');
      sea4(g, W, hy, fy + 2, ['#3a7ac8', '#2a8ac8', '#3aa8c8'], seeded(21), 120, 'rgba(220,245,255,.55)');
      glow(g, W * 0.16, hy + 2, W * 0.12, 'rgba(255,240,200,.4)');
    },
    mid(g, W, H, fy) { const R = seeded(33), sy = Math.round(fy + (H - fy) * 0.08);
      g.fillStyle = lg(g, 0, fy, 0, sy + 6, ['#5ab8c8', '#a8d8d0']); g.fillRect(0, fy, W, sy - fy + 6);
      sand4(g, W, sy, H, '#c8b498', '#e8d0a8', R, 900, 'rgba(150,120,80,.6)', 'rgba(255,250,235,.7)');
      g.fillStyle = lg(g, 0, sy, 0, sy + (H - sy) * 0.55, ['rgba(110,150,170,.55)', 'rgba(150,170,170,.25)', 'rgba(0,0,0,0)']); g.fillRect(0, sy, W, (H - sy) * 0.55);
      for (const [x, y, s, c] of [[0.1, 0.6, 3, '#f8e0e8'], [0.42, 0.82, 2.5, '#fff0d8'], [0.88, 0.7, 3, '#f0d0c0'], [0.55, 0.45, 2, '#ffe8f0']]) shell4(g, W * x, sy + (H - sy) * y, s, c);
      star4(g, W * 0.92, sy + (H - sy) * 0.9, 5, '#f08a50');
    },
    near(g, W, H, fy) { palm4(g, W * 0.04, H + 4, H * 0.7, 1, '#1a3a30', '#2a2018'); palm4(g, W * 1.0, H + 4, H * 0.5, -1, '#16322a'); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.62); ripples4(g, W, hy, fy, t, 60, 9, 'rgba(255,250,230,A)'); foam4(g, W, fy + (H - fy) * 0.08, t, 3, 'rgba(255,255,255,A)'); },
    fx(g, W, H, fy, t) { beam(g, W * 0.16, 0, W * 0.04, W * 0.4, H, W * 0.2, 'rgba(255,235,190,.1)'); for (let i = 0; i < 6; i++) sparkle(g, W * (0.1 + ((i * 0.37) % 0.6)), fy * 0.62 + 4 + (i % 3) * 6, Math.sin(t * 2.3 + i * 2) * 1.4 - 0.4, 'rgba(255,255,240,A)'); },
    lights: (W, H, fy) => [{x: W * 0.16, y: fy * 0.1, r: W * 2.5, h: '#ffe0a8', a: 0, s: 0.42}],
  },
  harbor: { // 港：桟橋と小舟、空にカモメ
    sun: [0.8, 0.08], grade: {mul: ['#f4f8ff', '#fff6ea'], add: 'rgba(160,200,255,.04)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.55);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#4a8ae0', '#7ab4ee', '#c8e0f4']); g.fillRect(0, 0, W, hy + 1);
      glow(g, W * 0.8, fy * 0.08, W * 0.35, 'rgba(255,250,220,.5)');
      cloud4(g, W * 0.25, fy * 0.18, W * 0.22, '#eef4fa', '#ffffff'); cloud4(g, W * 0.6, fy * 0.3, W * 0.14, '#e4eef8');
      shape(g, [[0, hy + 1], [0, hy - fy * 0.05], [W * 0.3, hy - fy * 0.06], [W * 0.6, hy - fy * 0.04], [W, hy - fy * 0.07], [W, hy + 1]], '#6a8a5a'); g.fillStyle = 'rgba(255,255,230,.25)'; g.fillRect(0, Math.round(hy - fy * 0.02), W, 1); const R = seeded(5); for (let k = 0; k < 9; k++) { const x = W * (0.02 + k * 0.11), h = fy * (0.06 + R() * 0.1), w = W * (0.04 + R() * 0.04); g.fillStyle = ['#d8d0c8', '#c8b8a8', '#e8e0d8'][k % 3]; g.fillRect(Math.round(x), Math.round(hy - h), Math.round(w), Math.round(h)); g.fillStyle = '#a84a3a'; shape(g, [[x - 2, hy - h], [x + w / 2, hy - h - w * 0.4], [x + w + 2, hy - h]], k % 2 ? '#a84a3a' : '#4a6a8a'); g.fillStyle = 'rgba(40,60,90,.6)'; for (let j = 0; j < 3; j++) g.fillRect(Math.round(x + 2 + j * w * 0.3), Math.round(hy - h * 0.6), 2, 2); }
      sea4(g, W, hy, fy + 2, ['#3a72b8', '#2a6aa8', '#2a7aa0'], seeded(4), 100, 'rgba(210,240,255,.5)');
      for (const [x, s] of [[0.3, 1], [0.66, 0.8]]) { const bx = W * x, by = hy + (fy - hy) * 0.5; hull4(g, bx, by, W * 0.06 * s, 6 * s, '#f0f0ea', '#ffffff'); g.fillStyle = '#c84030'; g.fillRect(Math.round(bx - W * 0.06 * s), Math.round(by + 3 * s), Math.round(W * 0.12 * s), 1); g.fillStyle = '#5a4a3a'; g.fillRect(Math.round(bx), Math.round(by - 22 * s), 1, Math.round(22 * s)); }
    },
    mid(g, W, H, fy) { const R = seeded(8);
      boards4(g, W, fy, H, '#8a6a4a', '#b08a5a', 'rgba(50,30,20,.7)', R, 'rgba(255,230,190,.25)');
      for (const x of [0.06, 0.94]) { const bx = W * x; g.fillStyle = '#3a3a40'; g.fillRect(Math.round(bx - 5), Math.round(fy + (H - fy) * 0.25), 10, 14); oval(g, bx, fy + (H - fy) * 0.25, 7, 3, '#4a4a52'); }
      for (let k = 0; k < 3; k++) { const x = W * (0.08 + k * 0.03), y = fy + (H - fy) * 0.75; oval(g, x, y, 8, 3, '#c8a070'); oval(g, x, y - 1, 5, 2, '#a88050'); }
      g.fillStyle = '#7a5a3a'; g.fillRect(Math.round(W * 0.84), Math.round(fy + (H - fy) * 0.5), 26, 18); g.fillStyle = 'rgba(255,230,190,.3)'; g.fillRect(Math.round(W * 0.84), Math.round(fy + (H - fy) * 0.5), 26, 2); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(Math.round(W * 0.84), Math.round(fy + (H - fy) * 0.5 + 8), 26, 1);
    },
    near(g, W, H, fy) { g.fillStyle = '#2a1a12'; g.fillRect(0, Math.round(fy - 10), 8, H); g.fillRect(Math.round(W - 8), Math.round(fy - 20), 8, H); g.strokeStyle = 'rgba(60,40,30,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, fy - 6); g.quadraticCurveTo(W * 0.5, fy + 20, W - 8, fy - 16); g.stroke(); },
    dy(g, W, H, fy, t) { ripples4(g, W, Math.round(fy * 0.55), fy, t, 50, 3, 'rgba(255,255,240,A)');
      for (let i = 0; i < 3; i++) { const p = (t * 0.04 + i * 0.33) % 1, x = W * (1.1 - p * 1.2), y = fy * (0.15 + i * 0.08) + Math.sin(t * 1.5 + i) * 3, w = Math.sin(t * 6 + i) > 0 ? 1 : 0; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - 3), Math.round(y - w), 3, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 3, 1); } },
    fx(g, W, H, fy, t) { for (let i = 0; i < 5; i++) sparkle(g, W * (0.2 + i * 0.15), fy * 0.62 + (i % 2) * 8, Math.sin(t * 2 + i * 1.7) * 1.5 - 0.5, 'rgba(255,255,240,A)'); },
    lights: (W, H, fy) => [{x: W * 0.8, y: fy * 0.08, r: W * 2.5, h: '#fff2c8', a: 0, s: 0.36}],
  },
  tidepool: { // 磯：岩と潮だまり
    wet: 0.3, sun: [0.3, 0.06], grade: {mul: ['#f0f6ff', '#eef8f4'], add: 'rgba(120,220,210,.04)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.58);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#5a92d8', '#9ac4ec', '#dce8f0']); g.fillRect(0, 0, W, hy + 1);
      cloud4(g, W * 0.7, fy * 0.22, W * 0.3, '#eef2f8', '#ffffff'); cloud4(g, W * 0.2, fy * 0.35, W * 0.14, '#dce8f2');
      sea4(g, W, hy, fy + 2, ['#2a6ab0', '#2a88b0', '#40a8b8'], seeded(6), 110, 'rgba(220,250,255,.5)');
      const R = seeded(12); for (let k = 0; k < 4; k++) rock4(g, W * (0.1 + k * 0.28), fy + 2, W * (0.05 + R() * 0.04), fy * (0.06 + R() * 0.05), '#4a4a52', 'rgba(220,230,240,.25)', 'rgba(10,10,20,.35)');
    },
    mid(g, W, H, fy) { const R = seeded(19);
      g.fillStyle = lg(g, 0, fy, 0, H, ['#5a5a5e', '#3e3c40', '#4a4642']); g.fillRect(0, fy, W, H - fy);
      for (let i = 0; i < 26; i++) { const x = R() * W, y = fy + (H - fy) * R() ** 0.7, w = 8 + R() * 30, h = 3 + R() * 6; oval(g, x, y, w, h, R() < 0.5 ? '#6a6866' : '#4e4a48'); oval(g, x - w * 0.2, y - h * 0.4, w * 0.5, h * 0.3, 'rgba(230,235,240,.18)'); }
      for (const [x, y, w] of [[0.34, 0.35, 0.12], [0.62, 0.75, 0.16], [0.1, 0.8, 0.09]]) { const cx = W * x, cy = fy + (H - fy) * y, rx = W * w, ry = rx * 0.22; oval(g, cx, cy, rx + 2, ry + 2, '#2e2c30'); g.fillStyle = lg(g, 0, cy - ry, 0, cy + ry, ['#9ad0e8', '#4a9ab8', '#2a6a88']); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); oval(g, cx - rx * 0.3, cy - ry * 0.3, rx * 0.4, ry * 0.25, 'rgba(255,255,255,.35)'); }
      star4(g, W * 0.6, fy + (H - fy) * 0.76, 4, '#e86a40'); star4(g, W * 0.86, fy + (H - fy) * 0.5, 4, '#a84ad0');
      for (let i = 0; i < 18; i++) { const x = R() * W, y = fy + (H - fy) * (0.1 + R() * 0.9); oval(g, x, y, 1.5, 1, '#2a2a30'); oval(g, x - 0.5, y - 0.5, 0.6, 0.4, 'rgba(200,220,255,.6)'); }
    },
    near(g, W, H, fy) { rock4(g, W * 0.0, H + 2, W * 0.12, H * 0.32, '#1e1c22', 'rgba(220,230,240,.12)'); rock4(g, W * 1.0, H + 2, W * 0.14, H * 0.24, '#1a181e'); weed4(g, W * 0.06, H - H * 0.2, H * 0.12, '#2a5a2a', 0, 4); },
    dy(g, W, H, fy, t) { ripples4(g, W, Math.round(fy * 0.58), fy, t, 50, 11, 'rgba(255,255,240,A)'); for (const [x, y, w] of [[0.34, 0.35, 0.12], [0.62, 0.75, 0.16]]) { const cx = W * x, cy = fy + (H - fy) * y, rx = W * w; for (let k = 0; k < 3; k++) { const q = (t * 0.3 + k / 3) % 1; g.strokeStyle = `rgba(230,250,255,${(0.5 * (1 - q)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(cx + rx * 0.2, cy, rx * 0.15 + q * rx * 0.6, (rx * 0.15 + q * rx * 0.6) * 0.22, 0, 0, Math.PI * 2); g.stroke(); } } foam4(g, W, fy + 1, t, 1.5, 'rgba(255,255,255,A)'); },
    fx(g, W, H, fy, t) { for (let i = 0; i < 6; i++) sparkle(g, W * (0.05 + ((i * 0.41) % 0.9)), fy * 0.6 + (i % 3) * 7, Math.sin(t * 2.6 + i * 1.3) * 1.5 - 0.5, 'rgba(255,255,240,A)'); },
    lights: (W, H, fy) => [{x: W * 0.3, y: fy * 0.06, r: W * 2.5, h: '#fff4d8', a: 0, s: 0.38}],
  },
  sunset: { // 夕日の浜：海にのびる金の道
    wet: 0.45, sun: [0.5, 0.5], grade: {mul: ['#ffe0c8', '#ffd8c0'], add: 'rgba(255,120,60,.06)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.66);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#2a2a6a', '#7a4a8a', '#e8706a', '#ffb060', '#ffe0a0']); g.fillRect(0, 0, W, hy + 1);
      glow(g, W * 0.5, hy, W * 0.55, 'rgba(255,170,80,.45)'); glow(g, W * 0.5, hy, W * 0.12, 'rgba(255,240,190,.9)');
      { const r = W * 0.07, p = []; for (let k = 0; k <= 24; k++) { const a = Math.PI + k / 24 * Math.PI, y = hy + W * 0.02 + Math.sin(a) * r; p.push([W * 0.5 + Math.cos(a) * r, Math.min(hy, y)]); } shape(g, p, '#fff2c0'); }
      for (const [x, y, w] of [[0.18, 0.3, 0.26], [0.78, 0.22, 0.3], [0.62, 0.48, 0.16], [0.3, 0.52, 0.12]]) { const cy = fy * y; cloud4(g, W * x, cy, W * w, '#8a4a72', 'rgba(255,170,130,.35)'); g.fillStyle = 'rgba(255,170,110,.75)'; g.fillRect(Math.round(W * (x - w * 0.28)), Math.round(cy + W * w * 0.05), Math.round(W * w * 0.56), 1); }
      sea4(g, W, hy, fy + 2, ['#6a3a6a', '#4a2a5a', '#3a2a4a'], seeded(14), 90, 'rgba(255,170,120,.45)');
    },
    mid(g, W, H, fy) { const R = seeded(44), sy = Math.round(fy + (H - fy) * 0.06);
      sand4(g, W, sy, H, '#8a5a5a', '#6a4a4a', R, 700, 'rgba(60,30,40,.6)', 'rgba(255,190,150,.5)');
      g.fillStyle = lg(g, 0, fy, 0, sy + 4, ['#a85a6a', '#8a5a5a']); g.fillRect(0, fy, W, sy - fy + 4);
      g.fillStyle = lg(g, 0, sy, 0, H, ['rgba(255,150,90,.35)', 'rgba(255,120,80,.12)', 'rgba(0,0,0,0)']); g.fillRect(0, sy, W, H - sy);
      shell4(g, W * 0.12, sy + (H - sy) * 0.7, 3, '#ffd0b0'); shell4(g, W * 0.9, sy + (H - sy) * 0.55, 2.5, '#ffc8c0');
    },
    near(g, W, H, fy) { palm4(g, W * 0.98, H + 4, H * 0.75, -1, '#1a0e1a', '#120812'); for (let k = 0; k < 8; k++) shape(g, [[W * (0.02 + k * 0.018), H], [W * (0.03 + k * 0.018), H - H * (0.05 + (k % 3) * 0.03)], [W * (0.04 + k * 0.018), H]], '#1a0e1a'); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.66);
      const R = seeded(97); for (let i = 0; i < 70; i++) { const q = R() ** 1.2, y = Math.round(hy + 1 + (fy - hy) * q), wid = W * (0.03 + q * 0.16), x = W * 0.5 + (R() - 0.5) * wid * 2 + Math.sin(t * 1.3 + i) * 3, a = 0.5 + 0.5 * Math.sin(t * (2 + R() * 2) + i * 1.7); g.fillStyle = `rgba(255,${(200 + q * 40) | 0},140,${(a * 0.85).toFixed(2)})`; g.fillRect(Math.round(x), y, Math.round(2 + q * 10 * R()), 1); }
      foam4(g, W, fy + (H - fy) * 0.06, t, 2.5, 'rgba(255,210,190,A)');
      for (let i = 0; i < 2; i++) { const p = (t * 0.03 + i * 0.5) % 1, x = W * (0.1 + p * 0.8), y = fy * (0.25 + i * 0.12); g.fillStyle = '#2a1a2a'; g.fillRect(Math.round(x - 3), Math.round(y), 3, 1); g.fillRect(Math.round(x), Math.round(y + 1), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y), 3, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.66, W * 0.3, 'rgba(255,150,80,.18)'); for (let k = 0; k < 5; k++) beam(g, W * 0.5, fy * 0.66, 2, W * (0.5 + (k - 2) * 0.45), -10, W * 0.05, `rgba(255,190,120,${(0.05 + 0.03 * Math.sin(t * 0.5 + k)).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.66, r: W * 2.5, h: '#ffb070', a: 0, s: 0.55}],
  },
  shallows: { // 浅い海の中：光の筋と、底でゆれる光
    under: '#4ab8d8', sun: [0.5, -0.2], grade: {mul: ['#e0f8ff', '#c8f0f0'], add: 'rgba(60,200,220,.05)'},
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy + 4, ['#8ae0f4', '#4ab0d8', '#2a80b8', '#1a5a98']); g.fillRect(0, 0, W, fy + 4);
      const R = seeded(9); for (let k = 0; k < 6; k++) { const x = W * (k / 5), h = fy * (0.12 + R() * 0.15); shape(g, [[x - W * 0.12, fy + 4], [x - W * 0.04, fy - h], [x + W * 0.05, fy - h * 0.8], [x + W * 0.13, fy + 4]], 'rgba(20,70,120,.55)'); }
      for (let k = 0; k < 4; k++) coral4(g, W * (0.1 + k * 0.27), fy + 2, fy * 0.12, 'rgba(60,110,150,.7)');
    },
    mid(g, W, H, fy) { const R = seeded(25);
      sand4(g, W, fy, H, '#7ab8b8', '#d0d8b0', R, 600, 'rgba(60,110,120,.5)', 'rgba(240,255,240,.6)');
      for (const [x, y, s, c, h] of [[0.05, 0.3, 26, '#e8607a', '#ffb0c0'], [0.9, 0.2, 22, '#f0a040', '#ffe0a0'], [0.45, 0.12, 14, '#c060c8', '#f0b0f0'], [0.97, 0.75, 30, '#e85a50', '#ffb0a0']]) coral4(g, W * x, fy + (H - fy) * y, s, c, h);
      for (let k = 0; k < 6; k++) { const x = W * (0.15 + R() * 0.7), y = fy + (H - fy) * (0.2 + R() * 0.75); oval(g, x, y, 4 + R() * 6, 2 + R() * 2, '#8a9a8a'); oval(g, x - 1, y - 1, 2 + R() * 3, 1, 'rgba(230,255,240,.35)'); }
    },
    near(g, W, H, fy) { rock4(g, 0, H + 2, W * 0.1, H * 0.3, '#0e3a52'); rock4(g, W, H + 2, W * 0.12, H * 0.22, '#0e3a52'); },
    dy(g, W, H, fy, t) {
      for (let i = 0; i < 2; i++) { const dir = i ? -1 : 1, p = (t * (0.035 + i * 0.01) + i * 0.4) % 1, sx = dir > 0 ? W * (-0.2 + p * 1.4) : W * (1.2 - p * 1.4), sy = fy * (0.3 + i * 0.25); for (let k = 0; k < 14; k++) fish4(g, sx + ((k * 37) % 50) - 25 - dir * k * 2, sy + ((k * 23) % 22) - 11 + Math.sin(t * 3 + k) * 1.5, 3, i ? 'rgba(240,250,255,.85)' : 'rgba(255,220,120,.85)', dir); }
      for (const [x, y, h, c] of [[0.2, 0.3, 26, '#2a8a5a'], [0.78, 0.25, 22, '#3a9a4a'], [0.55, 0.6, 30, '#2a7a4a']]) weed4(g, W * x, fy + (H - fy) * y, h, c, t);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 6) g.fillRect(x, Math.round(3 + Math.sin(x * 0.07 + t * 1.5) * 2), 4, 1);
    },
    fx(g, W, H, fy, t) { rays4(g, W, H, W * 0.5, t, 7, 'rgba(220,255,255,A)', 0.08); caustic4(g, W, fy, H, t, 'rgba(220,255,250,.07)'); motes(g, W, H, t, 30, 5, 'rgba(230,255,255,.5)', 0, W, 0, H); },
    lights: (W, H, fy) => [{x: W * 0.5, y: -H * 0.2, r: W * 2.5, h: '#dffcff', a: 0, s: 0.42}],
  },
  wreck: { // 沈没船：深い青、上から細い光
    under: '#2a5a8a', amb: 'rgba(4,14,34,.45)', grade: {mul: ['#d8ecff', '#c0d8f0'], add: 'rgba(40,120,200,.04)'},
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy + 4, ['#2a7ab0', '#1a5088', '#0e3060', '#0a2448']); g.fillRect(0, 0, W, fy + 4);
      hull4(g, W * 0.3, fy * 0.6, W * 0.32, fy * 0.3, '#0e2a40'); shape(g, [[W * 0.04, fy * 0.6], [W * 0.2, fy * 0.45], [W * 0.6, fy * 0.5], [W * 0.62, fy * 0.6]], '#0e2a40');
      g.save(); g.translate(W * 0.36, fy * 0.5); g.rotate(-0.5); g.fillStyle = '#0c2236'; g.fillRect(-2, -fy * 0.55, 4, fy * 0.55); g.fillRect(-fy * 0.18, -fy * 0.42, fy * 0.36, 3); g.restore();
      for (let k = 1; k < 6; k++) { g.fillStyle = 'rgba(4,14,26,.6)'; g.fillRect(Math.round(W * 0.0), Math.round(fy * (0.6 + k * 0.05)), Math.round(W * 0.6), 1); g.fillStyle = 'rgba(80,150,190,.12)'; g.fillRect(Math.round(W * 0.0), Math.round(fy * (0.6 + k * 0.05) + 1), Math.round(W * 0.6), 1); } for (let k = 0; k < 5; k++) { oval(g, W * (0.12 + k * 0.08), fy * 0.7, 3, 3, '#071a2a'); oval(g, W * (0.12 + k * 0.08) - 1, fy * 0.7 - 1, 1.5, 1.5, 'rgba(90,170,210,.35)'); }
    },
    mid(g, W, H, fy) { const R = seeded(29);
      sand4(g, W, fy, H, '#2a4a5a', '#4a6a6a', R, 500, 'rgba(10,30,40,.6)', 'rgba(150,200,210,.35)');
      shape(g, [[W * 0.55, fy + 4], [W * 0.62, fy - 14], [W * 1.02, fy - 24], [W * 1.02, fy + (H - fy) * 0.3]], '#3a2a1e'); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(20,10,6,.7)'; g.fillRect(Math.round(W * (0.64 + k * 0.06)), Math.round(fy - 16 - k * 1.4), 1, Math.round(18 + k)); }
      g.fillStyle = 'rgba(140,200,180,.2)'; g.fillRect(Math.round(W * 0.62), Math.round(fy - 14), Math.round(W * 0.4), 1);
      for (const [x, y] of [[0.08, 0.5], [0.16, 0.62]]) { const bx = W * x, by = fy + (H - fy) * y; oval(g, bx, by, 9, 11, '#5a3a22'); g.fillStyle = '#2a2a30'; g.fillRect(Math.round(bx - 9), Math.round(by - 5), 18, 2); g.fillRect(Math.round(bx - 9), Math.round(by + 4), 18, 2); oval(g, bx - 3, by - 4, 3, 5, 'rgba(160,200,200,.2)'); }
      for (let k = 0; k < 5; k++) { const x = W * (0.3 + R() * 0.6), y = fy + (H - fy) * (0.3 + R() * 0.6); g.fillStyle = '#d8b040'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    },
    near(g, W, H, fy) { g.save(); g.translate(W * 0.05, H); g.rotate(-0.25); g.fillStyle = '#081420'; g.fillRect(0, -H * 0.8, 7, H * 0.8); g.restore(); weed4(g, W * 0.96, H, H * 0.25, '#0a2a20', 0, 4); },
    dy(g, W, H, fy, t) { for (const [x, y, h] of [[0.3, 0.2, 20], [0.48, 0.7, 26]]) weed4(g, W * x, fy + (H - fy) * y, h, '#1a5a40', t); for (let i = 0; i < 6; i++) { const p = (t * 0.02 + i / 6) % 1; fish4(g, W * (1.1 - p * 1.3), fy * (0.25 + (i % 3) * 0.1) + Math.sin(t + i) * 2, 2.5, 'rgba(140,200,230,.6)', -1); } },
    fx(g, W, H, fy, t) { rays4(g, W, H, W * 0.4, t, 5, 'rgba(160,220,255,A)', 0.12); caustic4(g, W, fy, H, t * 0.8, 'rgba(160,230,255,.08)'); motes(g, W, H, t, 40, 7, 'rgba(180,230,255,.45)', 0, W, 0, H); },
    lights: (W, H, fy) => [{x: W * 0.4, y: -H * 0.1, r: W * 1.1, h: '#a8e0ff', a: 0.15, s: 0.75}],
  },
  deep: { // 深海：まっくら。チョウチンアンコウの明かりと、光る粒だけ
    under: '#0a1a3a', amb: 'rgba(1,3,12,.8)', grade: {mul: ['#c8d8ff', '#d0d8ff'], add: 'rgba(20,40,120,.05)'},
    far(g, W, H, fy) {
      g.fillStyle = lg(g, 0, 0, 0, fy + 4, ['#0a1838', '#061028', '#040a1c']); g.fillRect(0, 0, W, fy + 4);
      const R = seeded(31); for (let k = 0; k < 5; k++) { const x = W * (0.1 + k * 0.22), h = fy * (0.2 + R() * 0.3); stag(g, x, fy + 4, h, W * (0.03 + R() * 0.04), '#071026', 'rgba(120,160,255,.08)'); }
    },
    mid(g, W, H, fy) { const R = seeded(37);
      g.fillStyle = lg(g, 0, fy, 0, H, ['#14203a', '#0c1428']); g.fillRect(0, fy, W, H - fy);
      for (let i = 0; i < 30; i++) { const x = R() * W, y = fy + (H - fy) * R() ** 0.8; oval(g, x, y, 6 + R() * 14, 2 + R() * 3, '#1a2846'); oval(g, x - 3, y - 1, 3 + R() * 5, 1, 'rgba(140,170,255,.12)'); }
      for (const [x, y] of [[0.2, 0.4], [0.85, 0.3], [0.55, 0.8]]) { const bx = W * x, by = fy + (H - fy) * y; for (let k = 0; k < 4; k++) { g.fillStyle = '#e8e8f8'; g.fillRect(Math.round(bx + k * 3), Math.round(by - 6 - (k % 2) * 3), 2, 8); oval(g, bx + k * 3 + 1, by - 7 - (k % 2) * 3, 2, 1.5, '#ff6a7a'); } }
    },
    near(g, W, H, fy) { rock4(g, 0, H + 2, W * 0.14, H * 0.4, '#02040c'); rock4(g, W, H + 2, W * 0.12, H * 0.32, '#02040c'); },
    dy(g, W, H, fy, t) { },
    fx(g, W, H, fy, t) { const R = seeded(51); for (let i = 0; i < 70; i++) { const x = (R() * W + Math.sin(t * 0.3 + i) * 6), y = (R() * H - t * (2 + R() * 3) % H + H) % H, a = 0.3 + 0.7 * Math.max(0, Math.sin(t * (0.8 + R() * 1.5) + i * 2)); g.fillStyle = `rgba(${R() < 0.5 ? '90,200,255' : '140,255,200'},${(a * 0.8).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      for (let k = 0; k < 2; k++) { const x = W * (0.15 + k * 0.7) + Math.sin(t * 0.4 + k) * 8, y = fy * (0.3 + k * 0.15) + Math.sin(t * 0.7 + k) * 5; glow(g, x, y, 12, 'rgba(120,120,255,.25)'); oval(g, x, y, 5, 3, 'rgba(160,160,255,.4)'); for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(160,160,255,.35)'; g.fillRect(Math.round(x - 3 + j * 2 + Math.sin(t * 2 + j) * 1), Math.round(y + 3), 1, 6 + j % 2 * 3); } } },
    lights: (W, H, fy, t) => [{x: W * 0.15, y: fy * 0.3, r: W * 0.2, h: '#8080ff', a: 0.08, s: 0.35}, {x: W * 0.85, y: fy * 0.45, r: W * 0.2, h: '#8080ff', a: 0.08, s: 0.35}],
  },
  open: { // 昼の沖：船の甲板から見る広い海
    wet: 0.4, sun: [0.7, 0.04], grade: {mul: ['#f0f8ff', '#ffffff'], add: 'rgba(100,180,255,.04)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.42);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#2a6ad8', '#5a9ae8', '#b8d8f4']); g.fillRect(0, 0, W, hy + 1);
      glow(g, W * 0.7, 0, W * 0.4, 'rgba(255,255,230,.5)');
      cloud4(g, W * 0.2, hy - fy * 0.08, W * 0.3, '#f0f6fc', '#ffffff'); cloud4(g, W * 0.9, hy - fy * 0.05, W * 0.2, '#e8f0f8');
      sea4(g, W, hy, H, ['#1a5aa8', '#1a6ab0', '#2a7ab8', '#2a8ac0'], seeded(15), 260, 'rgba(220,240,255,.55)');
    },
    mid(g, W, H, fy) { const dy0 = Math.round(fy + (H - fy) * 0.42);
      boards4(g, W, dy0, H, '#a88058', '#c8a070', 'rgba(70,40,20,.6)', seeded(2), 'rgba(255,240,210,.3)');
      g.fillStyle = '#6a4a2a'; g.fillRect(0, dy0 - 5, W, 5); g.fillStyle = 'rgba(255,230,190,.45)'; g.fillRect(0, dy0 - 5, W, 1);
      for (let x = 10; x < W; x += Math.round(W * 0.1)) { g.fillStyle = '#5a3a20'; g.fillRect(x, dy0 - 18, 3, 13); } g.fillStyle = '#7a5a3a'; g.fillRect(0, dy0 - 20, W, 3); g.fillStyle = 'rgba(255,230,190,.5)'; g.fillRect(0, dy0 - 20, W, 1);
    },
    near(g, W, H, fy) { g.strokeStyle = 'rgba(40,30,20,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, 0); g.lineTo(W * 0.2, H * 0.3); g.stroke(); g.beginPath(); g.moveTo(W + 4, H * 0.1); g.lineTo(W * 0.85, H * 0.35); g.stroke(); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.42); ripples4(g, W, hy, Math.round(fy + (H - fy) * 0.4), t, 120, 21, 'rgba(255,255,255,A)');
      for (let k = 0; k < 4; k++) { const y = hy + (fy - hy) * (0.3 + k * 0.25), x = ((t * 6 * (k % 2 ? 1 : -1) + k * 97) % W + W) % W; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(Math.round(x), Math.round(y), 6 + k * 3, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.7, fy * 0.6, W * 0.18, 'rgba(255,255,230,.1)'); for (let i = 0; i < 10; i++) sparkle(g, W * (0.45 + ((i * 0.29) % 0.5)), fy * (0.5 + (i % 4) * 0.1), Math.sin(t * 3 + i * 1.9) * 1.6 - 0.6, 'rgba(255,255,245,A)'); },
    lights: (W, H, fy) => [{x: W * 0.7, y: 0, r: W * 2.5, h: '#fffbe0', a: 0, s: 0.45}],
  },
  lighthouse: { // 夕やみの岬：灯台の光がまわる
    amb: 'rgba(8,10,30,.55)', grade: {mul: ['#d8d8ff', '#e8e0f0'], add: 'rgba(80,60,160,.05)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.7);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#0e1236', '#2a2a5a', '#6a4a7a', '#c87a6a']); g.fillRect(0, 0, W, hy + 1);
      const R = seeded(61); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,240,${(0.3 + R() * 0.7).toFixed(2)})`; g.fillRect(Math.round(R() * W), Math.round(R() * hy * 0.6), 1, 1); }
      oval(g, W * 0.2, fy * 0.18, 6, 6, '#fff8e0'); oval(g, W * 0.2 + 2, fy * 0.18 - 1, 5, 5, '#2a2a5a');
      sea4(g, W, hy, fy + 2, ['#2a2a4a', '#1a1a3a'], seeded(3), 70, 'rgba(200,160,190,.35)');
      shape(g, [[W * 0.62, fy + 2], [W * 0.66, hy - fy * 0.05], [W * 0.78, hy - fy * 0.1], [W * 0.95, hy - fy * 0.06], [W * 1.05, fy + 2]], '#141428');
      const lx = W * 0.8, ly = hy - fy * 0.1; shape(g, [[lx - 6, ly], [lx - 4, ly - fy * 0.32], [lx + 4, ly - fy * 0.32], [lx + 6, ly]], '#e8e0e0'); for (let k = 0; k < 3; k++) { g.fillStyle = '#c83a3a'; g.fillRect(Math.round(lx - 5 + k * 0.4), Math.round(ly - fy * (0.08 + k * 0.09)), Math.round(10 - k), 4); }
      g.fillStyle = '#2a2a3a'; g.fillRect(Math.round(lx - 5), Math.round(ly - fy * 0.32 - 8), 10, 8); g.fillStyle = '#fff8c0'; g.fillRect(Math.round(lx - 3), Math.round(ly - fy * 0.32 - 7), 6, 6); shape(g, [[lx - 6, ly - fy * 0.32 - 8], [lx, ly - fy * 0.32 - 14], [lx + 6, ly - fy * 0.32 - 8]], '#2a2a3a');
    },
    mid(g, W, H, fy) { const R = seeded(71);
      g.fillStyle = lg(g, 0, fy, 0, H, ['#2a3a2a', '#1a2a20', '#22281e']); g.fillRect(0, fy, W, H - fy);
      for (let i = 0; i < 120; i++) { const x = R() * W, y = fy + (H - fy) * R() ** 0.7, h = 2 + R() * 4; g.fillStyle = R() < 0.5 ? '#3a5a3a' : '#2a4a30'; g.fillRect(Math.round(x), Math.round(y - h), 1, Math.round(h)); }
      for (let i = 0; i < 9; i++) { const x = W * (0.2 + R() * 0.7), y = fy + (H - fy) * (0.1 + R() * 0.8); oval(g, x, y, 6 + R() * 10, 3 + R() * 3, '#3a3a44'); oval(g, x - 2, y - 2, 3 + R() * 4, 1, 'rgba(200,190,255,.15)'); }
      g.fillStyle = '#5a4a3a'; for (let k = 0; k < 6; k++) g.fillRect(Math.round(W * (0.05 + k * 0.035)), Math.round(fy + 2 + k * 1.5), 2, 12);
    },
    near(g, W, H, fy) { for (let k = 0; k < 14; k++) shape(g, [[W * (k * 0.012), H], [W * (0.005 + k * 0.012), H - H * (0.06 + (k % 4) * 0.025)], [W * (0.012 + k * 0.012), H]], '#0a120c'); rock4(g, W, H + 2, W * 0.1, H * 0.2, '#06080c'); },
    dy(g, W, H, fy, t) { ripples4(g, W, Math.round(fy * 0.7), fy, t, 30, 8, 'rgba(255,200,220,A)'); },
    fx(g, W, H, fy, t) { const lx = W * 0.8, ly = fy * 0.7 - fy * 0.42 - 4, a = t * 0.9, c = Math.cos(a); const len = W * 0.9, dx = Math.sin(a) > 0 ? 1 : -1, w = Math.abs(c);
      { const x2 = lx + dx * len * (0.3 + 0.7 * (1 - w)), y2 = ly + fy * 0.08, h2 = fy * 0.1 * (0.4 + w), gr = g.createLinearGradient(lx, ly, x2, y2); gr.addColorStop(0, `rgba(255,250,200,${(0.15 + 0.3 * (1 - w)).toFixed(2)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(lx, ly - 2); g.lineTo(x2, y2 - h2); g.lineTo(x2, y2 + h2); g.lineTo(lx, ly + 2); g.closePath(); g.fill(); } glow(g, lx, ly, 14 + 20 * (1 - w), `rgba(255,250,200,${(0.4 + 0.4 * (1 - w)).toFixed(2)})`); },
    lights: (W, H, fy, t) => [{x: W * 0.8, y: fy * 0.28, r: W * 0.35, h: '#fff6c0', a: 0.25, s: 0.7}],
  },
  storm: { // 嵐の海：雨、高波、かみなり
    wet: 0.3, amb: 'rgba(6,10,20,.5)', grade: {mul: ['#c8d0e0', '#b8c4d0'], add: 'rgba(80,100,140,.05)'},
    far(g, W, H, fy) {
      const hy = Math.round(fy * 0.5);
      g.fillStyle = lg(g, 0, 0, 0, hy, ['#14161e', '#262a36', '#4a5262', '#6a7280']); g.fillRect(0, 0, W, hy + 1);
      for (const [x, y, w, c] of [[0.7, 0.06, 0.7, '#1c1f2a'], [0.2, 0.1, 0.6, '#20242e'], [0.45, 0.26, 0.5, '#2e3440'], [0.9, 0.3, 0.35, '#363c48'], [0.12, 0.34, 0.3, '#3a404c']]) cloud4(g, W * x, fy * y, W * w, c, 'rgba(140,150,170,.18)');
      sea4(g, W, hy, fy + 4, ['#3a4a5a', '#24323e', '#182430'], seeded(23), 140, 'rgba(170,200,220,.5)');
      const R = seeded(17); for (let k = 0; k < 9; k++) { const x = W * (k / 8), y = hy + (fy - hy) * (0.2 + R() * 0.7), w = W * (0.06 + R() * 0.08), h = 6 + R() * 12; shape(g, [[x - w, y], [x - w * 0.2, y - h], [x + w * 0.2, y - h * 0.7], [x + w, y]], '#1e2c3a'); g.fillStyle = 'rgba(220,235,245,.6)'; g.fillRect(Math.round(x - w * 0.3), Math.round(y - h), Math.round(w * 0.6), 1); }
    },
    mid(g, W, H, fy) { boards4(g, W, fy, H, '#3a3028', '#4a3c30', 'rgba(10,6,4,.7)', seeded(41), 'rgba(160,180,200,.2)'); g.fillStyle = '#2a2018'; g.fillRect(0, fy - 4, W, 4); g.fillStyle = 'rgba(180,200,220,.3)'; g.fillRect(0, fy - 4, W, 1); g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(80,100,130,.25)', 'rgba(40,50,70,.1)']); g.fillRect(0, fy, W, H - fy); },
    near(g, W, H, fy) { g.fillStyle = '#0a0806'; g.fillRect(Math.round(W * 0.96), 0, 8, H); g.strokeStyle = 'rgba(20,16,12,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.96, H * 0.1); g.lineTo(W * 0.6, -4); g.stroke(); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.5);
      for (let k = 0; k < 3; k++) { const p = (t * 0.08 + k / 3) % 1, x = W * (1.2 - p * 1.5), y = hy + (fy - hy) * (0.3 + k * 0.25), w = W * 0.12, h = 10 + k * 6; shape(g, [[x - w, y + 2], [x - w * 0.3, y - h], [x + w * 0.1, y - h * 0.9], [x + w, y + 2]], '#16222e'); g.fillStyle = 'rgba(230,240,250,.75)'; for (let j = 0; j < 8; j++) g.fillRect(Math.round(x - w * 0.35 + j * 2), Math.round(y - h - (j % 3)), 1, 1); }
      const R = seeded(83); for (let i = 0; i < 12; i++) { const x = R() * W, y = fy + (H - fy) * R(), q = (t * 2 + R()) % 1; g.strokeStyle = `rgba(200,220,240,${(0.5 * (1 - q)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 1 + q * 5, (1 + q * 5) * 0.3, 0, 0, Math.PI * 2); g.stroke(); } },
    fx(g, W, H, fy, t) { const R = seeded(91); g.fillStyle = 'rgba(190,210,235,.35)'; for (let i = 0; i < 110; i++) { const x = ((R() * W + t * 60) % (W + 40)) - 20, y = ((R() * H + t * (220 + R() * 80)) % (H + 20)) - 10; g.fillRect(Math.round(x), Math.round(y), 1, 4); g.fillRect(Math.round(x - 1), Math.round(y + 4), 1, 2); }
      const f = storm4(t); if (f > 0) { g.fillStyle = `rgba(200,210,255,${(f * 0.35).toFixed(2)})`; g.fillRect(0, 0, W, H); if (f > 0.6) { g.strokeStyle = 'rgba(240,245,255,.95)'; g.lineWidth = 1.5; const R2 = seeded(Math.floor(t / 4.3) + 1); let x = W * (0.3 + R2() * 0.5), y = 0; g.beginPath(); g.moveTo(x, y); while (y < fy * 0.55) { x += (R2() - 0.5) * 18; y += 6 + R2() * 8; g.lineTo(x, y); } g.stroke(); } } },
    lights: (W, H, fy, t) => [{x: W * 0.5, y: -H * 0.2, r: W * 2, h: '#c8d8ff', a: 0, s: 0.25 + storm4(t) * 0.6}],
  },
};
function storm4(t) { const p = t % 4.3; return p < 0.08 ? 1 : p < 0.16 ? 0.3 : p < 0.24 ? 0.85 : p < 0.6 ? Math.max(0, 0.6 - (p - 0.24) * 1.6) : 0; }
Object.assign(BG3, BG4);
// 水面・ぬれた砂へのうつりこみ（上下を反転、行ごとにゆらす）
const FOOT4 = {};
function reflect4(g, spr, x, y, s, a, t, wet) {
  const src = sprite(spr), w = src.width; let fb = FOOT4[spr];
  if (fb === undefined) { fb = w - 1; try { const d = src.getContext('2d').getImageData(0, 0, w, w).data; outer: for (let yy = w - 1; yy >= 0; yy--) for (let xx = 0; xx < w; xx++) if (d[(yy * w + xx) * 4 + 3]) { fb = yy; break outer; } } catch (e) {} FOOT4[spr] = fb; }
  const k = s / w, foot = Math.round(y + (fb + 1) * k), rh = Math.round(s * 0.62);
  for (let j = 0; j < rh; j++) { const sy = Math.floor(fb - j / k); if (sy < 0) break; const off = Math.round(Math.sin(t * 2.6 + j * 0.45) * (0.6 + j * 0.05) * k); g.globalAlpha = a * wet * (1 - j / rh) ** 1.3; g.drawImage(src, 0, sy, w, 1, x + off, foot + j, s, 1); }
  g.globalAlpha = 1;
}
// 光るもの（第5章）：スプライトの中の場所、色、広さ。暗い場面でだけ光として足す
const GLOW4 = {hero4: [32, 40, '#9af0ff', 0.2], ankou: [44, 6, '#fff6b0', 0.55], todai: [49, 49, '#ffe9a0', 0.4], gaikotsu: [32, 20, '#5af0c8', 0.16], kurage: [32, 20, '#e0a8ff', 0.3]};
// キャラを描いたあと：手前 → 暗い場面は光の計算 → 水の中のかすみ・泡 → 光の筋など → ふちの光 → 色の調子 → 周りを少し暗く
function post4(g, key, W, H, t, cam, ents) {
  const B = BG3[key] || BG3.beach, fy = Math.round(H * 0.58);
  drawNear3(g, key, W, H, cam);
  const L = B.lights(W, H, fy, t).slice();
  if (B.amb) {
    for (const e of ents) L.push({x: e.x + e.s / 2, y: e.y + e.s * 0.45, r: e.s * 0.9, h: '#ffffff', a: 0, s: 0.45 * e.a, fill: 1});
    for (const e of ents) { const f = GLOW4[e.spr]; if (f && e.a > 0.05) L.push({x: e.x + f[0] / sprite(e.spr).width * e.s, y: e.y + f[1] / sprite(e.spr).width * e.s, r: W * f[3] * flick(t, e.spr.length, 0.04), h: f[2], a: 0.22, s: 0.95 * e.a, own: e}); }
    lightPass(g, W, H, B.amb, L);
  }
  if (B.under) { const [r, gg, b] = hexRGB(B.under); g.fillStyle = lg(g, 0, 0, 0, H, [`rgba(${r},${gg},${b},.32)`, `rgba(${r},${gg},${b},.12)`, `rgba(${r},${gg},${b},0)`]); g.fillRect(0, 0, W, H);
    for (const e of ents) if (e.a > 0.05) bubbles4(g, e.x + e.s * 0.5, e.y + e.s * 0.25, -4, t, 6, e.spr.length * 7, 'rgba(210,245,255,.7)'); }
  g.globalCompositeOperation = 'lighter'; B.fx(g, W, H, fy, t); if (B.over) { g.globalCompositeOperation = 'source-over'; B.over(g, W, H, fy, t); g.globalCompositeOperation = 'lighter'; }
  for (const e of ents) {
    if (e.a <= 0.05) continue; let best = null, bw = 0; const cx = e.x + e.s / 2, cy = e.y + e.s / 2;
    for (const l of L) { if (l.own === e || l.fill) continue; const dd = Math.hypot(l.x - cx, l.y - cy), w = l.s * Math.max(0, 1 - dd / (l.r * 1.5)); if (w > bw) { bw = w; best = l; } }
    if (!best || bw < 0.04) continue;
    const dir = ((Math.round(Math.atan2(best.y - cy, best.x - cx) / (Math.PI / 4)) % 8) + 8) % 8;
    g.globalAlpha = Math.min(0.85, 0.2 + bw) * e.a; g.drawImage(rimSprite(e.spr, dir, best.h), Math.round(e.x), Math.round(e.y), e.s, e.h || e.s); g.globalAlpha = 1;
  }
  const G = B.grade;
  if (G) { g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, 0, 0, H, G.mul); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; if (G.add) { g.fillStyle = G.add; g.fillRect(0, 0, W, H); } }
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,4,12,.32)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ================= 第6章から：80ドット・光の向き・落ちる影・ピントの奥行き・手前の天気 =================

// ================= 第6章から：80ドット・光の向きで陰影・落ちる影 =================
// 形はさらに細かく。光の来る向きで、ふくらみに明るい面と暗い面がつく（lit5）。
const HSPR5 = {
  hero5(P) { // 勇者（東へ。市松のマフラーとかばん）
    const g = P.g; g.save(); g.scale(1.25, 1.25); HSPR4.hero4(P); g.restore();
    P.line(55, 38, 31, 60, '#6a4228', 2.2); P.line(55, 38, 31, 60, 'rgba(255,220,170,.35)', 0.6); P.box(25, 56, 10, 9, 2, '#8a5a30'); P.rect(25, 58.5, 10, 1.2, '#5a3a1c', 1); P.dot(29.4, 59, '#ffd23f', 1.4, 1.4);
    P.poly([[29, 37], [17, 43], [14, 49], [20, 47], [31, 41]], '#2a5ab0'); P.poly([[22, 44.5], [18, 47], [16.5, 49.5], [21, 47.6]], '#e8eef8', 1);
    P.box(27, 34.5, 27, 5.5, 2.5, '#2a5ab0');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) P.dot(28 + i * 4.3, 35.2 + j * 2.4, '#e8eef8', 2.2, 2.2);
    P.dot(28, 35, 'rgba(255,255,255,.35)', 25, 0.8);
    P.dot(36.4, 23.4, '#ffffff', 0.9, 0.9); P.dot(51.6, 23.4, '#ffffff', 0.9, 0.9);
  },
  nakagai(P) { // 港の荷運び（30年、荷を運んだ腕）
    const sk = '#c8845a';
    P.rect(28, 58, 11, 16, '#2a3a5c'); P.rect(42, 58, 11, 16, '#2a3a5c'); P.dot(31, 60, 'rgba(255,255,255,.12)', 2, 13); P.dot(45, 60, 'rgba(255,255,255,.12)', 2, 13);
    P.ell(33, 75, 7.5, 3, '#3a2a1c'); P.ell(48, 75, 7.5, 3, '#3a2a1c');
    P.ell(17, 44, 7, 12, sk); P.ell(64, 44, 7, 12, sk); P.ell(16, 57, 5.6, 5, sk); P.ell(65, 57, 5.6, 5, sk);
    for (const x of [13.5, 16, 18.5]) P.line(x, 59, x, 61, '#9a5a38', 0.6);
    P.box(22, 30, 37, 28, 9, sk);
    P.poly([[27, 33], [33, 31], [40.5, 37], [48, 31], [54, 33], [56, 57], [25, 57]], '#f2efe6');
    P.line(30, 44, 51, 44, 'rgba(150,140,120,.25)', 1); P.line(40.5, 39, 40.5, 53, 'rgba(150,140,120,.3)', 0.8);
    P.rect(24, 54, 33, 5, '#6a4222'); P.rect(38, 54.5, 5, 4, '#c8a050'); P.dot(39, 55.3, '#fff0b0', 1.2, 1);
    P.line(17, 39.5, 17, 47, '#2a4a7a', 1); P.line(14.4, 45.5, 19.6, 45.5, '#2a4a7a', 1); P.line(15, 41.5, 19, 41.5, '#2a4a7a', 0.8); P.ell(17, 39, 1.2, 1.2, '#2a4a7a', 1);
    P.rect(35, 24, 11, 8, sk); P.ell(40.5, 18, 12, 12, sk);
    P.ell(28.6, 19, 2, 3, '#b07048'); P.ell(52.4, 19, 2, 3, '#b07048');
    P.poly([[29, 12], [32, 6], [40.5, 4], [49, 6], [52, 12], [49, 9], [40.5, 8], [32, 9]], '#1a1410');
    P.rect(28.5, 9.5, 24, 5, '#ffffff'); for (const x of [30.5, 35.5, 40.5, 45.5, 50.5]) P.dot(x, 10.4, '#3a6ac8', 2, 3.2);
    P.poly([[52, 11], [59, 7.5], [58, 13], [53, 14]], '#ffffff'); P.poly([[52, 12.5], [57.5, 18], [54.5, 18.6]], '#e8ecf4');
    P.line(33, 15.6, 38, 16.6, '#1a1410', 1.8); P.line(43, 16.6, 48, 15.6, '#1a1410', 1.8);
    for (const x of [35.6, 45.4]) { P.ell(x, 19.4, 1.5, 2, '#1a1028', 1); P.dot(x - 0.9, 18.2, '#ffffff', 1, 1); }
    P.line(40.5, 19, 39.2, 22.4, '#9a5a38', 0.9);
    P.poly([[35, 24], [46, 24], [44.4, 27.4], [36.6, 27.4]], '#5a2018'); P.rect(36, 24, 9, 1.4, '#ffffff', 1);
    for (let i = 0; i < 14; i++) P.dot(34 + (i * 7.3) % 13, 26.6 + (i * 3.1) % 3.6, 'rgba(40,24,16,.5)', 0.7, 0.7);
    P.ell(30, 23, 2.4, 1.2, 'rgba(255,110,90,.3)', 1); P.ell(51, 23, 2.4, 1.2, 'rgba(255,110,90,.3)', 1);
  },
  chuka(P) { // 中華街の点心屋（おばあちゃんの味のせいろ）
    const sk = '#f0c49c';
    P.rect(29, 62, 9, 12, '#2a2a30'); P.rect(43, 62, 9, 12, '#2a2a30'); P.ell(33, 75, 6.6, 2.6, '#1a1a1e'); P.ell(48, 75, 6.6, 2.6, '#1a1a1e');
    P.ell(21, 47, 6.4, 10, '#ecebe4'); P.ell(60, 47, 6.4, 10, '#ecebe4');
    P.ell(40.5, 50, 20, 16, '#f6f4ee'); P.line(47, 36, 47, 64, '#d8d4c8', 0.8);
    for (const y of [40, 46]) { P.dot(45.4, y, '#c8302a', 3.4, 1.4); P.ell(48.8, y + 0.7, 1, 1, '#c8302a', 1); }
    P.rect(31, 33.5, 19, 4.5, '#f6f4ee'); P.rect(31, 33.5, 19, 1, '#c8302a', 1);
    P.ell(40.5, 62, 15.5, 4.2, '#a8823c'); P.rect(25, 54, 31, 8, '#d4ac64'); P.line(25.5, 58, 55.5, 58, '#a07a3a', 0.7); P.line(25.5, 60.5, 55.5, 60.5, 'rgba(120,80,30,.5)', 0.5);
    for (const x of [30, 36, 45, 51]) P.line(x, 54.5, x, 61.5, 'rgba(120,80,30,.35)', 0.5);
    P.ell(40.5, 53.5, 15.5, 4.3, '#c89a52'); P.ell(40.5, 53, 13, 3, '#dcb466'); P.ell(40.5, 51.6, 3, 1.4, '#9a7234');
    P.ell(24.5, 58, 4, 4, sk); P.ell(56.5, 58, 4, 4, sk);
    for (const [x, d] of [[34, -1], [40.5, 1], [47, -1]]) { P.line(x, 50, x + d * 1.6, 45, 'rgba(255,255,255,.55)', 1.6); P.line(x + d * 1.6, 45, x - d * 0.6, 40, 'rgba(255,255,255,.35)', 1.3); P.line(x - d * 0.6, 40, x + d * 1, 36, 'rgba(255,255,255,.18)', 1); }
    P.rect(36, 27, 9, 7, sk); P.ell(40.5, 21, 12.5, 11.5, sk);
    P.ell(28, 22, 2, 3, '#e0a880'); P.ell(53, 22, 2, 3, '#e0a880');
    P.box(29, 3, 23, 9, 4, '#ffffff'); P.ell(40.5, 11.5, 12.5, 3, '#eeeee6'); P.line(32, 6, 49, 6, 'rgba(200,200,190,.6)', 0.6);
    for (const x of [35.6, 45.4]) { P.line(x - 2, 19.6, x, 18.4, '#2a1a10', 1); P.line(x, 18.4, x + 2, 19.6, '#2a1a10', 1); }
    P.line(33, 15.6, 37.6, 15, '#d8d0c8', 1.4); P.line(43.4, 15, 48, 15.6, '#d8d0c8', 1.4);
    P.ell(40.5, 22, 2.2, 1.8, '#e8a888');
    P.poly([[40.5, 24.6], [34, 25], [27.5, 30.5], [33, 27.6], [40.5, 26.6]], '#e0dcd4'); P.poly([[40.5, 24.6], [47, 25], [53.5, 30.5], [48, 27.6], [40.5, 26.6]], '#e0dcd4');
    P.ell(40.5, 28.6, 2, 1.1, '#a04a3a', 1);
    P.ell(31, 25, 3, 1.8, 'rgba(255,120,110,.45)', 1); P.ell(50, 25, 3, 1.8, 'rgba(255,120,110,.45)', 1);
  },
  ekiin(P) { // 大きな駅の駅員（きょうが最後の勤め）
    const sk = '#f2c8a2', nv = '#1e2a4a';
    P.rect(31, 58, 8, 16, nv); P.rect(42, 58, 8, 16, nv); P.ell(35, 75, 6, 2.4, '#101014'); P.ell(46, 75, 6, 2.4, '#101014'); P.dot(33, 74, 'rgba(255,255,255,.5)', 2, 0.8); P.dot(44, 74, 'rgba(255,255,255,.5)', 2, 0.8);
    P.ell(26, 44, 5, 11, nv); P.ell(55, 44, 5, 11, nv);
    P.box(28, 30, 25, 30, 5, nv);
    P.poly([[35.5, 30], [40.5, 41], [45.5, 30]], '#f4f4f4'); P.poly([[39.5, 31.5], [41.5, 31.5], [42.2, 40], [40.5, 42], [38.8, 40]], '#a82a2a');
    P.poly([[34, 30], [40.5, 44], [37, 44], [31, 32]], '#18223e'); P.poly([[47, 30], [40.5, 44], [44, 44], [50, 32]], '#18223e');
    for (const y of [46, 51.5, 57]) { P.ell(40.5, y, 1.5, 1.5, '#ffd23f'); P.dot(40, y - 0.8, '#ffffff', 0.7, 0.7); }
    P.rect(28, 30.5, 6, 2, '#c8a030', 1); P.rect(47, 30.5, 6, 2, '#c8a030', 1);
    P.line(42, 34, 44, 46, '#d8d8e0', 0.5); P.rect(43, 46, 3.4, 1.8, '#e0e0e8');
    P.ell(25, 56, 4, 3.6, '#ffffff'); P.ell(56, 56.5, 4, 3.6, '#ffffff');
    P.line(30, 50, 55, 56, '#e8c050', 0.6); P.ell(56.5, 59, 3.4, 3.4, '#e8c050'); P.ell(56.5, 59, 2.4, 2.4, '#fffbe8', 1); P.line(56.5, 59, 56.5, 57.2, '#1a1a1a', 0.4); P.line(56.5, 59, 57.8, 59.4, '#1a1a1a', 0.4);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 19, 10.5, 10.5, sk);
    P.ell(30, 20, 2, 3, '#e0a880'); P.ell(51, 20, 2, 3, '#e0a880');
    P.poly([[30.5, 14], [29.5, 23], [32, 22], [32.5, 15]], '#d0d0d0'); P.poly([[50.5, 14], [51.5, 23], [49, 22], [48.5, 15]], '#d0d0d0');
    P.box(28, 5, 25, 9, 3, nv); P.rect(28, 11, 25, 1.6, '#c8a030', 1); P.poly([[27.5, 13], [53.5, 13], [50.5, 16.5], [30.5, 16.5]], '#0e1220'); P.dot(31, 13.4, 'rgba(255,255,255,.3)', 18, 0.7);
    P.ell(40.5, 8.6, 2.6, 2.2, '#ffd23f'); P.dot(39.8, 7.6, '#ffffff', 0.8, 0.8);
    for (const x of [36.4, 44.6]) { P.ell(x, 20.4, 1.3, 1.6, '#1a1028', 1); P.dot(x - 0.7, 19.4, '#ffffff', 0.8, 0.8); P.line(x - 2, 22.6, x + 1.6, 22.8, 'rgba(160,100,70,.4)', 0.4); }
    P.line(34, 17.6, 38.4, 17.4, '#b8b8b8', 1.1); P.line(42.6, 17.4, 47, 17.6, '#b8b8b8', 1.1);
    P.poly([[40.5, 24], [34.5, 25.4], [33.5, 27.4], [40.5, 26.2], [47.5, 27.4], [46.5, 25.4]], '#dedede');
    P.line(38.4, 28.4, 42.6, 28.4, '#9a4a3a', 0.8);
  },
  gyaru(P) { // 交差点のギャル（みんなの流行りを、まねっこ）
    const sk = '#f6d2b8';
    P.poly([[28, 12], [22, 44], [29, 46], [33, 20]], '#e8b83a'); P.poly([[53, 12], [59, 44], [52, 46], [48, 20]], '#e8b83a');
    P.rect(32, 58, 6, 10, sk); P.rect(43, 58, 6, 10, sk);
    P.box(30.4, 65.5, 9.2, 8.5, 3, '#ffffff'); P.box(41.4, 65.5, 9.2, 8.5, 3, '#ffffff');
    for (const x of [31.5, 42.5]) { P.line(x, 68, x + 7, 68.4, '#d8d8e0', 0.5); P.line(x, 70.5, x + 7, 70.2, '#d8d8e0', 0.5); }
    P.ell(35, 75, 5.6, 2.4, '#3a2018'); P.ell(46, 75, 5.6, 2.4, '#3a2018');
    P.poly([[29, 50], [52, 50], [55, 60], [26, 60]], '#3a3a6a');
    for (const x of [32, 37, 42, 47, 52]) P.line(x, 50, x + 1, 60, 'rgba(220,60,80,.6)', 0.6); P.line(27.5, 55, 53.5, 55, 'rgba(220,60,80,.6)', 0.6);
    P.line(55, 52, 40.5, 4, '#e0e0e8', 1);
    P.ell(57, 42, 5.2, 10, '#ff8ab8'); P.ell(55, 51, 3.6, 3.6, sk);
    P.box(26, 30, 29, 22, 7, '#ff8ab8'); P.line(40.5, 34, 40.5, 51, '#e86a9a', 0.7); P.dot(28, 32, 'rgba(255,255,255,.3)', 2, 16);
    P.poly([[36.5, 30], [40.5, 35.5], [44.5, 30]], '#ffffff'); P.poly([[37.5, 34], [40.5, 35.5], [37.5, 37.4]], '#e83a5a'); P.poly([[43.5, 34], [40.5, 35.5], [43.5, 37.4]], '#e83a5a');
    P.ell(24, 40, 5.2, 9, '#ff8ab8'); P.ell(27, 32.5, 3.5, 3.5, sk);
    P.box(25.4, 23, 6.4, 10.4, 1.6, '#2a2a3a'); P.rect(26.4, 24, 4.4, 8, '#8ad8ff', 1); P.dot(26.8, 24.4, '#ffffff', 1.4, 0.8);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 19, 10.5, 10.5, sk);
    P.ell(40.5, 12.4, 12, 7.6, '#f2c84a'); P.poly([[30, 13], [31, 22], [34.5, 14.5], [37, 17.5], [40.5, 13.6], [44, 17.5], [46.5, 14.5], [50, 22], [51, 13]], '#f2c84a');
    P.dot(33, 9, 'rgba(255,255,255,.5)', 7, 1);
    P.poly([[30.4, 15], [29, 33], [32.6, 33], [33, 18]], '#f2c84a'); P.poly([[50.6, 15], [52, 33], [48.4, 33], [48, 18]], '#f2c84a');
    for (const x of [36, 45]) { P.ell(x, 20.4, 2.3, 3, '#3a2018', 1); P.ell(x, 21, 1.4, 1.8, '#9a6a3a', 1); P.dot(x - 1.1, 18.6, '#ffffff', 1.4, 1.4); P.dot(x + 0.6, 22, '#ffffff', 0.6, 0.6); P.line(x - 2.8, 17.2, x + 2.6, 16.7, '#1a1010', 1.1); P.line(x + 2.6, 16.7, x + 3.6, 15.8, '#1a1010', 0.6); }
    P.ell(33.5, 24, 2.6, 1.4, 'rgba(255,110,130,.5)', 1); P.ell(47.5, 24, 2.6, 1.4, 'rgba(255,110,130,.5)', 1);
    P.ell(40.5, 26, 1.8, 1, '#ff5a7a', 1); P.dot(39.8, 25.5, 'rgba(255,255,255,.7)', 0.8, 0.4);
    P.poly([[48, 10], [49, 8], [50, 10], [52, 10.4], [50.4, 11.6], [51, 13.6], [49, 12.4], [47, 13.6], [47.6, 11.6], [46, 10.4]], '#ffffff', 1);
    const d = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; d.push([40.5 + Math.cos(a) * 31, 22 + Math.sin(a) * 17]); }
    P.poly(d, 'rgba(225,238,255,.36)', 1); for (let i = 1; i < 14; i += 2) P.line(40.5, 5, d[i][0], d[i][1], 'rgba(255,255,255,.5)', 0.6); for (let i = 0; i < 14; i++) P.line(d[i][0], d[i][1], d[i + 1][0], d[i + 1][1], 'rgba(255,255,255,.7)', 0.8);
    P.line(9.5, 22, 71.5, 22, 'rgba(255,255,255,.55)', 0.7); P.line(17, 13, 26, 8.5, 'rgba(255,255,255,.7)', 0.9);
    for (const [x, y] of [[20, 15], [31, 9], [55, 11], [63, 17], [46, 7]]) P.ell(x, y, 0.9, 1.2, 'rgba(255,255,255,.75)', 1);
  },
  shafu(P) { // 下町の車夫（桜の下で、むかしのお客を待つ）
    const sk = '#d89a6a', bl = '#1e2438';
    P.ell(40.5, 27, 19, 6, '#d4b05a'); for (let i = -3; i <= 3; i++) P.line(40.5, 27, 40.5 + i * 6, 31.5, 'rgba(140,100,40,.45)', 0.5); P.ell(40.5, 27, 4, 1.6, '#b08a3a');
    P.rect(30, 56, 9, 15, '#1a1a22'); P.rect(42, 56, 9, 15, '#1a1a22');
    P.ell(34.5, 73.6, 6.2, 3, '#141418'); P.ell(46.5, 73.6, 6.2, 3, '#141418'); P.line(31.5, 72, 31.5, 76, '#3a3a44', 0.6); P.line(43.5, 72, 43.5, 76, '#3a3a44', 0.6);
    P.ell(21, 38, 6, 7, bl); P.ell(60, 38, 6, 7, bl); P.ell(19, 48, 4.6, 7.5, sk); P.ell(62, 48, 4.6, 7.5, sk); P.ell(19, 55.5, 4.2, 4, sk); P.ell(62, 55.5, 4.2, 4, sk);
    P.poly([[25, 30], [56, 30], [58.5, 58], [22.5, 58]], bl);
    P.poly([[38, 30], [40.5, 41], [43, 30]], sk);
    P.poly([[36.6, 30], [40.5, 44], [44.4, 30], [42.6, 30], [40.5, 39], [38.4, 30]], '#f0f0f0');
    P.rect(24.5, 47, 32, 4.4, '#c8302a'); P.dot(25, 47.4, 'rgba(255,255,255,.25)', 31, 0.8);
    for (let x = 24; x < 58; x += 5) { P.line(x, 56.5, x + 2.5, 54.5, '#f0f0f0', 0.8); P.line(x + 2.5, 54.5, x + 5, 56.5, '#f0f0f0', 0.8); }
    P.ell(31, 38.5, 3.2, 3.2, '#f0f0f0'); P.line(29.6, 38.5, 32.4, 38.5, bl, 0.7); P.line(31, 37, 31, 40, bl, 0.7);
    P.rect(36, 24, 9, 7, sk); P.ell(40.5, 18, 10.5, 10.5, sk);
    P.ell(30, 19, 2, 3, '#b8784a'); P.ell(51, 19, 2, 3, '#b8784a');
    P.poly([[30, 12], [33, 6], [40.5, 5], [48, 6], [51, 12], [48, 9.5], [40.5, 9], [33, 9.5]], '#141010');
    P.rect(29.5, 9.6, 22, 3.8, '#ffffff'); for (let x = 30.5; x < 51; x += 3) P.line(x, 9.8, x + 2, 13.2, '#c8302a', 0.7);
    P.poly([[29.4, 10], [24, 6.5], [25.5, 11.5]], '#ffffff'); P.poly([[29.4, 12], [24.5, 15], [27, 15.6]], '#f0f0f0');
    P.line(33.5, 15.4, 38, 16, '#141010', 1.5); P.line(43, 16, 47.5, 15.4, '#141010', 1.5);
    for (const x of [35.8, 45.2]) { P.ell(x, 18.8, 1.4, 1.8, '#1a1028', 1); P.dot(x - 0.8, 17.8, '#ffffff', 0.9, 0.9); }
    P.line(36.5, 23.6, 44.5, 23.6, '#7a3a28', 1); P.line(36.5, 23.6, 35.6, 22.8, '#7a3a28', 0.8); P.line(44.5, 23.6, 45.4, 22.8, '#7a3a28', 0.8);
    P.ell(51.5, 13, 0.9, 1.4, 'rgba(200,235,255,.8)', 1);
  },
  gamer(P) { // 電気街のゲーマー（相手の手を読む）
    const sk = '#f4d6bc';
    P.rect(31, 60, 8, 12, '#3a4a6a'); P.rect(42, 60, 8, 12, '#3a4a6a');
    P.box(28.5, 71, 12, 5, 2, '#f0f0f0'); P.box(40.5, 71, 12, 5, 2, '#f0f0f0'); P.rect(29, 73, 11, 1, '#e8343a', 1); P.rect(41, 73, 11, 1, '#e8343a', 1);
    P.ell(40.5, 26, 14.5, 9, '#5a3a98');
    P.box(25, 32, 31, 30, 8, '#6a4aa8'); P.box(31, 50, 19, 9, 3, '#5a3a98'); P.dot(27, 34, 'rgba(255,255,255,.18)', 2, 24);
    P.line(36.5, 34, 36, 43, '#f0f0f0', 0.7); P.line(44.5, 34, 45, 43, '#f0f0f0', 0.7); P.ell(36, 43.4, 0.8, 0.8, '#f0f0f0', 1); P.ell(45, 43.4, 0.8, 0.8, '#f0f0f0', 1);
    P.ell(25, 45, 5.6, 9, '#6a4aa8'); P.ell(56, 45, 5.6, 9, '#6a4aa8');
    P.box(29.5, 47.5, 22, 8.5, 4, '#26262e'); P.rect(36, 47.6, 9, 1.2, '#5af0ff', 1);
    P.ell(33.5, 51.5, 1.6, 1.6, '#3a3a44'); for (const [x, y, c] of [[46, 50.4, '#e8343a'], [48.4, 51.8, '#3ad86a'], [46, 53, '#3a8ae8'], [43.6, 51.8, '#ffd23f']]) P.ell(x, y, 0.9, 0.9, c, 1);
    P.ell(30, 53, 3.6, 3.6, sk); P.ell(51, 53, 3.6, 3.6, sk);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 19, 10.5, 10.5, sk);
    P.poly([[29.5, 18], [29, 10], [33, 5], [38, 6], [41, 3], [44, 6], [49, 5], [52, 11], [51.5, 18], [48, 12], [44, 14], [40, 11.5], [36, 14], [33, 12]], '#1e1a24');
    P.poly([[28, 19], [30, 8], [40.5, 3.6], [51, 8], [53, 19], [50.6, 19], [48.6, 10], [40.5, 6.6], [32.4, 10], [30.4, 19]], '#2a2a34');
    P.box(25.6, 15, 6.4, 10.5, 2.6, '#2a2a34'); P.box(49, 15, 6.4, 10.5, 2.6, '#2a2a34');
    P.rect(26.4, 17.5, 1.3, 5.5, '#5af0ff', 1); P.rect(53.3, 17.5, 1.3, 5.5, '#5af0ff', 1);
    for (const x of [32, 41.6]) { P.box(x, 17.4, 7.6, 5.4, 1.4, '#1a1a22', 1); P.rect(x + 0.8, 18.2, 6, 3.8, 'rgba(150,220,255,.6)', 1); P.line(x + 1.2, 21.4, x + 4, 18.6, 'rgba(255,255,255,.8)', 0.6); }
    P.rect(39.6, 19, 2, 0.8, '#1a1a22', 1);
    for (const x of [35.8, 45.4]) P.ell(x, 20.2, 1, 1.3, '#1a1028', 1);
    P.line(38, 26, 43.5, 25.2, '#8a4a3a', 0.8);
  },
  tengu(P) { // 富士山の天狗（つぎの一手を、さきに打つ）
    for (const s of [1, -1]) { const X = x => 40.5 + (x - 40.5) * s;
      P.poly([[X(31), 30], [X(9), 12], [X(3), 24], [X(6), 38], [X(14), 46], [X(28), 46]], '#2a2420');
      for (const [a, b] of [[[X(12), 18], [X(26), 40]], [[X(7), 28], [X(25), 43]], [[X(10), 39], [X(25), 45]]]) P.line(a[0], a[1], b[0], b[1], 'rgba(90,80,70,.7)', 0.7);
      P.poly([[X(9), 12], [X(5), 9], [X(7), 15]], '#1a1614'); }
    P.rect(28.6, 72, 10, 2.4, '#8a6a40'); P.rect(42, 72, 10, 2.4, '#8a6a40'); P.rect(29.6, 74, 2, 2.2, '#6a4a28'); P.rect(35.6, 74, 2, 2.2, '#6a4a28'); P.rect(43, 74, 2, 2.2, '#6a4a28'); P.rect(49, 74, 2, 2.2, '#6a4a28');
    P.poly([[28, 52], [53, 52], [56, 72], [25, 72]], '#e8e6dc'); P.line(40.5, 56, 40.5, 72, 'rgba(160,150,130,.6)', 0.8);
    P.poly([[27, 32], [16, 50], [24, 54], [31, 40]], '#ecebe2'); P.poly([[54, 32], [64, 46], [58, 50], [50, 40]], '#ecebe2');
    P.box(27, 30, 27, 25, 6, '#f2f0e8');
    P.line(34, 32, 34, 52, 'rgba(160,150,130,.5)', 0.6); P.line(47, 32, 47, 52, 'rgba(160,150,130,.5)', 0.6);
    for (const [x, y] of [[33.6, 37], [47.4, 37], [33.6, 45], [47.4, 45]]) { P.ell(x, y, 2.8, 2.8, '#e8a030'); P.dot(x - 1, y - 1, 'rgba(255,255,255,.5)', 1, 1); }
    P.rect(27, 50, 27, 3, '#5a3a8a');
    P.ell(21, 53, 3.8, 3.8, '#d8402a');
    P.line(61, 40, 58.5, 51, '#6a4a28', 1.4);
    P.poly([[60.5, 41], [54, 28], [56, 19], [62, 13], [68.6, 17], [71, 26], [66, 40]], '#3a5a2a');
    for (const [x, y] of [[55, 27], [57, 19], [62, 14], [68, 18], [70, 26]]) P.line(62, 39, x, y, 'rgba(160,200,120,.6)', 0.6);
    P.ell(62, 41, 3.6, 3.4, '#d8402a');
    P.rect(36, 25, 9, 6, '#d8402a'); P.ell(40.5, 18, 10.5, 10.5, '#d8402a');
    P.poly([[30, 14], [27, 30], [32, 24], [34, 34], [37, 26], [40.5, 36], [44, 26], [47, 34], [49, 24], [54, 30], [51, 14], [47, 24], [40.5, 26], [34, 24]], '#f2f2f2');
    P.poly([[29.6, 10], [24, 20], [30.4, 18]], '#f2f2f2'); P.poly([[51.4, 10], [57, 20], [50.6, 18]], '#f2f2f2');
    P.poly([[36.6, 6], [44.4, 6], [46.4, 9], [40.5, 11.4], [34.6, 9]], '#141414'); P.line(34, 10, 30.5, 14, '#141414', 0.6);
    P.line(32.6, 13.6, 38.6, 15.6, '#f2f2f2', 2); P.line(42.4, 15.6, 48.4, 13.6, '#f2f2f2', 2);
    for (const x of [35.6, 45.4]) { P.ell(x, 17.8, 1.8, 1.8, '#ffd23f', 1); P.ell(x, 17.8, 0.8, 1.2, '#1a1010', 1); }
    P.poly([[39, 17.6], [43.8, 19.6], [28, 28.4], [26.6, 26.2]], '#8a1a10'); P.poly([[39, 17.6], [43, 18.8], [28.4, 26.6], [27.2, 25.4]], '#ff6a4a'); P.dot(30, 24.8, 'rgba(255,240,220,.6)', 5, 0.7);
    P.line(37, 24.5, 44, 24.5, '#5a1410', 1);
  },
  yukionna(P) { // 雪国の雪女（温泉に入ると、とけてしまう）
    P.poly([[28, 12], [21, 60], [30, 64], [40.5, 30], [51, 64], [60, 60], [53, 12]], '#121420');
    P.poly([[27, 30], [54, 30], [60, 76], [21, 76]], '#eef4ff');
    for (const [a, b] of [[[30, 52], [27, 76]], [[40.5, 52], [40.5, 76]], [[50, 52], [54, 76]]]) P.line(a[0], a[1], b[0], b[1], 'rgba(150,180,220,.45)', 0.7);
    P.poly([[40.5, 52], [36, 76], [46, 76]], '#e2ecfa');
    for (const [x, y] of [[29, 62], [48, 58], [35, 70], [52, 69], [44, 64]]) { P.line(x - 1.6, y, x + 1.6, y, '#a8ccf0', 0.6); P.line(x, y - 1.6, x, y + 1.6, '#a8ccf0', 0.6); }
    P.poly([[27, 32], [16, 40], [15, 62], [26, 60], [30, 42]], '#e4eefc'); P.poly([[54, 32], [65, 40], [66, 62], [55, 60], [51, 42]], '#e4eefc');
    P.rect(28, 46, 25, 6, '#8ac8f0'); P.line(28, 49, 53, 49, '#e8f4ff', 0.8); P.rect(38, 46, 5, 6, '#6aa8d8');
    P.poly([[35.6, 30], [40.5, 39], [45.4, 30]], '#f8faff'); P.line(36.5, 30, 40.5, 37.4, '#8ac8f0', 0.8); P.line(44.5, 30, 40.5, 37.4, '#8ac8f0', 0.8);
    P.ell(25, 58.5, 2.8, 2.4, '#f4f6ff'); P.ell(56, 58.5, 2.8, 2.4, '#f4f6ff');
    P.rect(37.5, 25, 6, 6, '#f4f6ff'); P.ell(40.5, 19, 10, 10.5, '#f4f6ff');
    P.poly([[30, 17], [31, 9], [40.5, 6.6], [50, 9], [51, 17], [47, 12.6], [40.5, 11.4], [34, 12.6]], '#121420');
    P.poly([[30.6, 15], [29, 36], [32.6, 36], [33.2, 18]], '#121420'); P.poly([[50.4, 15], [52, 36], [48.4, 36], [47.8, 18]], '#121420');
    P.dot(34, 9.4, 'rgba(160,190,255,.4)', 6, 0.8);
    P.line(34.6, 20, 38.6, 20.6, '#1a2030', 1.3); P.line(42.4, 20.6, 46.4, 20, '#1a2030', 1.3);
    P.line(35, 21.4, 38.2, 21.8, 'rgba(120,170,230,.7)', 0.5); P.line(42.8, 21.8, 46, 21.4, 'rgba(120,170,230,.7)', 0.5);
    P.ell(40.5, 25.4, 1.7, 0.8, '#8aaee8', 1);
    P.ell(33.5, 23.6, 2.2, 1, 'rgba(180,200,255,.4)', 1); P.ell(47.5, 23.6, 2.2, 1, 'rgba(180,200,255,.4)', 1);
    P.ell(32, 28, 3.4, 1.6, 'rgba(220,240,255,.45)', 1);
    for (const [x, y, r] of [[10, 18, 1.6], [70, 26, 1.4], [14, 66, 1.2], [68, 60, 1.6], [62, 10, 1]]) { P.line(x - r, y, x + r, y, '#ffffff', 0.6); P.line(x, y - r, x, y + r, '#ffffff', 0.6); P.line(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, '#ffffff', 0.4); P.line(x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7, '#ffffff', 0.4); }
  },
  kuma(P) { // 北の大地のヒグマ（子グマを守る母さん）
    const br = '#6a4428', dk = '#54341e';
    P.ell(31, 70, 7.4, 7, dk); P.ell(50, 70, 7.4, 7, dk);
    for (const x of [27, 30, 33, 46, 49, 52]) P.line(x, 75, x - 0.4, 77.4, '#e8dcc0', 0.8);
    P.poly([[24, 36], [10, 22], [5, 28], [18, 46]], '#5e3c24'); P.poly([[57, 36], [71, 22], [76, 28], [63, 46]], '#5e3c24');
    P.ell(8, 22, 5.6, 5, '#5e3c24'); P.ell(73, 22, 5.6, 5, '#5e3c24');
    for (const [x, d] of [[4, -1], [6.5, -1], [9, -1], [71.5, 1], [74, 1], [76.5, 1]]) P.line(x, 18.6, x + d * 0.6, 15.6, '#efe4cc', 0.9);
    P.ell(40.5, 48, 21, 22, br); P.ell(40.5, 52, 13, 14, '#8a5c36');
    P.ell(40.5, 30, 15, 8, dk);
    for (let i = 0; i < 26; i++) { const x = 22 + (i * 7.7) % 37, y = 32 + (i * 5.3) % 32; P.line(x, y, x + 1.2, y + 2.6, 'rgba(40,24,12,.45)', 0.6); }
    P.ell(40.5, 20, 12, 11, br); P.ell(30, 11, 4.2, 4.2, dk); P.ell(51, 11, 4.2, 4.2, dk); P.ell(30, 11, 2, 2, '#3a2414', 1); P.ell(51, 11, 2, 2, '#3a2414', 1);
    P.ell(40.5, 25.4, 6.6, 5, '#a87850'); P.ell(40.5, 22.4, 2.8, 1.9, '#1a1210'); P.dot(39.4, 21.6, 'rgba(255,255,255,.5)', 1.2, 0.6);
    P.poly([[36.6, 27], [44.4, 27], [42.8, 30.4], [38.2, 30.4]], '#5a1a14'); P.poly([[37.4, 27], [38.4, 27], [38, 28.8]], '#ffffff', 1); P.poly([[42.6, 27], [43.6, 27], [43, 28.8]], '#ffffff', 1);
    P.line(32, 15.4, 37, 16.6, '#2a1a0e', 1.2); P.line(44, 16.6, 49, 15.4, '#2a1a0e', 1.2);
    for (const x of [35, 46]) { P.ell(x, 18, 1.4, 1.6, '#1a1210', 1); P.dot(x - 0.6, 17.2, '#ffffff', 0.8, 0.8); }
  },
  yokozuna(P) { // じゃんけん東の大将（横綱）
    const sk = '#f2c4a0';
    P.ell(28.5, 68, 8.5, 9, sk); P.ell(52.5, 68, 8.5, 9, sk); P.ell(27, 75.6, 7, 2.6, '#e0ac88'); P.ell(54, 75.6, 7, 2.6, '#e0ac88');
    P.ell(13.5, 42, 7.4, 12.5, sk); P.ell(67.5, 42, 7.4, 12.5, sk); P.ell(12, 54.5, 6.2, 5.4, sk); P.ell(69, 54.5, 6.2, 5.4, sk);
    P.ell(40.5, 47, 23.5, 19, sk); P.ell(40.5, 35, 17.5, 10, sk);
    P.line(31, 38, 39, 39.4, 'rgba(180,110,80,.45)', 0.8); P.line(42, 39.4, 50, 38, 'rgba(180,110,80,.45)', 0.8); P.ell(40.5, 50, 1.3, 1, 'rgba(160,90,60,.6)', 1);
    P.poly([[18, 52], [63, 52], [60, 62], [47, 64], [40.5, 70], [34, 64], [21, 62]], '#1a1a24');
    P.box(16, 46.5, 49, 7.5, 3.6, '#f8f6ee'); for (let x = 18; x < 64; x += 3.6) P.line(x, 47, x + 3, 53.6, '#c8c4b8', 0.8);
    for (const x of [29, 40.5, 52]) P.poly([[x - 2.2, 54], [x + 2.2, 54], [x + 0.4, 57.6], [x + 3, 57.6], [x - 0.6, 64], [x + 0.6, 59.4], [x - 2.4, 59.4]], '#ffffff', 1);
    P.rect(36, 25, 9, 6, sk); P.ell(40.5, 19, 11, 11, sk);
    P.ell(29.4, 20, 2.2, 3.2, '#e0a880'); P.ell(51.6, 20, 2.2, 3.2, '#e0a880');
    P.poly([[30, 15], [32, 9], [40.5, 7.4], [49, 9], [51, 15], [48, 11.6], [40.5, 10.6], [33, 11.6]], '#141418');
    P.ell(40.5, 7.8, 6.4, 2.4, '#141418'); P.poly([[33.6, 7.4], [40.5, 1.4], [47.4, 7.4], [43.4, 8.2], [40.5, 5.6], [37.6, 8.2]], '#141418'); P.dot(37, 4.6, 'rgba(160,170,220,.5)', 4, 0.6);
    P.line(33.4, 15, 38.4, 16.8, '#141418', 2); P.line(42.6, 16.8, 47.6, 15, '#141418', 2);
    for (const x of [35.8, 45.2]) { P.ell(x, 19.4, 1.5, 1.3, '#1a1028', 1); P.dot(x - 0.6, 18.8, '#ffffff', 0.7, 0.7); }
    P.line(40.5, 19, 39.6, 22.8, '#c88a68', 0.9); P.line(37, 25.6, 44, 25.6, '#7a3a28', 1.2);
    P.ell(32, 24, 2.6, 1.4, 'rgba(255,110,90,.35)', 1); P.ell(49, 24, 2.6, 1.4, 'rgba(255,110,90,.35)', 1);
  },
};

// ================= 第6章から：東日本（80ドット・光の向き・落ちる影・ピントの奥行き・天気） =================
function soft5(c, r) { // 奥の景色をすこしぼかす（ピントの奥行き）
  if (!r) return; const w = c.width, h = c.height, g = c.getContext('2d'); let im; try { im = g.getImageData(0, 0, w, h); } catch (e) { return; } if (!im || !im.data) return;
  const d = im.data, tmp = new Float32Array(d.length), n = r * 2 + 1;
  for (let y = 0; y < h; y++) for (let k = 0; k < 4; k++) { let s = 0; for (let x = -r; x <= r; x++) s += d[(y * w + Math.min(w - 1, Math.max(0, x))) * 4 + k]; for (let x = 0; x < w; x++) { tmp[(y * w + x) * 4 + k] = s / n; s += d[(y * w + Math.min(w - 1, x + r + 1)) * 4 + k] - d[(y * w + Math.max(0, x - r)) * 4 + k]; } }
  for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[(Math.min(h - 1, Math.max(0, y)) * w + x) * 4 + k]; for (let y = 0; y < h; y++) { d[(y * w + x) * 4 + k] = s / n; s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * 4 + k] - tmp[(Math.max(0, y - r) * w + x) * 4 + k]; } }
  g.putImageData(im, 0, 0);
}
// 光の向きで陰影をつけたキャラ：ふちからの距離で「ふくらみ」を作り、光に向いた面を明るく、反対を暗く、つやを少し
function lit5(name, dir, col) {
  const key = `${name}#l${dir}${col}`; if (sprite[key]) return sprite[key];
  const src = sprite(name), w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  try {
    const sd = src.getContext('2d').getImageData(0, 0, w, h).data, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, N = w * h, CAP = 7;
    const ds = new Float32Array(N); for (let i = 0; i < N; i++) ds[i] = sd[i * 4 + 3] > 0 ? 99 : 0;
    const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : ds[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (ds[i]) ds[i] = Math.min(ds[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (ds[i]) ds[i] = Math.min(ds[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4); }
    const hh = new Float32Array(N);
    for (let i = 0; i < N; i++) { if (!ds[i]) continue; const u = 1 - Math.min(ds[i], CAP) / CAP, j = i * 4; hh[i] = CAP * Math.sqrt(1 - u * u) + (sd[j] * 0.3 + sd[j + 1] * 0.59 + sd[j + 2] * 0.11) / 255 * 1.6; }
    const a = dir / 16 * Math.PI * 2; let lx = Math.cos(a) * 0.72, ly = Math.sin(a) * 0.72, lz = 0.7; const ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
    let hx = lx, hy = ly, hz = lz + 1; const hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    const [tr, tg, tb] = hexRGB(col), H = (x, y) => { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); const i = y * w + x; return ds[i] ? hh[i] : 0; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4; if (!sd[j + 3]) continue;
      let nx = -(H(x + 1, y) - H(x - 1, y)) * 0.5, ny = -(H(x, y + 1) - H(x, y - 1)) * 0.5, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const df = Math.max(0, nx * lx + ny * ly + nz * lz), sp = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 26) * 0.32, f = 0.62 + df * 0.55;
      d[j] = Math.min(255, sd[j] * f * (0.86 + 0.14 * tr / 255) + sp * tr); d[j + 1] = Math.min(255, sd[j + 1] * f * (0.86 + 0.14 * tg / 255) + sp * tg); d[j + 2] = Math.min(255, sd[j + 2] * f * (0.86 + 0.14 * tb / 255) + sp * tb); d[j + 3] = sd[j + 3];
    }
    g.putImageData(im, 0, 0);
  } catch (e) { c.getContext('2d').drawImage(src, 0, 0); }
  return (sprite[key] = c);
}
function lightDir5(B, W, H, e) { const k = B.key || B.sun; if (!k) return 10; const a = Math.atan2(k[1] * H - (e.y + e.s * 0.4), k[0] * W - (e.x + e.s / 2)); return ((Math.round(a / (Math.PI * 2) * 16) % 16) + 16) % 16; }
function darkSil(name) { const k = `${name}#ds`; if (sprite[k]) return sprite[k]; const src = sprite(name), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0a1e'; g.fillRect(0, 0, c.width, c.height); return (sprite[k] = c); }
// 地面に落ちる影：光と反対へ、つぶして斜めにのばす
function shadow5(g, spr, x, y, s, a, B, W, H) {
  const L = B.sun || B.key; if (!L || !B.cast || a <= 0.05) return;
  reflect4(g, spr, -9999, 0, 1, 0, 0, 0); const src = darkSil(spr), w = src.width, fb = FOOT4[spr], k = s / w, foot = Math.round(y + (fb + 1) * k), sq = 0.34;
  const cx = x + s / 2, len = Math.max(-1.4, Math.min(1.4, (cx - L[0] * W) / W * 2.2)), rh = Math.round((fb + 1) * k * sq);
  for (let j = 0; j < rh; j++) { const sy = Math.floor(fb - j / (k * sq)); if (sy < 0) break; g.globalAlpha = a * B.cast * (1 - j / rh * 0.55); g.drawImage(src, 0, sy, w, 1, Math.round(x + j / sq * len), foot + j - 1, s, 1); }
  g.globalAlpha = 1;
}
// 光るもの（第6章）
const GLOW5 = {hero5: [40, 50, '#9af0ff', 0.18], gamer: [40, 48, '#5af0ff', 0.2], yukionna: [40, 26, '#cfe8ff', 0.16]};
Object.assign(GLOW4, GLOW5);
// ---- 天気
function rain5(g, W, y0, y1, t, n, seed, col, len, sl) { const R = seeded(seed), h = y1 - y0; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < n; i++) { const sp = 240 + R() * 160, x = ((R() * (W + 60) - t * sp * sl) % (W + 60) + W + 60) % (W + 60) - 30, yy = y0 + (R() * h + t * sp) % h, L = len * (0.6 + R() * 0.6); g.moveTo(x, yy); g.lineTo(x + sl * L, yy - L); } g.stroke(); }
function splash5(g, W, y0, y1, t, n, seed, col) { const R = seeded(seed); for (let i = 0; i < n; i++) { const o = R(), p = (t * 1.7 + o) % 1, cyc = Math.floor(t * 1.7 + o), R2 = seeded(seed * 31 + i * 97 + cyc * 13 + 7), _ = R2() + R2(), x = R2() * W, y = y0 + R2() * (y1 - y0), r = 1 + p * (2 + (y - y0) / (y1 - y0) * 4); g.strokeStyle = col.replace('A', ((1 - p) * 0.7).toFixed(2)); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); g.stroke(); } }
function snow5(g, W, y0, y1, t, n, seed, col, big, drift = 6) { const R = seeded(seed), h = y1 - y0; g.fillStyle = col; for (let i = 0; i < n; i++) { const sp = 10 + R() * 22, s = R() < big ? 2 : 1, x = ((R() * (W + 20) + t * drift + Math.sin(t * 0.9 + i) * 5) % (W + 20) + W + 20) % (W + 20) - 10, y = y0 + (R() * h + t * sp * s) % h; g.fillRect(Math.round(x), Math.round(y), s, s); } }
function petals5(g, W, y0, y1, t, n, seed, cols) { const R = seeded(seed), h = y1 - y0; for (let i = 0; i < n; i++) { const sp = 9 + R() * 14, x = ((R() * (W + 30) + t * (14 + R() * 10) + Math.sin(t * 1.3 + i) * 7) % (W + 30) + W + 30) % (W + 30) - 15, y = y0 + (R() * h + t * sp) % h, fl = Math.sin(t * 5 + i * 2) > 0; g.fillStyle = cols[i % cols.length]; g.fillRect(Math.round(x), Math.round(y), fl ? 2 : 1, fl ? 1 : 2); } }
function steam5(g, x, y, t, n, seed, w, h, a) { const R = seeded(seed); for (let i = 0; i < n; i++) { const o = R(), p = (t * (0.12 + R() * 0.08) + o) % 1, xx = x + (R() - 0.5) * w + Math.sin(t * 0.8 + i) * w * 0.18 * p, yy = y - p * h, r = (0.3 + p * 0.9) * w * 0.32; glow(g, xx, yy, r, `rgba(236,240,250,${(a * Math.sin(p * Math.PI)).toFixed(3)})`); } }
function firework5(g, x, y, t, per, off, col, r) { // ひらく花火。明るさを返す
  const p = ((t + off) % per) / per; if (p < 0.1) { const yy = y + r * 2.4 * (1 - p / 0.1); g.fillStyle = 'rgba(255,240,200,.9)'; g.fillRect(Math.round(x), Math.round(yy), 1, 3); return 0; }
  const q = (p - 0.1) / 0.55; if (q > 1) return 0; const [cr, cg, cb] = hexRGB(col), rr = r * (1 - (1 - q) ** 2.2), drop = q * q * r * 0.3, al = (1 - q) ** 1.2;
  if (q < 0.3) glow(g, x, y, r * 1.3, `rgba(${cr},${cg},${cb},${(0.35 * (1 - q / 0.3)).toFixed(2)})`);
  for (let k = 0; k < 26; k++) { const an = k / 26 * Math.PI * 2 + off, sx = x + Math.cos(an) * rr, sy = y + Math.sin(an) * rr + drop; g.fillStyle = `rgba(${cr},${cg},${cb},${al.toFixed(2)})`; g.fillRect(Math.round(sx), Math.round(sy), 2, 2); g.fillStyle = `rgba(255,250,230,${(al * 0.5).toFixed(2)})`; g.fillRect(Math.round(x + Math.cos(an) * rr * 0.7), Math.round(y + Math.sin(an) * rr * 0.7 + drop * 0.6), 1, 1); }
  return al * (q < 0.3 ? 1 : 0.5);
}
// ---- 景色の部品
function sky5(g, W, y1, cols) { g.fillStyle = lg(g, 0, 0, 0, y1, cols); g.fillRect(0, 0, W, Math.ceil(y1) + 1); }
function bld5(g, x, base, w, h, col, win, p, R, hc) { x = Math.round(x); w = Math.round(w); h = Math.round(h); g.fillStyle = col; g.fillRect(x, base - h, w, h + 1); if (hc) { g.fillStyle = hc; g.fillRect(x, base - h, Math.max(1, Math.round(w * 0.18)), h); } if (win) for (let wy = base - h + 3; wy < base - 3; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (R() < p) { g.fillStyle = typeof win === 'string' ? win : win[(R() * win.length) | 0]; g.fillRect(wx, wy, 2, 2); } }
function crane5(g, x, base, h, col, hc) { const w = h * 0.36; g.fillStyle = col; for (const dx of [-w / 2, w / 2]) g.fillRect(Math.round(x + dx - 1), Math.round(base - h), 3, Math.round(h)); g.fillRect(Math.round(x - w / 2), Math.round(base - h * 0.42), Math.round(w), 2); g.fillRect(Math.round(x - h * 0.55), Math.round(base - h), Math.round(h * 1.2), 3); g.fillRect(Math.round(x - w / 2 - 1), Math.round(base - h * 1.16), 3, Math.round(h * 0.16)); g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x - w / 2, base - h * 1.16); g.lineTo(x - h * 0.55, base - h); g.moveTo(x - w / 2, base - h * 1.16); g.lineTo(x + h * 0.62, base - h); g.moveTo(x - w / 2, base - h * 0.42); g.lineTo(x + w / 2, base - h); g.moveTo(x + w / 2, base - h * 0.42); g.lineTo(x - w / 2, base - h); g.stroke(); g.fillRect(Math.round(x + h * 0.1), Math.round(base - h + 3), 1, Math.round(h * 0.3)); if (hc) { g.fillStyle = hc; g.fillRect(Math.round(x - h * 0.55), Math.round(base - h), Math.round(h * 1.2), 1); } }
function cont5(g, x, y, w, h, col) { x = Math.round(x); y = Math.round(y); g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.22)'; for (let k = x + 2; k < x + w - 1; k += 3) g.fillRect(k, y + 1, 1, h - 2); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + h - 1, w, 1); }
function lantern5(g, x, y, r, col, lit = 1) { if (lit) glow(g, x, y, r * 3.2, 'rgba(255,150,80,.3)'); oval(g, x, y, r * 0.78, r, col); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = -2; k <= 2; k++) g.fillRect(Math.round(x - r * 0.72 * Math.sqrt(1 - (k / 2.6) ** 2)), Math.round(y + k * r * 0.36), Math.round(r * 1.44 * Math.sqrt(1 - (k / 2.6) ** 2)), 1); oval(g, x - r * 0.25, y - r * 0.2, r * 0.22, r * 0.45, 'rgba(255,230,180,.45)'); g.fillStyle = '#1a1414'; g.fillRect(Math.round(x - r * 0.45), Math.round(y - r - 1), Math.round(r * 0.9), 2); g.fillRect(Math.round(x - r * 0.45), Math.round(y + r - 1), Math.round(r * 0.9), 2); }
function neon5(g, x, y, w, h, col, seed) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#16121e'; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); const R = seeded(seed), cw = Math.max(3, w - 4); for (let yy = y + 3; yy < y + h - 4; yy += cw + 2) { for (let k = 0; k < 5; k++) { const a = R(), bx = x + 2 + Math.round(R() * (cw - 2)), by = yy + Math.round(R() * (cw - 2)); a < 0.5 ? g.fillRect(bx - 1, by, Math.round(cw * 0.6), 1) : g.fillRect(bx, by - 1, 1, Math.round(cw * 0.6)); } } }
function fuji5(g, cx, base, hw, h, col, snow, R) { const L = [], Rt = []; for (let k = 0; k <= 12; k++) { const u = k / 12, ww = hw * ((1 - u) ** 1.7 * 0.9 + 0.1); L.push([cx - ww, base - h * u]); Rt.unshift([cx + ww, base - h * u]); } shape(g, [...L, ...Rt], col); const S = []; for (let k = 0; k <= 12; k++) { const u = 0.6 + k / 12 * 0.4, ww = hw * ((1 - u) ** 1.7 * 0.9 + 0.1); S.push([cx - ww, base - h * u]); } const S2 = S.map(([x, y]) => [2 * cx - x, y]).reverse(), J = []; for (let k = 0; k <= 10; k++) { const x = S[0][0] + (S2[S2.length - 1][0] - S[0][0]) * k / 10; J.push([x, base - h * (0.6 - (k % 2 ? 0.07 + R() * 0.06 : 0))]); } shape(g, [...J.reverse(), ...S, ...S2], snow); }
function sakura5(g, x, yb, s, R, light) { g.strokeStyle = '#3a2420'; g.lineWidth = Math.max(2, s * 0.08); g.beginPath(); g.moveTo(x, yb); g.lineTo(x - s * 0.05, yb - s * 0.55); g.lineTo(x - s * 0.35, yb - s * 0.85); g.moveTo(x - s * 0.04, yb - s * 0.5); g.lineTo(x + s * 0.3, yb - s * 0.8); g.stroke(); const cols = ['#e8a8c0', '#f4c4d4', '#fbe0ea', '#d890ae']; for (let k = 0; k < 26; k++) { const a = R() * Math.PI * 2, d = R() * s * 0.45; oval(g, x + Math.cos(a) * d * 1.3, yb - s * 0.82 + Math.sin(a) * d * 0.6, s * (0.1 + R() * 0.1), s * (0.08 + R() * 0.07), cols[k % 4]); } if (light) for (let k = 0; k < 8; k++) oval(g, x - s * 0.3 + R() * s * 0.5, yb - s * 1.05 + R() * s * 0.2, s * 0.08, s * 0.05, 'rgba(255,245,250,.8)'); }
function birch5(g, x, yb, h, w, R) { x = Math.round(x); g.fillStyle = '#e8ecee'; g.fillRect(x, Math.round(yb - h), w, Math.round(h)); g.fillStyle = 'rgba(150,170,190,.6)'; g.fillRect(x + w - 1, Math.round(yb - h), 1, Math.round(h)); g.fillStyle = '#2a2a30'; for (let y = yb - h + 4; y < yb - 2; y += 4 + R() * 7) g.fillRect(x + Math.round(R() * (w - 2)), Math.round(y), Math.max(1, Math.round(w * (0.3 + R() * 0.4))), 1); g.strokeStyle = 'rgba(70,60,60,.8)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 4; k++) { const y = yb - h * (0.55 + R() * 0.4), d = R() < 0.5 ? -1 : 1; g.moveTo(x + w / 2, y); g.lineTo(x + w / 2 + d * h * 0.18, y - h * 0.12); } g.stroke(); }
function torii5(g, x, yb, w, h, col) { const p = Math.max(2, Math.round(w * 0.08)); g.fillStyle = col; g.fillRect(Math.round(x - w * 0.36), Math.round(yb - h), p, Math.round(h)); g.fillRect(Math.round(x + w * 0.36 - p), Math.round(yb - h), p, Math.round(h)); g.fillRect(Math.round(x - w * 0.42), Math.round(yb - h * 0.78), Math.round(w * 0.84), Math.max(2, p - 1)); shape(g, [[x - w * 0.55, yb - h * 1.02], [x + w * 0.55, yb - h * 1.02], [x + w * 0.48, yb - h * 0.9], [x - w * 0.48, yb - h * 0.9]], col); g.fillStyle = '#1a1414'; g.fillRect(Math.round(x - w * 0.55), Math.round(yb - h * 1.06), Math.round(w * 1.1), 2); }
function toro5(g, x, yb, s, lit) { g.fillStyle = '#7a7a80'; g.fillRect(Math.round(x - s * 0.12), Math.round(yb - s * 0.55), Math.round(s * 0.24), Math.round(s * 0.55)); g.fillRect(Math.round(x - s * 0.3), Math.round(yb - s * 0.62), Math.round(s * 0.6), Math.round(s * 0.08)); g.fillStyle = '#8a8a90'; g.fillRect(Math.round(x - s * 0.22), Math.round(yb - s * 0.86), Math.round(s * 0.44), Math.round(s * 0.24)); shape(g, [[x - s * 0.42, yb - s * 0.86], [x + s * 0.42, yb - s * 0.86], [x + s * 0.12, yb - s * 1.05], [x - s * 0.12, yb - s * 1.05]], '#6a6a72'); if (lit) { g.fillStyle = '#ffd890'; g.fillRect(Math.round(x - s * 0.12), Math.round(yb - s * 0.8), Math.round(s * 0.24), Math.round(s * 0.12)); } }
function persp5(g, W, fy, y0, y1, vx, vy, n, col, w0) { // 奥へすぼまる線（道・横断歩道）
  for (let k = 0; k <= n; k++) { const u = k / n, xb = W * (-0.2 + u * 1.4), x0 = vx + (xb - vx) * ((y0 - vy) / (y1 - vy)); shape(g, [[x0 - w0 * 0.25, y0], [x0 + w0 * 0.25, y0], [xb + w0, y1], [xb - w0, y1]], col); } }
function pave5(g, W, y0, H, col, line, R, n) { g.fillStyle = col; g.fillRect(0, y0, W, H - y0); g.fillStyle = line; let y = y0, s = 3; while (y < H) { g.fillRect(0, Math.round(y), W, 1); const off = (Math.round(y) * 7) % (s * 4); for (let x = -off; x < W; x += s * 4) g.fillRect(Math.round(x), Math.round(y), 1, Math.round(s)); y += s; s *= 1.18; } for (let k = 0; k < n; k++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.1)'; g.fillRect(Math.round(R() * W), Math.round(y0 + R() * (H - y0)), 2, 1); } }
function wires5(g, W, y, col) { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(-5, y + k * 5); g.quadraticCurveTo(W * 0.5, y + k * 5 + 16, W + 5, y + k * 5 - 4); } g.stroke(); }
function gulls5(g, W, fy, t, n, seed) { for (let i = 0; i < n; i++) { const p = (t * 0.035 + i / n + seed * 0.1) % 1, x = W * (1.1 - p * 1.2), y = fy * (0.12 + (i % 3) * 0.07) + Math.sin(t * 1.4 + i) * 3, w = Math.sin(t * 6 + i) > 0 ? 1 : 0; g.fillStyle = '#fafafa'; g.fillRect(Math.round(x - 3), Math.round(y - w), 3, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 3, 1); } }
function wetRef5(g, x, y0, y1, w, col, t, i) { const [r, gg, b] = hexRGB(col); for (let y = y0; y < y1; y += 2) { const u = (y - y0) / (y1 - y0), off = Math.sin(t * 3 + y * 0.6 + i) * (1 + u * 2); g.fillStyle = `rgba(${r},${gg},${b},${(0.35 * (1 - u)).toFixed(2)})`; g.fillRect(Math.round(x + off - w / 2), y, Math.max(1, Math.round(w)), 1); } }

const BG5 = {
  port: { // 東の港町：朝。左から朝日、キリンのようなクレーン
    sun: [0.16, 0.14], cast: 0.4, dof: 1, grade: {mul: ['#fff2e2', '#f2f2ff'], add: 'rgba(255,200,150,.05)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.6), R = seeded(61);
      sky5(g, W, hy, ['#6a9ae0', '#9cc0ea', '#e8dcd8', '#ffd2a8']);
      glow(g, W * 0.16, fy * 0.14, W * 0.5, 'rgba(255,230,190,.55)'); oval(g, W * 0.16, fy * 0.14, W * 0.032, W * 0.032, '#fff8e4');
      cloud4(g, W * 0.5, fy * 0.16, W * 0.24, '#f2e8ea', '#fff6f0'); cloud4(g, W * 0.86, fy * 0.3, W * 0.15, '#e8dce4');
      for (let k = 0; k < 20; k++) bld5(g, W * (0.38 + k * 0.034), hy, W * (0.02 + R() * 0.02), fy * (0.04 + R() * 0.14), k % 3 ? '#8a9ab8' : '#9aa6c0', 'rgba(255,240,200,.5)', 0.08, R, 'rgba(255,230,200,.3)');
      bld5(g, W * 0.7, hy, W * 0.022, fy * 0.3, '#9aa8c4', null, 0, R, 'rgba(255,230,200,.35)'); g.fillStyle = '#c8d0e0'; g.fillRect(Math.round(W * 0.709), Math.round(hy - fy * 0.36), 1, Math.round(fy * 0.06));
      sea4(g, W, hy, fy - 6, ['#4a7ac0', '#3a78b4', '#3a86b0'], seeded(62), 110, 'rgba(255,235,210,.6)');
      for (const [x, h] of [[0.06, 0.5], [0.24, 0.44], [0.88, 0.48]]) crane5(g, W * x, fy - 6, fy * h, '#c84a3a', 'rgba(255,220,190,.6)');
      const cc = ['#3a6aa8', '#c85a3a', '#e8b03a', '#4a9a6a', '#8a4a8a', '#d8d8d8'];
      for (let k = 0; k < 9; k++) for (let j = 0; j < 1 + (k * 5) % 3; j++) cont5(g, W * (0.34 + k * 0.045), fy - 6 - (j + 1) * 7, Math.round(W * 0.042), 7, cc[(k * 3 + j * 2) % 6]);
    },
    mid(g, W, H, fy) { const R = seeded(63);
      g.fillStyle = lg(g, 0, fy - 6, 0, H, ['#8a8a8c', '#a8a49c', '#bab4a8']); g.fillRect(0, fy - 6, W, H - fy + 6);
      g.fillStyle = '#e8c84a'; g.fillRect(0, fy - 6, W, 2); g.fillStyle = '#5a5a5c'; g.fillRect(0, fy - 4, W, 1);
      for (let k = 0; k < 900; k++) { g.fillStyle = R() < 0.5 ? 'rgba(60,60,60,.25)' : 'rgba(255,255,250,.18)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); }
      for (let k = 0; k < 7; k++) { const y = fy + (H - fy) * (0.15 + k * 0.13); g.fillStyle = 'rgba(80,80,80,.2)'; g.fillRect(0, Math.round(y), W, 1); }
      for (const x of [0.12, 0.9]) { const bx = W * x, by = fy + (H - fy) * 0.18; g.fillStyle = '#2a2a30'; g.fillRect(Math.round(bx - 5), Math.round(by), 10, 12); oval(g, bx, by, 7, 3, '#3a3a42'); oval(g, bx - 2, by - 1, 3, 1, 'rgba(255,255,255,.3)'); }
      g.strokeStyle = '#d8c89a'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.12, fy + (H - fy) * 0.18); g.quadraticCurveTo(W * 0.04, fy - 2, -4, fy - 4); g.stroke();
      for (let k = 0; k < 3; k++) { const x = W * 0.84 + k * 9, y = fy + (H - fy) * 0.62; g.fillStyle = '#8a6a44'; g.fillRect(Math.round(x), Math.round(y - 10), 8, 10); g.fillStyle = 'rgba(255,230,190,.35)'; g.fillRect(Math.round(x), Math.round(y - 10), 8, 1); g.fillStyle = 'rgba(40,20,10,.4)'; g.fillRect(Math.round(x), Math.round(y - 5), 8, 1); }
    },
    near(g, W, H, fy) { g.fillStyle = '#2a2420'; g.fillRect(0, Math.round(H - 14), Math.round(W * 0.08), 14); oval(g, W * 0.04, H - 14, W * 0.05, 4, '#3a3028'); g.strokeStyle = '#b8a070'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(W * 0.04, H - 15 - k * 2, W * 0.035 - k * 2, 2.5, 0, 0, Math.PI * 2); g.stroke(); } },
    dy(g, W, H, fy, t) { ripples4(g, W, Math.round(fy * 0.6), fy - 6, t, 70, 61, 'rgba(255,240,220,A)'); gulls5(g, W, fy, t, 4, 1); },
    fx(g, W, H, fy, t) { beam(g, W * 0.16, 0, W * 0.03, W * 0.45, H, W * 0.2, 'rgba(255,225,180,.1)'); for (let i = 0; i < 7; i++) sparkle(g, W * (0.08 + ((i * 0.31) % 0.7)), fy * 0.62 + (i % 3) * 5, Math.sin(t * 2.2 + i * 2) * 1.5 - 0.5, 'rgba(255,250,230,A)'); },
    lights: (W, H, fy) => [{x: W * 0.16, y: fy * 0.14, r: W * 2.5, h: '#ffe0b0', a: 0, s: 0.4}],
  },
  chinatown: { // 中華街：夕ぐれ。赤いちょうちんと門、湯気
    amb: 'rgba(70,40,60,.42)', key: [0.5, 0.2, '#ffb070'], grade: {mul: ['#ffe8d8', '#ffe0d0'], add: 'rgba(255,120,60,.04)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.66), R = seeded(71);
      sky5(g, W, hy, ['#3a2a5a', '#8a4a6a', '#e87a5a', '#ffb070']);
      for (let k = 0; k < 14; k++) bld5(g, W * (-0.02 + k * 0.08), fy - 4, W * (0.06 + R() * 0.03), fy * (0.42 + R() * 0.2), '#4a2a3a', ['rgba(255,190,120,.8)', 'rgba(255,140,90,.7)'], 0.25, R); g.fillStyle = lg(g, 0, fy - fy * 0.16, 0, fy, ['rgba(255,150,90,0)', 'rgba(255,150,90,.35)']); g.fillRect(0, Math.round(fy - fy * 0.16), W, Math.round(fy * 0.16)); for (let k = 0; k < 12; k++) { g.fillStyle = ['#e8b83a', '#c8302a', '#ff9a5a'][k % 3]; g.fillRect(Math.round(W * (0.3 + k * 0.035)), Math.round(fy - 14 - (k % 3) * 3), 4, 3); }
      const gx = W * 0.5, gb = fy - 4, gw = W * 0.34, gh = fy * 0.62;
      g.fillStyle = '#b02a24'; for (const dx of [-0.42, -0.2, 0.2, 0.42]) g.fillRect(Math.round(gx + gw * dx - 3), Math.round(gb - gh * 0.72), 6, Math.round(gh * 0.72));
      g.fillStyle = 'rgba(255,200,150,.35)'; for (const dx of [-0.42, -0.2, 0.2, 0.42]) g.fillRect(Math.round(gx + gw * dx - 3), Math.round(gb - gh * 0.72), 1, Math.round(gh * 0.72));
      g.fillStyle = '#c8302a'; g.fillRect(Math.round(gx - gw * 0.5), Math.round(gb - gh * 0.62), Math.round(gw), 5); g.fillRect(Math.round(gx - gw * 0.5), Math.round(gb - gh * 0.8), Math.round(gw), 6);
      g.fillStyle = '#1a3a2a'; g.fillRect(Math.round(gx - gw * 0.12), Math.round(gb - gh * 0.79), Math.round(gw * 0.24), Math.round(gh * 0.16)); g.fillStyle = '#e8b83a'; g.fillRect(Math.round(gx - gw * 0.1), Math.round(gb - gh * 0.77), Math.round(gw * 0.2), 1); g.fillRect(Math.round(gx - gw * 0.1), Math.round(gb - gh * 0.65), Math.round(gw * 0.2), 1); for (let k = 0; k < 3; k++) g.fillRect(Math.round(gx - gw * 0.06 + k * gw * 0.05), Math.round(gb - gh * 0.75), 2, Math.round(gh * 0.08));
      for (const [y, w] of [[0.84, 0.62], [0.98, 0.4]]) { shape(g, [[gx - gw * w, gb - gh * y + 4], [gx + gw * w, gb - gh * y + 4], [gx + gw * w * 0.82, gb - gh * y - 4], [gx - gw * w * 0.82, gb - gh * y - 4]], '#2a6a4a'); g.fillStyle = 'rgba(160,230,180,.4)'; g.fillRect(Math.round(gx - gw * w * 0.82), Math.round(gb - gh * y - 4), Math.round(gw * w * 1.64), 1); shape(g, [[gx - gw * w - 4, gb - gh * y + 6], [gx - gw * w, gb - gh * y + 2], [gx - gw * w + 6, gb - gh * y + 4]], '#e8b83a'); shape(g, [[gx + gw * w + 4, gb - gh * y + 6], [gx + gw * w, gb - gh * y + 2], [gx + gw * w - 6, gb - gh * y + 4]], '#e8b83a'); }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s < 0 ? W * (0.02 + k * 0.07) : W * (0.98 - k * 0.07) - W * 0.06, h = fy * (0.5 - k * 0.06); g.fillStyle = k % 2 ? '#5a2a2a' : '#6a3030'; g.fillRect(Math.round(x), Math.round(fy - 4 - h), Math.round(W * 0.06), Math.round(h)); g.fillStyle = ['#c8302a', '#e8b83a', '#2a6a4a'][k % 3]; g.fillRect(Math.round(x + W * 0.012), Math.round(fy - 4 - h + 4), Math.round(W * 0.036), Math.round(h * 0.35)); g.fillStyle = 'rgba(255,200,140,.7)'; for (let j = 0; j < 3; j++) g.fillRect(Math.round(x + 3 + j * W * 0.018), Math.round(fy - 4 - h * 0.4), 3, 4); }
    },
    mid(g, W, H, fy) { const R = seeded(73); pave5(g, W, fy - 4, H, '#6a5a58', 'rgba(40,30,30,.4)', R, 400); g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(255,140,80,.18)', 'rgba(255,140,80,0)']); g.fillRect(0, fy - 4, W, H - fy + 4);
      for (const x of [0.06, 0.94]) { g.fillStyle = '#a03028'; g.fillRect(Math.round(W * x - 6), Math.round(fy + (H - fy) * 0.35 - 10), 12, 10); g.fillStyle = '#e8b83a'; g.fillRect(Math.round(W * x - 6), Math.round(fy + (H - fy) * 0.35 - 10), 12, 1); for (let k = 0; k < 3; k++) { g.fillStyle = '#d4ac64'; g.fillRect(Math.round(W * x - 5), Math.round(fy + (H - fy) * 0.35 - 16 - k * 4), 10, 4); g.fillStyle = 'rgba(120,80,30,.5)'; g.fillRect(Math.round(W * x - 5), Math.round(fy + (H - fy) * 0.35 - 13 - k * 4), 10, 1); } } },
    near(g, W, H, fy) { lantern5(g, W * 0.03, H * 0.16, W * 0.03, '#d8302a'); lantern5(g, W * 0.98, H * 0.12, W * 0.034, '#d8302a'); },
    dy(g, W, H, fy, t) { const R = seeded(74); g.strokeStyle = 'rgba(30,20,20,.8)'; g.lineWidth = 1; for (let r = 0; r < 2; r++) { const y0 = fy * (0.2 + r * 0.16); g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(W * 0.5, y0 + 18, W, y0); g.stroke(); for (let k = 1; k < 9; k++) { const u = k / 9, x = W * u, y = y0 + 4 * 18 * u * (1 - u) * 0.5 + 6 + Math.sin(t * 1.6 + k + r) * 1.2; lantern5(g, x, y, 4 + r, k % 3 ? '#d8302a' : '#e8b83a'); } }
      steam5(g, W * 0.06, fy + (H - fy) * 0.35 - 22, t, 6, 75, 14, 40, 0.35); steam5(g, W * 0.94, fy + (H - fy) * 0.35 - 22, t, 6, 76, 14, 40, 0.35); people(g, W, fy - 2, t, 7, 77, ['#2a1a24', '#3a2430', '#24161e']); },
    fx(g, W, H, fy, t) { for (let r = 0; r < 2; r++) for (let k = 1; k < 9; k++) { const u = k / 9; glow(g, W * u, fy * (0.2 + r * 0.16) + 4 * 18 * u * (1 - u) * 0.5 + 6, 14, `rgba(255,140,70,${(0.18 * flick(t, k + r * 9, 0.15)).toFixed(2)})`); } },
    lights: (W, H, fy, t) => { const L = [{x: W * 0.5, y: fy * 0.3, r: W * 0.8, h: '#ffb070', a: 0.1, s: 0.6}]; for (let k = 1; k < 9; k += 2) L.push({x: W * k / 9, y: fy * 0.3, r: W * 0.22, h: '#ff8a50', a: 0.12, s: 0.55}); return L; },
  },
  station: { // 赤レンガの駅：朝。右の上から光
    sun: [0.86, 0.1], cast: 0.36, dof: 1, grade: {mul: ['#fff6ec', '#f6f2ff'], add: 'rgba(255,220,180,.04)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.9), R = seeded(81);
      sky5(g, W, hy, ['#5a8ad8', '#8ab4e8', '#d0e2f4']); glow(g, W * 0.86, fy * 0.1, W * 0.4, 'rgba(255,250,220,.5)'); cloud4(g, W * 0.22, fy * 0.14, W * 0.2, '#f0f4fa', '#ffffff');
      for (let k = 0; k < 12; k++) bld5(g, W * (k * 0.09), hy, W * (0.06 + R() * 0.03), fy * (0.5 + R() * 0.35), ['#b8c4d4', '#a8b8cc', '#c4ccd8'][k % 3], 'rgba(120,150,190,.7)', 0.4, R, 'rgba(255,255,255,.25)');
      const b = fy - 2, w = W * 0.96, x0 = W * 0.02, h = fy * 0.5;
      g.fillStyle = '#a84a34'; g.fillRect(Math.round(x0), Math.round(b - h), Math.round(w), Math.round(h));
      g.fillStyle = 'rgba(90,30,20,.35)'; for (let y = b - h + 2; y < b; y += 3) for (let x = x0 + ((y >> 1) % 2) * 3; x < x0 + w; x += 6) g.fillRect(Math.round(x), Math.round(y), 1, 1);
      g.fillStyle = '#ece6da'; for (const y of [0, 0.42, 0.7]) g.fillRect(Math.round(x0), Math.round(b - h + h * y), Math.round(w), 2);
      for (let k = 0; k < 16; k++) { const x = x0 + w * (0.03 + k * 0.06); if (Math.abs(k - 7.5) < 1.6) continue; for (const y of [0.1, 0.48]) { g.fillStyle = '#ece6da'; g.fillRect(Math.round(x - 1), Math.round(b - h + h * y - 1), 8, Math.round(h * 0.24) + 2); g.fillStyle = '#3a4a5a'; g.fillRect(Math.round(x), Math.round(b - h + h * y), 6, Math.round(h * 0.24)); g.fillStyle = 'rgba(200,230,255,.5)'; g.fillRect(Math.round(x), Math.round(b - h + h * y), 2, Math.round(h * 0.24)); } }
      for (const [cx, dw] of [[0.5, 0.13], [0.12, 0.08], [0.88, 0.08]]) { const X = W * cx, rx = W * dw * 0.5, dh = rx * 0.9, top = b - h - dh; g.fillStyle = '#a84a34'; g.fillRect(Math.round(X - rx * 1.1), Math.round(top), Math.round(rx * 2.2), Math.round(dh)); g.fillStyle = '#ece6da'; g.fillRect(Math.round(X - rx * 1.1), Math.round(top), Math.round(rx * 2.2), 2); for (let k = -1; k <= 1; k++) { g.fillStyle = '#3a4a5a'; g.fillRect(Math.round(X + k * rx * 0.6 - 2), Math.round(top + dh * 0.3), 4, Math.round(dh * 0.5)); } const pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; pts.push([X + Math.cos(a) * rx, top + Math.sin(a) * rx * 0.75]); } shape(g, pts, '#3a5a54'); for (let k = 1; k < 6; k++) { g.fillStyle = 'rgba(20,40,40,.4)'; g.fillRect(Math.round(X - rx + k * rx / 3), Math.round(top - rx * 0.7 * Math.sin(k / 6 * Math.PI)), 1, Math.round(rx * 0.7 * Math.sin(k / 6 * Math.PI))); } oval(g, X - rx * 0.4, top - rx * 0.45, rx * 0.18, rx * 0.12, 'rgba(170,220,210,.5)'); g.fillStyle = '#2a3a3a'; g.fillRect(Math.round(X - 1), Math.round(top - rx * 0.75 - 6), 2, 6); oval(g, X, top - rx * 0.75 - 7, 2, 2, '#c8a040'); }
      const cx = W * 0.5, cy = b - h * 0.72; oval(g, cx, cy, 8, 8, '#ece6da'); oval(g, cx, cy, 6.5, 6.5, '#fffdf4'); g.fillStyle = '#1a1a1a'; g.fillRect(Math.round(cx), Math.round(cy - 5), 1, 5); g.fillRect(Math.round(cx), Math.round(cy), 4, 1);
      g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(cx - W * 0.05), Math.round(b - h * 0.36), Math.round(W * 0.1), Math.round(h * 0.36)); g.fillStyle = 'rgba(255,220,160,.5)'; g.fillRect(Math.round(cx - W * 0.045), Math.round(b - h * 0.32), Math.round(W * 0.09), 2);
    },
    mid(g, W, H, fy) { const R = seeded(83); pave5(g, W, fy - 2, H, '#b8b0a4', 'rgba(110,100,90,.35)', R, 500); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, fy - 2, W, 2);
      for (const x of [0.2, 0.8]) { g.fillStyle = '#2a2a2e'; g.fillRect(Math.round(W * x), Math.round(fy - 30), 2, 30); oval(g, W * x + 1, fy - 32, 4, 3, '#3a3a40'); oval(g, W * x + 1, fy - 31, 2, 1.5, '#fff4d0'); } },
    near(g, W, H, fy) { g.fillStyle = '#5a2a1e'; g.fillRect(Math.round(W - W * 0.05), 0, Math.round(W * 0.05), H); g.fillStyle = '#ece6da'; g.fillRect(Math.round(W - W * 0.05), 0, 2, H); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 2; y < H; y += 4) g.fillRect(Math.round(W - W * 0.05) + 2, y, Math.round(W * 0.05), 1);
      },
    dy(g, W, H, fy, t) { people(g, W, fy - 1, t, 12, 84, ['#2a2a3a', '#3a3a4a', '#4a3a3a', '#2a3a4a'], 1.1); for (let i = 0; i < 4; i++) { const x = W * (0.3 + i * 0.12) + Math.sin(t * 0.7 + i) * 4, y = fy + (H - fy) * (0.1 + (i % 2) * 0.05), hop = Math.max(0, Math.sin(t * 4 + i * 2)) * 2; oval(g, x, y - 2 - hop, 2.5, 1.8, '#8a8a92'); g.fillStyle = '#5a6a7a'; g.fillRect(Math.round(x + 1), Math.round(y - 4 - hop), 2, 2); } },
    fx(g, W, H, fy, t) { beam(g, W * 0.86, 0, W * 0.03, W * 0.6, H, W * 0.22, 'rgba(255,240,200,.08)'); },
    lights: (W, H, fy) => [{x: W * 0.86, y: fy * 0.1, r: W * 2.5, h: '#fff0d0', a: 0, s: 0.36}],
  },
  crossing: { // 雨の夜の交差点：大きな画面、ネオン、ぬれた道にうつる光
    amb: 'rgba(16,14,34,.68)', wet: 0.5, grade: {mul: ['#e8e4ff', '#f0e4ff'], add: 'rgba(120,80,255,.04)'},
    far(g, W, H, fy) { const hy = fy - 6, R = seeded(91);
      sky5(g, W, hy, ['#0a0a1e', '#1a1436', '#3a2050']);
      for (let k = 0; k < 18; k++) bld5(g, W * (-0.02 + k * 0.06), hy, W * (0.05 + R() * 0.03), fy * (0.4 + R() * 0.5), '#16142a', ['rgba(255,230,170,.8)', 'rgba(170,220,255,.7)'], 0.32, R);
      g.fillStyle = '#20203a'; g.fillRect(Math.round(W * 0.34), Math.round(hy - fy * 0.86), Math.round(W * 0.3), Math.round(fy * 0.86)); g.fillStyle = '#0a0a14'; g.fillRect(Math.round(W * 0.36), Math.round(hy - fy * 0.8), Math.round(W * 0.26), Math.round(fy * 0.34));
      const cs = ['#ff3a8a', '#3af0ff', '#ffd23f', '#8a5aff', '#5aff8a', '#ff7a3a'];
      for (let k = 0; k < 8; k++) neon5(g, W * (0.04 + k * 0.12 + (k > 3 ? 0.06 : 0)), hy - fy * (0.5 + (k % 3) * 0.1), 8, Math.round(fy * 0.3), cs[k % 6], 91 + k);
      for (let k = 0; k < 4; k++) { g.fillStyle = cs[(k + 2) % 6]; g.fillRect(Math.round(W * (0.06 + k * 0.25)), Math.round(hy - 14), Math.round(W * 0.12), 5); }
    },
    mid(g, W, H, fy) { const y0 = fy - 6; g.fillStyle = lg(g, 0, y0, 0, H, ['#1a1a2a', '#22223a', '#14141e']); g.fillRect(0, y0, W, H - y0);
      g.fillStyle = 'rgba(200,200,220,.18)'; g.fillRect(0, y0, W, 2);
      persp5(g, W, fy, fy, fy + (H - fy) * 0.62, W * 0.5, -fy * 0.6, 12, 'rgba(230,230,240,.55)', W * 0.022);
      g.fillStyle = 'rgba(230,230,240,.4)'; g.fillRect(0, Math.round(fy + (H - fy) * 0.7), W, 2); },
    near(g, W, H, fy) { g.fillStyle = '#0a0a12'; g.fillRect(Math.round(W * 0.01), Math.round(H * 0.1), 4, H); g.fillRect(Math.round(W * 0.01) - 6, Math.round(H * 0.1), 16, 22); oval(g, W * 0.01 + 2, H * 0.1 + 5, 3, 3, '#3aff7a'); oval(g, W * 0.01 + 2, H * 0.1 + 14, 3, 3, '#1a3a24'); },
    dy(g, W, H, fy, t) { const hy = fy - 6, x0 = Math.round(W * 0.36), y0 = Math.round(hy - fy * 0.8), sw = Math.round(W * 0.26), sh = Math.round(fy * 0.34), p = (t * 0.2) % 1;
      g.fillStyle = lg(g, x0, y0, x0 + sw, y0 + sh, [`hsl(${Math.round(p * 360)},80%,55%)`, `hsl(${Math.round(p * 360 + 120)},80%,45%)`]); g.fillRect(x0, y0, sw, sh);
      oval(g, x0 + sw * (0.3 + Math.sin(t * 0.8) * 0.15), y0 + sh * 0.5, sh * 0.32, sh * 0.32, 'rgba(255,255,255,.75)'); g.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 4; k++) g.fillRect(x0 + Math.round(sw * 0.55), y0 + Math.round(sh * (0.25 + k * 0.15)), Math.round(sw * (0.35 - k * 0.06)), 2);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = y0; y < y0 + sh; y += 2) g.fillRect(x0, y, sw, 1);
      const cs = ['#ff3a8a', '#3af0ff', '#ffd23f', '#8a5aff', '#5aff8a', '#ff7a3a'];
      for (let k = 0; k < 8; k++) wetRef5(g, W * (0.04 + k * 0.12 + (k > 3 ? 0.06 : 0)) + 4, fy, H, 6, cs[k % 6], t, k);
      wetRef5(g, x0 + sw / 2, fy, H, sw * 0.7, '#8a6aff', t, 9);
      rain5(g, W, 0, fy + 4, t, 90, 92, 'rgba(180,200,255,.28)', 7, 0.18);
      for (let i = 0; i < 10; i++) { const R = seeded(93 + i), dir = R() < 0.5 ? 1 : -1, sp = 8 + R() * 8, x = ((R() * (W + 40) + dir * t * sp) % (W + 40) + W + 40) % (W + 40) - 20, y = fy - 2 + R() * 4, c = ['#ff6a9a', '#3a3a5a', '#e8e8f0', '#5ac8ff', '#2a2a3a'][i % 5]; g.fillStyle = '#0e0e18'; g.fillRect(Math.round(x - 1), Math.round(y - 10), 3, 10); g.beginPath(); g.ellipse(x, y - 11, 6, 3.4, 0, Math.PI, Math.PI * 2); g.fillStyle = c; g.fill(); g.fillStyle = '#0e0e18'; g.fillRect(Math.round(x), Math.round(y - 14), 1, 3); } },
    fx(g, W, H, fy, t) { const cs = ['#ff3a8a', '#3af0ff', '#ffd23f', '#8a5aff', '#5aff8a', '#ff7a3a'], hy = fy - 6; for (let k = 0; k < 8; k++) { const [r, gg, b] = hexRGB(cs[k % 6]); glow(g, W * (0.04 + k * 0.12 + (k > 3 ? 0.06 : 0)) + 4, hy - fy * (0.5 + (k % 3) * 0.1) + fy * 0.15, 22, `rgba(${r},${gg},${b},${(0.2 * flick(t, k, 0.2)).toFixed(2)})`); } glow(g, W * 0.49, hy - fy * 0.63, W * 0.2, 'rgba(160,120,255,.14)'); },
    over(g, W, H, fy, t) { rain5(g, W, 0, H, t, 70, 94, 'rgba(200,215,255,.42)', 12, 0.2); splash5(g, W, fy + 2, H, t, 26, 95, 'rgba(200,215,255,A)'); },
    lights: (W, H, fy, t) => [{x: W * 0.49, y: fy * 0.4, r: W * 0.6, h: '#9a7aff', a: 0.14, s: 0.65}, {x: W * 0.1, y: fy * 0.6, r: W * 0.3, h: '#ff3a8a', a: 0.12, s: 0.5}, {x: W * 0.9, y: fy * 0.6, r: W * 0.3, h: '#3af0ff', a: 0.12, s: 0.5}, {x: W * 0.5, y: H * 0.95, r: W * 0.55, h: '#ffffff', a: 0, s: 0.35}],
  },
  shitamachi: { // 下町：大きなちょうちんの門と五重塔、満開の桜
    sun: [0.74, 0.1], cast: 0.34, dof: 1, grade: {mul: ['#fff4f6', '#fff6ee'], add: 'rgba(255,190,210,.05)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.86), R = seeded(101);
      sky5(g, W, hy, ['#6aa4e8', '#a4c8f0', '#f0e4ec']); glow(g, W * 0.74, fy * 0.1, W * 0.4, 'rgba(255,250,230,.5)'); cloud4(g, W * 0.3, fy * 0.16, W * 0.2, '#f4f4fa', '#ffffff');
      const px = W * 0.82, pb = hy, ph = fy * 0.78; for (let k = 0; k < 5; k++) { const y = pb - ph * (k / 5), w = W * (0.07 - k * 0.008); g.fillStyle = '#b8402a'; g.fillRect(Math.round(px - w * 0.55), Math.round(y - ph / 5 * 0.7), Math.round(w * 1.1), Math.round(ph / 5 * 0.7)); shape(g, [[px - w, y - ph / 5 * 0.66], [px + w, y - ph / 5 * 0.66], [px + w * 0.6, y - ph / 5], [px - w * 0.6, y - ph / 5]], '#3a3a44'); g.fillStyle = 'rgba(200,210,230,.4)'; g.fillRect(Math.round(px - w * 0.6), Math.round(y - ph / 5), Math.round(w * 1.2), 1); } g.fillStyle = '#c8a040'; g.fillRect(Math.round(px), Math.round(pb - ph * 1.18), 2, Math.round(ph * 0.2)); for (let k = 0; k < 4; k++) g.fillRect(Math.round(px - 2), Math.round(pb - ph * 1.14 + k * 4), 6, 1);
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#d8ccc0', '#c8bca8']); g.fillRect(0, hy, W, fy - hy + 1); for (let k = 0; k < 22; k++) bld5(g, W * (k * 0.05), hy + 2, W * 0.045, fy * (0.04 + R() * 0.05), ['#7a6a60', '#8a7a6a'][k % 2], 'rgba(255,240,210,.5)', 0.2, R); for (let k = 0; k < 7; k++) sakura5(g, W * (0.02 + k * 0.14), hy + 4, fy * (0.34 + R() * 0.14), R, 1);
      const gx = W * 0.36, gw = W * 0.34, gh = fy * 0.56, gb = fy - 4;
      g.fillStyle = '#b8302a'; for (const dx of [-0.44, -0.18, 0.18, 0.44]) g.fillRect(Math.round(gx + gw * dx - 3), Math.round(gb - gh * 0.7), 6, Math.round(gh * 0.7));
      g.fillStyle = '#8a2420'; g.fillRect(Math.round(gx - gw * 0.48), Math.round(gb - gh * 0.76), Math.round(gw * 0.96), 6);
      shape(g, [[gx - gw * 0.62, gb - gh * 0.74], [gx + gw * 0.62, gb - gh * 0.74], [gx + gw * 0.46, gb - gh * 0.98], [gx - gw * 0.46, gb - gh * 0.98]], '#3a3a44'); g.fillStyle = 'rgba(200,210,230,.4)'; g.fillRect(Math.round(gx - gw * 0.46), Math.round(gb - gh * 0.98), Math.round(gw * 0.92), 1); g.fillStyle = 'rgba(0,0,0,.3)'; for (let x = gx - gw * 0.55; x < gx + gw * 0.55; x += 3) g.fillRect(Math.round(x), Math.round(gb - gh * 0.9), 1, Math.round(gh * 0.14));
      const lx = gx, ly = gb - gh * 0.42; glow(g, lx, ly, gh * 0.5, 'rgba(255,140,80,.2)'); oval(g, lx, ly, gh * 0.2, gh * 0.25, '#c8282a'); g.fillStyle = 'rgba(0,0,0,.2)'; for (let k = -3; k <= 3; k++) g.fillRect(Math.round(lx - gh * 0.19 * Math.sqrt(1 - (k / 3.6) ** 2)), Math.round(ly + k * gh * 0.065), Math.round(gh * 0.38 * Math.sqrt(1 - (k / 3.6) ** 2)), 1); g.fillStyle = '#1a1414'; g.fillRect(Math.round(lx - gh * 0.1), Math.round(ly - gh * 0.12), Math.round(gh * 0.2), 2); g.fillRect(Math.round(lx - 1), Math.round(ly - gh * 0.14), 3, Math.round(gh * 0.28)); g.fillRect(Math.round(lx - gh * 0.08), Math.round(ly), Math.round(gh * 0.16), 2); g.fillRect(Math.round(lx - gh * 0.09), Math.round(ly + gh * 0.04), 2, Math.round(gh * 0.09)); g.fillRect(Math.round(lx + gh * 0.07), Math.round(ly + gh * 0.04), 2, Math.round(gh * 0.09)); g.fillStyle = '#1a1414'; g.fillRect(Math.round(lx - gh * 0.14), Math.round(ly - gh * 0.27), Math.round(gh * 0.28), 3); g.fillRect(Math.round(lx - gh * 0.14), Math.round(ly + gh * 0.24), Math.round(gh * 0.28), 3); oval(g, lx - gh * 0.08, ly - gh * 0.08, gh * 0.04, gh * 0.12, 'rgba(255,200,170,.35)');
    },
    mid(g, W, H, fy) { const R = seeded(103); g.fillStyle = '#c8bca8'; g.fillRect(0, fy - 4, W, H - fy + 4); pave5(g, W, fy - 4, H, '#c4b8a4', 'rgba(120,100,80,.35)', R, 500); g.fillStyle = lg(g, W * 0.3, 0, W * 0.7, 0, ['rgba(0,0,0,0)', 'rgba(255,255,255,.12)', 'rgba(0,0,0,0)']); g.fillRect(0, fy - 4, W, H - fy + 4);
      for (let k = 0; k < 60; k++) { g.fillStyle = ['#f4c4d4', '#fbe0ea', '#e8a8c0'][k % 3]; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 2, 1); }
      for (let k = 0; k < 5; k++) { const x = W * (0.04 + k * 0.05), y = fy + (H - fy) * 0.4; g.fillStyle = '#c8302a'; g.fillRect(Math.round(x), Math.round(y - 22), 6, 22); g.fillStyle = '#f0f0f0'; g.fillRect(Math.round(x + 1), Math.round(y - 20), 4, 1); g.fillStyle = '#1a1a1a'; g.fillRect(Math.round(x + 2), Math.round(y - 17), 2, 3); g.fillRect(Math.round(x + 2), Math.round(y - 12), 2, 3); } },
    near(g, W, H, fy) { const R = seeded(104); g.strokeStyle = '#2a1a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, H * 0.04); g.quadraticCurveTo(W * 0.12, H * 0.02, W * 0.26, H * 0.1); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(W * 0.1, H * 0.04); g.lineTo(W * 0.14, H * 0.13); g.stroke(); const cs = ['#e8a8c0', '#f4c4d4', '#fbe0ea', '#d890ae']; for (let k = 0; k < 40; k++) oval(g, R() * W * 0.28, H * 0.02 + R() * H * 0.12, 3 + R() * 4, 2 + R() * 3, cs[k % 4]); },
    dy(g, W, H, fy, t) { petals5(g, W, 0, H, t, 30, 105, ['#f4c4d4', '#fbe0ea', '#e8a8c0']); people(g, W, fy - 2, t, 6, 106, ['#3a3a4a', '#5a3a4a', '#4a4a3a']); },
    fx(g, W, H, fy, t) { beam(g, W * 0.74, 0, W * 0.03, W * 0.5, H, W * 0.22, 'rgba(255,240,220,.08)'); },
    over(g, W, H, fy, t) { petals5(g, W, 0, H, t, 18, 107, ['#fbe0ea', '#f4c4d4']); },
    lights: (W, H, fy) => [{x: W * 0.74, y: fy * 0.1, r: W * 2.5, h: '#fff2e0', a: 0, s: 0.36}],
  },
  denki: { // 電気の街：夜。たての看板がびっしり
    amb: 'rgba(18,14,40,.52)', grade: {mul: ['#f0e8ff', '#e8f0ff'], add: 'rgba(80,200,255,.04)'},
    far(g, W, H, fy) { const hy = fy - 4, R = seeded(111);
      sky5(g, W, hy, ['#06061a', '#140e30', '#2a1a48']); for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(Math.round(R() * W), Math.round(R() * fy * 0.3), 1, 1); }
      const cs = ['#ff3a6a', '#3af0ff', '#ffd23f', '#a05aff', '#5aff9a', '#ff8a3a', '#ff5ae0'];
      for (let k = 0; k < 9; k++) { const x = W * (-0.02 + k * 0.115), w = W * 0.1, h = fy * (0.6 + R() * 0.38); g.fillStyle = k % 2 ? '#1a1630' : '#14122a'; g.fillRect(Math.round(x), Math.round(hy - h), Math.round(w), Math.round(h)); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(Math.round(x), Math.round(hy - h), 2, Math.round(h)); for (let j = 0; j < 3; j++) neon5(g, x + 3 + j * (w - 10) / 2, hy - h + 6 + (j % 2) * 10, 7, Math.round(h * 0.5), cs[(k * 3 + j) % 7], 111 + k * 7 + j);
        g.fillStyle = cs[(k + 4) % 7]; g.fillRect(Math.round(x + 4), Math.round(hy - h * 0.25), Math.round(w - 8), 6); g.fillStyle = 'rgba(0,0,0,.4)'; for (let j = 0; j < 4; j++) g.fillRect(Math.round(x + 6 + j * (w - 12) / 4), Math.round(hy - h * 0.25 + 2), 3, 2);
        g.fillStyle = 'rgba(255,240,200,.6)'; for (let y = hy - h * 0.18; y < hy - 4; y += 5) for (let xx = x + 3; xx < x + w - 3; xx += 4) if (R() < 0.5) g.fillRect(Math.round(xx), Math.round(y), 2, 2); }
      wires5(g, W, fy * 0.3, 'rgba(10,10,20,.8)');
    },
    mid(g, W, H, fy) { const y0 = fy - 4; g.fillStyle = lg(g, 0, y0, 0, H, ['#24203a', '#1a1828', '#121018']); g.fillRect(0, y0, W, H - y0); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y0, W, 1); persp5(g, W, fy, fy + (H - fy) * 0.45, H, W * 0.5, -fy, 1, 'rgba(255,220,120,.35)', 2);
      const R = seeded(113); for (let k = 0; k < 4; k++) { const x = W * (0.06 + k * 0.28), y = fy + (H - fy) * 0.16; g.fillStyle = '#2a2a40'; g.fillRect(Math.round(x), Math.round(y - 16), 16, 16); g.fillStyle = ['#3af0ff', '#ff5ae0', '#ffd23f', '#5aff9a'][k]; g.fillRect(Math.round(x + 2), Math.round(y - 14), 12, 8); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(Math.round(x + 3), Math.round(y - 13), 4, 1); for (let j = 0; j < 3; j++) { g.fillStyle = ['#e8343a', '#3ad86a', '#3a8ae8'][j]; g.fillRect(Math.round(x + 3 + j * 4), Math.round(y - 4), 2, 2); } } R(); },
    near(g, W, H, fy) { g.fillStyle = '#0a0a14'; g.fillRect(Math.round(W - W * 0.04), 0, Math.round(W * 0.04), H); neon5(g, W - W * 0.04 - 9, H * 0.08, 9, Math.round(H * 0.4), '#ff3a6a', 119); },
    dy(g, W, H, fy, t) { const cs = ['#ff3a6a', '#3af0ff', '#ffd23f', '#a05aff', '#5aff9a', '#ff8a3a', '#ff5ae0']; for (let k = 0; k < 9; k++) if (Math.sin(t * 3 + k * 1.7) > 0.6) { const R = seeded(111 + k); g.fillStyle = 'rgba(10,8,20,.55)'; g.fillRect(Math.round(W * (-0.02 + k * 0.115) + 3), Math.round(fy * 0.42), 7, Math.round(fy * 0.25)); R(); }
      people(g, W, fy - 2, t, 10, 114, ['#1a1428', '#2a1a3a', '#14142a']); for (let k = 0; k < 4; k++) wetRef5(g, W * (0.08 + k * 0.28), fy, fy + (H - fy) * 0.5, 10, cs[k * 2 % 7], t, k); },
    fx(g, W, H, fy, t) { const cs = ['#ff3a6a', '#3af0ff', '#ffd23f', '#a05aff', '#5aff9a', '#ff8a3a', '#ff5ae0']; for (let k = 0; k < 9; k++) { const [r, gg, b] = hexRGB(cs[(k * 3) % 7]); glow(g, W * (-0.02 + k * 0.115) + W * 0.05, fy * 0.5, W * 0.08, `rgba(${r},${gg},${b},${(0.16 * flick(t, k, 0.25)).toFixed(2)})`); } },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.5, r: W * 0.4, h: '#ff3a6a', a: 0.12, s: 0.6}, {x: W * 0.55, y: fy * 0.45, r: W * 0.45, h: '#3af0ff', a: 0.12, s: 0.6}, {x: W * 0.85, y: fy * 0.5, r: W * 0.4, h: '#ffd23f', a: 0.1, s: 0.55}, {x: W * 0.5, y: H * 0.95, r: W * 0.5, h: '#ffffff', a: 0, s: 0.3}],
  },
  fuji: { // 富士山の上：夜明け。雲の海から日がのぼる
    sun: [0.2, 0.36], cast: 0.5, dof: 2, grade: {mul: ['#ffe8e8', '#fff0e0'], add: 'rgba(255,150,120,.06)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.5), R = seeded(121);
      sky5(g, W, fy, ['#2a2a5a', '#6a4a8a', '#e87a7a', '#ffc890', '#ffe8c0']);
      for (let k = 0; k < 20; k++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(Math.round(R() * W), Math.round(R() * fy * 0.2), 1, 1); }
      glow(g, W * 0.2, fy * 0.36, W * 0.55, 'rgba(255,200,140,.55)'); oval(g, W * 0.2, fy * 0.36, W * 0.04, W * 0.04, '#fff4d0');
      for (const [x, h, c] of [[0.08, 0.1, '#7a5a8a'], [0.55, 0.14, '#6a5080'], [0.92, 0.09, '#7a5a8a']]) shape(g, [[W * (x - 0.2), hy + 10], [W * x, hy - fy * h], [W * (x + 0.22), hy + 10]], c);
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#f0c0b8', '#f8e0d0', '#e8d0d8']); g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 16; k++) cloud4(g, W * (R() * 1.1 - 0.05), hy + (fy - hy) * (0.1 + R() * 0.8), W * (0.08 + R() * 0.12), ['#f8e4dc', '#fff0e8', '#ecd0d4'][k % 3], '#fff8f0');
      g.fillStyle = 'rgba(255,240,210,.5)'; g.fillRect(0, Math.round(hy + 2), W, 1);
    },
    mid(g, W, H, fy) { const R = seeded(123), y0 = fy - 8;
      shape(g, [[0, y0 + 6], [W * 0.2, y0 - 2], [W * 0.5, y0 + 2], [W * 0.78, y0 - 6], [W, y0 + 4], [W, H], [0, H]], '#5a3a34');
      g.fillStyle = lg(g, 0, y0, 0, H, ['rgba(120,60,50,.5)', 'rgba(40,20,20,.4)']); g.fillRect(0, y0 - 6, W, H - y0 + 6);
      for (let k = 0; k < 1100; k++) { const x = R() * W, y = y0 + R() * (H - y0); g.fillStyle = R() < 0.5 ? 'rgba(30,14,12,.45)' : 'rgba(220,140,110,.25)'; g.fillRect(Math.round(x), Math.round(y), R() < 0.2 ? 2 : 1, 1); }
      for (let k = 0; k < 14; k++) { const x = R() * W, y = y0 + 4 + R() * (H - y0 - 8), w = 3 + R() * 7; oval(g, x, y, w, w * 0.5, '#3a2420'); oval(g, x - w * 0.3, y - w * 0.2, w * 0.4, w * 0.2, 'rgba(255,170,130,.45)'); }
      for (const [x, y, w] of [[0.08, 0.3, 30], [0.86, 0.5, 40], [0.5, 0.86, 26]]) { oval(g, W * x, y0 + (H - y0) * y, w, w * 0.22, '#f4f0f4'); oval(g, W * x - w * 0.2, y0 + (H - y0) * y - 1, w * 0.5, w * 0.1, '#ffffff'); }
      torii5(g, W * 0.9, y0 + 2, 28, 26, '#b8302a'); g.fillStyle = '#7a6a5a'; for (let k = 0; k < 3; k++) g.fillRect(Math.round(W * 0.86 + k * 9), Math.round(y0 + 1 - k), 7, 2); },
    near(g, W, H, fy) { shape(g, [[-4, H], [-4, H * 0.72], [W * 0.04, H * 0.68], [W * 0.09, H * 0.8], [W * 0.12, H]], '#2a1814'); shape(g, [[W * 0.03, H * 0.7], [W * 0.05, H * 0.69], [W * 0.07, H * 0.74]], 'rgba(255,160,120,.5)'); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.5); for (let k = 0; k < 5; k++) { const x = ((t * (4 + k) + k * W * 0.27) % (W * 1.4)) - W * 0.2; cloud4(g, x, hy + (fy - hy) * (0.2 + k * 0.15), W * 0.1, 'rgba(255,240,236,.55)'); } },
    fx(g, W, H, fy, t) { beam(g, W * 0.2, fy * 0.36, W * 0.02, W * 0.7, H, W * 0.3, 'rgba(255,200,150,.1)'); glow(g, W * 0.2, fy * 0.36, W * 0.12, `rgba(255,230,180,${(0.25 + Math.sin(t) * 0.04).toFixed(2)})`); },
    over(g, W, H, fy, t) { const R = seeded(125); g.fillStyle = 'rgba(255,250,250,.5)'; for (let i = 0; i < 26; i++) { const sp = 60 + R() * 60, x = ((R() * (W + 40) + t * sp) % (W + 40)) - 20, y = R() * H + Math.sin(t * 2 + i) * 4; g.fillRect(Math.round(x), Math.round(y), 1 + (i % 3 ? 0 : 3), 1); } },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.36, r: W * 2.5, h: '#ffc890', a: 0, s: 0.4}],
  },
  onsen: { // 雪の夜の温泉：あたたかい窓あかりと湯気
    amb: 'rgba(22,26,48,.6)', wet: 0.32, grade: {mul: ['#e8eeff', '#fff0e4'], add: 'rgba(255,170,100,.03)'},
    far(g, W, H, fy) { const hy = fy - 10, R = seeded(131);
      sky5(g, W, hy, ['#0a0e22', '#1a2040', '#2a3050']); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(R() * W), Math.round(R() * fy * 0.4), 1, 1); }
      for (const [x, h, c] of [[0.1, 0.36, '#2a3048'], [0.5, 0.3, '#262c44'], [0.9, 0.4, '#2a3048']]) { shape(g, [[W * (x - 0.3), hy], [W * x, hy - fy * h], [W * (x + 0.3), hy]], c); shape(g, [[W * (x - 0.08), hy - fy * h * 0.72], [W * x, hy - fy * h], [W * (x + 0.08), hy - fy * h * 0.72], [W * (x + 0.03), hy - fy * h * 0.68], [W * (x - 0.02), hy - fy * h * 0.74]], '#c8d0e8'); }
      for (let k = 0; k < 16; k++) { const x = R() * W, h = fy * (0.12 + R() * 0.1); shape(g, [[x - h * 0.3, hy], [x, hy - h], [x + h * 0.3, hy]], '#1a2a2e'); shape(g, [[x - h * 0.2, hy - h * 0.3], [x, hy - h * 0.95], [x + h * 0.06, hy - h * 0.5]], 'rgba(230,240,255,.8)'); }
      const bx = W * 0.5, bw = W * 0.56, bh = fy * 0.42; g.fillStyle = '#3a2a24'; g.fillRect(Math.round(bx - bw / 2), Math.round(hy - bh), Math.round(bw), Math.round(bh));
      for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const x = bx - bw / 2 + 6 + k * (bw - 12) / 7, y = hy - bh + 8 + r * bh * 0.45, w = (bw - 12) / 7 - 4, h = bh * 0.3; g.fillStyle = (k + r) % 3 ? '#ffc070' : '#e89a50'; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.fillStyle = 'rgba(80,40,20,.6)'; for (let j = 1; j < 3; j++) g.fillRect(Math.round(x + w * j / 3), Math.round(y), 1, Math.round(h)); g.fillRect(Math.round(x), Math.round(y + h / 2), Math.round(w), 1); }
      for (const [y, w] of [[0.02, 0.62], [0.5, 0.6]]) { shape(g, [[bx - bw * w, hy - bh * (1 - y) + 4], [bx + bw * w, hy - bh * (1 - y) + 4], [bx + bw * 0.46, hy - bh * (1 - y) - 8], [bx - bw * 0.46, hy - bh * (1 - y) - 8]], '#2a2a34'); shape(g, [[bx - bw * w, hy - bh * (1 - y) + 1], [bx + bw * w, hy - bh * (1 - y) + 1], [bx + bw * 0.46, hy - bh * (1 - y) - 9], [bx - bw * 0.46, hy - bh * (1 - y) - 9]], '#eef2fc'); }
      g.fillStyle = '#eef2fc'; g.fillRect(0, hy, W, 10);
    },
    mid(g, W, H, fy) { const R = seeded(133), y0 = fy - 10; g.fillStyle = lg(g, 0, y0, 0, H, ['#dfe6f4', '#c8d2e8', '#b8c4dc']); g.fillRect(0, y0, W, H - y0);
      for (let k = 0; k < 500; k++) { g.fillStyle = R() < 0.6 ? 'rgba(255,255,255,.6)' : 'rgba(120,140,190,.2)'; g.fillRect(Math.round(R() * W), Math.round(y0 + R() * (H - y0)), 1, 1); }
      const px = W * 0.5, py = fy + (H - fy) * 0.22, prx = W * 0.36, pry = (H - fy) * 0.16;
      for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, x = px + Math.cos(a) * prx * 1.06, y = py + Math.sin(a) * pry * 1.15; oval(g, x, y, 9, 5, '#5a5a66'); oval(g, x, y - 3, 8, 3, '#f4f6fc'); }
      oval(g, px, py, prx, pry, '#3a6a7a'); oval(g, px, py - pry * 0.1, prx * 0.92, pry * 0.78, '#4a8a9a'); oval(g, px - prx * 0.3, py - pry * 0.35, prx * 0.3, pry * 0.12, 'rgba(255,200,140,.45)');
      toro5(g, W * 0.1, fy + (H - fy) * 0.3, 30, 1); toro5(g, W * 0.92, fy + (H - fy) * 0.24, 26, 1); g.fillStyle = '#f4f6fc'; g.fillRect(Math.round(W * 0.1 - 13), Math.round(fy + (H - fy) * 0.3 - 32), 26, 3); g.fillRect(Math.round(W * 0.92 - 11), Math.round(fy + (H - fy) * 0.24 - 28), 22, 3); },
    near(g, W, H, fy) { shape(g, [[-4, H], [-4, H * 0.66], [W * 0.05, H * 0.62], [W * 0.1, H * 0.7], [W * 0.13, H]], '#2a2a34'); shape(g, [[-4, H * 0.68], [W * 0.05, H * 0.6], [W * 0.1, H * 0.68], [W * 0.05, H * 0.65]], '#f4f6fc'); },
    dy(g, W, H, fy, t) { const px = W * 0.5, py = fy + (H - fy) * 0.22; steam5(g, px, py, t, 14, 134, W * 0.6, fy * 0.7, 0.32); ripples4(g, W, Math.round(py - (H - fy) * 0.1), Math.round(py + (H - fy) * 0.1), t, 14, 7, 'rgba(255,220,170,A)'); snow5(g, W, 0, fy, t, 60, 135, 'rgba(255,255,255,.8)', 0.15); },
    fx(g, W, H, fy, t) { const hy = fy - 10; glow(g, W * 0.5, hy - fy * 0.2, W * 0.35, `rgba(255,170,90,${(0.14 * flick(t, 3, 0.08)).toFixed(2)})`); glow(g, W * 0.1, fy + (H - fy) * 0.3 - 22, 22, 'rgba(255,200,120,.25)'); glow(g, W * 0.92, fy + (H - fy) * 0.24 - 20, 18, 'rgba(255,200,120,.25)'); },
    over(g, W, H, fy, t) { snow5(g, W, 0, H, t, 44, 136, 'rgba(255,255,255,.9)', 0.4, 10); steam5(g, W * 0.5, H * 0.95, t, 6, 137, W * 0.9, H * 0.45, 0.14); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.55, r: W * 0.7, h: '#ffb060', a: 0.12, s: 0.75}, {x: W * 0.1, y: fy + (H - fy) * 0.15, r: W * 0.2, h: '#ffc880', a: 0.1, s: 0.5}, {x: W * 0.92, y: fy + (H - fy) * 0.1, r: W * 0.18, h: '#ffc880', a: 0.1, s: 0.5}, {x: W * 0.5, y: fy + (H - fy) * 0.3, r: W * 0.6, h: '#bfe0ff', a: 0, s: 0.4}],
  },
  hokkaido: { // 北の大地：白樺と雪原、低い日ざしで影が長い
    sun: [0.88, 0.42], cast: 0.6, dof: 1, grade: {mul: ['#f4f6ff', '#fff2e4'], add: 'rgba(255,200,150,.04)'},
    far(g, W, H, fy) { const hy = Math.round(fy * 0.72), R = seeded(141);
      sky5(g, W, hy, ['#7ab0e8', '#b4d4f0', '#f4e4d8', '#ffd8b0']); glow(g, W * 0.88, fy * 0.42, W * 0.45, 'rgba(255,220,170,.55)'); oval(g, W * 0.88, fy * 0.42, W * 0.03, W * 0.03, '#fff6e0');
      for (const [x, h] of [[0.15, 0.3], [0.4, 0.38], [0.65, 0.28]]) { shape(g, [[W * (x - 0.28), hy], [W * x, hy - fy * h], [W * (x + 0.28), hy]], '#a8b8d4'); shape(g, [[W * (x - 0.28), hy], [W * x, hy - fy * h], [W * (x - 0.02), hy]], 'rgba(255,255,255,.35)'); }
      g.fillStyle = '#e8eef8'; g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 44; k++) birch5(g, W * (R() * 1.02), hy + 2 + R() * (fy - hy - 8), fy * (0.18 + R() * 0.14), 2, R);
      g.fillStyle = 'rgba(200,215,240,.4)'; g.fillRect(0, Math.round(fy - 8), W, 8);
    },
    mid(g, W, H, fy) { const R = seeded(143), y0 = fy - 8; g.fillStyle = lg(g, 0, y0, 0, H, ['#eef2fa', '#e0e8f6', '#f4f6fc']); g.fillRect(0, y0, W, H - y0);
      for (let k = 0; k < 8; k++) { const y = y0 + (H - y0) * (0.1 + k * 0.12), a = R() * 0.3; g.fillStyle = lg(g, 0, y, 0, y + 6, [`rgba(150,170,220,${(0.18 + a * 0.2).toFixed(2)})`, 'rgba(150,170,220,0)']); g.fillRect(0, Math.round(y), W, 6); }
      for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(160,180,230,.35)'; g.fillRect(Math.round(R() * W), Math.round(y0 + R() * (H - y0)), 1, 1); }
      for (const [x, h] of [[0.04, 0.9], [0.13, 0.7], [0.96, 0.85]]) { birch5(g, W * x, y0 + (H - y0) * 0.3, fy * h, 4, R); g.fillStyle = 'rgba(110,130,190,.3)'; shape(g, [[W * x, y0 + (H - y0) * 0.3], [W * x + 4, y0 + (H - y0) * 0.3], [W * x - W * 0.3, y0 + (H - y0) * 0.5], [W * x - W * 0.32, y0 + (H - y0) * 0.48]], 'rgba(110,130,190,.28)'); }
      for (let k = 0; k < 5; k++) { const x = W * (0.3 + k * 0.08), y = y0 + (H - y0) * (0.55 + (k % 2) * 0.06); oval(g, x, y, 2, 1.2, 'rgba(110,120,160,.5)'); oval(g, x + 5, y + 3, 2, 1.2, 'rgba(110,120,160,.5)'); } },
    near(g, W, H, fy) { const R = seeded(144); shape(g, [[-4, H], [-4, H * 0.8], [W * 0.1, H * 0.76], [W * 0.18, H * 0.84], [W * 0.22, H]], '#f4f6fc'); shape(g, [[-4, H * 0.86], [W * 0.1, H * 0.8], [W * 0.2, H * 0.88], [W * 0.22, H], [-4, H]], 'rgba(150,170,220,.35)'); R(); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 18; i++) sparkle(g, W * ((i * 0.137) % 1), fy + (H - fy) * ((i * 0.29) % 1), Math.sin(t * 2.6 + i * 2.3) * 1.4 - 0.5, 'rgba(255,255,255,A)'); },
    fx(g, W, H, fy, t) { beam(g, W * 0.88, fy * 0.42, W * 0.02, W * 0.4, H, W * 0.3, 'rgba(255,220,170,.08)'); },
    over(g, W, H, fy, t) { const R = seeded(145); for (let i = 0; i < 30; i++) { const x = ((R() * W + t * (8 + R() * 6)) % W), y = (R() * H + t * (4 + R() * 4)) % H, a = Math.max(0, Math.sin(t * 3 + i * 1.7)); if (a > 0.2) { g.fillStyle = `rgba(255,255,255,${(a * 0.9).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } },
    lights: (W, H, fy) => [{x: W * 0.88, y: fy * 0.42, r: W * 2.5, h: '#ffd8a8', a: 0, s: 0.4}],
  },
  tower: { // 赤い塔のてっぺん：夜景と花火
    amb: 'rgba(10,12,32,.62)', grade: {mul: ['#eef0ff', '#ffeef0'], add: 'rgba(255,90,90,.03)'},
    far(g, W, H, fy) { const R = seeded(151), hy = Math.round(fy * 0.62);
      sky5(g, W, hy, ['#04061a', '#0e1436', '#2a2a5a', '#5a3a6a']); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${(0.3 + R() * 0.5).toFixed(2)})`; g.fillRect(Math.round(R() * W), Math.round(R() * hy * 0.8), 1, 1); }
      oval(g, W * 0.82, fy * 0.14, W * 0.028, W * 0.028, '#fff8e0'); glow(g, W * 0.82, fy * 0.14, W * 0.12, 'rgba(255,250,220,.25)');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#1a1a3a', '#24203a', '#2a2238']); g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 2600; k++) { const u = R(), y = hy + u * u * (fy - hy), x = R() * W; g.fillStyle = ['rgba(255,230,160,.9)', 'rgba(255,255,255,.8)', 'rgba(255,170,110,.85)', 'rgba(160,210,255,.7)'][(k * 7) % 4]; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      for (let k = 0; k < 6; k++) bld5(g, W * (0.05 + R() * 0.9), hy + 4, W * 0.012, fy * (0.06 + R() * 0.12), '#141428', 'rgba(255,230,170,.7)', 0.4, R);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.05, hy + 6); g.quadraticCurveTo(W * 0.25, hy - 2, W * 0.45, hy + 6); g.stroke(); for (let k = 0; k < 12; k++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(Math.round(W * (0.05 + k * 0.035)), Math.round(hy + 6 - 4 * 8 * (k / 11) * (1 - k / 11) * 0.5), 1, 1); }
    },
    mid(g, W, H, fy) { const R = seeded(153), y0 = fy - 6; g.fillStyle = lg(g, 0, y0, 0, H, ['#3a3a48', '#2a2a36', '#1e1e28']); g.fillRect(0, y0, W, H - y0);
      for (let k = 0; k < 9; k++) { const y = y0 + (H - y0) * (k / 9) ** 1.3; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(y), W, 1); for (let x = (k * 13) % 20; x < W; x += 20) { g.fillStyle = 'rgba(200,200,220,.25)'; g.fillRect(Math.round(x), Math.round(y + 2), 1, 1); } }
      g.fillStyle = '#d8402a'; g.fillRect(0, y0 - 1, W, 3); g.fillStyle = 'rgba(255,200,180,.5)'; g.fillRect(0, y0 - 1, W, 1); for (let x = 4; x < W; x += Math.round(W * 0.07)) { g.fillStyle = '#d8402a'; g.fillRect(x, y0 - 12, 2, 12); } g.fillStyle = '#e8e8ec'; g.fillRect(0, y0 - 12, W, 2); R(); },
    near(g, W, H, fy) { const col = '#d8402a', wh = '#eceaf0'; for (const s of [0, 1]) { const x0 = s ? W - W * 0.08 : 0, x1 = s ? W : W * 0.08; for (let k = 0; k < 6; k++) { const y = H * k / 6; g.fillStyle = k % 2 ? wh : col; g.fillRect(Math.round(x0), Math.round(y), Math.round(x1 - x0), Math.ceil(H / 6)); } g.strokeStyle = 'rgba(30,20,30,.6)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 6; k++) { const y = H * k / 6; g.moveTo(x0, y); g.lineTo(x1, y + H / 6); g.moveTo(x1, y); g.lineTo(x0, y + H / 6); } g.stroke(); } },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.62); firework5(g, W * 0.3, hy * 0.38, t, 3.1, 0.3, '#ff6a8a', W * 0.09); firework5(g, W * 0.62, hy * 0.3, t, 3.7, 1.6, '#ffd23f', W * 0.11); firework5(g, W * 0.48, hy * 0.5, t, 2.9, 2.4, '#7af0ff', W * 0.07);
      for (const x of [0.12, 0.88]) { const on = Math.sin(t * 3 + x * 9) > 0; oval(g, W * x, fy * 0.04 + 6, 2, 2, on ? '#ff3a2a' : '#5a1a14'); if (on) glow(g, W * x, fy * 0.04 + 6, 8, 'rgba(255,60,40,.5)'); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.95, W * 0.4, 'rgba(255,180,120,.08)'); },
    lights: (W, H, fy, t) => { const hy = fy * 0.62, L = [{x: W * 0.5, y: fy * 0.8, r: W * 0.9, h: '#ffc890', a: 0.05, s: 0.5}]; for (const [x, y, per, off, c] of [[0.3, 0.38, 3.1, 0.3, '#ff6a8a'], [0.62, 0.3, 3.7, 1.6, '#ffd23f'], [0.48, 0.5, 2.9, 2.4, '#7af0ff']]) { const p = (((t || 0) + off) % per) / per, q = (p - 0.1) / 0.55; if (q > 0 && q < 0.6) L.push({x: W * x, y: hy * y, r: W * 0.9, h: c, a: 0.12 * (1 - q / 0.6), s: 0.6 * (1 - q / 0.6)}); } return L; },
  },
};
Object.assign(BG3, BG5);

// ================= 第7章：96ドット・光のにじみ・レンズの光・手前のぼかし =================

// ================= 第7章から：96ドット・光の芯がにじむ・光の筋・もや・手前のぼけ =================
// 形はさらに細かく（96ドット）。髪の毛すじ、布のしわ、うろこ一枚ずつ。
const S6 = fn => P => { const g = P.g; g.save(); g.scale(1.2, 1.2); fn(P, g); g.restore(); };
const arc6 = (P, cx, cy, r, a0, a1, col, w = 0.7) => { const g = P.g; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
const curve6 = (P, pts, col, w = 0.7) => { const g = P.g; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); g.stroke(); };
const star6 = (P, cx, cy, r, col) => { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } P.poly(p, col); };
const HSPR6 = {
  hero6(P) { // 勇者（西へ。東の大将からもらった白い綱と、金の星）
    const g = P.g; g.save(); g.scale(1.2, 1.2); HSPR5.hero5(P); g.restore();
    for (let i = 0; i < 9; i++) { const x = 29 + i * 4.4; P.ell(x, 66.4, 2.6, 1.5, i % 2 ? '#f4f0e6' : '#dcd6c8'); P.line(x - 1.6, 65.4, x + 1.4, 67.4, 'rgba(150,140,120,.6)', 0.5); }
    star6(P, 49, 66.6, 4.2, '#f2c230'); star6(P, 48.6, 66, 1.8, '#fff2b0');
    P.line(49, 70, 47.6, 76, '#c8202a', 1.4); P.line(49.6, 70, 50.6, 76.4, '#a8181e', 1.2);
    for (const [x, y, l, c] of [[34, 6, 5, '#6a4a32'], [40, 4, 6, '#5a3a26'], [47, 3.4, 6, '#6a4a32'], [54, 4, 5, '#5a3a26'], [60, 6, 4, '#6a4a32']]) P.line(x, y, x + 2.2, y + l, c, 0.6);
    for (const [x, y] of [[37, 9], [45, 7], [53, 8]]) P.line(x, y, x + 3, y + 1.6, 'rgba(255,230,190,.35)', 0.5);
    P.line(78.6, 8, 78.6, 56, 'rgba(255,255,255,.55)', 0.5);
    P.ell(35, 38, 3, 1.4, 'rgba(255,120,110,.28)', 1); P.ell(60, 38, 3, 1.4, 'rgba(255,120,110,.28)', 1);
  },
  shachi: S6((P, g) => { // 金の城のシャチホコ（四百年、屋根の上）
    const au = '#e8b42a', ad = '#b8800e';
    P.box(10, 64, 60, 11, 2, '#2a2c34'); P.rect(10, 64, 60, 1.6, '#5a5e6a', 1); for (let x = 14; x < 68; x += 6) { P.line(x, 66, x, 74, 'rgba(0,0,0,.4)', 0.6); P.line(x + 0.8, 66, x + 0.8, 74, 'rgba(255,255,255,.08)', 0.4); }
    P.poly([[40, 62], [52, 52], [58, 38], [56, 24], [60, 12], [66, 6], [64, 16], [70, 14], [64, 24], [65, 38], [61, 54], [50, 64]], au);
    P.poly([[60, 12], [54, 2], [61, 6], [64, -1], [67, 7], [74, 2], [70, 13]], '#f2c440'); for (const [x, y] of [[57, 4], [63, 2], [70, 4]]) P.line(x + 2, y + 2, 64, 11, 'rgba(160,100,10,.5)', 0.5);
    for (let k = 0; k < 7; k++) { const y = 20 + k * 6, x = 60 - Math.abs(3 - k) * 0.6; arc6(P, x, y, 2.6, 0.2, Math.PI - 0.2, 'rgba(150,96,10,.55)', 0.6); }
    P.ell(36, 54, 19, 11, au); P.ell(34, 58, 14, 5, '#f6d468');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const x = 24 + k * 4.6 + (r % 2) * 2.3, y = 48 + r * 3.6; if (Math.hypot((x - 36) / 19, (y - 54) / 11) < 0.95) arc6(P, x, y, 2.2, 0.15, Math.PI - 0.15, 'rgba(140,90,8,.6)', 0.55); }
    P.poly([[40, 58], [46, 68], [42, 70], [37, 62]], ad); P.poly([[26, 58], [20, 68], [24, 70], [30, 62]], ad);
    P.poly([[34, 44], [40, 34], [44, 44]], '#f2c440'); P.poly([[42, 46], [50, 38], [50, 48]], '#f2c440');
    P.ell(22, 42, 13, 12, au);
    for (let k = 0; k < 9; k++) { const a = Math.PI * 0.95 + k * 0.17; P.ell(22 + Math.cos(a) * 12, 42 + Math.sin(a) * 12, 3, 3, k % 2 ? '#f6cc48' : '#d89c1c'); }
    P.poly([[10, 46], [22, 50], [12, 56]], '#7a1a14'); P.poly([[10, 46], [22, 49], [20, 50], [11, 48]], '#ffffff', 1); P.poly([[12, 56], [21, 51], [20, 53], [13, 55]], '#f4f4ee', 1);
    P.ell(15, 51.6, 3, 1.4, '#c84a4a', 1);
    P.ell(20, 38.5, 4.4, 4.4, '#ffffff'); P.ell(20.6, 38.8, 2.8, 3.2, '#1a1028', 1); P.ell(21.2, 39.6, 1.2, 1.4, '#c87a10', 1); P.dot(19.2, 37, '#ffffff', 1.3, 1.3);
    P.line(15, 34, 24, 33, '#8a5a0a', 1.2); P.line(10, 44, 3, 42, 'rgba(255,240,180,.9)', 0.5); P.line(10, 45.5, 2, 46, 'rgba(255,240,180,.9)', 0.5);
    for (const [x, y] of [[28, 50], [44, 52], [24, 40], [58, 30], [62, 18], [50, 56]]) { P.dot(x, y, '#fffbe0', 1, 1); P.dot(x - 0.5, y + 0.5, 'rgba(255,255,255,.5)', 2, 0.4); }
  }),
  maiko: S6((P, g) => { // 竹林の舞子（舞のけいこ）
    const sk = '#fbf6f2', ki = '#c8243a';
    P.box(30, 70, 9, 6, 1.5, '#2a1a12'); P.box(42, 70, 9, 6, 1.5, '#2a1a12'); P.rect(30, 74.5, 9, 1.2, '#c8a050', 1); P.rect(42, 74.5, 9, 1.2, '#c8a050', 1);
    P.poly([[27, 40], [54, 40], [58, 72], [23, 72]], ki);
    for (const [x, y, c] of [[30, 50, '#f4c4d4'], [44, 46, '#ffffff'], [36, 62, '#f8e0a0'], [50, 60, '#f4c4d4'], [28, 66, '#ffffff'], [47, 68, '#f8e0a0']]) for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; P.ell(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.2, 1.2, c, 1); }
    P.line(40.5, 42, 39, 72, 'rgba(90,10,20,.5)', 0.8); P.poly([[39, 72], [24, 72], [22, 75], [40, 75]], '#a81c30');
    P.poly([[56, 44], [64, 48], [62, 74], [55, 72]], '#2a1a3a'); for (let y = 50; y < 72; y += 4) P.line(56.5, y, 62, y + 1, '#e8b83a', 0.5);
    P.rect(26, 40, 29, 9, '#e8c048'); P.rect(26, 43.5, 29, 1.4, '#c88a20', 1); for (let x = 28; x < 54; x += 3) P.dot(x, 41, 'rgba(255,250,210,.6)', 1, 1); P.box(37, 41, 7, 7, 1, '#3a6a4a');
    P.ell(19, 40, 6, 10, ki); P.ell(62, 36, 6, 10, ki); P.ell(16, 49, 3.2, 3.2, sk); P.ell(64, 27, 3.2, 3.2, sk);
    P.poly([[64, 26], [74, 12], [80, 18], [80, 26], [76, 30]], '#f2c440'); for (let k = 0; k < 6; k++) P.line(64, 26, 74 + k * 1.3, 12 + k * 2.6, 'rgba(160,30,40,.7)', 0.5); P.poly([[72, 16], [78, 20], [76, 24]], '#c8243a', 1);
    P.box(29, 28, 23, 14, 6, ki); P.poly([[34, 28], [40.5, 38], [47, 28]], '#ffffff'); P.poly([[36, 28], [40.5, 35], [45, 28]], '#c8243a', 1);
    P.rect(37, 24, 7, 6, sk); P.ell(40.5, 17, 10, 10.5, sk);
    P.ell(40.5, 8, 13, 8, '#14101a'); P.ell(29, 14, 4.4, 7, '#14101a'); P.ell(52, 14, 4.4, 7, '#14101a'); P.ell(40.5, 1.5, 7, 4.4, '#14101a');
    for (const [x, y] of [[33, 6], [38, 4], [44, 4], [49, 6]]) P.line(x, y, x + 3, y + 3, 'rgba(120,130,200,.45)', 0.5);
    P.rect(32, 3, 17, 1.4, '#c8243a', 1); for (const [x, c] of [[29, '#ff8ab0'], [52, '#ffffff']]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; P.ell(x + Math.cos(a) * 2, 5 + Math.sin(a) * 2, 1.6, 1.6, c, 1); } P.dot(x - 0.5, 4.5, '#f2c440', 1, 1); for (let k = 0; k < 4; k++) P.line(x, 7, x - 1.5 + k, 13 + k * 1.5, 'rgba(255,200,220,.85)', 0.5); }
    P.ell(40.5, 26.6, 9, 1.4, 'rgba(255,255,255,.9)', 1);
    for (const x of [36.4, 44.6]) { P.line(x - 2, 17.6, x + 2, 17.2, '#1a1028', 1.2); P.line(x + 1.6, 17.2, x + 2.6, 16.2, '#c8243a', 0.6); }
    P.line(34, 13.4, 38.4, 13, '#3a2a2a', 0.7); P.line(42.6, 13, 47, 13.4, '#3a2a2a', 0.7);
    P.ell(40.5, 22, 1.6, 0.9, '#d8203a', 1); P.dot(40, 21.6, '#ffb0b8', 0.7, 0.5);
    P.ell(34, 20, 2.6, 1.3, 'rgba(255,140,160,.35)', 1); P.ell(47, 20, 2.6, 1.3, 'rgba(255,140,160,.35)', 1);
  }),
  shika: S6((P, g) => { // 鹿の都の鹿（おじぎをして、ゆずる）
    const fu = '#a8703a', fd = '#7a4a22', wh = '#f6eedc';
    for (const [x, b] of [[30, 0], [38, 1], [52, 0], [59, 1]]) { P.rect(x, 54, 3.2, 18, b ? fd : fu); P.rect(x - 0.4, 71, 4, 4, '#2a1a12'); P.dot(x + 0.6, 56, 'rgba(255,230,190,.25)', 0.8, 14); }
    P.ell(46, 48, 19, 11, fu); P.ell(46, 54, 15, 5, wh); P.ell(64, 44, 4, 3, wh); P.poly([[64, 42], [68, 40], [67, 45]], fd);
    for (const [x, y] of [[36, 42], [41, 40], [47, 41], [53, 42], [39, 46], [45, 45], [51, 46], [57, 45]]) P.ell(x, y, 1.3, 1, '#f4e2c0', 1);
    P.dot(30, 41, 'rgba(255,230,190,.25)', 30, 1);
    P.poly([[26, 44], [32, 40], [26, 22], [20, 24]], fu); P.poly([[24, 26], [30, 40], [27, 41], [22, 28]], wh);
    P.ell(20, 20, 8.4, 7, fu); P.poly([[14, 21], [6, 25], [5, 28], [14, 27]], fu); P.ell(5.6, 26.6, 2, 1.6, '#1a1210', 1); P.dot(5, 25.6, 'rgba(255,255,255,.5)', 0.8, 0.6);
    P.ell(25, 14, 3.2, 2, fu); P.ell(25, 14, 2, 1, '#e8a888', 1); P.ell(15, 13.6, 3, 1.8, fu); P.ell(15, 13.6, 1.8, 0.9, '#e8a888', 1);
    for (const s of [-1, 1]) { const x = 20 + s * 2.6; curve6(P, [[x, 13], [x + s * 1, 6], [x + s * 4, 2]], '#e8dcc0', 1.3); P.line(x + s * 0.6, 8, x + s * 3.6, 6.6, '#e8dcc0', 1); P.line(x + s * 3, 3, x + s * 5, 3.6, '#f4ecd8', 0.8); }
    P.ell(17, 18.6, 1.8, 2, '#1a1028', 1); P.dot(16.4, 17.8, '#ffffff', 0.9, 0.9); P.line(15, 16.4, 18.6, 16.6, '#5a3418', 0.5);
    P.box(2, 27, 9, 6, 2.6, '#e8c890'); for (const [x, y] of [[4, 29], [7, 30.5], [5, 31.4]]) P.dot(x, y, '#c8945a', 1, 0.8); P.dot(3, 27.6, 'rgba(255,255,255,.5)', 5, 0.6);
    P.ell(66, 48, 3, 2, 'rgba(0,0,0,0)', 1);
  }),
  takoyaki: S6((P, g) => { // 食いだおれの街のたこやき屋（笑ってたら、ええねん）
    const sk = '#f2c09a';
    P.rect(30, 60, 9, 14, '#3a2a4a'); P.rect(42, 60, 9, 14, '#3a2a4a'); P.ell(34, 75, 6, 2.4, '#e8e0d0'); P.ell(47, 75, 6, 2.4, '#e8e0d0'); P.rect(29, 73, 10, 1.2, '#c8302a', 1); P.rect(41, 73, 10, 1.2, '#c8302a', 1);
    P.box(25, 30, 31, 32, 8, '#e8b04a');
    for (let i = 0; i < 22; i++) { const x = 27 + (i * 7.3) % 27, y = 32 + (i * 5.1) % 27; P.ell(x, y, 1.8, 1.4, '#5a3418', 1); P.ell(x + 0.3, y + 0.2, 0.8, 0.6, '#c8803a', 1); }
    P.poly([[29, 40], [52, 40], [53, 64], [28, 64]], '#ffffff'); P.rect(29, 40, 23, 2, '#c8302a', 1); P.line(30, 52, 51, 52, 'rgba(180,180,170,.5)', 0.6); P.box(35, 54, 11, 6, 1, '#f4f2ea'); P.ell(40.5, 57, 3.2, 2.2, '#c8302a'); for (const [x, y] of [[38, 56], [40, 58.6], [42.6, 56]]) P.dot(x, y, '#ffffff', 0.8, 0.8);
    P.ell(20, 44, 5.6, 10, '#e8b04a'); P.ell(18, 54, 4, 3.6, sk);
    P.poly([[6, 56], [26, 56], [23, 62], [9, 62]], '#d8b880'); P.line(7, 57, 25, 57, '#a88850', 0.6);
    for (let k = 0; k < 6; k++) { const x = 9.6 + (k % 3) * 5.4, y = 55 - (k / 3 | 0) * 3.4; P.ell(x, y, 2.8, 2.6, '#c8803a'); P.ell(x - 0.6, y - 0.8, 1.2, 0.9, 'rgba(255,230,170,.7)', 1); P.line(x - 2.4, y - 1, x + 2.4, y - 1.6, '#4a2a14', 0.8); P.dot(x - 1, y - 2.4, '#3a8a3a', 0.8, 0.6); P.dot(x + 0.8, y - 2.2, '#e8a0b0', 0.8, 0.6); }
    for (let k = 0; k < 3; k++) curve6(P, [[10 + k * 5, 49], [12 + k * 5, 45], [9 + k * 5, 41]], 'rgba(255,255,255,.35)', 1);
    P.ell(61, 40, 5.6, 10, '#e8b04a'); P.ell(63, 31, 3.4, 3.4, sk); P.line(64, 30, 72, 20, '#d8c8a0', 0.8); P.ell(72.4, 19.4, 2.2, 2, '#c8803a');
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 18, 11, 11, sk);
    for (let k = 0; k < 16; k++) { const a = Math.PI + k / 15 * Math.PI, r = 12 + (k % 2) * 1.2; P.ell(40.5 + Math.cos(a) * r, 15 + Math.sin(a) * r * 0.9, 3.4, 3.2, k % 2 ? '#5a2a3a' : '#6a3448'); }
    P.ell(40.5, 6, 10, 4, '#6a3448'); P.rect(29, 9.6, 23, 3.4, '#ffffff'); P.rect(29, 10.4, 23, 1, '#c8302a', 1); P.poly([[52, 10], [57, 7], [56, 12]], '#ffffff');
    for (const x of [36, 45]) { arc6(P, x, 18.6, 2, Math.PI * 1.1, Math.PI * 1.9, '#2a1a10', 1); }
    P.line(33, 15, 38, 14.4, '#5a2a3a', 0.9); P.line(43, 14.4, 48, 15, '#5a2a3a', 0.9);
    P.poly([[35, 22], [46, 22], [44, 26], [37, 26]], '#8a2020'); P.rect(36, 22, 9, 1.3, '#ffffff', 1); P.ell(40.5, 25, 2.6, 1, '#e86a6a', 1);
    P.ell(32, 21, 2.6, 1.4, 'rgba(255,110,90,.4)', 1); P.ell(49, 21, 2.6, 1.4, 'rgba(255,110,90,.4)', 1);
    P.ell(29, 19, 1, 1.4, '#f2c230'); P.ell(52, 19, 1, 1.4, '#f2c230');
  }),
  saxo: S6((P, g) => { // 港の夜景のサックスふき（一小節おくれの、こたえ）
    const sk = '#a87050', su = '#1e1e2a';
    P.rect(31, 58, 8, 16, su); P.rect(42, 58, 8, 16, su); P.ell(35, 75, 6.4, 2.4, '#0e0e12'); P.ell(46, 75, 6.4, 2.4, '#0e0e12'); P.dot(32, 74, 'rgba(255,255,255,.5)', 3, 0.7); P.dot(43, 74, 'rgba(255,255,255,.5)', 3, 0.7);
    P.box(27, 30, 27, 30, 6, su); P.poly([[34, 30], [40.5, 46], [47, 30]], '#e8e4dc'); P.poly([[39.6, 31], [41.4, 31], [41, 34], [40, 34]], '#a82a2a');
    P.poly([[33, 30], [40.5, 50], [37, 52], [30, 33]], '#2a2a3a'); P.poly([[48, 30], [40.5, 50], [44, 52], [51, 33]], '#2a2a3a'); P.dot(36, 35, '#c8302a', 2.4, 2); P.line(44, 36, 49, 52, 'rgba(255,255,255,.08)', 2);
    P.ell(24, 44, 5.4, 11, su); P.ell(57, 44, 5.4, 11, su);
    g.save(); g.translate(44, 46); g.rotate(-0.28);
    P.rect(-2, -24, 4, 30, '#e0a830'); P.line(-1, -24, -1, 6, '#fff0b0', 0.8); P.line(1.4, -24, 1.4, 6, '#9a6a10', 0.6);
    P.poly([[-2, 6], [2, 6], [8, 16], [10, 22], [0, 22], [-4, 14]], '#e0a830'); P.ell(5, 22, 6.4, 3, '#c8901c'); P.ell(5, 21.6, 4.6, 2, '#5a3a08', 1);
    for (let k = 0; k < 6; k++) { P.ell(-3, -18 + k * 4.4, 1.5, 1.5, '#f6e4b0'); P.dot(-3.6, -18.6 + k * 4.4, '#ffffff', 0.7, 0.7); }
    P.line(2, -26, -6, -32, '#2a2a2a', 1.6);
    g.restore();
    P.ell(36, 40, 3.6, 3.6, sk); P.ell(49, 60, 3.6, 3.6, sk); P.ell(40, 50, 3.4, 3.2, sk);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 18, 10.5, 11, sk);
    P.ell(30, 19, 2, 3, '#8a5a40'); P.ell(51, 19, 2, 3, '#8a5a40');
    P.poly([[26, 11], [55, 11], [52, 13.6], [29, 13.6]], '#2a2420'); P.box(31, 2, 19, 10, 3, '#3a3430'); P.rect(31, 8.6, 19, 2.2, '#8a2a2a', 1); P.dot(33, 3, 'rgba(255,255,255,.2)', 2, 6);
    for (const x of [36.4, 44.6]) { arc6(P, x, 17.4, 2, 0.2, Math.PI - 0.2, '#2a1a10', 1); }
    P.line(33.4, 14.6, 38.4, 15, '#d8d0c8', 1.1); P.line(42.6, 15, 47.6, 14.6, '#d8d0c8', 1.1);
    P.poly([[34, 23], [47, 23], [46, 27], [35, 27]], '#e8e0d8'); P.ell(40.5, 26, 2.4, 1.6, '#5a2a1a', 1);
    P.ell(32.6, 21, 2.4, 1.3, 'rgba(255,120,100,.25)', 1); P.ell(48.4, 21, 2.4, 1.3, 'rgba(255,120,100,.25)', 1);
  }),
  kaki: S6((P, g) => { // 海の鳥居のかき漁師（潮が満ちるまで）
    const sk = '#b8764a';
    P.box(29, 56, 10, 19, 3, '#e8d84a'); P.box(42, 56, 10, 19, 3, '#e8d84a'); P.rect(29, 71, 10, 4, '#2a2a2a'); P.rect(42, 71, 10, 4, '#2a2a2a'); P.dot(31, 58, 'rgba(255,255,255,.35)', 1.4, 12);
    P.box(26, 30, 29, 28, 7, '#3a5a8a'); for (let y = 34; y < 56; y += 5) P.line(27, y, 54, y + 0.6, 'rgba(255,255,255,.12)', 0.6);
    P.poly([[30, 38], [51, 38], [53, 66], [28, 66]], '#e8d84a'); P.line(31, 39, 31, 64, 'rgba(255,255,255,.4)', 0.7); P.line(36, 38, 34, 30, '#c8b83a', 1.2); P.line(45, 38, 47, 30, '#c8b83a', 1.2);
    P.poly([[31, 30], [50, 30], [47, 35], [34, 35]], '#ffffff'); for (let x = 33; x < 49; x += 2.6) P.line(x, 30.5, x + 0.6, 34.5, 'rgba(60,110,200,.55)', 0.6);
    P.ell(21, 44, 5.6, 11, '#3a5a8a'); P.ell(60, 44, 5.6, 11, '#3a5a8a'); P.ell(19, 54, 4, 3.6, sk); P.ell(62, 54, 4, 3.6, sk);
    P.box(4, 54, 22, 14, 3, '#8a6a3a'); for (let x = 6; x < 25; x += 3) P.line(x, 55, x, 67, '#6a4a22', 0.6); for (let y = 57; y < 67; y += 3) P.line(5, y, 25, y, 'rgba(60,40,20,.5)', 0.5);
    for (const [x, y] of [[8, 53], [13, 52], [18, 53], [22, 52.6], [11, 50], [17, 50]]) { P.ell(x, y, 3, 1.8, '#8a8a84'); P.ell(x - 0.6, y - 0.6, 1.6, 0.8, '#d8d8d0', 1); P.line(x - 2.6, y + 0.6, x + 2.6, y + 0.8, '#4a4a46', 0.5); }
    P.line(62, 54, 70, 20, '#8a6a3a', 1.6); P.line(66, 20, 74, 20, '#5a5a5a', 1.2); for (let k = 0; k < 4; k++) P.line(66.4 + k * 2.4, 20, 66 + k * 2.4, 24, '#5a5a5a', 0.8);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 18, 10.5, 10.5, sk);
    P.ell(40.5, 9, 18, 4.4, '#d8c070'); P.ell(40.5, 6, 9, 5, '#e8d488'); for (let k = 0; k < 9; k++) P.line(26 + k * 3.6, 8.6, 27.6 + k * 3.6, 11.6, 'rgba(140,110,40,.6)', 0.5); P.rect(32, 8.6, 17, 1.4, '#3a5a8a', 1);
    for (const x of [36.4, 44.6]) { P.line(x - 2, 18.6, x + 2, 18.6, '#2a1a10', 1); P.line(x - 2.6, 20.4, x - 0.6, 21.2, 'rgba(110,60,30,.6)', 0.5); }
    P.line(33.4, 15.6, 38.4, 15.6, '#e8e8e0', 1.4); P.line(42.6, 15.6, 47.6, 15.6, '#e8e8e0', 1.4);
    P.poly([[34, 22], [47, 22], [45, 27.6], [36, 27.6]], '#f0f0ea'); P.line(37.6, 25, 43.4, 25, '#5a2a1a', 0.8);
    for (const [x, y] of [[33, 13], [48, 13], [35, 23.6]]) P.line(x, y, x + 2, y - 0.4, 'rgba(110,60,30,.5)', 0.4);
  }),
  awa: S6((P, g) => { // うずしお祭りのおどり手（おどるあほうに、見るあほう）
    const sk = '#f8e2d0', yu = '#2a4a9a';
    P.box(31, 71, 8, 4, 1, '#c8a060'); P.box(44, 70, 8, 4, 1, '#c8a060'); P.rect(33, 70.6, 4, 1, '#c8302a', 1); P.rect(46, 69.6, 4, 1, '#c8302a', 1);
    P.rect(33, 64, 4, 7, sk); P.rect(46, 63, 4, 7, sk);
    P.poly([[28, 34], [53, 34], [56, 66], [25, 66]], yu);
    for (let y = 38; y < 66; y += 6) for (let x = 27 + (y / 6 % 2) * 3; x < 55; x += 6) { P.ell(x, y, 1.8, 1.8, '#f4f4f4', 1); P.ell(x, y, 0.8, 0.8, yu, 1); }
    P.poly([[40, 34], [44, 34], [38, 66], [34, 66]], 'rgba(255,255,255,.12)', 1);
    P.rect(27, 46, 27, 6, '#f2c440'); P.rect(27, 48, 27, 1.2, '#c8302a', 1); P.poly([[46, 52], [52, 52], [54, 62], [48, 60]], '#f2c440');
    P.poly([[52, 36], [64, 22], [68, 26], [56, 40]], yu); P.poly([[29, 36], [17, 22], [13, 26], [25, 40]], yu);
    for (const [x, y] of [[66, 22], [15, 22]]) { P.ell(x, y, 3.2, 3.2, sk); P.line(x - 1.6, y - 2, x - 2.6, y - 5, sk, 1.4); P.line(x, y - 2.6, x, y - 6, sk, 1.4); P.line(x + 1.6, y - 2, x + 2.6, y - 5, sk, 1.4); }
    P.poly([[64, 26], [74, 34], [66, 40]], '#ff6a8a', 1); P.poly([[17, 26], [7, 34], [15, 40]], '#ff6a8a', 1);
    P.box(31, 26, 19, 10, 4, yu); P.poly([[35, 26], [40.5, 34], [46, 26]], '#ffffff');
    P.rect(37, 21, 7, 6, sk); P.ell(40.5, 16, 9.4, 9.6, sk);
    P.ell(40.5, 9, 10, 6, '#1a1418');
    P.poly([[18, 12], [40.5, -4], [63, 12], [60, 14], [40.5, 2], [21, 14]], '#d8b870'); P.poly([[22, 12], [40.5, -1], [59, 12], [40.5, 6]], '#e8cc88');
    for (let k = 0; k < 8; k++) P.line(40.5, -2, 22 + k * 5.2, 12.6, 'rgba(150,110,50,.55)', 0.5); P.line(18, 12.6, 63, 12.6, '#c8302a', 0.8);
    P.line(28, 13, 33, 24, '#c8302a', 0.6); P.line(53, 13, 48, 24, '#c8302a', 0.6);
    for (const x of [36.6, 44.4]) { arc6(P, x, 17.6, 1.8, Math.PI * 1.1, Math.PI * 1.9, '#1a1028', 1); }
    P.ell(40.5, 22, 1.8, 1, '#d8303a', 1);
    P.ell(34.4, 20, 2.2, 1.2, 'rgba(255,120,140,.4)', 1); P.ell(46.6, 20, 2.2, 1.2, 'rgba(255,120,140,.4)', 1);
  }),
  yatai: S6((P, g) => { // 川ぞいの屋台の大将（かえだま、いっちょう）
    const sk = '#e8b088';
    P.rect(31, 60, 8, 14, '#2a2a34'); P.rect(42, 60, 8, 14, '#2a2a34'); P.ell(35, 75, 6.4, 2.4, '#1a1a1e'); P.ell(46, 75, 6.4, 2.4, '#1a1a1e');
    P.box(25, 30, 31, 32, 7, '#1e2a4a'); P.poly([[36, 30], [40.5, 40], [45, 30]], '#f4f4f0'); P.line(33, 30, 30, 60, '#e8e4dc', 1.6); P.line(48, 30, 51, 60, '#e8e4dc', 1.6);
    for (let k = 0; k < 4; k++) P.line(27, 36 + k * 6, 54, 37 + k * 6, 'rgba(255,255,255,.07)', 1);
    P.poly([[29, 48], [52, 48], [54, 64], [27, 64]], '#2a2a2a'); P.rect(29, 48, 23, 1.4, '#5a5a5a', 1);
    P.ell(19, 44, 5.6, 10, '#1e2a4a'); P.ell(62, 44, 5.6, 10, '#1e2a4a');
    P.ell(40.5, 50, 13, 3.6, '#f4f2ea'); P.poly([[27.5, 50], [53.5, 50], [48, 60], [33, 60]], '#f4f2ea'); P.poly([[29, 51], [52, 51], [50, 54], [31, 54]], '#c8302a', 1); for (let x = 31; x < 50; x += 4) P.line(x, 52, x + 2, 52.6, '#ffffff', 0.5);
    P.ell(40.5, 49.6, 11, 2.6, '#f2e6c8'); for (let k = 0; k < 7; k++) curve6(P, [[31 + k * 3, 49], [32.4 + k * 3, 50.6], [31.6 + k * 3, 51]], '#f6e090', 0.6);
    P.ell(35, 48.6, 3, 1.6, '#c8805a'); P.ell(35, 48.6, 1.8, 0.9, '#f2c0a0', 1); P.ell(44, 48.4, 2.2, 1.4, '#ffffff'); P.ell(44, 48.4, 1, 0.8, '#f2c230', 1); P.dot(39, 48, '#3a8a3a', 3, 1.2); P.dot(46, 49, '#3a8a3a', 2, 1);
    for (let k = 0; k < 4; k++) curve6(P, [[33 + k * 5, 46], [35 + k * 5, 41], [32 + k * 5, 36]], 'rgba(255,255,255,.42)', 1.2);
    P.ell(26, 52, 4, 3.4, sk); P.ell(55, 52, 4, 3.4, sk);
    P.rect(37, 25, 7, 6, sk); P.ell(40.5, 18, 11, 11, sk);
    P.ell(29.6, 19, 2, 3, '#c88a66'); P.ell(51.4, 19, 2, 3, '#c88a66');
    P.ell(40.5, 9.6, 11.6, 5, '#2a2018'); P.rect(28.6, 9, 23.8, 4.4, '#f4f4f0'); P.line(29, 11, 52, 11, 'rgba(60,90,160,.6)', 0.8); P.poly([[29, 10], [24, 8], [25, 13], [29, 13]], '#f4f4f0');
    P.line(33.6, 15.6, 38.6, 16.4, '#2a2018', 1.6); P.line(42.4, 16.4, 47.4, 15.6, '#2a2018', 1.6);
    for (const x of [36, 45]) { P.ell(x, 19, 1.4, 1.8, '#1a1028', 1); P.dot(x - 0.6, 18, '#ffffff', 0.8, 0.8); }
    P.poly([[33, 23], [40.5, 21.6], [48, 23], [46, 25], [40.5, 23.6], [35, 25]], '#2a2018'); P.line(37.6, 27, 43.4, 27, '#7a3a2a', 0.8);
    for (let i = 0; i < 12; i++) P.dot(34 + (i * 5.3) % 13, 27.6 + (i * 2.3) % 3, 'rgba(40,30,20,.45)', 0.6, 0.6);
  }),
  oni: S6((P, g) => { // 火の山の島の赤鬼（灰をはく、大きなほうき）
    const sk = '#d8443a', sd = '#a82a24';
    P.rect(28, 58, 11, 15, sk); P.rect(43, 58, 11, 15, sk); P.ell(33, 74, 7.4, 2.8, '#3a2a1a'); P.ell(48, 74, 7.4, 2.8, '#3a2a1a');
    P.ell(16, 42, 7, 12, sk); P.ell(65, 42, 7, 12, sk); P.ell(15, 55, 5.4, 5, sk); P.ell(66, 55, 5.4, 5, sk); for (const x of [13, 15.6, 18.2]) P.line(x, 57, x, 59.4, sd, 0.6);
    P.box(21, 28, 39, 32, 10, sk); P.ell(32, 38, 6, 4, '#e85a4a'); P.ell(49, 38, 6, 4, '#e85a4a'); P.line(40.5, 34, 40.5, 52, sd, 0.8); for (const y of [44, 49]) P.line(34, y, 47, y, 'rgba(120,20,20,.35)', 0.6);
    P.poly([[24, 50], [57, 50], [59, 64], [22, 64]], '#e8b830'); for (let k = 0; k < 6; k++) P.poly([[26 + k * 6, 51], [29 + k * 6, 51], [27 + k * 6, 63], [24.6 + k * 6, 63]], '#1a1410', 1);
    P.line(68, 70, 72, 6, '#c8a060', 2.4); P.line(68.6, 70, 72.6, 6, 'rgba(255,240,200,.4)', 0.6); for (let k = 0; k < 4; k++) P.line(71 - k * 0.2, 12 + k * 2.4, 73 - k * 0.2, 12 + k * 2.4, '#5a3a1a', 0.8);
    P.poly([[62, 68], [76, 68], [80, 78], [58, 78]], '#d8b870'); for (let k = 0; k < 9; k++) P.line(60 + k * 2.4, 69, 58.6 + k * 2.6, 78, 'rgba(140,100,40,.7)', 0.5); P.rect(62, 67, 14, 2, '#8a5a2a');
    P.rect(35, 22, 11, 8, sk); P.ell(40.5, 16, 12.5, 12, sk);
    P.poly([[34, 6], [36, -3], [39, 6]], '#f4ecd8'); P.poly([[42, 6], [45, -3], [47, 6]], '#f4ecd8'); P.line(35.4, 2, 38, 2.6, 'rgba(120,100,70,.5)', 0.5); P.line(43.4, 2, 46, 2.6, 'rgba(120,100,70,.5)', 0.5);
    for (let k = 0; k < 11; k++) P.ell(29 + k * 2.3, 6 + Math.sin(k) * 1.2, 2.6, 2.4, '#2a1a10');
    for (let k = 0; k < 14; k++) P.dot(29 + (k * 3.7) % 23, 3 + (k * 2.1) % 6, 'rgba(200,200,200,.85)', 1, 1);
    P.line(32, 12.4, 38, 13.6, '#2a1a10', 2); P.line(43, 13.6, 49, 12.4, '#2a1a10', 2);
    for (const x of [35.6, 45.4]) { P.ell(x, 16.6, 2.4, 2.4, '#fff4c0'); P.ell(x, 16.8, 1.3, 1.6, '#1a1028', 1); P.dot(x - 0.6, 16, '#ffffff', 0.7, 0.7); }
    P.ell(40.5, 20, 2.6, 1.8, sd);
    P.box(32, 22, 17, 7, 3, '#f4f2ea'); P.line(32, 24, 26, 20, '#e8e4dc', 0.6); P.line(49, 24, 55, 20, '#e8e4dc', 0.6); for (let k = 0; k < 4; k++) P.line(34, 23.4 + k * 1.4, 47, 23.4 + k * 1.4, 'rgba(160,160,150,.4)', 0.4);
    P.poly([[33, 26], [35, 31], [36.4, 26.6]], '#f4ecd8'); P.poly([[48, 26], [46, 31], [44.6, 26.6]], '#f4ecd8');
  }),
  shisa: S6((P, g) => { // じゃんけん西の大将（南の赤い城のシーサー）
    const bo = '#d8783a', bd = '#a8501e', ma = '#c84a1e';
    P.box(8, 66, 64, 10, 2, '#e8dcc8'); P.rect(8, 66, 64, 1.6, '#fff8e8', 1); for (let x = 12; x < 70; x += 8) P.line(x, 67, x, 75, 'rgba(120,100,70,.35)', 0.6);
    P.ell(56, 54, 10, 10, bo); for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.5; P.ell(66 + Math.cos(a) * 6, 46 + Math.sin(a) * 6, 3, 3, ma); arc6(P, 66 + Math.cos(a) * 6, 46 + Math.sin(a) * 6, 1.6, 0, 5, 'rgba(255,200,140,.6)', 0.5); }
    P.box(26, 40, 34, 26, 10, bo); P.ell(40, 56, 12, 9, '#e89a5a');
    for (const x of [28, 46]) { P.box(x, 56, 10, 12, 4, bo); for (let k = 0; k < 3; k++) P.line(x + 2.4 + k * 2.6, 64, x + 2.4 + k * 2.6, 67.6, bd, 0.6); }
    P.ell(20, 66, 8, 4, bo); P.ell(60, 66, 8, 4, bo);
    P.ell(22, 58, 5, 9, bo); P.ell(19, 66, 5.4, 4, bo); for (let k = 0; k < 3; k++) P.line(16.6 + k * 2.4, 65, 16.6 + k * 2.4, 68.6, bd, 0.6);
    P.ell(40.5, 24, 22, 19, ma);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = 40.5 + Math.cos(a) * 19, y = 24 + Math.sin(a) * 16; P.ell(x, y, 4.6, 4.6, k % 2 ? '#d8582a' : '#b83a14'); arc6(P, x, y, 2.6, a, a + 4.6, 'rgba(255,190,120,.7)', 0.6); arc6(P, x, y, 1.2, a + 1, a + 5, 'rgba(120,30,10,.6)', 0.5); }
    P.ell(40.5, 25, 15, 13, bo);
    P.poly([[26, 30], [55, 30], [52, 40], [29, 40]], '#7a1a10'); P.poly([[27, 30], [54, 30], [53, 32.4], [28, 32.4]], '#f4f0e6', 1); for (let x = 29; x < 53; x += 3.4) P.poly([[x, 32], [x + 1.6, 35], [x + 3.2, 32]], '#ffffff', 1);
    P.poly([[30, 40], [51, 40], [50, 37.6], [31, 37.6]], '#f4f0e6', 1); P.poly([[31, 37.6], [33, 34.6], [35, 37.6]], '#ffffff', 1); P.poly([[46, 37.6], [48, 34.6], [50, 37.6]], '#ffffff', 1);
    P.ell(40.5, 36, 5, 2.2, '#d84a4a', 1);
    P.ell(40.5, 25.6, 5, 3.6, bd); P.ell(38.6, 26, 1.4, 1, '#3a1408', 1); P.ell(42.4, 26, 1.4, 1, '#3a1408', 1); P.dot(39.6, 23.4, 'rgba(255,220,180,.6)', 2, 0.8);
    for (const x of [32, 49]) { P.ell(x, 19, 5, 5, '#fff4d0'); P.ell(x, 19.4, 3.4, 3.8, '#f2b820'); P.ell(x, 19.6, 1.8, 2.6, '#1a1008', 1); P.dot(x - 1.4, 17.4, '#ffffff', 1.4, 1.4); }
    P.poly([[25, 14], [36, 13], [36, 15.4], [26, 16.6]], ma); P.poly([[56, 14], [45, 13], [45, 15.4], [55, 16.6]], ma);
    for (const s of [-1, 1]) { P.ell(40.5 + s * 17, 10, 4, 5, bd); P.ell(40.5 + s * 17, 10.6, 2, 3, '#e89a5a', 1); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; P.ell(58 + Math.cos(a) * 2.2, 5 + Math.sin(a) * 2.2, 1.8, 1.8, '#ff3a5a', 1); } P.ell(58, 5, 1, 1, '#ffe04a', 1); P.line(58, 5, 61, 2, '#ffe04a', 0.5);
    for (const [x, y] of [[30, 46], [50, 46], [34, 60], [62, 52]]) P.dot(x, y, 'rgba(255,240,210,.7)', 1.4, 1);
  }),
};
const GLOW6 = {hero6: [48, 60, '#9af0ff', 0.16], saxo: [50, 64, '#ffd890', 0.18], shachi: [40, 40, '#ffe08a', 0.2]};
Object.assign(GLOW4, GLOW6);

// ---- 第7章の光：もや・光の筋・レンズの光・光の芯のにじみ
function fog6(g, W, y0, y1, t, col, n, seed, sp = 4) { const R = seeded(seed), [r, gg, b] = hexRGB(col); for (let i = 0; i < n; i++) { const w = W * (0.25 + R() * 0.35), x = ((R() * (W + w) + t * sp * (0.5 + R())) % (W + w)) - w / 2, y = y0 + R() * (y1 - y0), a = 0.08 + R() * 0.1; g.save(); g.translate(x, y); g.scale(1, 0.22); glow(g, 0, 0, w * 0.5, `rgba(${r},${gg},${b},${a.toFixed(2)})`); g.restore(); } }
function rays6(g, x, y, n, len, a0, a1, col, t, seed) { const R = seeded(seed), [r, gg, b] = hexRGB(col); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * R(), w = 0.012 + R() * 0.03, f = 0.5 + 0.5 * Math.sin(t * (0.3 + R() * 0.4) + R() * 6), L = len * (0.6 + R() * 0.5), al = (0.05 + R() * 0.07) * f; const gr = g.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); gr.addColorStop(0, `rgba(${r},${gg},${b},${al.toFixed(3)})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L); g.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L); g.closePath(); g.fill(); } }
function flare6(g, W, H, sx, sy, col, a) { const cx = W / 2, cy = H / 2, [r, gg, b] = hexRGB(col); for (const [u, rr, al] of [[0.45, 0.03, 0.18], [0.8, 0.055, 0.12], [1.25, 0.02, 0.2], [1.6, 0.08, 0.08]]) { const x = sx + (cx - sx) * u * 2, y = sy + (cy - sy) * u * 2; g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + 0.3, R0 = W * rr; k ? g.lineTo(x + Math.cos(an) * R0, y + Math.sin(an) * R0) : g.moveTo(x + Math.cos(an) * R0, y + Math.sin(an) * R0); } g.closePath(); g.fillStyle = `rgba(${r},${gg},${b},${(al * a).toFixed(3)})`; g.fill(); } glow(g, sx, sy, W * 0.18, `rgba(${r},${gg},${b},${(0.35 * a).toFixed(2)})`); g.fillStyle = `rgba(${r},${gg},${b},${(0.1 * a).toFixed(2)})`; g.fillRect(0, Math.round(sy), W, 1); }
let blA = null, blB = null;
function bloom6(g, W, H, amt, thr) { // 明るいところだけ取り出し、ちいさくしてぼかし、重ねる
  if (!amt || !g.canvas) return;
  try {
    const w1 = Math.max(8, W >> 2), h1 = Math.max(8, H >> 2), w2 = Math.max(4, w1 >> 1), h2 = Math.max(4, h1 >> 1);
    if (!blA) { blA = document.createElement('canvas'); blB = document.createElement('canvas'); }
    if (blA.width !== w1 || blA.height !== h1) { blA.width = w1; blA.height = h1; } if (blB.width !== w2 || blB.height !== h2) { blB.width = w2; blB.height = h2; }
    const a = blA.getContext('2d'); a.imageSmoothingEnabled = true; a.clearRect(0, 0, w1, h1); a.drawImage(g.canvas, 0, 0, w1, h1);
    const im = a.getImageData(0, 0, w1, h1); if (!im || !im.data) return; const d = im.data, k = 1 / (255 - thr);
    for (let i = 0; i < d.length; i += 4) { const l = Math.max(d[i], d[i + 1], d[i + 2]), v = l > thr ? (l - thr) * k : 0; d[i] *= v; d[i + 1] *= v; d[i + 2] *= v; d[i + 3] = 255; }
    a.putImageData(im, 0, 0);
    const b = blB.getContext('2d'); b.imageSmoothingEnabled = true; b.clearRect(0, 0, w2, h2); b.drawImage(blA, 0, 0, w2, h2);
    g.save(); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = amt * 0.6; g.drawImage(blA, 0, 0, W, H); g.globalAlpha = amt; g.drawImage(blB, -W * 0.01, -H * 0.01, W * 1.02, H * 1.02); g.restore(); g.imageSmoothingEnabled = false;
  } catch (e) {}
}
// キャラを描いたあと：第6章までの仕上げ → レンズの光 → 光の芯のにじみ
function post6(g, key, W, H, t, cam, ents) {
  post4(g, key, W, H, t, cam, ents); const B = BG3[key] || {};
  if (B.flare) { const [fx, fy2, col] = B.flare; g.globalCompositeOperation = 'lighter'; flare6(g, W, H, fx * W - cam * 0.5, fy2 * H, col, 0.8 + Math.sin(t * 0.7) * 0.2); g.globalCompositeOperation = 'source-over'; }
  bloom6(g, W, H, B.bloom == null ? 0.45 : B.bloom, B.thr || 200);
}
// ---- 景色の部品
function ridge6(g, W, base, h, col, R, n = 9, x0 = 0, x1 = W) { const p = [[x0, base]]; for (let k = 0; k <= n; k++) p.push([x0 + (x1 - x0) * k / n, base - h * (0.4 + R() * 0.6) * Math.sin(Math.PI * (0.15 + 0.7 * k / n))]); p.push([x1, base]); g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; g.quadraticCurveTo(p[i][0], p[i][1], mx, my); } g.lineTo(x1, base); g.closePath(); g.fillStyle = col; g.fill(); }
function pine6(g, x, yb, s, col, hl) { g.fillStyle = '#3a2a1e'; g.fillRect(Math.round(x - s * 0.04), Math.round(yb - s * 0.7), Math.max(2, Math.round(s * 0.08)), Math.round(s * 0.7)); for (const [dx, dy, w] of [[-0.3, 0.72, 0.5], [0.25, 0.62, 0.55], [-0.1, 0.9, 0.42], [0.2, 0.98, 0.3]]) { oval(g, x + dx * s, yb - dy * s, w * s * 0.6, s * 0.1, col); if (hl) oval(g, x + dx * s - w * s * 0.1, yb - dy * s - s * 0.04, w * s * 0.4, s * 0.04, hl); } }
function palm6(g, x, yb, s, col, t) { g.strokeStyle = '#6a5034'; g.lineWidth = Math.max(2, s * 0.07); g.beginPath(); g.moveTo(x, yb); g.quadraticCurveTo(x + s * 0.12, yb - s * 0.5, x + s * 0.05, yb - s); g.stroke(); const tx = x + s * 0.05, ty = yb - s, sw = Math.sin((t || 0) * 1.2 + x) * 0.06; g.strokeStyle = col; g.lineWidth = Math.max(1.5, s * 0.05); for (let k = 0; k < 7; k++) { const a = -Math.PI + k / 6 * Math.PI + sw; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 - s * 0.08, tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.25 + s * 0.12); g.stroke(); } }
function bamboo6(g, x, y0, y1, w, col, hl) { x = Math.round(x); g.fillStyle = col; g.fillRect(x, Math.round(y0), w, Math.round(y1 - y0)); if (hl) { g.fillStyle = hl; g.fillRect(x, Math.round(y0), Math.max(1, Math.round(w * 0.25)), Math.round(y1 - y0)); } g.fillStyle = 'rgba(20,40,10,.5)'; for (let y = y1 - w * 6; y > y0; y -= w * 6 + (x % 5)) g.fillRect(x - 1, Math.round(y), w + 2, 1); }
function hall6(g, cx, base, w, h, wall, roof, trim) { g.fillStyle = wall; g.fillRect(Math.round(cx - w * 0.4), Math.round(base - h * 0.55), Math.round(w * 0.8), Math.round(h * 0.55)); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 1; k < 6; k++) g.fillRect(Math.round(cx - w * 0.4 + w * 0.8 * k / 6), Math.round(base - h * 0.55), 1, Math.round(h * 0.55)); shape(g, [[cx - w * 0.55, base - h * 0.52], [cx + w * 0.55, base - h * 0.52], [cx + w * 0.34, base - h * 0.82], [cx - w * 0.34, base - h * 0.82]], roof); shape(g, [[cx - w * 0.6, base - h * 0.5], [cx - w * 0.5, base - h * 0.56], [cx - w * 0.4, base - h * 0.52]], roof); shape(g, [[cx + w * 0.6, base - h * 0.5], [cx + w * 0.5, base - h * 0.56], [cx + w * 0.4, base - h * 0.52]], roof); if (trim) { g.fillStyle = trim; g.fillRect(Math.round(cx - w * 0.55), Math.round(base - h * 0.53), Math.round(w * 1.1), 1); g.fillRect(Math.round(cx - w * 0.3), Math.round(base - h * 0.84), Math.round(w * 0.6), 2); } }
function whirl6(g, x, y, r, t, col) { g.strokeStyle = col; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = t * 1.6 + k * Math.PI / 2 + u * 7, rr = r * (1 - u); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.32; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } oval(g, x, y, r * 0.18, r * 0.06, 'rgba(10,30,50,.6)'); }
function wheel6(g, x, y, r, t, cols) { g.strokeStyle = 'rgba(200,210,230,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2 + t * 0.05; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); g.fillStyle = cols[(k + Math.floor(t * 2)) % cols.length]; g.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 2, 2); } g.fillStyle = '#2a2a3a'; g.fillRect(Math.round(x - 1), Math.round(y), 2, Math.round(r * 1.25)); }
function ltower6(g, x, base, h, col) { const w = h * 0.22; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let k = 0; k <= 10; k++) { const u = k / 10, ww = w * (0.35 + Math.abs(u - 0.55) * 1.1); g.moveTo(x - ww, base - h * u); g.lineTo(x + ww, base - h * u); } for (let k = -4; k <= 4; k++) { g.moveTo(x + k * w * 0.18, base); g.quadraticCurveTo(x + k * w * 0.05, base - h * 0.55, x + k * w * 0.16, base - h); } g.stroke(); g.fillStyle = col; g.fillRect(Math.round(x - w * 0.5), Math.round(base - h * 1.02), Math.round(w), 2); }
function string6(g, W, y0, sag, n, t, cols, r, x0 = 0, x1 = W) { g.strokeStyle = 'rgba(20,14,14,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); g.stroke(); for (let k = 1; k < n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + 4 * sag * u * (1 - u) + 4 + Math.sin(t * 1.5 + k) * 1; lantern5(g, x, y, r, cols[k % cols.length]); } }
const BG6 = {
  castle: { // 金の城：朝。白いかべ、緑の屋根、てっぺんに金。堀に朝もや
    sun: [0.84, 0.12], cast: 0.42, dof: 1, ndof: 2, flare: [0.84, 0.12, '#ffe0a0'], grade: {mul: ['#fff6e8', '#eef4ff'], add: 'rgba(255,220,170,.04)'},
    far(g, W, H, fy) { const R = seeded(201), hy = Math.round(fy * 0.72);
      sky5(g, W, hy, ['#5a8ad8', '#8ab4e8', '#cfe0f0', '#f6e6cc']); glow(g, W * 0.84, fy * 0.12, W * 0.42, 'rgba(255,236,200,.55)'); oval(g, W * 0.84, fy * 0.12, W * 0.03, W * 0.03, '#fffaf0');
      cloud4(g, W * 0.3, fy * 0.14, W * 0.22, '#eef2f8', '#ffffff'); cloud4(g, W * 0.62, fy * 0.26, W * 0.14, '#e4ecf6');
      ridge6(g, W, hy, fy * 0.14, '#8a9ab8', R, 10); for (let k = 0; k < 26; k++) bld5(g, W * k / 26, hy, W * 0.03, fy * (0.03 + R() * 0.06), '#9aa6c0', null, 0, R, 'rgba(255,240,220,.3)');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#6a8a5e', '#4e6e4a', '#3e5e42']); g.fillRect(0, hy, W, fy - hy); for (let k = 0; k < 200; k++) { g.fillStyle = R() < 0.5 ? 'rgba(30,50,30,.35)' : 'rgba(200,230,170,.2)'; g.fillRect(Math.round(R() * W), Math.round(hy + R() * (fy - hy)), 2, 1); }
      const cx = W * 0.5, cb = fy * 0.86, cw = W * 0.34; g.fillStyle = '#6a6a70'; shape(g, [[cx - cw * 0.62, fy - 2], [cx + cw * 0.62, fy - 2], [cx + cw * 0.48, cb], [cx - cw * 0.48, cb]], '#7a7880'); for (let k = 0; k < 140; k++) { g.fillStyle = R() < 0.5 ? 'rgba(40,40,44,.35)' : 'rgba(230,226,220,.25)'; g.fillRect(Math.round(cx - cw * 0.55 + R() * cw * 1.1), Math.round(cb + R() * (fy - 2 - cb)), 3, 2); }
      for (const [w, h0, h1] of [[0.5, 0, 0.16], [0.4, 0.16, 0.3], [0.31, 0.3, 0.42], [0.23, 0.42, 0.52], [0.15, 0.52, 0.6]]) { const y0 = cb - fy * h1, y1 = cb - fy * h0; g.fillStyle = '#f2f0ea'; g.fillRect(Math.round(cx - cw * w * 0.82), Math.round(y0 + fy * 0.02), Math.round(cw * w * 1.64), Math.round(y1 - y0 - fy * 0.02)); g.fillStyle = 'rgba(120,130,150,.25)'; g.fillRect(Math.round(cx + cw * w * 0.4), Math.round(y0 + fy * 0.02), Math.round(cw * w * 0.42), Math.round(y1 - y0 - fy * 0.02)); for (let k = -2; k <= 2; k++) { g.fillStyle = '#2a2a30'; g.fillRect(Math.round(cx + k * cw * w * 0.3 - 1), Math.round(y0 + fy * 0.045), 2, 3); } shape(g, [[cx - cw * w, y0 + fy * 0.03], [cx + cw * w, y0 + fy * 0.03], [cx + cw * w * 0.72, y0 - fy * 0.005], [cx - cw * w * 0.72, y0 - fy * 0.005]], '#4a6a6a'); g.fillStyle = 'rgba(200,240,230,.45)'; g.fillRect(Math.round(cx - cw * w * 0.72), Math.round(y0 - fy * 0.005), Math.round(cw * w * 1.44), 1); }
      const ty = cb - fy * 0.62; for (const s of [-1, 1]) { shape(g, [[cx + s * cw * 0.1, ty], [cx + s * cw * 0.13, ty - fy * 0.05], [cx + s * cw * 0.07, ty - fy * 0.035]], '#f2c440'); glow(g, cx + s * cw * 0.11, ty - fy * 0.03, W * 0.025, 'rgba(255,220,120,.5)'); }
      g.fillStyle = lg(g, 0, fy - 2, 0, fy, ['#3a5a6a', '#4a6a7a']); g.fillRect(0, fy - 4, W, 4);
      for (let k = 0; k < 7; k++) pine6(g, W * (0.02 + k * 0.05 + (k > 3 ? 0.62 : 0)), fy - 2, fy * (0.22 + R() * 0.1), '#2a4a32', 'rgba(150,200,140,.35)');
    },
    mid(g, W, H, fy) { const R = seeded(203); g.fillStyle = lg(g, 0, fy, 0, H, ['#c8bca4', '#d8ccb2', '#e2d6bc']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 1600; k++) { g.fillStyle = R() < 0.5 ? 'rgba(120,100,80,.25)' : 'rgba(255,250,240,.3)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } for (let k = 0; k < 8; k++) { const y = fy + (H - fy) * (k / 8) ** 1.4; g.fillStyle = 'rgba(150,130,100,.18)'; g.fillRect(0, Math.round(y), W, 1); } g.fillStyle = '#e8e4da'; for (const x of [0.06, 0.94]) { g.fillRect(Math.round(W * x - 3), Math.round(fy + 2), 6, Math.round((H - fy) * 0.3)); } },
    near(g, W, H, fy) { pine6(g, W * 0.02, H * 0.36, H * 0.5, '#1a3020', 'rgba(120,170,110,.3)'); g.fillStyle = '#1a3020'; for (let k = 0; k < 5; k++) oval(g, W * (0.06 + k * 0.05), H * 0.06 + (k % 2) * 6, W * 0.06, H * 0.04, '#1e3624'); },
    dy(g, W, H, fy, t) { fog6(g, W, fy - fy * 0.08, fy + 6, t, '#f4f0ea', 9, 207, 5); for (let i = 0; i < 3; i++) { const p = (t * 0.02 + i / 3) % 1, x = W * (1.1 - p * 1.25), y = fy * (0.2 + i * 0.06) + Math.sin(t * 2 + i) * 2, w = Math.sin(t * 7 + i) > 0 ? 1 : 0; g.fillStyle = '#2a2a3a'; g.fillRect(Math.round(x - 2), Math.round(y - w), 2, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.84, fy * 0.12, 14, W * 1.1, Math.PI * 0.55, Math.PI * 0.95, '#ffe8c0', t, 209); for (let i = 0; i < 5; i++) sparkle(g, W * (0.47 + i * 0.015), fy * (0.86 - 0.62) + Math.sin(i) * 4, Math.sin(t * 2 + i * 2) * 1.4 - 0.3, 'rgba(255,240,180,A)'); },
    lights: (W, H, fy) => [{x: W * 0.84, y: fy * 0.12, r: W * 2.5, h: '#ffe8c0', a: 0, s: 0.4}],
  },
  bamboo: { // 竹林：昼。上から木もれ日の筋、みどりのもや
    sun: [0.42, -0.08], cast: 0.22, dof: 2, ndof: 3, grade: {mul: ['#eaffe4', '#f2fff0'], add: 'rgba(160,230,140,.04)'},
    far(g, W, H, fy) { const R = seeded(211); sky5(g, W, fy, ['#c8e8b0', '#a8d898', '#78b870', '#5a9a58']);
      for (let L = 0; L < 3; L++) { const cs = ['#a8cc90', '#78a868', '#4a7a40'][L], hs = ['rgba(230,255,210,.3)', 'rgba(220,255,200,.3)', 'rgba(220,255,200,.35)'][L]; for (let k = 0; k < 26 - L * 6; k++) bamboo6(g, R() * W, -4, fy, 2 + L * 2 + (R() < 0.3 ? 1 : 0), cs, hs); }
      for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${90 + (R() * 60 | 0)},${150 + (R() * 60 | 0)},70,.5)`; const x = R() * W, y = R() * fy * 0.5; for (let j = 0; j < 4; j++) g.fillRect(Math.round(x + j * 2 - 3), Math.round(y + j), 3, 1); } },
    mid(g, W, H, fy) { const R = seeded(213); g.fillStyle = lg(g, 0, fy, 0, H, ['#6a7a4a', '#7a8a58', '#8a9862']); g.fillRect(0, fy - 2, W, H - fy + 2);
      const pw = (y) => W * (0.16 + (y - fy) / (H - fy) * 0.4); for (let y = fy; y < H; y += 1) { const w = pw(y); g.fillStyle = (y % 7 < 1) ? 'rgba(80,70,50,.35)' : '#b8ac8a'; g.fillRect(Math.round(W / 2 - w / 2), y, Math.round(w), 1); }
      for (let k = 0; k < 40; k++) { const y = fy + (H - fy) * R(), w = pw(y), x = W / 2 + (R() - 0.5) * w; oval(g, x, y, 2 + (y - fy) * 0.03, 1 + (y - fy) * 0.012, R() < 0.5 ? '#a89c7a' : '#c8bc9a'); }
      for (let k = 0; k < 900; k++) { g.fillStyle = R() < 0.5 ? 'rgba(40,60,20,.3)' : 'rgba(200,230,150,.25)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } },
    near(g, W, H, fy) { for (const [x, w] of [[0.01, 0.05], [0.08, 0.025], [0.9, 0.04], [0.96, 0.05]]) bamboo6(g, W * x, -2, H, Math.round(W * w), '#2a5a24', 'rgba(200,255,160,.35)'); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.5, fy + 4, t, '#e8ffe0', 8, 215, 3); for (let i = 0; i < 9; i++) { const R = seeded(216 + i), x = R() * W, p = (t * 0.06 + R()) % 1, y = p * H, s = Math.sin(t * 3 + i) > 0; g.fillStyle = '#9ac860'; g.fillRect(Math.round(x + Math.sin(t + i) * 8), Math.round(y), s ? 3 : 1, s ? 1 : 2); } },
    fx(g, W, H, fy, t) { for (const [x, a] of [[0.3, 0.42], [0.5, 0.5], [0.66, 0.56], [0.82, 0.6]]) rays6(g, W * x, -H * 0.05, 3, H * 1.3, Math.PI * a - 0.04, Math.PI * a + 0.04, '#f8ffd8', t, 217 + x * 10); motes(g, W, H, t, 26, 218, 'rgba(255,255,220,.7)', W * 0.2, W * 0.85, fy * 0.2, H); },
    lights: (W, H, fy) => [{x: W * 0.42, y: -H * 0.08, r: W * 2, h: '#f8ffd8', a: 0, s: 0.35}],
  },
  nara: { // 鹿の都：夕方。大きなお堂、石どうろう、赤いもみじ
    sun: [0.14, 0.32], cast: 0.5, dof: 1, ndof: 2, flare: [0.14, 0.32, '#ffb070'], grade: {mul: ['#fff0dc', '#ffe8d8'], add: 'rgba(255,150,80,.05)'},
    far(g, W, H, fy) { const R = seeded(221), hy = Math.round(fy * 0.8);
      sky5(g, W, hy, ['#4a5a9a', '#9a7aa0', '#f0a07a', '#ffd098']); glow(g, W * 0.14, fy * 0.32, W * 0.5, 'rgba(255,190,120,.55)'); oval(g, W * 0.14, fy * 0.32, W * 0.034, W * 0.034, '#fff0d0');
      cloud4(g, W * 0.5, fy * 0.18, W * 0.28, '#e8a8a0', '#ffd8b0'); ridge6(g, W, hy, fy * 0.2, '#6a5a7a', R, 8); ridge6(g, W, hy, fy * 0.1, '#5a4a6a', R, 12);
      hall6(g, W * 0.58, hy + fy * 0.06, W * 0.56, fy * 0.6, '#5a3020', '#2a2830', 'rgba(255,200,120,.5)'); g.fillStyle = '#e8b830'; for (const s of [-1, 1]) g.fillRect(Math.round(W * 0.58 + s * W * 0.168 - 1), Math.round(hy + fy * 0.06 - fy * 0.6 * 0.86), 3, 4); g.fillStyle = 'rgba(255,220,160,.6)'; g.fillRect(Math.round(W * 0.58 - W * 0.06), Math.round(hy + fy * 0.06 - fy * 0.6 * 0.42), Math.round(W * 0.12), Math.round(fy * 0.12));
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#7a8a4a', '#8a9a52']); g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 7; k++) { const x = W * (0.08 + R() * 0.84), y = hy + (fy - hy) * (0.3 + R() * 0.6), s = 3 + (y - hy) * 0.12; g.fillStyle = '#5a3a20'; g.fillRect(Math.round(x), Math.round(y - s), Math.round(s * 1.4), Math.round(s * 0.6)); g.fillRect(Math.round(x + s * 1.3), Math.round(y - s * 1.6), Math.round(s * 0.4), Math.round(s * 0.8)); g.fillRect(Math.round(x + s * 0.1), Math.round(y - s * 0.4), 1, Math.round(s * 0.5)); g.fillRect(Math.round(x + s * 1.2), Math.round(y - s * 0.4), 1, Math.round(s * 0.5)); }
      for (let k = 0; k < 6; k++) { const x = W * (k < 3 ? 0.02 + k * 0.08 : 0.74 + (k - 3) * 0.09), s = fy * (0.3 + R() * 0.12); g.fillStyle = '#3a2418'; g.fillRect(Math.round(x), Math.round(fy - s * 0.6), 3, Math.round(s * 0.6)); for (let j = 0; j < 22; j++) oval(g, x + (R() - 0.5) * s * 0.8, fy - s * (0.6 + R() * 0.4), s * 0.12, s * 0.08, ['#d83a24', '#e8642a', '#f09a3a', '#b82a1e'][j % 4]); }
    },
    mid(g, W, H, fy) { const R = seeded(223); g.fillStyle = lg(g, 0, fy, 0, H, ['#7a8a4a', '#8a9a58', '#96a462']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 1400; k++) { g.fillStyle = R() < 0.5 ? 'rgba(40,60,20,.3)' : 'rgba(255,230,160,.22)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 2); }
      for (let k = 0; k < 30; k++) { g.fillStyle = ['#d83a24', '#e8642a', '#f0a03a'][k % 3]; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 2, 1); }
      for (const x of [0.1, 0.9]) toro5(g, W * x, fy + (H - fy) * 0.32, (H - fy) * 0.5, 1); },
    near(g, W, H, fy) { const R = seeded(225); for (let k = 0; k < 30; k++) oval(g, W * (0.86 + R() * 0.16), H * (0.02 + R() * 0.2), W * 0.025, W * 0.018, ['#c8301e', '#e85a24', '#a8241a'][k % 3]); g.strokeStyle = '#2a1810'; g.lineWidth = 3; g.beginPath(); g.moveTo(W, H * 0.02); g.quadraticCurveTo(W * 0.92, H * 0.1, W * 0.84, H * 0.14); g.stroke(); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.85, fy + 4, t, '#ffd8b0', 6, 227, 3); petals5(g, W, 0, H, t, 16, 228, ['#d83a24', '#e86a2a', '#f0a03a']); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.14, fy * 0.32, 14, W * 1.2, -0.3, 0.45, '#ffc890', t, 229); },
    lights: (W, H, fy) => [{x: W * 0.14, y: fy * 0.32, r: W * 2.5, h: '#ffc890', a: 0, s: 0.4}],
  },
  dotonbori: { // 食いだおれの街：夜。川にうつるネオン、たくさんの看板
    key: [0.62, 0.3, '#ffc0e0'], 
    amb: 'rgba(30,14,40,.55)', wet: 0.32, bloom: 0.8, thr: 170, grade: {mul: ['#f4eaff', '#ffe8f4'], add: 'rgba(255,60,140,.03)'},
    far(g, W, H, fy) { const R = seeded(231), hy = Math.round(fy * 0.76);
      sky5(g, W, hy, ['#0a0820', '#1e1240', '#3a1a50', '#6a2a5a']);
      for (let k = 0; k < 18; k++) bld5(g, W * (-0.02 + k * 0.06), hy + 4, W * (0.05 + R() * 0.03), fy * (0.4 + R() * 0.3), k % 2 ? '#1a1428' : '#221a30', ['rgba(255,220,160,.7)', 'rgba(160,200,255,.6)'], 0.3, R);
      const cols = ['#ff3a6a', '#3ad8ff', '#ffd23f', '#7aff6a', '#ff8a2a', '#c86aff'];
      for (let k = 0; k < 16; k++) { const x = W * (0.02 + k * 0.062), w = W * (0.025 + R() * 0.02), h = fy * (0.12 + R() * 0.2), y = hy - h - fy * (0.04 + R() * 0.25); neon5(g, x, y, Math.round(w), Math.round(h), cols[k % 6], 233 + k); glow(g, x + w / 2, y + h / 2, w * 1.6, cols[k % 6].replace('#', '') && `rgba(${hexRGB(cols[k % 6]).join(',')},.18)`); }
      const cx = W * 0.62, cy = hy - fy * 0.36; for (let k = 0; k < 6; k++) { const a = Math.PI * (0.15 + k * 0.14); g.fillStyle = '#d8402a'; g.fillRect(Math.round(cx + Math.cos(a) * W * 0.06), Math.round(cy + Math.sin(a) * fy * 0.06), Math.round(W * 0.012), Math.round(fy * 0.08)); } oval(g, cx, cy, W * 0.05, fy * 0.06, '#e8502a'); oval(g, cx - W * 0.015, cy - fy * 0.01, W * 0.008, W * 0.008, '#fff'); oval(g, cx + W * 0.015, cy - fy * 0.01, W * 0.008, W * 0.008, '#fff');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#140a24', '#0a0614']); g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 16; k++) { const x = W * (0.02 + k * 0.062) + W * 0.015; wetRef5(g, x, hy + 2, fy - 2, W * 0.02, cols[k % 6], 0, k); }
      g.fillStyle = '#3a2a30'; g.fillRect(0, Math.round(fy - 6), W, 6); g.fillStyle = '#8a6a5a'; for (let x = 0; x < W; x += 8) g.fillRect(x, Math.round(fy - 10), 2, 6); g.fillRect(0, Math.round(fy - 11), W, 2);
    },
    mid(g, W, H, fy) { const R = seeded(235); pave5(g, W, fy - 2, H, '#2a2430', 'rgba(0,0,0,.4)', R, 300); g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(255,80,160,.14)', 'rgba(80,200,255,.08)', 'rgba(0,0,0,0)']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (const [x, c] of [[0.2, '#ff3a6a'], [0.5, '#3ad8ff'], [0.8, '#ffd23f']]) wetRef5(g, W * x, fy, H, W * 0.04, c, 0, x * 9); },
    near(g, W, H, fy) { neon5(g, W * 0.0, H * 0.04, Math.round(W * 0.05), Math.round(H * 0.5), '#ff3a6a', 239); neon5(g, W * 0.95, H * 0.1, Math.round(W * 0.05), Math.round(H * 0.42), '#3ad8ff', 240); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.76); ripples4(g, W, hy + 2, fy - 8, t, 60, 241, 'rgba(255,200,240,A)'); for (let k = 0; k < 16; k++) if (Math.sin(t * (2 + k % 3) + k) > 0.92) { const R = seeded(231 + k); glow(g, W * (0.035 + k * 0.062), fy * 0.3 + (k % 4) * 8, W * 0.03, 'rgba(255,255,255,.18)'); } fog6(g, W, fy - 10, fy + 4, t, '#c8a0ff', 4, 242, 2); },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.5, W * 0.6, 'rgba(255,90,180,.06)'); },
    lights: (W, H, fy, t) => [{x: W * 0.2, y: fy * 0.4, r: W * 0.5, h: '#ff6a9a', a: 0.08, s: 0.6}, {x: W * 0.62, y: fy * 0.4, r: W * 0.5, h: '#ff9a4a', a: 0.08, s: 0.6}, {x: W * 0.85, y: fy * 0.5, r: W * 0.5, h: '#6ad8ff', a: 0.08, s: 0.55}, {x: W * 0.5, y: H * 0.9, r: W * 0.7, h: '#ffd0f0', a: 0.03, s: 0.4}],
  },
  kobe: { // 港の夜景：山の灯り、赤いあみの塔、観覧車
    key: [0.06, 0.62, '#ffe0a8'], 
    amb: 'rgba(14,18,44,.55)', wet: 0.22, bloom: 0.7, thr: 175, grade: {mul: ['#eef2ff', '#f4eeff'], add: 'rgba(90,120,255,.03)'},
    far(g, W, H, fy) { const R = seeded(251), hy = Math.round(fy * 0.66);
      sky5(g, W, hy, ['#040818', '#0e1638', '#1e2a5a', '#3a3a6a']); for (let k = 0; k < 50; k++) { g.fillStyle = `rgba(255,255,255,${(0.3 + R() * 0.5).toFixed(2)})`; g.fillRect(Math.round(R() * W), Math.round(R() * hy * 0.5), 1, 1); }
      ridge6(g, W, hy, fy * 0.42, '#141a34', R, 10); for (let k = 0; k < 900; k++) { const x = R() * W, u = R(); const y = hy - u * fy * 0.3 * Math.sin(Math.PI * (0.15 + 0.7 * x / W)); g.fillStyle = ['rgba(255,220,160,.8)', 'rgba(255,255,255,.7)', 'rgba(160,200,255,.6)'][k % 3]; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      for (let k = 0; k < 16; k++) bld5(g, W * (k * 0.065), hy + 2, W * (0.03 + R() * 0.03), fy * (0.06 + R() * 0.18), '#10142a', ['rgba(255,230,170,.8)', 'rgba(200,230,255,.7)'], 0.35, R);
      ltower6(g, W * 0.36, hy + 2, fy * 0.48, '#e8402a'); glow(g, W * 0.36, hy - fy * 0.24, W * 0.08, 'rgba(255,80,60,.25)');
      g.fillStyle = '#e8eef8'; shape(g, [[W * 0.5, hy + 2], [W * 0.62, hy + 2], [W * 0.6, hy - fy * 0.1], [W * 0.52, hy - fy * 0.1]], 'rgba(220,230,250,.85)'); for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(160,200,255,.7)'; g.fillRect(Math.round(W * 0.53 + k * W * 0.014), Math.round(hy - fy * 0.08), 2, Math.round(fy * 0.08)); }
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#0a1030', '#060a1e']); g.fillRect(0, hy + 2, W, fy - hy);
      for (let k = 0; k < 40; k++) { const x = R() * W; wetRef5(g, x, hy + 3, fy - 4, 2, ['#ffd890', '#ffffff', '#a0c8ff'][k % 3], 0, k); } wetRef5(g, W * 0.36, hy + 3, fy - 4, W * 0.02, '#ff5a3a', 0, 3);
      g.fillStyle = '#5a4030'; g.fillRect(0, Math.round(fy - 5), W, 5); g.fillStyle = 'rgba(255,220,180,.35)'; g.fillRect(0, Math.round(fy - 5), W, 1);
    },
    mid(g, W, H, fy) { const R = seeded(253); g.fillStyle = '#4a3428'; g.fillRect(0, fy - 2, W, H - fy + 2); for (let y = fy; y < H; y += 3 + Math.round((y - fy) * 0.08)) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y, W, 1); g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(0, y + 1, W, 1); } for (let k = 0; k < 500; k++) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 3, 1); }
      for (const x of [0.06, 0.94]) { g.fillStyle = '#1a1a22'; g.fillRect(Math.round(W * x - 1), Math.round(fy - (H - fy) * 0.6), 3, Math.round((H - fy) * 0.9)); oval(g, W * x, fy - (H - fy) * 0.62, 4, 3, '#fff2c8'); } },
    near(g, W, H, fy) { g.fillStyle = '#16121a'; g.fillRect(0, Math.round(H - 10), W, 10); for (let x = 0; x < W; x += Math.round(W * 0.08)) g.fillRect(x, Math.round(H - 26), 3, 18); g.fillRect(0, Math.round(H - 28), W, 3); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.66); wheel6(g, W * 0.8, hy - fy * 0.16, fy * 0.17, t, ['#ff6a8a', '#ffd23f', '#6ad8ff', '#8aff8a']); ripples4(g, W, hy + 3, fy - 6, t, 60, 255, 'rgba(255,240,220,A)'); const p = (t * 0.02) % 1; g.fillStyle = '#e8e8f0'; g.fillRect(Math.round(W * (1.1 - p * 1.3)), Math.round(hy + 6), Math.round(W * 0.08), 3); g.fillStyle = 'rgba(255,230,170,.9)'; for (let k = 0; k < 6; k++) g.fillRect(Math.round(W * (1.1 - p * 1.3) + 3 + k * W * 0.012), Math.round(hy + 6), 1, 1); },
    fx(g, W, H, fy, t) { glow(g, W * 0.36, fy * 0.3, W * 0.2, 'rgba(255,90,70,.06)'); for (const x of [0.06, 0.94]) glow(g, W * x, fy - (H - fy) * 0.62, W * 0.08, 'rgba(255,230,170,.25)'); },
    lights: (W, H, fy) => [{x: W * 0.06, y: fy - (H - fy) * 0.62, r: W * 0.55, h: '#ffe0a8', a: 0.1, s: 0.75}, {x: W * 0.94, y: fy - (H - fy) * 0.62, r: W * 0.55, h: '#ffe0a8', a: 0.1, s: 0.75}, {x: W * 0.5, y: fy * 0.5, r: W, h: '#8aa8ff', a: 0.03, s: 0.3}],
  },
  miyajima: { // 海の鳥居：夕日。満ちた海に立つ朱の鳥居、金の道
    sun: [0.5, 0.36], cast: 0.45, wet: 0.42, dof: 1, flare: [0.5, 0.36, '#ffb060'], bloom: 0.55, grade: {mul: ['#fff0dc', '#ffe0cc'], add: 'rgba(255,120,60,.05)'},
    far(g, W, H, fy) { const R = seeded(261), hy = Math.round(fy * 0.62);
      sky5(g, W, hy, ['#2a2a6a', '#8a4a7a', '#f07a4a', '#ffc070']); glow(g, W * 0.5, fy * 0.36, W * 0.55, 'rgba(255,170,90,.6)'); oval(g, W * 0.5, fy * 0.36, W * 0.045, W * 0.045, '#fff2c8');
      for (const [x, y, w] of [[0.2, 0.14, 0.26], [0.78, 0.2, 0.22], [0.5, 0.06, 0.18]]) cloud4(g, W * x, fy * y, W * w, '#c86a6a', '#ffb080');
      ridge6(g, W, hy, fy * 0.28, '#3a2a4a', R, 9, -W * 0.1, W * 0.45); ridge6(g, W, hy, fy * 0.2, '#4a3050', R, 7, W * 0.55, W * 1.1);
      sea4(g, W, hy, fy, ['#c86a4a', '#a85a50', '#7a4a5a'], seeded(262), 120, 'rgba(255,220,150,.7)');
      g.fillStyle = lg(g, W * 0.5, 0, W * 0.5, 0, ['rgba(255,220,150,0)']); for (let y = hy; y < fy; y += 2) { const u = (y - hy) / (fy - hy), w = W * (0.02 + u * 0.12); g.fillStyle = `rgba(255,220,150,${(0.5 - u * 0.25).toFixed(2)})`; for (let k = 0; k < 3; k++) { const x = W * 0.5 + (R() - 0.5) * w * 2; g.fillRect(Math.round(x), y, Math.round(2 + R() * w * 0.3), 1); } }
      const tx = W * 0.5, tb = fy - fy * 0.06, th = fy * 0.46, tw = W * 0.3, col = '#e8482a';
      g.fillStyle = col; for (const dx of [-0.36, 0.36]) { g.fillRect(Math.round(tx + tw * dx - 3), Math.round(tb - th), 6, Math.round(th)); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(tx + tw * dx + 1), Math.round(tb - th), 2, Math.round(th)); g.fillStyle = col; }
      for (const dx of [-0.5, -0.22, 0.22, 0.5]) g.fillRect(Math.round(tx + tw * dx - 1), Math.round(tb - th * 0.5), 3, Math.round(th * 0.5));
      g.fillRect(Math.round(tx - tw * 0.44), Math.round(tb - th * 0.78), Math.round(tw * 0.88), 4); g.fillRect(Math.round(tx - 2), Math.round(tb - th * 0.92), 4, Math.round(th * 0.14));
      shape(g, [[tx - tw * 0.58, tb - th * 1.02], [tx + tw * 0.58, tb - th * 1.02], [tx + tw * 0.48, tb - th * 0.9], [tx - tw * 0.48, tb - th * 0.9]], col); g.fillStyle = '#1a1414'; shape(g, [[tx - tw * 0.62, tb - th * 1.08], [tx + tw * 0.62, tb - th * 1.08], [tx + tw * 0.58, tb - th * 1.01], [tx - tw * 0.58, tb - th * 1.01]], '#1a1414');
      g.fillStyle = 'rgba(255,220,180,.4)'; g.fillRect(Math.round(tx - tw * 0.36 - 3), Math.round(tb - th), 1, Math.round(th));
      for (let j = 0; j < 30; j++) { const sy = Math.floor(tb - j / 0.7); g.globalAlpha = 0.4 * (1 - j / 30); g.fillStyle = col; for (const dx of [-0.36, 0.36]) g.fillRect(Math.round(tx + tw * dx - 3 + Math.sin(j * 0.7) * 1.5), Math.round(tb + j), 6, 1); } g.globalAlpha = 1;
    },
    mid(g, W, H, fy) { const R = seeded(263); g.fillStyle = lg(g, 0, fy, 0, H, ['#8a6050', '#a07058', '#b08060']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 18; k++) { const y = fy + (H - fy) * R(), x = R() * W, w = W * (0.05 + R() * 0.15); g.fillStyle = 'rgba(255,200,150,.18)'; g.fillRect(Math.round(x), Math.round(y), Math.round(w), 1); } for (let k = 0; k < 1100; k++) { g.fillStyle = R() < 0.5 ? 'rgba(60,40,30,.25)' : 'rgba(255,230,190,.2)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } for (let k = 0; k < 12; k++) oval(g, R() * W, fy + (H - fy) * R(), 2, 1, '#e8e0d0'); },
    near(g, W, H, fy) { for (let k = 0; k < 4; k++) { const x = k < 2 ? W * (0.01 + k * 0.04) : W * (0.94 + (k - 2) * 0.03); g.fillStyle = '#3a2a24'; g.fillRect(Math.round(x), Math.round(H * 0.5), Math.round(W * 0.012), Math.round(H * 0.5)); } oval(g, W * 0.03, H * 0.5, W * 0.03, 3, '#2a1e1a'); },
    dy(g, W, H, fy, t) { ripples4(g, W, Math.round(fy * 0.62), fy, t, 90, 265, 'rgba(255,220,160,A)'); gulls5(g, W, fy, t, 3, 2); fog6(g, W, fy * 0.6, fy * 0.7, t, '#ffd0a0', 4, 266, 2); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, fy * 0.36, 18, W * 0.9, -Math.PI, Math.PI, '#ffd090', t, 267); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.36, r: W * 2.5, h: '#ffc070', a: 0, s: 0.4}],
  },
  naruto: { // うずしおの夜祭り：大きな橋の灯り、海にうず、ちょうちんの列
    key: [0.5, 0.1, '#ffc080'], 
    amb: 'rgba(18,20,48,.56)', bloom: 0.65, thr: 180, grade: {mul: ['#eef0ff', '#fff0e8'], add: 'rgba(255,140,80,.03)'},
    far(g, W, H, fy) { const R = seeded(271), hy = Math.round(fy * 0.56);
      sky5(g, W, hy, ['#060a22', '#141c44', '#2a2a5a', '#4a3a6a']); oval(g, W * 0.18, fy * 0.14, W * 0.03, W * 0.03, '#fff6dc'); glow(g, W * 0.18, fy * 0.14, W * 0.15, 'rgba(255,250,220,.22)');
      ridge6(g, W, hy, fy * 0.12, '#141a36', R, 8);
      const by = hy - fy * 0.16; g.fillStyle = '#c8ccd8'; for (const x of [0.28, 0.76]) { g.fillRect(Math.round(W * x - 2), Math.round(by - fy * 0.22), 4, Math.round(fy * 0.22 + (hy - by))); g.fillRect(Math.round(W * x - 6), Math.round(by - fy * 0.22), 12, 2); }
      g.strokeStyle = 'rgba(200,210,230,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, by - fy * 0.02); g.quadraticCurveTo(W * 0.14, by - fy * 0.1, W * 0.28, by - fy * 0.22); g.quadraticCurveTo(W * 0.52, by, W * 0.76, by - fy * 0.22); g.quadraticCurveTo(W * 0.9, by - fy * 0.1, W + 2, by - fy * 0.02); g.stroke();
      g.fillStyle = '#9aa0b0'; g.fillRect(0, Math.round(by), W, 3); for (let x = 2; x < W; x += 6) { g.fillStyle = 'rgba(255,230,160,.9)'; g.fillRect(x, Math.round(by - 1), 1, 1); }
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#0e1a3a', '#122244', '#18284a']); g.fillRect(0, hy, W, fy - hy);
      for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(160,190,240,.35)'; g.fillRect(Math.round(R() * W), Math.round(hy + R() * (fy - hy)), Math.round(2 + R() * 8), 1); }
      g.fillStyle = '#2a2430'; g.fillRect(0, Math.round(fy - 6), W, 6);
    },
    mid(g, W, H, fy) { const R = seeded(273); g.fillStyle = lg(g, 0, fy, 0, H, ['#3a3438', '#4a4246', '#544a4a']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 900; k++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.25)' : 'rgba(255,220,180,.12)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } for (let k = 0; k < 8; k++) { const y = fy + (H - fy) * (k / 8) ** 1.3; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, Math.round(y), W, 1); }
      for (const x of [0.08, 0.92]) { g.fillStyle = '#5a3a2a'; g.fillRect(Math.round(W * x - 8), Math.round(fy + (H - fy) * 0.1), 16, 12); g.fillStyle = '#c8302a'; g.fillRect(Math.round(W * x - 9), Math.round(fy + (H - fy) * 0.1 - 6), 18, 6); g.fillStyle = '#f4f0e6'; for (let k = 0; k < 3; k++) g.fillRect(Math.round(W * x - 8 + k * 6), Math.round(fy + (H - fy) * 0.1 - 6), 3, 6); } },
    near(g, W, H, fy) { lantern5(g, W * 0.03, H * 0.18, W * 0.032, '#e8402a'); lantern5(g, W * 0.97, H * 0.14, W * 0.034, '#e8402a'); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.56); whirl6(g, W * 0.4, hy + (fy - hy) * 0.5, W * 0.12, t, 'rgba(200,230,255,.55)'); whirl6(g, W * 0.68, hy + (fy - hy) * 0.35, W * 0.06, t * 1.3, 'rgba(200,230,255,.4)'); ripples4(g, W, hy, fy - 6, t, 50, 275, 'rgba(220,240,255,A)');
      for (let r = 0; r < 2; r++) string6(g, W, fy * (0.06 + r * 0.14), 10 + r * 4, 10, t, ['#e8402a', '#f2c440', '#e8402a'], 3 + r);
      for (let i = 0; i < 7; i++) { const x = W * (0.12 + i * 0.13) + Math.sin(t * 2 + i) * 3, y = fy - 4, up = Math.sin(t * 6 + i) > 0; g.fillStyle = '#1a1424'; g.fillRect(Math.round(x - 2), Math.round(y - 10), 4, 10); shape(g, [[x - 6, y - 10], [x, y - 14], [x + 6, y - 10]], '#3a3040'); g.fillRect(Math.round(x - 5), Math.round(y - (up ? 16 : 12)), 1, 4); g.fillRect(Math.round(x + 4), Math.round(y - (up ? 12 : 16)), 1, 4); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.1, W * 0.6, 'rgba(255,150,80,.05)'); },
    lights: (W, H, fy, t) => { const L = [{x: W * 0.18, y: fy * 0.14, r: W * 1.4, h: '#e8f0ff', a: 0.02, s: 0.3}]; for (let k = 1; k < 10; k += 2) L.push({x: W * k / 10, y: fy * 0.12, r: W * 0.32, h: '#ffb070', a: 0.06, s: 0.5}); L.push({x: W * 0.03, y: H * 0.18, r: W * 0.4, h: '#ff8a5a', a: 0.08, s: 0.6}, {x: W * 0.97, y: H * 0.14, r: W * 0.4, h: '#ff8a5a', a: 0.08, s: 0.6}); return L; },
  },
  yatai: { // 川ぞいの屋台：夜。赤いちょうちん、湯気、川のネオン
    key: [0.19, 0.5, '#ffb070'], 
    amb: 'rgba(22,16,36,.58)', wet: 0.28, bloom: 0.7, thr: 175, grade: {mul: ['#fff0e8', '#f4eeff'], add: 'rgba(255,140,60,.03)'},
    far(g, W, H, fy) { const R = seeded(281), hy = Math.round(fy * 0.5);
      sky5(g, W, hy, ['#06061a', '#141236', '#2a1e4a', '#4a2a5a']);
      for (let k = 0; k < 16; k++) bld5(g, W * (k * 0.066), hy + 2, W * (0.04 + R() * 0.03), fy * (0.18 + R() * 0.28), '#16122a', ['rgba(255,220,160,.7)', 'rgba(255,120,180,.6)', 'rgba(140,200,255,.6)'], 0.3, R);
      for (let k = 0; k < 8; k++) { const x = W * (0.05 + k * 0.12), h = fy * (0.06 + R() * 0.06); neon5(g, x, hy - fy * 0.1 - h, Math.round(W * 0.02), Math.round(h), ['#ff5a8a', '#5ad8ff', '#ffd23f'][k % 3], 283 + k); }
      g.fillStyle = lg(g, 0, hy, 0, fy * 0.82, ['#0e0a22', '#0a0818']); g.fillRect(0, hy + 2, W, Math.round(fy * 0.82 - hy));
      for (let k = 0; k < 8; k++) wetRef5(g, W * (0.06 + k * 0.12), hy + 3, fy * 0.8, W * 0.02, ['#ff5a8a', '#5ad8ff', '#ffd23f'][k % 3], 0, k);
      g.fillStyle = '#3a3036'; g.fillRect(0, Math.round(fy * 0.8), W, Math.round(fy * 0.2));
      for (const [x, w] of [[0.06, 0.26], [0.68, 0.28]]) { const x0 = W * x, ww = W * w, top = fy * 0.42; g.fillStyle = '#4a3428'; g.fillRect(Math.round(x0), Math.round(fy - fy * 0.2), Math.round(ww), Math.round(fy * 0.2)); g.fillStyle = '#e8e0d0'; g.fillRect(Math.round(x0), Math.round(top), Math.round(ww), Math.round(fy * 0.05)); g.fillStyle = '#c8302a'; for (let k = 0; k < 6; k++) g.fillRect(Math.round(x0 + k * ww / 6 + 1), Math.round(top + fy * 0.05), Math.round(ww / 6 - 2), Math.round(fy * 0.1)); g.fillStyle = 'rgba(255,200,140,.9)'; g.fillRect(Math.round(x0 + 2), Math.round(fy - fy * 0.22), Math.round(ww - 4), Math.round(fy * 0.04)); g.fillStyle = '#2a1e18'; g.fillRect(Math.round(x0 - 2), Math.round(top - 2), 3, Math.round(fy - top + 2)); g.fillRect(Math.round(x0 + ww - 1), Math.round(top - 2), 3, Math.round(fy - top + 2)); for (let k = 0; k < 3; k++) { const sx = x0 + ww * (0.2 + k * 0.3); g.fillStyle = '#1a1420'; g.fillRect(Math.round(sx - 3), Math.round(fy - fy * 0.14), 6, Math.round(fy * 0.08)); oval(g, sx, fy - fy * 0.16, 4, 4, '#2a2030'); } lantern5(g, x0 + ww * 0.1, top + fy * 0.2, 4, '#e8402a'); lantern5(g, x0 + ww * 0.9, top + fy * 0.2, 4, '#e8402a'); }
    },
    mid(g, W, H, fy) { const R = seeded(285); pave5(g, W, fy - 2, H, '#2e2830', 'rgba(0,0,0,.4)', R, 300); g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(255,140,80,.14)', 'rgba(0,0,0,0)']); g.fillRect(0, fy - 2, W, H - fy + 2); for (const x of [0.19, 0.82]) wetRef5(g, W * x, fy, H, W * 0.1, '#ffb070', 0, x * 7); },
    near(g, W, H, fy) { g.fillStyle = '#c8302a'; for (let k = 0; k < 4; k++) g.fillRect(Math.round(W * (0.0 + k * 0.03)), 0, Math.round(W * 0.026), Math.round(H * 0.16)); g.fillStyle = '#f4f0e6'; g.fillRect(Math.round(W * 0.01), Math.round(H * 0.05), Math.round(W * 0.006), Math.round(H * 0.06)); lantern5(g, W * 0.96, H * 0.16, W * 0.03, '#e8402a'); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.5); ripples4(g, W, hy + 3, fy * 0.8, t, 50, 287, 'rgba(255,210,240,A)'); steam5(g, W * 0.19, fy - fy * 0.22, t, 6, 288, W * 0.08, fy * 0.3, 0.3); steam5(g, W * 0.82, fy - fy * 0.22, t, 6, 289, W * 0.08, fy * 0.3, 0.3); fog6(g, W, fy - 6, fy + 6, t, '#ffd8c0', 4, 290, 2); },
    fx(g, W, H, fy, t) { for (const x of [0.19, 0.82]) glow(g, W * x, fy - fy * 0.2, W * 0.16, 'rgba(255,170,90,.12)'); },
    lights: (W, H, fy) => [{x: W * 0.19, y: fy - fy * 0.2, r: W * 0.5, h: '#ffb070', a: 0.1, s: 0.8}, {x: W * 0.82, y: fy - fy * 0.2, r: W * 0.5, h: '#ffb070', a: 0.1, s: 0.8}, {x: W * 0.96, y: H * 0.16, r: W * 0.3, h: '#ff7a4a', a: 0.06, s: 0.5}, {x: W * 0.5, y: fy * 0.3, r: W * 0.8, h: '#c8a0ff', a: 0.02, s: 0.25}],
  },
  sakurajima: { // 火の山の島：けむりをはく山、灰の空、ヤシの木
    sun: [0.24, 0.18], cast: 0.35, dof: 1, ndof: 2, grade: {mul: ['#fff0e0', '#f0e8e0'], add: 'rgba(255,170,100,.04)'},
    far(g, W, H, fy) { const R = seeded(301), hy = Math.round(fy * 0.66);
      sky5(g, W, hy, ['#7a8aa8', '#b0a8a8', '#e0c4a8', '#f0d8b8']); glow(g, W * 0.24, fy * 0.18, W * 0.35, 'rgba(255,220,170,.5)'); oval(g, W * 0.24, fy * 0.18, W * 0.028, W * 0.028, '#fff2d8');
      const vx = W * 0.6, vb = hy, vw = W * 0.5, vh = fy * 0.4; shape(g, [[vx - vw * 0.6, vb], [vx - vw * 0.14, vb - vh], [vx - vw * 0.04, vb - vh * 0.94], [vx + vw * 0.05, vb - vh * 1.02], [vx + vw * 0.16, vb - vh * 0.9], [vx + vw * 0.6, vb]], '#5a4a52');
      for (let k = 0; k < 14; k++) { const u = R(); g.strokeStyle = 'rgba(40,30,40,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(vx + (u - 0.5) * vw * 0.2, vb - vh * 0.95); g.lineTo(vx + (u - 0.5) * vw * 1.1, vb); g.stroke(); }
      shape(g, [[vx - vw * 0.6, vb], [vx - vw * 0.14, vb - vh], [vx - vw * 0.08, vb - vh * 0.7], [vx - vw * 0.3, vb]], 'rgba(255,220,180,.18)');
      for (let k = 0; k < 9; k++) { const x = vx + (R() - 0.5) * vw * 0.9, y = vb - R() * vh * 0.2; g.fillStyle = '#4a6a3a'; oval(g, x, y, W * 0.03, 3, '#4a6a3a'); }
      sea4(g, W, hy, fy - 4, ['#7a9ab0', '#6a8aa8', '#5a7a9a'], seeded(302), 100, 'rgba(255,240,210,.6)');
      g.fillStyle = '#8a8478'; g.fillRect(0, Math.round(fy - 6), W, 6);
    },
    mid(g, W, H, fy) { const R = seeded(303); g.fillStyle = lg(g, 0, fy, 0, H, ['#9a9088', '#a89e94', '#b0a69a']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 2200; k++) { g.fillStyle = R() < 0.6 ? 'rgba(70,64,60,.3)' : 'rgba(240,236,228,.25)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } for (const x of [0.12, 0.9]) palm6(g, W * x, fy + (H - fy) * 0.2, fy * 0.5, '#3a5a2a', 0); },
    near(g, W, H, fy) { palm6(g, W * 0.02, H, H * 0.75, '#1e3218', 0); },
    dy(g, W, H, fy, t) { const hy = Math.round(fy * 0.66), vx = W * 0.6, top = hy - fy * 0.4; for (let i = 0; i < 16; i++) { const p = (t * 0.05 + i / 16) % 1, x = vx + W * 0.02 + p * W * 0.25 + Math.sin(t * 0.4 + i) * W * 0.02, y = top - p * fy * 0.5, r = W * (0.03 + p * 0.09), a = 0.55 * (1 - p); glow(g, x, y, r, `rgba(90,80,84,${a.toFixed(2)})`); glow(g, x - r * 0.3, y - r * 0.3, r * 0.6, `rgba(200,190,190,${(a * 0.4).toFixed(2)})`); } if ((t % 9) < 0.6) glow(g, vx, top, W * 0.06, `rgba(255,120,60,${(0.5 * (1 - (t % 9) / 0.6)).toFixed(2)})`);
      ripples4(g, W, hy, fy - 6, t, 60, 305, 'rgba(255,245,220,A)'); snow5(g, W, 0, H, t, 50, 306, 'rgba(110,100,100,.6)', 0.2, 10); fog6(g, W, fy * 0.5, fy * 0.8, t, '#c8b8b0', 5, 307, 3); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.24, fy * 0.18, 10, W * 0.8, 0, Math.PI * 0.6, '#ffe0b0', t, 309); },
    lights: (W, H, fy) => [{x: W * 0.24, y: fy * 0.18, r: W * 2.5, h: '#ffe0b0', a: 0, s: 0.4}],
  },
  shuri: { // 南の赤い城：夕日。朱の正殿、しま模様の石だたみ、ハイビスカス
    sun: [0.86, 0.3], cast: 0.5, dof: 1, ndof: 2, flare: [0.86, 0.3, '#ffa860'], bloom: 0.6, grade: {mul: ['#fff0e4', '#ffe4dc'], add: 'rgba(255,110,70,.05)'},
    far(g, W, H, fy) { const R = seeded(311), hy = Math.round(fy * 0.78);
      sky5(g, W, hy, ['#3a2a6a', '#a04a7a', '#f2784a', '#ffc078']); glow(g, W * 0.86, fy * 0.3, W * 0.5, 'rgba(255,170,90,.6)'); oval(g, W * 0.86, fy * 0.3, W * 0.04, W * 0.04, '#fff0c8');
      for (const [x, y, w] of [[0.2, 0.1, 0.3], [0.56, 0.2, 0.2], [0.4, 0.04, 0.16]]) cloud4(g, W * x, fy * y, W * w, '#c86a7a', '#ffb088');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#b8a88a', '#c8b494', '#a89474']); g.fillRect(0, hy, W, fy - hy); for (let y = hy + 3; y < fy; y += 4) { g.fillStyle = 'rgba(80,60,40,.3)'; g.fillRect(0, y, W, 1); for (let x = (y * 7) % 11; x < W; x += 11) g.fillRect(x, y - 3, 1, 3); } for (let k = 0; k < 8; k++) oval(g, W * (k / 7), hy + 1, W * 0.06, fy * 0.04, '#2e4a2a');
      const cx = W * 0.46, base = fy - 4, w = W * 0.6, h = fy * 0.62;
      g.fillStyle = '#e8dcc4'; g.fillRect(Math.round(cx - w * 0.5), Math.round(base - h * 0.08), Math.round(w), Math.round(h * 0.08)); g.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 20; k++) g.fillRect(Math.round(cx - w * 0.5 + k * w / 20), Math.round(base - h * 0.08), 1, Math.round(h * 0.08));
      g.fillStyle = '#c8282a'; g.fillRect(Math.round(cx - w * 0.42), Math.round(base - h * 0.5), Math.round(w * 0.84), Math.round(h * 0.42)); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(80,10,10,.45)'; g.fillRect(Math.round(cx - w * 0.42 + k * w * 0.105), Math.round(base - h * 0.5), 2, Math.round(h * 0.42)); g.fillStyle = 'rgba(255,200,120,.5)'; g.fillRect(Math.round(cx - w * 0.38 + k * w * 0.105), Math.round(base - h * 0.4), Math.round(w * 0.05), Math.round(h * 0.02)); }
      g.fillStyle = '#f2c440'; g.fillRect(Math.round(cx - w * 0.42), Math.round(base - h * 0.5), Math.round(w * 0.84), 2); g.fillRect(Math.round(cx - w * 0.42), Math.round(base - h * 0.3), Math.round(w * 0.84), 1);
      shape(g, [[cx - w * 0.5, base - h * 0.48], [cx + w * 0.5, base - h * 0.48], [cx + w * 0.36, base - h * 0.74], [cx - w * 0.36, base - h * 0.74]], '#a8302a'); g.fillStyle = 'rgba(255,200,170,.3)'; for (let k = 0; k < 14; k++) g.fillRect(Math.round(cx - w * 0.36 + k * w * 0.052), Math.round(base - h * 0.74), 1, Math.round(h * 0.26));
      shape(g, [[cx - w * 0.16, base - h * 0.72], [cx + w * 0.16, base - h * 0.72], [cx + w * 0.1, base - h * 0.94], [cx - w * 0.1, base - h * 0.94]], '#b8342a'); shape(g, [[cx - w * 0.2, base - h * 0.72], [cx, base - h * 0.84], [cx + w * 0.2, base - h * 0.72]], '#c8402e'); g.fillStyle = '#f2c440'; g.fillRect(Math.round(cx - w * 0.36), Math.round(base - h * 0.75), Math.round(w * 0.72), 2); for (const s of [-1, 1]) { shape(g, [[cx + s * w * 0.1, base - h * 0.94], [cx + s * w * 0.13, base - h * 1.02], [cx + s * w * 0.07, base - h * 0.96]], '#f2c440'); }
      g.fillStyle = '#f2c440'; for (const s of [-1, 1]) { g.fillRect(Math.round(cx + s * w * 0.08 - 2), Math.round(base - h * 0.3), 4, Math.round(h * 0.22)); g.fillRect(Math.round(cx + s * w * 0.08 - 3), Math.round(base - h * 0.32), 6, 2); }
      for (const x of [0.04, 0.9]) palm6(g, W * x, base, fy * 0.5, '#2a3a24', 0);
    },
    mid(g, W, H, fy) { const R = seeded(313); for (let k = 0; k < 14; k++) { const y0 = fy - 2 + (H - fy) * (k / 14) ** 1.25, y1 = fy - 2 + (H - fy) * ((k + 1) / 14) ** 1.25; g.fillStyle = k % 2 ? '#c4a890' : '#a8705e'; g.fillRect(0, Math.round(y0), W, Math.ceil(y1 - y0)); } for (let k = 0; k < 1200; k++) { g.fillStyle = R() < 0.5 ? 'rgba(60,30,20,.2)' : 'rgba(255,230,200,.18)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(255,150,90,.2)', 'rgba(255,150,90,0)']); g.fillRect(0, fy - 2, W, H - fy + 2); },
    near(g, W, H, fy) { const R = seeded(315); for (let k = 0; k < 10; k++) { const x = W * (0.9 + R() * 0.1), y = H * (0.6 + R() * 0.4); oval(g, x, y, W * 0.03, W * 0.02, '#1e3a1a'); } for (const [x, y] of [[0.94, 0.68], [0.98, 0.84], [0.04, 0.86]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; oval(g, W * x + Math.cos(a) * W * 0.012, H * y + Math.sin(a) * W * 0.012, W * 0.012, W * 0.012, '#e82a3a'); } oval(g, W * x, H * y, 2, 2, '#ffe04a'); } oval(g, W * 0.03, H * 0.95, W * 0.06, W * 0.04, '#1e3a1a'); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.82, fy + 4, t, '#ffc8a0', 5, 317, 2); for (let i = 0; i < 4; i++) { const p = (t * 0.025 + i / 4) % 1, x = W * (1.1 - p * 1.25), y = fy * (0.16 + i * 0.05) + Math.sin(t * 2 + i) * 2, w = Math.sin(t * 7 + i) > 0 ? 1 : 0; g.fillStyle = '#2a1a2a'; g.fillRect(Math.round(x - 2), Math.round(y - w), 2, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.86, fy * 0.3, 16, W * 1.1, Math.PI * 0.6, Math.PI * 1.1, '#ffc080', t, 319); glow(g, W * 0.46, fy * 0.5, W * 0.3, 'rgba(255,190,110,.06)'); },
    lights: (W, H, fy) => [{x: W * 0.86, y: fy * 0.3, r: W * 2.5, h: '#ffb070', a: 0, s: 0.4}],
  },
};
Object.assign(BG3, BG6);

// ================= 第8章から：112ドット・立体の雲・空気の遠近・フィルムの粒 =================
const S7 = fn => P => { const g = P.g; g.save(); g.scale(1.4, 1.4); fn(P, g); g.restore(); };
const feather7 = (P, x, y, l, a, col, dk) => { const g = P.g; g.save(); g.translate(x, y); g.rotate(a); P.ell(l / 2, 0, l / 2, l * 0.13, col); P.line(0, 0, l, 0, dk, 0.5); for (let k = 1; k < 6; k++) P.line(l * k / 6, 0, l * k / 6 - l * 0.08, l * 0.1, dk, 0.35); g.restore(); };
const HSPR7 = {
  hero7(P) { // 勇者（空へ。風になびく赤いマフラー）
    const g = P.g; g.save(); g.scale(7 / 6, 7 / 6); HSPR6.hero6(P); g.restore();
    P.poly([[38, 52], [74, 52], [72, 58], [40, 58]], '#d8282e'); P.poly([[38, 52], [74, 52], [73, 53.6], [39, 53.6]], '#ff6a5a', 1);
    P.poly([[40, 54], [30, 50], [16, 52], [6, 46], [12, 56], [26, 58], [40, 59]], '#c81e26'); P.poly([[30, 50], [16, 52], [6, 46], [10, 50], [18, 54], [30, 52]], '#ff5a4a', 1);
    for (const [x0, y0, x1, y1] of [[34, 52, 14, 54], [28, 57, 10, 52]]) P.line(x0, y0, x1, y1, 'rgba(120,10,20,.5)', 0.6);
    P.line(8, 47, 4, 45, '#f4f0e6', 0.8); P.line(10, 55, 6, 57, '#f4f0e6', 0.8);
  },
  washi: S7((P, g) => { // 夜明けの大わし（空への道あんない）
    const br = '#5a3a22', bd = '#3a2414', wh = '#f4f0e6';
    for (let k = 0; k < 9; k++) feather7(P, 30 - k * 2, 34 + k * 1.2, 24 - k * 0.6, Math.PI + 0.5 - k * 0.12, k % 2 ? br : '#6a4a2c', bd);
    for (let k = 0; k < 9; k++) feather7(P, 50 + k * 2, 34 + k * 1.2, 24 - k * 0.6, -0.5 + k * 0.12, k % 2 ? br : '#6a4a2c', bd);
    P.ell(40, 46, 13, 18, br); P.ell(40, 50, 9, 12, '#7a5434'); for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) arc6(P, 40 + k * 3.4 + (r % 2) * 1.7, 42 + r * 5, 1.8, 0.3, Math.PI - 0.3, 'rgba(40,20,10,.5)', 0.5);
    P.poly([[34, 62], [46, 62], [44, 72], [40, 68], [36, 72]], bd);
    for (const x of [35, 45]) { P.rect(x - 1, 63, 2, 7, '#e8b830'); for (let k = -1; k <= 1; k++) P.line(x, 70, x + k * 2.4, 73, '#2a2018', 0.9); }
    P.ell(40, 24, 10, 10, wh); P.ell(40, 30, 9, 6, '#e8e0d0'); for (let k = 0; k < 8; k++) P.line(32 + k * 2, 32, 33 + k * 2, 36, 'rgba(200,190,170,.7)', 0.5);
    P.poly([[45, 22], [55, 24], [52, 28], [46, 28]], '#f2c440'); P.poly([[52, 25], [55, 24], [54, 29], [51, 27]], '#c8901e'); P.line(46, 25.6, 53, 26.4, '#8a6010', 0.5);
    P.ell(43, 21.6, 2.4, 2.2, '#f2c440'); P.ell(43.4, 21.6, 1.2, 1.4, '#1a1008', 1); P.dot(42.6, 20.8, '#fff', 0.8, 0.8); P.line(39, 19.6, 46, 19, '#3a2a1a', 1);
  }),
  kikyu: S7((P, g) => { // 気球のおじいさん（ゴーグルとひげ）
    P.box(20, 56, 40, 20, 3, '#8a5a2a'); for (let y = 58; y < 76; y += 3) P.line(21, y, 59, y, 'rgba(60,30,10,.5)', 0.6); for (let x = 23; x < 59; x += 3) P.line(x, 57, x, 75, 'rgba(255,220,170,.18)', 0.5); P.rect(19, 55, 42, 3, '#6a4020');
    for (const x of [22, 58]) P.line(x, 56, x + (x < 40 ? -4 : 4), 0, '#5a4030', 0.7);
    P.box(28, 38, 24, 20, 6, '#3a6a9a'); P.rect(28, 46, 24, 2, '#2a4a6a'); P.ell(40, 48, 2, 2, '#e8c040', 1);
    P.ell(40, 28, 11, 11, '#f0c8a0'); P.ell(40, 36, 10, 6, '#f4f0e6'); for (let k = 0; k < 7; k++) P.line(32 + k * 2.6, 36, 31 + k * 2.6, 42, 'rgba(200,200,190,.8)', 0.6);
    P.ell(33, 33, 5, 2, '#ffffff'); P.ell(47, 33, 5, 2, '#ffffff'); P.ell(40, 31, 2.4, 2, '#e8a07a');
    P.box(28, 17, 24, 8, 4, '#6a4a2a'); for (const x of [34, 46]) { P.ell(x, 21, 4.6, 4, '#a8a8b0'); P.ell(x, 21, 3.4, 3, '#7ac8f0'); P.dot(x - 1.4, 19.4, '#ffffff', 1.4, 1); }
    P.ell(36, 27, 1.2, 1.4, '#2a1a10', 1); P.ell(44, 27, 1.2, 1.4, '#2a1a10', 1); arc6(P, 36, 26, 2, Math.PI + 0.4, -0.4, '#d8d8d0', 0.6); arc6(P, 44, 26, 2, Math.PI + 0.4, -0.4, '#d8d8d0', 0.6);
    P.ell(52, 50, 4, 3.4, '#f0c8a0'); P.line(54, 48, 60, 40, '#e85a2a', 1.4);
  }),
  tako7: S7((P, g) => { // 凧あげの女の子（雲の上の草原）
    g.save(); g.translate(58, 16); g.rotate(0.2); P.poly([[0, -14], [12, 0], [0, 16], [-12, 0]], '#e8402a'); P.poly([[0, -14], [12, 0], [0, 0]], '#f2c440', 1); P.poly([[0, 0], [-12, 0], [0, 16]], '#3a8ad8', 1); P.line(0, -14, 0, 16, '#5a3a20', 0.6); P.line(-12, 0, 12, 0, '#5a3a20', 0.6); g.restore();
    curve6(P, [[56, 32], [60, 40], [56, 46], [52, 52], [56, 58]], '#e8402a', 0.8); for (const y of [40, 48, 56]) P.poly([[55, y], [58, y - 2], [58, y + 2]], '#f2c440', 1);
    P.line(46, 50, 57, 24, 'rgba(255,255,255,.7)', 0.4);
    P.box(30, 46, 18, 22, 5, '#f2a0b8'); P.poly([[28, 64], [50, 64], [52, 72], [26, 72]], '#e87aa0'); P.rect(30, 56, 18, 2, '#ffffff', 1);
    for (const x of [33, 43]) { P.rect(x, 70, 4, 6, '#f0c8a0'); P.box(x - 1, 74, 6, 3, 1, '#c8302a'); }
    P.ell(46, 50, 3, 3, '#f0c8a0'); P.ell(29, 54, 3, 3, '#f0c8a0');
    P.ell(39, 34, 11, 11, '#f0c8a0'); P.ell(39, 28, 12, 8, '#3a2418'); P.ell(27, 36, 3.6, 7, '#3a2418'); P.ell(51, 36, 3.6, 7, '#3a2418'); for (const x of [27, 51]) P.ell(x, 30, 3, 3, '#f2c440');
    P.ell(35, 35, 1.6, 2, '#2a1810', 1); P.ell(43, 35, 1.6, 2, '#2a1810', 1); P.dot(34.4, 34, '#fff', 0.8, 0.8); P.dot(42.4, 34, '#fff', 0.8, 0.8); arc6(P, 39, 39, 2.4, 0.3, Math.PI - 0.3, '#a83a3a', 0.7); P.ell(33, 39, 2, 1, 'rgba(255,120,120,.35)', 1); P.ell(45, 39, 2, 1, 'rgba(255,120,120,.35)', 1);
  }),
  hitsuji: S7((P, g) => { // 雲の羊（ふわふわ、ねむい）
    const w = '#fbfbff', s = '#d8dcec';
    for (const x of [26, 36, 46, 54]) { P.rect(x, 62, 3, 12, '#4a4450'); P.box(x - 0.6, 72, 4.2, 3, 1, '#2a2430'); }
    for (const [x, y, r] of [[22, 50, 10], [32, 44, 11], [44, 42, 12], [56, 48, 10], [26, 60, 9], [40, 58, 12], [54, 58, 9], [36, 52, 12], [48, 52, 11]]) { P.ell(x + 1, y + 2, r, r * 0.9, s); P.ell(x, y, r, r * 0.9, w); arc6(P, x - r * 0.2, y - r * 0.2, r * 0.6, Math.PI * 1.1, Math.PI * 1.6, 'rgba(255,255,255,.9)', 0.8); }
    P.ell(16, 46, 8, 9, '#5a5260'); P.ell(15, 44, 6, 6, '#6a6270'); P.ell(10, 42, 4, 2, '#4a4450'); P.ell(21, 40, 4, 2, '#4a4450');
    for (const [x, y, r] of [[13, 36, 4], [18, 35, 4], [16, 38, 3]]) P.ell(x, y, r, r, w);
    arc6(P, 13, 45, 1.6, 0.3, Math.PI - 0.3, '#1a1420', 0.7); arc6(P, 18, 45, 1.6, 0.3, Math.PI - 0.3, '#1a1420', 0.7); P.ell(15, 50, 2, 1, '#e8a0b0', 1);
    for (const [x, y] of [[62, 26], [67, 21], [72, 15]]) P.dot(x, y, 'rgba(200,210,240,.9)', 2 + (x - 60) * 0.2, 1.4);
  }),
  pilot: S7((P, g) => { // 複葉機のパイロット（むかし、海をこえた）
    P.box(14, 58, 52, 8, 3, '#c8302a'); P.rect(14, 58, 52, 1.6, '#ff6a5a', 1); P.box(6, 50, 68, 4, 2, '#e8dcc0'); P.box(6, 66, 68, 4, 2, '#e8dcc0'); for (const x of [12, 68]) P.line(x, 52, x, 68, '#5a4030', 1);
    for (let k = 0; k < 3; k++) P.line(8, 51 + k * 0.01, 72, 51, 'rgba(0,0,0,.15)', 0.4);
    P.ell(70, 62, 3, 6, '#5a5a62'); P.ell(73, 62, 1, 10, 'rgba(200,200,210,.6)', 1);
    P.ell(28, 72, 4, 4, '#2a2a30'); P.ell(52, 72, 4, 4, '#2a2a30'); P.ell(28, 72, 1.6, 1.6, '#a8a8b0', 1); P.ell(52, 72, 1.6, 1.6, '#a8a8b0', 1);
    P.box(28, 36, 22, 18, 5, '#7a5432'); P.rect(38, 36, 2, 18, '#5a3a20'); for (const y of [40, 46]) { P.ell(34, y, 1, 1, '#d8b040', 1); P.ell(44, y, 1, 1, '#d8b040', 1); }
    P.poly([[30, 38], [24, 50], [26, 52], [32, 42]], '#f4f0e6'); P.poly([[24, 50], [14, 46], [8, 50], [16, 52]], '#f4f0e6');
    P.ell(39, 26, 10, 10, '#e8b890'); P.ell(39, 20, 11, 7, '#6a4a2a'); P.rect(28, 21, 22, 3, '#4a3018');
    for (const x of [34, 44]) { P.ell(x, 19, 4, 3.4, '#8a6a3a'); P.ell(x, 19, 3, 2.4, '#a8e0f8'); P.dot(x - 1, 18, '#fff', 1, 0.8); }
    P.ell(35, 27, 1.2, 1.4, '#2a1a10', 1); P.ell(43, 27, 1.2, 1.4, '#2a1a10', 1); P.rect(34, 31, 10, 1.6, '#4a3020'); P.line(36, 31.6, 33, 33, '#4a3020', 0.8); P.line(42, 31.6, 45, 33, '#4a3020', 0.8);
  }),
  niji: S7((P, g) => { // 虹の妖精（七色のはね）
    const cs = ['#ff4a5a', '#ff9a3a', '#ffe04a', '#6ae06a', '#4ab8ff', '#5a6aff', '#b06aff'];
    for (const s of [-1, 1]) cs.forEach((c, k) => { g.save(); g.translate(40, 40); g.scale(s, 1); P.ell(14 + k * 1.2, -8 + k * 1.6, 14 - k, 8 - k * 0.6, c.replace('#', '#')); g.restore(); });
    for (const s of [-1, 1]) { g.save(); g.translate(40, 40); g.scale(s, 1); P.ell(14, -6, 10, 5, 'rgba(255,255,255,.35)', 1); g.restore(); }
    P.poly([[34, 46], [46, 46], [52, 70], [28, 70]], '#f4f8ff'); for (let k = 0; k < 7; k++) P.rect(28 + k * 3.43, 66, 3.43, 4, cs[k], 1);
    for (const x of [35, 43]) P.rect(x, 70, 2.6, 6, '#f0d0b0');
    P.ell(30, 50, 2.6, 2.6, '#f0d0b0'); P.ell(50, 50, 2.6, 2.6, '#f0d0b0'); P.line(50, 50, 58, 40, '#d8b040', 0.8); star6(P, 59, 38, 3, '#ffe04a');
    P.ell(40, 34, 9, 10, '#f8dcc0'); P.ell(40, 27, 10, 6, '#c8a8ff'); for (const [x, c] of [[30, '#ffb0d0'], [50, '#a8e0ff']]) P.ell(x, 34, 3, 7, c);
    P.ell(36.4, 35, 1.6, 2.2, '#3a2a5a', 1); P.ell(43.6, 35, 1.6, 2.2, '#3a2a5a', 1); P.dot(35.8, 34, '#fff', 0.9, 0.9); P.dot(43, 34, '#fff', 0.9, 0.9); arc6(P, 40, 38.6, 1.8, 0.3, Math.PI - 0.3, '#c84a6a', 0.6);
    for (const [x, y] of [[24, 20], [58, 24], [20, 56], [62, 58]]) star6(P, x, y, 1.6, '#ffffff');
  }),
  fujin: S7((P, g) => { // 風神（大きな風のふくろ）
    const gr = '#4aa86a', gd = '#2a7a44';
    P.poly([[10, 20], [70, 14], [74, 26], [60, 34], [20, 34], [6, 30]], '#f4f0e6'); curve6(P, [[10, 20], [40, 6], [70, 14]], '#d8d0c0', 1); for (let k = 0; k < 6; k++) P.line(14 + k * 10, 22, 16 + k * 10, 32, 'rgba(160,150,130,.5)', 0.6);
    P.ell(8, 26, 4, 6, '#e8e0d0'); P.ell(72, 20, 4, 6, '#e8e0d0');
    P.box(26, 40, 28, 22, 8, gr); P.ell(40, 52, 9, 6, '#6ac88a'); P.poly([[24, 58], [56, 58], [58, 68], [22, 68]], '#e8b830'); for (let x = 24; x < 56; x += 5) P.poly([[x, 58], [x + 2.5, 62], [x + 5, 58]], '#2a2018', 1);
    for (const x of [28, 46]) { P.box(x, 66, 7, 9, 2, gr); P.ell(x + 3.5, 75, 5, 2, gd); }
    for (const s of [-1, 1]) { P.box(40 + s * 15 - 4, 34, 8, 14, 4, gr); P.ell(40 + s * 15, 32, 5, 4, gr); }
    P.ell(40, 30, 12, 11, gr); P.ell(40, 33, 8, 5, '#6ac88a');
    for (const s of [-1, 1]) { P.ell(40 + s * 5, 27, 3.4, 3, '#fff4d0'); P.ell(40 + s * 5, 27.4, 1.6, 1.8, '#1a1008', 1); }
    P.poly([[32, 22], [38, 24], [38, 25.4], [32, 24]], gd); P.poly([[48, 22], [42, 24], [42, 25.4], [48, 24]], gd);
    P.ell(40, 35, 4, 2.6, '#3a1a10'); P.poly([[37, 34], [38, 36.4], [39, 34]], '#fff', 1); P.poly([[41, 34], [42, 36.4], [43, 34]], '#fff', 1);
    for (let k = 0; k < 7; k++) { const a = -Math.PI * 0.9 + k * 0.3; curve6(P, [[40 + Math.cos(a) * 10, 22 + Math.sin(a) * 8], [40 + Math.cos(a) * 16, 14 + Math.sin(a) * 10], [40 + Math.cos(a - 0.3) * 20, 12 + Math.sin(a - 0.3) * 12]], '#e8e8f0', 1.4); }
    for (const [y, l] of [[44, 14], [50, 18], [56, 12]]) P.line(4, y, 4 + l, y, 'rgba(220,240,255,.8)', 0.7);
  }),
  raijin: S7((P, g) => { // 雷神（たいこの輪）
    const rd = '#d8402a', rk = '#a82a18';
    for (let k = 0; k < 8; k++) { const a = Math.PI + k / 7 * Math.PI, x = 40 + Math.cos(a) * 30, y = 34 + Math.sin(a) * 24; P.ell(x, y, 6, 6, '#8a4a20'); P.ell(x, y, 4.6, 4.6, '#f2dca0'); P.ell(x, y, 2, 2, '#c8302a', 1); star6(P, x, y, 1.6, '#f2c440'); }
    curve6(P, [[10, 34], [40, -2], [70, 34]], '#6a3a14', 1);
    P.box(26, 40, 28, 22, 8, rd); P.ell(40, 52, 9, 6, '#f06a4a'); P.poly([[24, 58], [56, 58], [58, 68], [22, 68]], '#f2f0e8'); for (let x = 24; x < 56; x += 6) P.poly([[x, 60], [x + 3, 66], [x + 6, 60]], '#2a2018', 1);
    for (const x of [28, 46]) { P.box(x, 66, 7, 9, 2, rd); P.ell(x + 3.5, 75, 5, 2, rk); }
    for (const s of [-1, 1]) { P.box(40 + s * 16 - 4, 36, 8, 12, 4, rd); P.line(40 + s * 16, 36, 40 + s * 24, 26, '#e8d8b0', 1.6); P.ell(40 + s * 24, 25, 2.4, 2.4, '#f4f0e6'); }
    P.ell(40, 30, 12, 11, rd); P.ell(40, 33, 8, 5, '#f06a4a');
    for (const s of [-1, 1]) P.poly([[40 + s * 6, 20], [40 + s * 8, 10], [40 + s * 10, 21]], '#f2e8c8');
    for (let k = 0; k < 9; k++) P.ell(29 + k * 2.8, 20, 2.6, 2.6, '#2a1a3a');
    for (const s of [-1, 1]) { P.ell(40 + s * 5, 27, 3.4, 3, '#fff4d0'); P.ell(40 + s * 5, 27.4, 1.6, 1.8, '#1a1008', 1); }
    P.ell(40, 35, 5, 2.4, '#3a1a10'); P.rect(36, 34, 8, 1.2, '#fff', 1);
    P.poly([[62, 46], [68, 52], [64, 53], [70, 62], [60, 54], [64, 53], [58, 48]], '#ffe04a');
  }),
  tennyo: S7((P, g) => { // 天女（羽衣と、天の川の湖）
    curve6(P, [[6, 60], [14, 30], [30, 34], [40, 40], [50, 34], [66, 30], [74, 60]], 'rgba(255,190,220,.95)', 2.4); curve6(P, [[6, 60], [14, 30], [30, 34], [40, 40], [50, 34], [66, 30], [74, 60]], 'rgba(255,255,255,.7)', 0.6);
    P.poly([[32, 44], [48, 44], [56, 76], [24, 76]], '#f4f0ff'); P.poly([[34, 44], [46, 44], [50, 76], [30, 76]], '#e8d8ff', 1); for (let k = 0; k < 4; k++) P.line(36 + k * 3, 50, 33 + k * 4, 75, 'rgba(160,140,200,.4)', 0.5);
    P.rect(30, 52, 20, 3, '#e86a8a'); P.ell(40, 53.4, 3, 2, '#f2c440');
    P.poly([[32, 44], [24, 56], [26, 58], [34, 48]], '#f4f0ff'); P.poly([[48, 44], [56, 56], [54, 58], [46, 48]], '#f4f0ff'); P.ell(25, 57, 2.4, 2.4, '#f8dcc8'); P.ell(55, 57, 2.4, 2.4, '#f8dcc8');
    P.ell(40, 34, 9, 10, '#f8e0cc'); P.ell(40, 26, 10, 6, '#1a1428'); P.ell(31, 36, 3, 9, '#1a1428'); P.ell(49, 36, 3, 9, '#1a1428'); P.ell(40, 19, 5, 4, '#1a1428');
    star6(P, 40, 18, 2.6, '#f2c440'); for (const s of [-1, 1]) P.line(40 + s * 3, 20, 40 + s * 8, 24, '#f2c440', 0.6);
    arc6(P, 36.4, 35, 1.8, 0.2, Math.PI - 0.2, '#2a1a3a', 0.7); arc6(P, 43.6, 35, 1.8, 0.2, Math.PI - 0.2, '#2a1a3a', 0.7); P.ell(40, 39.6, 1.6, 0.8, '#d85a6a', 1);
    for (const [x, y] of [[14, 22], [66, 20], [10, 46], [70, 44], [20, 12]]) { star6(P, x, y, 1.4, '#ffffff'); }
  }),
  jking: S7((P, g) => { // じゃんけんの王（雲の玉座）
    const go = '#e8b830', gd = '#b8860e', rb = '#8a1a2a';
    for (const [x, y, r] of [[14, 70, 10], [28, 72, 12], [44, 72, 12], [60, 70, 11], [70, 66, 7], [8, 64, 7]]) { P.ell(x, y + 1, r, r * 0.6, '#c8d0e8'); P.ell(x, y, r, r * 0.6, '#ffffff'); }
    P.box(16, 26, 48, 40, 6, go); P.box(19, 29, 42, 34, 4, rb); P.ell(40, 20, 14, 10, go); P.ell(40, 20, 10, 7, rb); star6(P, 40, 14, 4, '#fff2b0');
    P.poly([[26, 40], [54, 40], [60, 68], [20, 68]], '#c82a3a'); P.poly([[26, 40], [30, 40], [26, 68], [20, 68]], '#f4f0e6'); P.poly([[50, 40], [54, 40], [60, 68], [54, 68]], '#f4f0e6'); for (let y = 44; y < 68; y += 5) { P.dot(23 + (y - 40) * 0.1, y, '#1a1a1a', 1, 1); P.dot(56 - (y - 40) * 0.1, y, '#1a1a1a', 1, 1); }
    P.box(32, 40, 16, 20, 4, '#f2e0c0'); P.rect(32, 52, 16, 2, go);
    P.ell(40, 32, 10, 10, '#f0c8a0'); P.ell(40, 40, 10, 6, '#f4f0e6'); for (let k = 0; k < 7; k++) P.line(32 + k * 2.6, 40, 32 + k * 2.6 - 1, 47, 'rgba(210,210,200,.8)', 0.6);
    P.poly([[29, 24], [32, 14], [36, 20], [40, 10], [44, 20], [48, 14], [51, 24]], go); P.rect(29, 22, 22, 3, gd); for (const [x, c] of [[32, '#ff3a5a'], [40, '#4ab8ff'], [48, '#6ae06a']]) P.ell(x, 23.4, 1.4, 1.4, c, 1);
    P.ell(36, 31, 1.4, 1.8, '#2a1a10', 1); P.ell(44, 31, 1.4, 1.8, '#2a1a10', 1); P.line(33, 28, 38, 28.6, '#e8e0d0', 1); P.line(47, 28, 42, 28.6, '#e8e0d0', 1); P.ell(40, 35, 2, 1.4, '#e8a07a');
    P.line(60, 66, 62, 26, gd, 1.6); P.ell(62, 22, 6, 6, go);
    g.save(); g.translate(62, 22); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k - 1) * 0.9; P.ell(Math.cos(a) * 3, Math.sin(a) * 3, 2, 2, ['#ff6a6a', '#6ad8ff', '#ffe04a'][k]); } g.restore();
    P.ell(22, 52, 4, 4, '#f0c8a0'); P.ell(58, 52, 4, 4, '#f0c8a0');
    for (const [x, y] of [[24, 30], [56, 30], [40, 60], [30, 44]]) P.dot(x, y, 'rgba(255,250,220,.8)', 1.4, 1);
  }),
};
const GLOW7 = {hero7: [56, 70, '#9af0ff', 0.14], niji: [56, 40, '#fff0a0', 0.2], raijin: [90, 76, '#ffe080', 0.22], jking: [87, 31, '#fff0b0', 0.22], tennyo: [56, 26, '#f8e8ff', 0.18]};
Object.assign(GLOW4, GLOW7);
// ---- 第8章の景色の部品：立体の雲（光の向きで3段の陰影と縁の光）、雲の海、フィルムの粒
function cloud7(g, x, y, w, lit, mid, shd, lx = -0.5, rim) { // 積み上がる雲。lx<0 は左から光
  const R = seeded(Math.round(x * 7 + y * 13 + w) + 71), P = [];
  for (let k = 0; k < 16; k++) { const u = R() - 0.5, h = 1 - Math.abs(u) * 1.7; P.push([x + u * w, y - Math.max(0, h) * w * (0.12 + R() * 0.26), w * (0.07 + R() * 0.09) * (0.6 + h * 0.6)]); }
  P.sort((a, b) => a[1] - b[1]);
  oval(g, x, y, w * 0.55, w * 0.07, shd);
  for (const [px, py, r] of P) oval(g, px - lx * r * 0.18, py + r * 0.16, r, r * 0.9, shd);
  for (const [px, py, r] of P) oval(g, px + lx * r * 0.12, py - r * 0.04, r * 0.9, r * 0.8, mid);
  for (const [px, py, r] of P) oval(g, px + lx * r * 0.34, py - r * 0.26, r * 0.55, r * 0.46, lit);
  if (rim) { g.strokeStyle = rim; g.lineWidth = 1; for (const [px, py, r] of P) { g.beginPath(); g.ellipse(px, py, r * 0.95, r * 0.86, 0, Math.PI * (lx < 0 ? 1.05 : 1.55), Math.PI * (lx < 0 ? 1.45 : 1.95)); g.stroke(); } }
}
function sea7(g, W, y0, y1, cols, seed, lx = -0.5, n = 7) { // 雲の海（奥ほど小さく、手前ほど大きく）
  const R = seeded(seed), [top, lit, mid, shd] = cols; g.fillStyle = lg(g, 0, y0, 0, y1, [top, mid]); g.fillRect(0, Math.round(y0), W, Math.ceil(y1 - y0) + 1);
  for (let k = 0; k <= n; k++) { const u = k / n, yy = y0 + (y1 - y0) * u ** 1.4, s = 4 + u * u * (y1 - y0) * 0.5; for (let x = -s * R(); x < W + s; x += s * (0.8 + R() * 0.9)) { const r = s * (0.5 + R() * 0.5), y2 = yy + (R() - 0.5) * s * 0.25; oval(g, x - lx * r * 0.2, y2 + r * 0.2, r, r * 0.55, shd); oval(g, x, y2, r * 0.92, r * 0.48, mid); oval(g, x + lx * r * 0.32, y2 - r * 0.18, r * 0.55, r * 0.26, lit); } }
}
function bump7(g, x, y, r, lit, mid, shd, lx, R) { const q = [[0, 0, 1], [-0.62, 0.12, 0.62 + R() * 0.2], [0.6, 0.1, 0.58 + R() * 0.2], [-0.2, -0.28, 0.5 + R() * 0.2]]; for (const [dx, dy, k] of q) oval(g, x + dx * r - lx * r * k * 0.22, y + dy * r + r * k * 0.26, r * k, r * k * 0.5, shd); for (const [dx, dy, k] of q) oval(g, x + dx * r, y + dy * r, r * k * 0.92, r * k * 0.44, mid); for (const [dx, dy, k] of q) oval(g, x + dx * r + lx * r * k * 0.3, y + dy * r - r * k * 0.16, r * k * 0.5, r * k * 0.2, lit); }
function floor7(g, W, H, fy, cols, seed, lx = -0.5) { // 立てる雲の床（ふみしめられる厚い雲。でこぼこを奥から手前へ）
  const R = seeded(seed), [top, lit, mid, shd] = cols; g.fillStyle = lg(g, 0, fy - 2, 0, H, [top, shd]); g.fillRect(0, fy - 2, W, H - fy + 2);
  for (let k = 0; k < 8; k++) { const u = k / 7, s = 8 + u * (H - fy) * 0.3; for (let x = -s * R(); x < W + s; x += s * (0.9 + R() * 0.8)) { const yy = fy + (H - fy) * u ** 1.25 + (R() - 0.5) * s * 0.3; bump7(g, x, yy, s * (0.5 + R() * 0.4), lit, mid, shd, lx, R); } }
}
function balloon7(g, x, y, s, a, b) { const R = seeded(Math.round(x + y * 3)); oval(g, x, y, s * 0.42, s * 0.5, a); for (let k = -2; k <= 2; k += 2) { g.fillStyle = b; g.beginPath(); g.ellipse(x + k * s * 0.08, y, s * 0.06, s * 0.49, 0, 0, Math.PI * 2); g.fill(); } oval(g, x - s * 0.14, y - s * 0.2, s * 0.1, s * 0.16, 'rgba(255,255,255,.35)'); shape(g, [[x - s * 0.2, y + s * 0.42], [x + s * 0.2, y + s * 0.42], [x + s * 0.08, y + s * 0.62], [x - s * 0.08, y + s * 0.62]], a); g.fillStyle = '#6a4424'; g.fillRect(Math.round(x - s * 0.08), Math.round(y + s * 0.68), Math.max(2, Math.round(s * 0.16)), Math.max(2, Math.round(s * 0.12))); g.fillStyle = 'rgba(60,40,30,.6)'; g.fillRect(Math.round(x - s * 0.08), Math.round(y + s * 0.62), 1, Math.round(s * 0.07)); g.fillRect(Math.round(x + s * 0.07), Math.round(y + s * 0.62), 1, Math.round(s * 0.07)); }
function kite7(g, x, y, s, a, b, t) { const sw = Math.sin(t * 1.3 + x) * 0.15; g.save(); g.translate(x, y); g.rotate(sw); shape(g, [[0, -s], [s * 0.7, 0], [0, s * 1.1], [-s * 0.7, 0]], a); shape(g, [[0, -s], [s * 0.7, 0], [0, 0]], b); g.strokeStyle = a; g.lineWidth = 1; g.beginPath(); g.moveTo(0, s * 1.1); for (let k = 1; k <= 6; k++) g.lineTo(Math.sin(t * 3 + k + x) * s * 0.3, s * 1.1 + k * s * 0.4); g.stroke(); g.restore(); }
function plane7(g, x, y, s, col) { g.fillStyle = col; g.fillRect(Math.round(x - s), Math.round(y), Math.round(s * 2), Math.max(1, Math.round(s * 0.3))); g.fillRect(Math.round(x - s * 0.2), Math.round(y - s * 0.5), Math.max(1, Math.round(s * 0.4)), Math.round(s * 1.3)); g.fillRect(Math.round(x + s * 0.9), Math.round(y - s * 0.3), Math.max(1, Math.round(s * 0.2)), Math.round(s * 0.6)); }
function rainbow7(g, cx, cy, r, w, a) { const cs = [[255, 70, 80], [255, 150, 60], [255, 225, 80], [100, 220, 100], [70, 180, 255], [90, 100, 255], [170, 100, 255]]; g.lineWidth = w; cs.forEach(([r1, g1, b1], k) => { g.strokeStyle = `rgba(${r1},${g1},${b1},${a})`; g.beginPath(); g.arc(cx, cy, r - k * w, Math.PI, 0); g.stroke(); }); }
function bolt7(g, x, y, len, seed, col, w) { const R = seeded(seed); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); let px = x, py = y; while (py < y + len) { px += (R() - 0.5) * len * 0.18; py += len * (0.06 + R() * 0.08); g.lineTo(px, py); if (R() < 0.2) { g.moveTo(px, py); g.lineTo(px + (R() - 0.5) * len * 0.3, py + len * 0.12); g.moveTo(px, py); } } g.stroke(); }
function stars7(g, W, y1, n, seed) { const R = seeded(seed); for (let k = 0; k < n; k++) { const b = R(); g.fillStyle = `rgba(${220 + (R() * 35 | 0)},${220 + (R() * 35 | 0)},255,${(0.3 + b * 0.7).toFixed(2)})`; const sz = b > 0.94 ? 2 : 1; g.fillRect(Math.round(R() * W), Math.round(R() * y1), sz, sz); } }
function castle7(g, cx, base, w, h, wall, roof, gold) { for (const [dx, tw, th] of [[-0.42, 0.1, 0.62], [0.42, 0.1, 0.62], [-0.22, 0.12, 0.8], [0.22, 0.12, 0.8], [0, 0.2, 1]]) { const x = cx + dx * w, tW = tw * w, tH = th * h; g.fillStyle = wall; g.fillRect(Math.round(x - tW / 2), Math.round(base - tH), Math.round(tW), Math.round(tH)); g.fillStyle = 'rgba(80,60,100,.3)'; g.fillRect(Math.round(x + tW * 0.15), Math.round(base - tH), Math.round(tW * 0.35), Math.round(tH)); shape(g, [[x - tW * 0.62, base - tH], [x + tW * 0.62, base - tH], [x, base - tH - h * 0.22]], roof); g.fillStyle = gold; g.fillRect(Math.round(x - 1), Math.round(base - tH - h * 0.28), 2, Math.round(h * 0.07)); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,230,150,.8)'; g.fillRect(Math.round(x - 1), Math.round(base - tH * (0.3 + k * 0.22)), 2, 3); } } g.fillStyle = wall; g.fillRect(Math.round(cx - w * 0.44), Math.round(base - h * 0.34), Math.round(w * 0.88), Math.round(h * 0.34)); g.fillStyle = 'rgba(40,20,50,.5)'; shape(g, [[cx - w * 0.06, base], [cx + w * 0.06, base], [cx + w * 0.06, base - h * 0.16], [cx, base - h * 0.22], [cx - w * 0.06, base - h * 0.16]], 'rgba(60,30,40,.8)'); }
let grain7C = null;
function grain7(g, W, H, t, a) { // フィルムの粒（ごく弱く、毎こま位置をずらす）
  if (!grain7C) { grain7C = document.createElement('canvas'); grain7C.width = grain7C.height = 96; const q = grain7C.getContext('2d'), R = seeded(777); for (let i = 0; i < 1400; i++) { q.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.5)'; q.fillRect(R() * 96 | 0, R() * 96 | 0, 1, 1); } }
  const o = (Math.floor(t * 18) * 37) % 96; g.globalAlpha = a; for (let y = -o; y < H; y += 96) for (let x = -((o * 3) % 96); x < W; x += 96) g.drawImage(grain7C, x, y); g.globalAlpha = 1;
}
function post7(g, key, W, H, t, cam, ents) { post6(g, key, W, H, t, cam, ents); const B = BG3[key] || {}; grain7(g, W, H, t, B.grain == null ? 0.07 : B.grain); }
const CL7 = {day: ['#fbfcff', '#dfe5f2', '#9eaac8'], dawn: ['#fff4e4', '#f2d8d0', '#b8a0b8'], gold: ['#fff2d0', '#f6c8a0', '#b88a8a'], storm: ['#8a8ea8', '#5e6280', '#34364e'], night: ['#c8d0f0', '#7a84b8', '#3a3e6a']};
const BG7 = {
  dawnroad: { // 夜明けの海から空へのびる光の道
    sun: [0.5, 0.42], cast: 0.3, dof: 1, ndof: 2, flare: [0.5, 0.42, '#ffd8a0'], bloom: 0.28, thr: 238, grade: {mul: ['#fff0e4', '#ffe8e8'], add: 'rgba(255,170,120,.05)'},
    far(g, W, H, fy) { const R = seeded(301), hy = Math.round(fy * 0.5);
      sky5(g, W, hy + 2, ['#2a2a5a', '#6a4a7a', '#d87a7a', '#ffc890']); stars7(g, W, hy * 0.4, 60, 302); glow(g, W * 0.5, fy * 0.42, W * 0.5, 'rgba(255,200,140,.6)'); oval(g, W * 0.5, hy, W * 0.05, W * 0.035, '#fff2d0');
      for (const [x, y, w] of [[0.16, 0.18, 0.2], [0.78, 0.14, 0.24], [0.38, 0.3, 0.12]]) cloud7(g, W * x, fy * y, W * w, '#ffd8b0', '#c88a9a', '#6a4a7a', 0.6, 'rgba(255,220,170,.6)');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#4a3a6a', '#7a5a7a', '#a87a7a']); g.fillRect(0, hy, W, fy - hy); for (let y = hy; y < fy; y += 2) { const u = (y - hy) / (fy - hy), w = W * (0.04 + u * 0.4); g.fillStyle = `rgba(255,${200 - u * 40 | 0},140,${(0.5 - u * 0.2).toFixed(2)})`; g.fillRect(Math.round(W * 0.5 - w / 2 + Math.sin(y * 1.7) * w * 0.1), y, Math.round(w * (0.5 + R() * 0.5)), 1); }
      for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(255,230,190,.5)'; g.fillRect(Math.round(R() * W), Math.round(hy + R() * (fy - hy)), 2 + (R() * 4 | 0), 1); }
      shape(g, [[W * 0.47, hy], [W * 0.53, hy], [W * 0.62, fy], [W * 0.38, fy]], 'rgba(255,230,170,.35)'); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#e8ccc8', '#fff0e2', '#dcb8b8', '#98789a'], 303, 0.2); const R = seeded(304);
      for (let y = fy; y < H; y++) { const u = (y - fy) / (H - fy), w = W * (0.1 + u * 0.5); g.fillStyle = `rgba(255,${226 - u * 30 | 0},${160 + u * 30 | 0},${(0.42 - u * 0.1).toFixed(2)})`; g.fillRect(Math.round(W / 2 - w / 2), y, Math.round(w), 1); }
      for (let k = 0; k < 220; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy), w = W * (0.1 + u * 0.5); g.fillStyle = 'rgba(255,250,220,.8)'; g.fillRect(Math.round(W / 2 + (R() - 0.5) * w), Math.round(y), 1, 1); } },
    near(g, W, H, fy) { for (const [x, y, w] of [[0.02, 0.12, 0.2], [0.98, 0.08, 0.22]]) cloud7(g, W * x, H * y, W * w, '#fff0e0', '#d8a8b0', '#7a5a7a', 0.6); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.6, fy + 4, t, '#ffe0d0', 7, 305, 3); for (let i = 0; i < 4; i++) { const p = (t * 0.03 + i / 4) % 1, x = W * (0.5 + Math.sin(i * 2) * 0.3), y = fy * (0.6 - p * 0.5); g.fillStyle = `rgba(255,240,200,${(0.8 - p * 0.8).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 2); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, fy * 0.5, 18, W * 1.1, Math.PI * 1.05, Math.PI * 1.95, '#ffe0b0', t, 306); motes(g, W, H, t, 24, 307, 'rgba(255,240,200,.75)', W * 0.3, W * 0.7, fy * 0.5, H); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.42, r: W * 2.4, h: '#ffd8a0', a: 0, s: 0.45}],
  },
  balloons: { // 朝の気球の群れ
    sun: [0.82, 0.16], cast: 0.32, dof: 2, ndof: 2, flare: [0.82, 0.16, '#fff0c8'], bloom: 0.28, thr: 238, grade: {mul: ['#fff8ec', '#eef6ff'], add: 'rgba(255,230,190,.035)'},
    far(g, W, H, fy) { const R = seeded(311); sky5(g, W, fy, ['#5a9ae0', '#8ac0f0', '#cfe6f8', '#fff0dc']); glow(g, W * 0.82, fy * 0.16, W * 0.4, 'rgba(255,244,210,.6)'); oval(g, W * 0.82, fy * 0.16, W * 0.03, W * 0.03, '#fffaf0');
      sea7(g, W, fy * 0.74, fy, ['#e8eef8', '#ffffff', '#dfe6f4', '#aab4d0'], 312, -0.5);
      for (const [x, y, w] of [[0.2, 0.64, 0.3], [0.6, 0.7, 0.24], [0.92, 0.62, 0.2]]) cloud7(g, W * x, fy * y, W * w, ...CL7.day, -0.5, 'rgba(255,250,230,.7)');
      const cols = [['#e8402a', '#f2c440'], ['#3a8ad8', '#ffffff'], ['#5ac06a', '#f2e8c0'], ['#a85ad8', '#f2a0c8'], ['#f28a2a', '#5a3a8a'], ['#e85a8a', '#ffe8a0']];
      for (let k = 0; k < 16; k++) { const s = W * (0.012 + R() * R() * 0.05), c = cols[k % 6]; balloon7(g, R() * W, fy * (0.1 + R() * 0.5), s, c[0], c[1]); } },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#dfe6f2', '#fbfcff', '#d6deec', '#8e9abc'], 313); },
    near(g, W, H, fy) { balloon7(g, W * 0.06, H * 0.12, W * 0.16, '#e8402a', '#f2c440'); cloud7(g, W * 0.96, H * 0.1, W * 0.2, ...CL7.day, -0.5); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.7, fy + 4, t, '#ffffff', 8, 315, 4); for (let i = 0; i < 3; i++) { const p = (t * 0.015 + i / 3) % 1; balloon7(g, W * (0.15 + i * 0.32) + Math.sin(t * 0.4 + i) * 6, fy * (0.86 - p * 0.9), W * 0.03, ['#f2c440', '#3a8ad8', '#e85a8a'][i], '#ffffff'); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.82, fy * 0.16, 12, W * 1.1, Math.PI * 0.55, Math.PI * 0.95, '#fff0c8', t, 316); motes(g, W, H, t, 14, 317, 'rgba(255,255,240,.7)', 0, W, 0, fy); },
    lights: (W, H, fy) => [{x: W * 0.82, y: fy * 0.16, r: W * 2.5, h: '#fff0c8', a: 0, s: 0.4}],
  },
  meadow: { // 雲の上の草原と、凧
    sun: [0.2, 0.1], cast: 0.3, dof: 1, ndof: 2, bloom: 0.28, thr: 238, grade: {mul: ['#f8fff0', '#f0f8ff'], add: 'rgba(200,255,180,.035)'},
    far(g, W, H, fy) { const R = seeded(321), hy = Math.round(fy * 0.66); sky5(g, W, hy + 2, ['#4a90e0', '#7ab8f0', '#c4e4fa', '#eaf6ff']); glow(g, W * 0.2, fy * 0.1, W * 0.4, 'rgba(255,250,220,.55)');
      for (const [x, y, w] of [[0.5, 0.36, 0.34], [0.84, 0.3, 0.22], [0.12, 0.42, 0.18]]) cloud7(g, W * x, fy * y, W * w, ...CL7.day, -0.6, 'rgba(255,255,240,.7)');
      sea7(g, W, hy - 2, fy, ['#d8e4f2', '#ffffff', '#dfe8f4', '#aab8d4'], 322, -0.6, 4);
      for (const [x0, x1, c] of [[0.0, 0.5, '#8ac86a'], [0.4, 1.0, '#7ab85a']]) { shape(g, [[W * x0, fy], [W * x0, fy - fy * 0.08], [W * (x0 + x1) / 2, fy - fy * 0.16], [W * x1, fy - fy * 0.07], [W * x1, fy]], c); }
      for (let k = 0; k < 400; k++) { g.fillStyle = R() < 0.5 ? 'rgba(60,110,40,.4)' : 'rgba(220,255,180,.4)'; g.fillRect(Math.round(R() * W), Math.round(fy - R() * fy * 0.12), 1, 2); }
      for (let k = 0; k < 40; k++) { g.fillStyle = ['#ffe04a', '#ffffff', '#ff9ac8'][k % 3]; g.fillRect(Math.round(R() * W), Math.round(fy - R() * fy * 0.08), 2, 2); } },
    mid(g, W, H, fy) { const R = seeded(323); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#7ab85a', '#8ac868', '#9ad478']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 2200; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); g.fillStyle = R() < 0.5 ? 'rgba(40,90,30,.4)' : 'rgba(220,255,170,.4)'; g.fillRect(Math.round(R() * W), Math.round(y), 1, 1 + Math.round(u * 3)); }
      for (let k = 0; k < 90; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); g.fillStyle = ['#ffe04a', '#ffffff', '#ff9ac8', '#a8c8ff'][k % 4]; const s = 1 + Math.round(u * 3); g.fillRect(Math.round(R() * W), Math.round(y), s, s); }
      g.fillStyle = lg(g, 0, H - (H - fy) * 0.18, 0, H, ['rgba(255,255,255,0)', 'rgba(240,246,255,.9)']); g.fillRect(0, Math.round(H - (H - fy) * 0.18), W, Math.ceil((H - fy) * 0.18)); },
    near(g, W, H, fy) { for (const x of [0.0, 0.97]) for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? '#3a7a2a' : '#4a8a34'; g.fillRect(Math.round(W * x + k * 1.6), Math.round(H * (0.7 + (k % 5) * 0.03)), 2, Math.round(H * 0.3)); } },
    dy(g, W, H, fy, t) { kite7(g, W * 0.3, fy * 0.2, W * 0.025, '#e8402a', '#f2c440', t); kite7(g, W * 0.72, fy * 0.14, W * 0.02, '#3a8ad8', '#ffffff', t); kite7(g, W * 0.86, fy * 0.3, W * 0.014, '#5ac06a', '#ffe8a0', t); fog6(g, W, fy * 0.66, fy, t, '#ffffff', 6, 325, 3); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.2, fy * 0.1, 10, W, Math.PI * 0.05, Math.PI * 0.45, '#fffae0', t, 326); for (let i = 0; i < 6; i++) sparkle(g, W * (0.1 + i * 0.16), fy + (H - fy) * (0.2 + (i % 3) * 0.2), Math.sin(t * 2 + i * 2) * 1.2 - 0.2, 'rgba(255,255,230,A)'); },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.1, r: W * 2.5, h: '#fffae0', a: 0, s: 0.4}],
  },
  cloudfield: { // 入道雲の野原、雲の羊
    sun: [0.66, 0.06], cast: 0.28, dof: 1, ndof: 2, flare: [0.66, 0.06, '#ffffff'], bloom: 0.28, thr: 238, grade: {mul: ['#ffffff', '#eef4ff'], add: 'rgba(200,220,255,.03)'},
    far(g, W, H, fy) { const R = seeded(331); sky5(g, W, fy, ['#2a6ad0', '#4a8ae0', '#8ab8f0', '#d4e8fa']); glow(g, W * 0.66, fy * 0.06, W * 0.36, 'rgba(255,255,255,.6)');
      for (const [x, y, w, h] of [[0.18, 0.9, 0.36, 3], [0.54, 0.86, 0.44, 4], [0.9, 0.92, 0.3, 3]]) for (let k = 0; k < h; k++) cloud7(g, W * x + (k % 2 ? 6 : -4), fy * (y - k * 0.2), W * w * (1 - k * 0.18), '#fbfcff', '#dde4f2', '#94a4c8', 0.2, 'rgba(255,255,255,.9)');
      sea7(g, W, fy * 0.86, fy, ['#e8eef8', '#ffffff', '#e2e8f4', '#b0bcd8'], 332, 0.2, 3); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#e2e8f4', '#fbfcff', '#d8e0ee', '#8c9aba'], 333, 0.2); },
    near(g, W, H, fy) { cloud7(g, W * 0.02, H * 0.94, W * 0.22, ...CL7.day, 0.2); cloud7(g, W * 0.98, H * 0.96, W * 0.24, ...CL7.day, 0.2); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 4; i++) { const x = ((W * (0.2 + i * 0.27) + t * (3 + i)) % (W + 40)) - 20, y = fy - 4 + (i % 2) * 6; cloud7(g, x, y, W * 0.05, '#ffffff', '#eef2fa', '#c4cce4', 0.2); g.fillStyle = '#4a4450'; g.fillRect(Math.round(x - W * 0.012), Math.round(y - 3), 2, 2); } fog6(g, W, fy * 0.8, fy + 4, t, '#ffffff', 7, 335, 4); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.66, fy * 0.06, 12, W * 1.1, Math.PI * 0.1, Math.PI * 0.9, '#ffffff', t, 336); },
    lights: (W, H, fy) => [{x: W * 0.66, y: fy * 0.06, r: W * 2.5, h: '#ffffff', a: 0, s: 0.4}],
  },
  biplane: { // 高い空、ひこうき雲
    sun: [0.12, 0.2], cast: 0.3, dof: 1, ndof: 2, flare: [0.12, 0.2, '#ffffff'], bloom: 0.28, thr: 238, grade: {mul: ['#eef4ff', '#f6f8ff'], add: 'rgba(160,200,255,.04)'},
    far(g, W, H, fy) { const R = seeded(341); sky5(g, W, fy, ['#0a2a70', '#1a4aa0', '#4a80d0', '#b8d8f8']); glow(g, W * 0.12, fy * 0.2, W * 0.34, 'rgba(255,255,255,.55)');
      for (const [x0, y0, x1, y1] of [[-0.1, 0.5, 0.7, 0.12], [0.3, 0.7, 1.1, 0.32], [0.55, 0.15, 1.1, 0.05]]) { const n = 60; for (let i = 0; i < n; i++) { const u = i / n, x = W * (x0 + (x1 - x0) * u), y = fy * (y0 + (y1 - y0) * u), w = 1 + u * 4; g.fillStyle = `rgba(255,255,255,${(0.15 + u * 0.4).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y - w / 2), Math.ceil(W / n) + 1, Math.round(w)); } plane7(g, W * x1 - 4, fy * y1, 3, '#e8eef8'); }
      sea7(g, W, fy * 0.8, fy, ['#a8c0e0', '#f4f8ff', '#c8d4ea', '#8a9ac0'], 342, -0.6, 5); for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(80,110,90,.5)'; oval(g, R() * W, fy * (0.86 + R() * 0.1), W * 0.03, 2, 'rgba(90,120,100,.45)'); } },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#c8d6ec', '#f6f9ff', '#ccd8ec', '#8494bc'], 343, -0.6); },
    near(g, W, H, fy) { cloud7(g, W * 0.01, H * 0.2, W * 0.2, ...CL7.day, -0.6); },
    dy(g, W, H, fy, t) { const p = (t * 0.05) % 1, x = W * (1.2 - p * 1.5), y = fy * 0.4 + Math.sin(t) * 4; for (let i = 1; i < 20; i++) { g.fillStyle = `rgba(255,255,255,${(0.5 - i * 0.025).toFixed(2)})`; g.fillRect(Math.round(x + i * 4), Math.round(y + 1), 4, 2); } g.fillStyle = '#c8302a'; g.fillRect(Math.round(x - 6), Math.round(y), 12, 3); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x - 2), Math.round(y - 3), 4, 1); g.fillRect(Math.round(x - 2), Math.round(y + 4), 4, 1); g.fillRect(Math.round(x + 5), Math.round(y - 2), 2, 3); fog6(g, W, fy * 0.8, fy + 4, t, '#ffffff', 6, 345, 6); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.12, fy * 0.2, 10, W, -Math.PI * 0.1, Math.PI * 0.4, '#ffffff', t, 346); },
    lights: (W, H, fy) => [{x: W * 0.12, y: fy * 0.2, r: W * 2.5, h: '#ffffff', a: 0, s: 0.4}],
  },
  rainbow: { // 雨あがり、大きな虹、ぬれた雲
    sun: [0.88, 0.22], cast: 0.3, wet: 0.32, dof: 1, ndof: 2, bloom: 0.28, thr: 238, grade: {mul: ['#fffaf0', '#f0f6ff'], add: 'rgba(255,240,220,.03)'},
    far(g, W, H, fy) { const R = seeded(351); sky5(g, W, fy, ['#5a7ab8', '#8aa8d8', '#c8dcf0', '#f2f0e8']); glow(g, W * 0.88, fy * 0.22, W * 0.4, 'rgba(255,248,220,.55)');
      for (const [x, y, w] of [[0.1, 0.16, 0.28], [0.36, 0.08, 0.2]]) cloud7(g, W * x, fy * y, W * w, '#e8ecf4', '#b0b8cc', '#6a7490', 0.6, 'rgba(255,250,230,.6)');
      rainbow7(g, W * 0.46, fy * 0.98, W * 0.4, Math.max(2, W * 0.008), 0.42); rainbow7(g, W * 0.46, fy * 0.98, W * 0.5, Math.max(1, W * 0.004), 0.14);
      sea7(g, W, fy * 0.78, fy, ['#d8e0f0', '#ffffff', '#dce4f2', '#9aa8c8'], 352, 0.6, 5); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#d0dcee', '#f8faff', '#ccd8ec', '#8494ba'], 353, 0.6); const R = seeded(354); for (let k = 0; k < 30; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); oval(g, R() * W, y, 6 + u * 30, 1 + u * 4, 'rgba(160,190,230,.35)'); } },
    near(g, W, H, fy) { for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(200,230,255,.8)'; const R = seeded(355 + k); g.fillRect(Math.round(R() * W), Math.round(R() * H * 0.2), 1, 2); } },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.76, fy + 4, t, '#ffffff', 6, 356, 3); for (let i = 0; i < 12; i++) { const R = seeded(357 + i), x = R() * W, p = (t * 0.4 + R()) % 1; if (p < 0.15) { const y = fy + (H - fy) * R(); g.strokeStyle = `rgba(220,240,255,${(0.6 - p * 4).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 2 + p * 40, 1 + p * 10, 0, 0, Math.PI * 2); g.stroke(); } } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.88, fy * 0.22, 10, W, Math.PI * 0.6, Math.PI * 0.95, '#fff4d8', t, 358); for (let i = 0; i < 7; i++) sparkle(g, W * (0.1 + i * 0.12), fy * (0.5 + Math.sin(i) * 0.2), Math.sin(t * 1.7 + i * 1.3) * 1.3 - 0.3, 'rgba(255,255,255,A)'); },
    lights: (W, H, fy) => [{x: W * 0.88, y: fy * 0.22, r: W * 2.5, h: '#fff4d8', a: 0, s: 0.4}],
  },
  windvalley: { // 雲のがけの間、風のふく谷
    sun: [0.5, 0.02], cast: 0.28, dof: 2, ndof: 3, bloom: 0.28, thr: 238, grade: {mul: ['#f4f8ff', '#e8f0ff'], add: 'rgba(170,210,255,.04)'},
    far(g, W, H, fy) { const R = seeded(361); sky5(g, W, fy, ['#3a6aa8', '#6a98d0', '#a8c8e8', '#dce8f4']);
      for (let L = 0; L < 3; L++) { const c = [['#d8e2f2', '#b8c6e0', '#8a9ac0'], ['#eef2fa', '#c8d2e8', '#8e9cc0'], ['#ffffff', '#dde4f2', '#9aa6c8']][L]; for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = W * (0.5 + s * (0.44 - L * 0.1 + R() * 0.05 + k * 0.006)), y = fy * (1 - k * 0.12); cloud7(g, x, y, W * (0.26 - L * 0.03) * (1 - k * 0.06), c[0], c[1], c[2], -s * 0.6, 'rgba(255,255,255,.6)'); } }
      sea7(g, W, fy * 0.9, fy, ['#c8d4ea', '#ffffff', '#d8e0f0', '#9aa6c8'], 362, 0, 3); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#d6dff0', '#f8faff', '#d2dbee', '#8a98bc'], 363, 0); },
    near(g, W, H, fy) { cloud7(g, W * -0.02, H * 0.7, W * 0.3, ...CL7.day, 0.6); cloud7(g, W * 1.02, H * 0.74, W * 0.3, ...CL7.day, -0.6); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 16; i++) { const R = seeded(364 + i), y = H * R(), sp = 60 + R() * 120, x = ((R() * W + t * sp) % (W + 80)) - 40, l = 10 + R() * 30; g.fillStyle = `rgba(240,248,255,${(0.25 + R() * 0.3).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y + Math.sin(t * 2 + i) * 3), Math.round(l), 1); } for (let i = 0; i < 8; i++) { const R = seeded(380 + i), x = ((R() * W + t * (40 + R() * 40)) % (W + 20)) - 10, y = fy * (0.2 + R() * 0.8) + Math.sin(t * 3 + i) * 8; g.fillStyle = ['#8ac86a', '#f2a0b8', '#f2c440'][i % 3]; g.fillRect(Math.round(x), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, -fy * 0.1, 8, H * 1.2, Math.PI * 0.4, Math.PI * 0.6, '#f4faff', t, 366); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.02, r: W * 2.4, h: '#f4faff', a: 0, s: 0.38}],
  },
  thunder: { // 雷雲の中、いなずまと雨
    key: [0.5, 0.06, '#c8d8ff'], amb: 'rgba(14,16,40,.6)', cast: 0.2, wet: 0.36, dof: 1, ndof: 2, bloom: 0.6, thr: 180, grain: 0.1, grade: {mul: ['#d8dcf0', '#c8cce8'], add: 'rgba(120,140,255,.04)'},
    far(g, W, H, fy) { const R = seeded(371); sky5(g, W, fy, ['#14162a', '#262a48', '#3e4466', '#5a6080']);
      for (let k = 0; k < 7; k++) cloud7(g, W * (k / 6), fy * (0.18 + (k % 3) * 0.14), W * (0.3 + R() * 0.14), '#6a6e90', '#3e4262', '#1e2034', 0, 'rgba(160,170,220,.35)');
      bolt7(g, W * 0.24, fy * 0.2, fy * 0.7, 372, 'rgba(220,230,255,.5)', 1); bolt7(g, W * 0.8, fy * 0.1, fy * 0.6, 373, 'rgba(220,230,255,.4)', 1);
      sea7(g, W, fy * 0.8, fy, ['#2a2e48', '#6a6e90', '#40445e', '#1e2034'], 374, 0, 5); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#3a3e5a', '#6a6e8e', '#44486a', '#1e2036'], 375, 0); },
    near(g, W, H, fy) { cloud7(g, W * 0.02, H * 0.08, W * 0.26, '#4a4e6e', '#2e3250', '#14162a', 0); cloud7(g, W * 0.98, H * 0.06, W * 0.26, '#4a4e6e', '#2e3250', '#14162a', 0); },
    dy(g, W, H, fy, t) { g.strokeStyle = 'rgba(170,190,240,.35)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 70; i++) { const R = seeded(376 + i), x = R() * W, y = ((R() * H + t * (260 + R() * 80)) % (H + 20)) - 10; g.moveTo(x, y); g.lineTo(x - 3, y + 9); } g.stroke(); fog6(g, W, fy * 0.8, fy + 4, t, '#8a90c0', 6, 377, 5); },
    fx(g, W, H, fy, t) { const c = Math.floor(t / 2.6), f = t % 2.6; if (f < 0.24) { const R = seeded(378 + c), x = W * (0.15 + R() * 0.7), a = f < 0.06 || (f > 0.12 && f < 0.18) ? 1 : 0.35; bolt7(g, x, -4, fy * 1.02, 379 + c, `rgba(240,245,255,${a})`, 2); bolt7(g, x, -4, fy * 1.02, 379 + c, `rgba(180,200,255,${a * 0.5})`, 5); g.fillStyle = `rgba(200,210,255,${(a * 0.22).toFixed(2)})`; g.fillRect(0, 0, W, H); } },
    lights: (W, H, fy, t) => { const f = t % 2.6, s = f < 0.24 ? 0.9 : 0.15; return [{x: W * 0.5, y: fy * 0.1, r: W * 1.6, h: '#c8d8ff', a: 0.03, s}, {x: W * 0.5, y: fy, r: W * 0.6, h: '#a8b8ff', a: 0.04, s: 0.3}]; },
  },
  milkyway: { // 夜、天の川がうつる星の湖
    key: [0.5, 0.2, '#e0e4ff'], amb: 'rgba(10,12,34,.45)', cast: 0.15, wet: 0.5, dof: 1, ndof: 2, bloom: 0.55, thr: 170, grade: {mul: ['#e8e8ff', '#e0e4ff'], add: 'rgba(160,150,255,.05)'},
    far(g, W, H, fy) { const R = seeded(381), hy = Math.round(fy * 0.84); sky5(g, W, hy + 2, ['#040616', '#0c1030', '#1c2050', '#2e2a5a']); stars7(g, W, hy, 900, 382);
      for (let k = 0; k < 600; k++) { const u = R(), x = W * (-0.05 + u * 1.1), y = fy * (0.82 - u * 0.78) + (R() + R() + R() - 1.5) * fy * 0.1; g.fillStyle = `rgba(255,${235 + (R() * 20 | 0)},255,${(0.3 + R() * 0.6).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } for (let k = 0; k < 8; k++) { const u = R(); oval(g, W * (-0.05 + u * 1.1), fy * (0.82 - u * 0.78), W * 0.04, 2, 'rgba(10,8,30,.5)'); }
      for (const [x, w] of [[0.1, 0.24], [0.86, 0.3]]) cloud7(g, W * x, hy, W * w, '#4a4e88', '#2a2e60', '#14163a', 0, 'rgba(180,180,255,.4)');
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#141a40', '#1e2450']); g.fillRect(0, hy, W, fy - hy); stars7(g, W, fy - hy, 120, 383); },
    mid(g, W, H, fy) { const R = seeded(384); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#121838', '#1a2048', '#222856']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 700; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); g.fillStyle = `rgba(230,230,255,${(0.2 + R() * 0.5).toFixed(2)})`; g.fillRect(Math.round(R() * W), Math.round(y), 1 + Math.round(u), 1); }
      g.save(); g.translate(W * 0.5, fy + (H - fy) * 0.5); g.rotate(0.5); g.scale(1, 0.4); for (let k = 0; k < 6; k++) glow(g, (k - 2.5) * W * 0.15, 0, W * 0.14, 'rgba(180,170,255,.08)'); g.restore();
      for (let k = 0; k < 10; k++) { const y = fy + (H - fy) * (k / 10) ** 1.3; g.fillStyle = 'rgba(160,170,240,.08)'; g.fillRect(0, Math.round(y), W, 1); }
      for (const s of [-1, 1]) floor7(g, W * 0.3, H, H - (H - fy) * 0.14, ['#1a1e48', '#3a3e78', '#262a5a', '#10122e'], 385 + s, 0); },
    near(g, W, H, fy) { for (const [x, y] of [[0.04, 0.9], [0.95, 0.88]]) for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#1a2a24' : '#24382e'; g.fillRect(Math.round(W * x + k * 2), Math.round(H * (y - k * 0.04)), 2, Math.round(H * 0.3)); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 18; i++) { const R = seeded(386 + i), x = R() * W, y = fy * (0.3 + R() * 0.7) + Math.sin(t * (0.8 + R()) + i) * 6, b = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); g.fillStyle = `rgba(200,255,170,${(b * 0.9).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } const c = Math.floor(t / 4), f = (t % 4) / 0.7; if (f < 1) { const R = seeded(387 + c), x = W * (0.2 + R() * 0.6), y = fy * (0.06 + R() * 0.2); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,255,255,${((1 - i / 12) * (1 - f)).toFixed(2)})`; g.fillRect(Math.round(x + f * W * 0.2 - i * 2), Math.round(y + f * fy * 0.12 - i), 2, 1); } } },
    fx(g, W, H, fy, t) { for (let k = 0; k < 26; k++) { const u = k / 25, x = W * (-0.05 + u * 1.1), y = fy * (0.82 - u * 0.78) + Math.sin(k * 1.9) * fy * 0.03; glow(g, x, y, W * (0.05 + 0.03 * Math.sin(k * 2.3) ** 2), `rgba(150,130,255,${(0.09 + 0.025 * Math.sin(t * 0.5 + k)).toFixed(3)})`); } for (let i = 0; i < 10; i++) sparkle(g, W * seeded(390 + i)(), fy * seeded(391 + i)() * 0.8, Math.sin(t * 1.4 + i * 1.9) * 1.3 - 0.4, 'rgba(255,255,255,A)'); motes(g, W, H, t, 16, 392, 'rgba(210,220,255,.6)', 0, W, fy * 0.4, H); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.4, r: W * 1.4, h: '#c8c8ff', a: 0.05, s: 0.6}, {x: W * 0.5, y: fy + (H - fy) * 0.5, r: W * 0.8, h: '#a8b0ff', a: 0.04, s: 0.3}],
  },
  skycastle: { // 雲の上の城：金色の夕日（じゃんけんの王）
    sun: [0.82, 0.36], cast: 0.5, dof: 1, ndof: 2, flare: [0.82, 0.36, '#ffc070'], bloom: 0.28, thr: 238, grade: {mul: ['#fff0dc', '#ffe8e0'], add: 'rgba(255,170,90,.06)'},
    far(g, W, H, fy) { const R = seeded(395); sky5(g, W, fy, ['#3a2a6a', '#8a4a7a', '#e8806a', '#ffd08a']); stars7(g, W, fy * 0.2, 40, 396); glow(g, W * 0.82, fy * 0.36, W * 0.55, 'rgba(255,190,110,.6)'); oval(g, W * 0.82, fy * 0.36, W * 0.04, W * 0.04, '#fff0c8');
      for (const [x, y, w] of [[0.14, 0.2, 0.26], [0.5, 0.12, 0.2], [0.9, 0.62, 0.22]]) cloud7(g, W * x, fy * y, W * w, ...CL7.gold, 0.7, 'rgba(255,220,150,.8)');
      cloud7(g, W * 0.44, fy * 0.86, W * 0.5, ...CL7.gold, 0.7, 'rgba(255,220,150,.8)'); castle7(g, W * 0.44, fy * 0.78, W * 0.36, fy * 0.5, '#e4d0dc', '#5a4a8a', '#f2c440');
      for (let k = 0; k < 3; k++) { const x = W * (0.3 + k * 0.14), y = fy * (0.78 - 0.5 - 0.06); glow(g, x, y, W * 0.03, 'rgba(255,220,130,.5)'); }
      sea7(g, W, fy * 0.82, fy, ['#c88a9a', '#fff2d0', '#f2c0a0', '#a87a90'], 397, 0.7, 5); },
    mid(g, W, H, fy) { floor7(g, W, H, fy, ['#e8bcae', '#fff0d4', '#e2b49c', '#94708c'], 398, 0.7); const R = seeded(399);
      const pw = y => W * (0.14 + (y - fy) / (H - fy) * 0.36); for (let y = fy; y < H; y++) { const w = pw(y); g.fillStyle = (y % 6 < 1) ? 'rgba(180,120,60,.4)' : 'rgba(255,220,150,.38)'; g.fillRect(Math.round(W / 2 - w / 2), y, Math.round(w), 1); } },
    near(g, W, H, fy) { cloud7(g, W * 0.02, H * 0.9, W * 0.26, ...CL7.gold, 0.7); cloud7(g, W * 0.98, H * 0.92, W * 0.24, ...CL7.gold, 0.7); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.8, fy + 4, t, '#ffe0c0', 8, 400, 3); for (let i = 0; i < 2; i++) { const p = (t * 0.02 + i / 2) % 1, x = W * (1.1 - p * 1.25), y = fy * (0.3 + i * 0.1), w = Math.sin(t * 6 + i) > 0 ? 1 : 0; g.fillStyle = '#3a2a3a'; g.fillRect(Math.round(x - 3), Math.round(y - w), 3, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 3, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.82, fy * 0.36, 16, W * 1.2, Math.PI * 0.6, Math.PI * 1.25, '#ffd090', t, 401); motes(g, W, H, t, 26, 402, 'rgba(255,230,170,.75)', 0, W, fy * 0.4, H); for (let i = 0; i < 4; i++) sparkle(g, W * (0.38 + i * 0.04), fy * 0.3, Math.sin(t * 2 + i * 2) * 1.4 - 0.3, 'rgba(255,240,180,A)'); },
    lights: (W, H, fy) => [{x: W * 0.82, y: fy * 0.36, r: W * 2.5, h: '#ffc070', a: 0, s: 0.42}],
  },
};
Object.assign(BG3, BG7);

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
  {foe: 'cat', name: '台所のネコ', bg: 'kitchen', hp: 18, atk: 4, ai: {w: [1, 1, 8]}, item: ['onigiri', 2],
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
const CH3 = [
  {foe: 'signal', name: '交差点の信号機', bg: 'crossing', hp: 200, atk: 26, ai: {seq: ['paper', 'paper', 'scissors', 'rock']},
    before: [['信号機', 'ピッ、ピッ。とまれ！　ここから先は、おれがゆるすまで渡れないぞ'], ['勇者', '街だ……！　車も人も、こんなにたくさん'], ['信号機', 'あお、あお、きいろ、あか。おれのリズムは、朝から晩まで、くずれない']],
    mid: ['信号機', 'あお、あお……。ど、どうして、おれのリズムがわかるんだ'],
    after: [['信号機', '……青だ。渡ってよし'], ['信号機', 'この交差点も、昔はもっと人が渡ったんだがなあ'], ['勇者', '昔は？'], ['信号機', '商店街へ行ってみな。わかるさ']], lose: ['信号機', '赤だ。出なおしてこい']},
  {foe: 'maneki', name: '商店街の招き猫', bg: 'arcade', hp: 220, atk: 27, ai: {repeat: 0.85},
    before: [['招き猫', 'おいでおいで……おいでおいで……'], ['勇者', 'シャッターばっかりだ。お店、しまってるの？'], ['招き猫', 'わしは、50年、同じ手で、まねきつづけておる。客がこなくなっても、この手はおろさん']],
    mid: ['招き猫', 'おいで……おいで……。手が、しびれてきたわい'],
    after: [['招き猫', 'ふう……。ひさしぶりに、手をおろしたわい'], ['招き猫', '駅のむこうに、大きなショッピングモールができてな。みんな、そっちへ行ってしもうた'], ['勇者', 'それで、シャッターが……'], ['招き猫', 'それでも、わしはまねく。いつか、だれかが帰ってくるまでな']], lose: ['招き猫', 'おいでおいで。また、おいで']},
  {foe: 'vending', name: '路地裏の自販機', bg: 'alley', hp: 240, atk: 28, ai: {serve: 0.8}, item: ['gyunyu', 2],
    before: [['自販機', 'いらっしゃいませ。……おや、こんな夜に、お客さんとは'], ['勇者', 'しゃべった！'], ['自販機', 'いつもの、でいいかい？　毎晩おなじボタンをおしてくれるお客さんが、いちばん好きなんだ']],
    mid: ['自販機', 'おや、また、そのボタン。うれしいねえ……ガコン'],
    after: [['自販機', 'ピピピピ……あたり！　もう一本！'], ['自販機', '牛乳だ。もっていきな'], ['自販機', 'むかしは、商店街の帰りに、みんなここで一本買っていったんだよ'], ['勇者', 'また、だれか来るといいね'], ['自販機', 'ありがとうございました。……またのおこしを']], lose: ['自販機', 'ただいま、つり銭切れです']},
  {foe: 'hato', name: '公園のハト', bg: 'park', hp: 255, atk: 29, ai: {w: [1, 6, 1]},
    before: [['ハト', 'ポッポー。パンくず、もってない？'], ['勇者', 'もってないよ'], ['ハト', 'じゃあ、このクチバシで、つまんで、つまんで、つまみだしてやる！']],
    mid: ['ハト', 'ポッ……ポッ……。つまむの、つかれた'],
    after: [['ハト', 'ポッポー……まいった'], ['ハト', '前は、ベンチのおじいさんが、毎朝パンをくれたんだ'], ['ハト', 'いまは、みんなモールのフードコートさ。ポッポー']], lose: ['ハト', 'ポッポー。パンくずもってきたら、また遊んでやる']},
  {foe: 'singer', name: '駅前のミュージシャン', bg: 'station', hp: 270, atk: 30, ai: {seq: ['paper', 'scissors', 'scissors']},
    before: [['ミュージシャン', 'ワン、ツー、スリー。ワン、ツー、スリー……'], ['勇者', 'だれも、止まって聞いてないね'], ['ミュージシャン', 'いいんだ。ぼくの歌は、ぜんぶワルツ。ぱっとひらいて、きざんで、きざむ']],
    mid: ['ミュージシャン', 'ワン、ツー、スリー……。きみ、リズム、わかってるね'],
    after: [['ミュージシャン', 'まけたよ。……でも、うれしいな'], ['ミュージシャン', 'この駅前で3年うたって、足を止めてくれたのは、きみがはじめてだ'], ['勇者', 'いい歌だったよ'], ['ミュージシャン', '……ありがとう。もう少しだけ、ここでうたってみる']], lose: ['ミュージシャン', 'アンコール、まってるよ']},
  {foe: 'police', name: '交番のおまわりさん', bg: 'koban', hp: 290, atk: 31, ai: {counter: 0.75},
    before: [['おまわりさん', 'こらこら、そこのきみ。ずいぶん暴れているそうだね'], ['勇者', 'じゃんけんしてるだけです！'], ['おまわりさん', 'ふむ。きみが、さっき出した手。本官は、ぜんぶ見ているよ']],
    mid: ['おまわりさん', 'む……？　本官の読みが、読まれている……？'],
    after: [['おまわりさん', 'まいった。きみは悪い子じゃなさそうだ'], ['おまわりさん', 'ところで、赤い風船をもった女の子を見なかったかい？　広場で、迷子になっているらしいんだ'], ['勇者', 'さがしてみます！']], lose: ['おまわりさん', 'はい、きょうは、もう帰りなさい']},
  {foe: 'taisho', name: 'ラーメン屋の大将', bg: 'ramen', hp: 310, atk: 32, ai: {w: [6, 1, 1], late: {next: 0.8}}, item: ['onigiri', 2],
    before: [['大将', 'へい、らっしゃい！　……って、客じゃねえのか'], ['勇者', 'いいにおい……'], ['大将', 'この手で、40年、めんを、にぎって、こねてきたんだ。にぎりこぶしなら、だれにも負けねえ']],
    mid: ['大将', 'ずるっ……。つぎの一杯は、さっきの一杯をこえなきゃならねえ'],
    after: [['大将', 'くっ……のびちまった'], ['大将', 'ほら、まかないのおにぎりだ。もっていけ'], ['大将', 'モールができてから、客は半分だ。……看板犬でもいりゃ、ちっとはちがうかもしれねえな']], lose: ['大将', 'へい、おまち！　……また来な']},
  {foe: 'maigo', name: '迷子の女の子', bg: 'plaza', hp: 300, atk: 31, ai: {copy: 0.7},
    before: [['女の子', 'ひっく……ママ、どこ……'], ['勇者', 'だいじょうぶ？　いっしょに、さがそう'], ['女の子', 'じゃあ、じゃんけん！　おにいちゃんと、おなじの、だす！']],
    mid: ['女の子', 'えへへ。また、おなじの、だした！'],
    after: [['女の子', 'まけちゃった。……でも、なきやんだよ'], ['女の子', 'あ！　ママだ！'], ['勇者', 'よかった……'], ['女の子', 'おにいちゃん、ありがと。この風船、あげたいけど……やっぱり、あげない！']], lose: ['女の子', 'わーい、かった！　もういっかい！']},
  {foe: 'norainu', name: '夕暮れの野良犬', bg: 'river', hp: 340, atk: 33, ai: {counter: 0.6, late: {repeat: 0.85}},
    before: [['野良犬', 'ガルルル……。ここは、おれの場所だ'], ['勇者', 'ずっと、ここにいるの？'], ['野良犬', 'おまえの、さっきの手。においで、わかるぞ']],
    mid: ['野良犬', '……くぅん。おれは、ずっと、ここで、おなじように、まってるんだ'],
    after: [['野良犬', 'くぅん……'], ['野良犬', '飼い主は、春に引っこしていった。この河原で、まってろって言われた気がしてな'], ['勇者', '……ラーメン屋の大将が、看板犬をさがしてたよ'], ['野良犬', '……ラーメン屋？'], ['野良犬', 'においは、悪くねえな。……行ってみるか']], lose: ['野良犬', 'ガウッ。ここは、おれの場所だ']},
  {foe: 'owner', name: 'モールのオーナー', bg: 'mall', hp: 420, atk: 36, ai: {w: [1, 2, 6], late: {counter: 0.8}}, item: ['makura', 2], boss: true,
    before: [['オーナー', 'ようこそ、わたしのショッピングモールへ'], ['勇者', '商店街の人たち、みんな、こまってるよ'], ['オーナー', '商売は勝ち負けだよ、きみ。わたしは、この札束で、パーンと、なんでも買ってきた']],
    mid: ['オーナー', 'ふむ……。商売は、相手がさっき出した手を、読むものだよ'],
    after: [['オーナー', 'ば、ばかな……。このわたしが'], ['勇者', '商店街のラーメン屋、知ってる？'], ['オーナー', '……知っているとも。子どものころ、毎週、父と食べに行った'], ['オーナー', '大将は、こわい顔で、チャーシューを1枚おまけしてくれた'], ['オーナー', '……いつから、勝ち負けばかり見ていたんだろうな'], ['オーナー', '今度の日曜、商店街でお祭りをやろう。うちのお客さんを、商店街へ案内するよ'], ['オーナー', 'それと、きみ。この街の地下には、古い洞窟があるらしい。行くなら、気をつけたまえ']], lose: ['オーナー', 'またのご来店を']},
];
// 第4章 洞窟（街の地下。40年まよっている探検家と、出口を守る竜）
const CH4 = [
  {foe: 'koumori', name: '入り口のコウモリ', bg: 'entrance', hp: 430, atk: 35, ai: {w: [1, 1, 6]},
    before: [['勇者', 'ここが、モールのオーナーが言ってた洞窟……。つめたい風だ'], ['コウモリ', 'キキッ。あかりを持ってくるな、まぶしいだろ'], ['コウモリ', 'この入り口は、おれたちの家だ。つばさをバサッとひろげて、追いかえしてやる！']],
    mid: ['コウモリ', 'バサッ、バサッ……。つばさが、つかれてきた'],
    after: [['コウモリ', 'キキ……まいった。奥へ行くなら、足もとに気をつけな'], ['コウモリ', 'ずっと奥に、あかりをつけたまま帰ってこない人間がいる'], ['勇者', '人が？　この洞窟に？'], ['コウモリ', 'もう、ずいぶん長いことな']], lose: ['コウモリ', 'キキッ、まぶしいのは、もうごめんだ']},
  {foe: 'kinoko', name: '光るキノコ', bg: 'grotto', hp: 450, atk: 36, ai: {seq: ['rock', 'paper', 'paper']},
    before: [['勇者', 'うわあ……キノコが光ってる'], ['キノコ', 'ぽわん。ここは、日の光がとどかない広間。わたしたちが、かわりに光るの'], ['キノコ', 'つぼんで、ひらいて、ひらいて。つぼんで、ひらいて、ひらいて。ずっと、そうやって光ってきたの']],
    mid: ['キノコ', 'ぽわ……。わたしの光りかた、おぼえちゃった？'],
    after: [['キノコ', 'ぽわん……。強いのね'], ['キノコ', 'ねえ、外には、もっと明るい光があるって、ほんと？'], ['勇者', 'お日さまっていうんだ。まぶしくて、あったかい'], ['キノコ', 'いいなあ。わたし、ここで光るのも、きらいじゃないけど']], lose: ['キノコ', 'ぽわん。また光りに来てね']},
  {foe: 'mogura', name: '穴ほりモグラ', bg: 'tunnel', hp: 470, atk: 37, ai: {stay: 0.8}, item: ['gyunyu', 2],
    before: [['モグラ', 'ほりほり、ほりほり。だれだい、おいらのトンネルに'], ['勇者', '奥へ行きたいんだ'], ['モグラ', 'いいかい、うまく掘れた道は、もういちど掘る。かたい岩にぶつかったら、すぐべつの道。これが、モグラのやりかただ']],
    mid: ['モグラ', 'あれっ、こっちの道は、かたいぞ……ほりなおし！'],
    after: [['モグラ', 'ほりほり……まいった。牛乳でものんで、ひと休みしな'], ['モグラ', 'この先の古い線路は、むかし人間が石をほっていたあとさ'], ['モグラ', 'みんな、とつぜんいなくなっちまった。トロッコだけ、おいてけぼりで']], lose: ['モグラ', 'ほりなおして、おいで']},
  {foe: 'shonyu', name: 'しずくの鍾乳石', bg: 'drips', hp: 490, atk: 37, ai: {repeat: 0.85},
    before: [['鍾乳石', 'ぽたり……ぽたり……'], ['勇者', '石が、しゃべった'], ['鍾乳石', 'わしは、千年、同じしずくを落として、ここまで大きくなった。同じことを、同じように。それが、わしじゃ']],
    mid: ['鍾乳石', 'ぽたり……。まだ、まだ同じしずくを落とすぞ'],
    after: [['鍾乳石', 'ぽたり……。千年で、はじめて、しずくが止まった'], ['鍾乳石', 'あの探検家も、よく、このしずくで水をくんでいった'], ['勇者', '探検家？'], ['鍾乳石', '竜をさがしておる、と言っておった。もう、ずっと前のことじゃ']], lose: ['鍾乳石', 'ぽたり……。また千年後に']},
  {foe: 'mimic', name: '宝箱のミミック', bg: 'treasure', hp: 510, atk: 38, ai: {copy: 0.8}, item: ['onigiri', 2],
    before: [['勇者', '宝箱だ！　金貨もいっぱい'], ['ミミック', 'ガバッ！　ひっかかったな'], ['ミミック', 'おれは、来たやつのまねをするのがとくいでね。きみがやること、そっくりそのまま、やりかえしてやる']],
    mid: ['ミミック', 'ガチガチ……。なんで、まねしてるのに、勝てないんだ'],
    after: [['ミミック', 'ガ……まいった。ほら、中身だ。おにぎりしか入ってないけどな'], ['ミミック', 'ここの金貨、ほんとは、ぜんぶ、おもちゃのメダルなんだ'], ['勇者', 'えっ'], ['ミミック', 'むかし、ここで遊んでた子どもたちが、宝物ごっこでおいていったのさ。みんな大人になって、来なくなった'], ['ミミック', 'おれは、それでも、この宝を守ってる']], lose: ['ミミック', 'ガバッ。またおいで']},
  {foe: 'nushi', name: '地底湖のヌシ', bg: 'lake', hp: 530, atk: 39, ai: {counter: 0.8},
    before: [['ヌシ', '……だれじゃ。水がゆれておる'], ['勇者', '真っ白なさかな……？'], ['ヌシ', 'わしには目がない。生まれてから、一度も光を見たことがない。じゃが、水のゆれで、おまえが今なにをしたか、ぜんぶわかる']],
    mid: ['ヌシ', '……ほう。さっきのゆれと、ちがう'],
    after: [['ヌシ', '……みごとじゃ'], ['ヌシ', 'のう、光とは、どんなものじゃ'], ['勇者', 'えっと……あったかくて、色がいっぱいあって……'], ['ヌシ', 'あったかい、か。それなら、わしも知っておる。おまえのあかりが近づくと、水が少しだけ、あったかくなる']], lose: ['ヌシ', '水がしずまるまで、待つがよい']},
  {foe: 'torokko', name: '廃坑のトロッコ', bg: 'mine', hp: 555, atk: 40, ai: {seq: ['rock', 'scissors', 'scissors', 'paper']},
    before: [['トロッコ', 'ゴトン……ガタン……'], ['勇者', 'トロッコが、ひとりで動いてる！'], ['トロッコ', 'グーンと出て、チョン、チョンと曲がって、パーッとくだる。毎日同じ線路を、ずっと走ってきた。もう、だれものせないのに']],
    mid: ['トロッコ', 'ガタン……。カーブのたびに、読まれてる……'],
    after: [['トロッコ', 'キキーッ……。ひさしぶりに、止まったよ'], ['トロッコ', 'ここで働いてた人たちは、石がとれなくなって、みんな街へ帰っていった'], ['トロッコ', 'それからは、あの探検家だけが、ときどき、おれに乗ってくれた'], ['勇者', 'その人、どこにいるの？'], ['トロッコ', 'この先の、テントさ']], lose: ['トロッコ', 'ゴトン。乗りおくれたね']},
  {foe: 'tanken', name: 'まよった探検家', bg: 'camp', hp: 580, atk: 41, ai: {serve: 0.75, late: {stay: 0.8}}, item: ['makura', 1],
    before: [['探検家', 'おお……人だ。人間だ！'], ['探検家', 'わしは、この洞窟に竜がいると聞いて、もぐってきた。……かれこれ、40年になる'], ['勇者', '40年も！？'], ['探検家', 'ひさしぶりの人間じゃ。うれしくて、ついつい、きみに合わせてしまいそうじゃよ。さあ、ひと勝負']],
    mid: ['探検家', 'いかん、いかん。ここからは本気じゃ。うまくいった手は、かえんぞ'],
    after: [['探検家', 'まいった。強いのう'], ['探検家', 'これを見てくれ。娘の写真じゃ。出てきたとき、まだ3つじゃった'], ['勇者', '帰らないの？'], ['探検家', '……帰る道を、とっくに忘れてしもうた。それに、竜をひと目見るまではと、意地をはって'], ['探検家', 'このまくらを持っていけ。竜は、水晶の広間の、さらに奥じゃ'], ['勇者', '竜に会えたら、いっしょに帰ろう']], lose: ['探検家', 'あせるな。わしなんか、40年じゃ']},
  {foe: 'golem', name: '水晶の番人', bg: 'crystal', hp: 610, atk: 42, ai: {w: [6, 1, 1], late: {counter: 0.8}},
    before: [['番人', 'ゴゴゴ……。この先は、竜のねむる場所'], ['勇者', '水晶でできた……ゴーレム！'], ['番人', 'わたしのこぶしは、水晶よりかたい。にぎったまま、千年、ここを守ってきた']],
    mid: ['番人', 'ゴゴ……。水晶は、おまえのさっきの手を、うつしているぞ'],
    after: [['番人', 'ゴ……ゴゴ……。通るがよい'], ['番人', '竜は、ずっと、ひとりで出口を守っている'], ['勇者', '出口？'], ['番人', 'この洞窟の、ほんとうの出口だ。その先には、海がある']], lose: ['番人', 'ゴゴゴ……。出なおせ']},
  {foe: 'ryu', name: '地底の竜', bg: 'lair', hp: 730, atk: 45, ai: {stay: 0.8, late: {next: 0.8}}, item: ['onigiri', 3], boss: true,
    before: [['竜', '……グルルル。ひさしぶりに、においのちがう客が来た'], ['勇者', 'ほんとうに、竜がいた……！'], ['竜', 'わしは、うまくいった炎は、もういちど吐く。しくじったら、すぐにやりかたをかえる。千年、そうやって勝ってきた']],
    mid: ['竜', 'グル……。ならば、わしも、ひとつずつ、ずらしていこう'],
    after: [['竜', '……みごとだ。人間に負けるのは、はじめてだ'], ['勇者', 'ねえ、ここに、40年、あなたをさがしてる人がいるんだ'], ['竜', 'あの、あかりの男か。知っておる。毎晩、テントで歌っておるのが、ここまで聞こえてくる'], ['竜', 'わしは、人がこわくて、ずっとかくれておった。……会ってやらねばな'], ['竜', 'うしろの岩をどかせば、海へ出る。あの男をつれて、外へ帰るがよい'], ['勇者', '海……！']], lose: ['竜', 'グルル……。また来い']},
];
const CH5 = [
  {foe: 'kani', name: '浜辺のカニ', bg: 'beach', hp: 750, atk: 46, ai: {w: [1, 9, 1]},
    before: [['探検家', '海じゃ……。40年ぶりの、お日さまじゃ'], ['探検家', 'わしは、娘に会いに帰る。きみのおかげじゃ。ありがとう'], ['勇者', '元気でね！'], ['カニ', 'チョキチョキ。ちょっと待った。この浜を通るなら、おいらと勝負だ'], ['カニ', '見ろ、このりっぱなハサミ。おいらの自慢は、これひとつ']],
    mid: ['カニ', 'チョキ……チョキ……。ハサミばっかり、見られてる'],
    after: [['カニ', 'ブクブク……まいった'], ['カニ', 'あのおじさん、浜で泣いてたぞ。うれしいときも、人間は泣くんだな'], ['カニ', '港のほうへ行ってみな。でっかい船が、いっぱいとまってる']], lose: ['カニ', 'チョキン。出なおしな']},
  {foe: 'kamome', name: '港のカモメ', bg: 'harbor', hp: 785, atk: 47, ai: {seq: ['paper', 'paper', 'rock']},
    before: [['カモメ', 'ミャア。そのおにぎり、いいにおい'], ['勇者', 'あげないよ'], ['カモメ', 'じゃあ勝負。ひろげて、ひろげて、ぎゅっとたたむ。これが、カモメの飛びかた']],
    mid: ['カモメ', 'ミャ……。羽のたたみかた、見られちゃった'],
    after: [['カモメ', 'ミャア……。負けた。おにぎりは、あきらめる'], ['カモメ', 'ねえ知ってる？　ずっと東の大きな港に、日本じゅうのじゃんけん自慢が集まるんだって'], ['勇者', '日本じゅうの……！'], ['カモメ', '海をこえていくなら、磯のほうから、潮にのるといいよ']], lose: ['カモメ', 'ミャア。おにぎり、いただき']},
  {foe: 'yadokari', name: '磯のヤドカリ', bg: 'tidepool', hp: 810, atk: 47, ai: {stay: 0.8}, item: ['gyunyu', 2],
    before: [['ヤドカリ', 'あっ、のぞかないで。おひっこしの、とちゅうなんだ'], ['ヤドカリ', 'ぼくはね、ぴったりの貝は、ずっと使う。合わなかったら、すぐ、ひっこし'], ['勇者', 'その貝、ちょっと大きくない？'], ['ヤドカリ', 'う、うるさいな。勝負だ！']],
    mid: ['ヤドカリ', 'あれれ。この手、合わないかも……ひっこし！'],
    after: [['ヤドカリ', 'まいった……。この貝ね、ほんとうは、おじいちゃんの貝なんだ'], ['ヤドカリ', '大きすぎるけど、まだ、ひっこしたくない'], ['勇者', 'いつか、ぴったりになるよ'], ['ヤドカリ', '……うん。牛乳、あげる。夕方の浜に、すごく年をとったウミガメが来るよ']], lose: ['ヤドカリ', 'ふう。ひっこしは、またこんど']},
  {foe: 'umigame', name: '年老いたウミガメ', bg: 'sunset', hp: 835, atk: 48, ai: {repeat: 0.9},
    before: [['ウミガメ', '……ほう。こんな時間に、子どもがひとり'], ['ウミガメ', 'わしは、100年、この浜に来ておる。同じ浜に、同じように。同じことを、同じように'], ['勇者', '海をこえたいんだ。東の、大きな港まで'], ['ウミガメ', 'ならば、海の底の道がちかい。わしに勝てたら、背中にのせてやろう']],
    mid: ['ウミガメ', 'ほっほ。年よりは、なかなか、かわらんよ'],
    after: [['ウミガメ', 'ほっほっほ。100年で、いちばん強い子じゃ'], ['ウミガメ', '息は、わしのこうらにつかまっておれば、だいじょうぶ。さあ、もぐるぞ'], ['勇者', 'え、もぐるの！？']], lose: ['ウミガメ', 'ほっほ。また夕方に、おいで']},
  {foe: 'kurage', name: 'クラゲの群れ', bg: 'shallows', hp: 860, atk: 48, ai: {copy: 0.8}, item: ['onigiri', 2],
    before: [['勇者', 'うわあ……海の中って、こんなに明るいんだ'], ['クラゲ', 'ゆら、ゆら。おきゃくさん'], ['クラゲ', 'わたしたちには、形がないの。だから、まねっこ。あなたがさっき出したのと、同じ形になるの']],
    mid: ['クラゲ', 'ゆら……。まねしたのに、負けちゃう'],
    after: [['クラゲ', 'ゆらゆら……。あなたの形、すてきね'], ['クラゲ', 'わたしたちも、いつか、自分の形が見つかるかしら'], ['勇者', 'そのゆらゆらが、きみたちの形だと思うよ'], ['クラゲ', '……ゆら。おにぎり、どうぞ。この先に、こわい船があるの。気をつけて']], lose: ['クラゲ', 'ゆら、ゆら。またね']},
  {foe: 'gaikotsu', name: '沈没船の船長', bg: 'wreck', hp: 885, atk: 49, ai: {serve: 0.75, late: {counter: 0.8}},
    before: [['船長', 'カタ、カタ……。おお、船員か！　ようやく、もどったか'], ['勇者', 'ちがうよ。ぼくは、通りがかり'], ['船長', '……そうか。わしは、200年、ここで船員を待っておる。客人には、まず勝たせてやるのが、海の男の礼儀よ']],
    mid: ['船長', '礼儀は、ここまでだ。おぬしの、さっきの手。それを打ちくだく'],
    after: [['船長', 'カタ……。みごとな腕だ'], ['船長', '嵐の夜だった。わしは、船員たちをボートにのせて、ひとり船にのこった'], ['勇者', 'みんな、たすかったんだね'], ['船長', '……そうか。だから、だれも、もどってこなかったのか。たすかったから'], ['船長', 'ようやく、ねむれそうだ。深いところは暗い。あかりの魚に、会ってゆけ']], lose: ['船長', 'カタカタ。まだまだ、船には乗せられん']},
  {foe: 'ankou', name: 'チョウチンアンコウ', bg: 'deep', hp: 910, atk: 50, ai: {next: 0.8},
    before: [['勇者', 'まっくらだ……。お守りの貝が、ちょっとだけ光ってる'], ['アンコウ', 'ふふ。小さな光。わたしの光のほうが、きれいでしょう'], ['アンコウ', 'わたしは、毎日、きのうの自分の光に勝つの。ひとつ前のわたしより、ほんの少し強く']],
    mid: ['アンコウ', 'あら……。わたしの光りかた、読まれてる？'],
    after: [['アンコウ', 'ふう……。まけたわ'], ['アンコウ', 'この光にね、みんな寄ってくるの。食べられるとも知らないで。だから、ほめられたことなんて、なかった'], ['勇者', 'でも、ほんとにきれいだよ'], ['アンコウ', '……ふふ。上へおいき。明るい海で、イルカが待ってる']], lose: ['アンコウ', 'ふふ。暗いところは、わたしの勝ち']},
  {foe: 'iruka', name: 'イルカ', bg: 'open', hp: 940, atk: 50, ai: {counter: 0.8}, item: ['makura', 1],
    before: [['勇者', 'ぷはっ！　海の上だ！　船に、ひろってもらえた'], ['イルカ', 'キュイ！　ねえねえ、遊ぼう！'], ['イルカ', 'ぼく、目がいいんだ。きみがさっき出した手、ちゃんと見てたよ。それに勝つ手で、はねるんだ']],
    mid: ['イルカ', 'キュ……。見てたのに、先に読まれた！'],
    after: [['イルカ', 'キュイー！　たのしかった！'], ['イルカ', 'この船、灯台の岬に向かってるよ。灯台のおばあちゃんは、ぼくの友だち'], ['イルカ', 'まくら、あげる。船の上で、ひと休みしなよ']], lose: ['イルカ', 'キュイ！　またあそぼ！']},
  {foe: 'todai', name: '灯台守のおばあさん', bg: 'lighthouse', hp: 965, atk: 51, ai: {seq: ['rock', 'rock', 'paper', 'scissors']},
    before: [['おばあさん', 'おや、イルカの坊やが言ってた子だね'], ['おばあさん', '灯台の光は、合図なの。にぎって、にぎって、ひらいて、きる。船乗りなら、みんな知ってる'], ['おばあさん', 'あたしは、じいさんが死んでから、ひとりでこの光を守ってる。さあ、ひと勝負']],
    mid: ['おばあさん', 'あらまあ。合図、おぼえるのがはやいねえ'],
    after: [['おばあさん', 'まいった。強い子だ'], ['おばあさん', 'じつはね、毎晩、沖から灯台を見に来る子がいるの。大きな、大きなタコ'], ['おばあさん', 'あの子が泣くと、海が荒れる。今夜は、嵐になりそうだよ'], ['勇者', 'ぼく、会いに行く']], lose: ['おばあさん', 'あらまあ。ココアでものんで、出なおしな']},
  {foe: 'tako', name: '嵐の大ダコ', bg: 'storm', hp: 1000, atk: 52, ai: {counter: 0.8, late: {stay: 0.85}}, item: ['onigiri', 3], boss: true,
    before: [['大ダコ', 'ゴオオオ……。だれだ、嵐の海に出てくるやつは'], ['勇者', '灯台のおばあさんが、心配してたよ'], ['大ダコ', '……うるさい！　八本の足で、おまえのさっきの手を、つかまえてやる！']],
    mid: ['大ダコ', 'ゴオ……。うまくいった足は、もういちど。だめなら、すぐかえる！'],
    after: [['大ダコ', '……ゴオ……。負けた'], ['大ダコ', 'おれは、あの灯台の光が、好きだった。毎晩、まわる光を見ていると、ひとりじゃない気がした'], ['大ダコ', 'でも、おれが近づくと、船がこわがる。だから、いつも、遠くで泣いてた'], ['勇者', 'おばあさんは、きみのこと、知ってたよ。毎晩、待ってるって'], ['大ダコ', '……そうか。待ってて、くれたのか'], ['勇者', '嵐が、やんでいく……'], ['大ダコ', '東の大きな港まで、おれが送ろう。そこには、日本じゅうのじゃんけん自慢が集まっている']], lose: ['大ダコ', 'ゴオオ……。嵐の海は、まだはやい']},
];
const CH6 = [
  {foe: 'nakagai', name: '港の荷運び', bg: 'port', hp: 1050, atk: 53, ai: {w: [9, 1, 1]},
    before: [['大ダコ', 'ここが、東の大きな港だ。元気でな'], ['勇者', 'ありがとう！　灯台のおばあさんに、よろしくね'], ['荷運び', 'おう、ぼうず。タコの背中から来るやつなんて、はじめて見たぞ'], ['荷運び', 'じゃんけん日本一の集まりに出たいって？　なら、まずはおれだ'], ['荷運び', '30年、この手で荷をにぎってきた。にぎった手が、いちばん強いんだ']],
    mid: ['荷運び', 'くっ……。にぎってばかりじゃ、だめなのか'],
    after: [['荷運び', 'まいった！　いい腕だ'], ['荷運び', 'うちのせがれはな、港をつがずに、街の会社へ行っちまった'], ['勇者', 'さみしい？'], ['荷運び', '……毎月、手紙が来るんだ。ちゃんと、にぎった字でな。それで、いいのさ'], ['荷運び', '大将に会いたけりゃ、中華街をぬけて、駅へ行きな']], lose: ['荷運び', 'ははっ。にぎりが、あまいぞ']},
  {foe: 'chuka', name: '点心屋のおやじ', bg: 'chinatown', hp: 1085, atk: 53, ai: {seq: ['paper', 'paper', 'scissors', 'rock']}, item: ['onigiri', 2],
    before: [['おやじ', 'いらっしゃい！　あつあつの肉まん、どうだい'], ['おやじ', 'この味は、ばあちゃんから習ったんだ。皮を、のばして、のばして、切って、つつむ'], ['おやじ', 'じゃんけんも、それと同じ。さあ、勝負だ！']],
    mid: ['おやじ', 'おっと……。手順、見ぬかれたか'],
    after: [['おやじ', 'まいった！　負けたから、ひとつ食べていきな'], ['勇者', 'おいしい……！'], ['おやじ', '……そう言ってくれるのは、ひさしぶりだ。いまどきは、古くさい味だって言われてな'], ['おやじ', 'でも、ばあちゃんの味は、かえない。ありがとよ。これ、旅のおともに']], lose: ['おやじ', 'はい、毎度あり！']},
  {foe: 'ekiin', name: '大きな駅の駅員', bg: 'station', hp: 1120, atk: 54, ai: {seq: ['rock', 'scissors', 'scissors', 'paper']},
    before: [['駅員', 'おはようございます。きっぷを、拝見'], ['勇者', 'きっぷは、ないけど……じゃんけんなら'], ['駅員', 'ほう。わたしは、きょうで、この駅をやめます。42年、一度もおくれなかった'], ['駅員', '発車の合図は、にぎって、ゆびさし、ゆびさし、手をひろげる。体が、おぼえておりますよ']],
    mid: ['駅員', 'おや……。合図の順番、もう、おぼえられましたか'],
    after: [['駅員', 'まいりました'], ['駅員', 'さいごの日に、こんなにいい勝負ができるとは。駅員を、やっていてよかった'], ['勇者', '42年、おつかれさまでした！'], ['駅員', '……ありがとう。つぎの電車で、雨の交差点へどうぞ。発車、オーライ！']], lose: ['駅員', 'ざんねん。つぎの電車を、お待ちください']},
  {foe: 'gyaru', name: '交差点のギャル', bg: 'crossing', hp: 1155, atk: 54, ai: {copy: 0.8},
    before: [['ギャル', 'ちょ、キミ、ずぶぬれじゃん。ウケる'], ['ギャル', 'じゃんけん？　いいよ。あたし、流行りはみんなと同じがいちばんって決めてんの'], ['ギャル', 'だから、キミがさっき出したやつ、あたしも出すね']],
    mid: ['ギャル', 'え、まねしてんのに負けるんだけど……'],
    after: [['ギャル', 'あー、負けた。でも、なんか楽しかった'], ['ギャル', 'あたしさ、みんなのまねばっかで、自分が何が好きか、わかんないんだよね'], ['勇者', 'そのかさ、すごく似合ってるよ。自分でえらんだの？'], ['ギャル', '……うん。これは、あたしがえらんだ。そっか'], ['ギャル', '雨やんだら、下町に行きなよ。桜、もう満開だって']], lose: ['ギャル', 'やば。あたし、勝っちゃった']},
  {foe: 'shafu', name: '下町の車夫', bg: 'shitamachi', hp: 1190, atk: 55, ai: {repeat: 0.85}, item: ['gyunyu', 2],
    before: [['車夫', 'へい、らっしゃい。人力車、のってくかい'], ['車夫', '……と言いたいとこだが、きょうは予約があってな。50年前、この桜の下でな'], ['車夫', 'おれは、同じ道を、同じように走ってきた。同じことを、つづけるのが、車夫の意地よ']],
    mid: ['車夫', 'へへ……。おれの意地、見すかされたか'],
    after: [['車夫', 'まいった。強えなあ'], ['車夫', '50年前、のせたお嬢さんがな、また桜の季節にのせてね、って言ったんだ'], ['車夫', 'それから毎年、ここで待ってる。いちども、来ねえけどな'], ['勇者', 'ことしも、待つの？'], ['車夫', 'ああ。でも、待ってるあいだ、ほかのお客も、のせることにするよ。ほら、牛乳。電気の街は、あっちだ']], lose: ['車夫', 'へい、まいどあり']},
  {foe: 'gamer', name: '電気街のゲーマー', bg: 'denki', hp: 1230, atk: 55, ai: {counter: 0.8}, item: ['makura', 1],
    before: [['ゲーマー', '……あ、リアルの人だ'], ['ゲーマー', 'ぼく、じゃんけんのオンライン大会で、いちばん上なんだ。外で勝負するのは、はじめて'], ['ゲーマー', '基本は、相手のさっきの手に勝つ手。データは、うそをつかないよ']],
    mid: ['ゲーマー', 'え、読みかえされた……？　データに、ない'],
    after: [['ゲーマー', '負けた……。でも、なんだろ、すごく楽しい'], ['ゲーマー', '画面ごしだと、相手の顔、見えないから。キミ、勝っても負けても、笑ってた'], ['勇者', 'また、外で勝負しようよ'], ['ゲーマー', '……うん。これ、徹夜用のまくら。あげる。富士山に、天狗がいるって、うわさだよ']], lose: ['ゲーマー', 'GG。データどおり']},
  {foe: 'tengu', name: '富士山の天狗', bg: 'fuji', hp: 1270, atk: 56, ai: {next: 0.8},
    before: [['勇者', 'はあ、はあ……。山の上まで、来ちゃった'], ['天狗', 'カカカ。こんな夜明けに、子どもが登ってくるとはな'], ['天狗', 'わしは、千年、この山で修行しておる。自分がさっき出した手に勝つ手を、つぎに出す。きのうの自分に勝つのが、修行よ']],
    mid: ['天狗', 'む……。わしの修行の道すじ、読まれておるか'],
    after: [['天狗', 'カカ……。まいった'], ['天狗', '千年、この日の出を、ひとりで見てきた。だれかと見るのは、はじめてだ'], ['勇者', 'きれいだね'], ['天狗', '……うむ。ひとりで見るより、ずっとな'], ['天狗', '北へゆけ。雪の宿に、さみしがりの娘がおる']], lose: ['天狗', 'カカカ。修行が、たりん']},
  {foe: 'yukionna', name: '雪国の雪女', bg: 'onsen', hp: 1310, atk: 57, ai: {stay: 0.85}, item: ['onigiri', 2],
    before: [['雪女', '……だれ？　こんな雪の夜に'], ['雪女', 'わたしは、毎晩、この湯を見ているの。入ったら、とけてしまうから'], ['雪女', 'うまくいった手は、そのまま。だめなら、すっと、その手に勝つほうへ。雪は、しずかに形をかえるの']],
    mid: ['雪女', 'ふふ……。わたしのかわりかた、気づいたのね'],
    after: [['雪女', '……まけたわ'], ['勇者', 'いっしょに、湯気のそばにいようよ。とけないくらいの、ちょうどいいところ'], ['雪女', '……あたたかい。湯に入らなくても、湯気だけで、こんなに'], ['雪女', 'ありがとう。おにぎり、こおらせておいたの。うそ、ちゃんと、あたためた'], ['雪女', 'もっと北の雪原に、子どもをつれた大きなクマがいるわ']], lose: ['雪女', 'ひやっとしたでしょう']},
  {foe: 'kuma', name: '北の大地のヒグマ', bg: 'hokkaido', hp: 1350, atk: 57, ai: {w: [1, 1, 8]},
    before: [['ヒグマ', 'グオオオ！　近よるな！'], ['勇者', 'わっ！　なにもしないよ！'], ['ヒグマ', 'うしろには、うちの子がいる。この大きな手のひらで、ぜんぶ、つつんで守る！']],
    mid: ['ヒグマ', 'グオ……。ひろげてばかりじゃ、守りきれないのか'],
    after: [['ヒグマ', 'グウ……。負けた'], ['子グマ', 'かあちゃん、このひと、こわくないよ'], ['ヒグマ', '……そうか。わるかったな。この子を守ろうと、つい'], ['勇者', 'いいお母さんだね'], ['ヒグマ', 'じゃんけんの大将なら、南の都の、赤い塔のてっぺんにいる。夜の列車にのっていけ']], lose: ['ヒグマ', 'グオオ！　帰れ！']},
  {foe: 'yokozuna', name: 'じゃんけん東の大将', bg: 'tower', hp: 1400, atk: 58, ai: {copy: 0.8, late: {next: 0.85}}, item: ['onigiri', 3], boss: true,
    before: [['横綱', 'ごっつぁんです。よく来たな、旅の子'], ['横綱', 'わしが、じゃんけん東の大将。この塔のてっぺんで、ずっと待っておった'], ['横綱', '横綱は、まず相手を受けとめる。おまえのさっきの手を、そのまま返してやろう']],
    mid: ['横綱', 'ここからは、本気の立ち合いだ！　わしのさっきの手に勝つ手で、押し出す！'],
    after: [['横綱', '……まいった。ごっつぁんです'], ['横綱', '強くなりすぎてな、だれも、本気で勝負してくれなくなった。てっぺんは、さみしいところだ'], ['勇者', 'ぼくは、本気だったよ'], ['横綱', '……ああ。ひさしぶりに、楽しかった'], ['横綱', '花火が、おまえを祝っておる。西には、もうひとりの大将がいる。日本制覇は、まだ半分だぞ']], lose: ['横綱', 'ごっつぁん。出なおしてこい']},
];

const CH7 = [
  {foe: 'shachi', name: '金のしゃちほこ', bg: 'castle', hp: 1450, atk: 59, ai: {w: [1, 2, 7]},
    before: [['勇者', '西の大将は、どこにいるんだろう'], ['しゃちほこ', 'おい、下の子。上を見よ。城のてっぺんだ'], ['勇者', 'しゃべった！'], ['しゃちほこ', '400年、ここで西をにらんでおる。火事のときは、水をはいて城を守った'], ['しゃちほこ', 'わしの自慢は、このひらいた尾びれよ。とくと見よ']],
    mid: ['しゃちほこ', 'むむ……。尾びればかり、ひらいておったか'],
    after: [['しゃちほこ', 'まいった。下の子、なかなかやるな'], ['しゃちほこ', 'むかし、わしは一度、城から下ろされたことがある。遠い国の見せ物になってな'], ['しゃちほこ', '帰ってきたとき、町じゅうの人が、旗をふって迎えてくれた。……あれは、うれしかった'], ['しゃちほこ', '西の大将は、ずっと南だ。まずは、竹の道をぬけてゆけ']], lose: ['しゃちほこ', 'はっはっは。まだ、下を見ておるな']},
  {foe: 'maiko', name: '竹林の舞妓', bg: 'bamboo', hp: 1490, atk: 59, ai: {seq: ['scissors', 'paper', 'scissors', 'rock', 'paper']}, item: ['onigiri', 2],
    before: [['舞妓', 'おこしやす。こんな竹の奥まで、ようおいでやしたなあ'], ['舞妓', 'うち、来月のお座敷で、はじめて一人で舞うんどす'], ['舞妓', 'けいこの相手、してくれはります？　舞は、いつも同じ順番どすえ']],
    mid: ['舞妓', 'あら……。うちの舞、もう、おぼえはったん'],
    after: [['舞妓', 'まいりました'], ['舞妓', 'ほんまはな、こわいんどす。お師匠さんは、もう、横で見てくれはらへんから'], ['勇者', 'きれいだったよ。ぜったい大丈夫'], ['舞妓', '……おおきに。そう言うてもろたら、舞えそうどす'], ['舞妓', 'これ、おにぎり。お師匠さんが、いつも持たせてくれはったのと同じ味どす']], lose: ['舞妓', 'おおきに。またおこしやす']},
  {foe: 'shika', name: 'せんべいの鹿', bg: 'nara', hp: 1530, atk: 60, ai: {serve: 0.8},
    before: [['鹿', 'ぺこり'], ['勇者', 'おじぎした……！'], ['鹿', 'ぼく、ここで一番おじぎがうまい鹿。せんべいを、くれる人には、ゆずってあげる'], ['鹿', 'さっき負けた手には、また負けてあげる。やさしいでしょ']],
    mid: ['鹿', 'あ。ゆずりすぎたかも……'],
    after: [['鹿', 'ぺこり。まいった'], ['鹿', 'ぼくの母さんも、おじぎがうまかった。去年の秋、山へ帰って、それっきり'], ['鹿', 'でもね、もみじが赤くなると、山のほうから、母さんの鳴き声がする気がするんだ'], ['勇者', 'きっと、見ててくれてるよ'], ['鹿', '……うん。つぎは、食いだおれの街。おなかを、すかせていきなよ']], lose: ['鹿', 'ぺこり。せんべいは、もらっておくね']},
  {foe: 'takoyaki', name: 'たこ焼き屋のおばちゃん', bg: 'dotonbori', hp: 1570, atk: 60, ai: {echo: 0.85}, item: ['gyunyu', 2],
    before: [['おばちゃん', 'まいど！　ぼうや、ひとりか？　飴ちゃん食べ'], ['おばちゃん', 'じゃんけん？　ええで！　うちはな、たこ焼きをひっくり返すみたいに、ふたつ前の手を、もういっぺん出すんや'], ['おばちゃん', 'ほな、いくで！']],
    mid: ['おばちゃん', 'あかん、ひっくり返す順番、読まれてるわ！'],
    after: [['おばちゃん', 'まいった！　ぼうや、ええ腕しとるやん'], ['おばちゃん', 'この店な、死んだ父ちゃんと始めたんや。父ちゃんのソースは、もう作られへん'], ['おばちゃん', 'せやけどな、お客さんが「おいしい」言うてくれたら、父ちゃん、まだここにおる気がすんねん'], ['勇者', 'おいしい！'], ['おばちゃん', 'ありがとう。……牛乳も持っていき。たこ焼きには、牛乳や']], lose: ['おばちゃん', 'まいど！　またおいで！']},
  {foe: 'saxo', name: '港のサックス吹き', bg: 'kobe', hp: 1610, atk: 61, ai: {copy2: 0.8}, item: ['makura', 1],
    before: [['サックス', '……やあ。いい夜だね'], ['サックス', 'ジャズはね、相手の音を聞いて、少しおくれて、まねして返すんだ'], ['サックス', 'きみの手も、ひとつ、間をあけて返そう。セッションしよう']],
    mid: ['サックス', 'ふふ。きみ、ぼくのおくれに、合わせてきたね'],
    after: [['サックス', 'ブラボー。いいセッションだった'], ['サックス', 'むかし、この港で地面が大きくゆれて、ぼくの店も、楽器も、なくなった'], ['サックス', 'みんなで、ひとつずつ、街を直した。毎晩ここで吹くのは、そのお礼なんだ'], ['勇者', '街も、音も、きれいだね'], ['サックス', '……ありがとう。今夜はよく眠れそうだ。きみにも、このまくらを']], lose: ['サックス', 'また、セッションしよう']},
  {foe: 'kaki', name: 'かき漁のおじさん', bg: 'miyajima', hp: 1650, atk: 61, ai: {counter: 0.8, late: {next: 0.85}},
    before: [['おじさん', 'おう。いい夕日じゃろう'], ['おじさん', '潮が満ちると、鳥居は海に立つ。引くと、歩いて行ける。じゃんけんも、潮と同じじゃ'], ['おじさん', 'はじめは、あんたの手を打ち返す。潮が引いたら、ちがう手でいくけえの']],
    mid: ['おじさん', '潮が、かわったのう。ここからは、わしの番じゃ'],
    after: [['おじさん', 'まいった！　ようやった'], ['おじさん', 'かきはな、3年かけて、海で育てるんじゃ。台風で、ぜんぶ流されたこともある'], ['おじさん', 'それでも、また海に吊るす。海は、待っとりゃあ、ちゃんと返してくれる'], ['勇者', 'ぼくも、待ってみる'], ['おじさん', 'ええ子じゃ。つぎは、うずしおの祭りじゃ。目を、まわすなよ']], lose: ['おじさん', '潮が、まだ満ちとらんのう']},
  {foe: 'awa', name: '夜祭りのおどり手', bg: 'naruto', hp: 1690, atk: 62, ai: {seq: ['paper', 'paper', 'rock', 'paper', 'paper', 'scissors']},
    before: [['おどり手', 'えらいやっちゃ、えらいやっちゃ！'], ['おどり手', 'おどる阿呆に、見る阿呆！　同じ阿呆なら、じゃんけんせにゃ損々！'], ['おどり手', 'ひらいて、ひらいて、にぎる！　このリズムで、いくよ！']],
    mid: ['おどり手', 'あれれ？　リズムに乗ってきたね！'],
    after: [['おどり手', 'まいった！　あんた、おどれるね'], ['おどり手', 'わたしね、むかしは見てるだけの子だった。はずかしくて'], ['おどり手', 'ある夏、おばあちゃんが手をひいて、列に入れてくれたの。そしたら、もう止まらなくなった'], ['勇者', 'おばあちゃん、いい人だね'], ['おどり手', 'うん。いまは、わたしが子どもの手をひく番。さあ、あんたも、つぎの街までおどっていきな！']], lose: ['おどり手', '見る阿呆も、たのしいでしょ？']},
  {foe: 'yatai', name: '川ぞいの屋台の大将', bg: 'yatai', hp: 1730, atk: 62, ai: {repeat: 0.8, late: {copy2: 0.85}},
    before: [['大将', 'らっしゃい！　かた麺、バリかた、はりがね、どれにする'], ['大将', 'うちは、同じ味を、毎晩、毎晩、守りよる。じゃんけんも、同じ手を守るとよ'], ['大将', 'ばってん、途中で、かえ玉が入るけん。気ぃつけんしゃい']],
    mid: ['大将', 'かえ玉、入りまーす！　ここからは、ちいと前のあんたの手を、もろうたい'],
    after: [['大将', 'まいった！　替え玉、サービスたい'], ['大将', 'この屋台、来年で、しまうとよ。川ぞいの屋台は、年々、へっとる'], ['勇者', 'さみしいね'], ['大将', 'ばってん、息子が、店をかまえて、この味をつぐって言うてくれた。屋台はなくなっても、味は残る'], ['大将', 'つぎは、火の山の島たい。灰が降るけん、帽子ばかぶっていき']], lose: ['大将', 'まいど！　また食べにきんしゃい']},
  {foe: 'oni', name: '火の山の赤鬼', bg: 'sakurajima', hp: 1770, atk: 63, ai: {counter: 0.8, late: {echo: 0.85}},
    before: [['赤鬼', 'がおー！　……ごほっ、ごほっ。灰が、のどに'], ['勇者', 'だ、大丈夫？'], ['赤鬼', '大丈夫だ！　おれは、この島の灰を、毎朝ほうきで掃いておる'], ['赤鬼', 'はじめは、おまえの手を、はね返す。そのあとは、ふたつ前の、おれの手をもう一度だ！']],
    mid: ['赤鬼', 'がおー！　まだまだ、灰は降るぞ！'],
    after: [['赤鬼', 'まいった……。おまえ、強いなあ'], ['赤鬼', 'おれは、こわい顔だから、むかしは村の子に石を投げられた'], ['赤鬼', 'でもな、毎朝、灰を掃いておったら、ある日、子どもがほうきを持って、手伝いに来てくれた'], ['勇者', 'いい鬼だって、わかったんだね'], ['赤鬼', '……へへ。南の赤い城に、西の大将がいる。あいつは、強いぞ']], lose: ['赤鬼', 'がおー！　出なおしてこい！']},
  {foe: 'shisa', name: 'じゃんけん西の大将', bg: 'shuri', hp: 1800, atk: 64, ai: {copy2: 0.85, late: {echo: 0.9}}, item: ['onigiri', 3], boss: true,
    before: [['シーサー', 'めんそーれ。よく来たね、旅の子'], ['シーサー', 'わたしが、じゃんけん西の大将。門を守るシーサーさ'], ['シーサー', '東の横綱とは、むかし、引き分けた。今日、きみがどちらの大将にもなれるか、見せてもらうよ'], ['シーサー', 'はじめは、きみのふたつ前の手を、そのまま返す。門は、来た道を忘れない']],
    mid: ['シーサー', 'ここからは、わたし自身の、ふたつ前の手だ。ふた手さきを、読んでごらん'],
    after: [['シーサー', '……まいった。なんくるないさ'], ['シーサー', '横綱とわたしは、むかし、ふたりで雲の上へ行こうとした'], ['シーサー', '空のてっぺんに、じゃんけんの王がいる。わたしたちは、ふたりがかりでも、勝てなかった'], ['勇者', 'じゃあ、ぼくが行く'], ['シーサー', '……そう言うと思った。夜明けの海を見てごらん。空への道が、のびているよ']], lose: ['シーサー', 'なんくるないさ。また、おいで']},
];

// 第8章「空」：夜明けの海の光の道から、雲の上へ。じゃんけんの王が待つ
const CH8 = [
  {foe: 'washi', name: '夜明けの大わし', bg: 'dawnroad', hp: 1850, atk: 65, ai: {w: [6, 2, 2]},
    before: [['勇者', '光の道……。ほんとうに、空へのびてる'], ['大わし', 'のぼってくる者を、ひさしぶりに見た'], ['大わし', 'わしは、この道の番人。王のもとへ行くなら、まず、わしの爪をこえよ'], ['大わし', 'この爪は、つかんだものを、はなさん']],
    mid: ['大わし', 'ほう……。爪を、読まれたか'],
    after: [['大わし', '……みごと。とおるがよい'], ['大わし', '50年前にも、ふたりの若者が、ここをのぼっていった。大きな力士と、門のシーサーだ'], ['大わし', 'ふたりは、くやしそうな顔で、おりてきた。それきり、だれも来なかった'], ['勇者', 'ぼくは、勝ってくる'], ['大わし', '……背中に、乗っていけ。気球の村まで、送ってやろう']], lose: ['大わし', '夜明けは、また来る']},
  {foe: 'kikyu', name: '気球のおじいさん', bg: 'balloons', hp: 1890, atk: 65, ai: {prev: 0.8}, item: ['gyunyu', 2],
    before: [['おじいさん', 'おーい！　こんなところまで、よう来たのう'], ['おじいさん', '気球はな、砂ぶくろを落として、のぼるんじゃ。さっきまで持っとったものを、手ばなしてな'], ['おじいさん', 'わしのじゃんけんも、それと同じよ。さっきの手が負ける手を、つぎに出す']],
    mid: ['おじいさん', 'おっと、砂ぶくろを、読まれとるのう'],
    after: [['おじいさん', 'わはは、まいった！'], ['おじいさん', 'わしは、ばあさんと、世界一周の気球に乗るのが夢じゃった'], ['おじいさん', 'ばあさんは、先に空へ行ってしもうた。だから、わしは、ここで毎朝、気球をあげとる'], ['勇者', 'おばあさん、きっと見てるよ'], ['おじいさん', '……そうじゃのう。ほれ、この牛乳を持っていけ。つぎの草原の子が、待っとるぞ']], lose: ['おじいさん', '風が、まだ足りんのう']},
  {foe: 'tako7', name: '凧あげの女の子', bg: 'meadow', hp: 1930, atk: 66, ai: {seq: ['paper', 'paper', 'scissors', 'paper', 'rock']}, item: ['onigiri', 2],
    before: [['女の子', 'あ、おきゃくさん！　いっしょに凧、あげよ！'], ['女の子', 'わたし、凧の歌でじゃんけんするの。ひらいて、ひらいて、ちょきんと切って、ひらいて、にぎる！'], ['女の子', 'まちがえないでね！']],
    mid: ['女の子', 'わあ、歌、おぼえちゃった？'],
    after: [['女の子', 'まけたー！　でも、たのしかった'], ['女の子', 'あのね、この草原、みんな、下の世界でなくした凧なんだよ'], ['女の子', '糸が切れた凧は、みんな、ここにとんでくるの。わたしも、ずっと前に、とんできたの'], ['勇者', '……下に、かえりたくない？'], ['女の子', 'ううん。ここで、凧をまってる。いつか、パパの凧が、とんでくるから']], lose: ['女の子', 'もう一回、うたお！']},
  {foe: 'hitsuji', name: '雲の羊', bg: 'cloudfield', hp: 1970, atk: 66, ai: {repeat: 0.85, late: {stay: 0.85}},
    before: [['雲の羊', 'めぇ……。ねむい……'], ['雲の羊', 'ぼくは、ねむれない子のために、柵をとびこえる羊……。でも、今日は、つかれた……'], ['雲の羊', 'ぼく、同じ手しか、だせないよ……。めぇ……']],
    mid: ['雲の羊', 'めぇっ！　……目が、さめた。勝った手は、もう一回。負けたら、勝てる手に、かえる'],
    after: [['雲の羊', 'めぇ……。まけた……'], ['雲の羊', 'ぼくね、ひと晩に、千回とぶの。ひとりの子が、ねむるまで'], ['雲の羊', 'でも、その子は、病院のベッドで、ずっと、ねむれなかった。ぼくは、千回、とびつづけた'], ['勇者', 'その子、どうなったの'], ['雲の羊', '……さいごに、わらって、ねむったよ。ありがとうって。めぇ……。きみも、いい夢を']], lose: ['雲の羊', 'めぇ……。おやすみ……']},
  {foe: 'pilot', name: '複葉機のパイロット', bg: 'biplane', hp: 2010, atk: 67, ai: {most: 0.8}, item: ['makura', 1],
    before: [['パイロット', 'やあ、飛行士見習いくん。こんな高さまで、よく来た'], ['パイロット', 'わたしは、風のクセを読んで飛ぶ。人のクセも、同じさ'], ['パイロット', 'きみが、いちばんたくさん出した手。それに勝つ手で、迎え撃つ']],
    mid: ['パイロット', 'ふむ。きみは、クセを、わざと変えてきたな'],
    after: [['パイロット', 'まいった。いい操縦だ'], ['パイロット', 'わたしは、むかし、海をこえる手紙を運んでいた。ある嵐の夜、海に落ちた'], ['パイロット', '目がさめたら、ここを飛んでいた。とどけそこねた手紙が、一通、まだポケットにある'], ['勇者', 'だれへの、手紙？'], ['パイロット', '……娘への、誕生日の手紙さ。もう、おばあさんだろうな。このまくらを持っていけ。虹の妖精が、この先にいる']], lose: ['パイロット', '気流を、読みなおしてきな']},
  {foe: 'niji', name: '虹の妖精', bg: 'rainbow', hp: 2050, atk: 67, ai: {counter: 0.8, late: {prev: 0.85}},
    before: [['妖精', 'わあ！　雨あがりのお客さま！'], ['妖精', 'わたしは、雨のあとに、虹をかける妖精。でも、じゃんけんでは、手かげんしないよ'], ['妖精', 'はじめは、きみの手に勝つ手！　虹がかかったら、わたしの前の手が負ける手！']],
    mid: ['妖精', '虹が、かかったよ！'],
    after: [['妖精', 'まけちゃった！　でも、いい色だった'], ['妖精', '虹はね、だれかが泣いたあとにしか、かけられないの'], ['妖精', 'だから、わたし、ずっと、だれかが泣くのを待ってた。それが、いやだった'], ['勇者', 'でも、泣いたあとに虹があったら、うれしいよ'], ['妖精', '……そっか。そうだね！　この先は、風の谷。とばされないでね！']], lose: ['妖精', 'また、雨のあとにおいで']},
  {foe: 'fujin', name: '風神', bg: 'windvalley', hp: 2090, atk: 68, ai: {copy2: 0.8, late: {next: 0.85}},
    before: [['風神', 'ふははは！　よう来た、小さき者よ！'], ['風神', 'わしの風は、ふた手まえの、おまえの手を、運んでくる！'], ['風神', 'ふくろの口が開いたら、気をつけい！']],
    mid: ['風神', 'ふくろの口を、開けたぞ！　ここからは、わしのさっきの手に、勝つ手だ！'],
    after: [['風神', 'ぐぬぬ……まいった！'], ['風神', 'わしと雷神は、千年、けんかしておる。わしが吹けば、あいつが鳴らす'], ['風神', 'ほんとうは、仲なおりしたい。だが、なんと言えばよいか、わからんのだ'], ['勇者', 'ごめんね、でいいと思う'], ['風神', '……ふん。おまえから、雷神に、よろしく言うておけ。ほんとうに、よろしくだぞ']], lose: ['風神', 'ふははは！　とんでいけ！']},
  {foe: 'raijin', name: '雷神', bg: 'thunder', hp: 2130, atk: 68, ai: {echo: 0.85, late: {most: 0.85}}, item: ['gyunyu', 2],
    before: [['雷神', 'ゴロゴロゴロ！　風神のところから来たな！'], ['雷神', 'わしのたいこは、ふた打ちまえの音を、もう一度鳴らす！'], ['雷神', 'たいこが熱くなったら、おまえのクセを、ねらい打ちだ！']],
    mid: ['雷神', 'たいこが、熱くなってきたぞ！　おまえのいちばん多い手、見えておる！'],
    after: [['雷神', 'ゴロ……まいった'], ['勇者', '風神さんが、よろしくって。ほんとうに、よろしくだって'], ['雷神', '……あいつが？　……そうか'], ['雷神', 'わしも、千年、言いそびれておった。……今夜は、雨をやませてやろう。天の川が、よく見えるように'], ['雷神', 'この牛乳を持っていけ。天女どのが、湖で待っておる']], lose: ['雷神', 'ゴロゴロ！　出なおせい！']},
  {foe: 'tennyo', name: '天女', bg: 'milkyway', hp: 2170, atk: 69, ai: {serve: 0.8, late: {prev: 0.85}}, item: ['onigiri', 2],
    before: [['天女', 'ようこそ。雨が、やみましたね'], ['天女', 'わたしは、この星の湖で、羽衣を洗う者'], ['天女', 'はじめは、あなたのさっきの手に、負けてさしあげます。そのあとは、わたしのさっきの手が、負ける手を']],
    mid: ['天女', '星が、ひとつ、流れました'],
    after: [['天女', '……お見事です'], ['天女', 'むかし、わたしは下の世界で、羽衣をなくしました。漁師の青年が、それを、かくしていたのです'], ['天女', '何年かして、羽衣を見つけ、わたしは空へ帰りました。青年は、ずっと、海から空を見ていたそうです'], ['勇者', 'いまも、会いたい？'], ['天女', '……ええ。でも、ここから、星のように見守ります。王は、この上。おにぎりを、どうぞ']], lose: ['天女', 'また、星のきれいな夜に']},
  {foe: 'jking', name: 'じゃんけんの王', bg: 'skycastle', hp: 2200, atk: 70, ai: {most: 0.85, late: {prev: 0.9}}, item: ['onigiri', 3], boss: true,
    before: [['王', '……来たか。千年ぶりの、挑戦者だ'], ['王', 'わしが、じゃんけんの王。この世のすべての、じゃんけんを見てきた'], ['王', 'おまえのクセは、もう見えておる。いちばん多く出した手に、勝つ手を出す'], ['王', '王冠をゆらしたら、気をつけよ。わしは、わし自身にも、負けてみせる']],
    mid: ['王', '王冠が、ゆれた……。ここからは、わしのさっきの手が、負ける手だ'],
    after: [['王', '……ははは。負けた。千年で、はじめて負けた'], ['王', 'わしは、強すぎた。だれも、わしとじゃんけんを、してくれなくなった'], ['王', '50年前のふたりも、たのしかった。だが、勝ってしまった。また、ひとりになった'], ['勇者', 'また、やろうよ。何回でも'], ['王', '……ありがとう。旅の子よ、この空の上、星の海にも、じゃんけんをする者がいるという。わしも、まだ見たことのない場所だ']], lose: ['王', 'もう一度、来るがよい。わしは、待つのは、なれておる']},
];

// ================= 第9章から：128ドット・光る球体（昼と夜の境目と大気のふち）・星雲・光の筋 =================
const S8 = fn => P => { const g = P.g; g.save(); g.scale(1.6, 1.6); fn(P, g); g.restore(); };
const helm8 = (P, cx, cy, r) => { const g = P.g; g.fillStyle = 'rgba(170,220,255,.18)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); arc6(P, cx, cy, r, 0, Math.PI * 2, 'rgba(220,240,255,.85)', 0.8); arc6(P, cx, cy, r * 0.8, Math.PI * 1.1, Math.PI * 1.45, 'rgba(255,255,255,.9)', 1.2); P.dot(cx + r * 0.45, cy - r * 0.5, '#ffffff', 1.4, 1.4); };
const HSPR8 = {
  hero8(P) { // 勇者（宇宙へ。ガラスのヘルメットと、背中の小さな噴射機）
    const g = P.g; P.box(6, 50, 18, 34, 5, '#c8ccd8'); P.box(9, 54, 12, 26, 3, '#8a90a8'); for (const y of [58, 66, 74]) P.rect(10, y, 10, 2, '#e85a2a', 1);
    P.poly([[9, 84], [21, 84], [18, 94], [12, 94]], '#5a5e70'); P.ell(15, 98, 4, 6, '#ffb040', 1); P.ell(15, 97, 2, 3.4, '#fff4c0', 1);
    g.save(); g.scale(8 / 7, 8 / 7); HSPR7.hero7(P); g.restore();
    helm8(P, 64, 36, 30);
    P.box(46, 64, 36, 6, 2, '#c8ccd8'); P.rect(60, 64, 8, 6, '#3ac8f0', 1);
  },
  uchu: S8((P, g) => { // 宇宙ステーションの飛行士（地球をながめて30年）
    P.box(24, 40, 32, 30, 8, '#f2f2f6'); P.box(28, 46, 24, 14, 3, '#d8dae4'); for (const [x, c] of [[32, '#e83a3a'], [38, '#3ac83a'], [44, '#3a8ae8']]) P.rect(x, 50, 4, 4, c, 1); P.rect(30, 56, 20, 2, '#8a90a0', 1);
    for (const s of [-1, 1]) { P.box(40 + s * 18 - 5, 42, 10, 20, 5, '#e8e8f0'); P.ell(40 + s * 18, 63, 5, 4, '#f2a040'); }
    for (const x of [28, 44]) { P.box(x, 68, 9, 10, 3, '#e8e8f0'); P.box(x - 1, 75, 11, 4, 2, '#8a90a0'); }
    P.box(10, 26, 6, 40, 1, '#3a5aa8'); for (let y = 28; y < 64; y += 4) P.line(10, y, 16, y, '#8ab8ff', 0.4); P.box(64, 26, 6, 40, 1, '#3a5aa8'); for (let y = 28; y < 64; y += 4) P.line(64, y, 70, y, '#8ab8ff', 0.4); P.line(16, 46, 22, 46, '#a8a8b0', 1); P.line(58, 46, 64, 46, '#a8a8b0', 1);
    P.ell(40, 26, 14, 14, '#f2f2f6'); P.ell(40, 27, 10.6, 9.6, '#1a2a4a'); P.ell(40, 27, 8, 7, '#e8c8a0'); P.ell(36.6, 26, 1.2, 1.4, '#2a1a10', 1); P.ell(43.4, 26, 1.2, 1.4, '#2a1a10', 1); arc6(P, 40, 29, 2.4, 0.3, Math.PI - 0.3, '#8a4a3a', 0.6); for (const x of [34, 46]) P.line(x - 2, 23.4, x + 2, 23, '#d8d8d0', 0.8);
    arc6(P, 40, 27, 10, Math.PI * 1.1, Math.PI * 1.5, 'rgba(255,255,255,.85)', 1.2); P.ell(46, 20, 1.6, 1.2, '#ffffff', 1);
  }),
  eisei: S8((P, g) => { // 古い人工衛星（ずっと電波を待っている）
    P.box(28, 34, 24, 24, 4, '#d8b040'); for (let y = 36; y < 56; y += 3) P.line(29, y, 51, y, 'rgba(120,80,10,.4)', 0.5); P.ell(36, 44, 4, 4, '#2a2a30'); P.ell(46, 44, 4, 4, '#2a2a30'); P.ell(36, 44, 2.2, 2.2, '#5af0a0', 1); P.ell(46, 44, 2.2, 2.2, '#5af0a0', 1); P.rect(34, 51, 12, 2, '#3a3a40', 1);
    for (const s of [-1, 1]) { const x0 = s < 0 ? 4 : 56; P.box(x0, 38, 20, 14, 1, '#2a4a9a'); for (let x = x0 + 4; x < x0 + 20; x += 4) P.line(x, 38, x, 52, '#8ab8ff', 0.4); P.line(x0, 45, x0 + 20, 45, '#8ab8ff', 0.4); P.line(s < 0 ? 24 : 56, 45, s < 0 ? 28 : 52, 45, '#a8a8b0', 1); }
    P.line(40, 34, 40, 18, '#a8a8b0', 0.8); P.ell(40, 16, 6, 3, '#e8e8f0'); P.ell(40, 15.4, 3, 1.4, '#ffffff', 1); P.ell(40, 18, 1.4, 1.4, '#ff4a4a', 1);
    for (const [x, y] of [[32, 60], [48, 60]]) { P.line(x, 58, x - (x < 40 ? 4 : -4), 72, '#a8a8b0', 1); P.ell(x - (x < 40 ? 4 : -4), 73, 2.4, 1.4, '#7a7a84'); }
    for (const r of [6, 10]) arc6(P, 40, 15, r, -Math.PI * 0.8, -Math.PI * 0.2, 'rgba(120,255,180,.6)', 0.6);
  }),
  usagi: S8((P, g) => { // 月のうさぎ（もちつき）
    P.ell(56, 70, 12, 5, '#8a6a4a'); P.ell(56, 67, 11, 4, '#a8845a'); P.ell(56, 66.4, 8, 2.4, '#f8f4ec');
    P.ell(36, 58, 14, 15, '#f8f8fc'); P.ell(36, 62, 9, 10, '#ffffff'); for (const x of [28, 42]) P.ell(x, 72, 6, 3.4, '#f0f0f6');
    P.ell(36, 34, 12, 11, '#f8f8fc'); for (const [x, a] of [[30, -0.25], [40, 0.2]]) { g.save(); g.translate(x, 24); g.rotate(a); P.ell(0, -10, 3.6, 11, '#f8f8fc'); P.ell(0, -10, 1.8, 8, '#f8c8d8', 1); g.restore(); }
    P.ell(31, 34, 1.8, 2.2, '#c83a5a', 1); P.ell(41, 34, 1.8, 2.2, '#c83a5a', 1); P.dot(30.4, 33, '#fff', 0.8, 0.8); P.dot(40.4, 33, '#fff', 0.8, 0.8); P.ell(36, 38, 1.4, 1, '#f08aa0', 1); arc6(P, 34.6, 39.6, 1.4, 0, Math.PI * 0.8, '#a86a7a', 0.5); arc6(P, 37.4, 39.6, 1.4, Math.PI * 0.2, Math.PI, '#a86a7a', 0.5); P.ell(28, 38, 2.4, 1.2, 'rgba(255,150,170,.4)', 1); P.ell(44, 38, 2.4, 1.2, 'rgba(255,150,170,.4)', 1);
    P.line(46, 60, 62, 30, '#8a5a2a', 2); P.box(54, 22, 18, 9, 3, '#a8743a'); P.ell(46, 58, 3.4, 3.4, '#f8f8fc');
    for (const [x, y] of [[66, 50], [70, 44], [62, 46]]) P.ell(x, y, 1.6, 1.4, '#ffffff', 1);
  }),
  suisei: S8((P, g) => { // 彗星に乗る少年（76年に一度、帰ってくる）
    for (let k = 0; k < 9; k++) { const u = k / 8; P.ell(66 - u * 2, 58 - u * 46, 8 - u * 6, 4 - u * 3, `rgba(${170 + u * 60 | 0},${220 + u * 30 | 0},255,${(0.7 - u * 0.6).toFixed(2)})`, 1); }
    for (let k = 0; k < 6; k++) P.line(60, 58, 76 - k * 2, 10 + k * 4, 'rgba(200,240,255,.35)', 0.6);
    P.ell(44, 64, 18, 10, '#a8d8f0'); P.ell(40, 61, 12, 6, '#e8f8ff'); for (const [x, y, r] of [[34, 66, 2], [50, 62, 2.6], [44, 68, 1.6]]) P.ell(x, y, r, r * 0.8, '#7ab0d0');
    P.box(32, 40, 18, 18, 5, '#2a4a8a'); P.rect(32, 48, 18, 2, '#f2c440', 1); star6(P, 41, 45, 2.4, '#f2c440');
    for (const x of [30, 46]) { P.box(x, 56, 7, 8, 2, '#2a4a8a'); P.box(x - 1, 62, 9, 4, 2, '#e8402a'); }
    P.ell(30, 46, 3, 3, '#f0c8a0'); P.line(52, 46, 60, 40, '#f0c8a0', 2); P.ell(60, 39, 2.6, 2.6, '#f0c8a0');
    P.ell(41, 30, 10, 10, '#f0c8a0'); P.ell(41, 24, 11, 6, '#e8e8f0'); for (let k = 0; k < 5; k++) P.poly([[32 + k * 4, 22], [30 + k * 4, 14], [36 + k * 4, 20]], '#e8e8f0'); P.rect(30, 27, 22, 3, '#3a3a50'); for (const x of [36, 46]) { P.ell(x, 28.4, 3.4, 2.6, '#7ae0ff'); P.dot(x - 1.4, 27.4, '#fff', 1, 0.8); }
    P.ell(41, 35, 2.4, 1.2, '#a83a3a', 1);
  }),
  rover: S8((P, g) => { // 火星の探査車（ひとりで十年、走りつづけた）
    P.box(14, 46, 52, 14, 3, '#e8e0d0'); P.rect(14, 46, 52, 2, '#ffffff', 1); P.box(18, 38, 30, 8, 2, '#2a3a6a'); for (let x = 20; x < 46; x += 4) P.line(x, 38, x, 46, '#7aa8e8', 0.4);
    for (const x of [18, 32, 48, 62]) { P.line(x, 60, x, 64, '#8a8a90', 1.4); P.ell(x, 68, 6, 6, '#3a3a40'); P.ell(x, 68, 4, 4, '#6a6a70'); P.ell(x, 68, 1.4, 1.4, '#a8a8b0', 1); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; P.dot(x + Math.cos(a) * 5.2, 68 + Math.sin(a) * 5.2, '#2a2a30', 1, 1); } }
    P.line(54, 46, 56, 22, '#a8a8b0', 1.6); P.box(48, 12, 18, 12, 3, '#e8e0d0'); P.ell(53, 18, 3.6, 3.6, '#2a2a34'); P.ell(53, 18, 2, 2, '#3ae0ff', 1); P.dot(52.2, 17, '#fff', 0.8, 0.8); P.ell(61, 18, 2.4, 2.4, '#2a2a34'); P.ell(61, 18, 1.2, 1.2, '#ff6a3a', 1);
    P.line(22, 46, 12, 30, '#a8a8b0', 1); P.line(12, 30, 6, 36, '#a8a8b0', 1); P.ell(6, 37, 2, 1.4, '#7a7a84');
    P.line(40, 38, 42, 26, '#a8a8b0', 0.6); P.ell(42, 25, 3, 1.4, '#e8e8f0');
    for (let k = 0; k < 10; k++) P.dot(8 + k * 6, 74 + (k % 2), 'rgba(200,110,60,.6)', 2, 1);
  }),
  dosei: S8((P, g) => { // 土星の輪の番人（輪は、星のかけらの川）
    g.save(); g.translate(40, 44); g.rotate(-0.2); P.ell(0, 0, 36, 9, 'rgba(232,200,140,.85)'); P.ell(0, 0, 30, 6.6, 'rgba(180,140,90,.9)'); P.ell(0, 0, 24, 4.6, 'rgba(240,215,160,.9)'); g.restore();
    P.box(26, 34, 28, 30, 8, '#c8a060'); for (let y = 38; y < 62; y += 5) P.rect(26, y, 28, 2, 'rgba(120,80,40,.35)', 1); P.ell(40, 50, 8, 6, '#e8c890');
    for (const x of [28, 45]) { P.box(x, 62, 8, 10, 3, '#a8804a'); P.box(x - 1, 70, 10, 5, 2, '#5a4030'); }
    P.line(58, 64, 66, 18, '#d8d8e0', 1.4); P.poly([[62, 14], [70, 14], [66, 4]], '#f2e8c8'); for (let k = 0; k < 3; k++) P.ell(66, 22 + k * 10, 2, 2, '#e8c890', 1);
    P.ell(56, 52, 4, 4, '#c8a060'); P.ell(24, 52, 4, 4, '#c8a060');
    P.ell(40, 24, 13, 12, '#e8c890'); P.ell(40, 24, 13, 12, 'rgba(160,120,70,.25)', 1); for (const y of [18, 24, 30]) P.rect(28, y, 24, 1.4, 'rgba(160,110,60,.35)', 1);
    g.save(); g.translate(40, 24); g.rotate(-0.2); P.ell(0, 1, 20, 3.6, 'rgba(250,230,180,.9)'); P.ell(0, 1, 14, 1.6, 'rgba(160,120,70,.9)', 1); g.restore();
    P.ell(35, 22, 2, 2.4, '#2a1a10', 1); P.ell(45, 22, 2, 2.4, '#2a1a10', 1); P.dot(34.4, 21, '#fff', 0.9, 0.9); P.dot(44.4, 21, '#fff', 0.9, 0.9); arc6(P, 40, 28, 3, 0.4, Math.PI - 0.4, '#6a4020', 0.7);
  }),
  toki: S8((P, g) => { // 黒い穴のふちの、時のおじいさん（砂時計）
    P.poly([[26, 36], [54, 36], [62, 76], [18, 76]], '#3a2a5a'); P.poly([[26, 36], [34, 36], [26, 76], [18, 76]], '#4a3a6a', 1); for (let k = 0; k < 5; k++) star6(P, 26 + k * 7, 56 + (k % 2) * 10, 1.4, '#e8d8ff');
    P.rect(18, 74, 44, 3, '#c8a8ff', 1);
    P.box(52, 40, 14, 26, 2, '#8a6a3a'); P.rect(51, 39, 16, 3, '#c89a4a'); P.rect(51, 64, 16, 3, '#c89a4a'); P.poly([[54, 42], [64, 42], [59, 53]], 'rgba(200,230,255,.6)'); P.poly([[59, 53], [64, 64], [54, 64]], 'rgba(200,230,255,.6)'); P.poly([[56, 44], [62, 44], [59, 51]], '#f2c440'); P.poly([[56, 64], [62, 64], [59, 59]], '#f2c440'); P.line(59, 51, 59, 60, '#f2c440', 0.5);
    P.ell(52, 50, 3.4, 3.4, '#f0d0b0'); P.ell(26, 50, 3.4, 3.4, '#f0d0b0'); P.line(26, 50, 18, 72, '#8a6a4a', 1.4);
    P.ell(40, 28, 10, 10, '#f0d0b0'); P.ell(40, 37, 9, 8, '#f4f0e6'); for (let k = 0; k < 7; k++) P.line(33 + k * 2.4, 38, 31 + k * 2.6, 50, 'rgba(220,220,210,.8)', 0.6);
    P.poly([[28, 22], [40, 2], [52, 22]], '#3a2a5a'); P.poly([[28, 22], [52, 22], [52, 24], [28, 24]], '#c8a8ff'); star6(P, 40, 6, 2, '#f2c440');
    arc6(P, 36, 28, 1.6, 0.2, Math.PI - 0.2, '#2a1a10', 0.7); arc6(P, 44, 28, 1.6, 0.2, Math.PI - 0.2, '#2a1a10', 0.7); P.line(33, 25, 38, 25.6, '#e8e0d0', 1); P.line(47, 25, 42, 25.6, '#e8e0d0', 1);
  }),
  kujira: S8((P, g) => { // 星くじら（星雲を泳ぐ）
    P.ell(36, 46, 30, 18, '#2a3a8a'); P.ell(34, 52, 26, 10, '#5a7ac8'); for (let k = 0; k < 7; k++) P.rect(14 + k * 6, 52 + (k % 2), 4, 0.8, 'rgba(255,255,255,.5)', 1);
    P.poly([[62, 42], [76, 28], [78, 36], [72, 46], [78, 56], [76, 62], [62, 50]], '#2a3a8a'); P.poly([[30, 58], [22, 72], [36, 62]], '#2a3a8a');
    for (let k = 0; k < 24; k++) { const R = seeded(800 + k); P.dot(10 + R() * 52, 32 + R() * 18, 'rgba(255,255,255,.9)', 0.9, 0.9); }
    star6(P, 30, 36, 2, '#f2e8ff'); star6(P, 48, 38, 1.6, '#f2e8ff');
    P.ell(16, 44, 3, 3, '#f8f8ff'); P.ell(16.6, 44, 1.6, 1.8, '#1a1a3a', 1); P.dot(16, 43, '#fff', 0.8, 0.8); arc6(P, 14, 50, 6, 0.2, 1.2, '#1a1a4a', 0.7);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.3; P.line(30, 28, 30 + Math.cos(a) * 12, 28 + Math.sin(a) * 14, 'rgba(180,230,255,.7)', 0.8); P.dot(30 + Math.cos(a) * 13, 28 + Math.sin(a) * 15, '#ffffff', 1.2, 1.2); }
  }),
  taiyo: S8((P, g) => { // 太陽のライオン（たてがみは炎）
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, r1 = 22 + (k % 2) * 6; P.poly([[40 + Math.cos(a - 0.18) * 14, 30 + Math.sin(a - 0.18) * 14], [40 + Math.cos(a) * r1, 30 + Math.sin(a) * r1], [40 + Math.cos(a + 0.18) * 14, 30 + Math.sin(a + 0.18) * 14]], k % 2 ? '#ff7a2a' : '#ffb03a'); }
    P.ell(40, 30, 17, 17, '#ffc840'); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; P.ell(40 + Math.cos(a) * 16, 30 + Math.sin(a) * 16, 3, 3, '#ffe060', 1); }
    P.box(26, 46, 30, 22, 8, '#f2b040'); P.ell(40, 56, 9, 7, '#ffd890'); for (const x of [26, 46]) { P.box(x, 64, 9, 10, 3, '#f2b040'); for (let k = 0; k < 3; k++) P.ell(x + 2 + k * 2.6, 74, 1.4, 1.2, '#fff4d0', 1); }
    P.poly([[56, 56], [68, 48], [72, 40], [70, 52], [60, 62]], '#f2b040'); P.ell(72, 39, 4, 4, '#ff7a2a');
    P.ell(40, 32, 11, 10, '#ffd060'); P.ell(40, 37, 6, 4, '#fff0c0'); P.ell(40, 34.6, 2.4, 1.6, '#8a4a2a');
    for (const s of [-1, 1]) { P.ell(40 + s * 5, 29, 2.6, 2.2, '#fff8e0'); P.ell(40 + s * 5, 29.4, 1.2, 1.6, '#6a2a0a', 1); P.ell(40 + s * 10, 21, 3, 3, '#ffb03a'); }
    arc6(P, 38, 38, 2, 0.2, Math.PI * 0.8, '#8a4a2a', 0.6); arc6(P, 42, 38, 2, Math.PI * 0.2, Math.PI * 0.8, '#8a4a2a', 0.6);
  }),
  orion: S8((P, g) => { // 星座の狩人オリオン（銀河の番人）
    const sk = '#3a4a9a', st = '#e8f0ff';
    P.poly([[24, 30], [56, 30], [60, 74], [20, 74]], '#2a2a6a'); P.poly([[20, 32], [10, 70], [22, 74], [28, 36]], 'rgba(60,40,140,.9)');
    P.box(28, 34, 24, 26, 6, sk); for (const [x, y] of [[33, 50], [40, 49], [47, 48]]) { P.ell(x, y, 2.2, 2.2, '#ffffff'); glowDot8(P, x, y); } P.rect(28, 47, 24, 4, '#1a2a6a', 1); for (const [x, y] of [[33, 49], [40, 48.6], [47, 48.2]]) star6(P, x, y, 2.4, '#ffffff');
    for (const x of [29, 44]) { P.box(x, 58, 8, 14, 3, sk); P.box(x - 1, 70, 10, 5, 2, '#1a1a4a'); }
    P.ell(24, 44, 4, 4, sk); P.line(56, 40, 70, 26, sk, 3); P.ell(70, 25, 3, 3, sk); P.line(66, 10, 74, 50, '#c8a040', 1.4); curve6(P, [[66, 10], [80, 30], [74, 50]], '#e8d8a0', 0.8);
    P.ell(40, 22, 10, 10, sk); P.ell(40, 22, 8, 8, '#4a5aaa', 1); star6(P, 40, 12, 3, '#ff7a5a'); P.poly([[30, 16], [40, 8], [50, 16], [48, 18], [32, 18]], '#2a2a6a');
    P.ell(36, 22, 2, 1.6, '#ffffff'); P.ell(44, 22, 2, 1.6, '#ffffff'); P.dot(36, 22, '#7ad8ff', 1, 1); P.dot(44, 22, '#7ad8ff', 1, 1);
    for (const [x, y, c] of [[24, 34, '#ff8a6a'], [56, 34, '#ffffff'], [29, 72, '#ffffff'], [51, 72, '#aac8ff']]) { star6(P, x, y, 2.6, c); }
    for (let k = 0; k < 14; k++) { const R = seeded(900 + k); P.dot(4 + R() * 72, 4 + R() * 72, 'rgba(255,255,255,.7)', 0.8, 0.8); }
  }),
};
function glowDot8(P, x, y) { P.ell(x, y, 3.4, 3.4, 'rgba(200,220,255,.35)', 1); }
const GLOW8 = {hero8: [15, 97, '#ffb040', 0.16], eisei: [64, 29, '#80ffb0', 0.16], suisei: [104, 40, '#c8f0ff', 0.24], toki: [94, 85, '#f2c440', 0.16], kujira: [48, 45, '#c8e8ff', 0.2], taiyo: [64, 48, '#ffd060', 0.32], orion: [64, 78, '#e0f0ff', 0.26]};
Object.assign(GLOW4, GLOW8);

// ---- 第9章の景色の部品：光る球体（昼と夜の境目・大気のふち）、星雲、星の野、光の横すじ
const hexA = (c, a) => { const [r, g, b] = hexRGB(c); return `rgba(${r},${g},${b},${a})`; };
function stars8(g, W, H, n, seed, y0 = 0, y1 = H) { const R = seeded(seed); for (let k = 0; k < n; k++) { const b = R(), x = Math.round(R() * W), y = Math.round(y0 + R() * (y1 - y0)), c = R(); g.fillStyle = c < 0.15 ? `rgba(255,${200 + (R() * 40 | 0)},170,${(0.35 + b * 0.65).toFixed(2)})` : c < 0.3 ? `rgba(170,200,255,${(0.35 + b * 0.65).toFixed(2)})` : `rgba(240,244,255,${(0.25 + b * 0.75).toFixed(2)})`; g.fillRect(x, y, 1, 1); if (b > 0.985) { g.fillStyle = 'rgba(220,235,255,.35)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } }
function nebula8(g, W, H, cx, cy, w, h, cols, seed, a = 1) { // 星雲：ぼかした雲を何層も重ねる
  const R = seeded(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 34; k++) { const c = cols[k % cols.length], u = R() - 0.5, v = R() - 0.5, r = Math.max(w, h) * (0.08 + R() * 0.2); R(); R(); glow(g, cx + u * w, cy + v * h * 0.8, r, c.replace('A', (0.16 * a + R() * 0.14 * a).toFixed(3))); }
  g.restore(); for (let k = 0; k < 14; k++) { const u = R() - 0.5, v = R() - 0.5; R(); glow(g, cx + u * w * 0.9, cy + v * h * 0.7, Math.max(w, h) * (0.025 + R() * 0.05), `rgba(10,6,24,${(0.12 + R() * 0.15).toFixed(2)})`); }
}
function planet8(g, x, y, r, o) { // 光る球体：o = {base:[明,中,暗], lx, ly, atm, bands, spots, ring, night}
  const lx = o.lx ?? -0.6, ly = o.ly ?? -0.4, [c0, c1, c2] = o.base; g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
  const gr = g.createRadialGradient(x + lx * r * 0.55, y + ly * r * 0.55, r * 0.05, x, y, r * 1.05); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  if (o.bands) { const R = seeded(Math.round(r * 13)); for (let k = 0; k < o.bands.length * 3; k++) { const yy = y - r + (k + R() * 0.6) * (r * 2) / (o.bands.length * 3); g.fillStyle = o.bands[k % o.bands.length]; g.fillRect(x - r, Math.round(yy), r * 2, Math.max(1, Math.round(r * (0.04 + R() * 0.08)))); } }
  if (o.spots) { const R = seeded(Math.round(r * 7 + 3)); for (let k = 0; k < o.spots[1]; k++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r * 0.9, s = r * (0.03 + R() * R() * 0.18); oval(g, x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * (0.6 + R() * 0.4), o.spots[0]); oval(g, x + Math.cos(a) * d + s * 0.2, y + Math.sin(a) * d + s * 0.15, s * 0.7, s * 0.5, 'rgba(255,255,255,.08)'); } }
  if (o.land) { const R = seeded(Math.round(r * 5 + 9)); for (let k = 0; k < 9; k++) { const a = R() * Math.PI * 2, d = R() * r * 0.8; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(R() * 3); oval(g, 0, 0, r * (0.12 + R() * 0.2), r * (0.06 + R() * 0.1), o.land); g.restore(); } }
  // 夜の側（境目はやわらかく）
  const ng = g.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r); ng.addColorStop(0, 'rgba(0,0,10,0)'); ng.addColorStop(0.48, 'rgba(0,0,10,0)'); ng.addColorStop(0.62, 'rgba(2,2,14,.72)'); ng.addColorStop(1, 'rgba(2,2,14,.94)'); g.fillStyle = ng; g.fillRect(x - r, y - r, r * 2, r * 2);
  if (o.night) { const R = seeded(Math.round(r * 3 + 1)); for (let k = 0; k < r * 1.4; k++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r * 0.92, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if ((px - x) * lx + (py - y) * ly < -r * 0.2) { g.fillStyle = o.night; g.fillRect(Math.round(px), Math.round(py), 1, 1); } } }
  g.restore();
  if (o.atm) { const [ar, ag, ab] = hexRGB(o.atm); g.save(); g.globalCompositeOperation = 'lighter'; const at = g.createRadialGradient(x, y, r * 0.92, x, y, r * 1.14); at.addColorStop(0, `rgba(${ar},${ag},${ab},.0)`); at.addColorStop(0.35, `rgba(${ar},${ag},${ab},.45)`); at.addColorStop(1, `rgba(${ar},${ag},${ab},0)`); g.fillStyle = at; g.beginPath(); g.arc(x, y, r * 1.14, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(${ar},${ag},${ab},.8)`; g.lineWidth = Math.max(1, r * 0.03); const a0 = Math.atan2(ly, lx); g.beginPath(); g.arc(x, y, r * 0.99, a0 - 1.1, a0 + 1.1); g.stroke(); g.restore(); }
}
function ring8(g, x, y, r, tilt, cols, front) { // 輪（奥半分／手前半分）
  g.save(); g.translate(x, y); g.scale(1, tilt); const R = seeded(Math.round(r));
  for (let k = 0; k < 22; k++) { const rr = r * (1.25 + k * 0.045); g.strokeStyle = cols[k % cols.length]; g.lineWidth = Math.max(1, r * 0.03 * (0.5 + R())); g.beginPath(); if (front) g.arc(0, 0, rr, 0, Math.PI); else g.arc(0, 0, rr, Math.PI, Math.PI * 2); g.stroke(); }
  g.restore();
}
function hull8(g, x, y, w, h, col, hl, dk) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.fillStyle = hl; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.max(1, Math.round(h * 0.18))); g.fillStyle = dk; g.fillRect(Math.round(x), Math.round(y + h * 0.8), Math.round(w), Math.max(1, Math.round(h * 0.2))); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 1; k < 5; k++) g.fillRect(Math.round(x + w * k / 5), Math.round(y), 1, Math.round(h)); }
function panel8(g, x, y, w, h, t) { g.fillStyle = '#1a2a5a'; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.fillStyle = '#2a4a9a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) g.fillRect(Math.round(x + 1 + i * w / 6), Math.round(y + 1 + j * h / 3), Math.max(1, Math.round(w / 6 - 2)), Math.max(1, Math.round(h / 3 - 2))); const s = ((t || 0) * 0.2 + x * 0.01) % 1; g.fillStyle = 'rgba(180,220,255,.35)'; g.fillRect(Math.round(x + w * s), Math.round(y), Math.max(1, Math.round(w * 0.08)), Math.round(h)); }
function rock8(g, x, y, r, lit, mid, shd, seed) { const R = seeded(seed), p = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, d = r * (0.7 + R() * 0.35); p.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]); } shape(g, p, shd); shape(g, p.map(([px, py]) => [px - (px - x) * 0.12 - r * 0.08, py - (py - y) * 0.12 - r * 0.1]), mid); oval(g, x - r * 0.3, y - r * 0.28, r * 0.35, r * 0.22, lit); for (let k = 0; k < 3; k++) oval(g, x + (R() - 0.5) * r, y + (R() - 0.5) * r * 0.6, r * 0.12, r * 0.08, shd); }
function ground8(g, W, H, fy, cols, seed, crat) { // 岩の地面（奥から手前へ、クレーター）
  const R = seeded(seed), [top, lit, mid, shd] = cols; g.fillStyle = lg(g, 0, fy - 2, 0, H, [top, mid, shd]); g.fillRect(0, fy - 2, W, H - fy + 2);
  for (let k = 0; k < 900; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); g.fillStyle = R() < 0.5 ? lit : shd; g.fillRect(Math.round(R() * W), Math.round(y), 1 + Math.round(u * 2 * R()), 1); }
  for (let k = 0; k < (crat || 0); k++) { const y = fy + (H - fy) * (0.05 + R() * 0.9), u = (y - fy) / (H - fy), rx = W * (0.02 + u * 0.08) * (0.5 + R()), x = R() * W; oval(g, x, y, rx, rx * 0.28, shd); oval(g, x + rx * 0.08, y + rx * 0.04, rx * 0.86, rx * 0.22, mid); g.strokeStyle = lit; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rx, rx * 0.28, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
}
function streak8(g, W, x, y, col, a) { const [r, gg, b] = hexRGB(col); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, `rgba(${r},${gg},${b},0)`); gr.addColorStop(Math.max(0.01, Math.min(0.99, x / W)), `rgba(${r},${gg},${b},${(0.32 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = gr; g.fillRect(0, Math.round(y) - 1, W, 1); g.globalAlpha = 0.45; g.fillRect(0, Math.round(y) - 2, W, 3); g.globalAlpha = 1; }
function post8(g, key, W, H, t, cam, ents) { // 第9章：光の横すじ（アナモルフィック）
  post7(g, key, W, H, t, cam, ents); const B = BG3[key] || {};
  if (B.streak) { g.globalCompositeOperation = 'lighter'; for (const [sx, sy, col, a] of B.streak) streak8(g, W, sx * W - cam * 0.5, sy * H, col, (a || 1) * (0.85 + Math.sin(t * 0.9 + sx * 5) * 0.15)); g.globalCompositeOperation = 'source-over'; }
}
const BG8 = {
  orbit: { // 宇宙ステーションの窓辺：青い地球
    sun: [0.08, 0.1], cast: 0.45, dof: 1, ndof: 2, flare: [0.08, 0.1, '#fff4e0'], streak: [[0.08, 0.1, '#bfe0ff', 1]], bloom: 0.3, thr: 236, grain: 0.06, grade: {mul: ['#eef4ff', '#e8f0ff'], add: 'rgba(80,140,255,.03)'},
    far(g, W, H, fy) { g.fillStyle = '#04040e'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 260, 501, 0, fy); glow(g, W * 0.08, fy * 0.1, W * 0.3, 'rgba(255,244,220,.55)');
      planet8(g, W * 0.7, fy * 1.42, W * 0.5, {base: ['#bfe6ff', '#3a8ae0', '#0a2a6a'], lx: -0.8, ly: -0.6, atm: '#7ac8ff', land: 'rgba(120,170,90,.55)', night: 'rgba(255,210,120,.8)'});
      for (let k = 0; k < 6; k++) { const R = seeded(502 + k); g.save(); g.translate(W * (0.3 + R() * 0.6), fy * (0.75 + R() * 0.2)); g.scale(1, 0.25); glow(g, 0, 0, W * (0.06 + R() * 0.08), 'rgba(255,255,255,.22)'); g.restore(); }
      hull8(g, -2, fy * 0.02, W * 0.18, fy * 0.08, '#c8ccd8', '#f2f4fa', '#7a8098'); panel8(g, W * 0.16, fy * 0.0, W * 0.2, fy * 0.06, 0); },
    mid(g, W, H, fy) { const R = seeded(503); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#9aa0b4', '#c8ccd8', '#6a7088']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 9; k++) { const u = k / 8, y = fy + (H - fy) * u ** 1.3; g.fillStyle = 'rgba(40,46,70,.45)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -8; k <= 8; k++) { g.strokeStyle = 'rgba(40,46,70,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.04, fy); g.lineTo(W / 2 + k * W * 0.16, H); g.stroke(); }
      for (let k = 0; k < 14; k++) { g.fillStyle = k % 3 ? 'rgba(80,220,255,.6)' : 'rgba(255,120,80,.6)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy) * 0.4), 2, 1); }
      g.fillStyle = 'rgba(120,200,255,.18)'; g.fillRect(0, fy - 2, W, 2); },
    near(g, W, H, fy) { hull8(g, -4, H * 0.02, W * 0.08, H * 0.98, '#5a6078', '#8a90a8', '#2a2e40'); hull8(g, W * 0.93, H * 0.02, W * 0.08, H * 0.98, '#5a6078', '#8a90a8', '#2a2e40'); g.fillStyle = '#3a3e54'; g.fillRect(0, 0, W, Math.round(H * 0.03)); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 2; i++) { const p = (t * 0.012 + i * 0.5) % 1, x = W * (1.1 - p * 1.3), y = fy * (0.25 + i * 0.2); g.fillStyle = '#e8ecf4'; g.fillRect(Math.round(x), Math.round(y), 3, 1); g.fillStyle = 'rgba(255,90,90,' + (Math.sin(t * 6 + i) > 0 ? '.9' : '.2') + ')'; g.fillRect(Math.round(x + 3), Math.round(y), 1, 1); }
      const b = 0.5 + 0.5 * Math.sin(t * 2); g.fillStyle = `rgba(80,220,255,${(0.3 + b * 0.5).toFixed(2)})`; g.fillRect(Math.round(W * 0.5 - 2), Math.round(fy + 3), 4, 1); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.08, fy * 0.1, 10, W * 1.1, Math.PI * 0.0, Math.PI * 0.4, '#fff4e0', t, 504); motes(g, W, H, t, 10, 505, 'rgba(220,235,255,.6)', 0, W, fy, H); },
    lights: (W, H, fy) => [{x: W * 0.08, y: fy * 0.1, r: W * 2.4, h: '#fff4e0', a: 0, s: 0.45}, {x: W * 0.62, y: fy * 1.1, r: W * 1.2, h: '#7ac8ff', a: 0.06, s: 0.25}],
  },
  debris: { // こわれた人工衛星の墓場
    sun: [0.86, 0.2], cast: 0.5, dof: 2, ndof: 2, flare: [0.86, 0.2, '#ffffff'], streak: [[0.86, 0.2, '#c8e0ff', 1]], bloom: 0.3, thr: 236, grain: 0.07, grade: {mul: ['#f0f4ff', '#e8eeff'], add: 'rgba(120,160,255,.03)'},
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#02020a', '#0a0c22']); g.fillRect(0, 0, W, fy); stars8(g, W, fy, 240, 511, 0, fy); nebula8(g, W, H, W * 0.3, fy * 0.3, W * 0.6, fy * 0.4, ['rgba(80,120,255,A)', 'rgba(140,90,255,A)'], 512, 0.6); glow(g, W * 0.86, fy * 0.2, W * 0.3, 'rgba(255,255,255,.5)');
      planet8(g, W * 0.2, fy * 1.05, W * 0.34, {base: ['#d8ecff', '#4a8ad8', '#0a1e4a'], lx: 0.8, ly: -0.5, atm: '#8ad0ff', land: 'rgba(110,160,90,.5)', night: 'rgba(255,210,120,.7)'});
      const R = seeded(513); for (let k = 0; k < 22; k++) { const x = R() * W, y = fy * (0.1 + R() * 0.8), s = W * (0.004 + R() * R() * 0.03); g.save(); g.translate(x, y); g.rotate(R() * 3); g.fillStyle = R() < 0.5 ? '#8a90a8' : '#5a6078'; g.fillRect(-s, -s * 0.4, s * 2, s * 0.8); if (R() < 0.5) panel8(g, s, -s * 0.3, s * 2, s * 0.6, 0); g.restore(); } },
    mid(g, W, H, fy) { // 大きな太陽電池パネルの上
      g.fillStyle = '#10183a'; g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 10; k++) { const u = k / 9, y = fy + (H - fy) * u ** 1.3; g.fillStyle = 'rgba(160,200,255,.28)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -10; k <= 10; k++) { g.strokeStyle = 'rgba(160,200,255,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.05, fy); g.lineTo(W / 2 + k * W * 0.2, H); g.stroke(); }
      g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(90,140,255,.35)', 'rgba(40,60,160,.1)']); g.fillRect(0, fy, W, H - fy); },
    near(g, W, H, fy) { g.save(); g.translate(W * 0.04, H * 0.2); g.rotate(0.4); hull8(g, -W * 0.06, -H * 0.04, W * 0.14, H * 0.08, '#9aa0b4', '#d8dce8', '#4a4e64'); g.restore(); g.save(); g.translate(W * 0.97, H * 0.85); g.rotate(-0.3); panel8(g, -W * 0.08, -H * 0.05, W * 0.16, H * 0.1, 0); g.restore(); },
    dy(g, W, H, fy, t) { const R = seeded(514); for (let i = 0; i < 8; i++) { const x = (R() * W + t * (2 + R() * 4)) % (W + 20) - 10, y = fy * (0.2 + R() * 0.7), s = 1 + (R() * 3 | 0); g.save(); g.translate(x, y); g.rotate(t * (0.3 + R())); g.fillStyle = '#b8bccb'; g.fillRect(-s, -1, s * 2, 2); g.restore(); }
      if (Math.sin(t * 1.3) > 0.97) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(Math.round(W * 0.6), Math.round(fy * 0.4), 1, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.86, fy * 0.2, 12, W * 1.2, Math.PI * 0.6, Math.PI * 1.1, '#ffffff', t, 515); },
    lights: (W, H, fy) => [{x: W * 0.86, y: fy * 0.2, r: W * 2.5, h: '#ffffff', a: 0, s: 0.42}],
  },
  moon8: { // 月の海：地球の出
    sun: [0.92, 0.06], cast: 0.6, dof: 1, ndof: 2, streak: [[0.3, 0.3, '#9ad0ff', 0.6]], bloom: 0.28, thr: 238, grain: 0.06, grade: {mul: ['#f4f4f8', '#eceef8'], add: 'rgba(160,170,200,.025)'},
    far(g, W, H, fy) { g.fillStyle = '#020206'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 300, 521, 0, fy);
      planet8(g, W * 0.3, fy * 0.3, W * 0.13, {base: ['#e0f2ff', '#4a90e0', '#0a2a6a'], lx: 0.9, ly: -0.3, atm: '#8ad0ff', land: 'rgba(130,170,90,.6)', night: 'rgba(255,210,120,.8)'});
      const R = seeded(522); for (const [x0, x1, h, c] of [[-0.1, 0.5, 0.12, '#5a5a62'], [0.3, 1.1, 0.16, '#6a6a72'], [-0.2, 0.4, 0.07, '#7a7a82']]) { const p = [[W * x0, fy]]; for (let k = 0; k <= 10; k++) p.push([W * (x0 + (x1 - x0) * k / 10), fy - fy * h * (0.4 + R() * 0.6) * Math.sin(Math.PI * k / 10)]); p.push([W * x1, fy]); shape(g, p, c); } },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#8a8a92', '#c8c8d0', '#9a9aa2', '#4a4a54'], 523, 14); const R = seeded(524);
      for (let k = 0; k < 30; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy); g.fillStyle = 'rgba(60,60,70,.5)'; g.fillRect(Math.round(W * 0.3 + (R() - 0.5) * W * 0.2 * (1 + u)), Math.round(y), 2 + Math.round(u * 3), 1); }
      g.fillStyle = '#e8e8ee'; g.fillRect(Math.round(W * 0.14), Math.round(fy - fy * 0.06), 1, Math.round(fy * 0.06)); g.fillStyle = '#e8402a'; g.fillRect(Math.round(W * 0.14 + 1), Math.round(fy - fy * 0.06), 5, 3); g.fillStyle = '#fff'; g.fillRect(Math.round(W * 0.14 + 1), Math.round(fy - fy * 0.06 + 1), 5, 1); },
    near(g, W, H, fy) { rock8(g, W * 0.03, H * 0.9, W * 0.08, '#c8c8d0', '#8a8a92', '#3a3a44', 525); rock8(g, W * 0.97, H * 0.94, W * 0.07, '#c8c8d0', '#8a8a92', '#3a3a44', 526); },
    dy(g, W, H, fy, t) { const R = seeded(527); for (let i = 0; i < 6; i++) { const p = (t * 0.25 + R()) % 1, x = W * (0.2 + R() * 0.6), y = fy + (H - fy) * 0.5 - Math.sin(p * Math.PI) * 10; g.fillStyle = `rgba(200,200,210,${(0.6 * (1 - p)).toFixed(2)})`; g.fillRect(Math.round(x + p * 10), Math.round(y), 1, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.3, fy * 0.3, W * 0.22, 'rgba(120,180,255,.12)'); },
    lights: (W, H, fy) => [{x: W * 0.92, y: fy * 0.06, r: W * 2.6, h: '#ffffff', a: 0, s: 0.5}, {x: W * 0.3, y: fy * 0.3, r: W * 0.9, h: '#9ad0ff', a: 0.05, s: 0.2}],
  },
  comet: { // ほうき星の尾の上
    sun: [0.95, 0.5], cast: 0.4, dof: 1, ndof: 2, flare: [0.95, 0.5, '#e0f4ff'], streak: [[0.95, 0.5, '#c8f0ff', 1.2]], bloom: 0.22, thr: 246, grain: 0.07, grade: {mul: ['#eef8ff', '#e0f0ff'], add: 'rgba(100,200,255,.04)'},
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#020414', '#06102a']); g.fillRect(0, 0, W, fy); stars8(g, W, fy, 260, 531, 0, fy); nebula8(g, W, H, W * 0.5, fy * 0.5, W * 1.2, fy * 0.3, ['rgba(120,220,255,A)', 'rgba(200,240,255,A)', 'rgba(90,140,255,A)'], 532, 0.45);
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 40; k++) { const R = seeded(533 + k), y = fy * (0.35 + R() * 0.3), w = W * (0.4 + R() * 0.7); const gr = g.createLinearGradient(W, y, W - w, y + (R() - 0.5) * fy * 0.3); gr.addColorStop(0, 'rgba(200,240,255,.12)'); gr.addColorStop(1, 'rgba(200,240,255,0)'); g.strokeStyle = gr; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(W, fy * 0.5); g.lineTo(W - w, y); g.stroke(); } g.restore(); },
    mid(g, W, H, fy) { const R = seeded(534); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#5a88b0', '#8ab8dc', '#2a4a78']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 40; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy), s = 2 + u * W * 0.04; shape(g, [[R() * W, y], [0, 0], [0, 0]].map(([x, yy], i) => i ? [x + (i === 1 ? s : s * 0.4), y - s * (i === 1 ? 0.2 : 0.9)] : [x, yy]), 'rgba(240,252,255,.55)'); }
      for (let k = 0; k < 700; k++) { const y = fy + R() * (H - fy); g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.6)' : 'rgba(60,110,170,.4)'; g.fillRect(Math.round(R() * W), Math.round(y), 1, 1); } },
    near(g, W, H, fy) { for (const [x, s] of [[0.03, 0.09], [0.96, 0.08]]) { shape(g, [[W * x - W * s, H], [W * x, H * 0.62], [W * x + W * s * 0.6, H]], 'rgba(200,236,255,.85)'); shape(g, [[W * x, H * 0.62], [W * x + W * s * 0.6, H], [W * x + W * s * 0.2, H]], 'rgba(120,170,220,.85)'); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 26; i++) { const R = seeded(535 + i), p = (t * (0.08 + R() * 0.1) + R()) % 1, x = W * (1 - p * 1.2), y = fy * (0.3 + R() * 0.5) + (H - fy) * R() * 0.2; g.fillStyle = `rgba(210,245,255,${(0.9 * (1 - p)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.98, fy * 0.5, W * 0.3, 'rgba(200,240,255,.35)'); motes(g, W, H, t, 20, 536, 'rgba(220,250,255,.7)', 0, W, 0, H); },
    lights: (W, H, fy) => [{x: W * 0.98, y: fy * 0.5, r: W * 2.4, h: '#c8f0ff', a: 0.03, s: 0.45}],
  },
  mars: { // 赤い星の砂の谷：探査車
    sun: [0.2, 0.18], cast: 0.55, dof: 1, ndof: 2, flare: [0.2, 0.18, '#f0e8ff'], bloom: 0.28, thr: 238, grain: 0.08, grade: {mul: ['#fff0e4', '#ffe6d8'], add: 'rgba(255,120,60,.04)'},
    far(g, W, H, fy) { sky5(g, W, fy, ['#3a2a3a', '#8a4a3a', '#c8805a', '#e8b088']); glow(g, W * 0.2, fy * 0.18, W * 0.22, 'rgba(200,220,255,.55)'); oval(g, W * 0.2, fy * 0.18, W * 0.018, W * 0.018, '#eef4ff');
      oval(g, W * 0.7, fy * 0.12, W * 0.012, W * 0.009, '#b8a08a'); oval(g, W * 0.82, fy * 0.2, W * 0.007, W * 0.006, '#a8907a');
      const R = seeded(541); for (const [x0, x1, h, c] of [[-0.1, 0.6, 0.34, '#8a4a34'], [0.4, 1.1, 0.42, '#7a3e2c'], [-0.2, 0.5, 0.18, '#a85a3a'], [0.5, 1.2, 0.2, '#b8663e']]) { const p = [[W * x0, fy]]; for (let k = 0; k <= 12; k++) p.push([W * (x0 + (x1 - x0) * k / 12), fy - fy * h * (k % 3 ? 0.7 + R() * 0.3 : 0.95) * Math.sin(Math.PI * k / 12) ** 0.5]); p.push([W * x1, fy]); shape(g, p, c); g.fillStyle = 'rgba(255,200,150,.12)'; for (let k = 0; k < 40; k++) g.fillRect(Math.round(W * (x0 + R() * (x1 - x0))), Math.round(fy - R() * fy * h * 0.8), 1 + (R() * 4 | 0), 1); }
      g.fillStyle = lg(g, 0, fy * 0.7, 0, fy, ['rgba(232,176,136,0)', 'rgba(232,176,136,.6)']); g.fillRect(0, Math.round(fy * 0.7), W, Math.ceil(fy * 0.3)); },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#c8784a', '#e8a070', '#b0643c', '#6a3420'], 542, 6); const R = seeded(543); for (let k = 0; k < 9; k++) { const y = fy + (H - fy) * (k / 9) ** 1.3; g.strokeStyle = 'rgba(255,200,150,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + k) * 2); g.stroke(); }
      for (let k = 0; k < 2; k++) { g.fillStyle = 'rgba(80,40,20,.5)'; for (let y = fy; y < H; y += 3) g.fillRect(Math.round(W * (0.4 + k * 0.08) + (y - fy) * 0.3 * (k ? 1 : -1)), y, 2, 1); } },
    near(g, W, H, fy) { rock8(g, W * 0.02, H * 0.92, W * 0.08, '#e8a070', '#a85a3a', '#4a2418', 544); rock8(g, W * 0.98, H * 0.95, W * 0.07, '#e8a070', '#a85a3a', '#4a2418', 545); },
    dy(g, W, H, fy, t) { fog6(g, W, fy * 0.7, H, t, '#e8b088', 8, 546, 10); const R = seeded(547); for (let i = 0; i < 30; i++) { const x = (R() * W + t * (14 + R() * 10)) % W, y = fy + R() * (H - fy); g.fillStyle = 'rgba(255,210,170,.5)'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
      const p = (t * 0.03) % 1; if (p < 0.5) { const x = W * (0.25 + p * 0.5), y = fy * 0.5; g.fillStyle = 'rgba(80,40,30,.4)'; g.save(); g.translate(x, y); g.rotate(t * 3); g.fillRect(-1, -6, 2, 12); g.restore(); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.2, fy * 0.18, 10, W, Math.PI * 0.1, Math.PI * 0.6, '#f0e8ff', t, 548); },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.18, r: W * 2.4, h: '#f0e8ff', a: 0, s: 0.42}, {x: W * 0.5, y: H, r: W, h: '#ff9a60', a: 0.05, s: 0.25}],
  },
  saturn: { // 輪のある星：氷の輪の上
    sun: [0.06, 0.4], cast: 0.5, dof: 1, ndof: 2, flare: [0.06, 0.4, '#fff4d8'], streak: [[0.06, 0.4, '#ffe8c0', 1]], bloom: 0.3, thr: 236, grain: 0.06, grade: {mul: ['#fff8ec', '#f4eee4'], add: 'rgba(255,210,150,.03)'},
    far(g, W, H, fy) { g.fillStyle = '#030308'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 260, 551, 0, fy); glow(g, W * 0.06, fy * 0.4, W * 0.25, 'rgba(255,240,210,.5)');
      const x = W * 0.6, y = fy * 0.42, r = W * 0.2; ring8(g, x, y, r, 0.22, ['rgba(230,210,170,.55)', 'rgba(200,180,140,.4)', 'rgba(250,236,200,.6)', 'rgba(120,100,80,.2)'], false);
      planet8(g, x, y, r, {base: ['#fff0c8', '#d8b078', '#5a3e24'], lx: -0.9, ly: -0.1, bands: ['rgba(255,240,200,.25)', 'rgba(160,110,60,.25)', 'rgba(220,180,120,.2)'], atm: '#ffe8b0'});
      ring8(g, x, y, r, 0.22, ['rgba(230,210,170,.65)', 'rgba(200,180,140,.5)', 'rgba(250,236,200,.7)', 'rgba(120,100,80,.25)'], true);
      g.save(); g.translate(x, y); g.scale(1, 0.22); g.fillStyle = 'rgba(0,0,8,.5)'; g.beginPath(); g.ellipse(r * 0.3, 0, r * 1.6, r * 0.5, 0, 0, Math.PI); g.restore(); },
    mid(g, W, H, fy) { const R = seeded(552); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#c8b898', '#efe2c4', '#8a7a62']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 60; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy), s = 1 + u * W * 0.03; rock8(g, R() * W, y, s, '#fffaf0', '#d8ccb4', '#7a6e5a', 553 + k); }
      for (let k = 0; k < 6; k++) { const y = fy + (H - fy) * (k / 6) ** 1.2; g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(0, Math.round(y), W, 1); } },
    near(g, W, H, fy) { rock8(g, W * 0.03, H * 0.9, W * 0.09, '#fffaf0', '#d8ccb4', '#6a5e4a', 556); rock8(g, W * 0.95, H * 0.93, W * 0.08, '#fffaf0', '#d8ccb4', '#6a5e4a', 557); },
    dy(g, W, H, fy, t) { const R = seeded(558); for (let i = 0; i < 14; i++) { const x = (R() * W + t * (3 + R() * 3)) % (W + 10) - 5, y = fy * (0.5 + R() * 0.3); g.fillStyle = 'rgba(255,245,220,.7)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.06, fy * 0.4, 12, W * 1.2, -Math.PI * 0.2, Math.PI * 0.25, '#fff4d8', t, 559); for (let i = 0; i < 6; i++) sparkle(g, W * (0.2 + i * 0.13), fy + (H - fy) * (0.2 + (i % 3) * 0.2), Math.sin(t * 2 + i * 2) * 1.2 - 0.2, 'rgba(255,250,230,A)'); },
    lights: (W, H, fy) => [{x: W * 0.06, y: fy * 0.4, r: W * 2.5, h: '#fff4d8', a: 0, s: 0.45}],
  },
  bhole: { // 黒い穴のそば：時のとまる場所
    sun: [0.55, 0.32], cast: 0.3, dof: 1, ndof: 2, streak: [[0.55, 0.32, '#ffc880', 1.4]], bloom: 0.34, thr: 228, grain: 0.08, grade: {mul: ['#fff0e0', '#f0e4f0'], add: 'rgba(255,150,80,.04)'},
    far(g, W, H, fy) { g.fillStyle = '#020104'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 220, 561, 0, fy); const x = W * 0.55, y = fy * 0.32, r = W * 0.08;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, W * 0.4, 'rgba(255,140,60,.18)');
      for (let k = 0; k < 30; k++) { const rr = r * (1.4 + k * 0.08); g.strokeStyle = `rgba(255,${180 - k * 3},${100 - k * 2},${(0.35 - k * 0.01).toFixed(3)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, rr * 1.9, rr * 0.28, -0.12, 0, Math.PI * 2); g.stroke(); }
      for (let k = 0; k < 14; k++) { const rr = r * (1.05 + k * 0.04); g.strokeStyle = `rgba(255,${210 - k * 6},${140 - k * 6},${(0.4 - k * 0.025).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, rr, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } g.restore();
      oval(g, x, y, r, r, '#000000'); g.strokeStyle = 'rgba(255,220,170,.85)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r * 1.02, 0, Math.PI * 2); g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const rr = r * (1.4 + k * 0.1); g.strokeStyle = `rgba(255,${190 - k * 6},110,${(0.4 - k * 0.03).toFixed(3)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, rr * 1.9, rr * 0.28, -0.12, 0, Math.PI); g.stroke(); } g.restore(); },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#3a2a3a', '#7a5a6a', '#4a3444', '#140a14'], 562, 5); g.fillStyle = lg(g, 0, fy, 0, H, ['rgba(255,150,80,.25)', 'rgba(255,150,80,0)']); g.fillRect(0, fy, W, H - fy);
      const R = seeded(563); for (let k = 0; k < 12; k++) { const x = R() * W, y = fy + R() * (H - fy) * 0.5; g.fillStyle = 'rgba(255,200,140,.4)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } },
    near(g, W, H, fy) { rock8(g, W * 0.03, H * 0.9, W * 0.08, '#8a6a7a', '#4a3444', '#140a14', 564); rock8(g, W * 0.96, H * 0.92, W * 0.09, '#8a6a7a', '#4a3444', '#140a14', 565); },
    dy(g, W, H, fy, t) { const x = W * 0.55, y = fy * 0.32; for (let i = 0; i < 20; i++) { const R = seeded(566 + i), a = R() * Math.PI * 2 + t * (0.3 + R() * 0.5), d = W * (0.3 - ((t * 0.02 + R()) % 1) * 0.22); g.fillStyle = 'rgba(255,220,180,.7)'; g.fillRect(Math.round(x + Math.cos(a) * d * 1.9), Math.round(y + Math.sin(a) * d * 0.28), 1, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.55, fy * 0.32, W * 0.18, `rgba(255,170,90,${(0.1 + Math.sin(t * 0.6) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.55, y: fy * 0.32, r: W * 1.8, h: '#ffb070', a: 0.04, s: 0.4}],
  },
  nebula: { // 星雲の花畑：くじらが泳ぐ
    sun: [0.5, 0.25], cast: 0.3, dof: 0, ndof: 2, streak: [[0.32, 0.22, '#ffb0e0', 0.7], [0.7, 0.3, '#a0d0ff', 0.6]], bloom: 0.22, thr: 246, grain: 0.07, grade: {mul: ['#fff0fa', '#eef0ff'], add: 'rgba(200,120,255,.04)'},
    far(g, W, H, fy) { g.fillStyle = '#05030e'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 200, 571, 0, fy);
      nebula8(g, W, H, W * 0.35, fy * 0.35, W * 0.7, fy * 0.6, ['rgba(255,90,170,A)', 'rgba(255,150,200,A)', 'rgba(160,90,255,A)'], 572, 0.7);
      nebula8(g, W, H, W * 0.75, fy * 0.45, W * 0.6, fy * 0.5, ['rgba(80,160,255,A)', 'rgba(120,230,255,A)', 'rgba(150,120,255,A)'], 573, 0.65);
      for (const [x, y] of [[0.32, 0.22], [0.7, 0.3], [0.5, 0.6]]) { glow(g, W * x, fy * y, W * 0.05, 'rgba(255,255,255,.6)'); g.fillStyle = '#fff'; g.fillRect(Math.round(W * x), Math.round(fy * y), 1, 1); } },
    mid(g, W, H, fy) { const R = seeded(574); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#2a1a4a', '#4a2a6a', '#1a1030']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 120; k++) { const y = fy + R() * (H - fy), u = (y - fy) / (H - fy), x = R() * W, s = 1 + u * W * 0.02, c = ['#ff7ac8', '#7ad0ff', '#c89aff', '#ffe08a'][k % 4]; g.strokeStyle = 'rgba(120,200,160,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 2); g.stroke(); glow(g, x, y - s * 2, s * 2.2, hexA(c, 0.3)); oval(g, x, y - s * 2, s * 0.6, s * 0.6, c); } },
    near(g, W, H, fy) { for (const x of [0.02, 0.97]) for (let k = 0; k < 6; k++) { const c = ['#ff7ac8', '#7ad0ff', '#c89aff'][k % 3], y = H * (0.7 + k * 0.05); glow(g, W * x + k * 2, y, W * 0.03, hexA(c, 0.35)); oval(g, W * x + k * 2, y, W * 0.008, W * 0.008, c); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 16; i++) { const R = seeded(575 + i), p = (t * 0.03 + R()) % 1, x = W * R(), y = H - p * H; g.fillStyle = `rgba(255,220,255,${(0.7 * Math.sin(p * Math.PI)).toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(t + i) * 3), Math.round(y), 1, 1); } },
    fx(g, W, H, fy, t) { for (let i = 0; i < 8; i++) sparkle(g, W * seeded(576 + i)(), fy * seeded(577 + i)(), Math.sin(t * 1.6 + i * 1.7) * 1.3 - 0.3, 'rgba(255,240,255,A)'); },
    lights: (W, H, fy) => [{x: W * 0.35, y: fy * 0.35, r: W * 1.4, h: '#ff9ad0', a: 0.05, s: 0.35}, {x: W * 0.75, y: fy * 0.45, r: W * 1.4, h: '#9ad0ff', a: 0.05, s: 0.35}],
  },
  corona: { // 太陽のすぐそば：光の帆の上
    sun: [0.5, 0.0], cast: 0.7, dof: 1, ndof: 2, flare: [0.5, 0.05, '#fff0b0'], streak: [[0.5, 0.05, '#ffe080', 1.6]], bloom: 0.38, thr: 222, grain: 0.07, grade: {mul: ['#fff4dc', '#fff0e0'], add: 'rgba(255,170,60,.06)'},
    far(g, W, H, fy) { g.fillStyle = lg(g, 0, 0, 0, fy, ['#ff9a30', '#c84a1a', '#3a0e08']); g.fillRect(0, 0, W, fy);
      const x = W * 0.5, y = -W * 0.55, r = W * 0.8; planet8(g, x, y, r, {base: ['#fffbe0', '#ffc040', '#e86a10'], lx: 0, ly: 0.2, spots: ['rgba(160,60,10,.45)', 24]});
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y + r, W * 0.6, 'rgba(255,200,90,.4)'); for (let k = 0; k < 14; k++) { const R = seeded(581 + k), a = Math.PI * (0.15 + R() * 0.7), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, h = W * (0.04 + R() * 0.1); g.strokeStyle = 'rgba(255,170,70,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * h * 1.5, py + Math.sin(a) * h * 1.5, px + h * 0.8, py + Math.sin(a) * 2); g.stroke(); } g.restore(); },
    mid(g, W, H, fy) { // 金色の光の帆
      g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#f2c440', '#fff0a0', '#a87018']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = -9; k <= 9; k++) { g.strokeStyle = 'rgba(120,70,10,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.04, fy); g.lineTo(W / 2 + k * W * 0.18, H); g.stroke(); }
      const R = seeded(582); for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(255,255,220,.6)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } },
    near(g, W, H, fy) { g.strokeStyle = 'rgba(255,230,160,.8)'; g.lineWidth = 2; for (const x of [0.02, 0.98]) { g.beginPath(); g.moveTo(W * x, H); g.lineTo(W * (x < 0.5 ? 0.2 : 0.8), 0); g.stroke(); } },
    dy(g, W, H, fy, t) { fog6(g, W, 0, fy, t, '#ffc060', 8, 583, 6); for (let i = 0; i < 20; i++) { const R = seeded(584 + i), p = (t * (0.1 + R() * 0.1) + R()) % 1; g.fillStyle = `rgba(255,240,180,${(1 - p).toFixed(2)})`; g.fillRect(Math.round(W * R()), Math.round(p * H), 1, 2); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, 0, 22, H * 1.6, Math.PI * 0.15, Math.PI * 0.85, '#ffe8a0', t, 585); },
    lights: (W, H, fy) => [{x: W * 0.5, y: 0, r: W * 2.6, h: '#ffd070', a: 0.04, s: 0.55}],
  },
  galaxy: { // 銀河のまんなか：星の橋（銀河の番人）
    sun: [0.5, 0.38], cast: 0.4, dof: 0, ndof: 2, flare: [0.5, 0.38, '#f0e0ff'], streak: [[0.5, 0.38, '#d0c0ff', 1.3]], bloom: 0.26, thr: 244, grain: 0.07, grade: {mul: ['#f4f0ff', '#f0f4ff'], add: 'rgba(160,140,255,.05)'},
    far(g, W, H, fy) { g.fillStyle = '#03020a'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 200, 591, 0, fy); const x = W * 0.5, y = fy * 0.38;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, W * 0.5, 'rgba(140,120,255,.12)'); for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 420; k++) { const R = seeded(592 + arm * 1000 + k), u = k / 420, a = arm * Math.PI + u * Math.PI * 3.2 + (R() - 0.5) * 0.5, d = W * 0.04 + u * W * 0.5, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.34; const c = R() < 0.3 ? 'rgba(255,170,220,' : R() < 0.6 ? 'rgba(150,190,255,' : 'rgba(255,240,220,'; g.fillStyle = c + (0.6 * (1 - u) + 0.3).toFixed(2) + ')'; g.fillRect(Math.round(px), Math.round(py), R() < 0.3 ? 2 : 1, 1); if (k % 3 === 0) glow(g, px, py, W * 0.035 * (1 - u * 0.6), c + '.12)'); }
      glow(g, x, y, W * 0.16, 'rgba(255,236,210,.7)'); g.restore(); },
    mid(g, W, H, fy) { // 星でできた橋
      g.fillStyle = '#0a0820'; g.fillRect(0, fy - 2, W, H - fy + 2); const R = seeded(593); const pw = y => W * (0.3 + (y - fy) / (H - fy) * 0.6);
      for (let y = fy; y < H; y++) { const w = pw(y), u = (y - fy) / (H - fy); g.fillStyle = `rgba(150,140,255,${(0.18 + u * 0.12).toFixed(2)})`; g.fillRect(Math.round(W / 2 - w / 2), y, Math.round(w), 1); }
      for (let k = 0; k < 900; k++) { const y = fy + R() * (H - fy), w = pw(y); g.fillStyle = R() < 0.3 ? 'rgba(255,220,255,.9)' : 'rgba(200,210,255,.7)'; g.fillRect(Math.round(W / 2 + (R() - 0.5) * w), Math.round(y), 1, 1); }
      for (const s of [-1, 1]) for (let y = fy; y < H; y += 2) { const w = pw(y); g.fillStyle = 'rgba(230,220,255,.8)'; g.fillRect(Math.round(W / 2 + s * w / 2), y, 1, 2); } },
    near(g, W, H, fy) { for (const x of [0.03, 0.97]) { g.fillStyle = 'rgba(200,190,255,.5)'; g.fillRect(Math.round(W * x), Math.round(H * 0.5), 2, Math.round(H * 0.5)); glow(g, W * x + 1, H * 0.5, W * 0.04, 'rgba(220,200,255,.5)'); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 30; i++) { const R = seeded(594 + i), p = (t * 0.05 + R()) % 1, x = W * 0.5 + (R() - 0.5) * W * (0.3 + p * 0.6), y = fy + p * (H - fy); g.fillStyle = `rgba(255,240,255,${(Math.sin(p * Math.PI) * 0.8).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, fy * 0.38, 18, W * 1.2, 0, Math.PI * 2, '#e0d0ff', t, 595); for (let i = 0; i < 10; i++) sparkle(g, W * seeded(596 + i)(), fy * seeded(597 + i)(), Math.sin(t * 1.8 + i * 1.9) * 1.3 - 0.3, 'rgba(240,230,255,A)'); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.38, r: W * 2.4, h: '#e0d0ff', a: 0.03, s: 0.48}],
  },
};
Object.assign(BG3, BG8);

// 第9章「宇宙」：じゃんけんの王に送り出され、星の海へ。銀河の番人が待つ
const CH9 = [
  {foe: 'uchu', name: '宇宙ステーションの飛行士', bg: 'orbit', hp: 2250, atk: 71, ai: {w: [3, 5, 2]},
    before: [['勇者', 'ここが……宇宙？　足が、ふわふわする'], ['飛行士', 'ようこそ、ステーションへ。王から、連絡はきているよ'], ['飛行士', 'ぼくは、ここで300日、ひとりで地球を見てきた。窓の外は、いつも青い'], ['飛行士', 'でも、ここから先へ行くなら、ぼくに勝ってからだ']],
    mid: ['飛行士', 'むじゅうりょくでも、手は、まっすぐだね'],
    after: [['飛行士', 'まいった。きみは、強い'], ['飛行士', '……ほんとうはね、地球に、娘がいるんだ。帰る日を、毎日かぞえてる'], ['勇者', 'あと、何日？'], ['飛行士', 'あと、3日。……きみに会えて、のこりの3日が、早くなりそうだ'], ['飛行士', 'その先の、こわれた衛星たちに、気をつけて']], lose: ['飛行士', '地球は、まだ回ってるよ']},
  {foe: 'eisei', name: 'ひとりぼっちの衛星', bg: 'debris', hp: 2290, atk: 71, ai: {avoid: 0.9}, item: ['gyunyu', 2],
    before: [['衛星', 'ピ……ピピ……。だれか、きこえますか'], ['衛星', 'わたしは、50年前に打ち上げられた。地球に、星の写真を送る係だった'], ['衛星', 'いまは、だれも、わたしの信号を受けとらない'], ['衛星', 'わたしは、同じ手を、二度つづけて出さない。そう作られた']],
    mid: ['衛星', 'ピ……。読まれて、いる'],
    after: [['衛星', 'ピピ……。負けた。でも、たのしい'], ['衛星', '50年ぶりに、だれかと、話した'], ['勇者', 'きみの写真、きっと、だれかが見てたよ'], ['衛星', '……ありがとう。さいごの写真を、あなたに送る。月のうさぎが、写っている'], ['衛星', 'ほら、牛乳も、つんであった。ずっと、とっておいたもの']], lose: ['衛星', 'ピ……。また、信号を、まつ']},
  {foe: 'usagi', name: '月のうさぎ', bg: 'moon8', hp: 2330, atk: 72, ai: {seq: ['rock', 'rock', 'paper', 'scissors', 'paper', 'rock']}, item: ['onigiri', 2],
    before: [['うさぎ', 'ぺったん、ぺったん。あら、おきゃくさん'], ['うさぎ', 'わたしは、ずっと、おもちをついてるの。千年まえから'], ['勇者', '千年も？　だれのために？'], ['うさぎ', 'むかし、地球から、おばあさんが見上げてくれていたの。おもちをつく音が、きこえるって']],
    mid: ['うさぎ', 'ぺったんの、リズムを、つかまれたわ'],
    after: [['うさぎ', 'まけちゃった。でも、ひさしぶりに、わらったわ'], ['うさぎ', 'あのおばあさんは、もう、いないの。でも、そのお孫さんが、いまも見上げてくれてる'], ['勇者', 'だから、つづけてるんだね'], ['うさぎ', 'ええ。だれかが見てくれるかぎり、ぺったんは、やめないの'], ['うさぎ', 'このおもちを、おにぎりの形にしておいたわ。ほうき星に、乗っていきなさい']], lose: ['うさぎ', 'ぺったん、ぺったん']},
  {foe: 'suisei', name: 'ほうき星の子', bg: 'comet', hp: 2370, atk: 72, ai: {guess: 0.75},
    before: [['ほうき星', 'やっほー！　乗っていく？　速いよー！'], ['ほうき星', 'ぼくは、76年に一回だけ、太陽のそばを通るんだ'], ['ほうき星', 'きみの、つぎの手も、ぼくには見えちゃう。勝ったら同じ手、負けたら、かえるんでしょ？']],
    mid: ['ほうき星', 'あれっ、ぼくの読みが、はずれた！'],
    after: [['ほうき星', 'すごーい！　きみ、速いね！'], ['ほうき星', 'ぼくの尾はね、通るたびに、すこしずつ、へっていくんだ'], ['勇者', 'へって……どうなるの？'], ['ほうき星', 'いつか、なくなる。でも、こぼれた光は、地球で流れ星になるんだって。だれかの、ねがいごとになるの'], ['ほうき星', 'それって、すてきでしょ？　赤い星まで、送ってあげる！']], lose: ['ほうき星', 'また、76年後ね！']},
  {foe: 'rover', name: '赤い星の探査車', bg: 'mars', hp: 2410, atk: 73, ai: {repeat: 0.55, late: {next: 0.8}}, item: ['makura', 1],
    before: [['探査車', 'ピコ。せいめいたい、はっけん。データ、とります'], ['探査車', 'わたしは、15年、この砂の谷を、ひとりで走っている'], ['探査車', '地球からの命令は、8年前に、とだえた。でも、走るのは、やめない']],
    mid: ['探査車', 'ピコ……。走り方を、かえます'],
    after: [['探査車', 'ピコ。まけ、を、きろくします'], ['探査車', '命令がなくても、わたしは、まいにち、夕日を、とりつづけた'], ['探査車', '青い夕日。地球では、見られない色'], ['勇者', 'その写真、見せて'], ['探査車', '……はじめて、だれかに、見せます。ピコ。このまくらも、つんでおきます。輪の星は、ねむくなるほど、遠い']], lose: ['探査車', 'ピコ。また、走ります']},
  {foe: 'dosei', name: '輪の星の見はり', bg: 'saturn', hp: 2450, atk: 73, ai: {stay: 0.85}, item: ['gyunyu', 2],
    before: [['見はり', 'この輪は、こおりのかけら。ひとつひとつが、地球の子どもの、わすれた夢だ'], ['見はり', 'わたしは、それを、ひろいあつめている'], ['見はり', 'わたしの手は、勝てば同じ。負ければ、かえる']],
    mid: ['見はり', 'ふむ……。くせを、見ぬかれた'],
    after: [['見はり', 'みごとだ'], ['見はり', 'ほら、このかけらを見てごらん。きみの夢も、ここにあった'], ['勇者', 'ぼくの……？'], ['見はり', '「ゆうしゃになりたい」と、書いてある。いま、それを、かなえにきたのだな'], ['見はり', '……牛乳を持っていけ。この先は、時が、とまる場所だ']], lose: ['見はり', '夢は、にげない']},
  {foe: 'toki', name: '時のとまった人', bg: 'bhole', hp: 2490, atk: 74, ai: {copy2: 0.8, late: {guess: 0.85}}, item: ['onigiri', 2],
    before: [['時の人', '……来たのか。ここでは、時が、とまっている'], ['時の人', 'わたしは、黒い穴を見にきて、ここで、うごけなくなった。地球では、もう、100年たっている'], ['時の人', 'ふたつ前の、きみの手を、おぼえている。それが、わたしのじゃんけんだ']],
    mid: ['時の人', '……時が、うごきだした'],
    after: [['時の人', '負けた。ふしぎだ。むねが、あたたかい'], ['時の人', 'わたしには、妻がいた。帰ると、やくそくした'], ['勇者', '……'], ['時の人', 'もう、会えない。だが、きみが勝ったことで、わたしの時計が、また、うごいた'], ['時の人', '行きなさい。この先の、花畑に、くじらがいる']], lose: ['時の人', 'また、時が、とまる']},
  {foe: 'kujira', name: '星雲のくじら', bg: 'nebula', hp: 2530, atk: 75, ai: {most: 0.8, late: {avoid: 0.95}}, item: ['gyunyu', 2],
    before: [['くじら', 'ボオォォ……。ちいさな、ゆうしゃ'], ['くじら', 'わたしは、星を食べて、星を生む。この花畑は、わたしのおなかから、生まれた'], ['くじら', 'きみが、よく出す手を、わたしは、おぼえている']],
    mid: ['くじら', 'ボオォ……。泳ぎを、かえよう'],
    after: [['くじら', 'ボオォォ……。うれしい、まけだ'], ['くじら', 'むかし、わたしにも、こどもがいた。こどもは、星になって、いまも、あそこで光っている'], ['勇者', 'あの、いちばん明るい星？'], ['くじら', 'そう。きみが勝つたびに、すこし、明るくなった気がする'], ['くじら', 'せなかに、乗りなさい。太陽の帆まで、つれていこう']], lose: ['くじら', 'ボオォ……。ゆっくりで、いい']},
  {foe: 'taiyo', name: '太陽の帆の船長', bg: 'corona', hp: 2560, atk: 75, ai: {counter: 0.75, late: {guess: 0.9}}, item: ['makura', 1],
    before: [['船長', 'あつい、あつい！　ようこそ、光の帆の船へ！'], ['船長', 'この帆は、太陽の光だけで、走るんだ。燃料は、いらない'], ['船長', 'わしは、きみの手に勝つ手を、つぎに出す。あつい勝負をしようぜ！']],
    mid: ['船長', 'おお、帆の風が、かわったな！'],
    after: [['船長', 'あっはっは！　まけた、まけた！'], ['船長', 'わしは、むかし、地球の港で、船を沈めてしまった。それから、海がこわくなった'], ['船長', 'だから、空の海に来た。でも、きみを見て、思い出したよ。船は、こわくても、出すものだ'], ['勇者', 'いつか、地球の海にも？'], ['船長', 'ああ。帰ったら、また、船を出す。……この先は、銀河のまんなか。番人が、待っている']], lose: ['船長', 'あつさが、足りんぞ！']},
  {foe: 'orion', name: '銀河の番人', bg: 'galaxy', hp: 2600, atk: 76, boss: true, ai: {guess: 0.8, late: {most: 0.9}},
    before: [['番人', '……ここまで、来たか。地球の子よ'], ['番人', 'わたしは、この星の橋を、何億年も守ってきた'], ['番人', '王も、大将も、みな、ここで、わたしに負けた'], ['番人', 'きみの、つぎの手は、もう、わかっている。さあ、来い']],
    mid: ['番人', '……読めない。きみの手が、読めない'],
    after: [['番人', '……負けた。何億年ぶりだろう'], ['番人', 'わたしは、ずっと、ひとりで、この橋を守ってきた。だれも、わたらせないために'], ['番人', 'でも、ほんとうは、だれかに、わたってほしかったのかもしれない'], ['勇者', 'いっしょに、わたろう'], ['番人', '……ありがとう。この橋の先に、宇宙人の星がある。じゃんけんを、はじめて考えた者たちの星だ'], ['勇者', 'じゃんけんを……はじめて？'], ['番人', '行け。宇宙人たちが、きみを、待っている']], lose: ['番人', '星の橋は、まだ、とじている']},
];

// ================= 第10章から：144ドット・背中から当たる2つ目の光（ふちの光）・光る胞子と手前の玉ぼけ =================
const S9 = fn => P => { const g = P.g; g.save(); g.scale(1.8, 1.8); fn(P, g); g.restore(); };
const HSPR9 = {
  hero9(P) { // 勇者（宇宙人の星へ。胸に、ことばを訳す緑のバッジ）
    const g = P.g; g.save(); g.scale(9 / 8, 9 / 8); HSPR8.hero8(P); P.ell(56, 75, 3.4, 3.4, '#3ac880'); P.ell(56, 75, 2, 2, '#c8ffe0', 1); P.dot(55, 73.6, '#ffffff', 1, 1); g.restore();
  },
  nyukoku: S9((P, g) => { // 入国係（はんこを持つ、緑の宇宙人）
    for (const x of [31, 42]) { P.box(x, 67, 8, 10, 3, '#2a3a7a'); P.box(x - 1, 75, 10, 4, 2, '#1a1a2a'); }
    P.box(27, 44, 26, 26, 7, '#3a6ad8'); P.rect(38.5, 46, 3, 20, '#f2d040', 1); P.ell(33, 51, 2.4, 2.4, '#f2d040'); P.rect(29, 62, 22, 2, '#2a4aa8', 1);
    for (const s of [-1, 1]) P.box(40 + s * 15 - 4, 46, 8, 16, 4, '#3a6ad8');
    P.ell(25, 64, 4, 3.6, '#7ae070'); P.ell(55, 64, 4, 3.6, '#7ae070');
    P.box(52, 54, 8, 9, 2, '#9a6a3a'); P.rect(50.5, 62, 11, 4, '#e83a5a', 1); P.rect(52, 65.6, 8, 1, '#ff8aa0', 1);
    for (const [x, dx] of [[32, -6], [40, 0], [48, 6]]) { P.line(x, 19, x + dx, 7, '#5ac050', 1.3); P.ell(x + dx, 6, 2.3, 2.3, '#e0ff70'); }
    P.ell(40, 30, 17, 15, '#7ae070'); P.ell(40, 36, 12, 7, 'rgba(60,140,60,.25)', 1);
    for (const x of [33, 47]) { P.ell(x, 30, 4.8, 5.8, '#0e1820'); P.ell(x - 1.4, 28, 1.5, 1.9, '#ffffff', 1); P.dot(x + 1.4, 32, '#7af0ff', 1, 1); }
    arc6(P, 40, 37, 3, 0.3, Math.PI - 0.3, '#2a5a2a', 0.8); P.ell(29, 35, 2, 1.2, 'rgba(255,150,170,.5)', 1); P.ell(51, 35, 2, 1.2, 'rgba(255,150,170,.5)', 1);
  }),
  hikotake: S9((P, g) => { // 光るキノコの子（森のあかり係）
    P.ell(35, 77, 5, 2.6, '#bcb4a4'); P.ell(45, 77, 5, 2.6, '#bcb4a4');
    P.box(31, 48, 18, 29, 7, '#ece4d4'); P.line(32, 62, 23, 68, '#dcd4c4', 2.6); P.line(48, 62, 57, 66, '#dcd4c4', 2.6); P.ell(22, 69, 2.4, 2.4, '#ece4d4'); P.ell(58, 66, 2.4, 2.4, '#ece4d4');
    for (const x of [36, 44]) { P.ell(x, 61, 2.1, 2.8, '#1a1220'); P.dot(x - 1, 60, '#ffffff', 1, 1); }
    arc6(P, 40, 65.5, 2.2, 0.3, Math.PI - 0.3, '#6a4a5a', 0.7); P.ell(33, 65, 2, 1.1, 'rgba(255,140,180,.55)', 1); P.ell(47, 65, 2, 1.1, 'rgba(255,140,180,.55)', 1);
    P.ell(40, 54, 23, 3.6, '#bcd8ff'); for (let x = 20; x <= 60; x += 3) P.line(x, 52, 40 + (x - 40) * 0.7, 56.5, 'rgba(90,120,200,.5)', 0.5);
    P.ell(40, 40, 27, 15, '#2a7ae8'); P.ell(40, 38, 22, 10, 'rgba(120,200,255,.35)', 1);
    for (const [x, y, r] of [[28, 38, 3], [40, 31, 3.6], [52, 37, 2.6], [34, 46, 2], [47, 45, 2.4], [20, 45, 1.6], [60, 44, 1.8]]) { P.ell(x, y, r, r * 0.86, '#d8fcff'); P.ell(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.3, '#ffffff', 1); }
  }),
  tabibito: S9((P, g) => { // 砂の旅人（ふたつの太陽を追う）
    P.rect(61, 14, 3, 65, '#6a4a2a'); P.poly([[62.5, 4], [66.6, 11], [62.5, 18], [58.4, 11]], '#ffb060'); P.dot(61.5, 8, '#fff4d0', 1.4, 2);
    P.poly([[25, 38], [55, 38], [62, 79], [18, 79]], '#c89a5a'); for (const [x0, x1] of [[30, 24], [38, 36], [46, 48], [52, 58]]) P.line(x0, 46, x1, 78, 'rgba(100,66,26,.45)', 1);
    for (let x = 19; x < 61; x += 6) P.poly([[x, 78], [x + 3, 82], [x + 6, 78]], '#b08448');
    P.poly([[27, 38], [53, 38], [56, 50], [24, 50]], '#a8442a'); P.line(30, 44, 50, 44, 'rgba(255,200,140,.4)', 0.8);
    P.ell(60, 48, 3.6, 3.6, '#5a8a6a');
    P.ell(40, 28, 13.5, 13, '#b8864a'); P.ell(40, 30.5, 9.4, 9, '#24160e');
    for (const x of [35.6, 44.4]) { P.ell(x, 29.6, 3.4, 3, '#2a2a30'); P.ell(x, 29.6, 2.4, 2, '#5ae0f0', 1); P.dot(x - 1.2, 28.6, '#e8ffff', 1, 1); }
    P.rect(38.6, 29, 2.8, 1.4, '#3a2a1a', 1); P.rect(32, 35, 16, 4, '#a8442a', 1);
  }),
  suishomon: S9((P, g) => { // 水晶の門番（谷を守る、すきとおった体）
    for (const s of [-1, 1]) { const x = 40 + s * 22; P.poly([[x - s * 4, 46], [x + s * 2, 50], [x + s * 4, 66], [x - s * 2, 70], [x - s * 6, 60]], '#6ad0f8'); P.poly([[x - s * 4, 46], [x + s * 2, 50], [x - s * 1, 58]], '#c8f8ff', 1); }
    P.poly([[30, 72], [37, 72], [36, 79], [28, 79]], '#4ab0e0'); P.poly([[43, 72], [50, 72], [52, 79], [44, 79]], '#4ab0e0');
    P.poly([[24, 44], [40, 36], [56, 44], [54, 72], [40, 77], [26, 72]], '#8ae8ff'); P.poly([[40, 36], [56, 44], [40, 57]], '#d4faff', 1); P.poly([[24, 44], [40, 57], [26, 72]], '#4aaee0', 1); P.poly([[40, 57], [54, 72], [40, 77]], '#5ac0ec', 1);
    P.ell(40, 56, 4, 4, '#ff60c0'); P.ell(39, 55, 1.6, 1.6, '#ffd0f0', 1);
    P.poly([[32, 22], [40, 13], [48, 22], [46, 34], [34, 34]], '#a8f0ff'); P.poly([[40, 13], [48, 22], [40, 25]], '#e4fdff', 1); P.poly([[44, 16], [51, 3], [50, 20]], '#d8fcff'); P.poly([[34, 18], [29, 7], [32, 21]], '#c0f4ff');
    P.rect(35, 25, 3, 3, '#ff60c0', 1); P.rect(42, 25, 3, 3, '#ff60c0', 1); P.dot(35, 25, '#ffd0f0', 1, 1); P.dot(42, 25, '#ffd0f0', 1, 1);
  }),
  gakusha: S9((P, g) => { // じゃんけん学者（4本の手で、本を読む）
    P.poly([[28, 42], [52, 42], [58, 79], [22, 79]], '#7a4ac8'); P.rect(38.5, 44, 3, 35, '#f2d040', 1); for (const y of [56, 68]) P.line(25, y, 55, y, 'rgba(255,220,120,.35)', 0.6);
    P.line(30, 48, 18, 40, '#9ad0a0', 2.8); P.line(50, 48, 62, 40, '#9ad0a0', 2.8); P.line(30, 58, 19, 64, '#9ad0a0', 2.6); P.line(50, 58, 61, 64, '#9ad0a0', 2.6);
    P.box(9, 33, 11, 8, 1, '#c83a3a'); P.rect(10, 34, 9, 1, '#f2e8c8', 1); P.box(60, 33, 11, 8, 1, '#3a8ac8'); P.rect(61, 34, 9, 1, '#f2e8c8', 1);
    P.box(13, 63, 10, 4, 2, '#f2e8c8'); P.box(57, 62, 12, 4, 2, '#f2e8c8'); P.line(14, 65, 21, 65, 'rgba(80,60,40,.5)', 0.4);
    for (const x of [36, 40, 44]) P.line(x, 36, x + (x - 40) * 0.2, 45, '#7ab080', 1.7);
    P.ell(40, 25, 12, 16, '#9ad0a0'); P.ell(40, 15, 8, 5, 'rgba(255,255,255,.18)', 1);
    for (const x of [35, 45]) { P.ell(x, 28, 3.6, 3.6, '#e8f8ff'); P.ell(x, 28.4, 1.5, 1.5, '#101010', 1); arc6(P, x, 28, 4, 0, Math.PI * 2, '#f2d040', 0.8); }
    P.line(38.8, 28, 41.2, 28, '#f2d040', 0.8);
  }),
  mitsume: S9((P, g) => { // 三つ目の漁師（むらさきの海で、光る魚を待つ）
    P.line(54, 52, 75, 9, '#6a4a2a', 1.5); P.line(75, 9, 77, 40, 'rgba(220,230,255,.6)', 0.4); P.ell(77, 41, 2.2, 2.2, '#ffe060');
    for (const x of [30, 41]) P.box(x, 67, 9, 11, 3, '#2a3a5a');
    P.box(26, 40, 28, 30, 9, '#8a5ad8'); P.box(30, 48, 20, 19, 3, '#e8c870'); for (let x = 32; x < 50; x += 4) P.line(x, 49, x, 66, 'rgba(140,100,30,.3)', 0.5);
    for (let k = 0; k < 6; k++) P.line(26 + k * 2, 40, 22 + k * 3, 64, 'rgba(200,220,180,.55)', 0.5); P.line(22, 52, 36, 46, 'rgba(200,220,180,.55)', 0.5); P.line(22, 58, 38, 50, 'rgba(200,220,180,.55)', 0.5);
    P.ell(54, 52, 4, 3.6, '#9a6ae8'); P.ell(26, 58, 4, 3.6, '#9a6ae8');
    P.ell(40, 28, 15, 13, '#9a6ae8'); P.poly([[18, 21], [40, 7], [62, 21]], '#e8c870'); P.line(22, 20, 58, 20, 'rgba(140,100,30,.5)', 0.8);
    for (const [x, y] of [[32, 27], [40, 24], [48, 27]]) { P.ell(x, y, 3, 3.6, '#ffffff'); P.ell(x, y + 0.6, 1.5, 1.8, '#2a1040', 1); P.dot(x - 1, y - 1.4, '#ffffff', 1, 1); }
    arc6(P, 40, 34, 3, 0.4, Math.PI - 0.4, '#4a2a6a', 0.8);
  }),
  kancho9: S9((P, g) => { // 博物館の館長ロボ（じゃんけんの歴史を、ぜんぶ覚えている）
    P.box(27, 70, 26, 6, 3, '#8a7a5a'); P.ell(32, 77, 4, 3, '#3a3a40'); P.ell(48, 77, 4, 3, '#3a3a40'); P.ell(32, 77, 1.6, 1.2, '#8a8a90', 1); P.ell(48, 77, 1.6, 1.2, '#8a8a90', 1);
    P.line(28, 48, 17, 58, '#a89060', 3); P.line(52, 48, 62, 56, '#a89060', 3); P.poly([[14, 57], [19, 60], [15, 63]], '#7a6a4a'); P.rect(61, 40, 2, 38, '#3a2a1a'); P.ell(62, 40, 3, 2, '#f2c440');
    P.box(27, 42, 26, 29, 4, '#c8b080'); for (const x of [34, 46]) { P.ell(x, 50, 3, 3, '#3a2a1a'); P.line(x, 50, x + 1.6, 48, '#f2e8c8', 0.5); }
    P.box(31, 57, 18, 9, 1, '#102018'); for (const [x, c] of [[33, '#5af08a'], [39, '#5af08a'], [45, '#5af08a']]) P.rect(x, 59, 3, 5, c, 1); P.rect(29, 68, 22, 1.4, '#8a7a5a', 1);
    P.box(30, 21, 20, 19, 4, '#d8c090'); P.ell(35, 29, 4, 4, '#202020'); P.ell(35, 29, 2.6, 2.6, '#ffd060', 1); P.ell(45, 29, 2.6, 2.6, '#ffd060', 1); P.line(39, 29, 43, 32, '#f2c440', 0.5); P.line(31, 29, 30, 38, '#f2c440', 0.4);
    P.poly([[33, 35], [40, 33], [47, 35], [44, 37], [40, 35.6], [36, 37]], '#5a4a3a');
    P.box(32, 8, 16, 13, 1, '#2a2a30'); P.rect(28, 19, 24, 3, '#2a2a30'); P.rect(32, 16, 16, 2, '#c83a3a', 1);
  }),
  deshi: S9((P, g) => { // 長老の弟子（宙にうかんで、目をとじて考える）
    P.ell(40, 77, 15, 2.6, 'rgba(160,255,220,.55)', 1); P.ell(40, 77, 9, 1.4, 'rgba(230,255,245,.8)', 1);
    arc6(P, 40, 29, 19, 0, Math.PI * 2, 'rgba(255,236,170,.75)', 1.2); arc6(P, 40, 29, 21, Math.PI * 1.15, Math.PI * 1.85, 'rgba(255,236,170,.4)', 0.8);
    P.ell(40, 69, 19, 6.4, '#e07a2a'); P.poly([[26, 44], [54, 44], [57, 69], [23, 69]], '#f08a3a'); P.poly([[31, 44], [37, 44], [52, 69], [46, 69]], '#c83a3a');
    for (let k = 0; k < 9; k++) { const a = Math.PI * (0.15 + k * 0.088); P.ell(40 + Math.cos(a) * 9, 44 + Math.sin(a) * 7, 1.3, 1.3, '#6a3a1a'); }
    P.ell(40, 56, 4.4, 4, '#a8e0ff'); P.line(36, 50, 40, 55, '#a8e0ff', 2.2); P.line(44, 50, 40, 55, '#a8e0ff', 2.2);
    P.poly([[28, 27], [17, 20], [28, 34]], '#a8e0ff'); P.poly([[52, 27], [63, 20], [52, 34]], '#a8e0ff');
    P.ell(40, 29, 13, 13, '#a8e0ff'); P.ell(40, 22, 1.7, 1.7, '#ff6aa0', 1);
    for (const x of [35, 45]) arc6(P, x, 29, 2.6, 0.2, Math.PI - 0.2, '#2a4a6a', 0.8); arc6(P, 40, 34.6, 2, 0.4, Math.PI - 0.4, '#4a6a8a', 0.6);
  }),
  futago: S9((P, g) => { // 光の双子（ふたりで、ひとつの手を出す）
    for (const [cx, c, c2] of [[29, '#ff9ad8', '#c85aa8'], [51, '#8af0ff', '#3aa8c8']]) {
      P.box(cx - 6, 68, 5, 10, 2, c2); P.box(cx + 1, 68, 5, 10, 2, c2); P.box(cx - 8, 50, 16, 20, 6, c2); P.rect(cx - 6, 56, 12, 2, 'rgba(255,255,255,.35)', 1);
      P.line(cx, 29, cx, 21, c2, 1.1); P.ell(cx, 20, 2.2, 2.2, '#fff6a0');
      P.ell(cx, 40, 10.5, 11, c); for (const s of [-1, 1]) { P.ell(cx + s * 3.8, 40, 2.4, 3.4, '#101020'); P.dot(cx + s * 3.8 - 1, 38, '#ffffff', 1, 1); }
      arc6(P, cx, 45, 2, 0.3, Math.PI - 0.3, '#6a2a5a', 0.6);
    }
    P.line(36, 59, 44, 59, '#e8d8f8', 2.6); P.ell(40, 59, 3.4, 3.4, '#ffffff'); P.ell(40, 59, 1.6, 1.6, '#fffbe0', 1);
  }),
  shiso: S9((P, g) => { // じゃんけんの始祖（3本の手で、グー・チョキ・パーを考えた）
    P.poly([[13, 40], [67, 40], [75, 79], [5, 79]], '#1a1440'); for (const [x, y] of [[12, 60], [20, 72], [66, 58], [70, 74], [16, 50], [62, 66]]) P.dot(x, y, '#fff6c8', 1, 1);
    P.poly([[26, 38], [54, 38], [58, 79], [22, 79]], '#3a2a7a'); P.line(40, 40, 40, 79, '#f2c440', 1); P.line(24, 70, 56, 70, 'rgba(242,196,64,.6)', 0.8);
    P.line(26, 46, 12, 33, '#7ac8a8', 4.2); P.ell(11, 30, 5.4, 5.2, '#7ac8a8'); for (const y of [27, 30, 33]) P.line(8, y, 14, y, 'rgba(40,90,70,.5)', 0.6);
    P.line(54, 46, 68, 33, '#7ac8a8', 4.2); P.ell(69, 30, 5, 5.4, '#7ac8a8'); for (const a of [-1.2, -0.7, -0.2, 0.3]) P.line(69, 30, 69 + Math.cos(a - 1.2) * 9, 30 + Math.sin(a - 1.2) * 9, '#7ac8a8', 2);
    P.line(40, 52, 40, 61, '#7ac8a8', 3.2); P.line(40, 60, 35, 68, '#7ac8a8', 2.4); P.line(40, 60, 45, 68, '#7ac8a8', 2.4);
    P.ell(40, 24, 12, 14, '#7ac8a8'); P.ell(40, 18, 8, 5, 'rgba(255,255,255,.16)', 1);
    for (const x of [35, 45]) { P.ell(x, 25, 3.6, 2, '#f0fff8', 1); P.ell(x, 25, 1.2, 1.2, '#f2c440', 1); }
    for (const x of [36, 40, 44]) P.line(x, 34, x + (x - 40) * 0.4, 42, 'rgba(200,255,230,.7)', 1);
    P.poly([[28, 14], [32, 3], [36, 11], [40, 1], [44, 11], [48, 3], [52, 14]], '#f2c440'); P.ell(40, 8, 1.7, 1.7, '#ff4a6a', 1); P.ell(32, 9, 1.1, 1.1, '#5af0ff', 1); P.ell(48, 9, 1.1, 1.1, '#5af0ff', 1);
  }),
};
const GLOW9 = {hero9: [63, 84, '#60ffb0', 0.14], nyukoku: [72, 11, '#e0ff70', 0.16], hikotake: [72, 70, '#a8f0ff', 0.32], tabibito: [112, 20, '#ffb060', 0.22], suishomon: [72, 101, '#ff70d0', 0.2],
  mitsume: [139, 74, '#ffe060', 0.2], kancho9: [72, 110, '#5af08a', 0.14], deshi: [72, 52, '#ffecaa', 0.24], futago: [72, 106, '#fffbe0', 0.3], shiso: [72, 14, '#f2c440', 0.26]};
Object.assign(GLOW4, GLOW9);

// ---- 第10章の仕上げ：背中から当たる2つ目の光（ふち）、光る胞子、手前の玉ぼけ
function bokeh9(g, W, H, t, cam, col, n, seed) { const R = seeded(seed), [r, gg, b] = hexRGB(col); for (let i = 0; i < n; i++) { const rr = W * (0.018 + R() * 0.04), sp = 1.5 + R() * 3, L = W + rr * 4, x = ((R() * L + t * sp - cam * 2.2) % L + L) % L - rr * 2, y = H * (0.05 + R() * 0.9) + Math.sin(t * 0.4 + i) * H * 0.02, a = (0.045 + R() * 0.05) * (0.7 + 0.3 * Math.sin(t * 0.8 + i * 2)); g.fillStyle = `rgba(${r},${gg},${b},${a.toFixed(3)})`; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); g.strokeStyle = `rgba(${r},${gg},${b},${(a * 1.7).toFixed(3)})`; g.lineWidth = Math.max(1, rr * 0.08); g.stroke(); } }
function spores9(g, W, H, t, col, n, seed) { const R = seeded(seed), [r, gg, b] = hexRGB(col); for (let i = 0; i < n; i++) { const sp = 3 + R() * 6, x = R() * W + Math.sin(t * (0.5 + R()) + i) * W * 0.02, y = H - ((R() * H + t * sp) % H), f = 0.5 + 0.5 * Math.sin(t * (1 + R() * 2) + i * 3), rr = Math.max(2, W * 0.006 * (0.6 + R())), z = rr > 3.5 ? 2 : 1; glow(g, x, y, rr * 3, `rgba(${r},${gg},${b},${(0.16 * f).toFixed(3)})`); g.fillStyle = `rgba(${r},${gg},${b},${(0.5 + 0.5 * f).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), z, z); } }
function post9(g, key, W, H, t, cam, ents) { // 第10章：背中から当たる2つ目の光（ふち）、光る胞子、手前の玉ぼけ
  post8(g, key, W, H, t, cam, ents); const B = BG3[key] || {};
  g.globalCompositeOperation = 'lighter';
  if (B.rim2) { const [rx, ry, col, ra] = B.rim2; for (const e of ents) { if (e.a <= 0.05) continue; const cx = e.x + e.s / 2, cy = e.y + (e.h || e.s) / 2, dir = ((Math.round(Math.atan2(ry * H - cy, rx * W - cx) / (Math.PI / 4)) % 8) + 8) % 8; g.globalAlpha = Math.min(1, (ra || 0.7) * e.a * (0.85 + Math.sin(t * 1.3) * 0.15)); g.drawImage(rimSprite(e.spr, dir, col), Math.round(e.x), Math.round(e.y), e.s, e.h || e.s); } g.globalAlpha = 1; }
  if (B.spores) spores9(g, W, H, t, B.spores[0], B.spores[1], 901);
  if (B.bokeh) bokeh9(g, W, H, t, cam, B.bokeh[0], B.bokeh[1], 902);
  g.globalCompositeOperation = 'source-over';
}
// ---- 第10章の景色の部品
function dome9(g, x, base, r, col, hl, win) { g.fillStyle = col; g.beginPath(); g.arc(x, base, r, Math.PI, 0); g.fill(); g.fillStyle = hl; g.beginPath(); g.arc(x - r * 0.25, base - r * 0.35, r * 0.45, Math.PI * 1.05, Math.PI * 1.6); g.lineTo(x - r * 0.25, base - r * 0.35); g.fill(); if (win) { g.fillStyle = win; for (let k = 0; k < 5; k++) g.fillRect(Math.round(x - r * 0.7 + k * r * 0.32), Math.round(base - r * 0.3), Math.max(1, Math.round(r * 0.12)), Math.max(1, Math.round(r * 0.1))); } }
function shroom9(g, x, base, h, cap, stem, dot) { const w = h * 0.55; g.fillStyle = stem; g.fillRect(Math.round(x - h * 0.05), Math.round(base - h * 0.8), Math.max(1, Math.round(h * 0.1)), Math.round(h * 0.8)); g.fillStyle = cap; g.beginPath(); g.ellipse(x, base - h * 0.8, w, h * 0.26, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(x - w), Math.round(base - h * 0.8), Math.round(w * 2), Math.max(1, Math.round(h * 0.03))); if (dot) { const R = seeded(Math.round(x * 7 + h)); g.fillStyle = dot; for (let k = 0; k < 6; k++) { const u = R() * 2 - 1, v = R(); g.fillRect(Math.round(x + u * w * 0.75), Math.round(base - h * 0.8 - v * h * 0.2 * Math.sqrt(1 - u * u)), Math.max(1, Math.round(h * 0.03)), Math.max(1, Math.round(h * 0.03))); } } }
function spire9(g, x, base, w, h, lit, mid, dk) { shape(g, [[x - w, base], [x, base - h], [x + w * 0.2, base - h * 0.9], [x + w, base]], mid); shape(g, [[x - w, base], [x, base - h], [x - w * 0.15, base]], lit); shape(g, [[x + w * 0.2, base - h * 0.9], [x + w, base], [x + w * 0.35, base]], dk); }
function dune9(g, W, base, h, col, hl, R) { const p = [[0, base + 2]]; for (let k = 0; k <= 12; k++) p.push([W * k / 12, base - h * (0.3 + 0.7 * Math.abs(Math.sin(k * 0.9 + R() * 2)))]); p.push([W, base + 2]); g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = hl; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i]; i > 1 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
function hand9(g, x, base, s, kind, col, hl) { // 大きな手の像（グー・チョキ・パー）
  g.fillStyle = col; g.fillRect(Math.round(x - s * 0.18), Math.round(base - s * 0.55), Math.round(s * 0.36), Math.round(s * 0.55));
  oval(g, x, base - s * 0.7, s * 0.3, s * 0.24, col);
  if (kind === 'paper') for (let k = -2; k <= 2; k++) { g.save(); g.translate(x + k * s * 0.11, base - s * 0.85); g.rotate(k * 0.18); g.fillStyle = col; g.fillRect(Math.round(-s * 0.045), Math.round(-s * 0.32), Math.round(s * 0.09), Math.round(s * 0.32)); g.restore(); }
  if (kind === 'scissors') for (const k of [-1, 1]) { g.save(); g.translate(x + k * s * 0.06, base - s * 0.88); g.rotate(k * 0.3); g.fillStyle = col; g.fillRect(Math.round(-s * 0.05), Math.round(-s * 0.36), Math.round(s * 0.1), Math.round(s * 0.36)); g.restore(); }
  if (kind === 'rock') for (let k = -1; k <= 2; k++) oval(g, x + (k - 0.5) * s * 0.13, base - s * 0.86, s * 0.07, s * 0.06, col);
  g.fillStyle = hl; g.fillRect(Math.round(x - s * 0.18), Math.round(base - s * 0.55), Math.max(1, Math.round(s * 0.06)), Math.round(s * 0.55)); oval(g, x - s * 0.12, base - s * 0.76, s * 0.08, s * 0.06, hl);
}
function isle9(g, x, y, w, h, top, rock, R) { const p = [[x - w, y]]; for (let k = 0; k <= 8; k++) { const u = k / 8; p.push([x + w * (1 - u * 2) * -1, y + h * Math.sin(Math.PI * u) * (0.6 + R() * 0.5)]); } shape(g, p, rock); g.fillStyle = 'rgba(0,0,0,.22)'; for (let k = 0; k < 6; k++) g.fillRect(Math.round(x - w * 0.6 + R() * w * 1.2), Math.round(y + R() * h * 0.6), 1, Math.round(h * 0.3)); oval(g, x, y, w, h * 0.12, top); }
const BG9 = {
  aport: { // 宇宙人の星の宇宙港：緑とむらさきの空、ふたつの月
    sun: [0.82, 0.16], cast: 0.45, dof: 1, ndof: 2, flare: [0.82, 0.16, '#e8fff0'], streak: [[0.82, 0.16, '#b8ffe0', 0.8]], bloom: 0.3, thr: 232, grain: 0.06, rim2: [0.08, 0.2, '#ff7ae0', 0.7], bokeh: ['#9affe0', 7],
    grade: {mul: ['#f0fff6', '#f4ecff'], add: 'rgba(120,255,200,.025)'},
    far(g, W, H, fy) { const R = seeded(601); sky5(g, W, fy, ['#1a0e3a', '#3a2a7a', '#3a8a8a', '#a8f0c8']); stars8(g, W, fy * 0.5, 120, 602, 0, fy * 0.5);
      glow(g, W * 0.82, fy * 0.16, W * 0.34, 'rgba(220,255,236,.5)'); oval(g, W * 0.82, fy * 0.16, W * 0.026, W * 0.026, '#f4fff8');
      planet8(g, W * 0.22, fy * 0.2, W * 0.08, {base: ['#ffd8f4', '#c86ab8', '#4a1a5a'], lx: 0.8, ly: -0.2, atm: '#ffa8f0'}); planet8(g, W * 0.36, fy * 0.1, W * 0.03, {base: ['#e8f4ff', '#8aa8c8', '#2a3a5a'], lx: 0.8, ly: 0});
      ridge6(g, W, fy * 0.86, fy * 0.2, '#5a7aa0', R, 11); ridge6(g, W, fy * 0.94, fy * 0.12, '#3a5a7a', R, 9);
      for (let k = 0; k < 7; k++) { const x = W * (0.08 + k * 0.14 + R() * 0.04), h = fy * (0.25 + R() * 0.3); g.fillStyle = '#2a3a5a'; g.fillRect(Math.round(x - 2), Math.round(fy - h), 4, Math.round(h)); dome9(g, x, fy - h, W * (0.02 + R() * 0.02), '#4a6a9a', 'rgba(200,255,240,.35)', 'rgba(255,240,170,.8)'); }
      for (let k = 0; k < 5; k++) dome9(g, W * (0.05 + k * 0.22 + R() * 0.05), fy, W * (0.05 + R() * 0.04), '#3a4a7a', 'rgba(160,255,230,.3)', 'rgba(140,255,200,.75)');
      for (let k = 0; k < 3; k++) { const x = W * (0.2 + k * 0.3), y = fy * (0.4 + R() * 0.2), w = W * 0.04; oval(g, x, y, w, w * 0.25, '#c8d0e0'); oval(g, x, y - w * 0.12, w * 0.4, w * 0.2, 'rgba(140,240,255,.7)'); g.fillStyle = 'rgba(255,120,160,.8)'; g.fillRect(Math.round(x - w), Math.round(y), 1, 1); g.fillRect(Math.round(x + w - 1), Math.round(y), 1, 1); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#5a6a88', '#8a9ab4', '#4a5470']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 10; k++) { const u = k / 9, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(20,24,44,.4)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -9; k <= 9; k++) { g.strokeStyle = 'rgba(20,24,44,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.035, fy); g.lineTo(W / 2 + k * W * 0.15, H); g.stroke(); }
      for (const s of [-1, 1]) { g.strokeStyle = 'rgba(120,255,200,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 + s * W * 0.06, fy); g.lineTo(W / 2 + s * W * 0.42, H); g.stroke(); }
      oval(g, W * 0.5, fy + (H - fy) * 0.55, W * 0.3, (H - fy) * 0.16, 'rgba(255,220,120,.12)'); g.strokeStyle = 'rgba(255,220,120,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.5, fy + (H - fy) * 0.55, W * 0.3, (H - fy) * 0.16, 0, 0, Math.PI * 2); g.stroke(); },
    near(g, W, H, fy) { for (const x of [W * 0.02, W * 0.97]) { g.fillStyle = '#2a3048'; g.fillRect(Math.round(x - W * 0.012), Math.round(H * 0.3), Math.round(W * 0.024), Math.round(H * 0.7)); oval(g, x, H * 0.3, W * 0.02, W * 0.02, '#8affd0'); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 2; i++) { const p = (t * 0.03 + i * 0.5) % 1, x = W * (0.25 + i * 0.4), y = fy * (0.9 - p * 0.9); oval(g, x, y, W * 0.012, W * 0.004, '#d8e0f0'); glow(g, x, y + W * 0.008, W * 0.012, 'rgba(160,255,220,.5)'); }
      for (let k = 0; k < 8; k++) { const on = Math.sin(t * 3 - k * 0.6) > 0.3; g.fillStyle = on ? 'rgba(140,255,210,.9)' : 'rgba(140,255,210,.2)'; const u = k / 8, y = fy + (H - fy) * u ** 1.4; g.fillRect(Math.round(W / 2 - W * 0.06 - W * 0.36 * u), Math.round(y), 2, 1); g.fillRect(Math.round(W / 2 + W * 0.06 + W * 0.36 * u), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.82, fy * 0.16, 10, W * 1.1, Math.PI * 0.55, Math.PI * 0.95, '#e0ffee', t, 603); motes(g, W, H, t, 10, 604, 'rgba(200,255,230,.6)', 0, W, fy * 0.5, H); },
    lights: (W, H, fy) => [{x: W * 0.82, y: fy * 0.16, r: W * 2.4, h: '#e8fff0', a: 0, s: 0.42}, {x: W * 0.08, y: fy * 0.2, r: W * 1.2, h: '#ff9ae8', a: 0.05, s: 0.22}],
  },
  afungi: { // 光るキノコの森：夜。青くひかる大きなキノコ
    sun: [0.5, 0.05], key: [0.7, 0.3, '#a8e8ff'], cast: 0.3, dof: 2, ndof: 2, bloom: 0.42, thr: 200, grain: 0.07, rim2: [0.15, 0.4, '#5af0ff', 0.8], spores: ['#9af0ff', 26], bokeh: ['#6ac8ff', 6],
    grade: {mul: ['#e8f4ff', '#e0f0ff'], add: 'rgba(40,120,255,.03)'},
    far(g, W, H, fy) { const R = seeded(611); sky5(g, W, fy, ['#02040e', '#06102a', '#0a1e3a']); stars8(g, W, fy * 0.5, 90, 612, 0, fy * 0.5);
      for (let k = 0; k < 14; k++) { const x = W * R(), h = fy * (0.3 + R() * 0.5); g.fillStyle = 'rgba(10,22,40,.9)'; g.fillRect(Math.round(x - 1), Math.round(fy - h), 3, Math.round(h)); }
      for (let k = 0; k < 9; k++) { const x = W * (0.05 + k * 0.11 + R() * 0.04), h = fy * (0.35 + R() * 0.55), cap = ['#1a5ac8', '#2a8ae8', '#3a6ad8', '#2aa0c8'][k % 4]; glow(g, x, fy - h * 0.8, h * 0.6, 'rgba(60,170,255,.22)'); shroom9(g, x, fy, h, cap, '#8a98b8', 'rgba(210,250,255,.95)'); }
      g.fillStyle = lg(g, 0, fy * 0.85, 0, fy, ['rgba(20,60,120,0)', 'rgba(40,120,200,.35)']); g.fillRect(0, Math.round(fy * 0.85), W, Math.round(fy * 0.15) + 1); },
    mid(g, W, H, fy) { const R = seeded(613); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#0e2a3a', '#14303e', '#08141e']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 1300; k++) { const y = fy + R() * (H - fy); g.fillStyle = R() < 0.5 ? 'rgba(60,140,120,.35)' : 'rgba(4,10,16,.5)'; g.fillRect(Math.round(R() * W), Math.round(y), 1 + (R() * 2 | 0), 1); }
      for (let k = 0; k < 22; k++) { const u = R(), y = fy + (H - fy) * (0.1 + u * 0.85), h = (H - fy) * (0.06 + u * 0.14); shroom9(g, R() * W, y, h, R() < 0.5 ? '#2a8ae8' : '#5ab8f8', '#c8d0e0', 'rgba(220,255,255,.95)'); }
      g.fillStyle = 'rgba(80,190,255,.08)'; g.fillRect(0, fy, W, Math.round((H - fy) * 0.3)); },
    near(g, W, H, fy) { g.fillStyle = '#04080e'; g.beginPath(); g.ellipse(W * 0.02, H * 0.08, W * 0.16, H * 0.12, 0, 0, Math.PI * 2); g.fill(); g.fillRect(Math.round(W * 0.0), Math.round(H * 0.08), Math.round(W * 0.03), Math.round(H * 0.92)); g.beginPath(); g.ellipse(W * 0.99, H * 0.9, W * 0.08, H * 0.06, 0, Math.PI, 0); g.fill(); },
    dy(g, W, H, fy, t) { const R = seeded(614); for (let i = 0; i < 14; i++) { const x = R() * W, y = fy * (0.5 + R() * 0.5) + (H - fy) * R() * 0.6, f = Math.max(0, Math.sin(t * (1.2 + R()) + i * 2)); if (f > 0.2) { g.fillStyle = `rgba(200,255,230,${(f * 0.9).toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(t + i) * 4), Math.round(y + Math.cos(t * 0.7 + i) * 3), 1, 1); } } },
    fx(g, W, H, fy, t) { const R = seeded(615); for (let k = 0; k < 6; k++) { const x = W * (0.05 + k * 0.17 + R() * 0.04); glow(g, x, fy * (0.5 + R() * 0.3), W * 0.08, `rgba(70,180,255,${(0.08 + Math.sin(t * 0.6 + k) * 0.03).toFixed(3)})`); } },
    lights: (W, H, fy) => [{x: W * 0.3, y: fy * 0.55, r: W * 0.9, h: '#7ad0ff', a: 0.05, s: 0.3}, {x: W * 0.75, y: fy * 0.45, r: W * 0.9, h: '#9ae8ff', a: 0.05, s: 0.3}, {x: W * 0.5, y: fy * 1.2, r: W * 0.8, h: '#5ab8f8', a: 0.04, s: 0.22}],
  },
  atwin: { // 二つの太陽の砂漠：夕方。もも色の空と、ならぶ砂の丘
    sun: [0.72, 0.36], cast: 0.7, dof: 1, ndof: 2, flare: [0.72, 0.36, '#ffd8a0'], streak: [[0.72, 0.36, '#ffc890', 1], [0.88, 0.26, '#ff90b0', 0.6]], bloom: 0.3, thr: 228, grain: 0.07, rim2: [0.88, 0.26, '#ff8ab8', 0.55],
    grade: {mul: ['#fff0e0', '#ffe8f0'], add: 'rgba(255,150,120,.035)'},
    far(g, W, H, fy) { const R = seeded(621); sky5(g, W, fy, ['#3a1a4a', '#a84a7a', '#f08a7a', '#ffd0a0']);
      glow(g, W * 0.72, fy * 0.36, W * 0.4, 'rgba(255,220,170,.6)'); oval(g, W * 0.72, fy * 0.36, W * 0.034, W * 0.034, '#fff8e8'); glow(g, W * 0.88, fy * 0.26, W * 0.22, 'rgba(255,150,190,.5)'); oval(g, W * 0.88, fy * 0.26, W * 0.016, W * 0.016, '#ffe0f0');
      for (let k = 0; k < 5; k++) { const y = fy * (0.12 + k * 0.08); g.fillStyle = `rgba(255,${200 - k * 10},${200 - k * 12},.18)`; g.fillRect(Math.round(W * R() * 0.5), Math.round(y), Math.round(W * (0.2 + R() * 0.3)), 1); }
      dune9(g, W, fy * 0.82, fy * 0.12, '#b8607a', 'rgba(255,200,180,.4)', R); dune9(g, W, fy * 0.9, fy * 0.12, '#c87a6a', 'rgba(255,220,180,.45)', R);
      const ax = W * 0.28, ab = fy * 0.92; shape(g, [[ax - W * 0.08, ab], [ax - W * 0.07, ab - fy * 0.3], [ax + W * 0.07, ab - fy * 0.32], [ax + W * 0.08, ab], [ax + W * 0.045, ab], [ax + W * 0.04, ab - fy * 0.2], [ax - W * 0.04, ab - fy * 0.19], [ax - W * 0.045, ab]], '#8a4a4a'); g.fillStyle = 'rgba(255,190,150,.35)'; g.fillRect(Math.round(ax - W * 0.07), Math.round(ab - fy * 0.31), Math.round(W * 0.14), 1);
      dune9(g, W, fy, fy * 0.1, '#d8906a', 'rgba(255,230,190,.5)', R); },
    mid(g, W, H, fy) { const R = seeded(623); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#e0a070', '#d89068', '#a86048']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 26; k++) { const u = k / 25, y = fy + (H - fy) * u ** 1.5; g.strokeStyle = k % 2 ? 'rgba(255,220,180,.35)' : 'rgba(120,60,40,.3)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = W * i / 30, yy = y + Math.sin(i * 0.8 + k) * (1 + u * 2); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      for (let k = 0; k < 5; k++) rock8(g, R() * W, fy + (H - fy) * (0.1 + R() * 0.5), W * (0.01 + R() * 0.02), '#e8b088', '#a8684a', '#6a3a2a', 624 + k); },
    near(g, W, H, fy) { rock8(g, W * 0.02, H * 0.95, W * 0.07, '#c88a6a', '#8a4a3a', '#4a2420', 628); rock8(g, W * 0.98, H * 0.98, W * 0.05, '#c88a6a', '#8a4a3a', '#4a2420', 629); },
    dy(g, W, H, fy, t) { fog6(g, W, fy - 4, fy + (H - fy) * 0.3, t, '#ffd0b0', 7, 625, 12); for (let i = 0; i < 16; i++) { const R = seeded(626 + i), x = (R() * W + t * (30 + R() * 30)) % W, y = fy + (H - fy) * R() * 0.7; g.fillStyle = 'rgba(255,230,200,.5)'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.72, fy * 0.36, 12, W * 1.2, Math.PI * 0.4, Math.PI * 1.0, '#ffe0b0', t, 627); },
    lights: (W, H, fy) => [{x: W * 0.72, y: fy * 0.36, r: W * 2.6, h: '#ffd8a0', a: 0, s: 0.45}, {x: W * 0.88, y: fy * 0.26, r: W * 1.6, h: '#ff9ac0', a: 0.04, s: 0.25}],
  },
  acrystal: { // 水晶の谷：むらさきの夕暮れ、そびえる水晶
    sun: [0.5, 0.12], cast: 0.4, dof: 2, ndof: 2, flare: [0.5, 0.12, '#f0d8ff'], streak: [[0.5, 0.12, '#e8c8ff', 0.8]], bloom: 0.36, thr: 224, grain: 0.06, rim2: [0.9, 0.5, '#ff7ad8', 0.75], bokeh: ['#e0a8ff', 6],
    grade: {mul: ['#f6f0ff', '#f0f0ff'], add: 'rgba(200,120,255,.03)'},
    far(g, W, H, fy) { const R = seeded(631); sky5(g, W, fy, ['#12082a', '#3a1a6a', '#8a4aa8', '#e8b0d8']); stars8(g, W, fy * 0.4, 80, 632, 0, fy * 0.4); glow(g, W * 0.5, fy * 0.12, W * 0.3, 'rgba(240,210,255,.5)');
      ridge6(g, W, fy * 0.8, fy * 0.3, '#4a2a6a', R, 9); for (let k = 0; k < 9; k++) { const x = W * (0.04 + k * 0.12 + R() * 0.04), h = fy * (0.3 + R() * 0.5), w = W * (0.02 + R() * 0.03); glow(g, x, fy - h * 0.4, h * 0.5, 'rgba(200,140,255,.16)'); spire9(g, x, fy, w, h, '#e8d0ff', '#9a6ad8', '#4a2a8a'); }
      for (let k = 0; k < 16; k++) { const x = W * R(), h = fy * (0.06 + R() * 0.16); spire9(g, x, fy, W * 0.01, h, '#ffd8f8', '#c86ae8', '#6a2a9a'); } },
    mid(g, W, H, fy) { const R = seeded(633); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a2058', '#4a2a6a', '#1e1030']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 1000; k++) { const y = fy + R() * (H - fy); g.fillStyle = R() < 0.4 ? 'rgba(220,170,255,.35)' : 'rgba(10,4,20,.45)'; g.fillRect(Math.round(R() * W), Math.round(y), 1, 1); }
      for (let k = 0; k < 18; k++) { const u = R(), y = fy + (H - fy) * (0.05 + u * 0.9), h = (H - fy) * (0.08 + u * 0.2); spire9(g, R() * W, y, h * 0.25, h, '#f8e0ff', '#b07ae8', '#5a2a8a'); } },
    near(g, W, H, fy) { spire9(g, W * 0.03, H, W * 0.06, H * 0.6, '#f0d8ff', '#9a6ad8', '#3a1a6a'); spire9(g, W * 0.97, H, W * 0.05, H * 0.45, '#f0d8ff', '#9a6ad8', '#3a1a6a'); },
    dy(g, W, H, fy, t) { const R = seeded(634); for (let i = 0; i < 12; i++) sparkle(g, R() * W, fy * (0.3 + R() * 0.7) + (H - fy) * R() * 0.5, Math.sin(t * (1 + R()) + i * 3) * 1.6 - 0.4, 'rgba(255,230,255,A)'); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, fy * 0.12, 12, W * 1.1, Math.PI * 0.2, Math.PI * 0.8, '#f0d8ff', t, 635); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.12, r: W * 2.2, h: '#f0d8ff', a: 0, s: 0.4}, {x: W * 0.9, y: fy * 0.6, r: W * 0.9, h: '#ff8ae0', a: 0.05, s: 0.25}],
  },
  acity: { // 宇宙人の街：夜。うかぶ泡の家と、空をとぶ車
    sun: [0.5, 0.05], key: [0.3, 0.3, '#ffd0f0'], cast: 0.3, dof: 1, ndof: 2, bloom: 0.42, thr: 205, grain: 0.07, wet: 0.22, rim2: [0.85, 0.3, '#5ae8ff', 0.8], bokeh: ['#ff8ae0', 8],
    grade: {mul: ['#fff0fa', '#eef4ff'], add: 'rgba(200,80,255,.03)'},
    far(g, W, H, fy) { const R = seeded(641); sky5(g, W, fy, ['#06021a', '#1a0a3a', '#3a1a5a', '#6a2a6a']); stars8(g, W, fy * 0.5, 100, 642, 0, fy * 0.5);
      planet8(g, W * 0.8, fy * 0.22, W * 0.07, {base: ['#d8f0ff', '#5a8ad8', '#1a2a5a'], lx: -0.7, ly: -0.3, atm: '#8ad8ff'}); ring8(g, W * 0.8, fy * 0.22, W * 0.07, 0.25, ['rgba(200,220,255,.5)', 'rgba(160,180,240,.35)'], true);
      for (let k = 0; k < 30; k++) bld5(g, W * k / 30, fy, W * 0.035, fy * (0.15 + R() * 0.35), '#1a1a3e', ['rgba(255,140,220,.85)', 'rgba(120,240,255,.85)', 'rgba(255,240,170,.8)'], 0.3, R, 'rgba(160,140,255,.18)');
      for (let k = 0; k < 8; k++) { const x = W * (0.06 + k * 0.12 + R() * 0.03), y = fy * (0.25 + R() * 0.35), r = W * (0.02 + R() * 0.025); g.strokeStyle = 'rgba(200,200,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + r); g.lineTo(x, fy); g.stroke(); oval(g, x, y, r, r, 'rgba(140,200,255,.25)'); g.strokeStyle = 'rgba(220,240,255,.6)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); oval(g, x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.15, 'rgba(255,255,255,.6)'); oval(g, x, y + r * 0.2, r * 0.5, r * 0.25, ['rgba(255,180,230,.6)', 'rgba(255,240,170,.6)'][k % 2]); } },
    mid(g, W, H, fy) { const R = seeded(643); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#2a1a40', '#1a1230', '#0e0a1e']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 12; k++) { const u = k / 11, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(255,120,220,.18)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -8; k <= 8; k++) { g.strokeStyle = 'rgba(120,230,255,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.04, fy); g.lineTo(W / 2 + k * W * 0.18, H); g.stroke(); }
      for (let k = 0; k < 30; k++) { g.fillStyle = ['rgba(255,140,220,.5)', 'rgba(120,240,255,.5)'][k % 2]; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 2, 1); } },
    near(g, W, H, fy) { g.fillStyle = '#0a0618'; g.fillRect(0, 0, Math.round(W * 0.04), H); g.fillRect(Math.round(W * 0.965), 0, Math.round(W * 0.04), H); g.fillStyle = 'rgba(255,120,220,.8)'; for (let y = 6; y < H; y += 10) g.fillRect(Math.round(W * 0.035), y, 1, 4); g.fillStyle = 'rgba(120,240,255,.8)'; for (let y = 2; y < H; y += 10) g.fillRect(Math.round(W * 0.965), y, 1, 4); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 6; i++) { const R = seeded(644 + i), sp = 0.04 + R() * 0.05, dir = i % 2 ? 1 : -1, p = (t * sp + R()) % 1, x = dir > 0 ? W * (p * 1.2 - 0.1) : W * (1.1 - p * 1.2), y = fy * (0.3 + R() * 0.55); oval(g, x, y, W * 0.008, W * 0.003, '#c8c8e0'); g.fillStyle = i % 2 ? 'rgba(255,140,220,.9)' : 'rgba(120,240,255,.9)'; g.fillRect(Math.round(x - dir * W * 0.01), Math.round(y), Math.round(W * 0.006), 1); } },
    fx(g, W, H, fy, t) { for (let k = 0; k < 4; k++) glow(g, W * (0.15 + k * 0.24), fy * 0.95, W * 0.12, `rgba(${k % 2 ? '120,230,255' : '255,120,220'},${(0.09 + Math.sin(t * 0.8 + k) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.3, y: fy * 0.5, r: W * 1.0, h: '#ff9ae0', a: 0.05, s: 0.3}, {x: W * 0.8, y: fy * 0.5, r: W * 1.0, h: '#7ae8ff', a: 0.05, s: 0.3}],
  },
  asea: { // 紫の海：輪のある星の下、光る魚が泳ぐ
    sun: [0.2, 0.2], cast: 0.4, dof: 1, ndof: 2, flare: [0.2, 0.2, '#ffe8d8'], streak: [[0.2, 0.2, '#ffd8c8', 0.8]], bloom: 0.34, thr: 224, grain: 0.06, wet: 0.4, rim2: [0.85, 0.15, '#c88aff', 0.7], spores: ['#ffe080', 10],
    grade: {mul: ['#fff4f0', '#f0eaff'], add: 'rgba(170,100,255,.03)'},
    far(g, W, H, fy) { const R = seeded(651), hy = Math.round(fy * 0.7); sky5(g, W, hy, ['#14082a', '#4a2a7a', '#a86aa8', '#f0b8b0']); stars8(g, W, hy * 0.5, 70, 652, 0, hy * 0.5);
      glow(g, W * 0.2, fy * 0.2, W * 0.28, 'rgba(255,230,210,.5)'); oval(g, W * 0.2, fy * 0.2, W * 0.024, W * 0.024, '#fff6ee');
      ring8(g, W * 0.68, hy * 0.42, W * 0.14, 0.22, ['rgba(255,220,200,.45)', 'rgba(220,170,220,.35)', 'rgba(180,140,220,.3)'], false); planet8(g, W * 0.68, hy * 0.42, W * 0.14, {base: ['#ffe0c8', '#c88ab8', '#4a2a6a'], lx: -0.8, ly: -0.3, atm: '#ffc0e0', bands: ['rgba(255,240,220,.25)', 'rgba(120,60,120,.25)']}); ring8(g, W * 0.68, hy * 0.42, W * 0.14, 0.22, ['rgba(255,220,200,.5)', 'rgba(220,170,220,.4)', 'rgba(180,140,220,.35)'], true);
      g.fillStyle = lg(g, 0, hy, 0, fy, ['#6a3a8a', '#4a2270', '#2a1450']); g.fillRect(0, hy, W, fy - hy + 1);
      for (let k = 0; k < 70; k++) { const y = hy + (fy - hy) * R() ** 1.3; g.fillStyle = R() < 0.5 ? 'rgba(255,200,220,.35)' : 'rgba(20,8,40,.4)'; g.fillRect(Math.round(R() * W), Math.round(y), 2 + (R() * 6 | 0), 1); }
      for (let k = 0; k < 18; k++) { const y = hy + (fy - hy) * (k / 18); g.fillStyle = `rgba(255,220,200,${(0.25 - k * 0.012).toFixed(3)})`; g.fillRect(Math.round(W * 0.2 - W * 0.02 - k), Math.round(y), Math.round(W * 0.04 + k * 2), 1); } },
    mid(g, W, H, fy) { const R = seeded(653); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a1a5a', '#2a1048', '#14082a']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 40; k++) { const u = R(), y = fy + (H - fy) * u ** 1.2; g.fillStyle = 'rgba(220,170,255,.25)'; g.fillRect(Math.round(R() * W), Math.round(y), Math.round(4 + u * 20), 1); }
      g.fillStyle = '#4a3020'; g.fillRect(0, Math.round(fy + (H - fy) * 0.55), Math.round(W * 0.42), Math.round((H - fy) * 0.08)); g.fillStyle = '#6a4a30'; g.fillRect(0, Math.round(fy + (H - fy) * 0.55), Math.round(W * 0.42), 2); for (let k = 0; k < 6; k++) { g.fillStyle = '#2a1a10'; g.fillRect(Math.round(W * 0.06 * k + W * 0.02), Math.round(fy + (H - fy) * 0.63), 2, Math.round((H - fy) * 0.3)); } },
    near(g, W, H, fy) { g.fillStyle = '#1a0a14'; g.fillRect(Math.round(W * 0.96), Math.round(H * 0.5), Math.round(W * 0.05), Math.round(H * 0.5)); g.fillStyle = 'rgba(255,220,120,.85)'; g.fillRect(Math.round(W * 0.965), Math.round(H * 0.48), 3, 3); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 9; k++) { const u = k / 8, y = fy + (H - fy) * (0.1 + u * 0.8); g.fillStyle = 'rgba(255,220,240,.22)'; for (let i = 0; i < 4; i++) g.fillRect(Math.round(((i * 0.27 + k * 0.13 + t * 0.02 * (1 + u)) % 1) * W), Math.round(y + Math.sin(t * 1.5 + i + k) * 1.2), Math.round(4 + u * 10), 1); }
      for (let i = 0; i < 5; i++) { const R = seeded(654 + i), x = (R() * W + t * (6 + R() * 6)) % W, y = fy + (H - fy) * (0.2 + R() * 0.6) + Math.sin(t * 2 + i) * 2; glow(g, x, y, W * 0.01, 'rgba(255,230,120,.5)'); g.fillStyle = '#fff4c0'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.2, fy * 0.2, 8, W * 0.9, Math.PI * 0.05, Math.PI * 0.45, '#ffe8d8', t, 655); },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.2, r: W * 2.2, h: '#ffe8d8', a: 0, s: 0.4}, {x: W * 0.7, y: fy * 0.3, r: W * 1.2, h: '#d8a8ff', a: 0.05, s: 0.22}],
  },
  amuseum: { // じゃんけん博物館：天窓の光と、大きな手の像
    sun: [0.5, 0.0], key: [0.5, 0.05, '#fff0d0'], cast: 0.35, dof: 1, ndof: 2, bloom: 0.3, thr: 230, grain: 0.06, wet: 0.2, rim2: [0.5, 0.95, '#ffd890', 0.45], bokeh: ['#fff0c8', 5],
    grade: {mul: ['#fff8ec', '#f8f0e8'], add: 'rgba(255,210,150,.03)'},
    far(g, W, H, fy) { const R = seeded(661); g.fillStyle = lg(g, 0, 0, 0, fy, ['#2a2030', '#4a3a48', '#6a5a5a']); g.fillRect(0, 0, W, fy);
      g.fillStyle = 'rgba(255,240,210,.9)'; g.fillRect(Math.round(W * 0.38), 0, Math.round(W * 0.24), Math.round(fy * 0.08)); for (let k = 1; k < 4; k++) { g.fillStyle = '#2a2030'; g.fillRect(Math.round(W * (0.38 + k * 0.06)), 0, 2, Math.round(fy * 0.08)); }
      for (let k = 0; k < 8; k++) { const x = W * (0.04 + k * 0.13); g.fillStyle = '#8a7a6a'; g.fillRect(Math.round(x - W * 0.016), Math.round(fy * 0.12), Math.round(W * 0.032), Math.round(fy * 0.88)); g.fillStyle = 'rgba(255,240,210,.3)'; g.fillRect(Math.round(x - W * 0.016), Math.round(fy * 0.12), 2, Math.round(fy * 0.88)); g.fillStyle = '#a89a88'; g.fillRect(Math.round(x - W * 0.022), Math.round(fy * 0.1), Math.round(W * 0.044), 3); }
      const kinds = ['rock', 'scissors', 'paper']; for (let k = 0; k < 3; k++) { const x = W * (0.25 + k * 0.25), b = fy * 0.92; g.fillStyle = '#5a4a40'; g.fillRect(Math.round(x - W * 0.05), Math.round(b), Math.round(W * 0.1), Math.round(fy * 0.08)); g.fillStyle = '#7a6a5a'; g.fillRect(Math.round(x - W * 0.05), Math.round(b), Math.round(W * 0.1), 2); hand9(g, x, b, fy * 0.42, kinds[k], '#c8a878', 'rgba(255,240,200,.45)'); }
      for (let k = 0; k < 6; k++) { const x = W * (0.07 + k * 0.17 + R() * 0.02), y = fy * (0.35 + R() * 0.1); g.fillStyle = '#3a2a20'; g.fillRect(Math.round(x), Math.round(y), Math.round(W * 0.04), Math.round(fy * 0.12)); g.fillStyle = ['#8a5a4a', '#5a7a8a', '#7a8a5a'][k % 3]; g.fillRect(Math.round(x + 2), Math.round(y + 2), Math.round(W * 0.04) - 4, Math.round(fy * 0.12) - 4); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#8a6a5a', '#a8806a', '#5a3e30']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 10; k++) { const u = k / 9, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(40,24,16,.35)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -10; k <= 10; k++) { g.strokeStyle = 'rgba(40,24,16,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.04, fy); g.lineTo(W / 2 + k * W * 0.16, H); g.stroke(); }
      g.fillStyle = '#7a1a2a'; shape(g, [[W * 0.44, fy], [W * 0.56, fy], [W * 0.74, H], [W * 0.26, H]], '#8a2a34'); g.fillStyle = 'rgba(242,196,64,.6)'; g.fillRect(Math.round(W * 0.26), H - 2, Math.round(W * 0.48), 1); },
    near(g, W, H, fy) { g.fillStyle = '#2a1e1a'; g.fillRect(0, 0, Math.round(W * 0.045), H); g.fillRect(Math.round(W * 0.955), 0, Math.round(W * 0.05), H); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(Math.round(W * 0.04), 0, 1, H); g.strokeStyle = '#c8a040'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.06, H * 0.82); g.lineTo(W * 0.26, H * 0.82); g.stroke(); },
    dy(g, W, H, fy, t) { motes(g, W, H, t, 18, 662, 'rgba(255,240,210,.7)', W * 0.36, W * 0.64, 0, H * 0.9); },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, 0, 12, H * 1.4, Math.PI * 0.38, Math.PI * 0.62, '#fff0d0', t, 663); glow(g, W * 0.5, fy * 0.95, W * 0.2, 'rgba(255,230,180,.12)'); },
    lights: (W, H, fy) => [{x: W * 0.5, y: 0, r: W * 1.6, h: '#fff0d0', a: 0, s: 0.42}, {x: W * 0.5, y: fy * 0.9, r: W * 0.8, h: '#ffd890', a: 0.04, s: 0.2}],
  },
  agarden: { // 浮かぶ庭：もも色の空に、島がうかび、滝が落ちる
    sun: [0.86, 0.14], cast: 0.45, dof: 2, ndof: 2, flare: [0.86, 0.14, '#fff0e0'], streak: [[0.86, 0.14, '#ffe0c8', 0.8]], bloom: 0.3, thr: 230, grain: 0.06, rim2: [0.1, 0.25, '#ffd060', 0.6], bokeh: ['#ffd0e8', 7],
    grade: {mul: ['#fff6f0', '#f6f0ff'], add: 'rgba(255,170,200,.03)'},
    far(g, W, H, fy) { const R = seeded(671); sky5(g, W, fy, ['#5a6ad8', '#a88ad8', '#f0b0c8', '#ffe0c8']); glow(g, W * 0.86, fy * 0.14, W * 0.32, 'rgba(255,240,220,.55)'); oval(g, W * 0.86, fy * 0.14, W * 0.024, W * 0.024, '#fffaf2');
      cloud4(g, W * 0.2, fy * 0.7, W * 0.3, '#f8e0f0', '#ffffff'); cloud4(g, W * 0.65, fy * 0.82, W * 0.36, '#f0d8ea', '#fff6fa'); cloud4(g, W * 0.45, fy * 0.95, W * 0.5, '#ecd4e6', '#fff2f8');
      for (let k = 0; k < 6; k++) { const x = W * (0.08 + k * 0.17 + R() * 0.04), y = fy * (0.2 + R() * 0.45), w = W * (0.03 + R() * 0.05); isle9(g, x, y, w, w * 0.9, '#7ac86a', '#8a6a7a', R); for (let i = 0; i < 3; i++) oval(g, x + (i - 1) * w * 0.4, y - w * 0.18, w * 0.18, w * 0.16, '#4a9a5a'); g.fillStyle = 'rgba(220,240,255,.6)'; g.fillRect(Math.round(x + w * 0.5), Math.round(y + w * 0.1), 1, Math.round(fy * 0.25)); } },
    mid(g, W, H, fy) { const R = seeded(673); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#7ac86a', '#5aa85a', '#3a7a44']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 1400; k++) { const y = fy + R() * (H - fy); g.fillStyle = R() < 0.5 ? 'rgba(200,255,170,.35)' : 'rgba(20,60,30,.35)'; g.fillRect(Math.round(R() * W), Math.round(y), 1, 1 + (R() * 2 | 0)); }
      for (let k = 0; k < 60; k++) { const y = fy + (H - fy) * R(); g.fillStyle = ['#ffd0e8', '#fff0a0', '#c8e0ff', '#ffffff'][k % 4]; g.fillRect(Math.round(R() * W), Math.round(y), 2, 2); }
      g.fillStyle = '#8a6a7a'; g.fillRect(0, H - 3, W, 3); },
    near(g, W, H, fy) { for (const [x, y, s] of [[W * 0.02, H * 0.1, H * 0.4], [W * 0.98, H * 0.05, H * 0.3]]) { for (let k = 0; k < 5; k++) oval(g, x + (k - 2) * s * 0.18, y + (k % 2) * s * 0.1, s * 0.22, s * 0.16, '#2a5a34'); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 14; i++) { const R = seeded(674 + i), x = (R() * W + t * (8 + R() * 8)) % W, y = (R() * H + t * (4 + R() * 3)) % H; g.fillStyle = i % 3 ? 'rgba(255,190,220,.85)' : 'rgba(255,255,255,.85)'; g.fillRect(Math.round(x + Math.sin(t * 2 + i) * 3), Math.round(y), 2, 1); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.86, fy * 0.14, 12, W * 1.1, Math.PI * 0.55, Math.PI * 1.0, '#fff0e0', t, 675); },
    lights: (W, H, fy) => [{x: W * 0.86, y: fy * 0.14, r: W * 2.4, h: '#fff0e0', a: 0, s: 0.42}, {x: W * 0.1, y: fy * 0.3, r: W * 1.0, h: '#ffd890', a: 0.04, s: 0.2}],
  },
  atower: { // 光の塔：夜。オーロラと、空へのびる光の柱
    sun: [0.5, 0.0], key: [0.5, 0.3, '#c8f8ff'], cast: 0.35, dof: 1, ndof: 2, streak: [[0.5, 0.5, '#a8f0ff', 1]], bloom: 0.42, thr: 205, grain: 0.07, rim2: [0.5, 0.2, '#a8f8ff', 0.85], spores: ['#c8fff0', 14],
    grade: {mul: ['#eefcff', '#eef4ff'], add: 'rgba(100,220,255,.03)'},
    far(g, W, H, fy) { const R = seeded(681); sky5(g, W, fy, ['#020410', '#06122a', '#0a2a3a']); stars8(g, W, fy, 200, 682, 0, fy);
      for (let b = 0; b < 3; b++) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < W; i += 2) { const y = fy * (0.18 + b * 0.1) + Math.sin(i * 0.012 + b * 2) * fy * 0.06, h = fy * (0.12 + 0.06 * Math.sin(i * 0.02 + b)); g.fillStyle = lg(g, 0, y, 0, y + h, [`rgba(${b === 1 ? '200,120,255' : '80,255,180'},0)`, `rgba(${b === 1 ? '200,120,255' : '80,255,180'},.14)`, `rgba(${b === 1 ? '200,120,255' : '80,255,180'},0)`]); g.fillRect(i, Math.round(y), 2, Math.round(h)); } g.restore(); }
      ridge6(g, W, fy * 0.9, fy * 0.16, '#0e1a2a', R, 10);
      const x = W * 0.5; g.fillStyle = '#1a2a3a'; shape(g, [[x - W * 0.05, fy], [x - W * 0.02, fy * 0.1], [x + W * 0.02, fy * 0.1], [x + W * 0.05, fy]], '#2e4a62'); shape(g, [[x - W * 0.05, fy], [x - W * 0.02, fy * 0.1], [x - W * 0.005, fy * 0.1], [x - W * 0.02, fy]], 'rgba(170,240,255,.22)'); glow(g, x, fy * 0.6, W * 0.1, 'rgba(120,230,255,.12)'); g.fillStyle = 'rgba(160,240,255,.5)'; for (let y = fy * 0.2; y < fy; y += fy * 0.08) g.fillRect(Math.round(x - 1), Math.round(y), 2, 2);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lg(g, x - W * 0.025, 0, x + W * 0.025, 0, ['rgba(160,250,255,0)', 'rgba(220,255,255,.5)', 'rgba(160,250,255,0)']); g.fillRect(Math.round(x - W * 0.025), 0, Math.round(W * 0.05), Math.round(fy * 0.12)); g.restore(); glow(g, x, fy * 0.1, W * 0.12, 'rgba(180,250,255,.45)'); },
    mid(g, W, H, fy) { const R = seeded(683); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#1a2a3a', '#22323e', '#0e161e']); g.fillRect(0, fy - 2, W, H - fy + 2);
      for (let k = 0; k < 9; k++) { const u = k / 8, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(y), W, 1); }
      for (let k = -7; k <= 7; k++) { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.045, fy); g.lineTo(W / 2 + k * W * 0.18, H); g.stroke(); }
      g.strokeStyle = 'rgba(140,250,255,.45)'; g.lineWidth = 1; for (const r of [0.2, 0.32]) { g.beginPath(); g.ellipse(W * 0.5, fy + (H - fy) * 0.5, W * r, (H - fy) * r * 0.45, 0, 0, Math.PI * 2); g.stroke(); }
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.fillStyle = 'rgba(160,255,240,.6)'; g.fillRect(Math.round(W * 0.5 + Math.cos(a) * W * 0.26), Math.round(fy + (H - fy) * 0.5 + Math.sin(a) * (H - fy) * 0.12), 2, 1); } },
    near(g, W, H, fy) { for (const x of [W * 0.03, W * 0.97]) { g.fillStyle = '#0a121c'; g.fillRect(Math.round(x - W * 0.02), Math.round(H * 0.35), Math.round(W * 0.04), Math.round(H * 0.65)); g.fillStyle = 'rgba(160,250,255,.8)'; g.fillRect(Math.round(x - 1), Math.round(H * 0.4), 2, Math.round(H * 0.5)); } },
    dy(g, W, H, fy, t) { for (let i = 0; i < 3; i++) { const p = (t * 0.15 + i / 3) % 1, y = fy * (1 - p), rr = W * (0.03 + p * 0.05); g.strokeStyle = `rgba(180,255,255,${((1 - p) * 0.6).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.5, y, rr, rr * 0.25, 0, 0, Math.PI * 2); g.stroke(); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.5, W * 0.18, `rgba(160,250,255,${(0.1 + Math.sin(t * 1.2) * 0.04).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.4, r: W * 1.4, h: '#c8f8ff', a: 0.05, s: 0.38}, {x: W * 0.5, y: fy * 1.2, r: W * 0.7, h: '#8affe0', a: 0.04, s: 0.2}],
  },
  aorigin: { // はじまりの間：銀河の窓と、グー・チョキ・パーの紋
    sun: [0.5, 0.3], key: [0.5, 0.3, '#fff0c8'], cast: 0.4, dof: 1, ndof: 2, flare: [0.5, 0.3, '#ffe8b0'], streak: [[0.5, 0.3, '#ffe0a0', 1]], bloom: 0.36, thr: 215, grain: 0.06, rim2: [0.5, 0.95, '#f2c440', 0.6], bokeh: ['#ffe0a0', 9], spores: ['#ffe8b0', 12],
    grade: {mul: ['#fff8ea', '#f4f0ff'], add: 'rgba(255,200,120,.03)'},
    far(g, W, H, fy) { const R = seeded(691); g.fillStyle = lg(g, 0, 0, 0, fy, ['#0a0618', '#1a1030', '#2a1a3a']); g.fillRect(0, 0, W, fy);
      const cx = W * 0.5, cy = fy * 0.42, r = fy * 0.4; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip(); g.fillStyle = '#04020e'; g.fillRect(cx - r, cy - r, r * 2, r * 2); stars8(g, W, fy, 160, 692, cy - r, cy + r);
      nebula8(g, W, H, cx, cy, r * 1.6, r * 0.6, ['rgba(255,190,120,A)', 'rgba(200,120,255,A)', 'rgba(120,180,255,A)'], 693, 0.7); for (let k = 0; k < 400; k++) { const a = R() * Math.PI * 4, d = (a / (Math.PI * 4)) * r * 0.95, w = (R() - 0.5) * r * 0.08; g.fillStyle = `rgba(255,${220 + (R() * 30 | 0)},200,${(0.3 + R() * 0.5).toFixed(2)})`; g.fillRect(Math.round(cx + Math.cos(a) * d + w), Math.round(cy + Math.sin(a) * d * 0.4 + w * 0.3), 1, 1); } glow(g, cx, cy, r * 0.25, 'rgba(255,240,210,.7)'); g.restore();
      g.strokeStyle = '#c8a040'; g.lineWidth = Math.max(2, fy * 0.02); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.strokeStyle = 'rgba(255,230,160,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * 1.06, 0, Math.PI * 2); g.stroke();
      const kinds = ['rock', 'scissors', 'paper']; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3 + Math.PI, x = cx + Math.cos(a) * r * 1.5, y = cy + Math.sin(a) * r * 0.9 + fy * 0.1; glow(g, x, y - fy * 0.08, fy * 0.16, 'rgba(255,210,120,.2)'); hand9(g, x, y, fy * 0.2, kinds[k], '#d8b060', 'rgba(255,250,220,.6)'); }
      for (let k = 0; k < 6; k++) { const x = W * (0.04 + k * 0.184); g.fillStyle = '#2a1e3a'; g.fillRect(Math.round(x - W * 0.012), 0, Math.round(W * 0.024), fy); g.fillStyle = 'rgba(242,196,64,.4)'; g.fillRect(Math.round(x - W * 0.012), 0, 1, fy); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#2a1e3a', '#3a2a48', '#140e20']); g.fillRect(0, fy - 2, W, H - fy + 2);
      const cy = fy + (H - fy) * 0.5; for (const [r, a] of [[0.12, 0.6], [0.24, 0.45], [0.36, 0.3], [0.46, 0.2]]) { g.strokeStyle = `rgba(242,196,64,${a})`; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.5, cy, W * r, (H - fy) * r * 0.5, 0, 0, Math.PI * 2); g.stroke(); }
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.strokeStyle = 'rgba(242,196,64,.25)'; g.beginPath(); g.moveTo(W * 0.5 + Math.cos(a) * W * 0.12, cy + Math.sin(a) * (H - fy) * 0.06); g.lineTo(W * 0.5 + Math.cos(a) * W * 0.46, cy + Math.sin(a) * (H - fy) * 0.23); g.stroke(); } },
    near(g, W, H, fy) { g.fillStyle = '#100a1a'; g.fillRect(0, 0, Math.round(W * 0.04), H); g.fillRect(Math.round(W * 0.96), 0, Math.round(W * 0.04), H); g.fillStyle = 'rgba(242,196,64,.6)'; g.fillRect(Math.round(W * 0.035), 0, 1, H); g.fillRect(Math.round(W * 0.962), 0, 1, H); },
    dy(g, W, H, fy, t) { const cy = fy + (H - fy) * 0.5; for (let k = 0; k < 3; k++) { const a = t * (0.3 + k * 0.1) + k * 2.1, r = 0.18 + k * 0.1; g.fillStyle = 'rgba(255,230,150,.9)'; g.fillRect(Math.round(W * 0.5 + Math.cos(a) * W * r), Math.round(cy + Math.sin(a) * (H - fy) * r * 0.5), 2, 2); } },
    fx(g, W, H, fy, t) { rays6(g, W * 0.5, fy * 0.42, 16, W * 0.9, 0, Math.PI * 2, '#ffe8b0', t, 694); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.42, r: W * 1.8, h: '#fff0c8', a: 0, s: 0.42}, {x: W * 0.5, y: fy * 1.3, r: W * 0.8, h: '#f2c440', a: 0.04, s: 0.22}],
  },
};
Object.assign(BG3, BG9);

// 第10章：宇宙人の星（144ドット・背中からの2つ目の光・光る胞子・手前の玉ぼけ）
const CH10 = [
  {foe: 'nyukoku', name: '宇宙港の入国係', bg: 'aport', hp: 2650, atk: 77, ai: {w: [2, 3, 5]},
    before: [['勇者', '空が、緑とむらさき……。月が、ふたつある'], ['入国係', 'ピロロ。地球の子、ですね。そのバッジで、ことばは通じますか'], ['勇者', 'うん。きこえる'], ['入国係', 'この星では、入国も、じゃんけんで決めます。書類より、手のほうが、うそをつかないので']],
    mid: ['入国係', 'ピロ……。地球の手は、思ったより、まっすぐです'],
    after: [['入国係', '入国、許可。ようこそ、じゃんけんの生まれた星へ'], ['勇者', 'じゃんけんが、ここで生まれたの？'], ['入国係', 'はい。わたしたちは、むかし、争ってばかりいました。それを止めるために、じゃんけんが作られたのです'], ['入国係', '……わたし、毎日ここで、だれかを待っていました。この星の外から、じゃんけんをしに来る人を'], ['入国係', 'あなたが、はじめてです。キノコの森へ、どうぞ']], lose: ['入国係', 'ピロロ。もう一度、ならんでください']},
  {foe: 'hikotake', name: '光るキノコの子', bg: 'afungi', hp: 2690, atk: 77, ai: {mirror2: 0.8}, item: ['gyunyu', 2],
    before: [['キノコの子', 'ぽわ……。ぽわわ。だあれ？'], ['キノコの子', 'ぼくたちは、夜になると、光るの。森ぜんぶで、ひとつの明かりになるの'], ['キノコの子', 'ぼくは、ひとつ前の、もうひとつ前の手を、おぼえてるよ。それに勝つ手を出すんだ']],
    mid: ['キノコの子', 'ぽわ……。おぼえてたのに、ずらされた'],
    after: [['キノコの子', 'まけたー。でも、光がつよくなった'], ['キノコの子', 'ぼくね、ほんとうは、光るのが、いちばんへたなの。みんなより、くらいの'], ['勇者', 'いま、すごく明るいよ'], ['キノコの子', '……ほんと？　たのしいと、光るんだって。おばあちゃんが言ってた'], ['キノコの子', '胞子のミルク、あげる。砂漠は、のどがかわくから']], lose: ['キノコの子', 'ぽわわ。森で、ひとやすみしよう']},
  {foe: 'tabibito', name: '砂の旅人', bg: 'atwin', hp: 2730, atk: 78, ai: {streak: 0.8},
    before: [['旅人', '太陽が、ふたつ沈む。この星でいちばん、さみしい時間だ'], ['旅人', 'わたしは、まだ見ていない手を、さがして歩いている'], ['旅人', 'きみの手が、同じなら、それに勝つ。ちがうなら、まだ出ていない手に勝つ。それが、旅だ']],
    mid: ['旅人', '……砂が、足あとを消していく'],
    after: [['旅人', '負けた。いい旅だった'], ['旅人', '百年前、わたしは、グー・チョキ・パーのほかに、四つめの手があると信じて、旅に出た'], ['勇者', '見つかった？'], ['旅人', 'いいや。でも、さがしているあいだ、たくさんの人とじゃんけんをした。それで、じゅうぶんだった'], ['旅人', '水晶の谷へ行きなさい。門番が、きみを見ている']], lose: ['旅人', '風が、やむまで、待つといい']},
  {foe: 'suishomon', name: '水晶の門番', bg: 'acrystal', hp: 2770, atk: 78, ai: {stay: 0.85, late: {mirror2: 0.85}}, item: ['onigiri', 2],
    before: [['門番', 'キィン……。ここは、水晶の谷'], ['門番', 'わたしの体は、千年かけて、ゆっくり育った。だから、手も、なかなか変えない'], ['門番', 'かたいものは、こわれにくい。でも、こわれたら、もどらない']],
    mid: ['門番', 'キィン……。ひびが、入った。でも、まだだ'],
    after: [['門番', '……負けを、みとめよう'], ['門番', 'わたしは、谷に入る者を、ずっと止めてきた。こわれやすい水晶を、守るために'], ['勇者', 'こわさないよ。見るだけ'], ['門番', '……そう言ってくれたのは、きみがはじめてだ。光にかざすと、谷じゅうが、歌うのだ'], ['門番', '街へ行くなら、これを。水晶の色の、おにぎりだ']], lose: ['門番', 'キィン。谷は、まだ閉じている']},
  {foe: 'gakusha', name: 'じゃんけん学者', bg: 'acity', hp: 2810, atk: 79, ai: {guess: 0.8},
    before: [['学者', 'おお！　地球の手！　ぜひ、データをとらせてくれたまえ'], ['学者', 'わたしは、腕が四本ある。四本ぶん、じゃんけんを研究してきた'], ['学者', '結論。勝った者は同じ手を、負けた者は変える手を出す。たいてい、ね']],
    mid: ['学者', 'むむ……。データと、ちがう！'],
    after: [['学者', '負けた！　すばらしい！　ノートが、たりない！'], ['学者', '……じつはね、わたしの研究は、だれにも読まれていないのだ。この街では、じゃんけんは、もう古い遊びだと思われている'], ['勇者', 'ぼくは、読みたい'], ['学者', '……そうか。そうか！　では、ぜんぶ、きみにあげよう。一冊目から、三千冊目まで'], ['勇者', 'それは、ちょっと、多い']], lose: ['学者', 'データが、一件ふえた。ありがとう']},
  {foe: 'mitsume', name: '三つ目の漁師', bg: 'asea', hp: 2850, atk: 80, ai: {echo: 0.85, late: {streak: 0.85}}, item: ['makura', 1],
    before: [['漁師', 'ザザァ……。紫の海は、夜がいちばん、きれいだ'], ['漁師', 'わしは、目が三つある。ひとつは海、ひとつは空、ひとつは、相手の手を見る'], ['漁師', 'じゃんけんも、漁も、波を読むのが、だいじだ']],
    mid: ['漁師', '……波が、変わった'],
    after: [['漁師', '負けたわい。いい手だ'], ['漁師', 'わしの息子は、星の外へ出ていった。海の魚より、空の星がとりたいと言ってな'], ['勇者', 'さみしい？'], ['漁師', '……三つ目の目で、毎晩、空を見とる。どこかで光っとる気がしてな'], ['漁師', '今夜は、ここで眠っていきなさい。波の音のする、まくらだ']], lose: ['漁師', '潮が、ひくまで、休め']},
  {foe: 'kancho9', name: '博物館の館長ロボ', bg: 'amuseum', hp: 2890, atk: 80, ai: {seq: ['paper', 'rock', 'rock', 'scissors', 'paper', 'scissors', 'rock']},
    before: [['館長', 'ピ、ピ。ようこそ、じゃんけん博物館へ'], ['館長', 'ここには、じゃんけんの歴史が、ぜんぶあります。はじめの一回から、きのうの一回まで'], ['館長', 'わたしは、いちばん古い七回の勝負を、おぼえています。その順で、出します']],
    mid: ['館長', 'ピ……。歴史を、読まれました'],
    after: [['館長', '敗北を、記録します。展示番号、九十九億、八千……'], ['館長', '館長として、三万年、ここにいます。来館者は、年に、ひとり'], ['勇者', 'ずっと、ひとりで？'], ['館長', 'はい。でも、展示を磨いていると、むかしの勝負の音が、きこえる気がするのです'], ['館長', 'あなたの勝負も、ここに飾ります。いちばん、目立つ場所に']], lose: ['館長', 'ピ。またの、ご来館を']},
  {foe: 'deshi', name: '長老の弟子', bg: 'agarden', hp: 2930, atk: 81, ai: {avoid: 0.9, late: {counter: 0.85}}, item: ['gyunyu', 2],
    before: [['弟子', 'ここは、浮かぶ庭。始祖さまの、お住まいの、手前です'], ['弟子', 'わたしは、始祖さまの、さいごの弟子。百年、ここで、修行しています'], ['弟子', '同じ手を、二度つづけて出さない。それが、始祖さまの、最初の教えです']],
    mid: ['弟子', '……教えだけでは、勝てない'],
    after: [['弟子', 'まいりました'], ['弟子', 'わたし、こわかったんです。始祖さまは、もう、とても年をとっておられる。教えを、わたしが受けつげるのか'], ['勇者', 'もう、受けついでると思う'], ['弟子', '……そうでしょうか。あなたと勝負して、すこし、わかった気がします。教えは、守るものじゃなくて、手渡すものなんですね'], ['弟子', '光の塔へ。双子が、あなたを、ためします']], lose: ['弟子', '庭で、すこし、休んでください']},
  {foe: 'futago', name: '光の双子', bg: 'atower', hp: 2970, atk: 82, ai: {copy2: 0.8, late: {mirror2: 0.85}}, item: ['onigiri', 2],
    before: [['双子', 'ひかり？'], ['双子', 'ひかり！'], ['双子', 'わたしたちは、ふたりで、ひとつ。ひとりが見て、ひとりが出す'], ['双子', 'あなたの、ひとつ前の手を、まねするよ。でも、こわれると、もうひとつ前に、勝ちにいくよ']],
    mid: ['双子', 'あれ？　ずれた！'],
    after: [['双子', 'まけた！'], ['双子', 'まけちゃった！'], ['双子', 'わたしたち、けんかしたことが、ないの。ぜったい、あいこになるから'], ['勇者', 'それ、ちょっと、つまらなくない？'], ['双子', '……うん。だから、あなたが勝ってくれて、うれしい。はじめて、どっちが悪いか、話しあえる'], ['双子', '塔のてっぺんに、始祖さまが、いる。おにぎり、ふたりぶん、どうぞ']], lose: ['双子', 'ひかり。ひかり。まだ、のぼれない']},
  {foe: 'shiso', name: 'じゃんけんの始祖', bg: 'aorigin', hp: 3000, atk: 82, boss: true, ai: {mirror2: 0.8, late: {streak: 0.9}}, item: ['onigiri', 3],
    before: [['始祖', '……よく、来た。地球の子よ'], ['始祖', 'わたしは、三本の手を持って生まれた。グーの手、チョキの手、パーの手'], ['始祖', 'この星が、争いで燃えていたとき、わたしは、この三本で、だれも傷つかない勝ち負けを、作った'], ['始祖', 'それが、じゃんけん。……さあ、わたしの作った遊びで、わたしと、遊んでおくれ']],
    mid: ['始祖', '……ふふ。楽しい。こんなに楽しいのは、何万年ぶりだろう'],
    after: [['始祖', '……負けた。わたしが、負けた'], ['始祖', 'うれしい。ほんとうに、うれしい。作ったものが、作った者を、こえていく'], ['勇者', 'じゃんけんを作ってくれて、ありがとう'], ['始祖', '……ひとつだけ、たのみがある。この星の地下には、じゃんけんを、きらう者たちがいる'], ['始祖', '勝ち負けを、力で決めたいと言って、地下に帝国を作った。わたしの、むかしの友だちだ'], ['勇者', 'ぼくが、行く'], ['始祖', '……ありがとう。この三本の手の、どれかひとつ、持っていきなさい。いや……きみには、もう、いらないね']], lose: ['始祖', 'また、遊ぼう。何度でも']},
];

// ================= 第11章から：160ドット・熱のゆらぎ・舞い上がる火の粉・光の柱とちり =================
const S10 = fn => P => { const g = P.g; g.save(); g.scale(2, 2); fn(P, g); g.restore(); };
const HSPR10 = {
  hero10(P) { // 勇者（地下へ。額にカンテラ）
    const g = P.g; g.save(); g.scale(10 / 9, 10 / 9); HSPR9.hero9(P); P.box(66, 29, 12, 8, 2, '#5a4a3a'); P.ell(72, 33, 3.6, 3.6, '#fff4c0'); P.ell(72, 33, 2, 2, '#ffffff', 1); P.rect(65, 36.4, 14, 1.4, '#3a2a1a', 1); g.restore();
  },
  mogura10: S10((P, g) => { // 地下の門番モグラ（大穴の見張り）
    P.ell(30, 77, 7, 3, '#5a3a2a'); P.ell(50, 77, 7, 3, '#5a3a2a'); for (const x of [25, 29, 33, 45, 49, 53]) P.ell(x, 78.6, 1.4, 1, '#e8d8c8', 1);
    P.ell(40, 56, 20, 22, '#6a4a3a'); P.ell(40, 62, 13, 14, '#c8a080'); for (let k = 0; k < 14; k++) P.line(24 + k * 2.4, 42 + (k % 3), 23 + k * 2.4, 46 + (k % 3), 'rgba(40,24,16,.35)', 0.5);
    P.poly([[20, 44], [60, 44], [62, 52], [18, 52]], '#8a6a3a'); P.rect(18, 47, 44, 1.4, '#c8a050', 1); P.ell(40, 48, 3, 3, '#f2c440');
    for (const s of [-1, 1]) { P.ell(40 + s * 21, 58, 6, 7, '#6a4a3a'); for (const d of [-3, 0, 3]) P.poly([[40 + s * 21 + d - 1, 63], [40 + s * 21 + d + 1, 63], [40 + s * 22 + d * 1.2, 69]], '#efe4d4'); }
    P.line(60, 30, 66, 78, '#6a4a2a', 2); P.poly([[63, 20], [70, 30], [57, 31]], '#a8a8b8'); P.poly([[63, 20], [66, 26], [62, 30]], '#e0e0ea', 1);
    P.ell(40, 30, 15, 13, '#6a4a3a'); P.ell(40, 37, 7, 5, '#c8a080'); P.ell(40, 34, 3.6, 2.6, '#ff8aa0'); P.ell(39, 33.4, 1.2, 0.8, '#ffd0d8', 1);
    for (const x of [33, 47]) { arc6(P, x, 27, 2.2, Math.PI * 1.1, Math.PI * 1.9, '#1a1010', 1); }
    for (const s of [-1, 1]) for (const d of [0, 2]) P.line(40 + s * 4, 36 + d, 40 + s * 12, 34 + d * 1.6, 'rgba(240,230,220,.7)', 0.4);
    P.poly([[26, 22], [40, 12], [54, 22], [52, 24], [28, 24]], '#5a5a6a'); P.ell(40, 18, 4, 3, '#fff2b0'); P.ell(40, 18, 2, 1.6, '#ffffff', 1);
  }),
  kofu: S10((P, g) => { // ツルハシの鉱夫（宝石のかけらを集める）
    for (const x of [31, 42]) { P.box(x, 66, 8, 11, 2, '#3a3a5a'); P.box(x - 1, 74, 10, 5, 2, '#2a1a10'); }
    P.box(27, 42, 26, 26, 6, '#c86a2a'); P.rect(30, 44, 3, 22, '#4a2a1a', 1); P.rect(47, 44, 3, 22, '#4a2a1a', 1); P.rect(27, 56, 26, 3, '#4a2a1a', 1); P.ell(40, 57.4, 2, 1.4, '#c8a040');
    P.line(52, 47, 63, 36, '#e8b090', 3); P.line(60, 48, 70, 14, '#7a5a3a', 2); P.poly([[58, 15], [70, 10], [82, 16], [71, 14]], '#a8b0c0'); P.poly([[70, 10], [82, 16], [74, 13]], '#e8ecf4', 1);
    P.line(28, 48, 20, 60, '#e8b090', 3); P.box(13, 58, 12, 9, 2, '#6a4a2a'); for (const [x, y, c] of [[16, 57, '#5af0ff'], [20, 56, '#ff5a9a'], [23, 57.6, '#8aff5a']]) { P.poly([[x, y - 2.4], [x + 1.8, y], [x, y + 2], [x - 1.8, y]], c); }
    P.ell(40, 30, 13, 12.5, '#e8b090'); P.ell(40, 37, 10, 6, '#7a5a4a'); for (let k = 0; k < 10; k++) P.line(32 + k * 1.6, 35, 31.4 + k * 1.7, 41, 'rgba(40,24,16,.35)', 0.5);
    for (const x of [35, 45]) { P.ell(x, 29, 1.8, 2.3, '#1a1010'); P.dot(x - 0.8, 28, '#ffffff', 1, 1); } P.ell(40, 33, 2.4, 1.8, '#d8907a');
    P.poly([[26, 24], [40, 15], [54, 24], [56, 27], [24, 27]], '#e8c03a'); P.rect(24, 25, 32, 2.4, '#b8902a', 1); P.box(36, 16, 8, 7, 2, '#5a5a6a'); P.ell(40, 19.4, 2.6, 2.6, '#fff4c0'); P.ell(40, 19.4, 1.4, 1.4, '#ffffff', 1);
  }),
  yohei: S10((P, g) => { // 溶岩の兵士（ひびの中が赤く燃える）
    for (const x of [30, 43]) { P.box(x, 64, 8, 13, 2, '#2a2224'); P.line(x + 3, 66, x + 5, 74, '#ff7a2a', 0.8); }
    P.box(25, 40, 30, 27, 5, '#3a3034'); for (const [a, b] of [[[30, 44], [36, 54]], [[36, 54], [33, 62]], [[48, 42], [44, 52]], [[44, 52], [50, 63]], [[36, 54], [44, 52]]]) { P.line(a[0], a[1], b[0], b[1], '#ff5a1a', 1.6); P.line(a[0], a[1], b[0], b[1], '#ffd06a', 0.5); }
    for (const s of [-1, 1]) { P.box(40 + s * 17 - 5, 40, 10, 9, 3, '#4a3e42'); P.line(40 + s * 18, 49, 40 + s * 20, 62, '#3a3034', 4.2); P.ell(40 + s * 20, 63, 4, 3.8, '#3a3034'); }
    P.line(22, 30, 16, 78, '#2a2224', 1.8); P.poly([[22, 22], [25, 32], [19, 32]], '#ff6a2a'); P.poly([[22, 24], [23.6, 31], [20.4, 31]], '#ffe08a', 1);
    P.ell(40, 28, 12, 12, '#3a3034'); P.rect(30, 26, 20, 5, '#120c0e', 1); for (const x of [35, 45]) { P.rect(x - 2.4, 27, 4.8, 2.6, '#ff6a1a', 1); P.rect(x - 1.2, 27.6, 2.4, 1.2, '#fff0a0', 1); }
    P.poly([[28, 20], [40, 11], [52, 20], [50, 23], [30, 23]], '#4a3e42'); P.poly([[37, 12], [40, 2], [43, 12]], '#ff5a1a'); P.poly([[38.6, 11], [40, 5], [41.4, 11]], '#ffe08a', 1);
  }),
  kyojin: S10((P, g) => { // 石の巨人（遺跡を守る、こけむした体）
    for (const x of [24, 44]) { P.box(x, 62, 13, 16, 3, '#7a7a6a'); P.rect(x + 2, 64, 3, 3, '#5a8a4a', 1); }
    P.box(16, 32, 48, 33, 6, '#8a8a78'); for (const [x, y, w] of [[20, 36, 10], [44, 40, 12], [28, 54, 14], [50, 56, 8]]) P.rect(x, y, w, 1.2, 'rgba(40,40,30,.4)', 1);
    for (const [x, y, r] of [[22, 34, 4], [58, 38, 3.4], [30, 60, 3], [52, 62, 3.6], [40, 32, 2.6]]) P.ell(x, y, r, r * 0.7, '#5a9a4a');
    P.ell(40, 46, 6, 6, '#3a5a6a'); P.ell(40, 46, 4, 4, '#5ae0ff', 1); P.ell(39, 45, 1.6, 1.6, '#e0ffff', 1);
    for (const s of [-1, 1]) { P.box(40 + s * 31 - 6, 34, 12, 22, 4, '#7a7a6a'); P.ell(40 + s * 31, 60, 7.4, 6.4, '#8a8a78'); }
    P.box(28, 12, 24, 21, 4, '#9a9a88'); P.rect(28, 20, 24, 1, 'rgba(40,40,30,.35)', 1); for (const x of [34, 46]) { P.rect(x - 3, 21, 6, 4, '#1a1a14', 1); P.rect(x - 1.6, 22, 3.2, 2, '#5ae0ff', 1); }
    P.rect(36, 28, 8, 1.4, '#3a3a30', 1); P.ell(30, 13, 4, 2, '#5a9a4a'); P.ell(48, 12, 3, 1.6, '#5a9a4a');
  }),
  nezumi: S10((P, g) => { // 闇市のねずみ商人（マントの中は、ぜんぶ売り物）
    P.line(56, 70, 72, 78, '#c88a9a', 1.2); P.line(72, 78, 76, 72, '#c88a9a', 1);
    P.poly([[24, 38], [56, 38], [62, 79], [18, 79]], '#3a2a4a'); for (const [x, y, c] of [[26, 52, '#f2c440'], [30, 62, '#5af0ff'], [52, 54, '#ff5a9a'], [50, 66, '#8aff5a'], [27, 70, '#f2c440'], [54, 72, '#c8c8d8']]) { P.ell(x, y, 2, 2, c); P.dot(x - 0.6, y - 0.6, '#ffffff', 1, 1); }
    P.poly([[30, 38], [50, 38], [54, 79], [26, 79]], '#6a5a7a'); P.rect(30, 50, 20, 2, '#3a2a4a', 1);
    P.line(50, 48, 60, 40, '#a8889a', 2.4); P.box(56, 26, 9, 13, 2, '#3a2a2a'); P.rect(57.4, 28, 6.2, 8, '#ffc860', 1); P.rect(59.6, 22, 2, 4, '#3a2a2a'); P.ell(60.5, 32, 2, 3, '#fff4c0', 1);
    for (const s of [-1, 1]) { P.ell(40 + s * 11, 15, 6, 6, '#a8889a'); P.ell(40 + s * 11, 15, 3.6, 3.6, '#e8a8b8', 1); }
    P.ell(40, 27, 12, 11, '#a8889a'); P.poly([[34, 30], [40, 40], [46, 30]], '#a8889a'); P.ell(40, 39.4, 2, 1.6, '#3a2a2a');
    for (const x of [35, 45]) { P.ell(x, 27, 2.2, 2.6, '#101010'); P.dot(x - 1, 26, '#ffffff', 1, 1); } for (const s of [-1, 1]) for (const d of [0, 1.8]) P.line(40 + s * 3, 36 + d, 40 + s * 11, 34 + d * 1.6, 'rgba(240,230,240,.7)', 0.4);
    P.poly([[26, 22], [40, 10], [54, 22]], '#2a1e36'); P.rect(25, 21, 30, 3, '#2a1e36'); P.rect(27, 20, 26, 1.2, '#c83a5a', 1);
  }),
  gyojin: S10((P, g) => { // 目のない魚人（地底湖の、見えない漁師）
    for (const x of [32, 43]) { P.box(x, 66, 6, 11, 2, '#8ab8c8'); P.poly([[x - 3, 77], [x + 3, 74], [x + 9, 77], [x + 3, 79]], '#6a98a8'); }
    P.ell(40, 52, 15, 18, '#a8d8e8'); P.ell(40, 56, 9, 12, '#e8f8ff'); for (let y = 42; y < 66; y += 3.4) for (let x = 29; x < 52; x += 4) P.ell(x + (y % 2), y, 1.4, 1, 'rgba(60,110,130,.3)', 1);
    for (const s of [-1, 1]) { P.line(40 + s * 13, 46, 40 + s * 20, 58, '#a8d8e8', 3.2); P.poly([[40 + s * 20, 56], [40 + s * 26, 60], [40 + s * 20, 63]], '#7ab0c0'); }
    P.line(62, 60, 70, 10, '#6a5a4a', 1.4); P.line(70, 10, 74, 48, 'rgba(200,240,255,.6)', 0.4); P.ell(74, 50, 2.4, 2.4, '#5af0ff');
    P.ell(40, 26, 14, 13, '#a8d8e8'); P.ell(40, 30, 9, 6, '#e8f8ff'); P.poly([[26, 22], [16, 16], [22, 28]], '#7ab0c0'); P.poly([[54, 22], [64, 16], [58, 28]], '#7ab0c0');
    for (const x of [34, 46]) arc6(P, x, 25, 2.6, 0.15, Math.PI - 0.15, '#4a7a8a', 0.8); arc6(P, 40, 31, 4, 0.2, Math.PI - 0.2, '#3a6a7a', 0.9);
    P.line(40, 13, 40, 4, '#7ab0c0', 1); P.ell(40, 3, 2.4, 2.4, '#7af8ff'); P.ell(40, 3, 1.2, 1.2, '#ffffff', 1);
  }),
  tetsuhei: S10((P, g) => { // 鉄の兵隊長（帝国の工場をまとめる）
    for (const x of [29, 43]) { P.box(x, 62, 9, 16, 2, '#5a5e6a'); P.rect(x, 69, 9, 2, '#2a2e3a', 1); }
    P.box(23, 36, 34, 29, 4, '#6a707e'); P.rect(25, 38, 30, 2, '#9aa0ae', 1); for (const x of [30, 40, 50]) { P.ell(x, 44, 1.4, 1.4, '#c8ccd8'); }
    P.ell(40, 54, 7, 7, '#2a2e3a'); P.ell(40, 54, 5, 5, '#ff3a3a', 1); P.ell(40, 54, 2.4, 2.4, '#ffc8a0', 1);
    for (const s of [-1, 1]) { P.ell(40 + s * 19, 38, 7, 6, '#7a808e'); P.box(40 + s * 19 - 4, 42, 8, 16, 3, '#5a5e6a'); P.ell(40 + s * 19, 61, 5, 4.6, '#7a808e'); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; P.rect(58 + Math.cos(a) * 6 - 1, 61 + Math.sin(a) * 6 - 1, 2.4, 2.4, '#9aa0ae'); }
    P.box(30, 14, 20, 20, 3, '#7a808e'); P.rect(30, 22, 20, 4, '#1a1e2a', 1); P.rect(32, 23, 16, 2, '#ff3a3a', 1); P.rect(36, 23.4, 8, 1.2, '#ffd0a0', 1);
    P.rect(37, 4, 6, 11, '#c83a3a'); P.rect(36, 13, 8, 2, '#5a5e6a'); P.rect(28, 30, 24, 2, '#4a4e5a', 1);
  }),
  hime: S10((P, g) => { // 地下の姫（ほんとうは、じゃんけんが好き）
    P.poly([[30, 42], [50, 42], [62, 79], [18, 79]], '#7a2a6a'); P.poly([[34, 42], [46, 42], [52, 79], [28, 79]], '#c84a9a'); for (const y of [56, 66, 76]) P.line(22 + (y - 56) * 0.3, y, 58 - (y - 56) * 0.3, y, 'rgba(255,210,240,.4)', 0.6);
    P.ell(40, 46, 9, 4, '#f2c440', 1); P.ell(40, 46, 2, 2, '#5af0ff');
    P.line(32, 46, 22, 54, '#f0d0c0', 2.4); P.line(48, 46, 58, 52, '#f0d0c0', 2.4); P.ell(21, 55, 2.6, 2.6, '#f0d0c0'); for (const d of [-2, 0]) P.line(58, 52, 61 + d, 46, '#f0d0c0', 1.4);
    P.poly([[26, 22], [24, 46], [30, 40], [32, 26]], '#2a1a3a'); P.poly([[54, 22], [56, 46], [50, 40], [48, 26]], '#2a1a3a');
    P.ell(40, 29, 11.5, 12, '#f8dccc'); P.ell(40, 20, 13, 7, '#2a1a3a');
    for (const x of [35.6, 44.4]) { P.ell(x, 30, 2.4, 3, '#2a1a3a'); P.ell(x, 30.6, 1.6, 2, '#a85ae8', 1); P.dot(x - 0.8, 29, '#ffffff', 1, 1); }
    arc6(P, 40, 35, 2, 0.3, Math.PI - 0.3, '#a84a6a', 0.7); P.ell(33, 34, 2, 1.1, 'rgba(255,140,170,.5)', 1); P.ell(47, 34, 2, 1.1, 'rgba(255,140,170,.5)', 1);
    P.poly([[30, 15], [33, 6], [37, 12], [40, 3], [43, 12], [47, 6], [50, 15]], '#c8c8d8'); P.ell(40, 8, 1.6, 1.6, '#a85ae8', 1);
  }),
  saisho: S10((P, g) => { // 黒い宰相（皇帝のそばで、勝ち負けを数える）
    P.poly([[22, 36], [58, 36], [64, 79], [16, 79]], '#1a1a22'); P.poly([[34, 36], [46, 36], [48, 79], [32, 79]], '#6a1a2a'); for (let y = 44; y < 79; y += 6) P.rect(36, y, 8, 1, '#c8a040', 1);
    P.poly([[16, 34], [30, 28], [28, 46]], '#2a2a36'); P.poly([[64, 34], [50, 28], [52, 46]], '#2a2a36');
    P.line(52, 46, 62, 56, '#c8c0d0', 2); P.box(58, 52, 14, 10, 1, '#3a2a1a'); for (let k = 0; k < 4; k++) P.rect(59.6, 53.4 + k * 2.2, 10.8, 0.8, '#f2e8c8', 1);
    P.ell(40, 24, 10, 13, '#c8c0d0'); P.poly([[30, 16], [40, 4], [50, 16], [48, 20], [32, 20]], '#1a1a22'); P.rect(38.8, 6, 2.4, 14, '#6a1a2a', 1);
    for (const x of [36, 44]) { P.poly([[x - 3, 24], [x + 3, 23], [x + 2, 26], [x - 2, 26]], '#101014'); P.dot(x, 24.4, '#ff3a5a', 1.4, 1); }
    P.line(36, 32, 44, 32, '#6a6070', 0.8); P.poly([[34, 33], [40, 40], [46, 33], [44, 37], [40, 38], [36, 37]], '#e8e4ec');
  }),
  kotei: S10((P, g) => { // 地下の皇帝（グーだけを、信じてきた）
    P.poly([[10, 38], [70, 38], [78, 79], [2, 79]], '#5a0e14'); P.poly([[10, 38], [20, 40], [12, 79], [2, 79]], '#3a080c'); for (let k = 0; k < 14; k++) P.ell(6 + k * 5.2, 79, 2.6, 1.2, '#e8d8c8');
    P.poly([[25, 38], [55, 38], [60, 79], [20, 79]], '#2a2228'); for (const y of [46, 56, 66]) P.rect(24, y, 32, 2, '#c8a040', 1); P.ell(40, 51, 5, 5, '#c8a040'); P.ell(40, 51, 3.4, 3.4, '#ff4a1a', 1);
    for (const s of [-1, 1]) { P.ell(40 + s * 18, 40, 9, 7, '#c8a040'); P.ell(40 + s * 18, 39, 6, 4, '#f2d070', 1); P.line(40 + s * 20, 46, 40 + s * 24, 60, '#4a3a3a', 5.4); }
    P.ell(16, 64, 8.4, 7.6, '#c88a6a'); for (let k = 0; k < 4; k++) P.ell(11 + k * 3.4, 59, 2, 1.8, '#a86a4a'); P.ell(14, 62, 3, 2.4, 'rgba(255,220,190,.4)', 1);
    P.ell(64, 64, 8.4, 7.6, '#c88a6a'); for (let k = 0; k < 4; k++) P.ell(59 + k * 3.4, 59, 2, 1.8, '#a86a4a');
    P.ell(40, 26, 12.5, 13, '#c88a6a'); P.poly([[27, 30], [40, 44], [53, 30], [50, 38], [40, 46], [30, 38]], '#e8e4ec'); for (let k = 0; k < 6; k++) P.line(33 + k * 2.8, 36, 34 + k * 2.4, 44, 'rgba(160,150,170,.45)', 0.5);
    for (const x of [35, 45]) { P.line(x - 4, 21, x + 3 * (x < 40 ? 1 : -1), 23, '#3a2a2a', 1.6); P.ell(x, 26, 2, 1.6, '#1a1010'); P.dot(x - 0.6, 25.4, '#ffd0a0', 1, 1); }
    P.poly([[26, 16], [26, 6], [32, 10], [36, 2], [40, 9], [44, 2], [48, 10], [54, 6], [54, 16]], '#c8a040'); P.rect(26, 14, 28, 3, '#a88020', 1); P.ell(40, 11, 3.6, 3.2, '#c88a6a'); for (let k = 0; k < 3; k++) P.ell(37.6 + k * 2.4, 9, 1.1, 1, '#a86a4a'); P.ell(32, 12, 1.2, 1.2, '#ff3a3a', 1); P.ell(48, 12, 1.2, 1.2, '#ff3a3a', 1);
  }),
};
const GLOW10 = {hero10: [80, 37, "#fff4c0", 0.22], mogura10: [80, 36, '#fff2b0', 0.22], kofu: [80, 39, '#fff4c0', 0.24], yohei: [80, 110, '#ff6a1a', 0.3], kyojin: [80, 92, '#5ae0ff', 0.26],
  nezumi: [121, 64, '#ffc860', 0.3], gyojin: [80, 6, '#7af8ff', 0.26], tetsuhei: [80, 108, '#ff3a3a', 0.24], hime: [80, 92, '#5af0ff', 0.16], saisho: [80, 49, '#ff3a5a', 0.14], kotei: [80, 102, '#ff4a1a', 0.24]};
Object.assign(GLOW4, GLOW10);

// ---- 第11章の仕上げ：熱のゆらぎ、光の柱とちり、舞い上がる火の粉
function haze10(g, W, H, t, y0, y1, amp) { const top = Math.round(H * y0), bot = Math.round(H * y1), h = bot - top; if (h < 2) return; const c = haze10.c || (haze10.c = document.createElement('canvas')); if (c.width !== W || c.height !== h) { c.width = W; c.height = h; } const cg = c.getContext('2d'); cg.clearRect(0, 0, W, h); cg.drawImage(g.canvas, 0, top, W, h, 0, 0, W, h); for (let y = 0; y < h; y += 2) { const u = y / h, off = Math.round(Math.sin((top + y) * 0.22 + t * 4.5) * amp * u); if (off) g.drawImage(c, 0, y, W, 2, off, top + y, W, 2); } }
function shafts10(g, W, H, t, list, cam) { for (const [x, w, col, a, tilt] of list) { const [r, gg, b] = hexRGB(col), cx = x * W - cam * 0.3, tl = (tilt || 0) * H, f = a * (0.8 + 0.2 * Math.sin(t * 0.7 + x * 9)); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(${r},${gg},${b},${(f * 0.5).toFixed(3)})`); gr.addColorStop(0.7, `rgba(${r},${gg},${b},${(f * 0.18).toFixed(3)})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(cx - w * W * 0.3, 0); g.lineTo(cx + w * W * 0.3, 0); g.lineTo(cx + w * W + tl, H); g.lineTo(cx - w * W + tl, H); g.closePath(); g.fill();
    const R = seeded(Math.round(x * 997) + 3); for (let i = 0; i < 18; i++) { const v = R(), y = ((R() * H + t * (3 + R() * 4)) % H), sx = cx + (R() - 0.5) * w * W * (0.6 + 1.4 * y / H) + tl * y / H + Math.sin(t + i) * 2, k = Math.max(0, Math.sin(t * (0.8 + v) + i * 2)); if (k > 0.15) { g.fillStyle = `rgba(${r},${gg},${b},${(k * f * 1.4).toFixed(3)})`; g.fillRect(Math.round(sx), Math.round(y), 1, 1); } } } }
function embers10(g, W, H, t, col, n, seed) { const R = seeded(seed), [r, gg, b] = hexRGB(col); g.lineWidth = 1; for (let i = 0; i < n; i++) { const sp = 12 + R() * 22, L = H * 1.1, y = H - ((R() * L + t * sp) % L), x = R() * W + Math.sin(t * (0.8 + R()) + i) * W * 0.03, f = 0.5 + 0.5 * Math.sin(t * (3 + R() * 4) + i), dx = Math.cos(t + i) * 1.5; g.strokeStyle = `rgba(${r},${gg},${b},${(0.25 * f).toFixed(3)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx, y + 5); g.stroke(); g.fillStyle = `rgba(255,${Math.min(255, gg + 60)},${Math.min(255, b + 80)},${(0.55 + 0.45 * f).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); if (f > 0.85) glow(g, x, y, 4, `rgba(${r},${gg},${b},.25)`); } }
function post10(g, key, W, H, t, cam, ents) { // 第11章：熱のゆらぎ、光の柱とちり、舞い上がる火の粉
  const B = BG3[key] || {}; if (B.haze) haze10(g, W, H, t, B.haze[0], B.haze[1], Math.max(1, B.haze[2] * W / 1100));
  post9(g, key, W, H, t, cam, ents);
  g.globalCompositeOperation = 'lighter';
  if (B.shafts) shafts10(g, W, H, t, B.shafts, cam);
  if (B.embers) embers10(g, W, H, t, B.embers[0], B.embers[1], 1001);
  g.globalCompositeOperation = 'source-over';
}
// ---- 第11章の景色の部品
function stalac10(g, W, y, n, h, col, hl, R, up) { for (let k = 0; k < n; k++) { const x = W * (k + R() * 0.8) / n, w = W * (0.01 + R() * 0.025), hh = h * (0.3 + R() * 0.7), s = up ? -1 : 1; shape(g, [[x - w, y], [x + w, y], [x + w * 0.1, y + hh * s]], col); shape(g, [[x - w, y], [x - w * 0.3, y], [x, y + hh * s * 0.9]], hl); } }
function lantern10(g, x, y, s, col, t, i) { const f = 0.85 + 0.15 * Math.sin(t * 3 + i * 1.7); g.strokeStyle = 'rgba(30,20,20,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - s * 1.4); g.lineTo(x, y - s * 0.7); g.stroke(); glow(g, x, y, s * 4, `rgba(255,170,80,${(0.22 * f).toFixed(3)})`); oval(g, x, y, s * 0.65, s * 0.8, col); g.fillStyle = `rgba(255,240,190,${(0.7 * f).toFixed(2)})`; g.fillRect(Math.round(x - s * 0.2), Math.round(y - s * 0.4), Math.max(1, Math.round(s * 0.4)), Math.max(1, Math.round(s * 0.8))); g.fillStyle = '#2a1a14'; g.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 0.85), Math.round(s), Math.max(1, Math.round(s * 0.15))); g.fillRect(Math.round(x - s * 0.5), Math.round(y + s * 0.72), Math.round(s), Math.max(1, Math.round(s * 0.15))); }
function gear10(g, x, y, r, a, col, hl) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; for (let k = 0; k < 10; k++) { g.save(); g.rotate(k / 10 * Math.PI * 2); g.fillRect(-r * 0.12, -r * 1.18, r * 0.24, r * 0.3); g.restore(); } g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.fillStyle = hl; g.beginPath(); g.arc(0, 0, r * 0.75, Math.PI * 1.1, Math.PI * 1.7); g.lineTo(0, 0); g.fill(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(0, 0, r * 0.25, 0, Math.PI * 2); g.fill(); g.restore(); }
function basalt10(g, x, base, w, h, top, side, dk) { g.fillStyle = side; g.fillRect(Math.round(x), Math.round(base - h), Math.round(w), Math.round(h) + 1); g.fillStyle = dk; g.fillRect(Math.round(x + w * 0.62), Math.round(base - h), Math.round(w * 0.38), Math.round(h) + 1); shape(g, [[x, base - h], [x + w * 0.5, base - h - w * 0.18], [x + w, base - h], [x + w * 0.5, base - h + w * 0.12]], top); }
function banner10(g, x, y, w, h, col, emb) { shape(g, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x, y + h * 0.88], [x - w / 2, y + h]], col); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(x + w * 0.22), Math.round(y), Math.max(1, Math.round(w * 0.28)), Math.round(h * 0.9)); g.fillStyle = '#c8a040'; g.fillRect(Math.round(x - w / 2 - 1), Math.round(y - 2), Math.round(w + 2), 2); oval(g, x, y + h * 0.4, w * 0.22, w * 0.2, emb); for (let k = 0; k < 4; k++) oval(g, x - w * 0.15 + k * w * 0.1, y + h * 0.4 - w * 0.17, w * 0.05, w * 0.045, emb); }
function torch10(g, x, y, s, t, i) { g.fillStyle = '#3a2a20'; g.fillRect(Math.round(x - s * 0.15), Math.round(y), Math.max(1, Math.round(s * 0.3)), Math.round(s * 1.2)); const f = 0.8 + 0.2 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 5.3 + i); glow(g, x, y - s * 0.3, s * 5, `rgba(255,140,50,${(0.22 * f).toFixed(3)})`); shape(g, [[x - s * 0.4, y], [x + s * 0.4, y], [x + Math.sin(t * 7 + i) * s * 0.15, y - s * (0.9 + 0.3 * f)]], '#ff7a2a'); shape(g, [[x - s * 0.2, y], [x + s * 0.2, y], [x, y - s * 0.55 * f]], '#ffe08a'); }
function cave10(g, W, H, fy, cols, R) { // 洞窟の天井と奥の壁
  g.fillStyle = lg(g, 0, 0, 0, fy, cols); g.fillRect(0, 0, W, fy); for (let k = 0; k < 500; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.12)'; g.fillRect(Math.round(R() * W), Math.round(R() * fy), 1 + (R() * 3 | 0), 1); } }
const BG10 = {
  ugate: { // 地下への大穴：上から光がさしこむ、見はりの昇降台
    sun: [0.5, 0.0], key: [0.5, 0.0, '#f0f4ff'], cast: 0.35, dof: 1, ndof: 2, bloom: 0.3, thr: 228, grain: 0.07, rim2: [0.5, 0.0, '#e8f0ff', 0.55], shafts: [[0.5, 0.12, '#e8f0ff', 0.35, 0.05], [0.36, 0.05, '#e8f0ff', 0.2, -0.04]],
    grade: {mul: ['#f0f2f8', '#e8e8f0'], add: 'rgba(120,140,200,.025)'},
    far(g, W, H, fy) { const R = seeded(701); cave10(g, W, H, fy, ['#2a2a34', '#1e1e28', '#2a2630'], R);
      oval(g, W * 0.5, -fy * 0.05, W * 0.28, fy * 0.14, '#c8d8f0'); glow(g, W * 0.5, 0, W * 0.4, 'rgba(220,235,255,.45)');
      for (let k = 0; k < 8; k++) { const y = fy * (0.1 + k * 0.11); g.strokeStyle = `rgba(160,150,140,${(0.25 + k * 0.03).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.5, y, W * (0.28 + k * 0.03), fy * 0.05, 0, 0, Math.PI); g.stroke(); }
      for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const x = W * 0.5 + s * W * (0.3 + k * 0.02), y = fy * (0.12 + k * 0.08); g.fillStyle = '#4a3a2a'; g.fillRect(Math.round(x - 2), Math.round(y), 4, Math.round(fy * 0.05)); g.fillStyle = 'rgba(255,220,150,.8)'; g.fillRect(Math.round(x - 1), Math.round(y + 2), 2, 2); }
      g.strokeStyle = 'rgba(30,24,20,.9)'; for (const x of [0.44, 0.56]) { g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * x, fy * 0.62); g.stroke(); }
      const cy = fy * 0.62; g.fillStyle = '#3a3028'; g.fillRect(Math.round(W * 0.42), Math.round(cy), Math.round(W * 0.16), Math.round(fy * 0.2)); for (let k = 0; k < 6; k++) { g.fillStyle = '#1a1410'; g.fillRect(Math.round(W * (0.43 + k * 0.026)), Math.round(cy + 2), 1, Math.round(fy * 0.2) - 4); } g.fillStyle = 'rgba(255,220,150,.9)'; g.fillRect(Math.round(W * 0.495), Math.round(cy + 3), 3, 3);
      ridge6(g, W, fy, fy * 0.1, '#3a3438', R, 12); },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#4a4448', '#7a7270', '#4a4448', '#2a2428'], 702, 3); g.fillStyle = 'rgba(220,230,255,.12)'; oval(g, W * 0.5, fy + (H - fy) * 0.4, W * 0.3, (H - fy) * 0.25, 'rgba(220,230,255,.1)'); for (let k = 0; k < 8; k++) rock8(g, seeded(703 + k)() * W, fy + (H - fy) * (0.1 + k * 0.1), W * 0.012, '#8a8280', '#5a5250', '#2a2428', 703 + k); },
    near(g, W, H, fy) { rock8(g, W * 0.02, H * 0.9, W * 0.09, '#5a5250', '#3a3438', '#1a1418', 704); rock8(g, W * 0.99, H * 0.95, W * 0.07, '#5a5250', '#3a3438', '#1a1418', 705); },
    dy(g, W, H, fy, t) { const p = (Math.sin(t * 0.2) + 1) / 2; g.fillStyle = '#4a3a2a'; g.fillRect(Math.round(W * 0.3), Math.round(fy * (0.1 + p * 0.4)), Math.round(W * 0.04), 3); g.strokeStyle = 'rgba(30,24,20,.8)'; g.beginPath(); g.moveTo(W * 0.32, 0); g.lineTo(W * 0.32, fy * (0.1 + p * 0.4)); g.stroke(); },
    fx(g, W, H, fy, t) { motes(g, W, H, t, 14, 706, 'rgba(230,236,255,.6)', W * 0.3, W * 0.7, 0, H); },
    lights: (W, H, fy) => [{x: W * 0.5, y: 0, r: W * 1.8, h: '#e8f0ff', a: 0.02, s: 0.4}, {x: W * 0.5, y: fy * 0.65, r: W * 0.6, h: '#ffd890', a: 0.04, s: 0.2}],
  },
  umine: { // 宝石の鉱山：木の柱、トロッコの線路、光る宝石
    sun: [0.5, 0.0], key: [0.4, 0.2, '#ffd8a0'], cast: 0.35, dof: 2, ndof: 2, bloom: 0.4, thr: 205, grain: 0.07, rim2: [0.85, 0.4, '#7af0ff', 0.7], bokeh: ['#ff8ad0', 6],
    grade: {mul: ['#fff4ea', '#f0ecff'], add: 'rgba(255,170,120,.025)'},
    far(g, W, H, fy) { const R = seeded(711); cave10(g, W, H, fy, ['#1a1416', '#2a2024', '#3a2c2a'], R);
      g.fillStyle = '#0a0606'; oval(g, W * 0.5, fy * 0.62, W * 0.13, fy * 0.3, '#0a0606'); g.fillRect(Math.round(W * 0.37), Math.round(fy * 0.62), Math.round(W * 0.26), Math.round(fy * 0.38));
      for (let k = 0; k < 5; k++) { const u = k / 4, s = 1 - u * 0.75, cx = W * 0.5, hw = W * 0.4 * s, top = fy * (0.1 + u * 0.38), bot = fy; g.fillStyle = `rgb(${110 - k * 16},${74 - k * 10},${44 - k * 6})`; g.fillRect(Math.round(cx - hw), Math.round(top), Math.max(2, Math.round(W * 0.03 * s)), Math.round(bot - top)); g.fillRect(Math.round(cx + hw - W * 0.03 * s), Math.round(top), Math.max(2, Math.round(W * 0.03 * s)), Math.round(bot - top)); g.fillRect(Math.round(cx - hw), Math.round(top), Math.round(hw * 2), Math.max(2, Math.round(fy * 0.04 * s))); lantern10(g, cx - hw + W * 0.05 * s, top + fy * 0.12 * s, W * 0.012 * s, '#c86a2a', 0, k); }
      const gems = ['#5af0ff', '#ff5a9a', '#8aff5a', '#f2c440', '#b07aff']; for (let k = 0; k < 40; k++) { const x = R() * W, y = R() * fy * 0.95, c = gems[k % 5], s = W * (0.003 + R() * 0.006); glow(g, x, y, s * 5, c.replace('#', '') && `rgba(${hexRGB(c).join(',')},.25)`); shape(g, [[x, y - s * 1.6], [x + s, y], [x, y + s * 1.2], [x - s, y]], c); } },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#4a3a30', '#6a5444', '#3a2c24', '#1e1612'], 712, 0);
      for (const s of [-1, 1]) { g.strokeStyle = '#8a8a90'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 + s * W * 0.03, fy); g.lineTo(W / 2 + s * W * 0.2, H); g.stroke(); }
      for (let k = 0; k < 12; k++) { const u = k / 11, y = fy + (H - fy) * u ** 1.6, hw = W * (0.04 + u * 0.2); g.fillStyle = '#5a3a24'; g.fillRect(Math.round(W / 2 - hw), Math.round(y), Math.round(hw * 2), Math.max(1, Math.round(2 + u * 4))); }
      const R = seeded(713), gems = ['#5af0ff', '#ff5a9a', '#8aff5a', '#f2c440']; for (let k = 0; k < 14; k++) { const x = R() * W, y = fy + (H - fy) * R(), s = W * (0.004 + R() * 0.006); shape(g, [[x, y - s * 1.6], [x + s, y], [x, y + s], [x - s, y]], gems[k % 4]); } },
    near(g, W, H, fy) { g.fillStyle = '#5a3a20'; g.fillRect(0, 0, Math.round(W * 0.05), H); g.fillRect(Math.round(W * 0.95), 0, Math.round(W * 0.05), H); g.fillRect(0, 0, W, Math.round(H * 0.05)); g.fillStyle = 'rgba(255,200,140,.18)'; g.fillRect(Math.round(W * 0.045), 0, 1, H); const x = W * 0.88, y = H * 0.84; g.fillStyle = '#4a4a54'; g.fillRect(Math.round(x - W * 0.07), Math.round(y - H * 0.08), Math.round(W * 0.14), Math.round(H * 0.08)); for (const dx of [-0.045, 0.045]) oval(g, x + dx * W, y + 2, W * 0.016, W * 0.016, '#1a1a1e'); },
    dy(g, W, H, fy, t) { const R = seeded(714); for (let i = 0; i < 16; i++) sparkle(g, R() * W, R() * fy, Math.sin(t * (1 + R() * 2) + i * 3) * 1.6 - 0.5, 'rgba(255,255,255,A)'); },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.7, W * 0.12, 'rgba(255,170,90,.1)'); },
    lights: (W, H, fy) => [{x: W * 0.3, y: fy * 0.4, r: W * 1.0, h: '#ffc890', a: 0.05, s: 0.3}, {x: W * 0.8, y: fy * 0.5, r: W * 0.8, h: '#8af0ff', a: 0.04, s: 0.25}],
  },
  ulava: { // 溶岩の川：赤い光と、ゆらぐ空気
    sun: [0.5, 1.0], key: [0.5, 0.9, '#ff9a4a'], cast: 0.4, dof: 1, ndof: 2, bloom: 0.45, thr: 200, grain: 0.07, rim2: [0.5, 1.0, '#ff7a2a', 0.9], haze: [0.2, 0.52, 3], embers: ['#ff7a2a', 40],
    grade: {mul: ['#fff0e4', '#ffe4d8'], add: 'rgba(255,90,30,.035)'},
    far(g, W, H, fy) { const R = seeded(721); cave10(g, W, H, fy, ['#140808', '#2a0e0a', '#5a1a0e'], R);
      for (let k = 0; k < 14; k++) { const x = W * (k / 14) + R() * W * 0.03, w = W * (0.03 + R() * 0.03), h = fy * (0.3 + R() * 0.5); basalt10(g, x, fy, w, h, '#5a3a34', '#2a1a1a', '#160c0c'); g.fillStyle = 'rgba(255,90,30,.2)'; g.fillRect(Math.round(x), Math.round(fy - h * 0.3), Math.round(w), Math.round(h * 0.3)); }
      for (const x of [0.2, 0.78]) { const fx = W * x; g.fillStyle = lg(g, 0, 0, 0, fy, ['#ff9a3a', '#ff5a1a', '#c82a0a']); g.fillRect(Math.round(fx - W * 0.012), 0, Math.round(W * 0.024), Math.round(fy)); glow(g, fx, fy * 0.6, W * 0.1, 'rgba(255,120,40,.35)'); } },
    mid(g, W, H, fy) { const R = seeded(722); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a1c16', '#2a1410', '#140a08']); g.fillRect(0, fy - 2, W, H - fy + 2);
      const ry = fy + (H - fy) * 0.3, rh = (H - fy) * 0.22; g.fillStyle = lg(g, 0, ry, 0, ry + rh, ['#ff5a1a', '#ffb04a', '#ff6a1a']); g.beginPath(); g.moveTo(0, ry); for (let i = 0; i <= 20; i++) g.lineTo(W * i / 20, ry + Math.sin(i * 1.3) * rh * 0.15); for (let i = 20; i >= 0; i--) g.lineTo(W * i / 20, ry + rh + Math.sin(i * 0.9 + 1) * rh * 0.15); g.closePath(); g.fill();
      for (let k = 0; k < 40; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,240,170,.6)' : 'rgba(120,20,0,.5)'; g.fillRect(Math.round(R() * W), Math.round(ry + R() * rh), 2 + (R() * 8 | 0), 1); }
      g.fillStyle = '#4a2c24'; g.fillRect(Math.round(W * 0.1), Math.round(ry - 3), Math.round(W * 0.8), 4); for (let k = 0; k < 9; k++) { g.fillStyle = '#2a1410'; g.fillRect(Math.round(W * (0.12 + k * 0.095)), Math.round(ry), 3, Math.round(rh)); }
      for (let k = 0; k < 6; k++) rock8(g, R() * W, ry + rh + (H - ry - rh) * R(), W * 0.015, '#6a4038', '#3a1e1a', '#1a0c0a', 723 + k); },
    near(g, W, H, fy) { basalt10(g, -W * 0.01, H, W * 0.07, H * 0.5, '#5a3a34', '#2a1a1a', '#120808'); basalt10(g, W * 0.95, H, W * 0.06, H * 0.35, '#5a3a34', '#2a1a1a', '#120808'); },
    dy(g, W, H, fy, t) { const ry = fy + (H - fy) * 0.3, rh = (H - fy) * 0.22; for (let i = 0; i < 12; i++) { const x = ((i * 0.13 + t * 0.03) % 1) * W, y = ry + rh * (0.2 + (i % 5) * 0.15); g.fillStyle = 'rgba(255,250,200,.55)'; g.fillRect(Math.round(x), Math.round(y), Math.round(W * 0.03), 1); } for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i * 0.33) % 1, x = W * (0.2 + i * 0.3), y = ry + rh * 0.5; if (p < 0.4) oval(g, x, y - p * 6, 2 + p * 6, 1 + p * 3, `rgba(255,200,100,${(0.8 - p * 2).toFixed(2)})`); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy + (H - fy) * 0.4, W * 0.5, `rgba(255,110,40,${(0.12 + Math.sin(t * 1.4) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy + (H - fy) * 0.4, r: W * 1.4, h: '#ff8a3a', a: 0.06, s: 0.45}, {x: W * 0.2, y: fy * 0.6, r: W * 0.6, h: '#ff6a2a', a: 0.04, s: 0.2}],
  },
  uruins: { // 古代の遺跡：石の顔、こけ、天井のすきまの光
    sun: [0.3, 0.0], key: [0.3, 0.0, '#e8f8e0'], cast: 0.45, dof: 2, ndof: 2, bloom: 0.32, thr: 225, grain: 0.07, rim2: [0.8, 0.5, '#5ae0ff', 0.6], shafts: [[0.3, 0.08, '#e8ffe0', 0.4, 0.15], [0.62, 0.04, '#e8ffe0', 0.22, 0.1]], spores: ['#c8ffb0', 10],
    grade: {mul: ['#f0fff0', '#eef6f0'], add: 'rgba(120,200,140,.025)'},
    far(g, W, H, fy) { const R = seeded(731); cave10(g, W, H, fy, ['#1a2420', '#24302a', '#3a463a'], R);
      for (const x of [0.3, 0.62]) { g.fillStyle = '#c8e0c0'; g.fillRect(Math.round(W * x - W * 0.02), 0, Math.round(W * 0.04), 3); }
      const fx = W * 0.5, fb = fy * 0.95, fw = W * 0.2; g.fillStyle = '#6a6e5e'; g.fillRect(Math.round(fx - fw / 2), Math.round(fb - fy * 0.7), Math.round(fw), Math.round(fy * 0.7)); g.fillStyle = 'rgba(255,255,230,.15)'; g.fillRect(Math.round(fx - fw / 2), Math.round(fb - fy * 0.7), Math.round(fw * 0.12), Math.round(fy * 0.7));
      for (const s of [-1, 1]) { g.fillStyle = '#2a2e24'; g.fillRect(Math.round(fx + s * fw * 0.2 - fw * 0.08), Math.round(fb - fy * 0.5), Math.round(fw * 0.16), Math.round(fy * 0.06)); g.fillStyle = 'rgba(90,224,255,.7)'; g.fillRect(Math.round(fx + s * fw * 0.2 - fw * 0.03), Math.round(fb - fy * 0.49), Math.round(fw * 0.06), Math.round(fy * 0.035)); }
      g.fillStyle = '#2a2e24'; g.fillRect(Math.round(fx - fw * 0.25), Math.round(fb - fy * 0.25), Math.round(fw * 0.5), Math.round(fy * 0.05));
      for (let k = 0; k < 6; k++) { const x = W * (0.06 + k * 0.17 + (k > 2 ? 0.04 : 0)); if (Math.abs(x - fx) < fw * 0.6) continue; const h = fy * (0.5 + R() * 0.35); g.fillStyle = '#5a5e50'; g.fillRect(Math.round(x - W * 0.025), Math.round(fy - h), Math.round(W * 0.05), Math.round(h)); g.fillStyle = 'rgba(255,255,230,.12)'; g.fillRect(Math.round(x - W * 0.025), Math.round(fy - h), 2, Math.round(h)); g.fillStyle = '#6a6e5e'; g.fillRect(Math.round(x - W * 0.032), Math.round(fy - h - 4), Math.round(W * 0.064), 4); }
      for (let k = 0; k < 60; k++) oval(g, R() * W, fy * (0.3 + R() * 0.7), W * (0.006 + R() * 0.012), W * 0.005, R() < 0.5 ? '#4a7a3a' : '#5a9a4a');
      for (let k = 0; k < 18; k++) { const x = R() * W; g.strokeStyle = 'rgba(90,150,70,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 6, fy * (0.1 + R() * 0.3)); g.stroke(); } },
    mid(g, W, H, fy) { ground8(g, W, H, fy, ['#4a5244', '#6a7660', '#3a4436', '#1e241a'], 732, 2); const R = seeded(733); for (let k = 0; k < 80; k++) oval(g, R() * W, fy + (H - fy) * R(), W * 0.008, W * 0.003, R() < 0.5 ? '#4a7a3a' : '#6aa04a');
      g.strokeStyle = 'rgba(90,224,255,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(W * 0.5, fy + (H - fy) * 0.5, W * 0.22, (H - fy) * 0.12, 0, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillStyle = 'rgba(90,224,255,.6)'; g.fillRect(Math.round(W * 0.5 + Math.cos(a) * W * 0.22), Math.round(fy + (H - fy) * 0.5 + Math.sin(a) * (H - fy) * 0.12), 2, 2); } },
    near(g, W, H, fy) { g.fillStyle = '#4a4e40'; g.fillRect(0, Math.round(H * 0.2), Math.round(W * 0.045), H); g.fillRect(Math.round(W * 0.955), Math.round(H * 0.3), Math.round(W * 0.05), H); for (const x of [W * 0.02, W * 0.98]) oval(g, x, H * 0.25, W * 0.03, W * 0.012, '#4a7a3a'); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + t * 0.2, f = 0.5 + 0.5 * Math.sin(t * 2 + k); g.fillStyle = `rgba(150,240,255,${(0.3 + f * 0.5).toFixed(2)})`; g.fillRect(Math.round(W * 0.5 + Math.cos(a) * W * 0.22), Math.round(fy + (H - fy) * 0.5 + Math.sin(a) * (H - fy) * 0.12), 1, 1); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.6, W * 0.1, `rgba(90,224,255,${(0.08 + Math.sin(t) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.3, y: 0, r: W * 1.6, h: '#e8ffe0', a: 0.03, s: 0.4}, {x: W * 0.5, y: fy * 0.5, r: W * 0.6, h: '#5ae0ff', a: 0.04, s: 0.2}],
  },
  umarket: { // 地下の闇市：ちょうちんと、屋台の明かり
    sun: [0.5, 0.0], key: [0.6, 0.3, '#ffc070'], cast: 0.3, dof: 1, ndof: 2, bloom: 0.42, thr: 205, grain: 0.08, rim2: [0.2, 0.3, '#ff9a4a', 0.75], bokeh: ['#ffb060', 9],
    grade: {mul: ['#fff0e0', '#f4e8ff'], add: 'rgba(255,150,80,.03)'},
    far(g, W, H, fy) { const R = seeded(741); cave10(g, W, H, fy, ['#100a10', '#1a1018', '#2a1a20'], R);
      for (let k = 0; k < 7; k++) { const x = W * (k / 7) + W * 0.02, w = W * 0.12, b = fy, h = fy * (0.3 + R() * 0.15); g.fillStyle = '#2a1a16'; g.fillRect(Math.round(x), Math.round(b - h), Math.round(w), Math.round(h)); shape(g, [[x - w * 0.08, b - h], [x + w * 1.08, b - h], [x + w * 0.95, b - h - h * 0.3], [x + w * 0.05, b - h - h * 0.3]], ['#8a2a2a', '#2a5a6a', '#6a4a1a', '#4a2a6a'][k % 4]); for (let i = 0; i < 4; i++) { g.fillStyle = ['#f2c440', '#5af0ff', '#ff5a9a', '#8aff5a'][(i + k) % 4]; g.fillRect(Math.round(x + w * (0.12 + i * 0.2)), Math.round(b - h * 0.5), Math.max(2, Math.round(w * 0.1)), Math.max(2, Math.round(h * 0.15))); } glow(g, x + w / 2, b - h * 0.5, w * 0.8, 'rgba(255,170,80,.18)'); }
      for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(20,12,10,.9)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = W * i / 20, y = fy * (0.18 + k * 0.12) + Math.sin(i / 20 * Math.PI) * fy * 0.06; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); for (let i = 1; i < 10; i++) lantern10(g, W * i / 10, fy * (0.18 + k * 0.12) + Math.sin(i / 10 * Math.PI) * fy * 0.06 + W * 0.012, W * (0.008 + k * 0.002), ['#e83a2a', '#f2a03a', '#e83a6a'][(i + k) % 3], 0, i + k * 10); }
      for (let k = 0; k < 20; k++) { const x = R() * W, h = fy * (0.08 + R() * 0.06); g.fillStyle = 'rgba(10,6,8,.9)'; oval(g, x, fy - h, h * 0.2, h * 0.22, 'rgba(10,6,8,.9)'); g.fillRect(Math.round(x - h * 0.2), Math.round(fy - h * 0.8), Math.round(h * 0.4), Math.round(h * 0.8)); } },
    mid(g, W, H, fy) { const R = seeded(742); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a2a24', '#2a1e1a', '#140c0a']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 10; k++) { const u = k / 9, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(255,170,90,.35)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 3, 1); } for (let k = 0; k < 4; k++) { const x = W * (0.1 + k * 0.27), y = fy + (H - fy) * (0.6 + (k % 2) * 0.2); g.fillStyle = '#5a3a24'; g.fillRect(Math.round(x), Math.round(y), Math.round(W * 0.06), Math.round((H - fy) * 0.12)); g.fillStyle = '#7a5434'; g.fillRect(Math.round(x), Math.round(y), Math.round(W * 0.06), 2); } },
    near(g, W, H, fy) { lantern10(g, W * 0.04, H * 0.18, W * 0.025, '#e83a2a', 0, 99); lantern10(g, W * 0.96, H * 0.12, W * 0.022, '#f2a03a', 0, 98); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 6; i++) { const R = seeded(743 + i), x = (R() * W + t * (6 + R() * 6) * (i % 2 ? 1 : -1) + W * 10) % W, h = fy * 0.13; g.fillStyle = 'rgba(8,4,6,.85)'; oval(g, x, fy + h * 0.1, h * 0.22, h * 0.24, 'rgba(8,4,6,.85)'); g.fillRect(Math.round(x - h * 0.22), Math.round(fy + h * 0.3), Math.round(h * 0.44), Math.round(h * 0.9)); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.5, W * 0.4, `rgba(255,150,80,${(0.06 + Math.sin(t * 0.9) * 0.02).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.25, y: fy * 0.5, r: W * 0.9, h: '#ffb060', a: 0.05, s: 0.3}, {x: W * 0.75, y: fy * 0.5, r: W * 0.9, h: '#ff8a5a', a: 0.05, s: 0.3}],
  },
  ulake: { // 地底湖：青く光る水と、うつりこむつらら
    sun: [0.5, 0.0], key: [0.5, 0.5, '#9ae8ff'], cast: 0.3, dof: 2, ndof: 2, bloom: 0.4, thr: 205, grain: 0.07, wet: 0.45, rim2: [0.5, 0.9, '#5ae0ff', 0.8], spores: ['#9af0ff', 18],
    grade: {mul: ['#eef8ff', '#e8f4ff'], add: 'rgba(60,180,255,.03)'},
    far(g, W, H, fy) { const R = seeded(751), hy = Math.round(fy * 0.72); cave10(g, W, H, hy, ['#04080e', '#081420', '#0e2230'], R); stalac10(g, W, 0, 22, fy * 0.3, '#1a2a38', '#2e4a5e', R);
      ridge6(g, W, hy, fy * 0.1, '#14242e', R, 10); g.fillStyle = lg(g, 0, hy, 0, fy, ['#0e3a5a', '#0a2a44', '#06182a']); g.fillRect(0, hy, W, fy - hy + 1);
      for (let k = 0; k < 22; k++) { const x = W * (k + R() * 0.8) / 22, w = W * (0.01 + R() * 0.02), h = fy * (0.06 + R() * 0.14); shape(g, [[x - w, hy], [x + w, hy], [x, hy + h]], 'rgba(40,90,120,.4)'); }
      for (let k = 0; k < 90; k++) { const x = R() * W, y = hy + (fy - hy) * R(); g.fillStyle = `rgba(120,240,255,${(0.2 + R() * 0.5).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1 + (R() * 3 | 0), 1); } },
    mid(g, W, H, fy) { const R = seeded(752); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#0a2a44', '#082236', '#041220']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 60; k++) { const u = R(), y = fy + (H - fy) * u ** 1.2; g.fillStyle = 'rgba(120,230,255,.25)'; g.fillRect(Math.round(R() * W), Math.round(y), Math.round(4 + u * 18), 1); }
      g.fillStyle = '#2a3a44'; g.beginPath(); g.ellipse(W * 0.26, H * 0.95, W * 0.3, (H - fy) * 0.32, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(160,230,255,.25)'; g.fillRect(Math.round(W * 0.0), Math.round(H * 0.95 - (H - fy) * 0.32), Math.round(W * 0.5), 1);
      g.fillStyle = '#2a3a44'; g.beginPath(); g.ellipse(W * 0.74, fy + (H - fy) * 0.42, W * 0.16, (H - fy) * 0.12, 0, Math.PI, 0); g.fill(); },
    near(g, W, H, fy) { const R = seeded(753); stalac10(g, W, 0, 8, H * 0.18, '#0a141c', '#1a2a38', R); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 4; i++) { const R = seeded(754 + i), x = R() * W, y = fy + (H - fy) * (0.2 + R() * 0.3), p = (t * 0.4 + R()) % 1; g.strokeStyle = `rgba(160,240,255,${((1 - p) * 0.5).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 2 + p * W * 0.04, 1 + p * W * 0.01, 0, 0, Math.PI * 2); g.stroke(); } for (let i = 0; i < 6; i++) { const R = seeded(758 + i), x = (R() * W + t * 8 * (i % 2 ? 1 : -1) + W * 10) % W, y = fy + (H - fy) * (0.3 + R() * 0.5); glow(g, x, y, W * 0.008, 'rgba(120,240,255,.5)'); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy, W * 0.4, `rgba(90,200,255,${(0.07 + Math.sin(t * 0.8) * 0.02).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy, r: W * 1.3, h: '#7ae0ff', a: 0.05, s: 0.38}, {x: W * 0.8, y: fy * 0.5, r: W * 0.6, h: '#b0f8ff', a: 0.04, s: 0.2}],
  },
  ufactory: { // 帝国の工場：歯車、パイプ、蒸気、赤い炉
    sun: [0.5, 0.0], key: [0.75, 0.5, '#ff8a4a'], cast: 0.4, dof: 1, ndof: 2, bloom: 0.38, thr: 210, grain: 0.08, rim2: [0.8, 0.6, '#ff5a2a', 0.8], haze: [0.15, 0.45, 2], embers: ['#ff8a3a', 18],
    grade: {mul: ['#fff0e8', '#eceef6'], add: 'rgba(255,100,60,.025)'},
    far(g, W, H, fy) { const R = seeded(761); cave10(g, W, H, fy, ['#121418', '#1e2228', '#2a2e36'], R);
      for (let k = 0; k < 5; k++) gear10(g, W * (0.1 + k * 0.2 + R() * 0.05), fy * (0.25 + R() * 0.4), W * (0.04 + R() * 0.04), k * 0.4, '#3a3e48', 'rgba(200,210,230,.18)');
      for (let k = 0; k < 6; k++) { const y = fy * (0.1 + k * 0.13); g.fillStyle = '#4a4e5a'; g.fillRect(0, Math.round(y), W, Math.max(2, Math.round(fy * 0.025))); g.fillStyle = 'rgba(200,210,230,.25)'; g.fillRect(0, Math.round(y), W, 1); for (let i = 0; i < 6; i++) { g.fillStyle = '#2a2e36'; g.fillRect(Math.round(W * (0.08 + i * 0.17 + k * 0.03)), Math.round(y - 1), 3, Math.max(4, Math.round(fy * 0.035))); } }
      for (const x of [0.78]) { const fx = W * x, fw = W * 0.18, fh = fy * 0.55; g.fillStyle = '#3a3034'; g.fillRect(Math.round(fx - fw / 2), Math.round(fy - fh), Math.round(fw), Math.round(fh)); g.fillStyle = lg(g, 0, fy - fh * 0.6, 0, fy, ['#ffd06a', '#ff6a1a', '#a8200a']); g.beginPath(); g.arc(fx, fy - fh * 0.3, fw * 0.3, Math.PI, 0); g.lineTo(fx + fw * 0.3, fy); g.lineTo(fx - fw * 0.3, fy); g.fill(); glow(g, fx, fy - fh * 0.3, fw, 'rgba(255,120,40,.35)'); }
      for (let k = 0; k < 4; k++) { const x = W * (0.08 + k * 0.15); g.fillStyle = '#2a2e36'; g.fillRect(Math.round(x), Math.round(fy * 0.4), Math.round(W * 0.03), Math.round(fy * 0.6)); g.fillStyle = 'rgba(255,60,60,.85)'; g.fillRect(Math.round(x + W * 0.01), Math.round(fy * 0.45), 2, 2); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a3c44', '#2a2c34', '#16181e']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 12; k++) { const u = k / 11, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = -9; k <= 9; k++) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.04, fy); g.lineTo(W / 2 + k * W * 0.16, H); g.stroke(); }
      for (let k = 0; k < 9; k++) { const u = k / 8, y = fy + (H - fy) * (0.3 + u * 0.1); g.fillStyle = k % 2 ? '#f2c440' : '#1a1a1a'; g.fillRect(Math.round(W * 0.02 + k * W * 0.03), Math.round(fy + (H - fy) * 0.2), Math.round(W * 0.03), 3); }
      g.fillStyle = '#5a5e6a'; g.fillRect(0, Math.round(fy + (H - fy) * 0.45), W, Math.max(3, Math.round((H - fy) * 0.05))); g.fillStyle = 'rgba(200,210,230,.2)'; g.fillRect(0, Math.round(fy + (H - fy) * 0.45), W, 1); },
    near(g, W, H, fy) { g.fillStyle = '#2a2e36'; g.fillRect(0, 0, Math.round(W * 0.05), H); g.fillRect(Math.round(W * 0.95), 0, Math.round(W * 0.05), H); g.fillStyle = '#4a4e5a'; for (let y = 0; y < H; y += Math.round(H * 0.12)) { g.fillRect(0, y, Math.round(W * 0.05), 3); g.fillRect(Math.round(W * 0.95), y + 6, Math.round(W * 0.05), 3); } },
    dy(g, W, H, fy, t) { const R = seeded(762); for (let k = 0; k < 5; k++) gear10(g, W * (0.1 + k * 0.2 + R() * 0.05), fy * (0.25 + R() * 0.4), W * (0.04 + R() * 0.04) * 0.5, t * (k % 2 ? 0.6 : -0.6), '#5a5e6a', 'rgba(220,230,250,.25)');
      for (let i = 0; i < 4; i++) { const x = W * (0.12 + i * 0.22), p = (t * 0.25 + i * 0.3) % 1; for (let j = 0; j < 3; j++) { const q = (p + j * 0.33) % 1; oval(g, x + Math.sin(q * 5 + i) * 4, fy * (0.4 - q * 0.4), W * (0.01 + q * 0.03), W * (0.008 + q * 0.02), `rgba(200,200,210,${((1 - q) * 0.22).toFixed(3)})`); } }
      const p = (t * 0.08) % 1; for (let k = 0; k < 4; k++) { const x = ((p + k * 0.25) % 1) * W; g.fillStyle = '#6a4a2a'; g.fillRect(Math.round(x), Math.round(fy + (H - fy) * 0.45 - 6), Math.round(W * 0.03), 6); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.78, fy * 0.8, W * 0.3, `rgba(255,110,40,${(0.1 + Math.sin(t * 2.2) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.78, y: fy * 0.75, r: W * 1.2, h: '#ff8a4a', a: 0.05, s: 0.42}, {x: W * 0.2, y: fy * 0.4, r: W * 0.7, h: '#c8d0e0', a: 0.04, s: 0.2}],
  },
  uprison: { // 帝国の牢屋：鉄ごうし、高い窓からの一本の光
    sun: [0.62, 0.0], key: [0.62, 0.0, '#e0e8ff'], cast: 0.5, dof: 1, ndof: 2, bloom: 0.32, thr: 225, grain: 0.08, rim2: [0.62, 0.0, '#e8f0ff', 0.7], shafts: [[0.62, 0.05, '#e0e8ff', 0.5, -0.12]],
    grade: {mul: ['#eef0f8', '#ececf4'], add: 'rgba(120,130,180,.02)'},
    far(g, W, H, fy) { const R = seeded(771); g.fillStyle = lg(g, 0, 0, 0, fy, ['#1a1a22', '#24242e', '#2e2e38']); g.fillRect(0, 0, W, fy);
      for (let y = 0; y < fy; y += Math.max(6, Math.round(fy * 0.06))) for (let x = (y / 6 % 2) * 8; x < W; x += Math.max(14, Math.round(W * 0.05))) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(x), Math.round(y), 1, Math.max(6, Math.round(fy * 0.06))); g.fillRect(Math.round(x), Math.round(y), Math.max(14, Math.round(W * 0.05)), 1); }
      g.fillStyle = '#d8e0f0'; g.fillRect(Math.round(W * 0.6), Math.round(fy * 0.06), Math.round(W * 0.05), Math.round(fy * 0.1)); for (let k = 1; k < 3; k++) { g.fillStyle = '#1a1a22'; g.fillRect(Math.round(W * (0.6 + k * 0.0167)), Math.round(fy * 0.06), 2, Math.round(fy * 0.1)); }
      for (const [x0, x1] of [[0.04, 0.34], [0.7, 0.98]]) { g.fillStyle = '#0e0e14'; g.fillRect(Math.round(W * x0), Math.round(fy * 0.3), Math.round(W * (x1 - x0)), Math.round(fy * 0.7)); for (let x = W * x0; x < W * x1; x += W * 0.025) { g.fillStyle = '#5a5e6a'; g.fillRect(Math.round(x), Math.round(fy * 0.3), 2, Math.round(fy * 0.7)); g.fillStyle = 'rgba(220,230,250,.3)'; g.fillRect(Math.round(x), Math.round(fy * 0.3), 1, Math.round(fy * 0.7)); } g.fillStyle = '#5a5e6a'; g.fillRect(Math.round(W * x0), Math.round(fy * 0.3), Math.round(W * (x1 - x0)), 3); g.fillRect(Math.round(W * x0), Math.round(fy * 0.62), Math.round(W * (x1 - x0)), 2); }
      g.strokeStyle = '#4a4e5a'; g.lineWidth = 1; for (const x of [0.42, 0.5]) { g.beginPath(); for (let i = 0; i <= 10; i++) { const y = fy * 0.1 + i * fy * 0.05; i ? g.lineTo(W * x + Math.sin(i) * 2, y) : g.moveTo(W * x, y); } g.stroke(); } },
    mid(g, W, H, fy) { const R = seeded(772); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a3a42', '#2a2a32', '#16161c']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 8; k++) { const u = k / 7, y = fy + (H - fy) * u ** 1.3; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = 0; k < 400; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.2)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); }
      oval(g, W * 0.56, fy + (H - fy) * 0.55, W * 0.14, (H - fy) * 0.18, 'rgba(220,230,255,.16)'); for (let k = 0; k < 12; k++) { g.fillStyle = '#c8b880'; g.fillRect(Math.round(W * 0.1 + R() * W * 0.1), Math.round(fy + (H - fy) * (0.5 + R() * 0.3)), 2 + (R() * 4 | 0), 1); } },
    near(g, W, H, fy) { for (let x = 0; x < W * 0.08; x += W * 0.025) { g.fillStyle = '#3a3e48'; g.fillRect(Math.round(x), 0, 3, H); } g.fillStyle = '#3a3e48'; g.fillRect(0, Math.round(H * 0.12), Math.round(W * 0.08), 4); },
    dy(g, W, H, fy, t) { const a = Math.sin(t * 0.8) * 0.1; g.save(); g.translate(W * 0.46, fy * 0.6); g.rotate(a); g.strokeStyle = '#6a6e7a'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, fy * 0.2); g.stroke(); oval(g, 0, fy * 0.22, W * 0.008, W * 0.008, '#8a8e9a'); g.restore(); },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.62, y: 0, r: W * 1.4, h: '#e0e8ff', a: 0.02, s: 0.4}],
  },
  ucorr: { // 王座への回廊：赤い旗と、たいまつ
    sun: [0.5, 0.3], key: [0.5, 0.3, '#ffb070'], cast: 0.4, dof: 1, ndof: 2, flare: [0.5, 0.3, '#ffc080'], bloom: 0.36, thr: 215, grain: 0.08, rim2: [0.5, 0.2, '#ffb070', 0.6], embers: ['#ff9a4a', 14], bokeh: ['#ffb070', 5],
    grade: {mul: ['#fff0e4', '#f8e8e8'], add: 'rgba(255,110,60,.03)'},
    far(g, W, H, fy) { const R = seeded(781); g.fillStyle = lg(g, 0, 0, 0, fy, ['#120808', '#22100c', '#3a1a14']); g.fillRect(0, 0, W, fy);
      glow(g, W * 0.5, fy * 0.3, W * 0.25, 'rgba(255,170,90,.5)'); g.fillStyle = '#ffc890'; g.fillRect(Math.round(W * 0.47), Math.round(fy * 0.18), Math.round(W * 0.06), Math.round(fy * 0.25)); shape(g, [[W * 0.47, fy * 0.18], [W * 0.5, fy * 0.12], [W * 0.53, fy * 0.18]], '#ffc890');
      for (let k = 0; k < 6; k++) { const u = k / 5, s = 1 - u * 0.8, sp = W * 0.42 * s; for (const sd of [-1, 1]) { const x = W * 0.5 + sd * sp, top = fy * (0.04 + u * 0.18), h = fy - top; g.fillStyle = `rgb(${70 - k * 8},${40 - k * 4},${34 - k * 4})`; g.fillRect(Math.round(x - W * 0.025 * s), Math.round(top), Math.max(2, Math.round(W * 0.05 * s)), Math.round(h)); banner10(g, x - sd * W * 0.06 * s, top + fy * 0.06 * s, W * 0.05 * s, fy * 0.32 * s, '#8a1a1a', '#c8a040'); torch10(g, x - sd * W * 0.03 * s, top + fy * 0.5 * s + fy * 0.1, W * 0.012 * s, 0, k + sd * 7); } } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a2420', '#2a1814', '#140a08']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 12; k++) { const u = k / 11, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(y), W, 1); }
      shape(g, [[W * 0.46, fy], [W * 0.54, fy], [W * 0.76, H], [W * 0.24, H]], '#7a1a1a'); g.fillStyle = 'rgba(200,160,64,.6)'; for (const s of [-1, 1]) { g.strokeStyle = 'rgba(200,160,64,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.5 + s * W * 0.035, fy); g.lineTo(W * 0.5 + s * W * 0.24, H); g.stroke(); } },
    near(g, W, H, fy) { g.fillStyle = '#2a1410'; g.fillRect(0, 0, Math.round(W * 0.05), H); g.fillRect(Math.round(W * 0.95), 0, Math.round(W * 0.05), H); banner10(g, W * 0.025, 0, W * 0.05, H * 0.6, '#6a1010', '#c8a040'); banner10(g, W * 0.975, 0, W * 0.05, H * 0.5, '#6a1010', '#c8a040'); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 6; k++) { const u = k / 5, s = 1 - u * 0.8, sp = W * 0.42 * s; for (const sd of [-1, 1]) { const x = W * 0.5 + sd * sp, top = fy * (0.04 + u * 0.18); torch10(g, x - sd * W * 0.03 * s, top + fy * 0.5 * s + fy * 0.1, W * 0.012 * s, t, k + sd * 7); } } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.3, r: W * 1.6, h: '#ffb070', a: 0.04, s: 0.4}, {x: W * 0.1, y: fy * 0.6, r: W * 0.6, h: '#ff8a3a', a: 0.04, s: 0.2}, {x: W * 0.9, y: fy * 0.6, r: W * 0.6, h: '#ff8a3a', a: 0.04, s: 0.2}],
  },
  uthrone: { // 地下帝国の王座：大きなこぶしの像と、うしろの溶岩の滝
    sun: [0.5, 0.2], key: [0.5, 0.3, '#ff9a4a'], cast: 0.45, dof: 1, ndof: 2, flare: [0.5, 0.25, '#ffb070'], streak: [[0.5, 0.25, '#ff9a4a', 0.8]], bloom: 0.42, thr: 205, grain: 0.08, rim2: [0.5, 0.1, '#ff7a2a', 0.9], haze: [0.05, 0.42, 2.4], embers: ['#ff7a2a', 34],
    grade: {mul: ['#fff0e0', '#ffe8e0'], add: 'rgba(255,90,40,.035)'},
    far(g, W, H, fy) { const R = seeded(791); cave10(g, W, H, fy, ['#140606', '#2a0c08', '#4a160c'], R);
      for (const x of [0.18, 0.82]) { const fx = W * x; g.fillStyle = lg(g, 0, 0, 0, fy, ['#ffb04a', '#ff6a1a', '#c82a0a']); g.fillRect(Math.round(fx - W * 0.05), 0, Math.round(W * 0.1), Math.round(fy)); for (let k = 0; k < 20; k++) { g.fillStyle = 'rgba(255,240,170,.5)'; g.fillRect(Math.round(fx - W * 0.05 + R() * W * 0.1), Math.round(R() * fy), 1, Math.round(fy * 0.08)); } glow(g, fx, fy * 0.7, W * 0.2, 'rgba(255,120,40,.4)'); }
      const cx = W * 0.5, b = fy * 0.98, s = fy * 0.75; g.fillStyle = '#3a2420'; g.fillRect(Math.round(cx - W * 0.12), Math.round(b - fy * 0.12), Math.round(W * 0.24), Math.round(fy * 0.12)); g.fillStyle = '#5a3a30'; g.fillRect(Math.round(cx - W * 0.12), Math.round(b - fy * 0.12), Math.round(W * 0.24), 2);
      hand9(g, cx, b - fy * 0.12, s, 'rock', '#7a5a4a', 'rgba(255,180,120,.4)'); glow(g, cx, b - s * 0.6, s * 0.6, 'rgba(255,140,60,.18)');
      for (const sd of [-1, 1]) { const x = cx + sd * W * 0.3; g.fillStyle = '#2a1410'; g.fillRect(Math.round(x - W * 0.02), 0, Math.round(W * 0.04), Math.round(fy)); banner10(g, x, fy * 0.05, W * 0.07, fy * 0.5, '#8a1a1a', '#c8a040'); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#4a2a20', '#2a1610', '#140a06']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 6; k++) { const y = fy + (H - fy) * (k / 6) ** 1.3; g.fillStyle = 'rgba(255,170,90,.12)'; g.fillRect(0, Math.round(y), W, 1); }
      const cy = fy + (H - fy) * 0.15; g.fillStyle = '#5a3a30'; g.fillRect(Math.round(W * 0.3), Math.round(fy), Math.round(W * 0.4), Math.round((H - fy) * 0.12)); g.fillStyle = 'rgba(255,190,120,.3)'; g.fillRect(Math.round(W * 0.3), Math.round(fy), Math.round(W * 0.4), 1);
      shape(g, [[W * 0.44, cy], [W * 0.56, cy], [W * 0.74, H], [W * 0.26, H]], '#7a1414'); for (const s of [-1, 1]) { g.strokeStyle = 'rgba(200,160,64,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.5 + s * W * 0.06, cy); g.lineTo(W * 0.5 + s * W * 0.24, H); g.stroke(); } },
    near(g, W, H, fy) { basalt10(g, -W * 0.01, H, W * 0.06, H * 0.45, '#5a3a34', '#2a1a1a', '#120808'); basalt10(g, W * 0.95, H, W * 0.06, H * 0.55, '#5a3a34', '#2a1a1a', '#120808'); },
    dy(g, W, H, fy, t) { for (const x of [0.18, 0.82]) for (let k = 0; k < 6; k++) { const y = ((t * 40 + k * fy / 6) % fy); g.fillStyle = 'rgba(255,250,200,.55)'; g.fillRect(Math.round(W * x - W * 0.04 + k * W * 0.014), Math.round(y), 1, Math.round(fy * 0.05)); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy * 0.6, W * 0.35, `rgba(255,110,40,${(0.1 + Math.sin(t * 1.1) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.5, r: W * 1.6, h: '#ff9a4a', a: 0.05, s: 0.42}, {x: W * 0.18, y: fy * 0.7, r: W * 0.7, h: '#ff6a2a', a: 0.05, s: 0.25}, {x: W * 0.82, y: fy * 0.7, r: W * 0.7, h: '#ff6a2a', a: 0.05, s: 0.25}],
  },
};
Object.assign(BG3, BG10);

// 第11章：地下帝国（160ドット・熱のゆらぎ・光の柱とちり・舞い上がる火の粉）
const CH11 = [
  {foe: 'mogura10', name: '地下の門番モグラ', bg: 'ugate', hp: 3050, atk: 83, ai: {w: [5, 2, 3]},
    before: [['勇者', 'ずっと下まで、穴がつづいてる……。上から、光がさしてる'], ['門番モグラ', 'とまれ。ここから先は、地下帝国だ'], ['門番モグラ', 'この国では、じゃんけんは、ゆるされていない。勝ち負けは、力で決める'], ['勇者', 'じゃあ、どうやって通してくれるの？'], ['門番モグラ', '……じつは、おれ、こっそり、じゃんけんの練習をしてるんだ。だれにも、ないしょだぞ']],
    mid: ['門番モグラ', 'うう、ツメが、グーにしか、まがらないんだ'],
    after: [['門番モグラ', '負けた。……でも、なんだか、すっきりした'], ['門番モグラ', '力で負けると、くやしいだけだ。じゃんけんで負けると、なんで笑えるんだろうな'], ['勇者', 'たぶん、だれも、けがをしないからだよ'], ['門番モグラ', '……そうか。行け。鉱山を通れば、都に出られる']], lose: ['門番モグラ', '帰れ、帰れ。……また来いよ']},
  {foe: 'kofu', name: '宝石の鉱夫', bg: 'umine', hp: 3090, atk: 83, ai: {rare: 0.8}, item: ['gyunyu', 2],
    before: [['鉱夫', 'カーン、カーン。おや、地上の子か。めずらしい'], ['鉱夫', 'ここの宝石は、ぜんぶ、皇帝のものさ。おれたちは、ほるだけ'], ['鉱夫', 'ほるのは得意でね。人の、いちばん出さない手を、ほりあてるのも得意なんだ']],
    mid: ['鉱夫', 'む……。ほりあてたと思ったら、石ころだった'],
    after: [['鉱夫', 'まいった。きみの手は、ほっても、ほっても、底が見えない'], ['鉱夫', 'なあ、ひとつ、もらってくれ。おれが、はじめて見つけた宝石だ。皇帝には、ないしょで、ずっと持ってた'], ['勇者', 'そんな大事なもの……'], ['鉱夫', 'いいんだ。地上の光で、いちど見てみたかった。それを、きみが、かわりに見てくれ'], ['鉱夫', 'この先は、溶岩の川だ。牛乳でも飲んで、体を冷やしていけ']], lose: ['鉱夫', 'カーン。まだ、ほりたりないな']},
  {foe: 'yohei', name: '溶岩の兵士', bg: 'ulava', hp: 3130, atk: 84, ai: {tilt: 0.8},
    before: [['勇者', 'あつい……。空気が、ゆれて見える'], ['溶岩の兵士', 'ゴゴゴ……。この橋は、帝国の兵士が守っている'], ['溶岩の兵士', 'おれは、勝ったら、同じ手。負けたら、相手の手。そうやって、力で、おしきってきた']],
    mid: ['溶岩の兵士', 'ゴ……。おしても、おしても、すりぬける'],
    after: [['溶岩の兵士', 'ゴゴ……負けた。体の火が、少し、小さくなった'], ['溶岩の兵士', 'おれは、ずっと、怒っていないと、燃えていられないと思ってた'], ['勇者', 'いまは？'], ['溶岩の兵士', '……あたたかい。怒っていなくても、燃えていられる。ふしぎだ'], ['溶岩の兵士', '橋をわたれ。遺跡の先に、都がある']], lose: ['溶岩の兵士', 'ゴゴゴ。燃やしつくすぞ']},
  {foe: 'kyojin', name: '石の巨人', bg: 'uruins', hp: 3170, atk: 84, ai: {stay: 0.88, late: {tilt: 0.85}}, item: ['onigiri', 2],
    before: [['勇者', '石の顔が、こっちを見てる……。目が、光った'], ['石の巨人', '…………だれだ。ねむりを、おこすのは'], ['石の巨人', 'わたしは、むかし、じゃんけんの星を、守っていた。この遺跡は、そのころの町だ'], ['石の巨人', '帝国ができて、町は、地下に、うめられた。わたしも、いっしょに']],
    mid: ['石の巨人', '…………動く。手が、動く。何千年ぶりだ'],
    after: [['石の巨人', '……負けた。ありがとう。ひさしぶりに、手を、動かした'], ['石の巨人', 'この壁の絵を、見てごらん。三つの手が、輪になっている。グーも、チョキも、パーも、だれかに勝って、だれかに負ける'], ['石の巨人', 'ずっと勝つ者は、いない。それが、この町の、教えだった'], ['勇者', '皇帝は、それを、わすれちゃったのかな'], ['石の巨人', '……わすれたのでは、ない。たぶん、わすれたいのだ'], ['石の巨人', 'おにぎりを持っていけ。むかし、町の子どもが、そなえてくれたものだ……もちろん、新しいのを']], lose: ['石の巨人', '…………また、ねむる']},
  {foe: 'nezumi', name: '闇市のねずみ商人', bg: 'umarket', hp: 3210, atk: 85, ai: {guess: 0.82},
    before: [['ねずみ商人', 'チュッチュッ。いらっしゃい、いらっしゃい。地下の闇市へ、ようこそ'], ['ねずみ商人', 'ここでは、なんでも売ってるよ。光る宝石、地上の写真、それに……じゃんけんの本'], ['勇者', 'じゃんけんの本？'], ['ねずみ商人', 'しーっ！　見つかったら、つかまるよ。……買いたいなら、じゃんけんで値切ってごらん。わたしは、客の顔を読むのが、うまいんだ']],
    mid: ['ねずみ商人', 'チュ……。顔に、なんにも書いてない'],
    after: [['ねずみ商人', 'チュー！　負けた負けた。値切られたよ'], ['ねずみ商人', 'じつはね、この本、いちばん買っていくのは、帝国のお姫さまなんだ。こっそり、使いをよこしてね'], ['勇者', 'お姫さまが、じゃんけんを？'], ['ねずみ商人', 'お姫さまは、お城の牢に、とじこめられてる。じゃんけんが好きだって、皇帝に、ばれたから'], ['ねずみ商人', '……地底湖をわたれば、お城だよ。気をつけて']], lose: ['ねずみ商人', 'チュッチュッ。またのおこしを']},
  {foe: 'gyojin', name: '目のない魚人', bg: 'ulake', hp: 3250, atk: 85, ai: {echo: 0.85, late: {rare: 0.85}}, item: ['makura', 1],
    before: [['勇者', '湖が、青く光ってる……。きれい'], ['魚人', 'ぴちゃ……ぴちゃ。足音。地上の、においがする'], ['魚人', 'わたしには、目が、ない。ずっと、暗い湖で、くらしてきたから'], ['魚人', 'でも、音で、わかる。きみの手が、空気を切る音で']],
    mid: ['魚人', 'ぴちゃ……。音が、きれいすぎて、まよう'],
    after: [['魚人', '……負けた。きみの手の音、とても、すき'], ['魚人', 'ねえ。地上の光って、どんな感じ？'], ['勇者', 'うーん……。あったかくて、まぶしくて、目をつぶっても、まぶたが赤くなる'], ['魚人', '……まぶたが、赤く。ふふ。わたしにも、まぶたが、あればいいのに'], ['魚人', 'まくらを、どうぞ。湖の底の、やわらかい苔で、作ったの。お城の前で、少し、休んでいって']], lose: ['魚人', 'ぴちゃ。もう一度、音を、きかせて']},
  {foe: 'tetsuhei', name: '鉄の兵隊長', bg: 'ufactory', hp: 3290, atk: 86, ai: {seq: ['rock', 'rock', 'paper', 'scissors', 'rock', 'paper', 'paper', 'scissors']},
    before: [['勇者', '歯車が、ずっと、まわってる……。何を作ってるの？'], ['兵隊長', 'ガシャン。帝国の、兵隊だ。ぜんぶ、同じ顔で、同じ動きをする'], ['兵隊長', 'わたしも、そのひとり。決められた順番どおりに、手を出す。まちがえたことは、一度もない']],
    mid: ['兵隊長', 'ガシャ……。順番を、読まれている？'],
    after: [['兵隊長', 'ガシャン……負けた。わたしの順番が、負けた'], ['兵隊長', 'ふしぎだ。まちがえていないのに、負けた'], ['勇者', '同じ順番は、いつか、読まれるよ。まちがえてもいいから、自分で決めてみたら？'], ['兵隊長', '……自分で、決める。……グー。……いや、パー。……ふむ。むずかしい。だが、悪くない'], ['兵隊長', '牢屋は、この奥だ。姫さまを、たのむ']], lose: ['兵隊長', 'ガシャン。順番どおり']},
  {foe: 'hime', name: '地下の姫', bg: 'uprison', hp: 3330, atk: 86, ai: {mirror2: 0.85, late: {streak: 0.85}}, item: ['gyunyu', 2],
    before: [['勇者', '高い窓から、一本だけ、光がさしてる'], ['姫', '……だれ？　お父さまの、兵士じゃ、ないのね'], ['姫', 'わたしは、この国の姫。じゃんけんが好きだって言ったら、ここに入れられたの'], ['姫', 'ねえ、お願い。わたしと、じゃんけんして。ずっと、ひとりで、壁と練習してたの']],
    mid: ['姫', 'たのしい……！　相手がいるって、こんなに、たのしいのね'],
    after: [['姫', '負けちゃった。……でも、こんなに、わらったの、生まれてはじめて'], ['姫', 'お父さまは、むかし、だれよりも、じゃんけんが好きだったんだって。おばあさまが、こっそり、教えてくれた'], ['姫', 'でも、たった一回の、大事なじゃんけんに負けて、それから、ずっと、きらいになったの'], ['勇者', 'たった一回で……'], ['姫', 'お願い。お父さまに、もう一度、じゃんけんを、思い出させてあげて'], ['姫', 'カギは、宰相が持ってる。わたしは、ここで、待ってる。牛乳、ふたつ、もらって']], lose: ['姫', 'もういっかい！　ね、もういっかい！']},
  {foe: 'saisho', name: '黒い宰相', bg: 'ucorr', hp: 3370, atk: 87, ai: {copy2: 0.85, late: {rare: 0.88}}, item: ['onigiri', 2],
    before: [['宰相', 'ほう。姫を、そそのかしたのは、きみか'], ['宰相', 'わたしは、皇帝の右腕。この国の、力の決まりを作ったのは、わたしだ'], ['宰相', 'じゃんけんなど、運だよ。運に、国はまかせられない。……だが、きみが、どれほどの運か、見てあげよう']],
    mid: ['宰相', '……運、では、ないのか？'],
    after: [['宰相', '……負けた。運ではない。きみは、わたしの手を、見ていた'], ['宰相', 'わたしも、むかしは、見ていたのだ。相手の目を、手を、心を'], ['宰相', '皇帝が、じゃんけんを、きらいになった日。わたしは、そばにいた。かれは、泣いていた'], ['宰相', 'わたしは、二度と、かれを泣かせたくなくて、力の決まりを作った。……それが、まちがいだったのかもしれない'], ['宰相', 'カギだ。姫を出してあげなさい。そして、王座へ。おにぎりを持っていくといい']], lose: ['宰相', 'ほら。運が、たりない']},
  {foe: 'kotei', name: '地下の皇帝', bg: 'uthrone', hp: 3400, atk: 88, boss: true, ai: {w: [8, 1, 1], late: {tilt: 0.9}}, item: ['onigiri', 3],
    before: [['皇帝', '……来たか。始祖の、使いが'], ['皇帝', 'わしは、グーしか、信じない。にぎった手は、何もこぼさない。何も、うしなわない'], ['皇帝', 'チョキは、はさんで、切る。パーは、ひらいて、手ばなす。……わしは、もう、何も、手ばなさない'], ['勇者', 'でも、じゃんけんは、三つで、ひとつだよ'], ['皇帝', 'だまれ！　ならば、わしのグーに、勝ってみせよ！']],
    mid: ['皇帝', 'ぐ……！　わしの、グーが……ひらいていく……'],
    after: [['皇帝', '……負けた。……負けた、のに……'], ['皇帝', 'どうしてだ。涙が、とまらない。くやしいのでは、ない'], ['姫', 'お父さま！'], ['皇帝', '……姫。……すまなかった'], ['皇帝', 'むかし、わしは、始祖と、星の王をかけて、じゃんけんをした。わしは、グーを出して、負けた。それから、ずっと、にぎりしめていた'], ['皇帝', 'だが、ほんとうは、始祖に負けたことより……あの日、いっしょに、わらえなかったことが、くやしかったのだ'], ['勇者', 'いまからでも、わらえるよ'], ['皇帝', '……そうだな。……地上の子よ。ひとつ、話しておこう'], ['皇帝', '始祖も、はじめから、じゃんけんを知っていたのでは、ない。むかし、遠い星から、小さな子どもが、まよいこんできた。その子が、始祖に、教えたのだ'], ['皇帝', 'その星の名は……地球'], ['勇者', '地球……！　じゃんけんは、地球から……？'], ['皇帝', 'その子が、いまどうしているか、わしは知らぬ。だが、きみの帰る星に、答えがあるはずだ']], lose: ['皇帝', 'グーは、こぼさない。……何も']},
];

// ================= 第12章から：176ドット・足もとの接地影・遠くがかすむ空気・花びら／雨／花火 =================
const S11 = fn => P => { const g = P.g; g.save(); g.scale(2.2, 2.2); fn(P, g); g.restore(); };
function face11(P, x, y, skin, hair, eye, opt = {}) { // 顔（ほお・目の光）
  P.ell(x, y, opt.rx || 10.5, opt.ry || 11, skin); if (hair) P.ell(x, y - (opt.ry || 11) * 0.62, (opt.rx || 10.5) * 1.08, (opt.ry || 11) * 0.5, hair);
  for (const d of [-4.2, 4.2]) { P.ell(x + d, y + 1, 1.7, opt.closed ? 0.5 : 2.2, eye); if (!opt.closed) P.dot(x + d - 0.6, y, '#ffffff', 1, 1); }
  P.ell(x - 6.5, y + 4.5, 1.9, 1, 'rgba(255,130,130,.45)', 1); P.ell(x + 6.5, y + 4.5, 1.9, 1, 'rgba(255,130,130,.45)', 1);
  arc6(P, x, y + 5, 2.2, 0.35, Math.PI - 0.35, opt.mouth || '#8a3a3a', 0.7);
}
const HSPR11 = {
  hero11(P) { // 勇者（ふるさとへ。胸に、始祖の三つの手のバッジ）
    const g = P.g; g.save(); g.scale(1.1, 1.1); HSPR10.hero10(P); g.restore();
    P.ell(80, 112, 6, 6, '#3a2a1a'); P.ell(77.4, 110.4, 1.8, 1.8, '#5af0ff', 1); P.ell(82.6, 110.4, 1.8, 1.8, '#ff5a9a', 1); P.ell(80, 114.4, 1.8, 1.8, '#f2c440', 1);
  },
  pilot11: S11((P, g) => { // 帰りの船のパイロット（入国係のいとこ）
    P.box(28, 44, 24, 30, 6, '#3a6a5a'); P.rect(38, 44, 4, 30, '#f2c440', 1); P.ell(30, 76, 6, 3, '#2a2a30'); P.ell(50, 76, 6, 3, '#2a2a30');
    P.line(30, 50, 20, 60, '#8ad0a0', 3); P.line(50, 50, 60, 58, '#8ad0a0', 3); P.ell(19, 61, 3, 3, '#8ad0a0'); P.ell(61, 59, 3, 3, '#8ad0a0');
    P.ell(40, 28, 15, 14, '#8ad0a0'); P.line(34, 15, 30, 6, '#8ad0a0', 1.4); P.line(46, 15, 50, 6, '#8ad0a0', 1.4); P.ell(30, 5, 2, 2, '#ff8ad0'); P.ell(50, 5, 2, 2, '#ff8ad0');
    P.box(26, 22, 28, 9, 4, '#4a4a54'); for (const x of [33, 47]) { P.ell(x, 26.5, 5, 3.6, '#7af0ff'); P.dot(x - 2, 25, '#ffffff', 1.4, 1); }
    arc6(P, 40, 35, 3, 0.3, Math.PI - 0.3, '#2a5a3a', 0.8); P.rect(26, 26, 2, 2, '#2a2a30', 1); P.rect(52, 26, 2, 2, '#2a2a30', 1);
  }),
  kani11: S11((P, g) => { // 夕焼けの浜の大ガニ（チョキが自慢）
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { P.line(40 + s * 12, 62 + k * 3, 40 + s * (22 + k * 2), 70 + k * 3, '#c83a2a', 2); P.line(40 + s * (22 + k * 2), 70 + k * 3, 40 + s * (24 + k * 2), 78, '#c83a2a', 1.6); }
    P.ell(40, 60, 18, 12, '#e04a32'); P.ell(40, 56, 14, 6, 'rgba(255,200,170,.35)', 1); for (let k = 0; k < 7; k++) P.dot(28 + k * 4, 64 + (k % 2), 'rgba(120,20,10,.5)', 1.4, 1.4);
    for (const s of [-1, 1]) { P.line(40 + s * 14, 54, 40 + s * 22, 40, '#d0402c', 3); P.poly([[40 + s * 22, 40], [40 + s * 30, 26], [40 + s * 26, 38]], '#e8503a'); P.poly([[40 + s * 22, 40], [40 + s * 18, 24], [40 + s * 24, 36]], '#e8503a'); }
    for (const x of [35, 45]) { P.line(x, 50, x, 42, '#c83a2a', 1.4); P.ell(x, 41, 3, 3, '#ffffff'); P.ell(x, 41.4, 1.6, 1.6, '#1a1a1a', 1); }
    arc6(P, 40, 57, 3, 0.3, Math.PI - 0.3, '#6a1a10', 0.8);
  }),
  ekiin11: S11((P, g) => { // ふるさとの駅の駅員（汽笛と旗）
    P.ell(33, 77, 5, 2.6, '#1a1a1a'); P.ell(47, 77, 5, 2.6, '#1a1a1a'); P.rect(32, 60, 7, 17, '#1e2a4a'); P.rect(41, 60, 7, 17, '#1e2a4a');
    P.box(26, 38, 28, 26, 5, '#24345a'); P.rect(39, 38, 2, 26, '#c8a040', 1); for (const y of [44, 50, 56]) P.ell(43, y, 0.9, 0.9, '#f2c440', 1); P.poly([[34, 38], [40, 46], [46, 38]], '#e8e8f0');
    P.line(28, 42, 18, 52, '#24345a', 3.4); P.ell(17, 53, 2.6, 2.6, '#f0d0b0'); P.line(17, 53, 17, 32, '#6a4a2a', 0.9); P.poly([[17, 32], [6, 35], [17, 39]], '#e83a2a');
    P.line(52, 42, 58, 50, '#24345a', 3.4); P.ell(59, 51, 2.6, 2.6, '#f0d0b0'); P.box(57, 46, 6, 3, 1, '#c8c8d0');
    face11(P, 40, 27, '#f2d0b0', null, '#2a1a1a'); P.rect(29, 15, 22, 6, '#1e2a4a'); P.poly([[27, 21], [53, 21], [55, 23], [25, 23]], '#14203a'); P.rect(29, 17, 22, 1.4, '#c8a040', 1); P.ell(40, 18, 1.6, 1.6, '#f2c440', 1);
    P.line(34, 34, 46, 34, '#6a6a6a', 0.6);
  }),
  sakanaya11: S11((P, g) => { // 商店街の魚屋（にぎわいが、もどった）
    P.ell(33, 77, 5, 2.6, '#2a2a2a'); P.ell(47, 77, 5, 2.6, '#2a2a2a'); P.rect(32, 62, 7, 15, '#2a3a5a'); P.rect(41, 62, 7, 15, '#2a3a5a');
    P.box(25, 38, 30, 28, 6, '#e8e4dc'); P.poly([[29, 44], [51, 44], [53, 72], [27, 72]], '#2a5a9a'); P.rect(29, 44, 22, 1.6, '#1a3a6a', 1);
    P.line(27, 42, 16, 50, '#f2c8a0', 4); P.line(53, 42, 62, 48, '#f2c8a0', 4);
    g.save(); g.translate(14, 50); g.rotate(-0.5); P.ell(0, 0, 10, 3.6, '#7a9ab8'); P.ell(0, -1, 9, 1.6, 'rgba(255,255,255,.5)', 1); P.poly([[9, 0], [14, -4], [14, 4]], '#6a8aa8'); P.ell(-7, -0.6, 0.9, 0.9, '#1a1a1a', 1); g.restore();
    face11(P, 40, 27, '#e8b890', '#2a2a2a', '#1a1a1a', {rx: 11}); P.rect(28, 19, 24, 4, '#ffffff'); P.poly([[51, 19], [57, 15], [56, 22]], '#ffffff'); P.line(36, 33.5, 44, 33.5, '#2a2a2a', 0.5);
  }),
  sensei11: S11((P, g) => { // 学校の屋上の担任の先生
    P.ell(34, 77, 4.6, 2.4, '#3a2a2a'); P.ell(46, 77, 4.6, 2.4, '#3a2a2a'); P.poly([[29, 56], [51, 56], [53, 77], [27, 77]], '#4a4a5a');
    P.box(26, 36, 28, 24, 6, '#c8a878'); P.poly([[35, 36], [40, 50], [45, 36]], '#e8e8f0'); P.poly([[38.6, 38], [41.4, 38], [41, 50], [39, 50]], '#5a2a3a');
    P.line(28, 40, 22, 54, '#c8a878', 3.4); P.line(52, 40, 46, 52, '#c8a878', 3.4); P.box(22, 46, 14, 10, 1, '#3a5a8a'); P.rect(28.6, 46, 0.8, 10, '#e8e8f0', 1);
    face11(P, 40, 24, '#f2d0b0', '#3a2a1a', '#2a1a1a', {rx: 10, ry: 11}); P.poly([[29, 18], [40, 12], [51, 18], [52, 26], [48, 20], [32, 20], [28, 26]], '#3a2a1a');
    for (const x of [35.8, 44.2]) { P.line(x - 3, 23, x + 3, 23, '#2a2a2a', 0.6); P.line(x - 3, 27.4, x + 3, 27.4, '#2a2a2a', 0.6); P.line(x - 3, 23, x - 3, 27.4, '#2a2a2a', 0.6); P.line(x + 3, 23, x + 3, 27.4, '#2a2a2a', 0.6); } P.line(38.8, 25, 41.2, 25, '#2a2a2a', 0.5);
  }),
  inu11: S11((P, g) => { // 桜の公園の柴犬
    P.ell(56, 66, 7, 4, '#d8883a'); P.ell(58, 64, 3, 2.4, '#f4e8d8', 1);
    P.ell(42, 64, 16, 13, '#d8883a'); P.ell(40, 66, 9, 10, '#f4e8d8'); P.ell(32, 77, 4, 2.4, '#f4e8d8'); P.ell(44, 77, 4, 2.4, '#f4e8d8'); P.rect(30, 70, 5, 7, '#d8883a'); P.rect(42, 70, 5, 7, '#d8883a');
    P.ell(40, 40, 14, 12, '#d8883a'); P.poly([[28, 34], [28, 20], [37, 30]], '#c8782a'); P.poly([[52, 34], [52, 20], [43, 30]], '#c8782a'); P.poly([[30, 32], [30, 24], [35, 30]], '#f4c8b0', 1); P.poly([[50, 32], [50, 24], [45, 30]], '#f4c8b0', 1);
    P.ell(40, 46, 9, 6, '#f4e8d8'); P.ell(40, 42.6, 2.4, 1.8, '#1a1a1a'); for (const x of [34.4, 45.6]) { P.ell(x, 38, 1.6, 1.9, '#1a1a1a'); P.dot(x - 0.5, 37.2, '#ffffff', 0.8, 0.8); } P.ell(34, 34.6, 2, 1, '#f4e8d8', 1); P.ell(46, 34.6, 2, 1, '#f4e8d8', 1);
    arc6(P, 40, 45, 2.4, 0.3, Math.PI - 0.3, '#3a1a1a', 0.7); P.ell(40, 48.6, 1.6, 1.4, '#e86a7a', 1); P.box(31, 51, 18, 3, 1, '#c83a3a');
  }),
  kitsune11: S11((P, g) => { // 夏祭りのきつね面の子（ゆかたと、うちわ）
    P.ell(35, 78, 4, 1.8, '#c8a060'); P.ell(45, 78, 4, 1.8, '#c8a060');
    P.poly([[30, 40], [50, 40], [54, 77], [26, 77]], '#3a4a8a'); for (let k = 0; k < 6; k++) { P.ell(32 + (k % 3) * 7, 48 + (k / 3 | 0) * 14, 2.6, 2.6, '#f2c8d8', 1); P.ell(32 + (k % 3) * 7, 48 + (k / 3 | 0) * 14, 1, 1, '#e86a8a', 1); }
    P.poly([[34, 40], [40, 50], [46, 40]], '#e8e8f0'); P.rect(28, 54, 24, 5, '#e85a3a'); P.poly([[48, 56], [56, 54], [55, 60]], '#e85a3a');
    P.line(30, 44, 22, 54, '#3a4a8a', 3.6); P.ell(21, 55, 2.4, 2.4, '#f6dcc8'); P.line(21, 55, 18, 46, '#8a6a3a', 0.8); P.ell(17, 41, 6, 6, '#f8f4ec'); P.ell(17, 41, 3, 3, '#e83a3a', 1);
    P.line(50, 44, 56, 52, '#3a4a8a', 3.6); P.ell(57, 53, 2.4, 2.4, '#f6dcc8');
    face11(P, 40, 28, '#f6dcc8', '#1a1a2a', '#1a1a2a', {rx: 10, ry: 10.5}); P.ell(40, 21, 11, 4, '#1a1a2a');
    P.poly([[42, 14], [54, 12], [56, 20], [52, 26], [44, 22]], '#f8f4ec'); P.poly([[42, 14], [44, 6], [48, 13]], '#f8f4ec'); P.poly([[54, 12], [56, 5], [52, 12]], '#f8f4ec'); P.line(46, 18, 49, 17, '#e83a3a', 0.8); P.line(51, 16, 54, 15, '#e83a3a', 0.8); P.ell(54, 22, 1, 0.8, '#1a1a1a', 1);
  }),
  chichi11: S11((P, g) => { // 雨上がりの父（かさを持って、むかえに来た）
    P.ell(33, 78, 5, 2.4, '#1a1a1a'); P.ell(47, 78, 5, 2.4, '#1a1a1a'); P.rect(32, 58, 7, 20, '#2a2e3a'); P.rect(41, 58, 7, 20, '#2a2e3a');
    P.box(24, 34, 32, 28, 6, '#3a3e4a'); P.poly([[35, 34], [40, 46], [45, 34]], '#e8e8f0'); P.poly([[38.8, 36], [41.2, 36], [41.6, 48], [40, 50], [38.4, 48]], '#2a5a9a'); P.poly([[30, 34], [40, 52], [32, 60]], 'rgba(0,0,0,.15)', 1);
    P.line(26, 38, 20, 56, '#3a3e4a', 3.6); P.ell(20, 57, 2.6, 2.6, '#e8c0a0'); P.line(20, 57, 20, 75, '#2a2a2a', 0.8); P.poly([[20, 60], [17, 75], [23, 75]], '#2a4a6a');
    P.line(54, 38, 60, 50, '#3a3e4a', 3.6); P.ell(61, 51, 2.6, 2.6, '#e8c0a0'); P.box(58, 50, 8, 7, 1, '#5a3a2a');
    face11(P, 40, 22, '#e8c0a0', '#2a2a2a', '#1a1a1a', {rx: 10.5, ry: 11.5}); P.poly([[29, 16], [40, 9], [51, 15], [51, 20], [44, 15], [29, 20]], '#2a2a2a');
    for (const x of [35.8, 44.2]) { P.line(x - 3.2, 21, x + 3.2, 21, '#4a3a2a', 0.7); P.line(x - 3.2, 25.2, x + 3.2, 25.2, '#4a3a2a', 0.7); P.line(x - 3.2, 21, x - 3.2, 25.2, '#4a3a2a', 0.7); P.line(x + 3.2, 21, x + 3.2, 25.2, '#4a3a2a', 0.7); } P.line(38.6, 23, 41.4, 23, '#4a3a2a', 0.5);
    P.ell(33, 30, 1.6, 0.6, 'rgba(60,60,60,.4)', 1); P.ell(47, 30, 1.6, 0.6, 'rgba(60,60,60,.4)', 1);
  }),
  otouto11: S11((P, g) => { // 坂の上の弟（すこし、大きくなった）
    P.ell(34, 78, 4.6, 2.2, '#e8e8f0'); P.ell(46, 78, 4.6, 2.2, '#e8e8f0'); P.rect(32, 62, 6, 16, '#3a4a6a'); P.rect(42, 62, 6, 16, '#3a4a6a');
    P.box(18, 40, 10, 18, 3, '#c83a3a'); P.box(27, 40, 26, 24, 6, '#f2c440'); P.rect(27, 52, 26, 3, '#e8a830', 1); P.ell(40, 46, 3, 3, '#ffffff', 1); P.ell(40, 46, 1.6, 1.6, '#3a6ac8', 1);
    P.line(29, 44, 22, 54, '#f2c440', 3.4); P.ell(21, 55, 2.4, 2.4, '#f6d4b8'); P.line(51, 44, 58, 36, '#f2c440', 3.4); P.ell(59, 35, 2.4, 2.4, '#f6d4b8'); P.line(58, 35, 57, 30, '#f6d4b8', 1.2); P.line(60, 35, 61, 30, '#f6d4b8', 1.2);
    face11(P, 40, 28, '#f6d4b8', '#4a2a1a', '#1a1a1a', {rx: 10, ry: 10.5}); P.poly([[29, 23], [30, 16], [50, 16], [51, 23]], '#3a6ac8'); P.poly([[48, 21], [60, 22], [50, 24]], '#2a5ab8'); P.rect(29, 21, 22, 1.4, '#ffffff', 1);
    P.box(46, 32, 4, 3, 1, '#ffffff'); P.line(47, 33.5, 49, 33.5, '#c8a8a8', 0.3);
  }),
  haha11: S11((P, g) => { // 母（夕ごはんの台所で、待っていた）
    P.ell(34, 78, 4.6, 2.2, '#c8a8a0'); P.ell(46, 78, 4.6, 2.2, '#c8a8a0'); P.poly([[28, 56], [52, 56], [55, 77], [25, 77]], '#6a7a9a');
    P.box(26, 36, 28, 24, 6, '#e89aa0'); P.poly([[30, 40], [50, 40], [52, 72], [28, 72]], '#f4ece0'); P.rect(30, 40, 20, 1.6, '#d8c8b0', 1); P.box(34, 56, 12, 7, 2, '#e8dcc8'); P.line(26, 46, 54, 46, '#d8c8b0', 0.6);
    P.line(28, 40, 20, 50, '#e89aa0', 3.6); P.ell(19, 51, 2.6, 2.6, '#f6d8c4'); P.line(19, 51, 15, 36, '#b0b0b8', 1); P.ell(14.6, 34, 3, 2, '#b0b0b8');
    P.line(52, 40, 58, 52, '#e89aa0', 3.6); P.ell(58.4, 53, 2.6, 2.6, '#f6d8c4');
    face11(P, 40, 24, '#f6d8c4', '#4a2a1a', '#2a1a1a', {rx: 10.5, ry: 11.5}); P.poly([[28, 26], [29, 14], [40, 10], [51, 14], [52, 26], [48, 18], [32, 18]], '#4a2a1a'); P.ell(40, 8, 6, 5, '#4a2a1a'); P.rect(36, 10, 8, 1.4, '#e86a7a', 1);
  }),
};
const GLOW11 = {hero11: [88, 41, '#fff4c0', 0.2], pilot11: [88, 57, '#7af0ff', 0.24], kani11: [88, 90, '#ff8a5a', 0.16], ekiin11: [26, 77, '#ff5a3a', 0.14], sakanaya11: [88, 60, '#ffffff', 0.1], sensei11: [88, 55, '#ffffff', 0.08], inu11: [88, 90, '#ffb070', 0.1], kitsune11: [37, 90, '#ff5a5a', 0.18], chichi11: [88, 50, '#a0c8ff', 0.12], otouto11: [88, 101, '#5a9aff', 0.12], haha11: [88, 53, '#ffd0a0', 0.18]};
Object.assign(GLOW4, GLOW11);

// ---- 第12章の仕上げ：足もとの接地影、花びら、雨、光の帯
function ao11(g, x, by, s, a) { const cx = x + s / 2, cy = by + s * 0.985, rx = s * 0.22; g.save(); g.translate(cx, cy); g.scale(1, 0.16); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${a.toFixed(3)})`); gr.addColorStop(0.55, `rgba(0,0,0,${(a * 0.4).toFixed(3)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
function petals11(g, W, H, t, col, n, seed) { const R = seeded(seed); for (let i = 0; i < n; i++) { const sp = 10 + R() * 14, L = H * 1.2, y = ((R() * L + t * sp) % L) - H * 0.1, x = ((R() * W + t * (6 + R() * 8) + Math.sin(t * 0.9 + i) * W * 0.03) % W + W) % W, s = Math.max(1, W * (0.003 + R() * 0.003)), a = t * (1 + R() * 2) + i; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(a * 1.3))); oval(g, 0, 0, s * 1.4, s, col); g.restore(); } }
function rain11(g, W, H, t, a, n, seed) { const R = seeded(seed); g.strokeStyle = `rgba(200,220,255,${a})`; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < n; i++) { const sp = H * (1.6 + R()), L = H * 1.2, y = ((R() * L + t * sp) % L) - H * 0.1, x = ((R() * W - y * 0.12) % W + W) % W, l = H * (0.03 + R() * 0.03); g.moveTo(x, y); g.lineTo(x - l * 0.12, y + l); } g.stroke(); }
function post11(g, key, W, H, t, cam, ents) { // 第12章：光の帯、花びら、雨（足もとの接地影は ent の中で先に描く）
  const B = BG3[key] || {};
  post10(g, key, W, H, t, cam, ents);
  g.globalCompositeOperation = 'lighter';
  if (B.godray) rays6(g, B.godray[0] * W - cam * 0.2, B.godray[1] * H, 14, W * 1.1, B.godray[4] || 0.3, B.godray[5] || 2.8, B.godray[2], t, 1101);
  g.globalCompositeOperation = 'source-over';
  if (B.petals) petals11(g, W, H, t, B.petals[0], B.petals[1], 1102);
  if (B.rain) rain11(g, W, H, t, B.rain[0], B.rain[1], 1103);
}
// ---- 第12章の景色の部品
function pole11(g, x, base, h, col, W) { g.fillStyle = col; g.fillRect(Math.round(x - 1), Math.round(base - h), 2, Math.round(h)); g.fillRect(Math.round(x - W * 0.018), Math.round(base - h * 0.92), Math.round(W * 0.036), 2); g.fillRect(Math.round(x - W * 0.013), Math.round(base - h * 0.84), Math.round(W * 0.026), 1); }
function wires11(g, W, pts, col) { g.strokeStyle = col; g.lineWidth = 1; for (let k = 0; k < pts.length - 1; k++) for (const dy of [0, 4]) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1]; g.beginPath(); g.moveTo(x0, y0 + dy); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + dy + Math.abs(x1 - x0) * 0.08, x1, y1 + dy); g.stroke(); } }
function house11(g, x, base, w, h, wall, roof, win, R) { g.fillStyle = wall; g.fillRect(Math.round(x), Math.round(base - h), Math.round(w), Math.round(h) + 1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.round(x + w * 0.7), Math.round(base - h), Math.round(w * 0.3), Math.round(h) + 1); shape(g, [[x - w * 0.08, base - h], [x + w / 2, base - h - h * 0.55], [x + w * 1.08, base - h]], roof); shape(g, [[x - w * 0.08, base - h], [x + w / 2, base - h - h * 0.55], [x + w / 2, base - h - h * 0.45], [x, base - h + 2]], 'rgba(255,255,255,.12)'); if (win) for (let k = 0; k < 2; k++) if (R() < 0.8) { g.fillStyle = win; g.fillRect(Math.round(x + w * (0.18 + k * 0.42)), Math.round(base - h * 0.7), Math.max(2, Math.round(w * 0.2)), Math.max(2, Math.round(h * 0.28))); } }
function sakura11(g, x, base, s, R, trunk, bloom, hl) { g.strokeStyle = trunk; g.lineWidth = Math.max(2, s * 0.08); g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x - s * 0.05, base - s * 0.5, x + s * 0.02, base - s * 0.75); g.stroke(); g.lineWidth = Math.max(1, s * 0.035); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, base - s * 0.6); g.quadraticCurveTo(x + d * s * 0.25, base - s * 0.8, x + d * s * 0.45, base - s * 0.85); g.stroke(); } for (let k = 0; k < 16; k++) { const a = R() * Math.PI, d = s * (0.2 + R() * 0.4); oval(g, x + Math.cos(a) * d * 1.3 * (R() < 0.5 ? -1 : 1), base - s * 0.85 - Math.sin(a) * d * 0.6, s * (0.12 + R() * 0.1), s * (0.09 + R() * 0.06), bloom); } for (let k = 0; k < 8; k++) oval(g, x + (R() - 0.6) * s * 0.9, base - s * (0.95 + R() * 0.25), s * 0.08, s * 0.05, hl); }
function firework11(g, x, y, r, p, col, n) { if (p <= 0 || p >= 1) return; const [rr, gg, b] = hexRGB(col), e = 1 - (1 - p) ** 3, a = p < 0.7 ? 1 : (1 - p) / 0.3; glow(g, x, y, r * e * 1.4, `rgba(${rr},${gg},${b},${(0.12 * a).toFixed(3)})`); for (let k = 0; k < n; k++) { const ang = k / n * Math.PI * 2, d = r * e, px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + p * p * r * 0.25; g.strokeStyle = `rgba(${rr},${gg},${b},${(0.35 * a).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(ang) * d * 0.7, y + Math.sin(ang) * d * 0.7 + p * p * r * 0.18); g.lineTo(px, py); g.stroke(); g.fillStyle = `rgba(255,${Math.min(255, gg + 80)},${Math.min(255, b + 80)},${a.toFixed(2)})`; g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
const BG11 = {
  ereentry: { // 帰りの船の操縦席：窓の外に青い地球、まわりに大気の炎
    sun: [0.85, 0.15], key: [0.5, 0.25, '#bfe0ff'], cast: 0.3, dof: 1, ndof: 2, bloom: 0.38, thr: 210, grain: 0.06, rim2: [0.5, 0.2, '#ff9a5a', 0.7], ao: 0.5, embers: ['#ffb070', 20], streak: [[0.85, 0.15, '#bfe0ff', 0.6]],
    grade: {mul: ['#f0f6ff', '#fff0e8'], add: 'rgba(120,170,255,.02)'},
    far(g, W, H, fy) { const R = seeded(1111); g.fillStyle = '#04060e'; g.fillRect(0, 0, W, fy); stars8(g, W, fy, 120, 1112, 0, fy * 0.5);
      planet8(g, W * 0.5, fy * 1.25, W * 0.62, {base: ['#9ad0ff', '#3a7ad0', '#0a2050'], lx: 0.3, ly: -0.8, atm: '#8ad0ff', spots: 0});
      for (let k = 0; k < 14; k++) cloud4(g, W * (0.15 + R() * 0.7), fy * (0.72 + R() * 0.25), W * (0.05 + R() * 0.07), 'rgba(255,255,255,.75)');
      for (let k = 0; k < 22; k++) { const y = R() * fy, x = R() < 0.5 ? R() * W * 0.18 : W - R() * W * 0.18; g.fillStyle = lg(g, x, y, x + (x < W / 2 ? -W * 0.12 : W * 0.12), y + fy * 0.1, ['rgba(255,190,110,.6)', 'rgba(255,90,40,0)']); g.fillRect(Math.round(Math.min(x, x + (x < W / 2 ? -W * 0.12 : W * 0.12))), Math.round(y), Math.round(W * 0.12), 2); }
      g.fillStyle = '#2a2e38'; g.fillRect(0, 0, Math.round(W * 0.12), fy); g.fillRect(Math.round(W * 0.88), 0, Math.round(W * 0.12), fy); g.fillRect(0, 0, W, Math.round(fy * 0.08)); for (const x of [0.12, 0.88]) { g.fillStyle = 'rgba(200,220,255,.3)'; g.fillRect(Math.round(W * x - 1), 0, 2, fy); } g.fillStyle = '#3a404c'; g.fillRect(Math.round(W * 0.495), 0, Math.round(W * 0.01), fy);
      for (let k = 0; k < 10; k++) { g.fillStyle = ['#5af0ff', '#ff5a5a', '#f2c440', '#8aff5a'][k % 4]; g.fillRect(Math.round(W * (0.02 + (k % 3) * 0.03)), Math.round(fy * (0.2 + (k / 3 | 0) * 0.15)), 2, 2); g.fillRect(Math.round(W * (0.92 + (k % 3) * 0.025)), Math.round(fy * (0.25 + (k / 3 | 0) * 0.14)), 2, 2); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#4a505c', '#343a46', '#1e222a']); g.fillRect(0, fy - 2, W, H - fy + 2); g.fillStyle = '#5a6070'; g.fillRect(0, fy - 2, W, 3); g.fillStyle = 'rgba(160,200,255,.25)'; g.fillRect(0, fy - 2, W, 1); for (let k = -8; k <= 8; k++) { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.05, fy); g.lineTo(W / 2 + k * W * 0.18, H); g.stroke(); } for (let k = 0; k < 6; k++) { const y = fy + (H - fy) * (k / 6) ** 1.4; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, Math.round(y), W, 1); } oval(g, W * 0.5, fy + (H - fy) * 0.4, W * 0.34, (H - fy) * 0.2, 'rgba(120,180,255,.08)'); },
    near(g, W, H, fy) { g.fillStyle = '#20242c'; g.fillRect(0, Math.round(H * 0.82), Math.round(W * 0.18), H); g.fillRect(Math.round(W * 0.82), Math.round(H * 0.85), Math.round(W * 0.18), H); for (let k = 0; k < 6; k++) { g.fillStyle = ['#5af0ff', '#f2c440', '#ff5a5a'][k % 3]; g.fillRect(Math.round(W * (0.03 + k * 0.022)), Math.round(H * 0.86), 2, 2); } },
    dy(g, W, H, fy, t) { for (let k = 0; k < 10; k++) { const p = (t * 0.8 + k * 0.1) % 1, side = k % 2 ? -1 : 1, x = W / 2 + side * W * (0.38 + p * 0.1), y = fy * (0.1 + (k * 0.37 % 1) * 0.8); g.fillStyle = `rgba(255,${160 + k * 6},90,${(0.6 * (1 - p)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), Math.round(W * 0.03 * (1 - p)) + 1, 1); } for (let k = 0; k < 4; k++) { const f = Math.sin(t * 3 + k) > 0.3; if (f) { g.fillStyle = '#ff5a5a'; g.fillRect(Math.round(W * (0.03 + k * 0.03)), Math.round(fy * 0.86), 2, 2); } } },
    fx(g, W, H, fy, t) { glow(g, W * 0.5, fy, W * 0.5, `rgba(255,140,70,${(0.08 + Math.sin(t * 2.3) * 0.03).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.8, r: W * 1.4, h: '#9ad0ff', a: 0.05, s: 0.4}, {x: W * 0.1, y: fy * 0.5, r: W * 0.6, h: '#ff9a5a', a: 0.04, s: 0.2}, {x: W * 0.9, y: fy * 0.5, r: W * 0.6, h: '#ff9a5a', a: 0.04, s: 0.2}],
  },
  ebeach: { // 夕焼けの浜辺：しずむ太陽、ぬれた砂、光の道
    sun: [0.5, 0.52], key: [0.5, 0.5, '#ffb070'], cast: 0.55, dof: 1, ndof: 2, flare: [0.5, 0.5, '#ffc080'], streak: [[0.5, 0.52, '#ffa060', 0.7]], bloom: 0.42, thr: 210, grain: 0.06, wet: 0.45, rim2: [0.5, 0.5, '#ffb070', 0.85], ao: 0.45, godray: [0.5, 0.52, '#ffc080', 0, 0.5, 2.6],
    grade: {mul: ['#fff0e0', '#ffe8e8'], add: 'rgba(255,120,80,.03)'},
    far(g, W, H, fy) { const R = seeded(1121), hz = Math.round(fy * 0.9); sky5(g, W, hz, ['#3a3a7a', '#8a4a8a', '#e8705a', '#ffb060', '#ffd890']); glow(g, W * 0.5, hz, W * 0.35, 'rgba(255,200,120,.45)'); oval(g, W * 0.5, hz - fy * 0.02, W * 0.06, W * 0.06, '#fff0c0');
      for (let k = 0; k < 8; k++) { const y = fy * (0.15 + R() * 0.5), x = R() * W, w = W * (0.15 + R() * 0.25); g.fillStyle = lg(g, 0, y - 3, 0, y + 4, ['rgba(255,190,150,.0)', 'rgba(255,170,140,.55)', 'rgba(180,90,120,.4)']); g.fillRect(Math.round(x - w / 2), Math.round(y - 3), Math.round(w), 7); }
      ridge6(g, W, hz, fy * 0.1, '#5a3a5a', R, 8, 0, W * 0.3); ridge6(g, W, hz, fy * 0.06, '#6a4060', R, 6, W * 0.75, W);
      sea4(g, W, hz, fy, ['#ff9a5a', '#c8607a', '#5a3a6a'], R, 120, 'rgba(255,230,170,.55)'); g.fillStyle = lg(g, W * 0.44, 0, W * 0.56, 0, ['rgba(255,220,150,0)', 'rgba(255,230,170,.5)', 'rgba(255,220,150,0)']); g.fillRect(Math.round(W * 0.44), hz, Math.round(W * 0.12), fy - hz); },
    mid(g, W, H, fy) { const R = seeded(1122); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#a8705a', '#8a5a4a', '#5a3a34']); g.fillRect(0, fy - 2, W, H - fy + 2); g.fillStyle = lg(g, W * 0.4, 0, W * 0.6, 0, ['rgba(255,200,140,0)', 'rgba(255,210,150,.35)', 'rgba(255,200,140,0)']); g.fillRect(Math.round(W * 0.35), fy, Math.round(W * 0.3), H - fy);
      for (let k = 0; k < 200; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,220,180,.25)' : 'rgba(60,30,30,.25)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } for (let k = 0; k < 6; k++) { const y = fy + (H - fy) * (0.05 + k * 0.05); g.strokeStyle = 'rgba(255,240,220,.4)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 4) { const yy = y + Math.sin(x * 0.03 + k) * 2; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      for (let k = 0; k < 5; k++) oval(g, R() * W, fy + (H - fy) * (0.5 + R() * 0.45), W * 0.006, W * 0.004, '#f8e8e0'); },
    near(g, W, H, fy) { const R = seeded(1123); for (let k = 0; k < 14; k++) { const x = R() * W * 0.12; g.strokeStyle = '#3a4a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 4, H * 0.85, x + 8 + R() * 6, H * (0.7 + R() * 0.1)); g.stroke(); } rock8(g, W * 0.97, H * 0.95, W * 0.06, '#7a5a5a', '#4a3438', '#2a1a20', 1124); },
    dy(g, W, H, fy, t) { const p = (Math.sin(t * 0.6) + 1) / 2, y = fy + (H - fy) * (0.08 + p * 0.1); g.fillStyle = 'rgba(255,245,230,.55)'; g.beginPath(); g.moveTo(0, fy); for (let x = 0; x <= W; x += 4) g.lineTo(x, y + Math.sin(x * 0.04 + t) * 2); g.lineTo(W, fy); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; for (let k = 0; k < 3; k++) { const x = ((t * 6 + k * 70) % (W + 40)) - 20, y = fy * (0.3 + k * 0.1); g.strokeStyle = 'rgba(40,20,40,.7)'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 2, y - 2 - Math.sin(t * 6 + k) * 1.5, x, y); g.quadraticCurveTo(x + 2, y - 2 - Math.sin(t * 6 + k) * 1.5, x + 4, y); g.stroke(); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.5, y: fy * 0.9, r: W * 1.6, h: '#ffb070', a: 0.06, s: 0.45}],
  },
  estation: { // ふるさとの駅：夕方の小さなホーム、山と電線
    sun: [0.8, 0.3], key: [0.8, 0.35, '#ffc890'], cast: 0.55, dof: 2, ndof: 2, bloom: 0.34, thr: 220, grain: 0.06, rim2: [0.85, 0.3, '#ffc890', 0.7], ao: 0.5, godray: [0.85, 0.28, '#ffd8a0', 0, 2.2, 3.6],
    grade: {mul: ['#fff4e8', '#f0eef8'], add: 'rgba(255,170,110,.02)'},
    far(g, W, H, fy) { const R = seeded(1131); sky5(g, W, fy, ['#5a7ab8', '#a8a8c8', '#f0c8a0', '#ffd8a8']); glow(g, W * 0.85, fy * 0.3, W * 0.3, 'rgba(255,220,160,.35)'); for (let k = 0; k < 5; k++) cloud4(g, W * (0.1 + k * 0.2), fy * (0.15 + R() * 0.2), W * 0.1, 'rgba(255,230,220,.55)');
      ridge6(g, W, fy * 0.75, fy * 0.35, '#7a8aa8', R, 9); ridge6(g, W, fy * 0.82, fy * 0.25, '#5a6e7a', R, 11); ridge6(g, W, fy * 0.9, fy * 0.15, '#3e5248', R, 13);
      for (let k = 0; k < 12; k++) house11(g, W * (0.02 + k * 0.085), fy * 0.92, W * 0.04, fy * 0.06, '#c8b8a0', ['#5a3a3a', '#3a4a5a', '#4a5a3a'][k % 3], 'rgba(255,220,150,.9)', R);
      g.fillStyle = '#4a4e58'; g.fillRect(0, Math.round(fy * 0.86), W, Math.round(fy * 0.14)); g.fillStyle = '#6a6e78'; g.fillRect(0, Math.round(fy * 0.86), W, 2);
      const tx = W * 0.05; g.fillStyle = '#e8e4d8'; g.fillRect(Math.round(tx), Math.round(fy * 0.66), Math.round(W * 0.5), Math.round(fy * 0.2)); g.fillStyle = '#2a8a5a'; g.fillRect(Math.round(tx), Math.round(fy * 0.8), Math.round(W * 0.5), Math.round(fy * 0.03)); for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(160,190,220,.9)'; g.fillRect(Math.round(tx + W * (0.02 + k * 0.06)), Math.round(fy * 0.69), Math.round(W * 0.04), Math.round(fy * 0.07)); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(Math.round(tx + W * (0.02 + k * 0.06)), Math.round(fy * 0.69), Math.round(W * 0.01), Math.round(fy * 0.07)); }
      for (const x of [0.1, 0.4, 0.7, 0.98]) pole11(g, W * x, fy * 0.86, fy * 0.55, '#2a2a2e', W); wires11(g, W, [[0, fy * 0.36], [W * 0.1, fy * 0.33], [W * 0.4, fy * 0.33], [W * 0.7, fy * 0.33], [W * 0.98, fy * 0.33]], 'rgba(30,30,40,.7)'); },
    mid(g, W, H, fy) { const R = seeded(1132); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#9a948a', '#7a746a', '#4a4640']); g.fillRect(0, fy - 2, W, H - fy + 2); g.fillStyle = '#f2c440'; g.fillRect(0, Math.round(fy + (H - fy) * 0.06), W, Math.max(2, Math.round((H - fy) * 0.03))); for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, Math.round(fy + (H - fy) * 0.06), 1, Math.max(2, Math.round((H - fy) * 0.03))); }
      for (let k = 0; k < 300; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); }
      const bx = W * 0.82; g.fillStyle = '#6a4a2a'; g.fillRect(Math.round(bx), Math.round(fy + (H - fy) * 0.3), Math.round(W * 0.14), 3); for (const d of [0.01, 0.12]) g.fillRect(Math.round(bx + W * d), Math.round(fy + (H - fy) * 0.3), 2, Math.round((H - fy) * 0.15)); g.fillStyle = '#e8e8f0'; g.fillRect(Math.round(W * 0.58), Math.round(fy - fy * 0.2), Math.round(W * 0.1), Math.round(fy * 0.06)); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(W * 0.625), Math.round(fy - fy * 0.14), 2, Math.round(fy * 0.14)); },
    near(g, W, H, fy) { g.fillStyle = '#5a5e68'; g.fillRect(Math.round(W * 0.95), 0, Math.round(W * 0.05), H); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(Math.round(W * 0.95), 0, 1, H); },
    dy(g, W, H, fy, t) { const R = seeded(1133); for (let k = 0; k < 4; k++) { const x = ((t * 5 + k * W / 4) % W), y = fy * (0.2 + R() * 0.1); g.fillStyle = 'rgba(30,30,40,.7)'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillRect(Math.round(x + 1), Math.round(y - 1), 1, 1); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.85, y: fy * 0.3, r: W * 1.4, h: '#ffc890', a: 0.05, s: 0.42}],
  },
  eshoten: { // にぎわいのもどった商店街：アーケードの屋根、旗、ちょうちん
    sun: [0.5, 0.0], key: [0.4, 0.1, '#fff4e0'], cast: 0.4, dof: 2, ndof: 2, bloom: 0.3, thr: 225, grain: 0.06, rim2: [0.5, 0.1, '#fff0d0', 0.55], ao: 0.55, bokeh: ['#ffd090', 5],
    grade: {mul: ['#fffaf0', '#f4f4fa'], add: 'rgba(255,220,170,.02)'},
    far(g, W, H, fy) { const R = seeded(1141); g.fillStyle = lg(g, 0, 0, 0, fy, ['#c8d8e8', '#e8e8e0', '#d8d0c0']); g.fillRect(0, 0, W, fy);
      for (let k = 0; k < 9; k++) { const u = k / 8; g.strokeStyle = `rgba(90,90,100,${(0.8 - u * 0.4).toFixed(2)})`; g.lineWidth = Math.max(1, 3 - u * 2); g.beginPath(); g.moveTo(0, fy * (0.02 + u * 0.24)); g.quadraticCurveTo(W / 2, -fy * 0.06 + u * fy * 0.22, W, fy * (0.02 + u * 0.24)); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, Math.round(fy * 0.05));
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const u = k / 5, sc = 1 - u * 0.7, x0 = W / 2 + s * W * (0.5 - u * 0.36), w = W * 0.1 * sc, top = fy * (0.25 + u * 0.18), h = fy - top; const xx = s < 0 ? x0 : x0 - w; g.fillStyle = ['#e8d8c0', '#d8c8b0', '#f0e0c8'][k % 3]; g.fillRect(Math.round(xx), Math.round(top), Math.round(w), Math.round(h)); shape(g, [[xx, top + h * 0.3], [xx + w, top + h * 0.3], [xx + w + s * w * 0.05, top + h * 0.42], [xx - s * w * 0.05, top + h * 0.42]], ['#c83a3a', '#2a6ac8', '#2a9a5a', '#e8a030', '#8a3ac8', '#c83a8a'][k]); g.fillStyle = 'rgba(255,240,200,.75)'; g.fillRect(Math.round(xx + w * 0.1), Math.round(top + h * 0.48), Math.round(w * 0.8), Math.round(h * 0.35)); for (let i = 0; i < 4; i++) { g.fillStyle = ['#e85a3a', '#f2c440', '#5aa83a', '#3a8ac8'][(i + k) % 4]; g.fillRect(Math.round(xx + w * (0.14 + i * 0.2)), Math.round(top + h * 0.7), Math.max(1, Math.round(w * 0.12)), Math.max(1, Math.round(h * 0.1))); }
        g.fillStyle = '#c83a3a'; g.fillRect(Math.round(xx + w * 0.4), Math.round(top + h * 0.05), Math.max(2, Math.round(w * 0.2)), Math.round(h * 0.2)); g.fillStyle = '#fff'; g.fillRect(Math.round(xx + w * 0.47), Math.round(top + h * 0.08), Math.max(1, Math.round(w * 0.06)), Math.round(h * 0.13)); }
      for (let k = 0; k < 16; k++) { const x = W * (0.05 + k * 0.06), y = fy * (0.12 + Math.sin(k / 15 * Math.PI) * 0.06); lantern10(g, x, y, W * 0.008, ['#e83a2a', '#ffffff'][k % 2], 0, k); }
      for (let k = 0; k < 18; k++) { const x = W * (0.3 + R() * 0.4), h = fy * (0.06 + R() * 0.05), c = ['#4a5a8a', '#8a4a4a', '#5a7a4a', '#7a6a4a'][k % 4]; oval(g, x, fy - h, h * 0.18, h * 0.2, '#e8c8a8'); g.fillStyle = c; g.fillRect(Math.round(x - h * 0.2), Math.round(fy - h * 0.8), Math.round(h * 0.4), Math.round(h * 0.8)); } },
    mid(g, W, H, fy) { g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#b8aa98', '#9a8c7a', '#6a5e50']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 12; k++) { const u = k / 11, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = -6; k <= 6; k++) { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.05, fy); g.lineTo(W / 2 + k * W * 0.2, H); g.stroke(); } oval(g, W * 0.5, fy + (H - fy) * 0.3, W * 0.3, (H - fy) * 0.15, 'rgba(255,250,230,.12)'); },
    near(g, W, H, fy) { lantern10(g, W * 0.03, H * 0.14, W * 0.022, '#e83a2a', 0, 77); g.fillStyle = '#8a6a4a'; g.fillRect(Math.round(W * 0.9), Math.round(H * 0.72), Math.round(W * 0.1), Math.round(H * 0.28)); for (let k = 0; k < 5; k++) oval(g, W * (0.915 + k * 0.016), H * 0.72, W * 0.008, W * 0.006, ['#e85a3a', '#f2c440', '#5aa83a'][k % 3]); },
    dy(g, W, H, fy, t) { for (let i = 0; i < 5; i++) { const R = seeded(1144 + i), x = (R() * W + t * (5 + R() * 5) * (i % 2 ? 1 : -1) + W * 10) % W, h = fy * 0.14; oval(g, x, fy + h * 0.05, h * 0.18, h * 0.2, '#e8c8a8'); g.fillStyle = ['#3a5a9a', '#9a4a4a', '#5a8a4a'][i % 3]; g.fillRect(Math.round(x - h * 0.2), Math.round(fy + h * 0.25), Math.round(h * 0.4), Math.round(h * 0.7)); } for (let k = 0; k < 6; k++) { const x = W * (0.2 + k * 0.12); g.fillStyle = ['#c83a3a', '#2a6ac8', '#f2c440'][k % 3]; shape(g, [[x, fy * 0.04], [x + W * 0.02 + Math.sin(t * 2 + k) * 2, fy * 0.06], [x, fy * 0.08]], g.fillStyle); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.5, y: 0, r: W * 1.6, h: '#fff4e0', a: 0.03, s: 0.35}, {x: W * 0.2, y: fy * 0.5, r: W * 0.6, h: '#ffc070', a: 0.04, s: 0.2}],
  },
  eroof: { // 学校の屋上：青い空、入道雲、フェンスごしの町
    sun: [0.2, 0.1], key: [0.2, 0.1, '#ffffff'], cast: 0.5, dof: 2, ndof: 2, flare: [0.2, 0.1, '#fff8e0'], bloom: 0.3, thr: 230, grain: 0.05, rim2: [0.2, 0.1, '#fff8e0', 0.5], ao: 0.55, godray: [0.2, 0.1, '#fff8e0', 0, 0.2, 1.4],
    grade: {mul: ['#f4faff', '#f8f8f4'], add: 'rgba(160,210,255,.015)'},
    far(g, W, H, fy) { const R = seeded(1151); sky5(g, W, fy, ['#2a6ad8', '#5aa0f0', '#a8d8ff', '#e0f0ff']); for (let k = 0; k < 4; k++) { const x = W * (0.55 + k * 0.1), b = fy * 0.6; for (let j = 0; j < 4; j++) cloud4(g, x + (R() - 0.5) * W * 0.06, b - j * fy * 0.1, W * (0.18 - j * 0.03), j < 2 ? '#ffffff' : '#f4f8ff'); } cloud4(g, W * 0.15, fy * 0.3, W * 0.12, 'rgba(255,255,255,.8)');
      for (let k = 0; k < 30; k++) bld5(g, R() * W, fy * 0.86, W * (0.02 + R() * 0.04), fy * (0.05 + R() * 0.18), ['#a8b8c8', '#b8c0c8', '#98a8b8'][k % 3], 'rgba(255,255,255,.6)', 0.3, R, 'rgba(255,255,255,.25)');
      ridge6(g, W, fy * 0.8, fy * 0.12, 'rgba(130,160,190,.6)', R, 9); g.fillStyle = 'rgba(200,225,255,.25)'; g.fillRect(0, Math.round(fy * 0.55), W, Math.round(fy * 0.35));
      g.strokeStyle = 'rgba(60,80,90,.75)'; g.lineWidth = 1; for (let x = 0; x < W; x += Math.max(4, Math.round(W * 0.012))) { g.beginPath(); g.moveTo(x, fy * 0.62); g.lineTo(x + W * 0.006, fy); g.moveTo(x + W * 0.006, fy * 0.62); g.lineTo(x, fy); g.stroke(); } g.fillStyle = '#4a5a62'; g.fillRect(0, Math.round(fy * 0.6), W, 3); for (let x = 0; x < W; x += Math.round(W * 0.12)) g.fillRect(x, Math.round(fy * 0.6), 3, Math.round(fy * 0.4)); },
    mid(g, W, H, fy) { const R = seeded(1152); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#9aa8a8', '#7a8888', '#4a5656']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 10; k++) { const u = k / 9, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = -6; k <= 6; k++) { g.strokeStyle = 'rgba(0,0,0,.1)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.06, fy); g.lineTo(W / 2 + k * W * 0.22, H); g.stroke(); } oval(g, W * 0.7, fy + (H - fy) * 0.6, W * 0.07, (H - fy) * 0.05, 'rgba(160,200,230,.35)');
      g.fillStyle = '#c8c8c0'; g.fillRect(Math.round(W * 0.02), Math.round(fy - fy * 0.35), Math.round(W * 0.14), Math.round(fy * 0.35 + (H - fy) * 0.1)); g.fillStyle = '#6a5a4a'; g.fillRect(Math.round(W * 0.06), Math.round(fy - fy * 0.25), Math.round(W * 0.05), Math.round(fy * 0.25)); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(Math.round(W * 0.02), Math.round(fy - fy * 0.35), Math.round(W * 0.14), 2); },
    near(g, W, H, fy) { g.fillStyle = '#5a6a72'; g.fillRect(Math.round(W * 0.96), Math.round(H * 0.3), 3, H); g.fillRect(Math.round(W * 0.9), Math.round(H * 0.3), Math.round(W * 0.1), 3); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 3; k++) { const x = ((t * (8 + k * 3) + k * 90) % (W + 40)) - 20, y = fy * (0.2 + k * 0.08); g.strokeStyle = 'rgba(40,50,70,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 2, y - 2 - Math.sin(t * 6 + k) * 1.5, x, y); g.quadraticCurveTo(x + 2, y - 2 - Math.sin(t * 6 + k) * 1.5, x + 4, y); g.stroke(); } const p = (t * 0.07) % 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(p * W), Math.round(fy * 0.12), Math.round(W * 0.02), 1); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(Math.round(p * W - W * 0.15), Math.round(fy * 0.12), Math.round(W * 0.15), 1); },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.2, y: fy * 0.1, r: W * 1.8, h: '#ffffff', a: 0.03, s: 0.4}],
  },
  epark: { // 桜の公園：満開の桜と、散る花びら
    sun: [0.7, 0.15], key: [0.7, 0.2, '#fff4f0'], cast: 0.45, dof: 2, ndof: 2, bloom: 0.34, thr: 225, grain: 0.05, rim2: [0.75, 0.15, '#fff0f4', 0.6], ao: 0.5, petals: ['rgba(255,200,215,.9)', 40], bokeh: ['#ffd8e4', 7], godray: [0.72, 0.12, '#fff4f0', 0, 1.2, 2.4],
    grade: {mul: ['#fff6f8', '#f6f6fa'], add: 'rgba(255,190,210,.025)'},
    far(g, W, H, fy) { const R = seeded(1161); sky5(g, W, fy, ['#8ab8e8', '#c8dcf0', '#f4e8f0']); for (let k = 0; k < 4; k++) cloud4(g, W * (0.1 + k * 0.25), fy * (0.15 + R() * 0.15), W * 0.12, 'rgba(255,255,255,.7)');
      ridge6(g, W, fy * 0.8, fy * 0.2, '#9ab0c8', R, 9); for (let k = 0; k < 14; k++) sakura11(g, W * (k / 13), fy * 0.88, fy * (0.25 + R() * 0.1), R, '#6a5a5a', 'rgba(250,210,225,.95)', 'rgba(255,240,245,.9)');
      g.fillStyle = '#7aa85a'; g.fillRect(0, Math.round(fy * 0.86), W, Math.round(fy * 0.14)); for (let k = 0; k < 4; k++) sakura11(g, W * (0.08 + k * 0.28 + R() * 0.05), fy * 0.97, fy * (0.55 + R() * 0.2), R, '#5a4040', '#f8c8d8', '#fff0f4');
      g.fillStyle = '#8a5a3a'; g.fillRect(Math.round(W * 0.6), Math.round(fy * 0.88), Math.round(W * 0.1), 2); for (const d of [0.005, 0.09]) g.fillRect(Math.round(W * (0.6 + d)), Math.round(fy * 0.88), 2, Math.round(fy * 0.06)); },
    mid(g, W, H, fy) { const R = seeded(1162); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#c8a888', '#a88a6a', '#7a6248']); g.fillRect(0, fy - 2, W, H - fy + 2); g.fillStyle = '#7aa85a'; g.fillRect(0, fy - 2, W, Math.round((H - fy) * 0.08)); shape(g, [[W * 0.4, fy], [W * 0.6, fy], [W * 0.8, H], [W * 0.2, H]], 'rgba(220,200,170,.35)');
      for (let k = 0; k < 120; k++) { const x = R() * W, y = fy + (H - fy) * R(); g.save(); g.translate(x, y); g.rotate(R() * 3); oval(g, 0, 0, W * 0.004, W * 0.0025, 'rgba(255,205,220,.85)'); g.restore(); }
      g.fillStyle = '#3a6ac8'; g.fillRect(Math.round(W * 0.06), Math.round(fy + (H - fy) * 0.5), Math.round(W * 0.16), Math.round((H - fy) * 0.18)); g.fillStyle = 'rgba(255,255,255,.3)'; for (let k = 0; k < 4; k++) g.fillRect(Math.round(W * (0.06 + k * 0.04)), Math.round(fy + (H - fy) * 0.5), 1, Math.round((H - fy) * 0.18)); },
    near(g, W, H, fy) { const R = seeded(1163); for (let k = 0; k < 18; k++) oval(g, W * (0.88 + R() * 0.14), H * (0.0 + R() * 0.25), W * 0.03, W * 0.022, R() < 0.5 ? 'rgba(248,190,210,.9)' : 'rgba(255,225,235,.9)'); g.strokeStyle = '#4a3434'; g.lineWidth = 3; g.beginPath(); g.moveTo(W, H * 0.3); g.quadraticCurveTo(W * 0.94, H * 0.12, W * 0.86, H * 0.05); g.stroke(); },
    dy(g, W, H, fy, t) { },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.7, y: fy * 0.15, r: W * 1.6, h: '#fff0f4', a: 0.04, s: 0.4}],
  },
  efest: { // 夏祭りの夜：屋台、ちょうちん、花火
    sun: [0.5, 0.1], key: [0.5, 0.4, '#ffc080'], cast: 0.35, dof: 2, ndof: 2, bloom: 0.45, thr: 200, grain: 0.07, rim2: [0.5, 0.15, '#ff9ab0', 0.7], ao: 0.5, bokeh: ['#ffb070', 9],
    grade: {mul: ['#fff0f0', '#f0eaff'], add: 'rgba(255,140,120,.03)'},
    far(g, W, H, fy) { const R = seeded(1171); sky5(g, W, fy, ['#0a0a24', '#1a1a3a', '#3a2a4a']); stars8(g, W, fy, 60, 1172, 0, fy * 0.5);
      ridge6(g, W, fy * 0.75, fy * 0.12, '#141428', R, 9); g.fillStyle = '#4a1a1a'; g.fillRect(Math.round(W * 0.47), Math.round(fy * 0.52), Math.round(W * 0.06), Math.round(fy * 0.25)); g.fillStyle = '#c83a2a'; g.fillRect(Math.round(W * 0.44), Math.round(fy * 0.52), Math.round(W * 0.12), Math.round(fy * 0.03)); g.fillRect(Math.round(W * 0.455), Math.round(fy * 0.58), Math.round(W * 0.09), 2); for (const d of [0.46, 0.53]) g.fillRect(Math.round(W * d), Math.round(fy * 0.52), Math.max(2, Math.round(W * 0.01)), Math.round(fy * 0.3));
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const u = k / 3, sc = 1 - u * 0.6, w = W * 0.13 * sc, xx = s < 0 ? W * (0.02 + u * 0.12) + k * w * 0.9 * 0 : W * (0.98 - u * 0.12) - w, top = fy * (0.62 + u * 0.08), h = fy - top; g.fillStyle = '#2a1a14'; g.fillRect(Math.round(xx), Math.round(top), Math.round(w), Math.round(h)); shape(g, [[xx - w * 0.05, top], [xx + w * 1.05, top], [xx + w * 0.95, top - h * 0.25], [xx + w * 0.05, top - h * 0.25]], ['#e83a2a', '#e8a03a', '#3a8ae8', '#e83a8a'][k]); g.fillStyle = 'rgba(255,220,160,.85)'; g.fillRect(Math.round(xx + w * 0.08), Math.round(top + h * 0.2), Math.round(w * 0.84), Math.round(h * 0.35)); glow(g, xx + w / 2, top + h * 0.4, w, 'rgba(255,180,90,.25)'); }
      for (let k = 0; k < 2; k++) { g.strokeStyle = 'rgba(10,8,10,.8)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = W * i / 20, y = fy * (0.36 + k * 0.1) + Math.sin(i / 20 * Math.PI) * fy * 0.05; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); for (let i = 1; i < 14; i++) lantern10(g, W * i / 14, fy * (0.36 + k * 0.1) + Math.sin(i / 14 * Math.PI) * fy * 0.05 + W * 0.01, W * 0.008, ['#e83a2a', '#ffffff', '#f2a03a'][(i + k) % 3], 0, i + k * 20); }
      for (let k = 0; k < 24; k++) { const x = W * (0.2 + R() * 0.6), h = fy * (0.06 + R() * 0.04); oval(g, x, fy - h, h * 0.18, h * 0.2, 'rgba(20,12,16,.95)'); g.fillStyle = 'rgba(20,12,16,.95)'; g.fillRect(Math.round(x - h * 0.2), Math.round(fy - h * 0.8), Math.round(h * 0.4), Math.round(h * 0.8)); } },
    mid(g, W, H, fy) { const R = seeded(1173); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#4a3a34', '#3a2c26', '#1a1410']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 200; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,190,120,.15)' : 'rgba(0,0,0,.25)'; g.fillRect(Math.round(R() * W), Math.round(fy + R() * (H - fy)), 1, 1); } oval(g, W * 0.5, fy + (H - fy) * 0.3, W * 0.35, (H - fy) * 0.15, 'rgba(255,170,100,.08)'); },
    near(g, W, H, fy) { lantern10(g, W * 0.03, H * 0.15, W * 0.024, '#e83a2a', 0, 55); lantern10(g, W * 0.97, H * 0.1, W * 0.022, '#ffffff', 0, 56); },
    dy(g, W, H, fy, t) { const cols = ['#ff6a8a', '#ffd25a', '#6af0ff', '#b08aff', '#8aff8a']; for (let k = 0; k < 4; k++) { const per = 3.2 + k * 0.7, p = ((t + k * 1.3) % per) / per, R = seeded(1174 + Math.floor((t + k * 1.3) / per) * 7 + k), x = W * (0.15 + R() * 0.7), y = fy * (0.12 + R() * 0.2), c = cols[(R() * 5) | 0]; if (p < 0.22) { const q = p / 0.22; g.fillStyle = 'rgba(255,230,180,.8)'; g.fillRect(Math.round(x), Math.round(fy * 0.7 - (fy * 0.7 - y) * q), 1, 2); } else firework11(g, x, y, W * (0.08 + R() * 0.05), (p - 0.22) / 0.78, c, 28); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.15, y: fy * 0.75, r: W * 0.8, h: '#ffb070', a: 0.05, s: 0.3}, {x: W * 0.85, y: fy * 0.75, r: W * 0.8, h: '#ffb070', a: 0.05, s: 0.3}, {x: W * 0.5, y: fy * 0.4, r: W * 1.2, h: '#ff9ab0', a: 0.03, s: 0.25}],
  },
  erain: { // 雨上がりの交差点：水たまりのうつりこみと、虹
    sun: [0.8, 0.2], key: [0.8, 0.25, '#e8f0ff'], cast: 0.35, dof: 2, ndof: 2, bloom: 0.36, thr: 215, grain: 0.06, wet: 0.6, rim2: [0.8, 0.2, '#e8f0ff', 0.6], ao: 0.45, rain: [0.12, 30], godray: [0.82, 0.18, '#f0f4ff', 0, 1.6, 3.0],
    grade: {mul: ['#f0f4fa', '#eef0f6'], add: 'rgba(140,170,220,.02)'},
    far(g, W, H, fy) { const R = seeded(1181); sky5(g, W, fy, ['#5a6a8a', '#8a9ab8', '#c8d0e0', '#f0e8e0']); glow(g, W * 0.82, fy * 0.2, W * 0.25, 'rgba(255,250,230,.35)'); for (let k = 0; k < 6; k++) cloud4(g, W * (0.05 + k * 0.17), fy * (0.08 + R() * 0.15), W * 0.12, 'rgba(90,100,130,.55)');
      const cols = ['rgba(255,80,80,.18)', 'rgba(255,170,60,.18)', 'rgba(255,240,80,.18)', 'rgba(80,220,100,.18)', 'rgba(80,160,255,.18)', 'rgba(150,90,255,.16)']; cols.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = Math.max(1, W * 0.004); g.beginPath(); g.arc(W * 0.3, fy * 1.0, W * (0.32 - i * 0.006), Math.PI * 1.05, Math.PI * 1.75); g.stroke(); });
      for (let k = 0; k < 22; k++) { const x = R() * W, w = W * (0.04 + R() * 0.06), h = fy * (0.25 + R() * 0.5); bld5(g, x, fy * 0.92, w, h, ['#6a7080', '#7a7a88', '#5a6070'][k % 3], ['rgba(255,240,200,.75)', 'rgba(200,230,255,.6)'], 0.35, R, 'rgba(255,255,255,.12)'); }
      g.fillStyle = '#3a3e48'; g.fillRect(0, Math.round(fy * 0.92), W, Math.round(fy * 0.08)); pole11(g, W * 0.78, fy * 0.92, fy * 0.5, '#2a2a30', W); g.fillStyle = '#2a2a30'; g.fillRect(Math.round(W * 0.74), Math.round(fy * 0.48), Math.round(W * 0.08), Math.round(fy * 0.05)); for (let k = 0; k < 3; k++) { oval(g, W * (0.75 + k * 0.025), fy * 0.505, W * 0.008, W * 0.008, ['#3a1a1a', '#3a3a1a', '#3aff7a'][k]); } glow(g, W * 0.8, fy * 0.505, W * 0.03, 'rgba(90,255,140,.35)'); },
    mid(g, W, H, fy) { const R = seeded(1182); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#3a3e48', '#2e323c', '#1e2028']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 8; k++) { const x0 = W * (0.1 + k * 0.1), u = 0.15; g.fillStyle = 'rgba(240,240,240,.6)'; shape(g, [[x0, fy + (H - fy) * 0.35], [x0 + W * 0.06, fy + (H - fy) * 0.35], [x0 + W * 0.075, fy + (H - fy) * (0.35 + u)], [x0 + W * 0.005, fy + (H - fy) * (0.35 + u)]], 'rgba(230,230,235,.55)'); }
      for (let k = 0; k < 6; k++) { const x = R() * W, y = fy + (H - fy) * (0.1 + R() * 0.85), rx = W * (0.04 + R() * 0.06); oval(g, x, y, rx, rx * 0.18, 'rgba(160,190,230,.25)'); oval(g, x - rx * 0.3, y - rx * 0.03, rx * 0.4, rx * 0.04, 'rgba(255,255,255,.25)'); } },
    near(g, W, H, fy) { g.fillStyle = '#2a2e38'; g.fillRect(Math.round(W * 0.95), 0, Math.round(W * 0.05), H); g.fillStyle = 'rgba(200,220,255,.3)'; g.fillRect(Math.round(W * 0.95), 0, 1, H); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 4; k++) { const R = seeded(1183 + k), x = R() * W, y = fy + (H - fy) * (0.2 + R() * 0.7), p = (t * 0.7 + R()) % 1; g.strokeStyle = `rgba(200,220,255,${((1 - p) * 0.5).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 1 + p * W * 0.02, (1 + p * W * 0.02) * 0.25, 0, 0, Math.PI * 2); g.stroke(); } for (let i = 0; i < 2; i++) { const R = seeded(1188 + i), x = ((t * W * 0.12 * (i ? 1 : -1)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, y = fy * 0.95; g.fillStyle = ['#c83a3a', '#e8e8f0'][i]; g.fillRect(Math.round(x), Math.round(y - fy * 0.06), Math.round(W * 0.12), Math.round(fy * 0.05)); g.fillStyle = 'rgba(160,200,240,.7)'; g.fillRect(Math.round(x + W * 0.03), Math.round(y - fy * 0.09), Math.round(W * 0.06), Math.round(fy * 0.03)); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.82, y: fy * 0.2, r: W * 1.6, h: '#f0f4ff', a: 0.04, s: 0.4}, {x: W * 0.8, y: fy * 0.5, r: W * 0.3, h: '#5aff8a', a: 0.04, s: 0.15}],
  },
  esaka: { // 家の前の坂道：夕日と長い影
    sun: [0.15, 0.42], key: [0.15, 0.45, '#ffb070'], cast: 0.6, dof: 2, ndof: 2, flare: [0.15, 0.42, '#ffc080'], streak: [[0.15, 0.42, '#ffa060', 0.6]], bloom: 0.4, thr: 210, grain: 0.06, rim2: [0.12, 0.42, '#ffb070', 0.9], ao: 0.5, godray: [0.15, 0.42, '#ffc890', 0, -0.5, 0.6],
    grade: {mul: ['#fff0e0', '#fbe8e8'], add: 'rgba(255,130,70,.03)'},
    far(g, W, H, fy) { const R = seeded(1191); sky5(g, W, fy, ['#4a4a8a', '#a85a7a', '#f08a5a', '#ffc070']); glow(g, W * 0.15, fy * 0.42, W * 0.3, 'rgba(255,200,130,.5)'); oval(g, W * 0.15, fy * 0.42, W * 0.045, W * 0.045, '#fff0c0'); for (let k = 0; k < 6; k++) { const y = fy * (0.12 + R() * 0.25), x = R() * W, w = W * (0.12 + R() * 0.2); g.fillStyle = 'rgba(255,170,140,.45)'; g.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w), 3); }
      ridge6(g, W, fy * 0.7, fy * 0.12, '#7a5a7a', R, 9);
      const sl = x => fy * (0.98 - x / W * 0.32); for (let k = 0; k < 9; k++) { const x = W * (0.02 + k * 0.11), b = sl(x) - fy * 0.02; house11(g, x, b, W * 0.08, fy * (0.13 + R() * 0.05), ['#d8c0a8', '#c8b098', '#e0d0b8'][k % 3], ['#5a3a3a', '#3a4a6a', '#6a4a2a'][k % 3], 'rgba(255,220,150,.95)', R); }
      for (let k = 0; k < 4; k++) pole11(g, W * (0.2 + k * 0.26), sl(W * (0.2 + k * 0.26)), fy * 0.5, '#2a1a20', W); wires11(g, W, [[0, fy * 0.5], [W * 0.2, sl(W * 0.2) - fy * 0.46], [W * 0.46, sl(W * 0.46) - fy * 0.46], [W * 0.72, sl(W * 0.72) - fy * 0.46], [W * 0.98, sl(W * 0.98) - fy * 0.46]], 'rgba(40,20,30,.75)');
      g.fillStyle = lg(g, 0, sl(W), 0, fy, ['#6a5a5a', '#5a4a4a']); g.beginPath(); g.moveTo(0, sl(0)); g.lineTo(W, sl(W)); g.lineTo(W, fy); g.lineTo(0, fy); g.closePath(); g.fill(); },
    mid(g, W, H, fy) { const R = seeded(1192); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#8a6a5a', '#6a504a', '#3a2a2a']); g.fillRect(0, fy - 2, W, H - fy + 2); g.fillStyle = lg(g, 0, 0, W, 0, ['rgba(255,190,120,.25)', 'rgba(255,190,120,0)']); g.fillRect(0, fy, W, H - fy); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(240,240,230,.5)'; g.fillRect(Math.round(W * (0.1 + k * 0.15)), Math.round(fy + (H - fy) * 0.4), Math.round(W * 0.07), 2); }
      g.fillStyle = 'rgba(30,15,20,.35)'; for (let k = 0; k < 3; k++) shape(g, [[W * (0.2 + k * 0.26), fy], [W * (0.2 + k * 0.26) + 2, fy], [W, fy + (H - fy) * (0.2 + k * 0.1)], [W, fy + (H - fy) * (0.2 + k * 0.1) + 2]], 'rgba(30,15,20,.3)'); },
    near(g, W, H, fy) { g.fillStyle = '#4a3a3a'; g.fillRect(Math.round(W * 0.93), Math.round(H * 0.55), Math.round(W * 0.07), Math.round(H * 0.45)); g.fillStyle = '#c83a3a'; g.fillRect(Math.round(W * 0.945), Math.round(H * 0.6), Math.round(W * 0.04), Math.round(H * 0.06)); g.fillStyle = 'rgba(255,190,130,.35)'; g.fillRect(Math.round(W * 0.93), Math.round(H * 0.55), 1, Math.round(H * 0.45)); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 4; k++) { const x = ((t * (4 + k) + k * 60) % (W + 40)) - 20, y = fy * (0.2 + k * 0.06); g.strokeStyle = 'rgba(40,20,30,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y); g.quadraticCurveTo(x - 1.5, y - 2 - Math.sin(t * 7 + k) * 1.2, x, y); g.quadraticCurveTo(x + 1.5, y - 2 - Math.sin(t * 7 + k) * 1.2, x + 3, y); g.stroke(); } },
    fx(g, W, H, fy, t) { },
    lights: (W, H, fy) => [{x: W * 0.15, y: fy * 0.42, r: W * 1.8, h: '#ffb070', a: 0.06, s: 0.45}],
  },
  ehome: { // 家の台所：あたたかい明かり、夕ごはん、窓の外は夜
    sun: [0.5, 0.05], key: [0.5, 0.1, '#ffe0b0'], cast: 0.45, dof: 1, ndof: 2, bloom: 0.38, thr: 215, grain: 0.05, rim2: [0.12, 0.3, '#9ab8ff', 0.5], ao: 0.6, bokeh: ['#ffd8a0', 4],
    grade: {mul: ['#fff6ea', '#fff0e4'], add: 'rgba(255,180,110,.03)'},
    far(g, W, H, fy) { const R = seeded(1201); g.fillStyle = lg(g, 0, 0, 0, fy, ['#e8d8c0', '#d8c4a8', '#c8b090']); g.fillRect(0, 0, W, fy); for (let x = 0; x < W; x += Math.max(6, Math.round(W * 0.03))) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x, 0, 1, fy); }
      const wx = W * 0.06, wy = fy * 0.15, ww = W * 0.22, wh = fy * 0.4; g.fillStyle = lg(g, 0, wy, 0, wy + wh, ['#0a1430', '#1a2a50']); g.fillRect(Math.round(wx), Math.round(wy), Math.round(ww), Math.round(wh)); g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); stars8(g, W, H, 60, 1202, wy, wy + wh * 0.5); oval(g, wx + ww * 0.7, wy + wh * 0.25, W * 0.015, W * 0.015, '#fff8d8'); for (let k = 0; k < 6; k++) house11(g, wx + ww * (k / 6), wy + wh, ww * 0.12, wh * 0.2, '#1a1a2a', '#141424', 'rgba(255,210,140,.9)', R); g.restore(); g.fillStyle = '#8a6a4a'; g.fillRect(Math.round(wx - 3), Math.round(wy - 3), Math.round(ww + 6), 3); g.fillRect(Math.round(wx - 3), Math.round(wy + wh), Math.round(ww + 6), 4); g.fillRect(Math.round(wx + ww / 2 - 1), Math.round(wy), 3, Math.round(wh));
      g.fillStyle = '#e8e0d0'; g.fillRect(Math.round(W * 0.4), Math.round(fy * 0.25), Math.round(W * 0.5), Math.round(fy * 0.2)); for (let k = 0; k < 4; k++) { g.fillStyle = '#c8b8a0'; g.fillRect(Math.round(W * (0.41 + k * 0.125)), Math.round(fy * 0.26), Math.round(W * 0.115), Math.round(fy * 0.18)); g.fillStyle = '#8a7a6a'; g.fillRect(Math.round(W * (0.46 + k * 0.125)), Math.round(fy * 0.34), 2, 3); }
      g.fillStyle = '#d8d0c4'; g.fillRect(Math.round(W * 0.4), Math.round(fy * 0.62), Math.round(W * 0.5), Math.round(fy * 0.38)); g.fillStyle = '#b8b0a4'; g.fillRect(Math.round(W * 0.4), Math.round(fy * 0.62), Math.round(W * 0.5), 3); g.fillStyle = '#3a3a3a'; g.fillRect(Math.round(W * 0.7), Math.round(fy * 0.58), Math.round(W * 0.12), Math.round(fy * 0.04)); oval(g, W * 0.74, fy * 0.56, W * 0.03, fy * 0.03, '#5a5a62'); for (let k = 0; k < 3; k++) oval(g, W * (0.52 + k * 0.04), fy * 0.6, W * 0.014, fy * 0.02, ['#f2f0e8', '#e8d8b8', '#c8e0f0'][k]);
      g.fillStyle = '#c8a878'; g.fillRect(Math.round(W * 0.48), 0, 2, Math.round(fy * 0.08)); shape(g, [[W * 0.45, fy * 0.08], [W * 0.53, fy * 0.08], [W * 0.51, fy * 0.03], [W * 0.47, fy * 0.03]], '#f4e0c0'); glow(g, W * 0.49, fy * 0.1, W * 0.3, 'rgba(255,220,160,.4)');
      g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(W * 0.03), Math.round(fy * 0.62), Math.round(W * 0.06), Math.round(fy * 0.08)); g.fillStyle = '#5a4a3a'; g.fillRect(Math.round(W * 0.035), Math.round(fy * 0.63), Math.round(W * 0.05), Math.round(fy * 0.06)); g.fillStyle = 'rgba(255,240,220,.5)'; g.fillRect(Math.round(W * 0.04), Math.round(fy * 0.64), Math.round(W * 0.012), Math.round(fy * 0.02)); },
    mid(g, W, H, fy) { const R = seeded(1202); g.fillStyle = lg(g, 0, fy - 2, 0, H, ['#b08a60', '#8a6a48', '#5a4430']); g.fillRect(0, fy - 2, W, H - fy + 2); for (let k = 0; k < 9; k++) { const u = k / 8, y = fy + (H - fy) * u ** 1.4; g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, Math.round(y), W, 1); } for (let k = -8; k <= 8; k++) { g.strokeStyle = 'rgba(60,40,20,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + k * W * 0.05, fy); g.lineTo(W / 2 + k * W * 0.18, H); g.stroke(); } oval(g, W * 0.5, fy + (H - fy) * 0.3, W * 0.4, (H - fy) * 0.2, 'rgba(255,220,160,.12)');
      const tx = W * 0.32, ty = fy + (H - fy) * 0.12; g.fillStyle = '#7a5434'; g.fillRect(Math.round(tx), Math.round(ty), Math.round(W * 0.2), Math.round((H - fy) * 0.08)); g.fillStyle = '#9a7454'; g.fillRect(Math.round(tx), Math.round(ty), Math.round(W * 0.2), 2); for (let k = 0; k < 4; k++) { oval(g, tx + W * (0.025 + k * 0.05), ty, W * 0.014, W * 0.006, '#f4f0e8'); oval(g, tx + W * (0.025 + k * 0.05), ty - 1, W * 0.01, W * 0.004, ['#f2c440', '#c83a2a', '#5aa83a', '#f4f0e8'][k]); } },
    near(g, W, H, fy) { g.fillStyle = '#6a4a30'; g.fillRect(Math.round(W * 0.94), Math.round(H * 0.7), Math.round(W * 0.06), Math.round(H * 0.3)); g.fillStyle = 'rgba(255,220,170,.3)'; g.fillRect(Math.round(W * 0.94), Math.round(H * 0.7), Math.round(W * 0.06), 1); },
    dy(g, W, H, fy, t) { for (let k = 0; k < 4; k++) { const p = (t * 0.25 + k * 0.25) % 1, x = W * 0.74 + Math.sin(p * 6 + k) * W * 0.01, y = fy * (0.54 - p * 0.3); oval(g, x, y, W * (0.008 + p * 0.02), W * (0.006 + p * 0.014), `rgba(255,255,255,${((1 - p) * 0.25).toFixed(3)})`); } const tx = W * 0.32, ty = fy + (H - fy) * 0.12; for (let k = 0; k < 3; k++) { const p = (t * 0.3 + k * 0.33) % 1; oval(g, tx + W * (0.05 + k * 0.05) + Math.sin(p * 5) * 2, ty - p * fy * 0.15, W * 0.006 + p * W * 0.01, W * 0.004 + p * W * 0.006, `rgba(255,255,255,${((1 - p) * 0.22).toFixed(3)})`); } },
    fx(g, W, H, fy, t) { glow(g, W * 0.49, fy * 0.2, W * 0.4, `rgba(255,210,150,${(0.06 + Math.sin(t * 0.7) * 0.01).toFixed(3)})`); },
    lights: (W, H, fy) => [{x: W * 0.49, y: fy * 0.1, r: W * 1.6, h: '#ffe0b0', a: 0.06, s: 0.45}, {x: W * 0.17, y: fy * 0.35, r: W * 0.4, h: '#9ab8ff', a: 0.03, s: 0.15}],
  },
};
Object.assign(BG3, BG11);

// 第12章：ふるさと（地球に帰る。じゃんけんを始祖に教えた子は、じいちゃんだった）
const CH12 = [
  {foe: 'pilot11', name: '帰りの船のパイロット', bg: 'ereentry', hp: 3450, atk: 89, ai: {streak: 0.8},
    before: [['パイロット', 'もうすぐ、大気に入るよ。窓の外、見てごらん'], ['勇者', '青い……。ぼくの星だ'], ['パイロット', '始祖さまから、たのまれてね。きみを、ちゃんと家まで送れって'], ['パイロット', 'でも、ただ乗りは、なしだ。ゆれる前に、一勝負しよう']],
    mid: ['パイロット', 'わわっ、船体が熱い！　手もとがくるう！'],
    after: [['パイロット', 'まいった。きみ、ほんとに強いな'], ['パイロット', 'ねえ、地球の子。むかし、始祖さまに会った子も、こんなふうに、楽しそうに勝ったんだって'], ['勇者', 'その子のこと、知ってるの？'], ['パイロット', 'ううん。ただ、始祖さまが言ってた。「あの子は、チョキがいちばん好きだった」って'], ['パイロット', 'しっかりつかまって！　海の近くに、おりるよ！']], lose: ['パイロット', 'もう一周、回ってこようか']},
  {foe: 'kani11', name: '夕焼けの浜の大ガニ', bg: 'ebeach', hp: 3490, atk: 89, ai: {w: [2, 6, 2], late: {rare: 0.85}}, item: ['gyunyu', 2],
    before: [['大ガニ', 'おや、空から、なにか落ちてきたと思ったら'], ['勇者', 'ここ、どこの浜？'], ['大ガニ', 'おまえさんの町の、となりの浜さ。おれは、ハサミがじまんでね'], ['大ガニ', 'チョキなら、だれにも負けん。……と言いたいところだが、さあ、どうかな']],
    mid: ['大ガニ', 'ハサミばかり見るなよ。見ちゃ、だめだぞ'],
    after: [['大ガニ', 'ふう。夕日が、しずむ前に、負けちまった'], ['大ガニ', 'むかし、ここで、毎日じゃんけんしてた男の子がいたよ。いつもチョキで、いつも笑ってた'], ['勇者', 'それ、いつのこと？'], ['大ガニ', 'ずっと、ずっと、むかしさ。牛乳、持っていけ。駅から、町に帰れる']], lose: ['大ガニ', 'ちょきん、とな']},
  {foe: 'ekiin11', name: 'ふるさとの駅員', bg: 'estation', hp: 3530, atk: 90, ai: {seq: ['scissors', 'rock', 'rock', 'paper', 'scissors', 'paper', 'rock', 'scissors', 'paper']},
    before: [['駅員', 'まもなく、列車がまいります。……おや、きっぷは？'], ['勇者', 'ごめんなさい、宇宙から帰ってきたばかりで'], ['駅員', 'ははは。宇宙から帰った人は、じゃんけんで乗るのが、この駅の決まりでしてね'], ['駅員', 'わたしは、毎日、時刻表どおり。手も、時刻表どおりに出します']],
    mid: ['駅員', 'つぎの手は、定刻どおり……'],
    after: [['駅員', 'お見事。どうぞ、お乗りください'], ['駅員', 'この駅は、むかし、町を出ていく人で、いっぱいでした。いまは、帰ってくる人のほうが、少し多いんです'], ['勇者', 'ぼくも、帰ってきたよ'], ['駅員', 'おかえりなさい。終点は、商店街の前です']], lose: ['駅員', 'つぎの列車をお待ちください']},
  {foe: 'sakanaya11', name: '商店街の魚屋', bg: 'eshoten', hp: 3570, atk: 90, ai: {guess: 0.85}, item: ['onigiri', 2],
    before: [['魚屋', 'いらっしゃい！　……あれ、ぼうず、どこかで見た顔だな'], ['勇者', '商店街、にぎやかになったね！'], ['魚屋', 'そうなんだよ！　モールのオーナーが、商店街に、店を出してくれてな。いまじゃ、毎日、お祭りさ'], ['魚屋', 'お客の顔を見りゃ、ほしい魚がわかる。手だって、わかるぞ']],
    mid: ['魚屋', 'へい、まいど！　……あれ、読みがはずれた'],
    after: [['魚屋', 'まいった、まいった！　ぼうずの顔は、読めねえや'], ['魚屋', 'そういや、学校の先生が、ぼうずをさがしてたぞ。屋上にいるってさ'], ['魚屋', 'おにぎり、持ってきな。うちのかみさんのだ']], lose: ['魚屋', 'まいど、ありぃ！']},
  {foe: 'sensei11', name: '担任の先生', bg: 'eroof', hp: 3610, atk: 91, ai: {copy2: 0.85, late: {mirror2: 0.88}},
    before: [['先生', 'やっと、帰ってきたわね。宿題、ずいぶん、たまってるわよ'], ['勇者', 'えっ、宿題……'], ['先生', 'ふふ。うそよ。……あなたが、いないあいだ、校長先生が、毎日、校門で待ってたの'], ['先生', 'さあ、帰ってきたなら、テストよ。わたしは、あなたの手を、よく見てきたんだから']],
    mid: ['先生', 'あら。前より、ずっと考えて出すようになったわね'],
    after: [['先生', '……合格。満点よ'], ['先生', 'ねえ。あなたのおじいさんも、この学校の生徒だったの、知ってた？'], ['勇者', 'じいちゃんが？'], ['先生', '卒業アルバムに、チョキで写ってる男の子がいるの。ピースじゃなくて、チョキだって、本人が書いてるのよ'], ['先生', '公園に、桜がさいてるわ。帰り道に、見ていきなさい']], lose: ['先生', 'もう一回、復習ね']},
  {foe: 'inu11', name: '公園の柴犬', bg: 'epark', hp: 3650, atk: 91, ai: {echo: 0.85, late: {tilt: 0.88}}, item: ['makura', 1],
    before: [['柴犬', 'ワン！'], ['勇者', 'あっ、おまえ……となりの家の、シバ？'], ['柴犬', 'ワンワン！　ワン！'], ['勇者', '……じゃんけん、したいの？']],
    mid: ['柴犬', 'クゥーン……'],
    after: [['柴犬', 'ワン！　ワン！'], ['勇者', 'ははっ、くすぐったい！'], ['勇者', 'おまえ、ずっと、待っててくれたんだね'], ['柴犬', 'ワン！'], ['勇者', '……え、まくら？　どこから持ってきたの？']], lose: ['柴犬', 'ワフッ']},
  {foe: 'kitsune11', name: 'きつね面の子', bg: 'efest', hp: 3690, atk: 92, ai: {pick: [{mirror2: 0.85}, {rare: 0.85}]},
    before: [['きつね面の子', 'おまつり、きたの？　いっしょに、あそぼ'], ['勇者', '夏祭り……もう、そんな季節なんだ'], ['きつね面の子', 'わたしね、いつも、ちがう手を考えるの。だれにも、読まれないように'], ['きつね面の子', '花火が、あがったら、はじめよう']],
    mid: ['きつね面の子', 'えへへ。どっちの、わたしかな？'],
    after: [['きつね面の子', 'まけちゃった。……でも、たのしかった'], ['きつね面の子', 'むかし、ここで、チョキばっかり出す男の子と、あそんだの。おなじくらい、たのしかった'], ['勇者', 'それって……'], ['きつね面の子', 'ほら、雨がふってきた。早く、お家に帰りなよ'], ['勇者', 'あれ……？　いなくなっちゃった']], lose: ['きつね面の子', 'こん、こん']},
  {foe: 'chichi11', name: '父', bg: 'erain', hp: 3730, atk: 92, ai: {stay: 0.9, late: {streak: 0.88}}, item: ['onigiri', 3],
    before: [['父', '……おまえ！'], ['勇者', '父さん！'], ['父', 'どこに、行ってたんだ。母さんが、どれだけ……'], ['父', '……いや。まずは、じゃんけんだ。父さんは、むかしから、こうやって、おまえと話してきたからな']],
    mid: ['父', 'おまえ、いつのまに、こんなに……'],
    after: [['父', '……強くなったな'], ['父', '父さんな、子どものころ、じいちゃんに、一回も勝てなかったんだ。じいちゃんは、いつもチョキで、父さんは、いつもグーなのに'], ['勇者', 'えっ、グーならチョキに勝てるのに'], ['父', 'わざと、負けてくれてたんだよ。……おまえには、ないしょだぞ'], ['父', 'ほら、虹だ。母さんが待ってる。坂の上まで、きょうそうだ']], lose: ['父', 'まだまだ、父さんの勝ちだな']},
  {foe: 'otouto11', name: '弟', bg: 'esaka', hp: 3760, atk: 93, ai: {tilt: 0.88, late: {rare: 0.9}},
    before: [['弟', 'にいちゃん！　おそいよ！'], ['勇者', 'あれ……おまえ、背、のびた？'], ['弟', 'にいちゃんが、いないあいだに、じゃんけん、いっぱい練習したんだ'], ['弟', 'もう、にいちゃんには、負けないから！']],
    mid: ['弟', 'ずるい！　なんで、わかるの！'],
    after: [['弟', 'うう……やっぱり、にいちゃん、強いや'], ['勇者', 'おまえも、強くなったよ。ほんとに'], ['弟', '……にいちゃん。もう、どこにも、行かない？'], ['勇者', 'うん。ただいま'], ['弟', 'おかえり！　母さん、ずっと、にいちゃんの好きなごはん、作って待ってたんだよ！']], lose: ['弟', 'やったー！　にいちゃんに勝った！']},
  {foe: 'haha11', name: '母', bg: 'ehome', hp: 3800, atk: 94, boss: true, ai: {w: [1, 2, 6], late: {pick: [{tilt: 0.9}, {rare: 0.9}, {mirror2: 0.9}, {streak: 0.9}]}}, item: ['onigiri', 5],
    before: [['母', '……おかえり'], ['勇者', '母さん……ただいま'], ['母', '手、あらった？　ごはん、できてるわよ'], ['勇者', '……それだけ？　ぼく、宇宙まで行ってたんだよ'], ['母', '知ってるわ。……ずっと、知ってたのよ'], ['母', 'さあ、ごはんの前に、ひとつ。あなたが、いちばん強い相手に、勝てるかどうか'], ['母', '母さんは、家族みんなの手を、ぜんぶ、見てきたんだから']],
    mid: ['母', 'あら……。あの人と、おなじ顔で、じゃんけんするのね'],
    after: [['母', '……まいりました'], ['母', 'じいちゃんの話を、しておかなくちゃね'], ['母', 'じいちゃんは、子どものころ、一度だけ、いなくなったことがあるの。三日間。帰ってきたら、「星の王さまに、じゃんけんを教えてきた」って'], ['勇者', '星の王さま……始祖だ！'], ['母', 'だれも、信じなかった。でも、じいちゃんは、ずっと、チョキを出しつづけた。「ピースのチョキは、また会おうって、しるしなんじゃ」って'], ['勇者', 'じいちゃん……'], ['母', 'あなたが、いなくなった日、押し入れの写真が、チョキで笑ってたの。だから、きっと帰ってくるって、わかってた'], ['母', 'さあ。冷めないうちに、食べなさい'], ['勇者', 'うん。……いただきます'], ['母', 'おかえり']], lose: ['母', 'はい、ごはんは、勝ってからね']},
];

// 全12章（章の名前は、たどり着くまで見せない）
export const CHAPTERS = [
  {name: 'いえ', stages: CH1}, {name: '学校', stages: CH2}, {name: '街', stages: CH3, hi: true}, {name: '洞窟', stages: CH4, hi: 2}, {name: '海', stages: CH5, hi: 3}, {name: '日本制覇・東', stages: CH6, hi: 4},
  {name: '日本制覇・西', stages: CH7, hi: 5}, {name: '空', stages: CH8, hi: 6}, {name: '宇宙', stages: CH9, hi: 7}, {name: '宇宙人の星', stages: CH10, hi: 8}, {name: '地下帝国', stages: CH11, hi: 9}, {name: 'ふるさと', stages: CH12, hi: 10}];
export const STAGES_PER = 10, TOTAL_STAGES = CHAPTERS.length * STAGES_PER;
const ITEMS = {onigiri: {icon: '🍙', name: 'おにぎり'}, makura: {icon: '🛏️', name: 'まくら'}, gyunyu: {icon: '🥛', name: '牛乳'}};
export const reward = i => Math.floor(2e5 * 1.5 ** i);
export const QDEF = () => ({clear: 0, lv: 0, items: {}, seen: {}});

// ================= 本体 =================
export function questInit(api) {
  const foeImgC = {};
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
  function hide() { const was = open; open = false; st = null; if (was) api.ad?.closed?.(); $('questView').classList.remove('on'); $('questView').setAttribute('aria-hidden', 'true'); talkEnd(); }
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
    st = {c, i, n: c * STAGES_PER + i, S, hp: maxHp(), max: maxHp(), fhp: S.hp, fmax: S.hp, last: null, flast: null, last2: null, flast2: null, cnt: {rock: 0, scissors: 0, paper: 0}, seq: 0, midSaid: false, busy: true, guard: false,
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
    e.innerHTML = `${boss ? '<i class="warn">WARNING</i>' : ''}<div class="half h"><img alt="" src="${spriteURL(st && CHAPTERS[st.c].hi >= 10 ? 'hero11' : st && CHAPTERS[st.c].hi >= 9 ? 'hero10' : st && CHAPTERS[st.c].hi >= 8 ? 'hero9' : st && CHAPTERS[st.c].hi >= 7 ? 'hero8' : st && CHAPTERS[st.c].hi >= 6 ? 'hero7' : st && CHAPTERS[st.c].hi >= 5 ? 'hero6' : st && CHAPTERS[st.c].hi >= 4 ? 'hero5' : st && CHAPTERS[st.c].hi >= 3 ? 'hero4' : st && CHAPTERS[st.c].hi >= 2 ? 'hero3' : st && CHAPTERS[st.c].hi ? 'hero2' : 'hero', 8)}"></div><div class="half f"><img alt="" src="${spriteURL(S.foe, 8)}"></div><b>VS</b><span class="nm">${S.name}</span>`;
    e.hidden = false; void e.offsetWidth;
    api.sfx(boss ? 'lose' : 'call', true);
    at(boss ? 1.35 : 0.25, () => { api.sfx('pon', true); shake(true); flash('gold'); api.buzz('cP', 1); });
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
    const S = st.S; let ai = S.ai; if (ai.late && st.fhp <= st.fmax / 2) ai = ai.late; if (ai.pick) ai = ai.pick[Math.random() * ai.pick.length | 0];
    const rnd = () => HANDS[Math.random() * 3 | 0];
    if (ai.seq) return ai.seq[st.seq++ % ai.seq.length];
    if (ai.repeat) return st.flast && Math.random() < ai.repeat ? st.flast : rnd();
    if (ai.next) return st.flast && Math.random() < ai.next ? winner(st.flast) : rnd();
    if (ai.copy) return st.last && Math.random() < ai.copy ? st.last : rnd();
    if (ai.serve) return st.last && Math.random() < ai.serve ? HANDS.find(x => beats(st.last, x)) : rnd();
    if (ai.stay) { if (!st.flast || Math.random() >= ai.stay) return rnd(); return st.fres < 0 ? winner(st.flast) : st.flast; }
    if (ai.counter) return st.last && Math.random() < ai.counter ? winner(st.last) : rnd();
    if (ai.copy2) return st.last2 && Math.random() < ai.copy2 ? st.last2 : rnd();
    if (ai.echo) return st.flast2 && Math.random() < ai.echo ? st.flast2 : rnd();
    if (ai.prev) return st.flast && Math.random() < ai.prev ? HANDS.find(x => beats(st.flast, x)) : rnd();
    if (ai.guess) { if (!st.last || Math.random() >= ai.guess) return rnd(); const p = st.fres > 0 && st.flast ? winner(st.flast) : st.last; return winner(p); }
    if (ai.avoid) { if (!st.flast || Math.random() >= ai.avoid) return rnd(); const o = HANDS.filter(x => x !== st.flast); return o[Math.random() * 2 | 0]; }
    if (ai.tilt) { if (!st.flast || Math.random() >= ai.tilt) return rnd(); if (st.fres < 0) return st.last; if (st.fres > 0) return st.flast; return rnd(); }
    if (ai.rare) { const c = st.cnt, m = HANDS.reduce((a, b) => (c[b] < c[a] ? b : a)); return c.rock + c.scissors + c.paper > 2 && Math.random() < ai.rare ? winner(m) : rnd(); }
    if (ai.mirror2) return st.last2 && Math.random() < ai.mirror2 ? winner(st.last2) : rnd();
    if (ai.streak) { if (!st.last2 || Math.random() >= ai.streak) return rnd(); if (st.last === st.last2) return winner(st.last); const o = HANDS.find(x => x !== st.last && x !== st.last2); return winner(o); }
    if (ai.most) { const c = st.cnt, m = HANDS.reduce((a, b) => (c[b] > c[a] ? b : a)); return c[m] > 0 && Math.random() < ai.most ? winner(m) : rnd(); }
    const w = ai.w, sum = w[0] + w[1] + w[2]; let r = Math.random() * sum;
    for (let i = 0; i < 3; i++) { r -= w[i]; if (r < 0) return HANDS[i]; } return HANDS[2];
  }
  const T = []; // 時間で並べた出来事
  const at = (s, fn) => { T.push({s: st.t + s, fn}); T.sort((a, b) => a.s - b.s); };
  function throwHand(h) {
    if (!st || st.busy || st.over) return;
    st.busy = true; hands(false); talkEnd(); api.sfx('tap', true);
    const f = foeHand();
    at(0, () => { call('ジャン'); api.sfx('call', true); api.buzz('cJ'); });
    at(0.22, () => { call('ケン'); api.sfx('call', true); api.buzz('cK'); });
    at(0.44, () => { call('ポン', 'pon'); api.sfx('pon', true); api.buzz('cP', 0.9); bubble('h', h); bubble('f', f); st.lines = 0.3; });
    at(0.8, () => resolve(h, f));
  }
  function resolve(h, f) {
    st.last2 = st.last; st.flast2 = st.flast; st.cnt[h]++; st.last = h; st.flast = f; st.fres = h === f ? 0 : beats(h, f) ? -1 : 1;
    const jitter = v => Math.max(1, Math.round(v * (0.9 + Math.random() * 0.2)));
    if (h === f) { call('あいこ', 'small'); api.sfx('aiko', true); api.buzz('aiko'); at(0.5, next); return; }
    if (beats(h, f)) {
      const d = jitter(atk()) * (st.power ? 2 : 1); st.power = false; st.fhp -= d; st.fx.h.x = 1; st.fx.f.fl = 0.35; st.fx.f.sh = 0.3; pop('f', '-' + d, 'hit'); api.sfx('win', true); api.buzz('hit'); shake(false); flash(''); sparks('f', '#ffd23f', 14); hpHit('foe');
    } else {
      if (st.guard) { st.guard = false; $('qGuard').hidden = true; pop('h', 'ふせいだ', 'heal'); api.sfx('aiko', true); }
      else { const d = jitter(st.S.atk); st.hp -= d; st.fx.f.x = 1; st.fx.h.fl = 0.35; st.fx.h.sh = 0.3; pop('h', '-' + d, 'hurt'); api.sfx('lose', true); api.buzz('hurt'); shake(true); flash('red'); sparks('h', '#ff6a6a', 10); hpHit('me'); }
    }
    bars();
    if (st.fhp <= 0) { st.over = true; at(0.35, () => { call('げきは', 'ko'); flash('gold'); shake(true); sparks('f', '#ffffff', 26); api.buzz('ko'); }); at(1.3, win); return; }
    if (st.hp <= 0) { st.over = true; at(0.7, lose); return; }
    if (st.S.mid && !st.midSaid && st.fhp <= st.fmax / 2) { st.midSaid = true; at(0.4, () => talkLine(st.S.mid)); }
    at(0.5, next);
  }
  function next() { if (!st || st.over) return; st.busy = false; hands(true); bubbleClear(); }
  function win() {
    const n = st.n, first = n >= Q().clear, S = st.S;
    st.fx.f.dead = true; bubbleClear();
    talk(S.after, () => {
      const cap = api.perRound ? api.perRound() * (60 + 6 * n) : Infinity, g0 = Math.max(1, Math.floor(Math.min(reward(n), cap) / (first ? 1 : 5))), lv0 = tot(); // 今の稼ぎの何回分かまで（転生のすぐあとでも跳ねない）
      if (first) { Q().clear = n + 1; Q().lv = Math.min(100, Q().lv + 1); if (S.item) Q().items[S.item[0]] = (Q().items[S.item[0]] || 0) + S.item[1]; }
      api.addMoney(g0); api.save();
      const ratio = api.perRound ? g0 / api.perRound() : 60, tier = S.boss ? 3 : ratio >= 120 ? 2 : ratio >= 30 ? 1 : 0;
      result(true, [`<b class="qgold" id="qGoldN">+${api.fmt(g0)}J</b>`, first ? `勇者 Lv${lv0} → <b>Lv${tot()}</b>` : '', first && S.item ? `${ITEMS[S.item[0]].icon} ${ITEMS[S.item[0]].name} ×${S.item[1]}` : ''].filter(Boolean), {g: g0, tier});
    });
    api.sfx('win', true); api.buzz('clear');
  }
  function lose() {
    bubbleClear(); talk([st.S.lose], () => result(false, []));
  }
  // 広告を見たら、HPを満タンにして同じ相手と続きから
  function revive() { $('qResult').hidden = true; st.hp = st.max; st.over = false; st.fx.h.fl = 0; call('ふっかつ', 'ko'); flash('gold'); api.sfx('win', true); api.buzz('ok'); at(0.6, next); }
  function result(ok, lines, anim) {
    hands(false); const r = $('qResult'); r.hidden = false; r.classList.toggle('lose', !ok);
    $('qRTitle').textContent = ok ? (st.S.boss ? (st.c === CHAPTERS.length - 1 ? 'ぜんぶクリア！' : '第' + (st.c + 1) + '章 クリア！') : 'クリア！') : 'まけた……';
    $('qRLines').innerHTML = lines.map(l => `<div>${l}</div>`).join('');
    // 章の最後を勝ったら、つぎの章の1面へ（その章ができていれば）
    const nx = st.i + 1 < STAGES_PER ? [st.c, st.i + 1] : [st.c + 1, 0], hasNext = ok && st.S && CHAPTERS[nx[0]]?.stages?.[nx[1]];
    if (hasNext) chap = nx[0];
    $('qRNext').hidden = !(hasNext || !ok); $('qRNext').textContent = ok ? 'つぎへ' : 'もう一回';
    // 面が終わった区切りで全面広告（何面かに1回・章の最後）。負けたら広告を見て、その場で続きから
    const c0 = st.c, i0 = st.i, boss = ok && !!st.S.boss; let adGo = false;
    const after = f => { if (adGo) return; adGo = true; api.sfx('tap', true); (api.ad ? api.ad.quest(boss) : Promise.resolve()).then(() => { adGo = false; if (open) f(); }); };
    $('qRNext').onclick = () => after(() => ok ? start(nx[0], nx[1]) : start(c0, i0));
    $('qRMap').onclick = () => after(toMap);
    $('qRAd').hidden = ok || !api.ad; $('qRAd').disabled = false;
    $('qRAd').onclick = () => { if (adGo || !st) return; adGo = true; $('qRAd').disabled = true; api.sfx('tap', true);
      api.ad.reward('retry').then(got => { adGo = false; $('qRAd').disabled = false; if (got && st && open) revive(); }); };
    (hasNext || !ok ? $('qRNext') : $('qRMap')).focus?.({preventScroll: true});
    if (anim) payout(r, anim);
  }
  // 報酬の演出：額の大きさで4段階。数字が0から駆け上がり、コインと札が降って、最後にドンと決まる。画面をタップで飛ばせる
  function payout(r, {g, tier}) {
    const fast = api.fast?.() || api.reduce, dur = fast ? 0.15 : [0.8, 1.2, 1.7, 2.3][tier], el = $('qGoldN'), late = [...r.querySelectorAll('.lines>div')].slice(1), btns = r.querySelector('.btns');
    r.classList.remove('t0', 't1', 't2', 't3'); r.classList.add('t' + tier, 'pay');
    late.forEach(d => d.classList.add('qlate')); btns.classList.add('wait');
    r.querySelectorAll('.qcoin,.qring,.qtag').forEach(e => e.remove());
    if (!fast) { const n = [14, 28, 46, 80][tier];
      for (let i = 0; i < n; i++) { const c = document.createElement('i'), bill = tier >= 1 && i % 3 === 0, bar = tier >= 3 && i % 7 === 0;
        c.className = 'qcoin' + (bar ? ' bar' : bill ? ' bill' : ''); c.style.left = (Math.random() * 100) + '%'; c.style.animationDelay = (Math.random() * dur * 0.9) + 's';
        c.style.animationDuration = (0.9 + Math.random() * 0.8) + 's'; c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); r.appendChild(c); }
      if (tier >= 2) { const ring = document.createElement('i'); ring.className = 'qring'; r.appendChild(ring); } }
    const t0 = performance.now(); let lastTick = 0, done = false;
    const end = () => { if (done) return; done = true; el.textContent = '+' + api.fmt(g) + 'J'; el.classList.remove('punch'); void el.offsetWidth; el.classList.add('punch');
      if (tier >= 2) { const tag = document.createElement('div'); tag.className = 'qtag'; tag.textContent = tier >= 3 ? '超大もうけ！' : '大もうけ！'; el.parentElement.appendChild(tag); }
      late.forEach((d, i) => setTimeout(() => d.classList.add('in'), fast ? 0 : 160 + i * 220));
      setTimeout(() => btns.classList.remove('wait'), fast ? 0 : 200 + late.length * 220);
      api.sfx(tier >= 2 ? 'fever' : 'win', true); api.buzz(tier >= 2 ? 'jackpot' : tier >= 1 ? 'big' : 'win'); if (tier >= 2) { shake(true); flash('gold'); }
      r.removeEventListener('pointerdown', skip); };
    const skip = e => { if (e.target.closest('button')) return; end(); };
    r.addEventListener('pointerdown', skip);
    const step = now => { if (done) return; const k = Math.min(1, (now - t0) / 1000 / dur), e = 1 - (1 - k) ** 3;
      el.textContent = '+' + api.fmt(Math.floor(g * e)) + 'J'; el.style.transform = `scale(${1 + 0.25 * e * (tier + 1) / 4})`;
      if (now - lastTick > 85 - tier * 15 && k < 1) { lastTick = now; api.sfx('coin', true); if (tier >= 1) api.buzz('coin'); }
      if (k < 1) requestAnimationFrame(step); else { el.style.transform = ''; end(); } };
    requestAnimationFrame(step);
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
    if (st && CHAPTERS[st.c].hi) { // 第3章から：画素を細かく（端末の画素にぴったり合わせる）
      const dpr = Math.min(3, globalThis.devicePixelRatio || 1), k = Math.max(1, Math.round(r.width * dpr / (CHAPTERS[st.c].hi >= 10 ? 1200 : CHAPTERS[st.c].hi >= 9 ? 1100 : CHAPTERS[st.c].hi >= 8 ? 1000 : CHAPTERS[st.c].hi >= 7 ? 900 : CHAPTERS[st.c].hi >= 6 ? 800 : CHAPTERS[st.c].hi >= 5 ? 700 : CHAPTERS[st.c].hi >= 4 ? 600 : CHAPTERS[st.c].hi >= 3 ? 480 : CHAPTERS[st.c].hi >= 2 ? 360 : 240))); W = Math.round(r.width * dpr / k); H = Math.max(110, Math.round(r.height * dpr / k));
    } else { const k = Math.max(2, Math.round(r.width / 130)); W = Math.round(r.width / k); H = Math.max(60, Math.round(r.height / k)); }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }
  addEventListener('resize', () => { if (open && mode === 'stage') fit(); if (open && mode === 'map') drawPath(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (open && mode === 'stage') fit(); }).observe($('qScene'));
  function draw(dt) {
    if (!st) return; st.t += dt;
    while (st && T.length && T[0].s <= st.t) T.shift().fn();
    if (!st) return;
    const hi = !!CHAPTERS[st.c].hi, h3 = CHAPTERS[st.c].hi >= 2, h4 = CHAPTERS[st.c].hi >= 3, h5 = CHAPTERS[st.c].hi >= 4, h6 = CHAPTERS[st.c].hi >= 5, h7 = CHAPTERS[st.c].hi >= 6, h8 = CHAPTERS[st.c].hi >= 7, h9 = CHAPTERS[st.c].hi >= 8, h10 = CHAPTERS[st.c].hi >= 9, h11 = CHAPTERS[st.c].hi >= 10, d = hi ? W / 125 : 1, cam = h3 ? (Math.sin(st.t * 0.21) + Math.sin(st.t * 0.083 + 1) * 0.5) * W * 0.009 : 0, ents = [];
    g.imageSmoothingEnabled = false; if (h3) drawBg3(g, st.S.bg, W, H, st.t, cam); else if (hi) drawBg2(g, st.S.bg, W, H, st.t); else drawBg(g, st.S.bg, W, H, st.t);
    const fy = Math.round(H * 0.58), sc = hi ? Math.max(1, Math.floor(Math.min(W / 120, H / 80))) : Math.max(2, Math.floor(Math.min(W / 60, H / 40)));
    const ent = (k, spr, bx, by) => {
      const e = st.fx[k]; e.fl = Math.max(0, e.fl - dt); e.sh = Math.max(0, e.sh - dt); e.x = Math.max(0, e.x - dt * 3.2);
      if (e.dead) { e.a = Math.max(0, e.a - dt * 1.5); e.y += dt * 12; }
      const dir = k === 'h' ? 1 : -1, lunge = Math.sin(Math.min(1, e.x) * Math.PI) * 10 * d * dir;
      const bob = Math.round(Math.sin(st.t * 3 + (k === 'h' ? 0 : 1.5)) * 0.8 * d), shake = e.sh ? Math.round((Math.random() - .5) * 4 * d) : 0;
      const x = Math.round(bx + lunge + shake), y = Math.round(by + bob + e.y * d), s = h3 ? s3 : 16 * sc * (hi ? 2 : 1);
      if (hi) { g.save(); g.translate(x + s / 2, by + s - sc * 1.5); g.scale(1, 0.18); const sg = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.42); sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); if (h11 && BG3[st.S.bg] && BG3[st.S.bg].ao) ao11(g, x, by, s, BG3[st.S.bg].ao); }
      else { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 3 * sc / 2, by + s - sc, s - 3 * sc, sc + 1); }
      if (h4) { // 第5章から：ぬれた地面にうつりこみ、息をするように少しのびちぢみ
        const B = BG3[st.S.bg]; if (h5 && B) shadow5(g, spr, x, y, s, e.a, B, W, H); if (B && B.wet) reflect4(g, spr, x, y, s, e.a, st.t, B.wet);
        const br = 1 + Math.sin(st.t * 2.2 + (k === 'h' ? 0 : 1.1)) * 0.015, sh = Math.round(s * br), yy = y + s - sh;
        g.globalAlpha = e.a; g.drawImage(h5 && B ? lit5(spr, lightDir5(B, W, H, {x, y, s}), B.key ? B.key[2] : '#fff0d8') : sprite(spr), x, yy, s, sh); ents.push({spr, x, y: yy, s, h: sh, a: e.a, fl: e.fl > 0 && (e.fl * 20 | 0) % 2});
      } else { g.globalAlpha = e.a; g.drawImage(sprite(spr), x, y, s, s); }
      if (h3 && !h4) ents.push({spr, x, y, s, a: e.a, fl: e.fl > 0 && (e.fl * 20 | 0) % 2});
      else if (!h4 && e.fl > 0 && (e.fl * 20 | 0) % 2) g.drawImage(silhouette(spr), x, y, s, s);
      g.globalAlpha = 1;
    };
    const s3 = h11 ? 176 * Math.max(1, Math.floor(W / 1100)) : h10 ? 160 * Math.max(1, Math.floor(W / 1000)) : h9 ? 144 * Math.max(1, Math.floor(W / 900)) : h8 ? 128 * Math.max(1, Math.floor(W / 800)) : h7 ? 112 * Math.max(1, Math.floor(W / 700)) : h6 ? 96 * Math.max(1, Math.floor(W / 600)) : h5 ? 80 * Math.max(1, Math.floor(W / 500)) : h4 ? 64 * Math.max(1, Math.floor(W / 400)) : 48 * Math.max(1, Math.floor(W / 280)), s = h3 ? s3 : 16 * sc * (hi ? 2 : 1), fx0 = Math.round(W * 0.72 - s / 2), fy0 = Math.round(fy - s * 0.72), hx0 = Math.round(W * 0.26 - s / 2), hy0 = Math.round(H - s - Math.max(6, 60 / (cv.clientWidth ? cv.clientWidth / W : 3)));
    st.pos.f = {x: fx0 + s / 2, y: fy0 + s / 2}; st.pos.h = {x: hx0 + s / 2, y: hy0 + s / 2};
    // ちり（ゆっくり舞う光の粒）
    g.fillStyle = 'rgba(255,230,160,.55)';
    for (const d of st.dust) { d.y -= d.v * dt; if (d.y < 0) { d.y = 1; d.x = Math.random(); } g.fillRect(Math.round(d.x * W + Math.sin(st.t + d.v * 90) * 3), Math.round(d.y * H), 1, 1); }
    ent('f', st.S.foe, fx0, fy0);
    ent('h', h11 ? 'hero11' : h10 ? 'hero10' : h9 ? 'hero9' : h8 ? 'hero8' : h7 ? 'hero7' : h6 ? 'hero6' : h5 ? 'hero5' : h4 ? 'hero4' : h3 ? 'hero3' : hi ? 'hero2' : 'hero', hx0, hy0);
    if (h3) { // 第4章から：手前の岩と、光の計算。ピカッと白いのは光のあとに重ねる
      (h11 ? post11 : h10 ? post10 : h9 ? post9 : h8 ? post8 : h7 ? post7 : h6 ? post6 : h4 ? post4 : post3)(g, st.S.bg, W, H, st.t, cam, ents);
      for (const e of ents) if (e.fl) { g.globalAlpha = e.a; g.drawImage(silhouette(e.spr), e.x, e.y, e.s, e.h || e.s); g.globalAlpha = 1; }
    }
    // ポンの瞬間の集中線
    if (st.lines > 0) {
      st.lines = Math.max(0, st.lines - dt); const cx = W / 2, cy = H * 0.45, R = Math.max(W, H);
      g.fillStyle = `rgba(255,255,255,${(st.lines / 0.3 * 0.7).toFixed(2)})`;
      for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + st.t, r0 = R * (0.42 + (k % 3) * 0.05); for (let r = r0; r < R; r += 2) g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), 1, 1); }
    }
    // 火花
    for (let k = st.sp.length - 1; k >= 0; k--) {
      const q = st.sp[k]; q.t -= dt; if (q.t <= 0) { st.sp.splice(k, 1); continue; }
      q.vy += 90 * d * dt; q.x += q.vx * d * dt; q.y += q.vy * d * dt; g.fillStyle = q.col; const z = (q.t > 0.25 ? 2 : 1) * (hi ? 2 : 1); g.fillRect(Math.round(q.x), Math.round(q.y), z, z);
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
    // 図鑑用：章ごとの相手。絵は倒した相手だけ作る（作った絵はしまっておく）
    foes: () => CHAPTERS.map((c, ci) => ({name: c.name, list: (c.stages || []).map((s, i) => ({n: ci * STAGES_PER + i, name: s.name, foe: s.foe, boss: !!s.boss}))})),
    foeImg: k => (foeImgC[k] ||= spriteURL(k, 3)),
    cleared: () => Q().clear,
    frame(dt, src) {
      if (!open) return;
      if (typing) { typeT += dt; const n = Math.min(full.length, Math.floor(typeT / 0.035)); if (n !== shownN) { shownN = n; $('qSay').textContent = full.slice(0, n); } if (n >= full.length) { typing = 0; $('qTalk').classList.add('ready'); } }
      if (mode === 'stage') draw(dt); drawPip(src, dt);
    },
    // テスト用
    _st: () => st, _throw: throwHand, _start: start, _talkNext: () => { if (talkQ) { typing = 0; nextLine(); } }, _map: () => mode,
  };
}
