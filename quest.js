// ジャン・マネー クエスト（2Dドットのじゃんけんバトル） v0.6.9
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
  if (HSPR[name]) { const c = document.createElement('canvas'); c.width = c.height = 32; HSPR[name](ink(c.getContext('2d'))); crisp(c); return (sprite[name] = c); }
  const rows = SPR[name], c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d');
  rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch && ch !== '.' && PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); } } });
  return (sprite[name] = c);
}
function spriteURL(name, scale = 4) { const c = document.createElement('canvas'); c.width = c.height = 16 * scale; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sprite(name), 0, 0, 16 * scale, 16 * scale); return c.toDataURL(); }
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
// 全12章（章の名前は、たどり着くまで見せない）
export const CHAPTERS = [
  {name: 'いえ', stages: CH1}, {name: '学校', stages: CH2}, {name: '街', stages: CH3, hi: true}, {name: '洞窟'}, {name: '海'}, {name: '日本制覇・東'},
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
    e.innerHTML = `${boss ? '<i class="warn">WARNING</i>' : ''}<div class="half h"><img alt="" src="${spriteURL(st && CHAPTERS[st.c].hi ? 'hero2' : 'hero', 8)}"></div><div class="half f"><img alt="" src="${spriteURL(S.foe, 8)}"></div><b>VS</b><span class="nm">${S.name}</span>`;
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
    if (st && CHAPTERS[st.c].hi) { // 第3章から：画素を細かく（端末の画素にぴったり合わせる）
      const dpr = Math.min(3, globalThis.devicePixelRatio || 1), k = Math.max(1, Math.round(r.width * dpr / 240)); W = Math.round(r.width * dpr / k); H = Math.max(110, Math.round(r.height * dpr / k));
    } else { const k = Math.max(2, Math.round(r.width / 130)); W = Math.round(r.width / k); H = Math.max(60, Math.round(r.height / k)); }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }
  addEventListener('resize', () => { if (open && mode === 'stage') fit(); if (open && mode === 'map') drawPath(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (open && mode === 'stage') fit(); }).observe($('qScene'));
  function draw(dt) {
    if (!st) return; st.t += dt;
    while (st && T.length && T[0].s <= st.t) T.shift().fn();
    if (!st) return;
    const hi = !!CHAPTERS[st.c].hi, d = hi ? W / 125 : 1;
    g.imageSmoothingEnabled = false; if (hi) drawBg2(g, st.S.bg, W, H, st.t); else drawBg(g, st.S.bg, W, H, st.t);
    const fy = Math.round(H * 0.58), sc = hi ? Math.max(1, Math.floor(Math.min(W / 120, H / 80))) : Math.max(2, Math.floor(Math.min(W / 60, H / 40)));
    const ent = (k, spr, bx, by) => {
      const e = st.fx[k]; e.fl = Math.max(0, e.fl - dt); e.sh = Math.max(0, e.sh - dt); e.x = Math.max(0, e.x - dt * 3.2);
      if (e.dead) { e.a = Math.max(0, e.a - dt * 1.5); e.y += dt * 12; }
      const dir = k === 'h' ? 1 : -1, lunge = Math.sin(Math.min(1, e.x) * Math.PI) * 10 * d * dir;
      const bob = Math.round(Math.sin(st.t * 3 + (k === 'h' ? 0 : 1.5)) * 0.8 * d), shake = e.sh ? Math.round((Math.random() - .5) * 4 * d) : 0;
      const x = Math.round(bx + lunge + shake), y = Math.round(by + bob + e.y * d), s = 16 * sc * (hi ? 2 : 1);
      if (hi) { g.save(); g.translate(x + s / 2, by + s - sc * 1.5); g.scale(1, 0.18); const sg = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.42); sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }
      else { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 3 * sc / 2, by + s - sc, s - 3 * sc, sc + 1); }
      g.globalAlpha = e.a; g.drawImage(sprite(spr), x, y, s, s);
      if (e.fl > 0 && (e.fl * 20 | 0) % 2) g.drawImage(silhouette(spr), x, y, s, s);
      g.globalAlpha = 1;
    };
    const s = 16 * sc * (hi ? 2 : 1), fx0 = Math.round(W * 0.72 - s / 2), fy0 = Math.round(fy - s * 0.72), hx0 = Math.round(W * 0.26 - s / 2), hy0 = Math.round(H - s - Math.max(6, 60 / (cv.clientWidth ? cv.clientWidth / W : 3)));
    st.pos.f = {x: fx0 + s / 2, y: fy0 + s / 2}; st.pos.h = {x: hx0 + s / 2, y: hy0 + s / 2};
    // ちり（ゆっくり舞う光の粒）
    g.fillStyle = 'rgba(255,230,160,.55)';
    for (const d of st.dust) { d.y -= d.v * dt; if (d.y < 0) { d.y = 1; d.x = Math.random(); } g.fillRect(Math.round(d.x * W + Math.sin(st.t + d.v * 90) * 3), Math.round(d.y * H), 1, 1); }
    ent('f', st.S.foe, fx0, fy0);
    ent('h', hi ? 'hero2' : 'hero', hx0, hy0);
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
