// ジャン・マネー 試作 v0.7.0
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {questInit, QDEF} from './quest.js';

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ================= 数字の見せ方 =================
function fmt(n) {
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString('ja-JP');
  const u = [[1e20, '垓'], [1e16, '京'], [1e12, '兆'], [1e8, '億'], [1e4, '万']];
  for (const [v, s] of u) if (n >= v) { const x = n / v; return (x < 100 ? Math.floor(x * 10) / 10 : Math.floor(x)).toLocaleString('ja-JP') + s; }
}

// ================= セーブ =================
const KEY = 'janmoney.v1';
// pick は初めからジャン。どちらも選んでいない状態は作らない
const DEF = {money: 0, streak: 0, mult: 1, best: 0, tend: 'rock', pick: 'jan', open: 10, up: {}, sound: true, vib: true, handsUI: true, tut: 0, last: Date.now(), rounds: 0, pend: 0, pip: true, q: QDEF(), ura: {}, tix: {dbl: 0, win: 0}, tixB: {dbl: 0, win: 0}, autoOff: false};
let hadSave = false;
// ジャーマネの最大は9999垓。それより上は増えない
const MAX_J = 9999e20;
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { hadSave = true; const o = {...DEF, ...s, up: {...s.up}}; delete o.stance; o.q = {...QDEF(), ...(s.q || {})}; o.q.items = {...o.q.items}; o.q.seen = {...o.q.seen}; o.ura = {...(s.ura || {})}; o.tix = {dbl: 0, win: 0, ...(s.tix || {})}; o.tixB = {dbl: 0, win: 0, ...(s.tixB || {})}; if (o.pick !== 'jan' && o.pick !== 'mane') o.pick = 'jan'; return o; } } catch (e) {} return structuredClone(DEF); })();
const dzDef = () => ({open: false, own: {base: 1, copper: 1, jan: 1, mane: 1}, stage: 'base', coin: 'copper', orn: {}, cL: 'jan', cR: 'mane'});
S.dz = Object.assign(dzDef(), S.dz || {});
if (!(S.money <= MAX_J)) S.money = Number.isFinite(S.money) ? MAX_J : 0;
function save() { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
// 閉じる（裏へ回す）ときに時刻を残し、戻ってきたら必ず「留守の間」の受け取り画面を出す
addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (typeof welcomeBack === 'function' && started) welcomeBack(); });
addEventListener('pagehide', save);
addEventListener('pageshow', () => { if (typeof welcomeBack === 'function' && started) welcomeBack(); });
// アプリの中の画面では「裏に回った」合図が来ないことがあるので、画面が止まっていた時間を毎フレーム見張る
let wallT = Date.now();

// ================= 強化（ショップ） =================
// 最初は10個が買える。次の10個は鍵付きで見えていて、上から1つずつ解放する。解放するたびに、その下にまだ見えていなかった1つが現れる。
// 全部で約100個の予定。いまは22個。Lv0のときは効き目なし（ふつうの遊び方）になるよう作ってある。
const pct = v => Math.round(v * 100) + '%', x1 = v => '×' + (Math.round(v * 100) / 100);
const UP = [
  {k: 'prize', name: '基本賞金', hint: '当たったときのもとの額', max: 100, val: l => Math.floor(5 * 1.35 ** l), show: v => fmt(v) + 'J', price: l => Math.floor(20 * 1.55 ** l)},
  {k: 'fight', name: 'ファイトマネー', hint: '1回ごとにかならず入る額', max: 100, val: l => Math.floor((1 + l) * 1.06 ** l), show: v => fmt(v) + 'J', price: l => Math.floor(25 * 1.33 ** l)},
  {k: 'cap', name: '連勝倍率の上限', hint: '連勝で伸びる倍率の天井', max: 100, val: l => 5 + l, show: v => '×' + v, price: l => Math.floor(150 * 1.4 ** l)},
  {k: 'speed', name: 'じゃんけんの速さ', hint: '1回のじゃんけんが速くなる', max: 12, val: l => 0.9 ** l * 2 ** (1 - l / 12), show: v => Math.round(200 / v) + '%', price: l => Math.floor(60 * 1.9 ** l)},
  {k: 'call', name: '掛け声の短縮', hint: '前置きを省いてテンポアップ', max: 5, val: l => l, show: v => ['最初はグーから', '「最初は」なし', '「グー」もなし', '「ジャン」もなし', '「ポン」だけ', '「ショ」だけ'][v], price: l => [2000, 1e5, 5e6, 2.5e8, 1.2e10][l]},
  {k: 'growth', name: '連勝の伸び', hint: '当たり1回で上がる倍率', max: 50, val: l => 0.5 + 0.05 * l, show: v => '+' + (Math.round(v * 100) / 100), price: l => Math.floor(300 * 1.6 ** l)},
  {k: 'crit', name: '大当たり', hint: '当たりがときどき大当たりになる確率', max: 25, val: l => 0.02 * l, show: pct, price: l => Math.floor(500 * 1.7 ** l)},
  {k: 'keep', name: '倍率の持ち越し', hint: 'はずれても残る倍率の割合', max: 10, val: l => 0.05 * l, show: pct, price: l => Math.floor(1000 * 2 ** l)},
  {k: 'aikoUp', name: 'あいこの上乗せ', hint: 'あいこ1回で上がる倍率', max: 40, val: l => 1 + 0.1 * l, show: v => '+' + (Math.round(v * 10) / 10), price: l => Math.floor(400 * 1.6 ** l)},
  {k: 'away', name: '留守番の時間', hint: '閉じている間も稼ぐ最大の時間', max: 16, val: l => 8 + l, show: v => v + '時間', price: l => Math.floor(800 * 1.8 ** l)},
  // ここから下は鍵付き。上から順に解放する
  {k: 'tendBonus', name: '得意の手ボーナス', hint: '得意の手で当たると賞金が増える', max: 50, val: l => 1 + 0.1 * l, show: x1, price: l => Math.floor(3000 * 1.6 ** l)},
  {k: 'tendRate', name: '得意の手の出しやすさ', hint: '選んだキャラが得意の手を出す確率', max: 20, val: l => 0.5 + 0.02 * l, show: pct, price: l => Math.floor(5000 * 1.8 ** l)},
  {k: 'insure', name: 'はずれ保険', hint: 'はずれでも基本賞金の一部が入る', max: 20, val: l => 0.05 * l, show: pct, price: l => Math.floor(2e4 * 1.7 ** l)},
  {k: 'aikoFight', name: 'あいこのファイトマネー', hint: 'あいこのときのファイトマネー', max: 20, val: l => 1 + 0.5 * l, show: x1, price: l => Math.floor(6e4 * 1.7 ** l)},
  {k: 'critMul', name: '大当たりの倍率', hint: '大当たりのときの倍率', max: 34, val: l => 3 + 0.5 * l, show: x1, price: l => Math.floor(2e5 * 1.6 ** l)},
  {k: 'streak10', name: '10連勝ボーナス', hint: '10連勝ごとの賞金の倍率', max: 50, val: l => l ? 4 + l : 1, show: x1, price: l => Math.floor(8e5 * 1.6 ** l)},
  {k: 'awayRate', name: '留守番の稼ぎ', hint: '閉じている間の稼ぎの倍率', max: 50, val: l => 1 + 0.2 * l, show: x1, price: l => Math.floor(3e6 * 1.5 ** l)},
  {k: 'rain', name: 'コインの雨', hint: '1回ごとに基本賞金の10倍が降る確率', max: 20, val: l => 0.01 * l, show: pct, price: l => Math.floor(1e7 * 1.8 ** l)},
  {k: 'fightMul', name: 'ファイトマネー倍増', hint: 'ファイトマネーの倍率', max: 100, val: l => 1 + l, show: x1, price: l => Math.floor(5e7 * 1.45 ** l)},
  // 20個目：クエスト解放。開いたあとは「勇者のレベル」を上げるボタンになる（ショップでLv100まで、クエスト側でもLv100まで、合わせて最大200）
  {k: 'hero', name: '勇者のレベル', hint: 'クエストが自動で稼ぐ額', max: 100, val: l => l ? Math.floor(200 * l * 1.1 ** l) : 0, show: v => fmt(v) + 'J／5秒', price: l => l ? Math.floor(1e6 * 1.3 ** l) : 3e6},
  {k: 'capPlus', name: '上限突破', hint: '連勝倍率の上限をさらに上げる', max: 100, val: l => 5 * l, show: v => '+' + v, price: l => Math.floor(2e8 * 1.45 ** l)},
  {k: 'prizeMul', name: '賞金倍増', hint: '当たりの賞金の倍率', max: 100, val: l => 1 + 0.5 * l, show: x1, price: l => Math.floor(1e9 * 1.5 ** l)},
  {k: 'tempo', name: '決着後の間', hint: '決着から次の勝負までが短くなる', max: 10, val: l => 0.92 ** l, show: v => Math.round(100 / v) + '%', price: l => Math.floor(5e9 * 2 ** l)},
];
const U = k => UP.find(u => u.k === k);
const lv = k => S.up[k] || 0;
const uv = k => U(k).val(lv(k));
const unlockPrice = i => Math.floor(500 * 3 ** (i - 10));
// クエスト解放の条件：その上の19個をどれも1回は買っていること（レベルは問わない）
const HERO_I = UP.findIndex(u => u.k === 'hero');
// ================= 開発モード（リリース前に必ず消す：DEV_BUILD を false にするか、「開発モード」と書かれた部分を全部消す） =================
const DEV_BUILD = true, DEV_KEY = 'janmoney.dev', DEV_CODE = '4649';
let devOn = DEV_BUILD && (() => { try { return localStorage.getItem(DEV_KEY) === '1'; } catch (e) { return false; } })();
const heroLeft = () => devOn ? 0 : UP.slice(0, HERO_I).filter(u => !lv(u.k)).length;
const questOpen = () => lv('hero') > 0;
const capTotal = () => uv('cap') + uv('capPlus');
// レベルの上限：最初はLv10まで。ほかの強化を合わせて25Lv上げるごとに、上限が10ずつ上がる（いきなりLv100にはできない）
const CAP_STEP = 25;
const others = u => UP.reduce((a, v) => a + (v === u ? 0 : lv(v.k)), 0);
const capLv = u => devOn ? u.max : Math.min(u.max, 10 + 10 * Math.floor(others(u) / CAP_STEP));
const capNeed = u => CAP_STEP * (Math.floor(others(u) / CAP_STEP) + 1) - others(u);
// ================= 裏ショップ（クエストが開くと現れる） =================
const URA = [
  {k: 'wide', name: '広場を広げる', hint: '黄色の枠が広がる', max: 5, show: v => v ? '+' + v + '段' : 'もとの広さ', price: l => Math.floor(5e8 * 30 ** l)},
  {k: 'roomba', name: 'ルンバ', hint: '小銭を吸って紙にまとめる', max: 5, show: v => v ? 'Lv' + v : 'なし', price: l => Math.floor(1e8 * 12 ** l)},
  {k: 'soko', name: '倉庫', hint: '王冠100個を1棟にまとめて置く', max: 10, show: v => v + '棟', price: l => Math.floor(2e12 * 4 ** l)},
  {k: 'twin', name: '両手', hint: '両手で出す。賞金', max: 1, show: v => v ? '×2' : '×1', price: () => 3e9},
  {k: 'robo', name: 'ロボットの手', hint: 'さらに賞金', max: 1, show: v => v ? '×3' : '×1', price: () => 5e11, need: 'twin'},
  {k: 'auto', name: '自動購入', hint: 'ショップの強化を自動で買う', max: 1, show: v => v ? autoLine() : 'なし', price: () => 2e9},
];
// ---- 自動購入：デザインで買った物の数で強くなる（速さ・使う額・買う物の広さ） ----
// 段：0個〜／3個〜で鍵も開ける／7個〜で裏ショップの拡張も買う（自動拡張）／12個〜で強化を1回に2つ／18個〜でさらに速い
const AUTO_LV = [
  {d: 0, every: 3, share: 0.5, n: 1},
  {d: 3, every: 2, share: 0.6, n: 1, unlock: true},
  {d: 7, every: 1.2, share: 0.7, n: 1, unlock: true, ura: true},
  {d: 12, every: 0.7, share: 0.8, n: 2, unlock: true, ura: true},
  {d: 18, every: 0.35, share: 0.9, n: 2, unlock: true, ura: true},
];
const dzCount = () => S.dz ? Object.keys(S.dz.own).filter(k => ['stage', 'char', 'coin', 'orn'].some(t => DZ[t].some(it => it.k === k && it.p > 0))).length : 0;
const autoLv = () => { const d = dzCount(); let i = 0; AUTO_LV.forEach((a, j) => { if (d >= a.d) i = j; }); return i; };
const autoLine = () => { const i = autoLv(), a = AUTO_LV[i]; return `Lv${i + 1}・${a.every}秒ごと` + (a.ura ? '・拡張も' : a.unlock ? '・解放も' : ''); };
let autoT = 0, autoToastT = 0;
const TIX = [
  {k: 'win', name: '10秒勝ちっぱなし', hint: '10秒間、選んだ方が勝ち続ける', price: n => Math.floor(1e8 * 4 ** n)},
  {k: 'dbl', name: '倍々チケット', hint: '今の金額を倍にする', price: n => Math.floor(1e10 * 10 ** n)},
];
const ul = k => S.ura[k] || 0;
const uraOpen = () => devOn || questOpen();
const handMul = () => (ul('twin') ? 2 : 1) * (ul('robo') ? 3 : 1);
let winT = 0;
// 選んだキャラの得意の手
const TEND = {rock: 'グー多め', scissors: 'チョキ多め', paper: 'パー多め', bal: 'バランス型'};


// ================= 3D =================
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0.95, 3.4);
const controls = new OrbitControls(camera, cv);
controls.target.set(0, 0.74, 0.3); controls.enablePan = false; controls.enableDamping = true; controls.rotateSpeed = 0.6;
controls.minDistance = camera.position.distanceTo(controls.target); controls.maxDistance = 8.5; controls.maxPolarAngle = Math.PI * 0.53; controls.minPolarAngle = 0.25;
const hemi = new THREE.HemisphereLight(0xfff2dd, 0x3a1a6a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 5); scene.add(sun);
const rim = new THREE.DirectionalLight(0xb48cff, 1.2); rim.position.set(-4, 3, -5); scene.add(rim);
const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.3, 8), new THREE.MeshLambertMaterial({color: 0x3b1d70}));
dais.position.y = -0.15; scene.add(dais);
const ringOf = R => { const g = new THREE.TorusGeometry(R, 0.05, 6, 8); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 8); return g; };
const ring = new THREE.Mesh(ringOf(3.12), new THREE.MeshBasicMaterial({color: 0xffd23f})); scene.add(ring);

// 選んだキャラの光
const glow = new THREE.Group(); glow.visible = false; scene.add(glow);
const gc = document.createElement('canvas'); gc.width = 4; gc.height = 64;
{ const g = gc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); }
const beamMat = new THREE.MeshBasicMaterial({color: 0xffd23f, map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.55});
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 2.0, 24, 1, true), beamMat); beam.position.y = 1.0; glow.add(beam);
const halo = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.52, 32), new THREE.MeshBasicMaterial({color: 0xffe27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
halo.rotation.x = -Math.PI / 2; halo.position.y = 0.02; glow.add(halo);

// お祝いの飛び散り。入った額の段階に合わせて、コイン→紙→札束→金目の物…と飛ぶものが変わる（紙はひらひら舞う）
const fx = [], FX_MAX = 70;
function fxTier(amount) { let t = 0; for (let i = 0; i <= 10; i++) if (amount >= TIERS[i].v * 3) t = i; return t; }
function fxAdd(tier, pos, vel, life) {
  if (fx.length >= FX_MAX) { const o = fx.shift(); scene.remove(o.p.o); }
  const p = makeObj(tier, lastWinner); const paper = tier === 2 || tier === 3, big = tier >= 7;
  p.o.position.copy(pos); p.o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  const sc = big ? 0.9 : 1.6; p.o.scale.setScalar(sc);
  fx.push({p, v: vel, life, life0: life, paper, sc, spin: new THREE.Vector3((Math.random() - .5) * 8, (Math.random() - .5) * 6, (Math.random() - .5) * 8), ph: Math.random() * 6});
}
function burst(x, n, amount = 1) {
  const t = fxTier(amount), k = t >= 7 ? Math.max(2, Math.ceil(n / 4)) : t >= 4 ? Math.ceil(n * 0.6) : n;
  for (let i = 0; i < k; i++) {
    const tier = t > 0 && i % 3 === 2 ? t - 1 : t, paper = tier === 2 || tier === 3;
    const a = Math.random() * Math.PI * 2, up = paper ? 2.2 + Math.random() : 2.6 + Math.random() * 1.4;
    fxAdd(tier, new THREE.Vector3(x * 0.45 + (Math.random() - .5) * .2, 0.85, .45), new THREE.Vector3(Math.cos(a) * (paper ? 1.5 : 1.1), up, Math.sin(a) * .5 + .7), paper ? 2.4 : 1.4);
  }
}
// 「〇〇の雨」：上から降らせる
function rainFx(amount) {
  const t = fxTier(amount / 10), n = t >= 7 ? 6 : t >= 4 ? 14 : 24;
  for (let i = 0; i < n; i++) {
    const tier = t > 0 && i % 3 === 2 ? t - 1 : t, paper = tier === 2 || tier === 3;
    fxAdd(tier, new THREE.Vector3((Math.random() - .5) * 4.2, 3.2 + Math.random() * 2.2, (Math.random() - .5) * 2 + .3), new THREE.Vector3((Math.random() - .5) * .4, -0.5 - Math.random(), 0), paper ? 3.4 : 2.2);
  }
}
function stepCoins(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const c = fx[i], o = c.p.o; c.life -= dt;
    if (c.paper) { // 紙は空気を受けて、左右にゆれながらゆっくり落ちる
      c.ph += dt * 5; c.v.y = Math.max(c.v.y - 4 * dt, -0.9); c.v.x *= 1 - dt * 1.2; c.v.z *= 1 - dt * 1.2;
      o.position.addScaledVector(c.v, dt); o.position.x += Math.sin(c.ph) * dt * 0.6;
      o.rotation.x = Math.sin(c.ph) * 0.9; o.rotation.z = Math.cos(c.ph * 0.8) * 0.7; o.rotation.y += dt * 2;
    } else {
      c.v.y -= 9 * dt; o.position.addScaledVector(c.v, dt);
      o.rotation.x += c.spin.x * dt; o.rotation.y += c.spin.y * dt; o.rotation.z += c.spin.z * dt;
    }
    if (o.position.y < 0.05) { o.position.y = 0.05; c.v.y *= -0.3; c.v.x *= .6; c.v.z *= .6; }
    if (c.life < .3) o.scale.setScalar(c.sc * Math.max(c.life / .3, .01));
    if (c.life <= 0) { scene.remove(o); fx.splice(i, 1); }
  }
}

// ================= 積もるお金 =================
const TIERS = [
  {name: 'コイン', v: 1, base: 100}, {name: '銀のコイン', v: 1e2, base: 10}, {name: '紙', v: 1e3, base: 10},
  {name: '上質な紙', v: 1e4, base: 10}, {name: '札束', v: 1e5, base: 10}, {name: '金目の物', v: 1e6, base: 10},
  {name: '金の延べ棒', v: 1e7, base: 10}, {name: '金庫', v: 1e8, base: 10}, {name: '宝箱', v: 1e9, base: 10},
  {name: '金の像', v: 1e10, base: 10}, {name: '王冠', v: 1e11, base: 100}, {name: '倉庫', v: 1e13, base: Infinity}];
const lam = (c, e = 0) => new THREE.MeshLambertMaterial({color: c, emissive: e});
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const billTex = tex(128, 64, (g, w, h) => { g.fillStyle = '#dfe9d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6f8f5a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#6f8f5a'; g.beginPath(); g.arc(34, 32, 13, 0, 7); g.fill(); g.font = '700 22px monospace'; g.fillText('1000', 56, 40); });
const fineTex = tex(128, 64, (g, w, h) => { g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8961e'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10);
  g.lineWidth = 1.5; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#c8961e'; g.beginPath(); g.arc(64, 32, 14, 0, 7); g.fill(); });
const sideTex = tex(16, 64, (g, w, h) => { for (let y = 0; y < h; y += 4) { g.fillStyle = y % 8 ? '#dfe9d2' : '#b9c9aa'; g.fillRect(0, y, w, 4); } });
const MAT = {copper: lam(0xd07a3c, 0x3a1600), silver: lam(0xe4ebf5, 0x2c3038), gold: lam(0xffc83a, 0x6a4300), paperSide: lam(0xdfe9d2),
  bill: new THREE.MeshLambertMaterial({map: billTex}), fine: new THREE.MeshLambertMaterial({map: fineTex, emissive: 0x2a2000}),
  stackSide: new THREE.MeshLambertMaterial({map: sideTex}), band: lam(0xf2f2f2), steel: lam(0x4a5262, 0x0a0c10), wood: lam(0x7a4a22, 0x1a0c00),
  gemR: lam(0xff3a5a, 0x5a0010), gemC: lam(0x5af0ff, 0x08404a), vase: lam(0x2a62c8, 0x08143a), glow: new THREE.MeshBasicMaterial({color: 0xffe27a})};
MAT.wall = lam(0xc9b48a, 0x1a1408); MAT.roof = lam(0xb0302a, 0x200404); MAT.door = lam(0x5a3a1e); MAT.robo = lam(0x2a2d36, 0x050608); MAT.roboTop = lam(0x8a93a6, 0x10121a);
MAT.crown = MAT.gold.clone(); MAT.crown.side = THREE.DoubleSide;
const G = {coin: new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), silver: new THREE.CylinderGeometry(0.08, 0.08, 0.026, 18),
  paper: new THREE.BoxGeometry(0.26, 0.006, 0.13), stack: new THREE.BoxGeometry(0.26, 0.07, 0.13), band: new THREE.BoxGeometry(0.05, 0.074, 0.134)};
const goldBar = (() => { const g = new THREE.BoxGeometry(0.22, 0.07, 0.1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.8); p.setZ(i, p.getZ(i) * 0.65); }
  g.computeVertexNormals(); g.translate(0, 0.035, 0); return g; })();
const GEO = {}, geo1 = (k, f) => GEO[k] || (GEO[k] = f());
const mesh = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; return m; };
function makeObj(tier, who) {
  const o = new THREE.Group(); let r = 0.07, h = 0.02;
  if (tier === 0) o.add(mesh(G.coin, MAT.copper, 0.01));
  else if (tier === 1) { o.add(mesh(G.silver, MAT.silver, 0.013)); r = 0.09; h = 0.026; }
  else if (tier === 2 || tier === 3) { const top = tier === 2 ? MAT.bill : MAT.fine; o.add(mesh(G.paper, [MAT.paperSide, MAT.paperSide, top, MAT.paperSide, MAT.paperSide, MAT.paperSide], 0.003)); r = 0.13; h = 0.006; }
  else if (tier === 4) { o.add(mesh(G.stack, [MAT.stackSide, MAT.stackSide, MAT.bill, MAT.stackSide, MAT.stackSide, MAT.stackSide], 0.035)); o.add(mesh(G.band, MAT.band, 0.035)); r = 0.13; h = 0.07; }
  else if (tier === 5) {
    const kind = Math.random() * 3 | 0;
    if (kind === 0) { const band = mesh(geo1('ring', () => new THREE.TorusGeometry(0.055, 0.014, 6, 18)), MAT.gold, 0.014); band.rotation.x = Math.PI / 2; o.add(band); o.add(mesh(geo1('ringTop', () => new THREE.CylinderGeometry(0.04, 0.04, 0.02, 18)), MAT.silver, 0.024)); r = 0.08; h = 0.035; }
    else if (kind === 1) { const gem = mesh(geo1('gem', () => new THREE.OctahedronGeometry(0.06)), Math.random() < .5 ? MAT.gemR : MAT.gemC, 0.07); gem.scale.y = 1.25; o.add(gem); r = 0.07; h = 0.14; }
    else { const pts = [[0, 0], [.05, 0], [.07, .05], [.075, .1], [.045, .16], [.035, .19], [.05, .21]].map(([x, y]) => new THREE.Vector2(x, y));
      o.add(mesh(geo1('vase', () => new THREE.LatheGeometry(pts, 14)), MAT.vase)); o.add(mesh(geo1('vaseRing', () => new THREE.TorusGeometry(0.075, 0.008, 4, 16).rotateX(Math.PI / 2)), MAT.gold, 0.1)); r = 0.08; h = 0.21; }
  } else if (tier === 6) { o.add(mesh(goldBar, MAT.gold)); r = 0.12; h = 0.07; }
  else if (tier === 7) {
    o.add(mesh(geo1('safe', () => new THREE.BoxGeometry(0.3, 0.3, 0.28)), MAT.steel, 0.15));
    const dial = mesh(geo1('dial', () => new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).rotateX(Math.PI / 2)), MAT.gold, 0.17); dial.position.z = 0.15; o.add(dial);
    const hd = mesh(geo1('handle', () => new THREE.BoxGeometry(0.02, 0.1, 0.03)), MAT.silver, 0.17); hd.position.set(0.1, 0.17, 0.15); o.add(hd); r = 0.2; h = 0.3;
  } else if (tier === 8) {
    o.add(mesh(geo1('chest', () => new THREE.BoxGeometry(0.34, 0.16, 0.22)), MAT.wood, 0.08));
    const lid = mesh(geo1('lid', () => new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), MAT.wood, 0.16); lid.rotation.x = -0.5; lid.position.z = -0.05; o.add(lid);
    for (const x of [-0.12, 0.12]) { const b = mesh(geo1('strap', () => new THREE.BoxGeometry(0.03, 0.165, 0.225)), MAT.gold, 0.08); b.position.x = x; o.add(b); }
    o.add(mesh(geo1('shine', () => new THREE.BoxGeometry(0.3, 0.02, 0.18)), MAT.glow, 0.16)); r = 0.22; h = 0.2;
  } else if (tier === 9) {
    o.add(mesh(geo1('base', () => new THREE.BoxGeometry(0.22, 0.06, 0.22)), MAT.steel, 0.03));
    const src = chars[who] || chars.jan, st = src.root.clone(true), drop = [];
    st.traverse(n => { if (n.isMesh) { if (n.userData.key) drop.push(n); else n.material = MAT.gold; } }); drop.forEach(n => n.parent.remove(n));
    st.position.set(0, 0.06, 0); st.rotation.set(0, 0, 0); st.scale.setScalar(0.28); o.add(st); r = 0.16; h = 0.56;
  } else if (tier === 11) {
    o.add(mesh(geo1('wh', () => new THREE.BoxGeometry(0.56, 0.32, 0.42)), MAT.wall, 0.16));
    const roof = mesh(geo1('whRoof', () => new THREE.CylinderGeometry(0.25, 0.25, 0.6, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 6)), MAT.roof, 0.36); roof.scale.set(1, 0.55, 1); o.add(roof);
    const door = mesh(geo1('whDoor', () => new THREE.BoxGeometry(0.2, 0.22, 0.02)), MAT.door, 0.11); door.position.z = 0.215; o.add(door);
    const sign = mesh(geo1('whSign', () => new THREE.BoxGeometry(0.16, 0.05, 0.02)), MAT.gold, 0.27); sign.position.z = 0.215; o.add(sign);
    r = 0.34; h = 0.46;
  } else {
    o.add(mesh(geo1('crown', () => new THREE.CylinderGeometry(0.1, 0.1, 0.06, 20, 1, true)), MAT.crown, 0.03));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = mesh(geo1('spike', () => new THREE.ConeGeometry(0.025, 0.07, 6)), MAT.gold, 0.095); s.position.x = Math.cos(a) * 0.09; s.position.z = Math.sin(a) * 0.09; o.add(s);
      const gm = mesh(geo1('gem2', () => new THREE.OctahedronGeometry(0.014)), i % 2 ? MAT.gemR : MAT.gemC, 0.04); gm.position.x = Math.cos(a) * 0.102; gm.position.z = Math.sin(a) * 0.102; o.add(gm); }
    r = 0.12; h = 0.13;
  }
  scene.add(o); return {tier, o, r, h, x: 0, z: 0, y: 0, ty: 0, state: 'rest', yaw: Math.random() * Math.PI * 2};
}
// 床の高さ表。黄色の枠の内側いっぱいに落とす
let PILE_R = 2.62; const HX0 = -5.4, CELL = 0.05, NX = 216, hmap = new Float32Array(NX * NX);
function cells(x, z, r, fn) {
  const i0 = Math.max(0, Math.floor((x - r - HX0) / CELL)), i1 = Math.min(NX - 1, Math.floor((x + r - HX0) / CELL));
  const k0 = Math.max(0, Math.floor((z - r - HX0) / CELL)), k1 = Math.min(NX - 1, Math.floor((z + r - HX0) / CELL));
  for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const cx = HX0 + (i + .5) * CELL - x, cz = HX0 + (k + .5) * CELL - z; if (cx * cx + cz * cz <= r * r) fn(i + k * NX); }
}
function reserve(p) { let top = 0; cells(p.x, p.z, p.r * 0.8, j => { top = Math.max(top, hmap[j]); }); cells(p.x, p.z, p.r * 0.8, j => { hmap[j] = top + p.h; }); p.ty = top; return top; }
// 二人のまわりと、二人の前（カメラとのあいだ）には大きな物を置かない。記念像の足元も空ける
const nearChar = (x, z, r) => Math.hypot(x + 0.62, z) < 0.46 + r || Math.hypot(x - 0.62, z) < 0.46 + r;
const inFront = (x, z) => Math.abs(x) < 1.3 && z > -0.5 && z < 1.3;
const nearBig = (x, z, r) => BIG.some((_, k) => k < 3 && Math.hypot(x - bigPos(k).x, z - bigPos(k).z) < 0.6 + r);
function spot(r = 0.07, tier = 0) {
  let alt = null;
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * (PILE_R - r), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (nearChar(x, z, r) || nearBig(x, z, r) || nearOrn(x, z, r)) continue;
    if (tier >= 2 && inFront(x, z)) { alt ||= {x, z}; continue; }
    return {x, z};
  }
  return alt || {x: (PILE_R - r) * 0.7, z: -(PILE_R - r) * 0.7};
}
const pile = [];
const counts = () => TIERS.map((_, i) => pile.filter(p => p.tier === i).length);
// 王冠は舞台に置ける数に上限を作る（それ以上は数字だけ増える）
const CROWN_MAX = 200, TOP = 10;
function split(n, soko = ul('soko')) { const out = []; let rest = n; for (let i = TIERS.length - 1; i >= 0; i--) { const c = Math.min(Math.floor(rest / TIERS[i].v), i === 11 ? soko : Infinity); rest -= c * TIERS[i].v; out[i] = c; } out[TOP] = Math.min(out[TOP], CROWN_MAX); return out; }
// 増えた額を段階ごとの数に分け、勝った方の手元から飛ばす
function spill(gain, from, who) {
  if (S.money >= MAX_J) { const over = S.money - MAX_J; S.money = MAX_J; gain = Math.max(0, gain - over); if (!maxHit) hitMax(); }
  // 王冠が上限まで並んだら、舞台はそれ以上増やさない（数字だけ増える。後で物置・ステージを広げて置けるようにする）
  if (gather) return;
  const crowns = pile.filter(p => p.tier === TOP && p.state !== 'gone').length; if (crowns >= CROWN_MAX) return;
  const out = split(gain, 0); out[TOP] = Math.min(out[TOP], CROWN_MAX - crowns); let k = 0; const total = out.reduce((a, b) => a + b, 0), gap = Math.min(0.025, 0.7 / Math.max(total, 1));
  out.forEach((n, tier) => { for (let j = 0; j < n; j++) {
    const p = makeObj(tier, who), s = spot(p.r, tier);
    p.x = s.x; p.z = s.z; reserve(p); p.state = 'wait'; p.wait = k++ * gap; p.o.visible = false; p.from = from; pile.push(p);
  } });
}
// セーブから舞台を組み立て直す（飛ばさずに置く）
function rebuild() {
  for (const p of pile) scene.remove(p.o); pile.length = 0; hmap.fill(0); merging = null; gather = null; roomba.bag = 0;
  bigN = Math.floor(S.money / BIG[0].v); renderBigs(-1);
  split(pileMoney()).forEach((n, tier) => { for (let j = 0; j < n; j++) {
    const p = makeObj(tier, 'jan'), s = spot(p.r, tier); p.x = s.x; p.z = s.z; reserve(p); p.y = p.ty;
    p.o.position.set(p.x, p.y, p.z); p.o.rotation.set((Math.random() - .5) * 0.25, p.yaw, (Math.random() - .5) * 0.25); pile.push(p);
  } });
}
function launch(p) {
  p.state = 'fly'; p.o.visible = true; p.T = reduce ? 0.2 : 0.55 + Math.random() * 0.3 + Math.hypot(p.x, p.z) * 0.08; p.t = 0;
  p.p0 = new THREE.Vector3(p.from * 0.45 + (Math.random() - .5) * .15, 0.85, 0.45);
  p.o.position.copy(p.p0); p.o.scale.setScalar(1);
}
let merging = null, lastWinner = 'jan';
function tryMerge() {
  if (merging || gather) return;
  const rest = pile.filter(p => p.state === 'rest'), i = TIERS.findIndex((T, t) => rest.filter(p => p.tier === t).length >= T.base && !(t === TOP - 1 && pile.filter(p => p.tier === TOP).length >= CROWN_MAX) && !(t === TOP && pile.filter(p => p.tier === 11).length >= ul('soko'))); if (i < 0) return;
  const group = rest.filter(p => p.tier === i).sort((a, b) => b.y - a.y).slice(0, TIERS[i].base);
  // 集まる場所：いちばん近い所（最初の近さで見える足元）
  const m = new THREE.Vector3(0, 0, 0.35); m.y = Math.max(...group.map(p => p.y)) + 0.5;
  group.forEach(p => { p.state = 'merge'; p.start = p.o.position.clone(); p.delay = Math.random() * 0.15; });
  restack(); merging = {group, m, t: 0, tier: i + 1};
}
function restack() { hmap.fill(0); pile.filter(p => ['rest', 'drop', 'fly', 'wait'].includes(p.state)).sort((a, b) => a.ty - b.ty).forEach(p => reserve(p)); }
function finishMerge() {
  const {group, m, tier} = merging; merging = null;
  for (const p of group) { scene.remove(p.o); pile.splice(pile.indexOf(p), 1); }
  const n = makeObj(tier, lastWinner), sp = spot(n.r, tier); n.x = sp.x; n.z = sp.z; n.cx = m.x; n.cz = m.z;
  reserve(n); n.state = 'drop'; n.y = m.y; n.pop = 0; n.o.position.set(m.x, m.y, m.z); n.o.rotation.set(0, n.yaw, 0); pile.push(n);
  sfx('merge'); topTier();
}
function stepPile(dt) {
  for (const p of pile) {
    if (p.state === 'gath') continue;
    if (p.state === 'wait') { p.wait -= dt; if (p.wait <= 0) launch(p); continue; }
    if (p.state === 'gone') { p.g += dt * 3; p.o.scale.setScalar(Math.max(1 - p.g, 0.01)); p.o.position.y += dt * 0.6; p.o.rotation.y += dt * 8; if (p.g >= 1) { scene.remove(p.o); p.dead = true; } continue; }
    if (p.state === 'fly') {
      p.t += dt; const u = Math.min(p.t / p.T, 1);
      p.o.position.set(p.p0.x + (p.x - p.p0.x) * u, p.p0.y + (p.ty - p.p0.y) * u + Math.sin(u * Math.PI) * (0.9 + Math.hypot(p.x, p.z) * 0.25), p.p0.z + (p.z - p.p0.z) * u);
      p.o.rotation.set(u * 12, u * 6 + p.yaw, 0);
      if (u >= 1) { p.state = 'rest'; p.y = p.ty; p.o.rotation.set((Math.random() - .5) * 0.25, p.yaw, (Math.random() - .5) * 0.25); }
    } else if (p.state === 'drop') {
      p.pop = Math.min(1, p.pop + dt * 4); p.o.scale.setScalar(0.3 + 0.7 * p.pop + Math.sin(p.pop * Math.PI) * 0.4);
      if (p.pop >= 1) { const k = Math.min(1, dt * 7); p.y += (p.ty - p.y) * k; p.cx += (p.x - p.cx) * k; p.cz += (p.z - p.cz) * k;
        if (Math.abs(p.y - p.ty) < 0.003 && Math.abs(p.x - p.cx) + Math.abs(p.z - p.cz) < 0.005) { p.y = p.ty; p.state = 'rest'; } }
    } else if (p.state === 'rest') p.y += (p.ty - p.y) * Math.min(1, dt * 10);
    if (p.state === 'rest') p.o.position.set(p.x, p.y, p.z); else if (p.state === 'drop') p.o.position.set(p.cx, p.y, p.cz);
  }
  if (pile.some(p => p.dead)) { for (let i = pile.length - 1; i >= 0; i--) if (pile[i].dead) pile.splice(i, 1); }
  if (merging) {
    merging.t += dt; const dur = reduce ? 0.15 : 0.7;
    for (const p of merging.group) { const u = Math.min(Math.max((merging.t - p.delay) / (dur - 0.15), 0), 1), e = u * u * (3 - 2 * u);
      p.o.position.lerpVectors(p.start, merging.m, e); p.o.position.y += Math.sin(e * Math.PI) * 0.4; p.o.rotation.y += dt * 10; p.o.scale.setScalar(1 - 0.7 * e); }
    if (merging.t >= dur) finishMerge();
  }
  if (gather) {
    gather.t += dt; const dur = reduce ? 0.3 : 1.5;
    for (const p of gather.g) { const u = Math.min(Math.max((gather.t - p.delay) / (dur - 0.55), 0), 1), e = u * u * (3 - 2 * u);
      p.o.position.lerpVectors(p.start, gather.m, e); p.o.position.y += Math.sin(e * Math.PI) * 0.9; p.o.rotation.y += dt * 12; p.o.scale.setScalar(Math.max(0.05, 1 - 0.95 * e)); }
    if (gather.t >= dur) finishGather();
  }
  checkBig();
  tryMerge();
}

// ================= 広場の広さ・ルンバ（裏ショップ） =================
function applyWide() {
  PILE_R = 2.62 + 0.5 * ul('wide'); const k = (PILE_R + 0.48) / 3.1;
  dais.scale.set(k, 1, k); ring.geometry.dispose(); ring.geometry = ringOf(3.12 * k); applyDesign();
  controls.maxDistance = 8.5 + 1.7 * ul('wide');
}
const surf = (x, z, r) => { let t = 0; cells(x, z, r, j => { t = Math.max(t, hmap[j]); }); return t; };
const roomba = {o: null, bag: 0, x: 0.9, z: 1.2, y: 0, a: 0, tx: 0, tz: 0, t: 0};
function stepRoomba(dt) {
  const L = ul('roomba');
  if (!L) { if (roomba.o) roomba.o.visible = false; return; }
  if (!roomba.o) {
    const o = new THREE.Group(); o.add(mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.06, 24), MAT.robo, 0.03)); o.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 24), MAT.roboTop, 0.066));
    const eye = mesh(new THREE.BoxGeometry(0.08, 0.02, 0.03), new THREE.MeshBasicMaterial({color: 0x46ff9a}), 0.05); eye.position.z = 0.19; o.add(eye);
    o.scale.setScalar(1.3); scene.add(o); roomba.o = o; const s = spot(0.3); roomba.tx = s.x; roomba.tz = s.z;
  }
  const R = roomba; R.o.visible = true;
  let dx = R.tx - R.x, dz = R.tz - R.z, d = Math.hypot(dx, dz);
  if (d < 0.08) { const s = spot(0.3); R.tx = s.x; R.tz = s.z; dx = R.tx - R.x; dz = R.tz - R.z; d = Math.hypot(dx, dz) || 1; }
  const want = Math.atan2(dx, dz); let da = want - R.a; da = Math.atan2(Math.sin(da), Math.cos(da)); R.a += da * Math.min(1, dt * 4);
  const v = (0.35 + 0.12 * L) * dt; R.x += Math.sin(R.a) * v; R.z += Math.cos(R.a) * v;
  const rr = Math.hypot(R.x, R.z), lim = PILE_R - 0.25; if (rr > lim) { R.x *= lim / rr; R.z *= lim / rr; }
  R.y += (surf(R.x, R.z, 0.22) - R.y) * Math.min(1, dt * 6);
  R.o.position.set(R.x, R.y, R.z); R.o.rotation.y = R.a;
  R.t += dt; if (R.t < 0.7 / L) return; R.t = 0;
  // 近くの小銭（コイン・銀のコイン）を吸い込む。吸った額は袋にためて、1000Jごとに紙にして置く（舞台の物＋袋＝所持金のまま）
  const near = pile.filter(p => p.state === 'rest' && p.tier <= 1 && Math.hypot(p.x - R.x, p.z - R.z) < 0.32).sort((a, b) => b.ty - a.ty).slice(0, 1 + L);
  if (!near.length) return;
  for (const p of near) { R.bag += TIERS[p.tier].v; p.state = 'gone'; p.g = 0; }
  restack(); sfx('suck');
  if (R.bag >= 1e3) { const n = Math.floor(R.bag / 1e3); R.bag -= n * 1e3;
    for (let i = 0; i < n; i++) { const q = makeObj(2, lastWinner); q.x = R.x + (Math.random() - .5) * 0.3; q.z = R.z + (Math.random() - .5) * 0.3; q.cx = R.x; q.cz = R.z;
      reserve(q); q.state = 'drop'; q.pop = 0; q.y = R.y + 0.2; q.o.position.set(R.x, q.y, R.z); q.o.rotation.set(0, q.yaw, 0); pile.push(q); } }
}

// ================= キャラ =================
const HANDS = ['rock', 'scissors', 'paper'], NAME = {jan: 'ジャン', mane: 'マネ'};
const ONCE = ['saisho', 'jan', 'ken', 'pon', 'lose'];
const chars = {}, spots = {jan: {x: -0.62, yaw: 1.2}, mane: {x: 0.62, yaw: -1.2}};
const loader = new GLTFLoader();
// 両手のときは写した手にも同じ手を出させる
function setHand(c, h) { c.root.traverse(o => { if (o.name.startsWith('hand_') && HANDS.includes(o.name.slice(5))) o.visible = o.name === 'hand_' + h; }); }
function play(c, name, fade = 0.08, from = 0) {
  const a = c.actions[name]; if (!a) return;
  if (c.current && c.current !== a) c.current.fadeOut(fade);
  a.reset(); a.time = from; a.setEffectiveWeight(1).fadeIn(fade).play(); c.current = a;
}
function load(key) {
  return import('./' + key + '.js').then(m => {
    const bin = Uint8Array.from(atob(m.default), ch => ch.charCodeAt(0)).buffer;
    return new Promise((res, rej) => loader.parse(bin, '', g => {
      const root = g.scene, mats = [];
      root.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshLambertMaterial({map: o.material.map}); mats.push(o.material); } });
      const mixer = new THREE.AnimationMixer(root), actions = {};
      for (const clip of g.animations) { const a = mixer.clipAction(clip); if (ONCE.includes(clip.name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } actions[clip.name] = a; }
      const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.8, 1.1), new THREE.MeshBasicMaterial({visible: false}));
      hit.position.y = 0.8; hit.userData.key = key; root.add(hit);
      const c = {key, root, mixer, actions, mats, hit, current: null};
      root.position.x = spots[key].x; root.rotation.y = spots[key].yaw;
      scene.add(root); setHand(c, 'rock'); play(c, 'idle', 0); res(c);
    }, rej));
  });
}

// ================= 音（その場で合成する短い音） =================
let ac = null;
function unlockAudio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); }
addEventListener('pointerdown', unlockAudio, {passive: true});
function tone(f, t0, dur, type = 'square', vol = 0.06, slide = 0) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
// クエストを開いている間は、じゃんけん側の音は鳴らさない（クエストの音だけ）
let Q = null;
function sfx(k, fromQuest) {
  if (!S.sound || !ac || ac.state !== 'running') return;
  if (!fromQuest && Q && Q.isOpen()) return;
  if (k === 'call') tone(520, 0, 0.07, 'square', 0.035);
  else if (k === 'pon') { tone(780, 0, 0.1, 'square', 0.05); tone(1170, 0.04, 0.08, 'square', 0.03); }
  else if (k === 'aiko') tone(440, 0, 0.12, 'triangle', 0.06, 1.3);
  else if (k === 'win') [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.14, 'square', 0.045));
  else if (k === 'lose') { tone(392, 0, 0.16, 'triangle', 0.07, 0.8); tone(294, 0.15, 0.25, 'triangle', 0.07, 0.8); }
  else if (k === 'coin') { tone(1900 + Math.random() * 300, 0, 0.06, 'sine', 0.04); tone(2600, 0.03, 0.08, 'sine', 0.03); }
  else if (k === 'merge') [660, 880, 1320].forEach((f, i) => tone(f, i * 0.05, 0.12, 'triangle', 0.06));
  else if (k === 'buy') { tone(1046, 0, 0.08, 'square', 0.04); tone(1568, 0.07, 0.14, 'square', 0.04); }
  else if (k === 'tap') tone(660, 0, 0.05, 'triangle', 0.05);
  else if (k === 'suck') tone(300, 0, 0.12, 'sine', 0.025, 2.2);
}

// ================= 画面 =================
let shown = S.money;
function hud(bump) {
  checkDesignOpen();
  const cap = capTotal(), chip = $('multChip');
  $('mult').textContent = '×' + (Math.round(S.mult * 100) % 10 ? S.mult.toFixed(2) : S.mult.toFixed(1));
  // ×1.0のときは小さいまま、連勝中は連勝数に合わせて大きく
  const hot = S.streak > 0; chip.classList.toggle('hot', hot); chip.classList.toggle('max', hot && S.mult >= cap);
  chip.style.fontSize = hot ? Math.min(19 + 5 + S.streak * 2.5, 38) + 'px' : '';
  chip.style.padding = hot ? '8px 14px' : '';
  if (bump) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
  $('streak').textContent = S.streak ? `${S.streak}連勝中` + (S.mult >= cap ? '・上限' : '') : (S.best ? `最高 ${S.best}連勝` : '');
  const ak = aiko, ac2 = $('aikoChip'); ac2.hidden = !ak; if (ak) ac2.textContent = `あいこ ×${aikoMul()}`;
  shopBadge();
}
function topTier() { const c = counts(); let t = -1; c.forEach((n, i) => { if (n) t = i; }); const bk = [3, 2, 1, 0].find(k => bigCount(S.money, k) > 0); $('topTier').textContent = bk !== undefined ? `いちばん上：${BIG[bk].name}` : t >= 0 ? `いちばん上：${TIERS[t].name}` : ''; }
// 買えるかどうかは、画面に出ているお金で決める（数字が数え上がるのと、ボタンが押せるようになるのを合わせる）
const have = () => Math.min(S.money, Math.floor(shown));
let haveWas = -1;
function stepMoney(dt) {
  if (shown !== S.money) { const d = S.money - shown; shown += Math.abs(d) < 1 ? d : d * Math.min(1, dt * 8); if (Math.abs(S.money - shown) < 0.5) shown = S.money; $('money').textContent = fmt(shown); }
  const h = have(); if (h !== haveWas) { haveWas = h; shopBadge(); syncShop(); }
}
function syncShop() {
  if (!$('shop').classList.contains('on')) return; const h = have();
  $('shopList').querySelectorAll('.buy[data-p]').forEach(b => { b.disabled = h < +b.dataset.p; });
}
// 増えた額をお財布の下にポップで出し、金額を弾ませる
// 入った額は J の下に、じゃんけん1回ごとに出す（あいこを挟んだ分はその回に足す）。連勝中は次の回まで出しっぱなし
let plusSum = 0, plusNew = true, plusHide = 0;
function gainPop(n, solo) {
  if (n <= 0 || (S.money >= MAX_J && maxShown)) return; if (S.money >= MAX_J) maxShown = true;
  const e = $('plus'), keep = S.streak > 0;
  if (!(solo && keep && e.classList.contains('on'))) {
    if (solo || plusNew) plusSum = 0; plusNew = !!solo; plusSum += n;
    e.textContent = '+' + fmt(plusSum) + 'J'; e.classList.remove('pop'); e.classList.add('on'); e.classList.toggle('big', plusSum >= uv('prize') * 4);
    void e.offsetWidth; e.classList.add('pop');
    clearTimeout(plusHide); if (solo || !keep) plusHide = setTimeout(() => e.classList.remove('on', 'pop'), 2600);
  }
  const num = document.querySelector('.wallet .num'); num.classList.remove('pulse', 'big'); void num.offsetWidth;
  num.classList.add('pulse'); if (n >= uv('prize') * 4) num.classList.add('big');
}
// ================= 振動 =================
// Android などは navigator.vibrate。iPhone のブラウザは振動を出せないので、iOS 18 以降のスイッチの手ごたえで代用する
let buzzT = 0;
function buzz(kind = 'tap') {
  if (!S.vib) return; const now = performance.now(); if (now - buzzT < 90) return; buzzT = now;
  const pat = {tap: 12, win: [18, 40, 18], big: [30, 50, 30, 50, 40], coin: 10}[kind] || 12;
  if (navigator.vibrate) { try { navigator.vibrate(pat); } catch (e) {} return; }
  const l = $('hapL'); if (!l) return; const n = Array.isArray(pat) ? Math.ceil(pat.length / 2) : 1;
  for (let i = 0; i < n; i++) setTimeout(() => l.click(), i * 90);
}
function say(t) { const e = $('call'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; if (!reduce && t) e.classList.add('pop'); }
function stamp(kind, big, small) {
  const e = $('stamp'); e.className = 'stamp ' + kind; e.querySelector('b').textContent = big; e.querySelector('small').textContent = small || '';
  void e.offsetWidth; e.classList.add('go');
}
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function choose(k) {
  if (S.pick === k && $('handJ').classList.contains('sel') + $('handM').classList.contains('sel')) return;
  S.pick = k; sfx('tap');
  $('handJ').classList.toggle('sel', k === 'jan'); $('handM').classList.toggle('sel', k === 'mane');
  glow.visible = true; glow.position.x = spots[k].x;
  charGlow();
  $('handJ').setAttribute('aria-pressed', k === 'jan'); $('handM').setAttribute('aria-pressed', k === 'mane');
  if (S.tut === 0) { S.tut = 1; coach(null); }
  save();
}
function setTend(t, quiet) {
  // 選ばれている札をもう一度押すと外れて「バランス型」（どの手も同じくらい）に戻る
  if (!TEND[t]) t = 'bal'; else if (!quiet && t === S.tend) t = 'bal';
  S.tend = t;
  document.querySelectorAll('#tend button').forEach(b => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('tendNow').textContent = t === 'bal' ? 'バランス型' : '選んだ方の出し方';
  if (!quiet) { toast(t === 'bal' ? 'バランス型に戻しました。どの手も同じくらい出します' : `選んだキャラが${TEND[t]}で出すようになります`); sfx('tap'); save(); }
}
const HAND_UI = {rock: ['✊', 'グー'], scissors: ['✌️', 'チョキ'], paper: ['🖐️', 'パー']};
function cards(hj, hm, win) {
  [['handJ', hj, 'jan'], ['handM', hm, 'mane']].forEach(([id, h, key]) => {
    const e = $(id); e.classList.remove('win', 'lose');
    if (!h) { e.classList.add('wait'); e.classList.remove('show'); e.querySelector('.ic').textContent = '✊'; e.querySelector('.lb').textContent = '？'; return; }
    if (win === undefined) { e.classList.remove('wait', 'show'); void e.offsetWidth; e.classList.add('show'); e.querySelector('.ic').textContent = HAND_UI[h][0]; e.querySelector('.lb').textContent = HAND_UI[h][1]; }
    else if (win) e.classList.add(win === key ? 'win' : 'lose');
  });
}
function setHandsUI() { $('hands').hidden = !S.handsUI; $('handsState').textContent = S.handsUI ? '表示' : '非表示'; resize(); }
function beats(a, b) { return (a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'paper') || (a === 'paper' && b === 'rock'); }

// ================= 1回のじゃんけん =================
let steps = [], roundT = 0, aiko = 0;
const aikoMul = () => Math.round((1 + aiko * uv('aikoUp')) * 10) / 10;
function round() {
  const both = [chars.jan, chars.mane], k = uv('speed'), skip = S.up.call;
  for (const c of both) c.mixer.timeScale = 1 / k;
  let t = 0; steps = []; roundT = 0; aiko = 0; plusNew = true; hud(); cards();
  const at = (s, fn) => { steps.push({s, fn}); steps.sort((a, b) => a.s - b.s); };
  if (skip === 0) {
    at(0, () => { say('最初は'); sfx('call'); both.forEach(c => { setHand(c, 'rock'); play(c, 'saisho', 0.15); }); });
    at(0.45 * k, () => { say('グー'); sfx('call'); }); t = 0.9 * k;
  } else if (skip === 1) {
    at(0, () => { say('グー'); sfx('call'); both.forEach(c => { setHand(c, 'rock'); play(c, 'saisho', 0.15, 0.45); }); }); t = 0.45 * k;
  } else at(0, () => both.forEach(c => setHand(c, 'rock')));
  // 掛け声は5段階で短くなり、最後は「ショ」の一声だけになる
  if (skip <= 2) { at(t, () => { say('ジャン'); sfx('call'); both.forEach(c => play(c, 'jan', skip === 2 ? 0.12 : 0.06)); }); t += 0.4 * k; }
  if (skip <= 3) { at(t, () => { say('ケン'); sfx('call'); both.forEach(c => play(c, 'ken', skip === 3 ? 0.12 : 0.08)); }); t += 0.4 * k; }
  else { at(0, () => both.forEach(c => play(c, 'ken', 0.1))); t = (skip === 5 ? 0.18 : 0.3) * k; }
  let myPick = null;
  const throwAt = (s, word, first) => {
    let hj, hm;
    at(s, () => {
      if (first) myPick = S.pick;
      hj = HANDS[Math.random() * 3 | 0]; hm = HANDS[Math.random() * 3 | 0];
      // 選んだ方は得意の手を出しやすい（相手はふつう）
      if (myPick) { const t = S.tend === 'bal' ? HANDS[Math.random() * 3 | 0] : Math.random() < uv('tendRate') ? S.tend : HANDS.filter(h => h !== S.tend)[Math.random() * 2 | 0]; if (myPick === 'jan') hj = t; else hm = t; }
      // 勝ちっぱなしチケット中は、選んだ方の手に負ける手を相手が出す
      if (myPick && winT > 0) { const mh = myPick === 'jan' ? hj : hm, lo = {rock: 'scissors', scissors: 'paper', paper: 'rock'}[mh]; if (myPick === 'jan') hm = lo; else hj = lo; }
      say(word); sfx('pon'); setHand(chars.jan, hj); setHand(chars.mane, hm); both.forEach(c => play(c, 'pon', 0.05)); cards(hj, hm);
    });
    at(s + 0.35 * k, () => settle(s + 0.35 * k, hj, hm));
  };
  const settle = (s, hj, hm) => {
    // ファイトマネーは、どちらかを選んでいるときだけ入る
    const fight = myPick ? Math.floor(uv('fight') * uv('fightMul') * (hj === hm ? uv('aikoFight') : 1)) : 0; if (fight) { S.money += fight; spill(fight, 0, 'jan'); }
    if (myPick && Math.random() < uv('rain')) { const r = uv('prize') * 10; S.money += r; spill(r, 0, myPick); gainPop(r, true); rainFx(r); toast(TIERS[fxTier(r / 10)].name + 'の雨！ +' + fmt(r) + 'J'); }
    if (hj === hm) {
      aiko++; hud(true); sfx('aiko'); gainPop(fight);
      at(s + 0.15 * k, () => { say('あいこで'); both.forEach(c => play(c, 'ken')); cards(); });
      throwAt(s + 0.55 * k, 'しょ'); return;
    }
    const win = beats(hj, hm) ? 'jan' : 'mane', lose = win === 'jan' ? 'mane' : 'jan'; lastWinner = win;
    play(chars[win], 'win', 0.1); play(chars[lose], 'lose', 0.1); cards(hj, hm, win);
    const am = aikoMul(), mine = myPick === 'jan' ? hj : hm;
    if (!myPick) { say(''); burst(spots[win].x, 6, uv('prize')); }
    else if (myPick === win) {
      S.streak++; S.best = Math.max(S.best, S.streak);
      const crit = Math.random() < uv('crit'), tendB = mine === S.tend ? uv('tendBonus') : 1, ten = S.streak % 10 === 0 ? uv('streak10') : 1;
      const hmul = handMul(), prize = Math.floor(uv('prize') * uv('prizeMul') * S.mult * am * tendB * ten * hmul * (crit ? uv('critMul') : 1));
      S.money += prize;
      S.mult = Math.min(capTotal(), Math.round((S.mult + uv('growth')) * 100) / 100);
      spill(prize, spots[win].x, win); burst(spots[win].x, Math.min(18, 8 + S.streak * 2), prize);
      const sub = [hmul > 1 ? (hmul > 2 ? `ロボの手×${hmul}` : '両手×2') : '', am > 1 ? `あいこ×${am}` : '', ten > 1 ? `10連勝×${ten}` : '', tendB > 1 ? `得意の手×${Math.round(tendB * 10) / 10}` : ''].filter(Boolean).join('・');
      say(''); stamp('win', crit ? '大当たり！' : '当たり！', sub); gainPop(prize + fight); sfx('win'); buzz(crit || ten > 1 ? 'big' : 'win'); setTimeout(() => sfx('coin'), 250);
    } else {
      burst(spots[win].x, 6, fight);
      const had = S.streak; S.streak = 0; S.mult = Math.max(1, Math.round((1 + (S.mult - 1) * uv('keep')) * 10) / 10);
      const ins = Math.floor(uv('prize') * uv('insure')); if (ins) { S.money += ins; spill(ins, 0, myPick); }
      say(''); stamp('lose', 'はずれ', had >= 2 ? `${had}連勝でストップ` : ''); gainPop(fight + ins); sfx('lose');
    }
    if (myPick) S.rounds++; aiko = 0; hud(true); save(); tutorialAfterRound(myPick);
    at(s + 1.4 * k * uv('tempo'), () => { say(''); round(); });
  };
  throwAt(t, skip === 5 ? 'ショ' : 'ポン', true);
}

// ================= ショップ =================
function shopBadge() {
  const n = UP.filter((u, i) => i < S.open && lv(u.k) < capLv(u) && have() >= u.price(lv(u.k)) && !(u.k === 'hero' && !lv('hero') && heroLeft())).length + (S.open < UP.length && have() >= unlockPrice(S.open) ? 1 : 0);
  const b = $('shopBadge'); b.textContent = n; b.classList.toggle('on', n > 0);
  if (S.tut === 2 && n > 0) { S.tut = 3; coach('ショップで強くなれる物が買えます。<b>ショップ</b>を開いてみましょう', $('shopBtn'), true); } }
let shopTab = 'main';
function renderShop() {
  $('tabUra').hidden = !uraOpen(); if (!uraOpen()) shopTab = 'main';
  $('tabMain').classList.toggle('on', shopTab === 'main'); $('tabUra').classList.toggle('on', shopTab === 'ura'); $('tabMain').setAttribute('aria-selected', shopTab === 'main'); $('tabUra').setAttribute('aria-selected', shopTab === 'ura');
  if (shopTab === 'ura') return renderUra();
  const h = have();
  // 解放ずみ＋その下に鍵付きを10個
  $('shopList').innerHTML = UP.slice(0, Math.min(UP.length, S.open + 10)).map((u, i) => {
    const l = lv(u.k);
    if (i >= S.open) {
      const top = i === S.open, p = unlockPrice(i);
      return `<div class="row locked${top ? ' next' : ''}" data-k="${u.k}"><div><h3>${top ? u.name : '？？？'}<span>${top ? u.hint : '上を解放すると開きます'}</span></h3><p>${top ? '鍵がかかっています' : ''}</p></div>` +
        (top ? `<button class="buy unlock" data-u="${i}" data-p="${p}" ${h < p ? 'disabled' : ''} aria-label="${u.name}を${fmt(p)}Jで解放する"><small>解放</small>${fmt(p)}J</button>` : `<button class="buy" disabled aria-label="まだ解放できません">🔒</button>`) + '</div>';
    }
    if (u.k === 'hero' && !l) { // まだクエストに行けない。上の19個を1回ずつ買うと押せる
      const left = heroLeft(), p = u.price(0);
      return `<div class="row quest" data-k="hero"><div><h3>クエスト解放</h3><p>クエストに行けるようになります</p></div>` +
        `<button class="buy${left ? ' max' : ''}" data-k="hero"${left ? '' : ` data-p="${p}"`} ${left || h < p ? 'disabled' : ''} aria-label="クエストを${fmt(p)}Jで解放する">${left ? `あと${left}個` : fmt(p) + 'J'}</button></div>`;
    }
    const max = l >= u.max, cap = capLv(u), capped = !max && l >= cap, now = u.show(u.val(l)), next = max ? '' : u.show(u.val(l + 1)), p = max ? 0 : u.price(l);
    const capLine = capped ? `<p class="cap">強化の合計Lv${capNeed(u) + others(u) + l}で解放</p>` : '';
    return `<div class="row${capped ? ' capped' : ''}" data-k="${u.k}"><div><h3>${u.name}<span>Lv${l}/${max ? u.max : cap}</span></h3><p>${u.hint}：${max ? `<b>${now}</b>（最大）` : `${now} → <b>${next}</b>`}</p>${capLine}</div>` +
      `<button class="buy${max || capped ? ' max' : ''}" data-k="${u.k}"${max || capped ? '' : ` data-p="${p}"`} ${max || capped || h < p ? 'disabled' : ''} aria-label="${u.name}を${fmt(p)}Jで買う">${max ? '最大' : capped ? '上限' : fmt(p) + 'J'}</button></div>`;
  }).join('');
}
function renderUra() {
  const h = have();
  $('shopList').innerHTML = URA.map(u => {
    const l = ul(u.k), max = l >= u.max, need = u.need && !ul(u.need), p = max ? 0 : u.price(l);
    if (need) return `<div class="row locked" data-ura="${u.k}"><div><h3>？？？</h3><p></p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (u.k === 'auto' && l) { const on = !S.autoOff, nx = AUTO_LV[autoLv() + 1];
      return `<div class="row ura auto${on ? ' on' : ''}" data-ura="auto"><div><h3>自動購入<span>${autoLine()}</span></h3><p>${nx ? `デザイン${dzCount()}/${nx.d}個で次へ` : 'デザインで最大'}</p></div>` +
        `<button class="buy ${on ? 'use' : 'use2'}" data-auto="1" aria-pressed="${on}" aria-label="自動購入を${on ? '止める' : '動かす'}">${on ? 'ON' : 'OFF'}</button></div>`; }
    return `<div class="row ura" data-ura="${u.k}"><div><h3>${u.name}${u.max > 1 ? `<span>Lv${l}/${u.max}</span>` : ''}</h3><p>${u.hint}：${max ? `<b>${u.show(l)}</b>` : `${u.show(l)} → <b>${u.show(l + 1)}</b>`}</p></div>` +
      `<button class="buy${max ? ' max' : ''}" data-uk="${u.k}"${max ? '' : ` data-p="${p}"`} ${max || h < p ? 'disabled' : ''} aria-label="${u.name}を${fmt(p)}Jで買う">${max ? (u.max > 1 ? '最大' : '持っている') : fmt(p) + 'J'}</button></div>`;
  }).join('') + TIX.map(t => {
    const n = S.tix[t.k] || 0, p = t.price(S.tixB[t.k] || 0), busy = t.k === 'win' && winT > 0;
    return `<div class="row ura tix" data-tix="${t.k}"><div><h3>${t.name}<span>×${n}</span></h3><p>${t.hint}</p></div><div class="two">` +
      `<button class="buy use" data-use="${t.k}" ${!n || busy ? 'disabled' : ''} aria-label="${t.name}を使う">使う</button>` +
      `<button class="buy" data-tk="${t.k}" data-p="${p}" ${h < p ? 'disabled' : ''} aria-label="${t.name}を${fmt(p)}Jで買う">${fmt(p)}J</button></div></div>`;
  }).join('');
}
function useTix(k) {
  if (!(S.tix[k] > 0)) return; S.tix[k]--;
  if (k === 'win') { winT = 10; toast('10秒間、勝ちっぱなし！'); sfx('win'); buzz('big'); }
  else { const g = S.money; if (g > 0) { S.money += g; spill(g, 0, S.pick); gainPop(g, true); rainFx(g * 10); burst(spots[S.pick].x, 18, g); } stamp('win', '倍！', '+' + fmt(g) + 'J'); sfx('win'); buzz('big'); setTimeout(() => sfx('coin'), 250); }
  save(); hud(); renderShop();
}
$('tabMain').addEventListener('click', () => { if (shopTab === 'main') return; shopTab = 'main'; sfx('tap'); renderShop(); $('shopList').scrollTop = 0; });
$('tabUra').addEventListener('click', () => { if (shopTab === 'ura' || !uraOpen()) return; shopTab = 'ura'; sfx('tap'); renderShop(); $('shopList').scrollTop = 0; });
$('shopList').addEventListener('click', e => {
  const b = e.target.closest('.buy'); if (!b || b.disabled) return;
  if (b.dataset.use) { useTix(b.dataset.use); return; }
  if (b.dataset.auto) { S.autoOff = !S.autoOff; autoT = 0; sfx('tap'); save(); renderShop(); toast(S.autoOff ? '自動購入を止めました' : '自動購入を動かしました'); return; }
  if (b.dataset.tk) { const k = b.dataset.tk, p = TIX.find(t => t.k === k).price(S.tixB[k] || 0); if (have() < p) return;
    S.money -= p; S.tix[k] = (S.tix[k] || 0) + 1; S.tixB[k] = (S.tixB[k] || 0) + 1; spend(p); sfx('buy'); save(); renderShop(); hud();
    $('shopList').querySelector(`.row[data-tix="${k}"]`).classList.add('flash'); return; }
  if (b.dataset.uk) { const u = URA.find(x => x.k === b.dataset.uk), l = ul(u.k), p = u.price(l); if (have() < p || l >= u.max || (u.need && !ul(u.need))) return;
    S.money -= p; S.ura[u.k] = l + 1; spend(p); sfx('buy');
    if (u.k === 'wide') { applyWide(); rebuildQuiet(); }
    if (u.k === 'soko') rebuildQuiet();
    if (u.k === 'auto') { S.autoOff = false; autoT = 0; }
    save(); renderShop(); hud(); $('shopList').querySelector(`.row[data-ura="${u.k}"]`).classList.add('flash'); return; }
  if (b.dataset.u) { // 鍵を開ける
    const i = +b.dataset.u, p = unlockPrice(i); if (i !== S.open || have() < p) return;
    S.money -= p; S.open++; spend(p); sfx('buy'); save(); renderShop(); hud();
    const row = $('shopList').querySelector(`.row[data-k="${UP[i].k}"]`); row.classList.add('flash'); toast(`「${UP[i].name}」が買えるようになりました`); return;
  }
  const u = U(b.dataset.k), l = lv(u.k), p = u.price(l); if (have() < p || l >= capLv(u) || (u.k === 'hero' && !l && heroLeft())) return;
  S.money -= p; S.up[u.k] = l + 1; spend(p); sfx('buy'); save(); renderShop(); hud();
  const row = $('shopList').querySelector(`.row[data-k="${u.k}"]`); row.classList.add('flash');
  if (u.k === 'hero' && !l) { questTab(); questT = 0; toast('クエストに行けるようになりました！勇者が自動で稼ぎはじめます'); sfx('win'); buzz('big'); }
});
// 自動購入：決まった間隔で、使ってよい額（所持金×割合）の中で買う。強化はいちばん安い物から。段が上がると鍵と裏ショップの拡張も1つずつ
function autoPick(budget, kind) {
  let best = null; const c = (p, f, name) => { if (p <= budget && (!best || p < best.p)) best = {p, f, name}; };
  if (kind === 'up') UP.forEach((u, i) => { if (i >= S.open) return; const l = lv(u.k); if (l >= u.max || l >= capLv(u) || (u.k === 'hero' && !l)) return;
    c(u.price(l), () => { S.up[u.k] = l + 1; }, `${u.name} Lv${l + 1}`); });
  if (kind === 'unlock' && S.open < UP.length) { const i = S.open; c(unlockPrice(i), () => { S.open++; }, `「${UP[i].name}」を解放`); }
  if (kind === 'ura') URA.forEach(u => { if (u.k === 'auto') return; const l = ul(u.k); if (l >= u.max || (u.need && !ul(u.need))) return;
    c(u.price(l), () => { S.ura[u.k] = l + 1; if (u.k === 'wide') applyWide(); }, u.max > 1 ? `${u.name} Lv${l + 1}` : u.name); });
  return best;
}
function stepAuto(dt) {
  if (!ul('auto') || S.autoOff || !started) return;
  const a = AUTO_LV[autoLv()]; autoT += dt; autoToastT -= dt; if (autoT < a.every) return; autoT = 0;
  const kinds = [...(a.ura ? ['ura'] : []), ...(a.unlock ? ['unlock'] : []), ...Array(a.n).fill('up')];
  let got = null, paid = 0, big = false;
  for (const k of kinds) { const b = autoPick((have() - paid) * a.share, k); if (!b) continue; b.f(); S.money -= b.p; paid += b.p; if (k !== 'up') big = b; got = got && got !== big ? got : b; }
  if (!paid) return;
  if (big) rebuildQuiet(); else spend(paid);
  sfx('buy'); save(); hud();
  if ($('shop').classList.contains('on')) renderShop();
  if (big || autoToastT <= 0) { toast('自動：' + (big || got).name); autoToastT = 2.5; }
}
// 買い物で払った分は、舞台の上の物を取り除いて合わせる（舞台の物＝所持金）
function spend() {
  // 合体中なら先に済ませ、舞台の物ぜんぶ（飛んでいる物も）で残高に合わせる
  if (merging) finishMerge(); roomba.bag = 0;
  if (gather) finishGather(true);
  const want = split(pileMoney()), rest = pile.filter(p => p.state !== 'gone');
  for (let t = TIERS.length - 1; t >= 0; t--) {
    const mine = rest.filter(p => p.tier === t), extra = mine.length - want[t];
    if (extra > 0) mine.sort((a, b) => (b.state !== 'rest') - (a.state !== 'rest') || b.ty - a.ty).slice(0, extra).forEach(p => { if (p.state === 'wait') { scene.remove(p.o); p.dead = true; } p.state = 'gone'; p.g = 0; });
    for (let j = 0; j < -extra; j++) { const n = makeObj(t, lastWinner), sp = spot(n.r, t); n.x = sp.x; n.z = sp.z; n.ty = 0; n.state = 'drop'; n.pop = 0; n.cx = n.x; n.cz = n.z; pile.push(n); }
  }
  restack(); pile.filter(p => p.state === 'drop' && p.pop === 0).forEach(p => { p.y = p.ty + 0.3; p.o.position.set(p.x, p.y, p.z); });
  topTier();
}
function rebuildQuiet() { rebuild(); topTier(); }
let openSheet = null;
function sheet(id) {
  if (openSheet) { $(openSheet).classList.remove('on'); }
  openSheet = id; $('scrim').classList.toggle('on', !!id);
  if (id) { $(id).classList.add('on'); if (id === 'shop') { renderShop(); if (S.tut === 3) { S.tut = 4; coach(null); save(); } } }
}
$('shopBtn').addEventListener('click', () => { sfx('tap'); sheet('shop'); });
$('setBtn').addEventListener('click', () => { sfx('tap'); renderSettings(); sheet('settings'); });
$('questBtn').addEventListener('click', () => { sfx('tap'); if (!questOpen()) { toast('クエストはまだ開いていません'); return; } sheet(null); Q.show(); });
// クエストのボタンの鍵を外す
function questTab() { designTab(); const b = $('questBtn'), o = questOpen(); b.classList.toggle('lock', !o); b.setAttribute('aria-label', o ? 'クエスト' : 'クエスト（まだ開いていません）'); }
// クエスト本体は quest.js。勇者のLvは「ショップで上げた分＋クエストで上げた分」
Q = questInit({get S() { return S; }, get devOn() { return devOn; }, reduce, lv, fmt, save, sfx, buzz, money: () => shown,
  addMoney: g => { S.money += g; spill(g, 0, S.pick); gainPop(g, true); hud(); save(); }});
const heroEarn = () => U('hero').val(Q.total());
// 勇者はクエストを開いていなくても戦い続け、5秒ごとにお金を持ってくる
const QUEST_SEC = 5;
let questT = 0;
function questEarn() {
  const g = heroEarn(); if (g < 1) return;
  S.money += g; spill(g, 0, S.pick); save();
  const from = $('questBtn').getBoundingClientRect(), to = document.querySelector('.wallet').getBoundingClientRect();
  const f = document.createElement('div'); f.className = 'qfly'; f.textContent = '⚔️+' + fmt(g) + 'J'; document.body.appendChild(f);
  const x0 = from.left + from.width / 2, y0 = from.top, x1 = to.left + to.width / 2, y1 = to.bottom;
  f.style.left = x0 + 'px'; f.style.top = y0 + 'px';
  const tab = $('questBtn'); tab.classList.remove('earn'); void tab.offsetWidth; tab.classList.add('earn');
  const done = () => { f.remove(); gainPop(g, true); sfx('coin'); hud(); };
  if (reduce || !f.animate) { done(); return; }
  f.animate([{transform: 'translate(-50%,0) scale(.6)', opacity: 0}, {transform: `translate(calc(-50% + ${(x1 - x0) * 0.3}px), ${(y1 - y0) * 0.45 - 40}px) scale(1.15)`, opacity: 1, offset: 0.35},
    {transform: `translate(calc(-50% + ${x1 - x0}px), ${y1 - y0}px) scale(.8)`, opacity: 0.9}], {duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)'}).onfinish = done;
}
$('designBtn').addEventListener('click', () => { sfx('tap'); if (!designOpen()) { toast('デザインはまだ開いていません'); return; } dzTab = dzTab || 'stage'; renderDesign(); sheet('design'); });
$('scrim').addEventListener('click', () => sheet(null));
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => sheet(null)));
// シートは下へなでても閉じる
document.querySelectorAll('.sheet').forEach(sh => {
  let y0 = null;
  sh.addEventListener('touchstart', e => { if (sh.querySelector('.list')?.scrollTop > 0) return; y0 = e.touches[0].clientY; }, {passive: true});
  sh.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translateY(${dy}px)`; }, {passive: true});
  sh.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transform = ''; y0 = null; if (dy > 90) sheet(null); });
});

// ================= 設定 =================
let wipeArm = false;
function renderSettings() { $('soundState').textContent = S.sound ? 'オン' : 'オフ'; $('vibState').textContent = S.vib ? 'オン' : 'オフ'; $('pipState').textContent = S.pip ? '表示' : '常に非表示'; wipeArm = false; $('wipeBtn').classList.remove('arm'); $('wipeState').textContent = ''; }
// 開発モード：設定の見出しを5回続けてタップすると合言葉の欄が出る（リリース前に必ず消す）
if (DEV_BUILD) {
  let taps = 0, tapT = 0;
  $('setTitle').addEventListener('click', () => { const n = performance.now(); taps = n - tapT < 600 ? taps + 1 : 1; tapT = n; if (taps >= 5 && !devOn) { taps = 0; $('devGate').hidden = false; $('devCode').value = ''; $('devCode').focus(); } });
  const devShow = () => { $('devPanel').hidden = !devOn; $('devGate').hidden = true; };
  const devAll = () => { S.open = UP.length; if (!lv('hero')) { S.up.hero = 1; questT = 0; } questTab(); save(); renderShop(); hud(); };
  const devGive = n => { n = Math.floor(n); if (n <= 0) return; S.money += n; spill(n, 0, S.pick); gainPop(n, true); save(); hud(); };
  $('devGo').addEventListener('click', () => {
    if ($('devCode').value.trim() !== DEV_CODE) { $('devCode').value = ''; toast('合言葉がちがいます'); sfx('lose'); return; }
    devOn = true; try { localStorage.setItem(DEV_KEY, '1'); } catch (e) {} devAll(); devShow(); toast('開発モード：全部表示します'); sfx('win');
  });
  $('devCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('devGo').click(); });
  $('devMoney').addEventListener('click', () => devGive(1e8));
  $('devMoney10').addEventListener('click', () => devGive(S.money * 9 || 1e4));
  $('devMax').addEventListener('click', () => { devAll(); UP.forEach(u => { S.up[u.k] = u.max; }); URA.forEach(u => { S.ura[u.k] = u.max; }); S.tix.win += 3; S.tix.dbl += 3; applyWide(); rebuildQuiet(); questTab(); save(); renderShop(); hud(); toast('全部最大にしました'); });
  $('devAway').addEventListener('click', () => { sheet(null); S.last = Date.now() - 2 * 3600 * 1000; welcomeBack(); });
  $('devOff').addEventListener('click', () => { devOn = false; try { localStorage.removeItem(DEV_KEY); } catch (e) {} devShow(); renderShop(); hud(); toast('開発モードを切りました'); });
  devShow();
}
$('pipBtn').addEventListener('click', () => { S.pip = !S.pip; save(); renderSettings(); Q.pipState(); sfx('tap'); });
$('soundBtn').addEventListener('click', () => { S.sound = !S.sound; save(); renderSettings(); sfx('tap'); });
$('vibBtn').addEventListener('click', () => { S.vib = !S.vib; save(); renderSettings(); sfx('tap'); buzz('win'); });
$('handsBtn').addEventListener('click', () => { S.handsUI = !S.handsUI; save(); setHandsUI(); sfx('tap'); });
$('tutBtn').addEventListener('click', () => { S.tut = 0; save(); sheet(null); startTutorial(); });
$('wipeBtn').addEventListener('click', () => {
  if (!wipeArm) { wipeArm = true; $('wipeBtn').classList.add('arm'); $('wipeState').textContent = 'もう一度押すと消えます'; return; }
  const sound = S.sound, vib = S.vib; S = structuredClone(DEF); S.sound = sound; S.vib = vib; S.last = Date.now(); S.dz = dzDef(); applyDesign(); maxHit = maxShown = false; save(); shown = 0; $('money').textContent = '0';
  winT = 0; applyWide(); rebuildQuiet(); setTend('rock', true); questTab(); setHandsUI(); S.pick = null; choose('jan'); S.tut = 0; save(); sheet(null); hud(); startTutorial();
});

// ================= 最初のヒント =================
function coach(html, target, above) {
  const c = $('coach');
  if (!html) { c.classList.remove('on'); return; }
  $('coachText').innerHTML = html; c.classList.add('on');
  if (target === 'stage') { // 舞台の2人を指す：倍率の下に出して、矢印は下向き
    c.style.bottom = ''; c.style.top = ($('hud').getBoundingClientRect().bottom + 12) + 'px'; c.classList.remove('up'); c.style.setProperty('--ax', '50%'); return;
  }
  const r = target.getBoundingClientRect();
  if (above) { c.style.top = ''; c.style.bottom = (innerHeight - r.top + 14) + 'px'; c.classList.remove('up'); }
  else { c.style.bottom = ''; c.style.top = (r.bottom + 14) + 'px'; c.classList.add('up'); }
  const cr = c.getBoundingClientRect(); c.style.setProperty('--ax', Math.min(Math.max(r.left + r.width / 2 - cr.left, 24), cr.width - 24) + 'px');
}
$('coachOk').addEventListener('click', () => {
  coach(null); sfx('tap');
  if (S.tut === 0) { S.tut = 1; save(); }
  else if (S.tut === 1.5) { S.tut = 2; save(); shopBadge(); }
});
function startTutorial() {
  if (S.tut === 0) coach('2人は自動でじゃんけんを続けます。いまは<b>ジャン</b>を選んでいます。勝つと思う方の<b>キャラか下の札</b>をタップすると選び直せます', 'stage');
}
function tutorialAfterRound(picked) {
  if (S.tut === 1 && picked) { S.tut = 1.5; coach('当たると<b>連勝倍率</b>が上がり、次の賞金が大きくなります。外れても<b>お金は減りません</b>。倍率が×1.0に戻るだけです', $('mults'), false); }
  if (S.tut === 4 && pile.length > 40) { S.tut = 5; save(); toast('2本指でつまむと、引いて舞台全体を見られます'); }
}

// ================= タップとピンチ =================
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
cv.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId}; });
cv.addEventListener('pointerup', e => {
  if (!down || down.id !== e.pointerId) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 450; down = null;
  if (moved > 8 || !quick) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(Object.values(chars).map(c => c.hit), false);
  if (hits.length) choose(hits[0].object.userData.key);
});
document.querySelectorAll('#tend button').forEach(b => b.addEventListener('click', () => setTend(b.dataset.t)));
// 下の札でも選べる
[['handJ', 'jan'], ['handM', 'mane']].forEach(([id, k]) => {
  $(id).addEventListener('click', () => { unlockAudio(); choose(k); });
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(k); } });
});

// ================= 画面の大きさ =================
// 上の財布と下のボタンにはさまれた場所の真ん中に、2人の手が来るようにずらす
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const top = $('hud').getBoundingClientRect().bottom, bot = $('dock').getBoundingClientRect().top + 28;
  const mid = (top + bot) / 2, off = h / 2 - mid;
  camera.setViewOffset(w, h, 0, off * 0.85, w, h); camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ================= 留守の間 =================
function welcomeBack() {
  if (!hadSave) return;
  const away = Math.max(0, (Date.now() - S.last) / 1000); if (away < 5 && (!S.pend || $('modal').classList.contains('on'))) return;
  const per = 3.45 * uv('speed'), maxH = uv('away'), sec = Math.min(away, maxH * 3600), rounds = Math.max(1, Math.floor(sec / per));
  const gain = away < 5 ? 0 : Math.max(1, Math.floor(rounds * uv('fight') * uv('fightMul') * uv('awayRate')));
  // 受け取る前にまた閉じても消えないよう、まだ受け取っていない分は保存しておき、次に開いたとき足して出す
  S.pend = (S.pend || 0) + gain; S.last = Date.now(); save();
  const all = S.pend;
  const t = sec >= 3600 ? `${Math.floor(sec / 3600)}時間${Math.floor(sec % 3600 / 60)}分` : sec >= 60 ? `${Math.floor(sec / 60)}分` : `${Math.floor(sec)}秒`;
  $('mTitle').textContent = 'おかえりなさい';
  $('mText').innerHTML = gain ? `閉じていた${t}の間も、2人は${rounds.toLocaleString('ja-JP')}回じゃんけんを続けていました` + (away > maxH * 3600 ? `<br><small>留守番は最大${maxH}時間まで（ショップで延ばせます）</small>` : '') + (all > gain ? `<br><small>前に受け取っていない分も入っています</small>` : '') : '閉じている間に入ったファイトマネーが、まだ受け取られていません';
  $('modal').classList.add('on'); sfx('coin');
  // 数字を0から数え上げて、受け取る前からうれしく
  const big = $('mBig'), t0 = performance.now(), dur = reduce ? 0 : 900;
  const tick = () => { const k = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; big.textContent = '+' + fmt(all * (1 - (1 - k) ** 3)) + 'J'; if (k < 1 && $('modal').classList.contains('on')) requestAnimationFrame(tick); };
  tick();
  $('mOk').onclick = () => {
    $('modal').classList.remove('on'); unlockAudio(); const g = S.pend || 0; S.pend = 0; if (!g) return; buzz('big');
    S.money += g; spill(g, 0, S.pick); gainPop(g, true); burst(spots[S.pick].x, 18, g); sfx('win'); setTimeout(() => sfx('coin'), 250); save(); hud();
  };
}

// ================= 大きな1体（100兆から） =================
// 100兆＝金の猫、1京＝金の龍、100京＝金の城、1垓＝金の星。100こで次へまとまる。舞台には「100兆未満の分」だけ積む
const BIG = [{name: '金の猫', v: 1e14}, {name: '金の龍', v: 1e16}, {name: '金の城', v: 1e18}, {name: '金の星', v: 1e20}];
const pileMoney = () => S.money >= BIG[0].v ? S.money % BIG[0].v : S.money;
const bigCount = (m, k) => k < 3 ? Math.floor(m / BIG[k].v) % 100 : Math.floor(m / BIG[3].v);
const bigPos = k => { const zb = -Math.min(1.8, PILE_R * 0.66); return [new THREE.Vector3(-1.65, 0, zb), new THREE.Vector3(1.65, 0, zb), new THREE.Vector3(0, 0, zb - 0.3), new THREE.Vector3(0, 1.95, zb - 0.1)][k]; };
let bigN = 0, gather = null;
MAT.gold2 = lam(0xffd04a, 0x7a4c00); MAT.red = lam(0xd8262e, 0x300406); MAT.ink = lam(0x2a1a10); MAT.ped = lam(0x2a1258, 0x0a0418); MAT.stone = lam(0xa89070, 0x18120a);
MAT.star = new THREE.MeshLambertMaterial({color: 0xffe066, emissive: 0xb07a00});
function pedestal(o) { o.add(mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.14, 8), MAT.ped, 0.07)); const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 8), MAT.gold); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI / 8; t.position.y = 0.14; o.add(t); }
function put(o, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); o.add(m); return m; }
function makeBig(k) {
  const o = new THREE.Group(), g = MAT.gold2;
  if (k === 0) { // 招き猫
    pedestal(o); const b = 0.14;
    put(o, new THREE.SphereGeometry(0.34, 20, 14), g, 0, b + 0.33, 0, 0, 0, 0, 1, 1.05, 0.9);
    put(o, new THREE.SphereGeometry(0.28, 20, 14), g, 0, b + 0.86, 0.02);
    put(o, new THREE.ConeGeometry(0.09, 0.17, 4), g, -0.16, b + 1.1, 0, 0, Math.PI / 4, 0.35); put(o, new THREE.ConeGeometry(0.09, 0.17, 4), g, 0.16, b + 1.1, 0, 0, Math.PI / 4, -0.35);
    put(o, new THREE.BoxGeometry(0.09, 0.02, 0.02), MAT.ink, -0.1, b + 0.9, 0.26, 0, 0, 0.2); put(o, new THREE.BoxGeometry(0.09, 0.02, 0.02), MAT.ink, 0.1, b + 0.9, 0.26, 0, 0, -0.2);
    put(o, new THREE.SphereGeometry(0.03, 8, 6), MAT.red, 0, b + 0.83, 0.28);
    const t = put(o, new THREE.TorusGeometry(0.21, 0.035, 8, 20), MAT.red, 0, b + 0.62, 0.02, Math.PI / 2 - 0.2); t.scale.set(1, 0.9, 1);
    put(o, new THREE.SphereGeometry(0.06, 12, 8), MAT.gold, 0, b + 0.56, 0.23);
    const paw = new THREE.Group(); paw.position.set(0.28, b + 0.78, 0.05); put(paw, new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), g, 0, 0.14, 0); o.add(paw); o.userData.paw = paw;
    put(o, new THREE.CapsuleGeometry(0.07, 0.16, 4, 10), g, -0.2, b + 0.44, 0.25, Math.PI / 2, 0, 0.5);
    put(o, new THREE.CylinderGeometry(0.13, 0.13, 0.03, 24), MAT.gold, -0.06, b + 0.42, 0.33, Math.PI / 2 - 0.25, 0, 0, 0.7, 1, 1);
  } else if (k === 1) { // 龍
    pedestal(o); const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * Math.PI * 4.2; pts.push(new THREE.Vector3(Math.cos(a) * (0.34 - u * 0.08), 0.22 + u * 1.15, Math.sin(a) * (0.34 - u * 0.08))); }
    const curve = new THREE.CatmullRomCurve3(pts); o.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.085, 10), g));
    for (let i = 1; i < 14; i++) { const u = i / 14, p = curve.getPointAt(u); put(o, new THREE.ConeGeometry(0.035, 0.1, 4), MAT.red, p.x, p.y + 0.09, p.z); }
    const end = curve.getPointAt(1), head = new THREE.Group(); head.position.copy(end); head.position.y += 0.06; head.rotation.y = -Math.PI / 2 + 0.3;
    put(head, new THREE.BoxGeometry(0.2, 0.15, 0.3), g, 0, 0, 0.05); put(head, new THREE.BoxGeometry(0.16, 0.06, 0.2), g, 0, -0.08, 0.15);
    put(head, new THREE.ConeGeometry(0.03, 0.2, 6), MAT.gold, -0.07, 0.15, -0.05, -0.6); put(head, new THREE.ConeGeometry(0.03, 0.2, 6), MAT.gold, 0.07, 0.15, -0.05, -0.6);
    put(head, new THREE.SphereGeometry(0.025, 8, 6), MAT.red, -0.08, 0.04, 0.16); put(head, new THREE.SphereGeometry(0.025, 8, 6), MAT.red, 0.08, 0.04, 0.16);
    put(head, new THREE.CylinderGeometry(0.006, 0.006, 0.4, 4), MAT.gold, -0.12, -0.05, 0.25, 1.2, 0, 0.5); put(head, new THREE.CylinderGeometry(0.006, 0.006, 0.4, 4), MAT.gold, 0.12, -0.05, 0.25, 1.2, 0, -0.5);
    o.add(head); put(o, new THREE.SphereGeometry(0.08, 14, 10), MAT.glow, end.x * 0.4, end.y - 0.25, end.z * 0.4);
  } else if (k === 2) { // 城
    put(o, new THREE.BoxGeometry(1.0, 0.32, 0.82), MAT.stone, 0, 0.16, 0);
    let y = 0.32; [[0.78, 0.26, 0.64], [0.58, 0.22, 0.48], [0.4, 0.2, 0.34]].forEach(([w, h, d], i) => {
      put(o, new THREE.BoxGeometry(w, h, d), lam(0xfff4dc, 0x1a1408), 0, y + h / 2, 0); y += h;
      const rr = new THREE.CylinderGeometry(w * 0.42, w * 0.86, 0.16, 4, 1); put(o, rr, g, 0, y + 0.08, 0, 0, Math.PI / 4, 0, 1, 1, d / w); y += 0.12;
      for (const sx of [-1, 1]) put(o, new THREE.BoxGeometry(0.08, 0.06, 0.02), MAT.ink, sx * w * 0.25, y - 0.24, d / 2 + 0.005);
    });
    put(o, new THREE.ConeGeometry(0.04, 0.14, 6), MAT.gold, -0.14, y + 0.08, 0, 0, 0, 0.4); put(o, new THREE.ConeGeometry(0.04, 0.14, 6), MAT.gold, 0.14, y + 0.08, 0, 0, 0, -0.4);
  } else { // 星
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.19 : 0.46; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new THREE.ExtrudeGeometry(sh, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2}); geo.center(); o.add(new THREE.Mesh(geo, MAT.star));
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 32), new THREE.MeshBasicMaterial({color: 0xffe27a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})); o.add(halo);
  }
  return o;
}
const bigs = [];
function countSprite(n) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.font = '400 44px "DotGothic16",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#2a0a1a'; x.strokeText('×' + n, 64, 34); x.fillStyle = '#ffe27a'; x.fillText('×' + n, 64, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false, transparent: true})); sp.scale.set(0.5, 0.25, 1); sp.renderOrder = 5; return sp;
}
const BIG_TOP = [1.35, 1.6, 1.5, 0.6];
// pop：新しく増えた像をポンと出す（-1 は出さない）
function renderBigs(pop) {
  BIG.forEach((B, k) => {
    const n = bigCount(S.money, k);
    if (!bigs[k]) { const o = makeBig(k); o.position.copy(bigPos(k)); o.rotation.y = [0.35, -0.35, 0, 0][k]; o.visible = false; scene.add(o); bigs[k] = {o, n: 0, label: null, pop: 1}; }
    const b = bigs[k]; b.o.position.copy(bigPos(k)); b.o.visible = n > 0;
    if (b.n !== n) { if (b.label) { b.o.remove(b.label); b.label.material.map.dispose(); b.label = null; } if (n > 1) { b.label = countSprite(n); b.label.position.y = BIG_TOP[k] + 0.2; b.o.add(b.label); } b.n = n; }
    if (k === pop && n > 0) b.pop = 0;
  });
}
function stepBigs(dt) {
  const t = clock.elapsedTime;
  bigs.forEach((b, k) => { if (!b || !b.o.visible) return;
    if (b.pop < 1) { b.pop = Math.min(1, b.pop + dt * 1.6); b.o.scale.setScalar(Math.max(0.01, b.pop + Math.sin(b.pop * Math.PI) * 0.35)); } else b.o.scale.setScalar(1);
    if (k === 0 && b.o.userData.paw) b.o.userData.paw.rotation.z = Math.sin(t * 3) * 0.35;
    if (k === 1) b.o.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.2;
    if (k === 3) { b.o.rotation.y = t * 0.8; b.o.position.y = bigPos(3).y + Math.sin(t * 1.5) * 0.06; }
  });
}
// どの像が増えたか（いちばん上で変わった段）
const bigTierUp = (a, b) => { for (let k = 3; k > 0; k--) if (Math.floor(a / 100 ** k) !== Math.floor(b / 100 ** k)) return k; return 0; };
function checkBig() {
  if (gather || !started) return;
  const n = Math.floor(S.money / BIG[0].v);
  if (n > bigN) startGather(bigTierUp(bigN, n));
  else if (n < bigN) { bigN = n; renderBigs(-1); topTier(); }
}
// 舞台の物がぜんぶ集まって、大きな1体になる
function startGather(k) {
  if (merging) finishMerge();
  const g = [];
  for (const p of pile) { if (p.state === 'gone') continue; if (p.state === 'wait') { scene.remove(p.o); p.dead = true; continue; } p.state = 'gath'; p.start = p.o.position.clone(); p.delay = Math.random() * 0.5; g.push(p); }
  const m = bigPos(k).clone(); m.y += 0.9; hmap.fill(0);
  gather = {g, m, t: 0, k}; sfx('merge'); buzz('tap');
}
function finishGather(quiet) {
  const {k} = gather; gather = null;
  rebuild(); renderBigs(k); topTier();
  if (quiet) return;
  const n = bigCount(S.money, k);
  burst(bigPos(k).x / 0.45 * 0.5, 16, S.money); stamp('win', BIG[k].name + '！', n > 1 ? '×' + n : ''); sfx('win'); buzz('big'); setTimeout(() => sfx('coin'), 250);
}

// ================= デザイン（見た目だけ。強さは変わらない） =================
// 場所・コインの色・置物。1つ買うと次の1つの名前が見える。札束（10万J）に届いたら開く
const DZ = {
  stage: [
    {k: 'base', name: 'いつもの舞台', p: 0, sw: 'linear-gradient(#4a1f8c,#1b0d35)'},
    {k: 'roof', name: '夕焼けの屋上', p: 3e4, sw: 'linear-gradient(#ff9a4c,#8a2a6a)'},
    {k: 'sento', name: '銭湯', p: 3e5, sw: 'linear-gradient(#bfe6f6,#4a8fc0)'},
    {k: 'neon', name: 'ネオン街', p: 3e6, sw: 'linear-gradient(#ff3ad0,#1a0a3a)'},
    {k: 'casino', name: 'カジノ', p: 3e7, sw: 'linear-gradient(#1d7a44,#4a0010)'},
    {k: 'moon', name: '月面', p: 3e8, sw: 'linear-gradient(#9a9aa4,#000)'},
    {k: 'goldroom', name: '黄金の間', p: 3e10, sw: 'linear-gradient(#ffe27a,#6a4300)'},
  ],
  coin: [
    {k: 'copper', name: '銅のコイン', p: 0, c: 0xd07a3c, e: 0x3a1600},
    {k: 'shiny', name: '金ぴかのコイン', p: 1e4, c: 0xffd84a, e: 0x6a4a00},
    {k: 'ruby', name: '赤いコイン', p: 8e4, c: 0xe8343a, e: 0x4a0008},
    {k: 'sky', name: '青いコイン', p: 6e5, c: 0x3a8cff, e: 0x08204a},
    {k: 'jade', name: '翡翠のコイン', p: 5e6, c: 0x3ad08a, e: 0x063a20},
    {k: 'black', name: '黒いコイン', p: 4e7, c: 0x2a2a34, e: 0x000000},
    {k: 'rainbow', name: '虹のコイン', p: 5e9, c: 0xff3a3a, e: 0x301010},
  ],
  // キャラ：左（ジャンの側）と右（マネの側）。使うとその側に立つ
  char: [
    {k: 'jan', name: 'ジャン', side: 'L', p: 0, t: 0xffffff},
    {k: 'mane', name: 'マネ', side: 'R', p: 0, t: 0xffffff},
    {k: 'neko', name: 'ネコジャン', side: 'L', p: 5e4, t: 0xffc890},
    {k: 'kappa', name: 'かっぱマネ', side: 'R', p: 4e5, t: 0x9ee09a},
    {k: 'ninja', name: '忍者ジャン', side: 'L', p: 3e6, t: 0x6a6a8a},
    {k: 'alien', name: '宇宙人マネ', side: 'R', p: 2e7, t: 0xb4ffc4},
    {k: 'robo', name: 'ロボジャン', side: 'L', p: 2e8, t: 0xc8d2de},
    {k: 'oni', name: '鬼マネ', side: 'R', p: 2e9, t: 0xffa090},
    {k: 'king', name: '王様ジャン', side: 'L', p: 3e11, t: 0xfff0c8},
    {k: 'queen', name: '女王マネ', side: 'R', p: 3e12, t: 0xf0dcff},
    {k: 'goldJ', name: '金のジャン', side: 'L', p: 5e14, t: 0xffd23a, em: 0x3a2600},
    {k: 'goldM', name: '金のマネ', side: 'R', p: 5e15, t: 0xffd23a, em: 0x3a2600},
  ],
  orn: [
    {k: 'plant', name: '観葉植物', p: 2e4, slot: 0, sw: '#3ab05a'},
    {k: 'lantern', name: '提灯', p: 1.5e5, slot: 1, sw: '#e8343a'},
    {k: 'daruma', name: 'だるま', p: 1e6, slot: 2, sw: '#c0262d'},
    {k: 'vend', name: '自販機', p: 8e6, slot: 3, sw: '#2f6fe0'},
    {k: 'trophy', name: 'トロフィー', p: 6e7, slot: 4, sw: '#ffc83a'},
    {k: 'mirror', name: 'ミラーボール', p: 5e8, slot: -1, sw: 'radial-gradient(#fff,#8a8aa0)'},
  ],
};
const DZ_TABS = [['stage', '場所'], ['char', 'キャラ'], ['coin', 'コイン'], ['orn', '置物']];
const designOpen = () => devOn || S.dz.open;
let dzTab = null, maxHit = S.money >= MAX_J, maxShown = maxHit;
function designTab() { const b = $('designBtn'), o = designOpen(); b.classList.toggle('lock', !o); b.setAttribute('aria-label', o ? 'デザイン' : 'デザイン（まだ開いていません）'); }
// 初めて札束（10万J）に届いたら開く
function checkDesignOpen() { if (S.dz.open || S.money < 1e5) return; S.dz.open = true; designTab(); save(); toast('デザインが開きました'); sfx('win'); buzz('win'); }
// 9999垓に届いた
function hitMax() { maxHit = true; maxShown = false; setTimeout(() => { stamp('win', '9999垓！', 'MAX'); rainFx(1e13); burst(0, 18, 1e12); sfx('win'); buzz('big'); setTimeout(() => sfx('coin'), 250); }, 400); }

// 置物を置く場所（舞台のふち）。a は奥を0とした角度
const ORN_A = [-1.4, 1.4, -1.92, 1.92, -2.4];
const ornPos = slot => { const R = PILE_R - 0.42, a = ORN_A[slot]; return {x: Math.sin(a) * R, z: -Math.cos(a) * R}; };
const nearOrn = (x, z, r) => { if (!S.dz) return false; for (const o of DZ.orn) if (o.slot >= 0 && S.dz.orn[o.k]) { const q = ornPos(o.slot); if (Math.hypot(x - q.x, z - q.z) < 0.42 + r) return true; } return false; };

const dzMat = (c, e = 0) => new THREE.MeshLambertMaterial({color: c, emissive: e});
const glowM = c => new THREE.MeshBasicMaterial({color: c});
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// 場所ごとの背景・床・光と、まわりの景色
const STAGE_LOOK = {
  base: {bg: '', dais: 0x3b1d70, ring: 0xffd23f, sky: 0xfff2dd, gnd: 0x3a1a6a, rim: 0xb48cff},
  roof: {bg: 'linear-gradient(180deg,#ff9a4c 0%,#d2486a 35%,#5a1a6a 70%,#1a0a2a 100%)', dais: 0x6d6675, ring: 0xffd23f, sky: 0xffd2a8, gnd: 0x4a2040, rim: 0xff7a3c},
  sento: {bg: 'linear-gradient(180deg,#d8f0fa 0%,#8fc8e8 55%,#3a7ab0 100%)', dais: 0xe6f2f6, ring: 0xff5a5a, sky: 0xffffff, gnd: 0x5a8ab0, rim: 0x9fe0ff},
  neon: {bg: 'radial-gradient(120% 70% at 50% 35%,#3a0a5a 0%,#140a30 50%,#05030f 100%)', dais: 0x22222e, ring: 0xff3ad0, sky: 0xc8a0ff, gnd: 0x101030, rim: 0x3af0ff},
  casino: {bg: 'radial-gradient(120% 70% at 50% 40%,#7a0a1a 0%,#3a0010 55%,#120006 100%)', dais: 0x146b3a, ring: 0xffd23f, sky: 0xffe2b0, gnd: 0x3a0a10, rim: 0xff3a5a},
  moon: {bg: 'radial-gradient(1px 1px at 20% 15%,#fff,transparent),radial-gradient(1px 1px at 70% 8%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 25%,#cde,transparent),radial-gradient(1px 1px at 10% 40%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 12%,#fff,transparent),radial-gradient(1px 1px at 92% 55%,#fff,transparent),linear-gradient(180deg,#000 0%,#0a0a1e 100%)', dais: 0x8d8d95, ring: 0x9fe0ff, sky: 0xffffff, gnd: 0x202030, rim: 0x9fb8ff},
  goldroom: {bg: 'radial-gradient(120% 70% at 50% 40%,#b07a10 0%,#5a3a00 50%,#1e1200 100%)', dais: 0xd8a420, ring: 0xffffff, sky: 0xfff0c0, gnd: 0x6a4300, rim: 0xffe27a},
};
function buildScenery(k, R) {
  const g = new THREE.Group(), back = -R - 0.9;
  const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  if (k === 'roof') {
    const fence = dzMat(0x3a3448);
    for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.9, x = Math.sin(a) * (R + 0.55), z = -Math.cos(a) * (R + 0.55); box(0.05, 0.9, 0.05, fence, x, 0.3, z); }
    for (const y of [0.25, 0.7]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.55, 0.025, 4, 48, 3.8), fence); t.rotation.x = Math.PI / 2; t.rotation.z = -Math.PI / 2 - 1.9; t.position.y = y; g.add(t); }
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 16), dzMat(0xcfd2dc)); tank.position.set(R * 0.9, 0.45, back + 0.2); g.add(tank);
    const silh = dzMat(0x2a0f3a, 0x120418);
    [[-6, 3.2], [-4.2, 2.2], [-2.4, 4.2], [-0.6, 2.8], [1.2, 3.6], [3, 2.4], [4.8, 4], [6.4, 2.6]].forEach(([x, h]) => {
      const b = box(1.5, h, 1, silh, x, h / 2 - 1.2, back - 3.5);
      for (let j = 0; j < 4; j++) box(0.16, 0.12, 0.02, glowM(0xffd28a), x - 0.45 + (j % 2) * 0.9, h - 1.6 - Math.floor(j / 2) * 0.5, back - 2.99);
    });
  } else if (k === 'sento') {
    const t = canvasTex(512, 256, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#6ab8f0'); sky.addColorStop(1, '#d8f0fa'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3a68b0'; c.beginPath(); c.moveTo(40, h * 0.86); c.lineTo(w / 2 - 40, h * 0.2); c.lineTo(w / 2 + 40, h * 0.2); c.lineTo(w - 40, h * 0.86); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w / 2 - 92, h * 0.4); c.lineTo(w / 2 - 40, h * 0.2); c.lineTo(w / 2 + 40, h * 0.2); c.lineTo(w / 2 + 92, h * 0.4);
      for (let i = 0; i < 6; i++) c.lineTo(w / 2 + 92 - i * 37, h * (i % 2 ? 0.4 : 0.47)); c.fill();
      c.fillStyle = '#2e8a4a'; c.fillRect(0, h * 0.86, w, h * 0.14);
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.2, R * 1.6), new THREE.MeshBasicMaterial({map: t})); wall.position.set(0, R * 0.62, back - 0.6); g.add(wall);
    const tileT = canvasTex(64, 64, (c) => { c.fillStyle = '#e8f6fb'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#9ccbe0'; c.lineWidth = 3; c.strokeRect(0, 0, 64, 64); });
    tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(R * 3, 2);
    const low = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.2, 0.7), new THREE.MeshLambertMaterial({map: tileT})); low.position.set(0, -0.05, back - 0.58); g.add(low);
    const oke = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.2, 18, 1, true), new THREE.MeshLambertMaterial({color: 0xffd84a, side: THREE.DoubleSide})); oke.position.set(-R * 0.92, 0.1, back + 0.35); g.add(oke);
  } else if (k === 'neon') {
    const dark = dzMat(0x14142a);
    [[-5.2, 4.4], [-3, 3], [-0.9, 5], [1.3, 3.4], [3.4, 4.6], [5.4, 3]].forEach(([x, h]) => box(1.8, h, 1, dark, x, h / 2 - 1, back - 3));
    const signs = [[0xff3ad0, -3.2, 2.2, 1.4, 0.36], [0x3af0ff, 0.2, 3.3, 1.8, 0.4], [0xffe23a, 3.1, 2.6, 0.5, 1.4], [0x7aff5a, -1.2, 1.4, 0.9, 0.3], [0xff7a3a, 5, 1.9, 0.4, 1.2]];
    signs.forEach(([c, x, y, w, h]) => { box(w, h, 0.06, glowM(c), x, y, back - 2.4); box(w + 0.12, h + 0.12, 0.04, dzMat(0x000000), x, y, back - 2.45); });
    g.userData.blink = signs.length;
  } else if (k === 'casino') {
    const dotT = n => canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); c.fillStyle = n === 1 ? '#d8262e' : '#111';
      const P = {1: [[32, 32]], 2: [[16, 16], [48, 48]], 3: [[14, 14], [32, 32], [50, 50]], 4: [[16, 16], [48, 16], [16, 48], [48, 48]], 5: [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]], 6: [[16, 14], [48, 14], [16, 32], [48, 32], [16, 50], [48, 50]]}[n];
      P.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, n === 1 ? 10 : 6, 0, 7); c.fill(); }); });
    const dm = [1, 6, 2, 5, 3, 4].map(n => new THREE.MeshLambertMaterial({map: dotT(n)}));
    const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), dm); d1.position.set(-R * 0.95, 0.35, back + 0.1); d1.rotation.y = 0.5; g.add(d1);
    const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), dm); d2.position.set(-R * 0.95 + 0.75, 0.27, back + 0.5); d2.rotation.set(0, -0.4, 0); g.add(d2);
    [[0xd8262e, 9], [0x2f6fe0, 6], [0x111111, 12], [0x2ab05a, 4]].forEach(([c, n], i) => { for (let j = 0; j < n; j++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20), dzMat(c)); ch.position.set(R * 0.8 + (i % 2) * 0.38, 0.025 + j * 0.055, back + 0.2 + Math.floor(i / 2) * 0.38); g.add(ch); } });
    for (let i = -3; i <= 3; i++) box(0.5, 0.06, 0.06, glowM(0xffd23f), i * 1.2, 3.2, back - 1.5);
  } else if (k === 'moon') {
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 20), new THREE.MeshLambertMaterial({map: canvasTex(256, 128, (c, w, h) => {
      c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3ab05a';
      [[40, 50, 30, 22], [110, 40, 22, 30], [170, 70, 36, 20], [210, 30, 20, 14], [80, 90, 18, 12]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); }), emissive: 0x0a1430}));
    earth.position.set(-3.4, 4.2, back - 5); g.add(earth); g.userData.earth = earth;
    for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, rr = R + 0.4 + (i % 2) * 0.5; const cr = new THREE.Mesh(new THREE.TorusGeometry(0.32 + (i % 3) * 0.12, 0.06, 6, 20), dzMat(0x7a7a84)); cr.rotation.x = Math.PI / 2; cr.scale.z = 0.6; cr.position.set(Math.sin(a) * rr, -0.02, -Math.cos(a) * rr); g.add(cr); }
    const pole = box(0.03, 1.4, 0.03, dzMat(0xdddddd), R * 0.8, 0.7, back + 0.3);
    const flag = box(0.5, 0.32, 0.01, dzMat(0xe8343a, 0x300404), R * 0.8 + 0.26, 1.22, back + 0.3);
  } else if (k === 'goldroom') {
    const gm = dzMat(0xffc83a, 0x6a4300);
    for (const x of [-1, 1]) for (const z of [0, 1]) { const px = x * (R + 0.4 + z * 0.3), pz = back + 0.2 + z * 1.6; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 12), gm); c.position.set(px, 1.4, pz); g.add(c); box(0.6, 0.18, 0.6, gm, px, 3.05, pz); box(0.6, 0.18, 0.6, gm, px, -0.1, pz); }
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(R * 3, 3.6), dzMat(0x8a0a1a, 0x200006)); cur.position.set(0, 1.4, back - 0.4); g.add(cur);
    box(R * 3, 0.2, 0.1, gm, 0, 3.2, back - 0.35);
  }
  return g;
}
function makeOrn(k) {
  const o = new THREE.Group(), m = (geo, mat, x, y, z) => { const e = new THREE.Mesh(geo, mat); e.position.set(x, y, z); o.add(e); return e; };
  if (k === 'plant') { m(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12), dzMat(0xb0582a), 0, 0.14, 0); [[0, 0.5, 0, 0.2], [-0.1, 0.42, 0.06, 0.15], [0.11, 0.44, -0.04, 0.16], [0.02, 0.66, 0.02, 0.13]].forEach(([x, y, z, r]) => m(new THREE.SphereGeometry(r, 12, 8), dzMat(0x2a9a4a, 0x062010), x, y, z)); }
  else if (k === 'lantern') { m(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), dzMat(0x3a2410), 0, 0.6, -0.12); const l = m(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshLambertMaterial({color: 0xe8343a, emissive: 0x7a1008}), 0, 0.86, 0); l.scale.y = 1.3; m(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), dzMat(0x111111), 0, 1.13, 0); m(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), dzMat(0x111111), 0, 0.59, 0); }
  else if (k === 'daruma') { const b = m(new THREE.SphereGeometry(0.24, 18, 14), dzMat(0xd02a2e), 0, 0.24, 0); b.scale.y = 1.15; const f = m(new THREE.SphereGeometry(0.15, 14, 10), dzMat(0xfff2e0), 0, 0.3, 0.13); f.scale.z = 0.5; m(new THREE.SphereGeometry(0.03, 8, 6), dzMat(0x111111), -0.05, 0.33, 0.2); m(new THREE.BoxGeometry(0.12, 0.02, 0.02), dzMat(0xd8a020), 0, 0.12, 0.22); }
  else if (k === 'vend') { m(new THREE.BoxGeometry(0.5, 0.95, 0.38), dzMat(0x2f6fe0), 0, 0.475, 0); m(new THREE.BoxGeometry(0.42, 0.42, 0.02), glowM(0xe8f6ff), 0, 0.7, 0.2); for (let i = 0; i < 6; i++) m(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 8), dzMat([0xe8343a, 0xffd23f, 0x3ad08a][i % 3]), -0.14 + (i % 3) * 0.14, 0.78 - Math.floor(i / 3) * 0.17, 0.215); m(new THREE.BoxGeometry(0.3, 0.08, 0.02), dzMat(0x111111), 0, 0.2, 0.2); }
  else if (k === 'trophy') { const gm = dzMat(0xffc83a, 0x6a4300); m(new THREE.BoxGeometry(0.3, 0.12, 0.3), dzMat(0x3a2410), 0, 0.06, 0); m(new THREE.CylinderGeometry(0.03, 0.06, 0.22, 10), gm, 0, 0.23, 0); m(new THREE.CylinderGeometry(0.18, 0.07, 0.26, 18), gm, 0, 0.47, 0); for (const s of [-1, 1]) { const h = m(new THREE.TorusGeometry(0.07, 0.018, 6, 12), gm, s * 0.19, 0.5, 0); h.rotation.y = Math.PI / 2; } }
  else if (k === 'mirror') { m(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), dzMat(0x888888), 0, 0.6, 0); const b = m(new THREE.IcosahedronGeometry(0.32, 2), new THREE.MeshLambertMaterial({color: 0xe8eef8, emissive: 0x3a3a50, flatShading: true}), 0, 0, 0); o.userData.ball = b; }
  return o;
}
// ---- キャラの見た目：体の色と、頭・背中につける物（動きはジャン／マネのまま） ----
function charGlow() {
  for (const key in chars) { const c = chars[key], base = c.em || 0, on = key === S.pick; for (const m of c.mats) m.emissive.setHex(on ? (base ? 0x6a4a10 : 0x3a2a08) : base); }
}
function makeAcc(k, rig) {
  const top = rig === 'jan' ? 0.98 : 0.82, head = new THREE.Group(), body = new THREE.Group(), ud = {};
  const M = (c, e) => new THREE.MeshLambertMaterial({color: c, emissive: e || 0});
  const G = c => new THREE.MeshBasicMaterial({color: c});
  const add = (g, geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  if (k === 'neko') {
    for (const s of [-1, 1]) { const e = add(head, new THREE.ConeGeometry(0.13, 0.24, 4), M(0xe8955a), s * 0.25, top + 0.04, 0); e.rotation.set(0, Math.PI / 4, -s * 0.35); const i = add(head, new THREE.ConeGeometry(0.07, 0.14, 4), M(0xffa0b4), s * 0.25, top + 0.02, 0.04); i.rotation.set(0, Math.PI / 4, -s * 0.35); }
    const tl = add(body, new THREE.TorusGeometry(0.2, 0.04, 6, 14, Math.PI * 1.2), M(0xe8955a), 0, 0.32, -0.3); tl.rotation.set(0, Math.PI / 2, 0.4);
  } else if (k === 'kappa') {
    add(head, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 20), M(0xf2f8ff), 0, top + 0.02, 0);
    const r = add(head, new THREE.TorusGeometry(0.26, 0.04, 6, 20), M(0xb8d84a), 0, top, 0); r.rotation.x = Math.PI / 2;
    const sh = add(body, new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4e8a3a), 0, 0.42, -0.22); sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 1, 0.55);
  } else if (k === 'ninja') {
    // ジャンはもともと鉢巻をしているので、口元の覆面と額の金具だけ足す
    add(head, new THREE.BoxGeometry(0.8, 0.26, 0.05), M(0x1a1a2a), 0, 0.17, 0.35);
    add(head, new THREE.BoxGeometry(0.2, 0.09, 0.02), M(0xc8d0dc, 0x202020), 0, 0.53, 0.37);
    const sh = add(body, new THREE.OctahedronGeometry(0.12, 0), M(0x9aa4b4, 0x101010), 0.12, 0.5, -0.24); sh.scale.set(1, 1, 0.25);
  } else if (k === 'alien') { ud.bob = [];
    for (const s of [-1, 1]) { const st = add(head, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), M(0x6ad07a), s * 0.17, top + 0.13, 0); st.rotation.z = -s * 0.35;
      const b = add(head, new THREE.SphereGeometry(0.06, 12, 8), G(0x9aff6a), s * 0.23, top + 0.28, 0); b.userData.y0 = b.position.y; ud.bob.push(b); }
  } else if (k === 'robo') {
    add(head, new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), M(0x8a96a8), 0, top + 0.1, 0);
    ud.blink = add(head, new THREE.SphereGeometry(0.05, 12, 8), G(0xff3a3a), 0, top + 0.23, 0);
    add(head, new THREE.BoxGeometry(0.62, 0.11, 0.04), G(0x4ae8ff), 0, 0.5, 0.41);
    for (const s of [-1, 1]) { const b = add(head, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), M(0x8a96a8), s * 0.44, 0.42, 0); b.rotation.z = Math.PI / 2; }
  } else if (k === 'oni') {
    for (const s of [-1, 1]) { const h = add(head, new THREE.ConeGeometry(0.07, 0.26, 10), M(0xfff0b0), s * 0.2, top + 0.08, 0.06); h.rotation.z = -s * 0.3; }
    for (let i = 0; i < 6; i++) add(body, new THREE.BoxGeometry(0.11, 0.12, 0.47), M(i % 2 ? 0x1a1a1a : 0xffc020), -0.275 + i * 0.11, 0.12, 0.02);
  } else if (k === 'king' || k === 'queen') {
    const gold = M(0xffc83a, 0x5a3a00);
    if (k === 'king') { add(head, new THREE.CylinderGeometry(0.22, 0.22, 0.13, 20, 1, true), gold, 0, top + 0.05, 0);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(head, new THREE.ConeGeometry(0.045, 0.12, 6), gold, Math.sin(a) * 0.21, top + 0.17, Math.cos(a) * 0.21); }
      add(head, new THREE.OctahedronGeometry(0.04), M(0xe8343a, 0x400000), 0, top + 0.05, 0.23); }
    else { add(head, new THREE.TorusGeometry(0.2, 0.025, 6, 16, Math.PI), gold, 0, top - 0.02, 0.12);
      add(head, new THREE.OctahedronGeometry(0.055), M(0x6ac8ff, 0x103050), 0, top + 0.17, 0.12); }
    const cape = add(body, new THREE.BoxGeometry(0.66, 0.74, 0.03), M(k === 'king' ? 0xb0102a : 0x6a2aa0), 0, 0.4, -0.25); cape.rotation.x = 0.12;
    const col = add(body, new THREE.TorusGeometry(0.3, 0.05, 6, 18), M(0xffffff), 0, 0.78, 0); col.rotation.x = Math.PI / 2;
  } else if (k === 'goldJ' || k === 'goldM') {
    ud.halo = add(head, new THREE.TorusGeometry(0.26, 0.025, 6, 28), G(0xfff2a0), 0, top + 0.22, 0); ud.halo.rotation.x = Math.PI / 2; ud.halo.userData.y0 = ud.halo.position.y;
  }
  head.userData = ud; return {head, body};
}
function applyChar(key, k) {
  const c = chars[key]; if (!c) return;
  const it = DZ.char.find(x => x.k === k && x.side === (key === 'jan' ? 'L' : 'R')) || DZ.char[key === 'jan' ? 0 : 1];
  if (c.skin === it.k) return;
  c.skin = it.k; c.em = it.em || 0;
  for (const m of c.mats) m.color.setHex(it.t);
  // 金の像が形を共有しているので、外した物は捨てずに外すだけ
  if (c.acc) { c.acc.parent?.remove(c.acc); c.accB.parent?.remove(c.accB); }
  const a = makeAcc(it.k, key); c.acc = a.head; c.accB = a.body;
  (c.root.getObjectByName('head') || c.root).add(a.head); (c.root.getObjectByName('body') || c.root).add(a.body);
  charGlow();
  const id = key === 'jan' ? 'handJ' : 'handM', e = $(id); e.querySelector('.who').textContent = it.name; e.setAttribute('aria-label', it.name + 'を選ぶ');
}
// ---- 両手・ロボの手の見た目 ----
// 両手：出す方の腕を写して、反対の肩につける（鏡うつし）。もとの反対の腕は隠す。毎フレーム、出す方の腕の動きを写す
// ロボの手：出す方の手（と写した手）を金属にして、手首に輪と光る点をつける
const ROBO_M = new THREE.MeshLambertMaterial({color: 0xb8c4d4, emissive: 0x141c28}), ROBO_ORIG = new WeakMap();
function handNodes(c) { const j = c.key === 'jan'; return {arm: c.root.getObjectByName(j ? 'arm_r' : 'arm_l'), hand: c.root.getObjectByName(j ? 'hand_r' : 'hand_l'), other: c.root.getObjectByName(j ? 'arm_l' : 'arm_r')}; }
function applyHands(c) {
  const key = `${ul('twin')}${ul('robo')}`; if (c.handKey === key) return; c.handKey = key;
  const n = handNodes(c); if (!n.arm || !n.hand) return;
  if (c.twin) { c.twin.arm.parent?.remove(c.twin.arm); c.twin = null; }
  if (n.other) n.other.visible = true;
  if (c.wrist) { c.wrist.parent?.remove(c.wrist); c.wrist = null; }
  n.hand.traverse(o => { if (o.isMesh && ROBO_ORIG.has(o)) { o.material = ROBO_ORIG.get(o); ROBO_ORIG.delete(o); } });
  if (ul('robo')) {
    n.hand.traverse(o => { if (o.isMesh) { ROBO_ORIG.set(o, o.material); o.material = ROBO_M; } });
    const w = new THREE.Group(), ring = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), new THREE.MeshLambertMaterial({color: 0x5a6678})); ring.position.y = -0.04; w.add(ring);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({color: 0x4ae8ff})); led.name = 'robo_led'; led.position.set(0, -0.04, 0.1); w.add(led);
    n.hand.add(w); c.wrist = w;
  }
  if (ul('twin')) {
    const arm = n.arm.clone(true); arm.name = 'twin_arm'; const hand = arm.children.find(o => o.name === n.hand.name); if (hand) hand.name = 'twin_hand';
    arm.position.x = -n.arm.position.x; arm.scale.x = -1; n.arm.parent.add(arm); if (n.other) n.other.visible = false;
    c.twin = {arm, hand, src: n.arm, srcHand: n.hand};
    for (const h of HANDS) { const o = n.hand.getObjectByName('hand_' + h); if (o?.visible) setHand(c, h); }
  }
  c.leds = []; c.root.traverse(o => { if (o.name === 'robo_led') c.leds.push(o); });
}
function stepHands() {
  const on = Math.sin(clock.elapsedTime * 6) > -0.2;
  for (const key in chars) { const c = chars[key]; applyHands(c); const w = c.twin;
    if (w) { const q = w.src.quaternion; w.arm.quaternion.set(q.x, -q.y, -q.z, q.w); if (w.hand) w.hand.quaternion.copy(w.srcHand.quaternion); }
    if (c.leds) for (const l of c.leds) l.visible = on;
  }
}
let scenery = null, scenK = '', scenR = 0; const ornObj = {};
function applyDesign() {
  if (!S.dz) return;
  const L = STAGE_LOOK[S.dz.stage] || STAGE_LOOK.base;
  document.body.style.background = L.bg; dais.material.color.setHex(L.dais); ring.material.color.setHex(L.ring);
  hemi.color.setHex(L.sky); hemi.groundColor.setHex(L.gnd); rim.color.setHex(L.rim);
  if (scenK !== S.dz.stage || scenR !== PILE_R) { if (scenery) { scene.remove(scenery); scenery.traverse(o => { o.geometry?.dispose(); }); } scenery = buildScenery(S.dz.stage, PILE_R); scene.add(scenery); scenK = S.dz.stage; scenR = PILE_R; }
  applyChar('jan', S.dz.cL); applyChar('mane', S.dz.cR);
  const C = DZ.coin.find(c => c.k === S.dz.coin) || DZ.coin[0]; MAT.copper.color.setHex(C.c); MAT.copper.emissive.setHex(C.e);
  for (const it of DZ.orn) {
    const on = !!S.dz.orn[it.k];
    if (on && !ornObj[it.k]) { ornObj[it.k] = makeOrn(it.k); scene.add(ornObj[it.k]); }
    if (ornObj[it.k]) { ornObj[it.k].visible = on; if (it.slot >= 0) { const q = ornPos(it.slot); ornObj[it.k].position.set(q.x, 0, q.z); ornObj[it.k].rotation.y = Math.atan2(-q.x, -q.z); } else ornObj[it.k].position.set(0, 3.3, -0.4); }
  }
}
function stepDesign(dt) {
  if (!S.dz.open && S.money >= 1e5 && started) checkDesignOpen();
  const t = clock.elapsedTime;
  if (S.dz.coin === 'rainbow') MAT.copper.color.setHSL((t * 0.15) % 1, 0.85, 0.55);
  const mb = ornObj.mirror; if (mb && mb.visible) { mb.userData.ball.rotation.y = t * 0.9; }
  if (scenery?.userData.earth) scenery.userData.earth.rotation.y = t * 0.05;
  for (const key in chars) { const a = chars[key].acc; if (!a) continue;
    if (a.userData.blink) a.userData.blink.visible = Math.sin(t * 5) > -0.3;
    if (a.userData.bob) a.userData.bob.forEach((b, i) => { b.position.y = b.userData.y0 + Math.sin(t * 3 + i * 2) * 0.03; });
    if (a.userData.halo) { a.userData.halo.rotation.z = t * 1.5; a.userData.halo.position.y = a.userData.halo.userData.y0 + Math.sin(t * 2) * 0.02; } }
  if (scenery?.userData.blink) scenery.children.forEach((c, i) => { if (c.material?.isMeshBasicMaterial) c.visible = Math.sin(t * 2.3 + i * 1.7) > -0.85; });
}
// 置いた置物の下に物が埋まっていたら、積み直す
function clearOrnSpot() { rebuildQuiet(); }
function renderDesign() {
  $('dzTabs').innerHTML = DZ_TABS.map(([k, n]) => `<button data-dt="${k}" class="${dzTab === k ? 'on' : ''}" role="tab" aria-selected="${dzTab === k}">${n}</button>`).join('');
  const h = have(), list = DZ[dzTab]; let seen = true;
  $('dzList').innerHTML = list.map((it, i) => {
    const own = !!S.dz.own[it.k] || it.p === 0, show = devOn || i === 0 || own || seen; if (!own) seen = false;
    const sw = dzTab === 'char' ? `<i class="sw ch ${it.side}" style="background:#${it.t.toString(16).padStart(6, '0')}"></i>` : `<i class="sw${dzTab === 'coin' ? ' coin' : ''}" style="background:${it.sw || '#' + it.c.toString(16).padStart(6, '0')}"></i>`;
    if (!show) return `<div class="row locked"><div><h3>？？？</h3></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (!own) return `<div class="row dz" data-dz="${it.k}"><div><h3>${sw}${it.name}</h3></div><button class="buy" data-dk="${it.k}" data-p="${it.p}" ${h < it.p ? 'disabled' : ''} aria-label="${it.name}を${fmt(it.p)}Jで買う">${fmt(it.p)}J</button></div>`;
    const using = dzTab === 'orn' ? !!S.dz.orn[it.k] : dzTab === 'char' ? S.dz['c' + it.side] === it.k : S.dz[dzTab] === it.k;
    const label = dzTab === 'orn' ? (using ? 'しまう' : '置く') : (using ? '使用中' : '使う');
    return `<div class="row dz own${using ? ' using' : ''}" data-dz="${it.k}"><div><h3>${sw}${it.name}</h3></div><button class="buy use2${using && dzTab !== 'orn' ? ' max' : ''}" data-du="${it.k}" ${using && dzTab !== 'orn' ? 'disabled' : ''} aria-label="${it.name}を${label}">${label}</button></div>`;
  }).join('');
}
function useDz(k) {
  if (dzTab === 'orn') { S.dz.orn[k] = !S.dz.orn[k]; applyDesign(); if (S.dz.orn[k]) clearOrnSpot(); }
  else if (dzTab === 'char') { const it = DZ.char.find(x => x.k === k); S.dz['c' + it.side] = k; applyDesign(); }
  else { S.dz[dzTab] = k; applyDesign(); }
  sfx('tap'); save(); renderDesign();
}
$('dzTabs').addEventListener('click', e => { const b = e.target.closest('[data-dt]'); if (!b || b.dataset.dt === dzTab) return; dzTab = b.dataset.dt; sfx('tap'); renderDesign(); $('dzList').scrollTop = 0; });
$('dzList').addEventListener('click', e => {
  const b = e.target.closest('.buy'); if (!b || b.disabled) return;
  if (b.dataset.du) { useDz(b.dataset.du); return; }
  const it = DZ[dzTab].find(x => x.k === b.dataset.dk); if (!it || S.dz.own[it.k] || have() < it.p) return;
  S.money -= it.p; S.dz.own[it.k] = 1; spend(it.p); sfx('buy'); buzz('win');
  useDz(it.k); hud(); $('dzList').querySelector(`.row[data-dz="${it.k}"]`)?.classList.add('flash');
});

// ================= ワイプのカメラ（クエスト中は自動でゆっくり動く） =================
const cine = new THREE.PerspectiveCamera(34, 4 / 3, 0.05, 120);
const cP = new THREE.Vector3(), cT = new THREE.Vector3(), cP2 = new THREE.Vector3(), cT2 = new THREE.Vector3();
const ease = u => u * u * (3 - 2 * u);
let floorY = 0.3;
const lookChar = (k, u, o, p, t) => { const sp = spots[k], b = sp.yaw - Math.sign(sp.yaw) * 0.8 + (u - 0.5) * 0.7 + Math.sin(o) * 0.15, r = 1.6 - u * 0.4; p.set(sp.x + Math.sin(b) * r, 1.4 - u * 0.15, Math.cos(b) * r); t.set(sp.x * 0.9, 1.05, 0); };
const SHOTS = [
  // 高い空から、ぐるっとまわる
  (u, s, o, p, t) => { const a = o + u * 0.8, r = 5.4 * s; p.set(Math.sin(a) * r, 4.6 * s + 1.4, Math.cos(a) * r); t.set(0, 0.4, 0); },
  // 真上から見おろして、まわる
  (u, s, o, p, t) => { const a = o + u * 1.0; p.set(Math.sin(a) * 0.6, 7.2 * s + 2.2 - u * 1.2, Math.cos(a) * 0.6); t.set(0, 0, 0); },
  // 地面すれすれを横にすべる
  (u, s, o, p, t) => { const d = Math.cos(o) > 0 ? 1 : -1, x = (u * 2 - 1) * 2.3 * s * d, z = 2.1 * s; p.set(x, 0.28, z); t.set(x * 0.3, 0.45, 0); },
  // 二人の背中ごし
  (u, s, o, p, t) => { p.set(Math.sin(o) * 0.5, 1.75 - u * 0.35, -2.4 - (1 - u) * 1.3); t.set(0, 0.75, 0.9); },
  // ジャンに寄る
  (u, s, o, p, t) => lookChar('jan', u, o, p, t),
  // マネに寄る
  (u, s, o, p, t) => lookChar('mane', u, o, p, t),
  // 二人のあいだ、下から見上げる
  (u, s, o, p, t) => { p.set(Math.sin(o) * 0.35, 0.32 + u * 0.1, 1.3 + u * 0.9); t.set(0, 1.3, -0.3); },
  // お金の山へゆっくり近づく
  (u, s, o, p, t) => { const r = (4.6 - u * 2.0) * s; p.set(Math.sin(o) * r, 0.9 + 0.7 * s - u * 0.3, Math.cos(o) * r); t.set(0, 0.35, 0); },
];
const CDUR = 11, CBL = 4;
let cc = null, cn = null, cHist = [];
const pickShot = () => { let i; do i = Math.random() * SHOTS.length | 0; while (cHist.includes(i)); cHist = [...cHist, i].slice(-3); return {i, o: Math.random() * Math.PI * 2, t: 0}; };
function stepCine(dt) {
  const s = PILE_R / 2.62;
  if (!cc) { cHist = [0]; cc = {i: 0, o: Math.random() * Math.PI * 2, t: 0}; }
  cc.t += dt;
  if (cc.t > CDUR - CBL) { cn ||= pickShot(); cn.t += dt; }
  SHOTS[cc.i](Math.min(1, cc.t / CDUR), s, cc.o, cP, cT);
  if (cn) { SHOTS[cn.i](cn.t / CDUR, s, cn.o, cP2, cT2); const b = ease(Math.min(1, cn.t / CBL)); cP.lerp(cP2, b); cT.lerp(cT2, b); if (cn.t >= CBL) { cc = cn; cn = null; } }
  // お金の山にもぐらない
  floorY += (surf(cP.x, cP.z, 0.5) + 0.22 - floorY) * Math.min(1, dt * 3); if (cP.y < floorY) cP.y = floorY;
  // 手持ちカメラのような、ごくわずかな揺れ
  const w = clock.elapsedTime; cP.x += Math.sin(w * 0.7) * 0.03; cP.y += Math.sin(w * 0.9 + 1) * 0.02;
  cine.position.copy(cP); cine.lookAt(cT);
}
function renderPip() {
  const w = innerWidth, h = Math.round(w * 3 / 4), H = innerHeight;
  renderer.setScissorTest(true); renderer.setViewport(0, H - h, w, h); renderer.setScissor(0, H - h, w, h);
  cine.aspect = w / h; cine.updateProjectionMatrix(); renderer.render(scene, cine);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, H);
}

// ================= ループ =================
const clock = new THREE.Clock();
let started = false, pulse = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  { const now = Date.now(); if (started && now - wallT > 5000) welcomeBack(); wallT = now; }
  if (started) { roundT += dt; while (steps.length && steps[0].s <= roundT) steps.shift().fn(); }
  for (const k in chars) chars[k].mixer.update(dt);
  stepCoins(dt); stepPile(dt); stepBigs(dt); stepDesign(dt); stepHands(); stepAuto(dt); stepRoomba(dt); stepMoney(dt);
  if (winT > 0) { winT = Math.max(0, winT - dt); const c = $('winChip'), sec = Math.ceil(winT); c.hidden = !winT; if (c.dataset.s != sec) { c.dataset.s = sec; c.textContent = '勝ちっぱなし ' + sec; if (!winT && openSheet === 'shop') renderShop(); } }
  if (started && questOpen()) { questT += dt; if (questT >= QUEST_SEC) { questT -= QUEST_SEC; questEarn(); } }
  pulse += dt; if (glow.visible) { beamMat.opacity = 0.42 + 0.18 * Math.sin(pulse * 5); halo.rotation.z += dt; }
  if (Q.isOpen()) { if (Q.pipOn()) { stepCine(dt); renderPip(); } }
  else { cc = cn = null; controls.update(); renderer.render(scene, camera); }
  Q.frame(dt, cv);
});
Promise.all([load('jan'), load('mane')]).then(([j, m]) => {
  chars.jan = j; chars.mane = m;
  setHandsUI(); setTend(S.tend, true); questTab(); applyWide(); rebuild(); topTier(); $('money').textContent = fmt(S.money);
  { const p = S.pick; S.pick = null; choose(p); }
  hud(); const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 400);
  started = true; round(); startTutorial(); welcomeBack(); save();
}).catch(() => { $('load').innerHTML = '<div>読み込めませんでした。<br>もう一度開いてください。</div>'; });
