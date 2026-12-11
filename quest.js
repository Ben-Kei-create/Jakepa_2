// ジャン・マネー クエスト（2Dドットのじゃんけんバトル） v0.8.0
// game.js から api を受け取って動く。全120ステージ＝12章×10。いま遊べるのは第1章「いえ」から第5章「海」まで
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
    c = bg3Cache[id] = document.createElement('canvas'); c.width = w; c.height = H; BG3[key][part](c.getContext('2d'), w, H, Math.round(H * 0.58)); }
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
  g.globalCompositeOperation = 'lighter'; B.fx(g, W, H, fy, t);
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
    for (const e of ents) { const f = GLOW4[e.spr]; if (f && e.a > 0.05) L.push({x: e.x + f[0] / 64 * e.s, y: e.y + f[1] / 64 * e.s, r: W * f[3] * flick(t, e.spr.length, 0.04), h: f[2], a: 0.22, s: 0.95 * e.a, own: e}); }
    lightPass(g, W, H, B.amb, L);
  }
  if (B.under) { const [r, gg, b] = hexRGB(B.under); g.fillStyle = lg(g, 0, 0, 0, H, [`rgba(${r},${gg},${b},.32)`, `rgba(${r},${gg},${b},.12)`, `rgba(${r},${gg},${b},0)`]); g.fillRect(0, 0, W, H);
    for (const e of ents) if (e.a > 0.05) bubbles4(g, e.x + e.s * 0.5, e.y + e.s * 0.25, -4, t, 6, e.spr.length * 7, 'rgba(210,245,255,.7)'); }
  g.globalCompositeOperation = 'lighter'; B.fx(g, W, H, fy, t);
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
// 全12章（章の名前は、たどり着くまで見せない）
export const CHAPTERS = [
  {name: 'いえ', stages: CH1}, {name: '学校', stages: CH2}, {name: '街', stages: CH3, hi: true}, {name: '洞窟', stages: CH4, hi: 2}, {name: '海', stages: CH5, hi: 3}, {name: '日本制覇・東'},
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
    e.innerHTML = `${boss ? '<i class="warn">WARNING</i>' : ''}<div class="half h"><img alt="" src="${spriteURL(st && CHAPTERS[st.c].hi >= 3 ? 'hero4' : st && CHAPTERS[st.c].hi >= 2 ? 'hero3' : st && CHAPTERS[st.c].hi ? 'hero2' : 'hero', 8)}"></div><div class="half f"><img alt="" src="${spriteURL(S.foe, 8)}"></div><b>VS</b><span class="nm">${S.name}</span>`;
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
    if (ai.serve) return st.last && Math.random() < ai.serve ? HANDS.find(x => beats(st.last, x)) : rnd();
    if (ai.stay) { if (!st.flast || Math.random() >= ai.stay) return rnd(); return st.fres < 0 ? winner(st.flast) : st.flast; }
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
    st.last = h; st.flast = f; st.fres = h === f ? 0 : beats(h, f) ? -1 : 1;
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
    if (st && CHAPTERS[st.c].hi) { // 第3章から：画素を細かく（端末の画素にぴったり合わせる）
      const dpr = Math.min(3, globalThis.devicePixelRatio || 1), k = Math.max(1, Math.round(r.width * dpr / (CHAPTERS[st.c].hi >= 3 ? 480 : CHAPTERS[st.c].hi >= 2 ? 360 : 240))); W = Math.round(r.width * dpr / k); H = Math.max(110, Math.round(r.height * dpr / k));
    } else { const k = Math.max(2, Math.round(r.width / 130)); W = Math.round(r.width / k); H = Math.max(60, Math.round(r.height / k)); }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }
  addEventListener('resize', () => { if (open && mode === 'stage') fit(); if (open && mode === 'map') drawPath(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (open && mode === 'stage') fit(); }).observe($('qScene'));
  function draw(dt) {
    if (!st) return; st.t += dt;
    while (st && T.length && T[0].s <= st.t) T.shift().fn();
    if (!st) return;
    const hi = !!CHAPTERS[st.c].hi, h3 = CHAPTERS[st.c].hi >= 2, h4 = CHAPTERS[st.c].hi >= 3, d = hi ? W / 125 : 1, cam = h3 ? (Math.sin(st.t * 0.21) + Math.sin(st.t * 0.083 + 1) * 0.5) * W * 0.009 : 0, ents = [];
    g.imageSmoothingEnabled = false; if (h3) drawBg3(g, st.S.bg, W, H, st.t, cam); else if (hi) drawBg2(g, st.S.bg, W, H, st.t); else drawBg(g, st.S.bg, W, H, st.t);
    const fy = Math.round(H * 0.58), sc = hi ? Math.max(1, Math.floor(Math.min(W / 120, H / 80))) : Math.max(2, Math.floor(Math.min(W / 60, H / 40)));
    const ent = (k, spr, bx, by) => {
      const e = st.fx[k]; e.fl = Math.max(0, e.fl - dt); e.sh = Math.max(0, e.sh - dt); e.x = Math.max(0, e.x - dt * 3.2);
      if (e.dead) { e.a = Math.max(0, e.a - dt * 1.5); e.y += dt * 12; }
      const dir = k === 'h' ? 1 : -1, lunge = Math.sin(Math.min(1, e.x) * Math.PI) * 10 * d * dir;
      const bob = Math.round(Math.sin(st.t * 3 + (k === 'h' ? 0 : 1.5)) * 0.8 * d), shake = e.sh ? Math.round((Math.random() - .5) * 4 * d) : 0;
      const x = Math.round(bx + lunge + shake), y = Math.round(by + bob + e.y * d), s = h3 ? s3 : 16 * sc * (hi ? 2 : 1);
      if (hi) { g.save(); g.translate(x + s / 2, by + s - sc * 1.5); g.scale(1, 0.18); const sg = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.42); sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }
      else { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 3 * sc / 2, by + s - sc, s - 3 * sc, sc + 1); }
      if (h4) { // 第5章から：ぬれた地面にうつりこみ、息をするように少しのびちぢみ
        const B = BG3[st.S.bg]; if (B && B.wet) reflect4(g, spr, x, y, s, e.a, st.t, B.wet);
        const br = 1 + Math.sin(st.t * 2.2 + (k === 'h' ? 0 : 1.1)) * 0.015, sh = Math.round(s * br), yy = y + s - sh;
        g.globalAlpha = e.a; g.drawImage(sprite(spr), x, yy, s, sh); ents.push({spr, x, y: yy, s, h: sh, a: e.a, fl: e.fl > 0 && (e.fl * 20 | 0) % 2});
      } else { g.globalAlpha = e.a; g.drawImage(sprite(spr), x, y, s, s); }
      if (h3 && !h4) ents.push({spr, x, y, s, a: e.a, fl: e.fl > 0 && (e.fl * 20 | 0) % 2});
      else if (!h4 && e.fl > 0 && (e.fl * 20 | 0) % 2) g.drawImage(silhouette(spr), x, y, s, s);
      g.globalAlpha = 1;
    };
    const s3 = h4 ? 64 * Math.max(1, Math.floor(W / 400)) : 48 * Math.max(1, Math.floor(W / 280)), s = h3 ? s3 : 16 * sc * (hi ? 2 : 1), fx0 = Math.round(W * 0.72 - s / 2), fy0 = Math.round(fy - s * 0.72), hx0 = Math.round(W * 0.26 - s / 2), hy0 = Math.round(H - s - Math.max(6, 60 / (cv.clientWidth ? cv.clientWidth / W : 3)));
    st.pos.f = {x: fx0 + s / 2, y: fy0 + s / 2}; st.pos.h = {x: hx0 + s / 2, y: hy0 + s / 2};
    // ちり（ゆっくり舞う光の粒）
    g.fillStyle = 'rgba(255,230,160,.55)';
    for (const d of st.dust) { d.y -= d.v * dt; if (d.y < 0) { d.y = 1; d.x = Math.random(); } g.fillRect(Math.round(d.x * W + Math.sin(st.t + d.v * 90) * 3), Math.round(d.y * H), 1, 1); }
    ent('f', st.S.foe, fx0, fy0);
    ent('h', h4 ? 'hero4' : h3 ? 'hero3' : hi ? 'hero2' : 'hero', hx0, hy0);
    if (h3) { // 第4章から：手前の岩と、光の計算。ピカッと白いのは光のあとに重ねる
      (h4 ? post4 : post3)(g, st.S.bg, W, H, st.t, cam, ents);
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
    frame(dt, src) {
      if (!open) return;
      if (typing) { typeT += dt; const n = Math.min(full.length, Math.floor(typeT / 0.035)); if (n !== shownN) { shownN = n; $('qSay').textContent = full.slice(0, n); } if (n >= full.length) { typing = 0; $('qTalk').classList.add('ready'); } }
      if (mode === 'stage') draw(dt); drawPip(src, dt);
    },
    // テスト用
    _st: () => st, _throw: throwHand, _start: start, _talkNext: () => { if (talkQ) { typing = 0; nextLine(); } }, _map: () => mode,
  };
}
