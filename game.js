// ジャン・マネー 試作 v0.28.1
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
const DEF = {money: 0, streak: 0, mult: 1, best: 0, tend: 'rock', pick: 'jan', open: 6, up: {}, spd100: 1, lv100: 1, sound: false, vib: true, handsUI: true, tut: 0, last: Date.now(), rounds: 0, pend: 0, pip: true, q: QDEF(), ura: {}, st: {}, ach: {}, tix: {dbl: 0, win: 0}, tixB: {dbl: 0, win: 0}, eq: {on: []}, autoOff: false, xp: 0, rank: 1, chests: [], dly: null};
let hadSave = false;
// ジャーマネの最大は9999垓。それより上は増えない
const MAX_J = 9999e20;
// セーブの読み込み：localStorage、その控え、アプリ（iOS）が持っているファイルの中から、こわれていない一番新しいものを使う。
// アップデートで localStorage が消えても、アプリのファイルから戻る。形が変わったら SAVE_VER を上げて migrate に足す
const SAVE_VER = 3;
function loadRaw() {
  const c = [];
  for (const k of [KEY, KEY + '.bak']) { try { const o = JSON.parse(localStorage.getItem(k)); if (o && typeof o === 'object') c.push(o); } catch (e) {} }
  try { if (typeof globalThis.__nativeSave === 'string') { const o = JSON.parse(globalThis.__nativeSave); if (o && typeof o === 'object') c.push(o); } } catch (e) {}
  return c.reduce((a, o) => (!a || (o.last || 0) > (a.last || 0)) ? o : a, null);
}
function migrate(o) { const v = o.ver || 1; /* v1→v2：形は同じ。ここから先の変更はここに足す */ if (v < 3) { o.sound = false; o.vib = true; } /* v3：音は最初オフ、振動は最初オン（1回だけ） */ o.ver = SAVE_VER; return o; }
let S = (() => { try { const s = loadRaw(); if (s) { migrate(s); hadSave = true; const o = {...DEF, ...s, up: {...s.up}}; delete o.stance; if (!s.lv100) o.lv100 = 0; if (!s.spd100) o.spd100 = 0; /* 前の保存は段の置きかえをする */ o.q = {...QDEF(), ...(s.q || {})}; o.q.items = {...o.q.items}; o.q.seen = {...o.q.seen}; o.ura = {...(s.ura || {})}; o.tix = {dbl: 0, win: 0, ...(s.tix || {})}; o.tixB = {dbl: 0, win: 0, ...(s.tixB || {})}; o.eq = {on: [...((s.eq && s.eq.on) || [])]}; if (o.pick !== 'jan' && o.pick !== 'mane') o.pick = 'jan'; return o; } } catch (e) {} return structuredClone(DEF); })();
const dzDef = () => ({open: false, own: {base: 1, copper: 1, jan: 1, mane: 1}, stage: 'base', coin: 'copper', orn: {}, cL: 'jan', cR: 'mane', glove: 'gNone', cos: 'cNone', size: 'sz1', font: 'fBase', pose: {jan: {dx: 0, dz: 0, ry: 0}, mane: {dx: 0, dz: 0, ry: 0}}});
S.dz = Object.assign(dzDef(), S.dz || {}); S.dz.own = {...S.dz.own, fBase: 1}; if (S.handsUI === false) S.dz.own.uiHands = 1; /* 前の版で札を消していた人は、そのまま消せる */ S.dz.orn = {...S.dz.orn}; S.dz.pose = {jan: {dx: 0, dz: 0, ry: 0, ...(S.dz.pose?.jan || {})}, mane: {dx: 0, dz: 0, ry: 0, ...(S.dz.pose?.mane || {})}};
S.hs = Object.assign({use: 'base', own: {}}, S.hs || {}); S.hs.own = {...S.hs.own}; S.taka = {...(S.taka || {})}; S.st = {...(S.st || {})}; S.ach = {...(S.ach || {})}; S.st.peak = Math.max(S.st.peak || 0, S.money || 0, S.runMax || 0); if (S.ura && S.ura.slot) { S.ura = {...S.ura, tower: 1}; delete S.ura.slot; }
if (!(S.money <= MAX_J)) S.money = Number.isFinite(S.money) ? MAX_J : 0;
let bakT = 0;
function save() {
  S.last = Date.now(); S.ver = SAVE_VER; let j;
  try { j = JSON.stringify(S); } catch (e) { return; }
  try { localStorage.setItem(KEY, j); if (S.last - bakT > 60e3) { bakT = S.last; localStorage.setItem(KEY + '.bak', j); } } catch (e) {}
  try { globalThis.webkit?.messageHandlers?.save?.postMessage(j); } catch (e) {} // iOS：アプリのファイルにも写す
}
// 閉じる（裏へ回す）ときに時刻を残し、戻ってきたら必ず「留守の間」の受け取り画面を出す
addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (typeof welcomeBack === 'function' && started) welcomeBack(); });
addEventListener('pagehide', save);
addEventListener('pageshow', () => { if (typeof welcomeBack === 'function' && started) welcomeBack(); });
// アプリの中の画面では「裏に回った」合図が来ないことがあるので、画面が止まっていた時間を毎フレーム見張る
let wallT = Date.now();

// ================= 強化（ショップ） =================
// 最初は10個が買える。次の10個は鍵付きで見えていて、上から1つずつ解放する。解放するたびに、その下にまだ見えていなかった1つが現れる。
// 全部で約100個の予定。いまは22個。Lv0のときは効き目なし（ふつうの遊び方）になるよう作ってある。
const pct = v => Math.round(v * 1000) / 10 + '%', x1 = v => '×' + (Math.round(v * 100) / 100);
// じゃんけんの速さは100段。Lv0は最初の半分の速さ、Lv100で前の最大（約7倍）
const SPD_TOP = 0.9 ** 12 / 2;
const UP = [
  {k: 'prize', name: '基本賞金', hint: '当たったときのもとの額', max: 100, val: l => Math.floor(5 * 1.35 ** l), show: v => fmt(v) + 'J', price: l => Math.floor(20 * 1.55 ** l)},
  {k: 'fight', name: 'ファイトマネー', hint: '1回ごとにかならず入る額', max: 100, val: l => Math.floor((1 + l) * 1.06 ** l), show: v => fmt(v) + 'J', price: l => Math.floor(25 * 1.33 ** l)},
  {k: 'cap', name: '連勝倍率の上限', hint: '連勝で伸びる倍率の天井', max: 100, val: l => 5 + l, show: v => '×' + v, price: l => Math.floor(150 * 1.4 ** l)},
  {k: 'speed', name: 'じゃんけんの速さ', hint: '1回のじゃんけんが速くなる', max: 100, val: l => 2 * SPD_TOP ** (l / 100), show: v => Math.round(200 / v) + '%', price: l => Math.floor(5000 * 1.6 ** l)},
  {k: 'call', name: '掛け声の短縮', hint: '前置きを省いてテンポアップ', max: 100, val: l => l, show: v => ['最初はグーから', '「最初は」なし', '「グー」もなし', '「ジャン」もなし', '「ポン」だけ', '「ショ」だけ'][Math.min(5, Math.floor(v / 20))] + '・' + Math.round(100 / 0.997 ** v) + '%', price: l => Math.floor(2e4 * 1.57 ** l)},
  {k: 'growth', name: '連勝の伸び', hint: '当たり1回で上がる倍率', max: 50, val: l => 0.5 + 0.05 * l, show: v => '+' + (Math.round(v * 100) / 100), price: l => Math.floor(300 * 1.6 ** l)},
  {k: 'crit', name: '大当たり', hint: '当たりがときどき大当たりになる確率', max: 25, val: l => 0.02 * l, show: pct, price: l => Math.floor(500 * 1.7 ** l)},
  {k: 'keep', name: '倍率の持ち越し', hint: 'はずれても残る倍率の割合', max: 10, val: l => 0.05 * l, show: pct, price: l => Math.floor(1000 * 2 ** l)},
  {k: 'aikoUp', name: 'あいこの上乗せ', hint: 'あいこ1回で上がる倍率', max: 40, val: l => 1 + 0.1 * l, show: v => '+' + (Math.round(v * 100) / 100), price: l => Math.floor(400 * 1.6 ** l)},
  {k: 'away', name: '留守番の時間', hint: '閉じている間も稼ぐ最大の時間', max: 16, val: l => 8 + l, show: v => Math.round(v * 10) / 10 + '時間', price: l => Math.floor(800 * 1.8 ** l)},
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
// どの強化も、最後の1段は財布の上限で買える値段まで。いちばん高いのは速さの最後の1段（9400垓ほど）
// どの強化も100段にそろえる。前の段の数（m0）で値と値段を細かく割る。最後の段の値と値段は前と同じ
UP.forEach(u => { if (u.max >= 100) return; const M = u.m0 = u.max, v0 = u.val, p0 = u.price; u.max = 100;
  u.val = l => v0(l * M / 100); u.price = l => Math.max(1, Math.floor(p0(l * M / 100))); });
UP.forEach(u => { if (u.k !== 'speed') { const f = u.price; u.price = l => Math.min(f(l), 9e23); } });
const U = k => UP.find(u => u.k === k);
const lv = k => S.up[k] || 0;
const uv = k => { const v = U(k).val(lv(k)), f = typeof TKF !== 'undefined' && TKF[k]; return f ? f(v) : v; };
const unlockPrice = i => i < 10 ? [40, 100, 200, 350][Math.max(0, i - 6)] : Math.floor(500 * 3 ** (i - 10));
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
// 前の12段の速さを、同じ速さの100段に置きかえる（一度だけ）
if (!S.spd100) { const L = S.up.speed || 0; if (L) S.up.speed = Math.min(100, Math.max(0, Math.round(100 * Math.log(0.9 ** L * 2 ** (-L / 12)) / Math.log(SPD_TOP)))); S.spd100 = 1; }
// 前の段の数で上げていた強化を、100段の同じところへ置きかえる（一度だけ）
if (!S.lv100) { const OLD = {call: 5, growth: 50, crit: 25, keep: 10, aikoUp: 40, away: 16, tendBonus: 50, tendRate: 20, insure: 20, aikoFight: 20, critMul: 34, streak10: 50, rain: 20, tempo: 10};
  for (const k in OLD) if (S.up[k]) S.up[k] = Math.min(100, Math.round(S.up[k] * 100 / OLD[k])); S.lv100 = 1; }
const others = u => UP.reduce((a, v) => a + (v === u ? 0 : lv(v.k)), 0);
const capLv = u => devOn ? u.max : Math.min(u.max, 10 + 10 * Math.floor(others(u) / CAP_STEP));
const capNeed = u => CAP_STEP * (Math.floor(others(u) / CAP_STEP) + 1) - others(u);
// ================= 裏ショップ（クエストが開くと現れる） =================
const URA = [
  {k: 'wide', name: '広場を広げる', hint: '黄色の枠が広がる', max: 5, show: v => v ? '+' + v + '段' : 'もとの広さ', price: l => Math.floor(5e8 * 30 ** l), ch: 3},
  {k: 'roomba', name: 'ルンバ', hint: '小銭を吸って紙にまとめる', max: 5, show: v => v ? 'Lv' + v : 'なし', price: l => Math.floor(1e8 * 12 ** l), ch: 1},
  {k: 'soko', name: '倉庫', hint: '王冠100個を1棟にまとめて置く', max: 10, show: v => v + '棟', price: l => Math.floor(2e12 * 4 ** l), ch: 6},
  {k: 'twin', name: '両手', hint: '両手で出す。賞金', max: 1, show: v => v ? '×2' : '×1', price: () => 3e9, ch: 2},
  {k: 'robo', name: 'ロボットの手', hint: 'さらに賞金', max: 1, show: v => v ? '×3' : '×1', price: () => 5e11, need: 'twin', ch: 5},
  {k: 'auto', name: '自動購入', hint: 'ショップの強化を自動で買う', max: 1, show: v => v ? autoLine() : 'なし', price: () => 2e9, ch: 3},
  {k: 'skip', name: '演出の短縮', hint: '帯や決着の間を短くする', max: 1, show: v => v ? 'あり' : 'なし', price: () => 8e8, ch: 2, tg: 1},
  {k: 'slow', name: 'ゆったり最速', hint: 'ゆっくり動いて、稼ぎは今の速さのまま', max: 1, show: v => v ? 'あり' : 'なし', price: () => 1e15, ch: 6, tg: 1, lockF: () => !devOn && lv('speed') < 100, lockT: 'じゃんけんの速さLv100で'},
  {k: 'ufo', name: 'UFOキャッチャー', hint: '札束や金をつかんで取る', max: 1, show: v => v ? 'あり' : 'なし', price: () => 3e8, ch: 2, tab: 'asobi'},
  {k: 'tower', name: '札束タワー', hint: '高く積む', max: 1, show: v => v ? 'あり' : 'なし', price: () => 4e10, ch: 4, tab: 'asobi'},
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
const dzCount = () => S.dz ? Object.keys(S.dz.own).filter(k => ['stage', 'char', 'coin', 'orn', 'glove', 'cos', 'size', 'font'].some(t => DZ[t].some(it => it.k === k && it.p > 0))).length : 0;
const autoLv = () => { const d = dzCount(); let i = 0; AUTO_LV.forEach((a, j) => { if (d >= a.d) i = j; }); return i; };
const autoLine = () => { const i = autoLv(), a = AUTO_LV[i]; return `Lv${i + 1}・${a.every}秒ごと` + (a.ura ? '・拡張も' : a.unlock ? '・解放も' : ''); };
let autoT = 0, autoToastT = 0;
const TIX = [
  {k: 'win', name: '10秒勝ちっぱなし', hint: '10秒間、選んだ方が勝ち続ける', price: n => Math.floor(1e8 * 4 ** n), ch: 1},
  {k: 'dbl', name: '倍々チケット', hint: '今の金額を倍にする', price: n => Math.floor(1e10 * 10 ** n), ch: 4},
];
const ul = k => S.ura[k] || 0;
// 裏ショップは第1章をクリアしたら開く（前の版でもう開いていた人はそのまま）
if (S.uraOn === undefined) S.uraOn = hadSave && questOpen();
const uraOpen = () => devOn || !!S.uraOn;
// 裏ショップの品は、クエストの章をクリアするごとに並ぶ
const chDone = () => Math.floor((S.q.clear || 0) / 10);
// ================= 装備（クエストの章をクリアすると1つずつ手に入る。3つまで付けられ、じゃんけん場に効く） =================
const EQ = [
  {k: 'fist', name: '石の拳', hint: 'グーで当たると賞金×2', ch: 1, ic: '✊'},
  {k: 'mirror', name: '鏡の盾', hint: 'あいこのあとに当たると賞金×2', ch: 2, ic: '🛡'},
  {k: 'glass', name: '読心メガネ', hint: '得意の手を出しやすさ+10%', ch: 3, ic: '👓'},
  {k: 'charm', name: '粘りのお守り', hint: 'はずれても連勝倍率が半分残る', ch: 4, ic: '🧿'},
  {k: 'band', name: '倍率のはちまき', hint: '1勝ごとの倍率の伸び+50%', ch: 5, ic: '🎌'},
  {k: 'koban', name: '招きの小判', hint: 'ファイトマネー×2', ch: 6, ic: '💰'},
  {k: 'zori', name: '早足のぞうり', hint: '次の勝負までが少し早い', ch: 7, ic: '👡'},
  {k: 'cape', name: '空のマント', hint: '大当たりしやすさ+3%', ch: 8, ic: '🧣'},
  {k: 'helm', name: '宇宙のヘルメット', hint: '10連勝のボーナス×2', ch: 9, ic: '🪖'},
  {k: 'ring', name: '双子の指輪', hint: '3人でひとり勝ちすると×4', ch: 10, ic: '💍'},
  {k: 'lamp', name: '地下のランプ', hint: 'あいこの倍率の伸び+50%', ch: 11, ic: '🏮'},
  {k: 'crown', name: 'じゃんけんの冠', hint: '賞金×1.5', ch: 12, ic: '👑'},
];
const EQ_SLOTS = 3;
const eqOwn = e => devOn || chDone() >= e.ch;
const eqOn = k => { const e = EQ.find(x => x.k === k); return !!e && S.eq.on.includes(k) && eqOwn(e); };
const eqOpen = () => EQ.some(eqOwn);
const chLock = it => !devOn && (it.ch || 0) > chDone();
const chRow = (it, tag) => `<div class="row locked"${tag}><div><h3>？？？</h3><p>第${it.ch}章クリアで</p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
const handMul = () => (ul('twin') ? 2 : 1) * (ul('robo') ? 3 : 1);
const fxFast = () => !!ul('skip') && !S.skipOff;
const slowOn = () => !!ul('slow') && !S.slowOff && (devOn || lv('speed') >= 100);
const rk = () => slowOn() ? U('speed').val(0) : uv('speed'); // じゃんけんの動きの速さ（ゆったり最速なら最初の速さ）
const slowMul = () => slowOn() ? 0.92 * U('speed').val(0) / uv('speed') : 1; // ゆったりでも稼ぎは今の速さのまま
// ---- お宝：10種類×素材。上から順に1つずつ買う。章クリアと★で並ぶ（URA6＋TIX2＋手18＋お宝274＝300） ----
const TK_MAT = ['木', '竹', '石', '土', '鉄', '銅', '真鍮', '銀', '金', '白金', '翡翠', '琥珀', '珊瑚', '真珠', '瑠璃', '水晶', '紅玉', '蒼玉', '翠玉', '金剛石', '月光', '星屑', '太陽', '虹', '雷', '龍', '神', '無限'];
const xs = v => '×' + (Math.round(v * 100) / 100);
const TAKA = [
  {k: 'mamo', noun: 'お守り', hint: '賞金', n: 28, ch: 1, eff: n => 1.05 ** n, show: xs},
  {k: 'saif', noun: '財布', hint: 'ファイトマネー', n: 28, ch: 1, eff: n => 1.05 ** n, show: xs},
  {k: 'toke', noun: '時計', hint: 'じゃんけんの速さ', n: 28, ch: 2, eff: n => 0.993 ** n, show: v => Math.round(100 / v) + '%'},
  {k: 'chiz', noun: '地図', hint: '宝箱の中身', n: 28, ch: 3, eff: n => 1.08 ** n, show: xs},
  {k: 'kutu', noun: '靴', hint: '留守番の稼ぎ', n: 28, ch: 4, eff: n => 1.06 ** n, show: xs},
  {k: 'bous', noun: '帽子', hint: '勇者の稼ぎ', n: 28, ch: 5, eff: n => 1.06 ** n, show: xs},
  {k: 'suzu', noun: '鈴', hint: 'できごと', n: 27, ch: 6, eff: n => 1.08 ** n, show: xs},
  {k: 'rasi', noun: '羅針盤', hint: '大当たり', n: 27, ch: 7, eff: n => 0.002 * n, show: v => '+' + Math.round(v * 1000) / 10 + '%'},
  {k: 'neko', noun: '招き猫', hint: '連勝倍率の上限', n: 24, ch: 8, eff: n => n, show: v => '+' + v},
  {k: 'ougi', noun: '扇', hint: '倍率の持ち越し', n: 24, ch: 9, eff: n => 0.004 * n, show: v => '+' + Math.round(v * 1000) / 10 + '%'},
];
const TK_ST = [1, 5, 20, 100]; // 最後の4つは★で並ぶ
TAKA.forEach((f, fi) => { const m = f.n - TK_ST.length, cnt = {};
  f.items = Array.from({length: f.n}, (_, t) => {
    const it = {k: f.k + t, name: TK_MAT[t] + 'の' + f.noun};
    if (t < m) { it.ch = Math.min(12, f.ch + Math.floor(t * (13 - f.ch) / m)); const j = cnt[it.ch] = (cnt[it.ch] || 0) + 1; it.p = Math.floor(1e8 * 3.5 ** (it.ch - 1) * 2.5 ** (j - 1) * (1 + 0.15 * fi)); }
    else { it.st = TK_ST[t - m]; it.ch = 12; it.p = Math.min(9e23, Math.floor(1e15 * 100 ** (t - m) * (1 + 0.15 * fi))); }
    return it; }); });
const TAKA_ALL = TAKA.flatMap(f => f.items);
const tkN = k => S.taka[k] || 0, tkE = k => { const f = TAKA.find(x => x.k === k); return f.eff(tkN(k)); };
const TKF = {prize: v => Math.floor(v * tkE('mamo')), fight: v => Math.floor(v * tkE('saif')), speed: v => v * tkE('toke'), awayRate: v => v * tkE('kutu'),
  crit: v => v + tkE('rasi'), cap: v => v + tkE('neko'), keep: v => v + tkE('ougi')};
const tkLock = it => chLock(it) || (!devOn && (it.st || 0) > (S.star || 0));
const tkNext = f => f.items[tkN(f.k)];
const uraCount = () => URA.filter(u => ul(u.k)).length + TIX.filter(t => S.tixB[t.k] > 0).length + HSTY.filter(it => it.p === 0 || S.hs.own[it.k]).length + TAKA.reduce((a, f) => a + tkN(f.k), 0);
const URA_ALL = () => URA.length + TIX.length + HSTY.length + TAKA_ALL.length;
function takaRows(h) {
  return TAKA.map(f => {
    const n = tkN(f.k), it = f.items[n], first = f.items[0];
    if (!n && chLock(first)) return chRow(first, '');
    const head = `<div class="sub">${f.noun}<span>${n}/${f.n}・${f.hint}${f.show(f.eff(n))}</span></div>`;
    const owned = n ? `<p class="tkown">${f.items.slice(0, n).map(x => x.name.replace('の' + f.noun, '')).join('・')}</p>` : '';
    if (!it) return head + owned;
    if (tkLock(it)) return head + owned + (it.st && !chLock(it) ? `<div class="row locked"><div><h3>？？？？</h3><p>★${it.st}で</p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>` : chRow(it, ''));
    return head + owned + `<div class="row ura tk" data-tkr="${f.k}"><div><h3>${it.name}</h3><p>${f.hint}：${f.show(f.eff(n))} → <b>${f.show(f.eff(n + 1))}</b></p></div>` +
      `<button class="buy" data-tkf="${f.k}" data-p="${it.p}" ${h < it.p ? 'disabled' : ''} aria-label="${it.name}を${fmt(it.p)}Jで買う">${fmt(it.p)}J</button></div>`;
  }).join('');
}
function takaBuy(k) { const f = TAKA.find(x => x.k === k), it = f && tkNext(f); if (!it || tkLock(it) || have() < it.p) return false;
  S.money -= it.p; S.taka[k] = tkN(k) + 1; spend(it.p); return it; }
let msView = 'day', achOn = false;
let uraTab = 'mono';
// ---- 起動の演出（約3秒、2回目からは半分）。タップで飛ばせる ----
function intro(l) {
  const k = reduce ? 0 : (S.introN || 0) ? 0.5 : 1; S.introN = (S.introN || 0) + 1;
  if (!k) { l.style.opacity = 0; setTimeout(() => l.remove(), 400); return; }
  const P = Array.from({length: 56}, (_, i) => { const a = i / 56 * Math.PI * 2 + Math.random() * 0.3, r = 120 + Math.random() * 260, kind = i % 4 === 0 ? 'bill' : i % 9 === 0 ? 'bar' : '';
    return `<i class="ic ${kind}" style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;--r:${Math.round(Math.random() * 900 - 450)}deg;--d:${(Math.random() * 0.15).toFixed(2)}"></i>`; }).join('');
  l.className = 'load intro'; l.style.setProperty('--k', k);
  l.innerHTML = `<div class="irays"></div><div class="iflash"></div>${P}<b class="ij">ジャン</b><b class="im">マネー</b><div class="ilogo"><b>ジャン・マネー</b><small id="iCount">0J</small></div>`;
  const ts = [], at = (t, f) => ts.push(setTimeout(f, t * k * 1000));
  at(0.35, () => { sfx('thud'); buzz('thud'); }); at(0.75, () => { sfx('thud'); buzz('thud'); });
  at(1.2, () => { sfx('jp'); setTimeout(() => sfx('coin'), 120); buzz('boot'); });
  at(1.25, () => { const c = $('iCount'), t0 = performance.now(), dur = 1100 * k;
    const f = now => { if (!c.isConnected) return; const e = Math.min(1, (now - t0) / dur); c.textContent = fmt(Math.floor(MAX_J * e ** 4)) + 'J'; if (e < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  let gone = false; const out = () => { if (gone) return; gone = true; ts.forEach(clearTimeout); l.classList.add('out'); setTimeout(() => l.remove(), 350); save(); };
  at(2.7, out); l.addEventListener('pointerdown', () => { unlockAudio(); out(); });
}
// ================= 裏ショップのあそび：UFOキャッチャーと札束タワー（どちらも腕で決まる。運だけのものは入れない） =================
// 遊べる回数は2つで共通。3分ごとに1回たまる（最大3回）。ない時は今の稼ぎの80回分で1回（買って遊ぶと少し損、ただの回は得）
const MINI_GAP = 180, MINI_MAX = 3;
const miniSync = () => { const m = S.mini || (S.mini = {n: 1, t: Date.now()}); if (m.n >= MINI_MAX) { m.t = Date.now(); return m; }
  const add = Math.floor((Date.now() - m.t) / (MINI_GAP * 1000)); if (add > 0) { m.n = Math.min(MINI_MAX, m.n + add); m.t = m.n >= MINI_MAX ? Date.now() : m.t + add * MINI_GAP * 1000; } return m; };
const miniPrice = () => Math.max(100, perRound() * 80);
const miniWait = () => { const m = miniSync(); return m.n >= MINI_MAX ? 0 : Math.max(0, Math.ceil((m.t + MINI_GAP * 1000 - Date.now()) / 1000)); };
const miniInfo = () => URA.some(u => u.tab && ul(u.k)) ? `<div class="sub">あそべる回数<span>${miniSync().n}/${MINI_MAX}</span></div>` : '';
const UFO_P = {bill: {v: 15, p: 0.8, w: 34, h: 16, n: '札束'}, bag: {v: 30, p: 0.68, w: 28, h: 26, n: 'コイン袋'}, bar: {v: 60, p: 0.56, w: 32, h: 14, n: '金の延べ棒'},
  gem: {v: 150, p: 0.44, w: 20, h: 20, n: '宝石'}, cat: {v: 500, p: 0.28, w: 30, h: 32, n: '金の招き猫'}};
const TW_H = 18, TW_W = 120, TW_MAX = 20;
let mini = null;
function ufoPile() { const a = [], kinds = ['bill', 'bill', 'bill', 'bag', 'bag', 'bar', 'bar', 'gem', 'cat'];
  for (let i = 0; i < 16; i++) a.push(ufoItem(kinds[Math.floor(Math.random() * kinds.length)])); return a; }
function ufoItem(t) { const d = UFO_P[t]; return {t, x: 90 + Math.random() * 190, y: 392 - d.h / 2 - Math.random() * 46, r: (Math.random() - 0.5) * 0.5}; }
function miniOpen(k) {
  mini = {k, ph: 'move', x: 100, y: 46, dir: 1, open: 1, held: null, t: 0, msg: '', got: null,
    pile: k === 'ufo' ? ufoPile() : null, tw: null, fx: []};
  $('miniTtl').textContent = URA.find(u => u.k === k).name; $('mini').hidden = false; miniUi(); unlockAudio(); sfx('tap');
  if (!mini.raf) { let last = performance.now(); const f = now => { if (!mini) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; miniStep(dt); miniDraw(); mini.raf = requestAnimationFrame(f); }; mini.raf = requestAnimationFrame(f); }
}
function miniClose() { if (!mini) return; cancelAnimationFrame(mini.raf); mini = null; $('mini').hidden = true; save(); hud(); }
function miniUi() {
  if (!mini) return; const m = miniSync(), busy = mini.k === 'ufo' ? mini.ph !== 'move' : !!mini.tw && mini.tw.ph !== 'swing' && mini.tw.ph !== 'end', w = miniWait();
  $('miniN').textContent = `あと${m.n}回` + (m.n < MINI_MAX && w ? `・${Math.floor(w / 60)}:${String(w % 60).padStart(2, '0')}` : '');
  const go = $('miniGo'), spinning = mini.k === 'tower' && mini.tw && mini.tw.ph === 'swing';
  if (spinning) { go.textContent = 'おとす'; go.disabled = false; go.dataset.p = ''; }
  else if (busy) { go.disabled = true; }
  else if (m.n > 0) { go.disabled = false; go.textContent = mini.k === 'ufo' ? 'つかむ' : 'つみはじめる'; go.dataset.p = ''; }
  else { const p = miniPrice(); go.disabled = have() < p; go.textContent = `1回 ${fmt(p)}J`; go.dataset.p = p; }
  $('miniMsg').textContent = mini.msg;
}
function miniPay() { const m = miniSync(); if (m.n > 0) { if (m.n >= MINI_MAX) m.t = Date.now(); m.n--; return true; }
  const p = miniPrice(); if (have() < p) return false; S.money -= p; spend(p); return true; }
function miniGo() {
  if (!mini) return;
  if (mini.k === 'tower' && mini.tw && mini.tw.ph === 'swing') { twDrop(); miniUi(); return; }
  if (mini.k === 'ufo' ? mini.ph !== 'move' : mini.tw && mini.tw.ph !== 'end') return;
  if (!miniPay()) return; mini.msg = ''; save(); hud();
  if (mini.k === 'ufo') { mini.ph = 'down'; sfx('call'); buzz('soft'); }
  else { mini.tw = {stack: [{x: 150, w: TW_W}], cur: {x: 40, w: TW_W, dir: 1}, ph: 'swing', n: 0, perf: 0, combo: 0, cam: 0, bits: [], t: 0}; sfx('call'); }
  miniUi();
}
function miniWin(v, name, big) {
  v = Math.max(1, Math.floor(v)); S.money += v; spill(v, 0, S.pick); gainPop(v, true); mini.msg = `${name} +${fmt(v)}J`;
  mini.fx.push({t: 0, v, big}); sfx('win'); setTimeout(() => sfx('coin'), 200); buzz(big ? 'jackpot' : 'win');
  if (big) { banner(name + '！', 'big'); sfx('fever'); } save(); hud();
}
function miniStep(dt) {
  mini.fx = mini.fx.filter(f => (f.t += dt) < 1.6);
  if (mini.k === 'tower') { twStep(dt); mini.t += dt; if (mini.t > 0.5) { mini.t = 0; miniUi(); } return; }
  const m = mini, sp = 95;
  if (m.ph === 'move') { m.x += m.dir * sp * dt; if (m.x > 284) { m.x = 284; m.dir = -1; } if (m.x < 90) { m.x = 90; m.dir = 1; } m.t += dt; if (m.t > 0.5) { m.t = 0; miniUi(); } }
  else if (m.ph === 'down') { // 下にある一番上の品か、床まで
    const tgt = m.pile.filter(o => Math.abs(o.x - m.x) < UFO_P[o.t].w / 2 + 6).sort((a, b) => (a.y - UFO_P[a.t].h / 2) - (b.y - UFO_P[b.t].h / 2))[0];
    const floor = tgt ? tgt.y - UFO_P[tgt.t].h / 2 - 8 : 380; m.y += 170 * dt;
    if (m.y >= floor) { m.y = floor; m.ph = 'grab'; m.t = 0; m.tgt = tgt; }
  } else if (m.ph === 'grab') { m.t += dt; m.open = Math.max(0, 1 - m.t / 0.35);
    if (m.t >= 0.4) { const o = m.tgt; m.res = 'miss';
      if (o) { const d = UFO_P[o.t], off = Math.abs(o.x - m.x) / (d.w / 2 + 6), p = d.p * (1 - 0.55 * off);
        const r = Math.random(); m.res = r < p ? 'hold' : r < p + (1 - p) * 0.45 ? 'slip' : 'miss';
        if (m.res !== 'miss') { m.held = o; m.pile.splice(m.pile.indexOf(o), 1); m.slipY = 120 + Math.random() * 140; } }
      m.ph = 'up'; sfx(m.res === 'miss' ? 'aiko' : 'tap'); }
  } else if (m.ph === 'up') { m.y -= 130 * dt;
    if (m.held) { m.held.x = m.x; m.held.y = m.y + 22; if (m.res === 'slip' && m.y < m.slipY) { const o = m.held; m.held = null; m.fall = o; o.vy = 0; m.msg = 'あっ…！'; sfx('lose'); buzz('warn'); } }
    if (m.y <= 46) { m.y = 46; m.ph = m.held ? 'carry' : 'back'; if (!m.held && m.res === 'miss') m.msg = 'おしい！'; }
  } else if (m.ph === 'carry') { m.x -= 120 * dt; m.held.x = m.x; m.held.y = m.y + 22; if (m.x <= 38) { m.x = 38; m.ph = 'drop'; m.t = 0; m.open = 1; m.fall2 = m.held; m.held = null; m.fall2.vy = 0; } }
  else if (m.ph === 'drop') { const o = m.fall2; o.vy += 900 * dt; o.y += o.vy * dt;
    if (o.y > 430) { const d = UFO_P[o.t]; miniWin(perRound() * d.v, d.n, o.t === 'cat' || o.t === 'gem'); stc('ufo'); m.pile.push(ufoItem(['bill', 'bill', 'bag', 'bar', 'gem', 'cat'][Math.floor(Math.random() * 6)])); m.fall2 = null; m.ph = 'back'; } }
  else if (m.ph === 'back') { m.open = 1; m.x += 120 * dt; if (m.x >= 100) { m.x = 100; m.ph = 'move'; miniUi(); } }
  if (m.fall) { const o = m.fall, d = UFO_P[o.t]; o.vy += 900 * dt; o.y += o.vy * dt; const fl = 392 - d.h / 2 - Math.random() * 4; if (o.y >= fl) { o.y = fl; m.pile.push(o); m.fall = null; } }
  if (m.ph !== 'grab' && m.ph !== 'drop' && m.ph !== 'carry' && !m.held && m.ph !== 'down') m.open = Math.min(1, m.open + dt * 3);
}
// 札束タワー：左右に動く札束を、下の札束にぴったり重ねる。はみ出た分は落ちて細くなる。ずれたら終わり
const twSpeed = n => 110 + n * 11;
const twPay = (n, perf) => Math.floor(6 * n + 0.6 * n * n + 10 * perf);
function twDrop() {
  const t = mini.tw, top = t.stack[t.stack.length - 1], c = t.cur, dx = c.x - top.x;
  if (Math.abs(dx) <= 4) { c.x = top.x; t.perf++; t.combo++; sfx(t.combo >= 3 ? 'rup' : 'coin'); buzz(t.combo >= 3 ? 'rup' : 'ok'); if (t.combo >= 3) c.w = Math.min(TW_W, c.w + 6); t.flash = 0.3; }
  else { const l = Math.max(c.x - c.w / 2, top.x - top.w / 2), r = Math.min(c.x + c.w / 2, top.x + top.w / 2), ov = r - l; t.combo = 0;
    if (ov <= 2) { t.bits.push({x: c.x, w: c.w, y: t.stack.length, vy: 0, dy: 0, r: 0}); t.ph = 'fall'; t.t = 0; sfx('lose'); buzz('fail'); return; }
    const cutX = dx > 0 ? r + (c.w - ov) / 2 : l - (c.w - ov) / 2; t.bits.push({x: cutX, w: c.w - ov, y: t.stack.length, vy: 0, dy: 0, r: 0}); c.x = (l + r) / 2; c.w = ov; sfx('tap'); buzz('soft'); }
  t.stack.push({x: c.x, w: c.w}); t.n++;
  if (t.n >= TW_MAX) { t.ph = 'fall'; t.t = 0; t.top = true; return; }
  t.cur = {x: t.n % 2 ? 260 : 40, w: c.w, dir: t.n % 2 ? -1 : 1};
}
function twEnd() {
  const t = mini.tw, v = twPay(t.n, t.perf) * perRound(); t.ph = 'end'; if (t.n > (S.st.tw || 0)) S.st.tw = t.n;
  if (t.n <= 0) { mini.msg = 'くずれた…'; sfx('lose'); save(); miniUi(); return; }
  miniWin(v, t.top ? 'てっぺん' : `${t.n}だん`, t.n >= 15); if (t.perf) mini.msg += `・ぴったり${t.perf}回`; miniUi();
}
function twStep(dt) {
  const t = mini.tw; if (!t) return; t.flash = Math.max(0, (t.flash || 0) - dt);
  if (t.ph === 'swing') { const c = t.cur, sp = twSpeed(t.n); c.x += c.dir * sp * dt; const m = c.w / 2 + 8; if (c.x > 300 - m) { c.x = 300 - m; c.dir = -1; } if (c.x < m) { c.x = m; c.dir = 1; } }
  if (t.ph === 'fall') { t.t += dt; if (t.t > 0.9) twEnd(); }
  const want = Math.max(0, t.stack.length - 9) * TW_H; t.cam += (want - t.cam) * Math.min(1, dt * 6);
  t.bits = t.bits.filter(b => { b.vy += 900 * dt; b.dy += b.vy * dt; b.r += dt * (b.x > 150 ? 3 : -3); return b.dy < 600; });
}
function billDraw(g, x, y, w, glow) {
  x = Math.round(x - w / 2); y = Math.round(y); w = Math.round(w); if (w < 1) return;
  g.fillStyle = '#1f6a3a'; g.fillRect(x, y, w, TW_H); g.fillStyle = glow ? '#bff7cf' : '#3fa864'; g.fillRect(x, y + 2, w, TW_H - 6); g.fillStyle = '#7fd69a'; g.fillRect(x, y + 3, w, 2);
  const bw = Math.min(14, w); g.fillStyle = '#efe6c4'; g.fillRect(x + Math.round((w - bw) / 2), y, bw, TW_H); g.fillStyle = '#c9b46a'; g.fillRect(x + Math.round((w - bw) / 2), y + TW_H - 3, bw, 1);
}
function towerDraw(g, W, H) {
  const t = mini.tw, base = 400;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1a0d3a'); sky.addColorStop(1, '#3a1f6e'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const cam = t ? t.cam : 0; g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 24; i++) { const sy = ((i * 53 + cam * 0.3) % H); g.fillRect((i * 97) % W, sy, 2, 2); }
  for (let i = 5; i <= TW_MAX; i += 5) { const y = base - i * TW_H + cam; if (y < 30 || y > H) continue; g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(0, y, W, 1); g.fillStyle = '#ffd23f'; g.font = '12px DotGothic16, monospace'; g.textAlign = 'right'; g.fillText(i + 'だん', W - 6, y - 3); }
  g.fillStyle = '#5a3a1a'; g.fillRect(70, base + cam, 160, 40); g.fillStyle = '#7a5226'; g.fillRect(70, base + cam, 160, 5);
  if (!t) { billDraw(g, 150, base - TW_H, TW_W); g.fillStyle = '#ffd23f'; g.font = '24px DotGothic16, monospace'; g.textAlign = 'center'; g.fillText('札束タワー', W / 2, 60); return; }
  t.stack.forEach((b, i) => billDraw(g, b.x, base - (i + 1) * TW_H + cam, b.w, t.flash > 0 && i === t.stack.length - 1));
  t.bits.forEach(b => { g.save(); g.translate(b.x, base - (b.y + 1) * TW_H + cam + b.dy + TW_H / 2); g.rotate(b.r); g.globalAlpha = 0.9; billDraw(g, 0, -TW_H / 2, b.w); g.restore(); });
  if (t.ph === 'swing') billDraw(g, t.cur.x, base - (t.stack.length + 1) * TW_H + cam - 6, t.cur.w);
  g.fillStyle = '#fff'; g.font = '30px DotGothic16, monospace'; g.textAlign = 'center'; g.fillText(t.n + 'だん', W / 2, 52);
  g.fillStyle = '#ffe27a'; g.font = '14px DotGothic16, monospace'; g.fillText('+' + fmt(twPay(t.n, t.perf) * perRound()) + 'J', W / 2, 74);
  if (t.combo >= 2) { g.fillStyle = '#7fe0ff'; g.fillText('ぴったり×' + t.combo, W / 2, 94); }
}
function miniDraw() {
  const cv = $('miniCv'), g = cv.getContext('2d'), W = 300, H = 440; g.imageSmoothingEnabled = false;
  g.fillStyle = '#140a2c'; g.fillRect(0, 0, W, H);
  if (mini.k === 'tower') { towerDraw(g, W, H); fxDraw(g, W); return; }
  // ケース
  g.fillStyle = '#2a1650'; g.fillRect(0, 0, W, 30); g.fillStyle = '#ff7ab0'; for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? '#ffd23f' : '#ff7ab0'; g.fillRect(i * 20 + 4, 10, 10, 10); }
  g.fillStyle = 'rgba(140,200,255,.08)'; g.fillRect(0, 30, W, H - 30);
  g.fillStyle = '#3a1f6e'; g.fillRect(0, 400, W, 40); g.fillStyle = '#1a0d33'; g.fillRect(8, 300, 60, 100); g.fillStyle = '#ffd23f'; g.fillRect(8, 296, 60, 6);
  g.fillStyle = '#ffd23f'; g.font = '14px DotGothic16, monospace'; g.textAlign = 'center'; g.fillText('とりだし', 38, 420);
  // 品
  const all = [...mini.pile, mini.held, mini.fall, mini.fall2].filter(Boolean).sort((a, b) => a.y - b.y); all.forEach(o => itemDraw(g, o));
  // アーム
  const m = mini, x = Math.round(m.x), y = Math.round(m.y);
  g.fillStyle = '#9aa3b8'; g.fillRect(x - 2, 30, 4, y - 30); g.fillStyle = '#c9d2e6'; g.fillRect(x - 12, y - 8, 24, 10); g.fillStyle = '#ffd23f'; g.fillRect(x - 3, y - 6, 6, 6);
  const a = 6 + m.open * 10; g.strokeStyle = '#c9d2e6'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x - a, y + 14); g.lineTo(x - a + 6, y + 24); g.moveTo(x + 8, y); g.lineTo(x + a, y + 14); g.lineTo(x + a - 6, y + 24); g.stroke();
  fxDraw(g, W);
}
function itemDraw(g, o) {
  const d = UFO_P[o.t]; g.save(); g.translate(Math.round(o.x), Math.round(o.y)); g.rotate(o.r || 0);
  if (o.t === 'bill') { g.fillStyle = '#2f8a4e'; g.fillRect(-17, -8, 34, 16); g.fillStyle = '#7fd69a'; g.fillRect(-15, -6, 30, 3); g.fillStyle = '#e8e2c8'; g.fillRect(-4, -8, 8, 16); }
  else if (o.t === 'bag') { g.fillStyle = '#b8823a'; g.fillRect(-12, -6, 24, 19); g.fillRect(-6, -13, 12, 8); g.fillStyle = '#ffd23f'; g.font = '14px DotGothic16'; g.textAlign = 'center'; g.fillText('¥', 0, 9); }
  else if (o.t === 'bar') { g.fillStyle = '#c8901a'; g.fillRect(-16, -7, 32, 14); g.fillStyle = '#ffe27a'; g.fillRect(-12, -7, 24, 5); }
  else if (o.t === 'gem') { g.fillStyle = '#3ad0ff'; g.beginPath(); g.moveTo(0, -10); g.lineTo(10, -2); g.lineTo(0, 10); g.lineTo(-10, -2); g.fill(); g.fillStyle = '#bff4ff'; g.fillRect(-4, -5, 4, 4); }
  else { g.fillStyle = '#ffc83a'; g.fillRect(-12, -6, 24, 22); g.fillRect(-11, -16, 22, 12); g.fillRect(-11, -20, 5, 5); g.fillRect(6, -20, 5, 5); g.fillStyle = '#7a4300'; g.fillRect(-6, -12, 3, 3); g.fillRect(3, -12, 3, 3); g.fillStyle = '#e8343a'; g.fillRect(-12, -3, 24, 3); g.fillStyle = '#ffe27a'; g.fillRect(12, -14, 4, 12); }
  g.restore();
}
function fxDraw(g, W) {
  mini.fx.forEach(f => { const k = f.t / 1.6, n = f.big ? 40 : 18; g.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + i, r = 30 + k * (f.big ? 180 : 110), x = W / 2 + Math.cos(a) * r, y = 200 + Math.sin(a) * r + k * k * 120;
      g.fillStyle = i % 3 ? '#ffd23f' : '#2f8a4e'; g.fillRect(Math.round(x), Math.round(y), 6, i % 3 ? 6 : 4); }
    g.font = (f.big ? 34 : 26) + 'px DotGothic16, monospace'; g.textAlign = 'center'; g.fillStyle = '#ffe27a'; g.fillText('+' + fmt(f.v) + 'J', W / 2, 200 - k * 40); g.globalAlpha = 1; });
}
$('miniGo').addEventListener('click', miniGo);
$('miniX').addEventListener('click', () => { sfx('tap'); miniClose(); });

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
// 2本指などで視点を動かしたら、右上に「元に戻す」ボタンをうっすら出す。押すと、ゆっくり元の視点にもどる
const CAM_HOME = {p: camera.position.clone(), t: controls.target.clone()}; let camBack = null;
controls.addEventListener('start', () => { camBack = null; });
controls.addEventListener('end', () => camAway());
function camAway() { const away = camera.position.distanceTo(CAM_HOME.p) > 0.25 || controls.target.distanceTo(CAM_HOME.t) > 0.15; const b = document.getElementById('camReset'); if (b) b.hidden = !away; }
function stepCam(dt) {
  if (!camBack) return; camBack.k = Math.min(1, camBack.k + dt / 0.6); const e = 1 - (1 - camBack.k) ** 3;
  camera.position.lerpVectors(camBack.p0, CAM_HOME.p, e); controls.target.lerpVectors(camBack.t0, CAM_HOME.t, e); if (camBack.k >= 1) camBack = null;
}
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
let PILE_R = 2.62; const HX0 = -27, CELL = 0.05, NX = 1080, hmap = new Float32Array(NX * NX);
function cells(x, z, r, fn) {
  const i0 = Math.max(0, Math.floor((x - r - HX0) / CELL)), i1 = Math.min(NX - 1, Math.floor((x + r - HX0) / CELL));
  const k0 = Math.max(0, Math.floor((z - r - HX0) / CELL)), k1 = Math.min(NX - 1, Math.floor((z + r - HX0) / CELL));
  for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const cx = HX0 + (i + .5) * CELL - x, cz = HX0 + (k + .5) * CELL - z; if (cx * cx + cz * cz <= r * r) fn(i + k * NX); }
}
function reserve(p) { let top = 0; cells(p.x, p.z, p.r * 0.8, j => { top = Math.max(top, hmap[j]); }); cells(p.x, p.z, p.r * 0.8, j => { hmap[j] = top + p.h; }); p.ty = top; return top; }
// 二人のまわりと、二人の前（カメラとのあいだ）には大きな物を置かない。記念像の足元も空ける
const nearChar = (x, z, r) => Math.hypot(x - spots.jan.x, z - spots.jan.z) < 0.46 + r || Math.hypot(x - spots.mane.x, z - spots.mane.z) < 0.46 + r || (S.trio && Math.hypot(x - spots.pon.x, z - spots.pon.z) < 0.46 + r);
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
  if (gather || S.pileOff) return;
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
  if (S.pileOff) return;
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
// デザインの「広さ」：Lv1が最初の広さ、Lv10で最初の10倍（半径）。Lv2からは2本指で左右にカメラを動かせる
const sizeLv = () => { const i = DZ.size.findIndex(x => x.k === S.dz.size); return i < 0 ? 0 : i; };
function applyWide() {
  const L = sizeLv(); PILE_R = Math.min(26.2, 2.62 * DZ.size[L].f + 0.5 * ul('wide')); const k = (PILE_R + 0.48) / 3.1;
  dais.scale.set(k, 1, k); ring.geometry.dispose(); ring.geometry = ringOf(3.12 * k); applyDesign();
  controls.maxDistance = 8.5 + (PILE_R - 2.62) * 2.6; camera.far = Math.max(100, controls.maxDistance + PILE_R * 3); camera.updateProjectionMatrix();
  controls.enablePan = L >= 1; controls.screenSpacePanning = false; controls.panSpeed = 1.2;
  if (!controls.enablePan) controls.target.set(0, 0.74, 0.3);
}
// 2本指で動かしても、舞台の外には出ない
function clampTarget() { if (!controls.enablePan) return; const t = controls.target, R = PILE_R * 0.9, d = Math.hypot(t.x, t.z); if (d > R) { t.x *= R / d; t.z *= R / d; } t.y = 0.74; }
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
const HANDS = ['rock', 'scissors', 'paper'], NAME = {jan: 'ジャン', mane: 'マネ', pon: 'ポン'};
const ONCE = ['saisho', 'jan', 'ken', 'pon', 'lose'];
const SPOT0 = {jan: {x: -0.62, yaw: 1.2}, mane: {x: 0.62, yaw: -1.2}};
const chars = {}, spots = {jan: {x: -0.62, z: 0, yaw: 1.2}, mane: {x: 0.62, z: 0, yaw: -1.2}, pon: {x: 0, z: -0.78, yaw: 0}};
// デザインの「配置」：二人の位置と向き（見た目だけ）
const POSE_LIM = {dx: [-0.9, 0.9], dz: [-0.9, 0.6]};
function applyPose() {
  const P = S.dz?.pose; if (!P) return;
  for (const k of ['jan', 'mane']) { const p = P[k], b = SPOT0[k]; spots[k].x = b.x + p.dx; spots[k].z = p.dz; spots[k].yaw = b.yaw + p.ry;
    const c = chars[k]; if (c) { c.root.position.x = spots[k].x; c.root.position.z = spots[k].z; c.root.rotation.y = spots[k].yaw; } }
  if (typeof glow !== 'undefined' && glow.visible && S.pick) { glow.position.x = spots[S.pick].x; glow.position.z = spots[S.pick].z; }
}
const loader = new GLTFLoader();
// 両手のときは写した手にも同じ手を出させる
function setHand(c, h) { c.root.traverse(o => { if (o.name.startsWith('hand_') && HANDS.includes(o.name.slice(5))) o.visible = o.name === 'hand_' + h; }); }
function play(c, name, fade = 0.08, from = 0) {
  const a = c.actions[name]; if (!a) return;
  if (c.current && c.current !== a) c.current.fadeOut(fade);
  a.reset(); a.time = from; a.setEffectiveWeight(1).fadeIn(fade).play(); c.current = a;
}
function load(key, model = key) {
  return import('./' + model + '.js').then(m => {
    const bin = Uint8Array.from(atob(m.default), ch => ch.charCodeAt(0)).buffer;
    return new Promise((res, rej) => loader.parse(bin, '', g => {
      const root = g.scene, mats = [];
      root.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshLambertMaterial({map: o.material.map}); mats.push(o.material); } });
      const mixer = new THREE.AnimationMixer(root), actions = {};
      for (const clip of g.animations) { const a = mixer.clipAction(clip); if (ONCE.includes(clip.name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } actions[clip.name] = a; }
      const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.8, 1.1), new THREE.MeshBasicMaterial({visible: false}));
      hit.position.y = 0.8; hit.userData.key = key; root.add(hit);
      const c = {key, rig: model, root, mixer, actions, mats, hit, current: null};
      root.rotation.order = 'YXZ'; root.position.set(spots[key].x, 0, spots[key].z); root.rotation.y = spots[key].yaw;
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
// 短い間に何度も鳴る音は間引く（連続で買ったとき音が割れないように）
const SFX_GAP = {buy: 90, coin: 60, merge: 120, thud: 80, whoosh: 120, pop: 80}, sfxT = {};
function sfx(k, fromQuest) {
  if (adMute) return;
  if (!S.sound || !ac || ac.state !== 'running') return;
  if (!fromQuest && Q && Q.isOpen()) return;
  const now = performance.now(); if (SFX_GAP[k] && now - (sfxT[k] || 0) < SFX_GAP[k]) return; sfxT[k] = now;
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
  else if (k === 'meow') { tone(700, 0, 0.12, 'triangle', 0.05, 1.5); tone(1050, 0.1, 0.22, 'triangle', 0.045, 0.6); }
  else if (k === 'thud') tone(90, 0, 0.22, 'sine', 0.12, 0.5);
  else if (k === 'roar') { tone(110, 0, 0.9, 'sawtooth', 0.06, 0.6); tone(165, 0.05, 0.8, 'square', 0.03, 0.55); }
  else if (k === 'whoosh') tone(1400, 0, 0.35, 'sine', 0.03, 0.2);
  else if (k === 'zap') { tone(1800, 0, 0.08, 'sawtooth', 0.05, 0.3); tone(120, 0.05, 0.4, 'square', 0.06, 0.5); }
  else if (k === 'pop') tone(500 + Math.random() * 500, 0, 0.12, 'triangle', 0.05, 2);
  else if (k === 'fever') [523, 659, 784, 1046, 784, 1046, 1319, 1568].forEach((f, i) => tone(f, i * 0.045, 0.1, 'square', 0.045));
  else if (k === 'heart') { tone(70, 0, 0.12, 'sine', 0.22, 0.7); tone(70, 0.18, 0.14, 'sine', 0.17, 0.7); }
  else if (k === 'geki') { tone(220, 0, 0.5, 'sawtooth', 0.05, 2.2); tone(70, 0, 0.12, 'sine', 0.22, 0.7); tone(70, 0.18, 0.14, 'sine', 0.17, 0.7); }
  else if (k === 'rank') [659, 880, 1109, 1319].forEach((f, i) => tone(f, i * 0.08, 0.18, 'triangle', 0.06));
  else if (k.startsWith('tick')) tone(400 + 170 * +k.slice(4), 0, 0.09, 'square', 0.05, 1.4);
  else if (k === 'rup') [1319, 1760, 2349].forEach((f, i) => tone(f, i * 0.05, 0.16, 'sine', 0.06));
  else if (k === 'open') { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.05, 0.25, 'square', 0.045)); tone(2093, 0.3, 0.4, 'sine', 0.04); }
  else if (k === 'mi') [880, 1175].forEach((f, i) => tone(f, i * 0.08, 0.12, 'triangle', 0.06));
  else if (k === 'jp') [523, 659, 784, 1046, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.2, 'square', 0.045));
}

// ================= 画面 =================
let shown = S.money;
function hud(bump) {
  checkDesignOpen(); msCheck();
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
  if (S.money > (S.st.peak || 0)) S.st.peak = S.money;
  if (S.money > (S.runMax || 0)) { const was = S.runMax || 0; S.runMax = S.money; if (was < STAR_AT && S.money >= STAR_AT && allClear()) { ann('mane', '転生できるようになったよ…！'); shopBadge(); } }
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
// 振動：iPhone アプリでは本物の触覚（GameView.swift の HapticBridge）、それ以外は navigator.vibrate か iOS Safari の裏ワザ
// 種類ごとに手ざわりを変える。掛け声（c0〜cP）は声と同じテンポで打つ
const HAP_WEB = {tap: 10, sel: 6, coin: 8, soft: 14, win: [18, 40, 18], lose: [10, 60, 8], aiko: [8, 50, 8], crit: [30, 40, 40], big: [30, 50, 30, 50, 40],
  c0: 6, cJ: 9, cK: 12, cP: 24, cA: [8, 40, 8], kiai: 14, buy: [14, 40, 20], unlock: [20, 40, 20, 40, 50], merge: [10, 30, 14, 30, 20], transform: [20, 30, 30, 30, 60],
  chest: [20, 40, 50], tick: 8, rup: [14, 30, 24], fever: [30, 40, 30, 40, 30], heart: [16, 120, 24], geki: [24, 90, 36], jackpot: [40, 40, 40, 40, 80, 40, 120],
  hit: 26, hurt: [30, 40, 10], ko: [50, 60, 80], clear: [20, 40, 20, 40, 60], fanfare: [20, 40, 20, 40, 20, 40, 80], rebirth: [40, 60, 40, 60, 120], thud: 22, boot: [30, 40, 60],
  ok: [12, 40, 20], warn: [20, 60, 20], fail: [30, 50, 30], poke: 14, grab: 8};
const HAP_FREE = new Set(['c0', 'cJ', 'cK', 'cP', 'cA', 'big', 'crit', 'jackpot', 'transform', 'chest', 'fever', 'unlock', 'merge', 'ko', 'clear', 'fanfare', 'rebirth', 'boot', 'geki', 'heart']);
function buzz(kind = 'tap', v) {
  if (!S.vib) return; const now = performance.now();
  if (!HAP_FREE.has(kind)) { if (now - buzzT < 90) return; buzzT = now; }
  const nat = globalThis.webkit?.messageHandlers?.haptic;
  if (nat) { try { nat.postMessage(v == null ? {k: kind} : {k: kind, v}); } catch (e) {} return; }
  const pat = HAP_WEB[kind] ?? 12;
  if (navigator.vibrate) { try { navigator.vibrate(pat); } catch (e) {} return; }
  const l = $('hapL'); if (!l) return; const n = Array.isArray(pat) ? Math.ceil(pat.length / 2) : 1;
  for (let i = 0; i < n; i++) setTimeout(() => l.click(), i * 90);
}
function say(t) { if (t) $('stamp')?.classList.remove('go'); const e = $('call'); e.hidden = !!S.callOff; e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; if (!reduce && t) e.classList.add('pop'); }
// 掛け声の文字：設定で表示/非表示、デザインの「文字」で見た目を変える
function callLook() { const e = $('call'); if (!e) return; e.className = 'call ' + (S.dz?.font || 'fBase'); e.hidden = !!S.callOff; }
function stamp(kind, big, small) {
  const e = $('stamp'); e.className = 'stamp ' + kind; e.querySelector('b').textContent = big; e.querySelector('small').textContent = small || '';
  void e.offsetWidth; e.classList.add('go');
}

// ---------- 広告 ----------
// 全面広告（区切りのいいときだけ）と、見るとごほうびがもらえる広告（いつも自分で選ぶ）。バナーは出さない。
// Webでは仮の広告画面。iOSでは webkit.messageHandlers.ads に頼み、window.__adDone(id, 結果) で返事をもらう（ios/README.md）
// 結果：true＝見終わった、false＝途中でやめた／出せなかった、null＝広告の仕組みがない（仮の画面にまかせる）
let adMute = false;
const AD_GAP = 180, AD_FIRST = 300, AD_NEW = 60, AD_STAGES = 3, BOOST_SEC = 300;
// 全面広告を止める方法は2つ：広告を1本見て24時間止める（S.adFreeUntil）／300円の買い切りでずっと止める（S.noAdsPaid、iOS側の購入 messageHandlers.iap）
const DAY_OFF = 24 * 3600 * 1000;
delete S.adsOff; // v0.19.0 の無料の切りかえはやめた
let boostT = 1, adBoot = performance.now(), adLast = 0, adBusy = false, adSeq = 0, adStage = 0;
const adWait = {};
globalThis.__adDone = (id, r) => { const f = adWait[id]; delete adWait[id]; f && f(r); };
const adsOff = () => !!S.noAdsPaid || Date.now() < (S.adFreeUntil || 0);
function adShow(kind, why) {
  return new Promise(res => {
    if (adBusy) return res(false); adBusy = true;
    const fin = ok => { adBusy = false; adLast = performance.now(); res(!!ok); };
    const fake = () => DEV_BUILD ? adFake(kind, fin) : fin(kind === 'reward');
    const n = globalThis.webkit?.messageHandlers?.ads;
    if (!n) return fake();
    const id = ++adSeq; adWait[id] = r => r === null || r === undefined ? fake() : fin(r);
    try { n.postMessage({kind, why, id}); } catch (e) { delete adWait[id]; fake(); }
  });
}
// 仮の広告画面（ここに本物の広告が入る）
function adFake(kind, fin) {
  const v = document.createElement('div'); v.className = 'adview'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', '広告');
  v.innerHTML = '<div class="adtag">広告</div><div class="adbox">AD</div><div class="adsec"></div><button class="adx" aria-label="閉じる" hidden>×</button>';
  document.body.appendChild(v); adMute = true;
  let left = kind === 'reward' ? 5 : 3; const sec = v.querySelector('.adsec'), x = v.querySelector('.adx');
  const tick = () => { sec.textContent = left > 0 ? left : ''; if (left <= 0) { x.hidden = false; return; } left--; tmr = setTimeout(tick, 1000); };
  let tmr = 0; tick();
  x.onclick = () => { clearTimeout(tmr); v.remove(); adMute = false; fin(true); };
}
// 全面広告：開いてすぐ・始めたばかりの人・フィーバーやチケット中は出さない。前の広告から3分あける
function adFull(why) {
  const t = performance.now();
  if (adsOff() || devOn || adBusy || S.rounds < AD_NEW || winT > 0 || fevLv() || jp) return Promise.resolve(false);
  if (adLast && t - adLast < AD_GAP * 1000) return Promise.resolve(false);
  if (why !== 'back' && t - adBoot < AD_FIRST * 1000) return Promise.resolve(false);
  return adShow('full', why);
}
// クエストの面が終わるたびに数え、3面ごと（章の最後は毎回）に出す
function adQuest(boss) { adStage++; if (!boss && adStage < AD_STAGES) return Promise.resolve(false); return adFull(boss ? 'chapter' : 'stage').then(ok => { if (ok) adStage = 0; return ok; }); }
function adReward(why) { return adShow('reward', why); }
// 見ると5分間、もらえるお金が2倍
const boostLeft = () => Math.max(0, ((S.boostEnd || 0) - Date.now()) / 1000);
const boostMul = () => boostLeft() > 0 ? 2 : 1;
// ================= 転生：お金と強化を最初に戻すかわりに、ずっと効く★をもらう =================
// ★1つで稼ぎ+25%。転生はクエストを全部クリアしてから開く（もう一周）。この回にいちばん持っていた額（runMax）で★の数が決まり、1兆Jから
const STAR_AT = 1e12;
const allClear = () => chDone() >= 12 || !!S.allClr;
const starGain = () => !(allClear() || devOn) || (S.runMax || 0) < STAR_AT ? 0 : Math.floor(2 * (S.runMax / STAR_AT) ** 0.4);
const starMul = () => 1 + 0.25 * (S.star || 0);
// 課金の2倍：「ずっと2倍」（買い切り）と「最初のパック」（買ってから24時間2倍）。ごほうび広告の5分2倍とも重なる（全部で最大8倍）
const PACK_MS = 24 * 3600e3;
const packLeft = () => Math.max(0, (S.packUntil || 0) - Date.now());
const payMul = () => (S.x2Paid ? 2 : 1) * (packLeft() > 0 ? 2 : 1);
const incMul = () => starMul() * boostMul() * payMul();
let starArm = false;
// 3人じゃんけん：クエスト全クリアで無料、それより前は1000兆Jで開く。開いたらショップの行でON/OFF
const TRIO_P = 1e15;
const trioOn = () => !!(S.trio && S.trioOn !== false && chars.pon);
let ponLoad = null;
function ensurePon() {
  if (chars.pon || ponLoad || !S.trio) return ponLoad;
  ponLoad = load('pon', 'jan').then(c => { chars.pon = c; c.mixer.timeScale = 1; applyChar('pon', 'pon'); applyCos?.(c); initFace?.(c); trioVis(); return c; }).catch(() => { ponLoad = null; });
  return ponLoad;
}
function trioVis() { const on = trioOn(); if (chars.pon) chars.pon.root.visible = on; $('hands').classList.toggle('trio', on); $('handP').hidden = !on; if (!on && S.pick === 'pon') choose('jan'); }
function trioRow() {
  if (!(S.trio || allClear() || (S.runMax || 0) >= TRIO_P / 100 || devOn)) return '';
  if (S.trio) { const on = S.trioOn !== false; return `<div class="row trio"><div><h3>3人じゃんけん</h3></div><button class="buy ${on ? 'use' : 'use2'}" data-trio="t" aria-pressed="${on}" aria-label="3人じゃんけんを${on ? '止める' : '始める'}">${on ? 'ON' : 'OFF'}</button></div>`; }
  const free = allClear() || devOn, ok = free || have() >= TRIO_P;
  return `<div class="row trio"><div><h3>3人じゃんけん</h3></div><button class="buy" data-trio="b" ${ok ? '' : 'disabled'} aria-label="3人じゃんけんを開く">${free ? '開く' : fmt(TRIO_P) + 'J'}</button></div>`;
}
function trioBuy(b) {
  if (b === 't') { S.trioOn = S.trioOn === false; save(); trioVis(); sfx('tap'); renderShop(); return; }
  const free = allClear() || devOn; if (!free) { if (have() < TRIO_P) return; S.money -= TRIO_P; spend(TRIO_P); }
  S.trio = 1; S.trioOn = true; save(); sfx('buy'); buzz('unlock'); renderShop(); hud();
  Promise.resolve(ensurePon()).then(() => { trioVis(); banner('3人じゃんけん！', 'big'); ann('pon', 'よろしくね！'); ann('jan', 'にぎやかになるぞ！'); });
}
function starRow() {
  if (!(S.star || allClear() || devOn)) return '';
  const g = starGain(), now = starMul(), next = 1 + 0.25 * ((S.star || 0) + g), f = v => '×' + (Math.round(v * 100) / 100);
  return `<div class="row star${starArm ? ' arm' : ''}"><div><h3>転生<span>★${S.star || 0}</span></h3><p>${g ? `${f(now)} → <b>${f(next)}</b>` : `<b>${f(now)}</b>`}</p></div>` +
    `<button class="buy${g ? '' : ' max'}" data-star="1" ${g ? '' : 'disabled'} aria-label="転生する">${g ? (starArm ? 'もう一度' : `★+${g}`) : allClear() || devOn ? fmt(STAR_AT) + 'J' : '？？？'}</button></div>`;
}
function rebirth() {
  const g = starGain(); if (!g) return;
  if (!starArm) { starArm = true; sfx('tap'); renderShop(); return; }
  starArm = false; endEv(); endJp();
  S.star = (S.star || 0) + g; S.rebirths = (S.rebirths || 0) + 1;
  S.money = 0; S.runMax = 0; S.mult = 1; S.streak = 0; S.open = 10; S.up = {hero: S.up.hero || 0};
  shown = 0; $('money').textContent = '0'; maxHit = maxShown = false;
  rebuildQuiet(); checkBig(); save(); sheet(null); hud();
  stamp('win', '転生！', `★${S.star}・×${Math.round(starMul() * 100) / 100}`); ann('jan', '生まれ変わったー！'); ann('mane', 'また一緒にがんばろうね'); rainFx(1e15); burst(0, 18, 1e15); sfx('win'); buzz('rebirth');
  for (const k in chars) poseStart(k, true);
  if (typeof achCheck === 'function') achCheck();
}
function boostUi() {
  const b = $('adBoost'), l = boostLeft(), on = S.rounds >= AD_NEW / 2 || devOn;
  b.hidden = !on; if (!on) return;
  b.classList.toggle('on', l > 0); b.disabled = l > 0;
  const tx = l > 0 ? `×2 ${Math.floor(l / 60)}:${String(Math.floor(l % 60)).padStart(2, '0')}` : '▶ ×2';
  if (b.textContent !== tx) b.textContent = tx;
}
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function choose(k) {
  if (k === 'pon' && !trioOn()) k = 'jan';
  if (S.pick === k && $('handJ').classList.contains('sel') + $('handM').classList.contains('sel') + $('handP').classList.contains('sel')) return;
  const was = S.pick; S.pick = k; sfx('tap'); if (started && was && was !== k) talk(k, 'pick');
  $('handJ').classList.toggle('sel', k === 'jan'); $('handM').classList.toggle('sel', k === 'mane'); $('handP').classList.toggle('sel', k === 'pon');
  glow.visible = true; glow.position.x = spots[k].x; glow.position.z = spots[k].z;
  charGlow();
  $('handJ').setAttribute('aria-pressed', k === 'jan'); $('handM').setAttribute('aria-pressed', k === 'mane'); $('handP').setAttribute('aria-pressed', k === 'pon');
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
function cards(H, winners) {
  [['handJ', 'jan'], ['handM', 'mane'], ['handP', 'pon']].forEach(([id, key]) => {
    const h = H && H[key], win = winners;
    const e = $(id); e.classList.remove('win', 'lose');
    if (!h) { e.classList.add('wait'); e.classList.remove('show'); e.querySelector('.ic').textContent = '✊'; e.querySelector('.lb').textContent = '？'; return; }
    if (win === undefined) { e.classList.remove('wait', 'show'); void e.offsetWidth; e.classList.add('show'); e.querySelector('.ic').textContent = HAND_UI[h][0]; e.querySelector('.lb').textContent = HAND_UI[h][1]; }
    else if (win) e.classList.add(win.includes(key) ? 'win' : 'lose');
  });
}
function setHandsUI() { applyUi(); }
function beats(a, b) { return (a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'paper') || (a === 'paper' && b === 'rock'); }

// ================= 1回のじゃんけん =================
let steps = [], roundT = 0, aiko = 0;
const aikoMul = () => Math.round((1 + aiko * (uv('aikoUp') + pk('aiko', 0)) * (eqOn('lamp') ? 1.5 : 1)) * 10) / 10;
// ================= 気合：掛け声のあいだに、選んだ側を連打すると当たりやすくなる =================
let kiai = 0, kiaiOpen = false, kiaiHit = false;
const kiaiRate = () => Math.min(0.15, kiai * 0.025);
function kiaiTap(k) {
  if (!kiaiOpen || k !== S.pick) return false;
  kiai++; const e = $('kiai'); e.textContent = '気合' + '！'.repeat(Math.min(5, 1 + (kiai / 2 | 0))); e.style.setProperty('--kz', 1 + Math.min(0.8, kiai * 0.08)); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
  sfx('tap'); buzz('kiai', Math.min(1, 0.35 + kiai * 0.1)); if (kiai === 6) poseStart(k, true); return true;
}
function round() {
  const KS = trioOn() ? ['jan', 'mane', 'pon'] : ['jan', 'mane'], both = KS.map(x => chars[x]), k = rk(), sm = slowMul(), skip = Math.min(5, Math.floor(lv('call') / 20)), kc = k * 0.997 ** lv('call');
  for (const c of both) c.mixer.timeScale = 1 / k;
  let t = 0; steps = []; roundT = 0; aiko = 0; plusNew = true; hud(); cards(); both.forEach(c => face(c, null)); chanceOff();
  const rCh = chanceRoll(), gekiWin = rCh === 'geki' && Math.random() < 0.6; kiai = 0; kiaiOpen = true; kiaiHit = false;
  const at = (s, fn) => { steps.push({s, fn}); steps.sort((a, b) => a.s - b.s); };
  if (skip === 0) {
    at(0, () => { say('最初は'); sfx('call'); buzz('c0'); both.forEach(c => { setHand(c, 'rock'); play(c, 'saisho', 0.15); }); });
    at(0.45 * kc, () => { say('グー'); sfx('call'); buzz('c0'); }); t = 0.9 * kc;
  } else if (skip === 1) {
    at(0, () => { say('グー'); sfx('call'); buzz('c0'); both.forEach(c => { setHand(c, 'rock'); play(c, 'saisho', 0.15, 0.45); }); }); t = 0.45 * kc;
  } else at(0, () => both.forEach(c => setHand(c, 'rock')));
  // 掛け声は5段階で短くなり、最後は「ショ」の一声だけになる
  if (skip <= 2) { at(t, () => { say('ジャン'); sfx('call'); buzz('cJ'); both.forEach(c => play(c, 'jan', skip === 2 ? 0.12 : 0.06)); }); t += 0.4 * kc; }
  if (skip <= 3) { at(t, () => { say('ケン'); sfx('call'); buzz('cK'); both.forEach(c => play(c, 'ken', skip === 3 ? 0.12 : 0.08)); }); t += 0.4 * kc; }
  else { at(0, () => both.forEach(c => play(c, 'ken', 0.1))); t = (skip === 5 ? 0.18 : 0.3) * kc; }
  if (rCh) { at(t, () => chanceFx(rCh)); t += (rCh === 'geki' ? 0.75 : 0.5) * k; }
  let myPick = null;
  const throwAt = (s, word, first) => {
    const H = {};
    at(s, () => {
      if (first && KS.includes(S.pick)) myPick = S.pick;
      if (first) { kiaiOpen = false; kiaiHit = !!myPick && kiai > 0 && Math.random() < kiaiRate(); if (kiai) stc('kiai', kiai); }
      // 選んでいない側は、それぞれ得意の手を出しやすい
      for (const x of KS) H[x] = favHand(x);
      // 選んだ方は「出し方」の手を出しやすい
      if (myPick) H[myPick] = S.tend === 'bal' ? HANDS[Math.random() * 3 | 0] : Math.random() < Math.min(0.95, uv('tendRate') + (eqOn('glass') ? 0.1 : 0)) ? S.tend : HANDS.filter(h => h !== S.tend)[Math.random() * 2 | 0];
      // 勝ちっぱなしチケット中は、選んだ方の手に負ける手を相手が出す（3人のときは、もう1人は同じ手のこともある）
      if (myPick && (winT > 0 || (first && (gekiWin || kiaiHit)))) { const lo = {rock: 'scissors', scissors: 'paper', paper: 'rock'}[H[myPick]]; KS.forEach((x, i) => { if (x !== myPick) H[x] = KS.length > 2 && i === 2 && Math.random() < 0.5 ? H[myPick] : lo; }); }
      say(word); sfx('pon'); buzz('cP', KS.length > 2 ? 1 : 0.85); for (const x of KS) setHand(chars[x], H[x]); both.forEach(c => play(c, 'pon', 0.05)); cards(H);
    });
    at(s + 0.35 * k, () => settle(s + 0.35 * k, H));
  };
  const settle = (s, H) => {
    const hs = [...new Set(KS.map(x => H[x]))], tie = hs.length !== 2;
    // ファイトマネーは、どちらかを選んでいるときだけ入る
    const fight = myPick ? Math.floor(uv('fight') * uv('fightMul') * pk('fight', 1) * (eqOn('koban') ? 2 : 1) * (tie ? uv('aikoFight') : 1) * incMul() * sm) : 0; if (fight) { S.money += fight; spill(fight, 0, 'jan'); }
    if (myPick && Math.random() < uv('rain') + pk('rain', 0)) { const r = uv('prize') * 10; S.money += r; spill(r, 0, myPick); gainPop(r, true); rainFx(r); toast(TIERS[fxTier(r / 10)].name + 'の雨！ +' + fmt(r) + 'J'); }
    if (tie) {
      aiko++; hud(true); sfx('aiko'); setTimeout(() => buzz('aiko'), 120); gainPop(fight); if (myPick) dly('aiko'); if (aiko >= 2 && Math.random() < 0.35) talk(Math.random() < 0.5 ? 'jan' : 'mane', 'aiko');
      at(s + 0.15 * k, () => { say('あいこで'); buzz('cA'); both.forEach(c => play(c, 'ken')); cards(); });
      throwAt(s + 0.55 * k, 'しょ'); return;
    }
    // 出た手が2種類のときだけ決着。3人で1人だけ勝つと「ひとり勝ち」で賞金3倍
    const wh = beats(hs[0], hs[1]) ? hs[0] : hs[1], winners = KS.filter(x => H[x] === wh), losers = KS.filter(x => H[x] !== wh);
    const win = myPick && winners.includes(myPick) ? myPick : winners[0], lose = myPick && losers.includes(myPick) ? myPick : losers[0], solo = KS.length > 2 && winners.length === 1 ? (eqOn('ring') ? 4 : 3) : 1; lastWinner = win;
    for (const x of winners) { play(chars[x], 'win', 0.1); face(chars[x], 'happy'); poseStart(x, true); }
    for (const x of losers) { play(chars[x], 'lose', 0.1); face(chars[x], 'sad'); poseStart(x, false); }
    cards(H, winners); voice(win, true); if (myPick && myPick !== win) voice(myPick, false);
    let jpHit = false, critHit = false;
    const am = aikoMul(), mine = myPick ? H[myPick] : null;
    if (!myPick) { say(''); burst(spots[win].x, 6, uv('prize')); }
    else if (myPick === win) {
      S.streak++; S.best = Math.max(S.best, S.streak);
      const crit = Math.random() < uv('crit') + pk('crit', 0) + (eqOn('cape') ? 0.03 : 0) + (rCh === 'geki' ? 0.4 : 0); critHit = crit; jpHit = !jp && S.rounds >= 20 && Math.random() < (crit ? 0.06 : 0.006) * (rCh === 'geki' ? 5 : 1); const fm = fevMul(); const tendB = mine === S.tend ? uv('tendBonus') : 1, ten = S.streak % 10 === 0 ? uv('streak10') * (eqOn('helm') ? 2 : 1) : 1;
      const eqM = (mine === 'rock' && eqOn('fist') ? 2 : 1) * (aiko > 0 && eqOn('mirror') ? 2 : 1) * (eqOn('crown') ? 1.5 : 1);
      const hmul = handMul(), prize = Math.floor(uv('prize') * uv('prizeMul') * pk('prize', 1) * S.mult * am * tendB * ten * hmul * (crit ? uv('critMul') + pk('critMul', 0) : 1) * (jpHit ? 30 : 1) * fm * solo * eqM * incMul() * sm);
      S.money += prize;
      S.mult = Math.min(capTotal(), Math.round((S.mult + (uv('growth') + pk('growth', 0)) * (eqOn('band') ? 1.5 : 1)) * 100) / 100);
      spill(prize, spots[win].x, win); burst(spots[win].x, Math.min(18, 8 + S.streak * 2), prize);
      const sub = [solo > 1 ? 'ひとり勝ち×3' : '', fm > 1 ? `フィーバー×${fm}` : '', S.star ? `★×${Math.round(starMul() * 100) / 100}` : '', boostMul() > 1 ? 'ブースト×2' : '', S.x2Paid ? 'ずっと×2' : '', packLeft() > 0 ? 'パック×2' : '', hmul > 1 ? (hmul > 2 ? `ロボの手×${hmul}` : '両手×2') : '', am > 1 ? `あいこ×${am}` : '', ten > 1 ? `10連勝×${ten}` : '', tendB > 1 ? `得意の手×${Math.round(tendB * 10) / 10}` : '', eqM > 1 ? `装備×${eqM}` : '', kiaiHit ? '気合！' : ''].filter(Boolean).join('・');
      say(''); if (jpHit) { stamp('win', '超大当たり！', ['×30', sub].filter(Boolean).join('・')); startJp(); } else stamp('win', crit ? '大当たり！' : solo > 1 ? 'ひとり勝ち！' : '当たり！', sub); gainPop(prize + fight); sfx('win'); buzz(jpHit ? 'jackpot' : crit ? 'crit' : ten > 1 ? 'big' : 'win'); setTimeout(() => sfx('coin'), 250);
      dly('win'); if (solo > 1) stc('solo'); dly('streak', S.streak); if (crit) dly('crit'); if (rCh) dly('chance');
    } else {
      burst(spots[win].x, 6, fight);
      const had = S.streak; S.streak = 0; S.mult = Math.max(1, Math.round((1 + (S.mult - 1) * Math.min(0.95, Math.max(eqOn('charm') ? 0.5 : 0, uv('keep') + pk('keep', 0)))) * 10) / 10);
      const ins = Math.floor(uv('prize') * (uv('insure') + pk('insure', 0))); if (ins) { S.money += ins; spill(ins, 0, myPick); }
      say(''); stamp('lose', 'はずれ', had >= 2 ? `${had}連勝でストップ` : ''); gainPop(fight + ins); sfx('lose'); if (myPick) setTimeout(() => buzz('lose'), 120);
    }
    chanceOff(); talkRound(win, lose, myPick, critHit, jpHit);
    if (myPick) { S.rounds++; const w = myPick === win; addXp((1 + (w ? 1 + Math.floor(S.streak / 5) : 0)) * (fevLv() ? 2 : 1)); dly('round'); fevApply(); }
    aiko = 0; hud(true); save(); tutorialAfterRound(myPick);
    at(s + 1.4 * k * uv('tempo') * pk('tempo', 1) * (eqOn('zori') ? 0.85 : 1) * (fxFast() ? 0.5 : 1) + (jpHit ? JP_DUR : 0), () => { say(''); round(); });
  };
  throwAt(t, skip === 5 ? 'ショ' : 'ポン', true);
}

// ================= ショップ =================
function shopBadge() {
  const n = UP.filter((u, i) => i < S.open && lv(u.k) < capLv(u) && have() >= u.price(lv(u.k)) && !(u.k === 'hero' && !lv('hero') && heroLeft())).length + (S.open < UP.length && have() >= unlockPrice(S.open) ? 1 : 0) + (S.uraNew && uraOpen() ? 1 : 0) + (S.eqNew && eqOpen() ? 1 : 0);
  const b = $('shopBadge'); b.textContent = n; b.classList.toggle('on', n > 0);
  if (S.tut === 2 && n > 0) { S.tut = 3; coach('ショップで強くなれる物が買えます。<b>ショップ</b>を開いてみましょう', $('shopBtn'), true); } }
let shopTab = 'main';
function renderShop() {
  const uo = uraOpen(); $('tabUra').hidden = !questOpen() && !uo; $('tabUra').classList.toggle('lock', !uo); $('tabUra').textContent = uo ? '裏ショップ' : '？？？'; if (!uo) shopTab = 'main';
  $('tabUra').classList.toggle('new', !!S.uraNew && shopTab !== 'ura');
  const eo = eqOpen(); $('tabEq').hidden = !questOpen() && !eo; $('tabEq').classList.toggle('lock', !eo); $('tabEq').textContent = eo ? '装備' : '？？？'; if (!eo && shopTab === 'eq') shopTab = 'main';
  $('tabEq').classList.toggle('new', !!S.eqNew && shopTab !== 'eq'); $('tabEq').classList.toggle('on', shopTab === 'eq'); $('tabEq').setAttribute('aria-selected', shopTab === 'eq');
  $('tabMain').classList.toggle('on', shopTab === 'main'); $('tabUra').classList.toggle('on', shopTab === 'ura'); $('tabMain').setAttribute('aria-selected', shopTab === 'main'); $('tabUra').setAttribute('aria-selected', shopTab === 'ura');
  if (shopTab === 'ura') return renderUra();
  if (shopTab === 'eq') return renderEq();
  const h = have();
  // 解放ずみ＋その下に鍵付きを10個
  $('shopList').innerHTML = starRow() + trioRow() + UP.map((u, i) => {
    const l = lv(u.k);
    if (i >= S.open) {
      const top = i === S.open, p = unlockPrice(i);
      return `<div class="row locked${top ? ' next' : ''}" data-k="${u.k}"><div><h3>${top ? u.name : '？？？'}${top ? `<span>${u.hint}</span>` : ''}</h3><p>${top ? '鍵がかかっています' : ''}</p></div>` +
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
function renderEq() {
  const on = S.eq.on.filter(k => EQ.some(e => e.k === k && eqOwn(e))), full = on.length >= EQ_SLOTS;
  let h = `<div class="eqslots">${Array.from({length: EQ_SLOTS}, (_, i) => { const e = EQ.find(x => x.k === on[i]); return `<div class="eqslot${e ? ' on' : ''}"${e ? ` data-eq="${e.k}"` : ''}>${e ? `<i>${e.ic}</i><span>${e.name}</span>` : '<i></i><span>あき</span>'}</div>`; }).join('')}</div>`;
  h += EQ.map(e => {
    if (!eqOwn(e)) return `<div class="row locked"><div><h3>？？？</h3><p></p></div><button class="buy" disabled aria-label="まだ持っていません">🔒</button></div>`;
    const w = on.includes(e.k);
    return `<div class="row eq${w ? ' wear' : ''}"><div><h3><i class="eqi">${e.ic}</i>${e.name}</h3><p>${e.hint}</p></div><button class="buy${w ? ' max' : ''}" data-eq="${e.k}" ${!w && full ? 'disabled' : ''} aria-label="${e.name}を${w ? '外す' : '付ける'}">${w ? '外す' : '付ける'}</button></div>`;
  }).join('');
  $('shopList').innerHTML = h;
}
function eqToggle(k) {
  const e = EQ.find(x => x.k === k); if (!e || !eqOwn(e)) return;
  S.eq.on = S.eq.on.filter(x => EQ.some(y => y.k === x && eqOwn(y)));
  if (S.eq.on.includes(k)) S.eq.on = S.eq.on.filter(x => x !== k);
  else { if (S.eq.on.length >= EQ_SLOTS) return; S.eq.on.push(k); poseStart(S.pick || 'jan', true); }
  sfx('tap'); buzz('ok'); save(); renderShop();
}
function renderUra() {
  const h = have(), UT = [['mono', 'もの'], ['te', '手'], ['taka', 'お宝'], ['asobi', 'あそび']];
  const tabs = `<div class="utabs">${UT.map(([k, n]) => `<button class="${uraTab === k ? 'on' : ''}" data-ut="${k}" aria-pressed="${uraTab === k}">${n}</button>`).join('')}<span>${uraCount()}/${URA_ALL()}</span></div>`;
  if (uraTab === 'te') { $('shopList').innerHTML = tabs + hsRows(h); return; }
  if (uraTab === 'taka') { $('shopList').innerHTML = tabs + takaRows(h); return; }
  const asobi = uraTab === 'asobi';
  $('shopList').innerHTML = tabs + URA.filter(u => asobi ? u.tab === 'asobi' : !u.tab).map(u => {
    const l = ul(u.k), max = l >= u.max, need = u.need && !ul(u.need), p = max ? 0 : u.price(l), lock = chLock(u);
    if (lock && !l) return chRow(u, ` data-ura="${u.k}"`);
    if (need) return `<div class="row locked" data-ura="${u.k}"><div><h3>？？？</h3><p></p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (!l && u.lockF && u.lockF()) return `<div class="row locked" data-ura="${u.k}"><div><h3>？？？</h3><p>${u.lockT}</p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (u.tg && l) { const on = u.k === 'skip' ? fxFast() : !S.slowOff;
      return `<div class="row ura auto${on ? ' on' : ''}" data-ura="${u.k}"><div><h3>${u.name}</h3><p>${u.hint}</p></div><button class="buy ${on ? 'use' : 'use2'}" data-tg="${u.k}" aria-pressed="${on}" aria-label="${u.name}を${on ? '切る' : '入れる'}">${on ? 'ON' : 'OFF'}</button></div>`; }
    if (u.tab && l) return `<div class="row ura auto on" data-ura="${u.k}"><div><h3>${u.name}</h3><p>${u.hint}</p></div><button class="buy use" data-play="${u.k}" aria-label="${u.name}で遊ぶ">遊ぶ</button></div>`;
    if (u.k === 'auto' && l) { const on = !S.autoOff, nx = AUTO_LV[autoLv() + 1];
      return `<div class="row ura auto${on ? ' on' : ''}" data-ura="auto"><div><h3>自動購入<span>${autoLine()}</span></h3><p>${nx ? `デザイン${dzCount()}/${nx.d}個で次へ` : 'デザインで最大'}</p></div>` +
        `<button class="buy ${on ? 'use' : 'use2'}" data-auto="1" aria-pressed="${on}" aria-label="自動購入を${on ? '止める' : '動かす'}">${on ? 'ON' : 'OFF'}</button></div>`; }
    return `<div class="row ura" data-ura="${u.k}"><div><h3>${u.name}${u.max > 1 ? `<span>Lv${l}/${u.max}</span>` : ''}</h3><p>${u.hint}：${max ? `<b>${u.show(l)}</b>` : `${u.show(l)} → <b>${u.show(l + 1)}</b>`}</p></div>` +
      `<button class="buy${max ? ' max' : ''}" data-uk="${u.k}"${max || lock ? '' : ` data-p="${p}"`} ${max || lock || h < p ? 'disabled' : ''} aria-label="${u.name}を${fmt(p)}Jで買う">${max ? (u.max > 1 ? '最大' : '持っている') : lock ? '🔒' : fmt(p) + 'J'}</button></div>`;
  }).join('') + (asobi ? miniInfo() : TIX.map(t => {
    const n = S.tix[t.k] || 0, p = t.price(S.tixB[t.k] || 0), busy = t.k === 'win' && winT > 0, lock = chLock(t);
    if (lock && !n) return chRow(t, ` data-tix="${t.k}"`);
    return `<div class="row ura tix" data-tix="${t.k}"><div><h3>${t.name}<span>×${n}</span></h3><p>${t.hint}</p></div><div class="two">` +
      `<button class="buy use" data-use="${t.k}" ${!n || busy ? 'disabled' : ''} aria-label="${t.name}を使う">使う</button>` +
      `<button class="buy" data-tk="${t.k}"${lock ? '' : ` data-p="${p}"`} ${lock || h < p ? 'disabled' : ''} aria-label="${t.name}を${fmt(p)}Jで買う">${lock ? '🔒' : fmt(p) + 'J'}</button></div></div>`;
  }).join(''));
}
function useTix(k) {
  if (!(S.tix[k] > 0)) return; S.tix[k]--;
  if (k === 'win') { winT = 10; toast('10秒間、勝ちっぱなし！'); sfx('win'); buzz('fever'); }
  else { const g = S.money; if (g > 0) { S.money += g; spill(g, 0, S.pick); gainPop(g, true); rainFx(g * 10); burst(spots[S.pick].x, 18, g); } stamp('win', '倍！', '+' + fmt(g) + 'J'); sfx('win'); buzz('jackpot'); setTimeout(() => sfx('coin'), 250); }
  save(); hud(); renderShop();
}
$('tabEq').addEventListener('click', () => { if (!eqOpen()) { sfx('tap'); toast('まだ開いていません'); return; } if (shopTab === 'eq') return; shopTab = 'eq'; if (S.eqNew) { S.eqNew = false; save(); shopBadge(); } sfx('tap'); renderShop(); $('shopList').scrollTop = 0; });
$('tabMain').addEventListener('click', () => { if (shopTab === 'main') return; shopTab = 'main'; sfx('tap'); renderShop(); $('shopList').scrollTop = 0; });
$('tabUra').addEventListener('click', () => { if (!uraOpen()) { sfx('tap'); toast('まだ開いていません'); return; } if (shopTab === 'ura') return; shopTab = 'ura'; if (S.uraNew) { S.uraNew = false; save(); shopBadge(); } sfx('tap'); renderShop(); $('shopList').scrollTop = 0; });
$('shopList').addEventListener('click', e => {
  const eqb = e.target.closest('[data-eq]'); if (eqb) { if (!eqb.disabled) eqToggle(eqb.dataset.eq); return; }
  const ut = e.target.closest('[data-ut]'); if (ut) { if (uraTab !== ut.dataset.ut) { uraTab = ut.dataset.ut; sfx('tap'); renderShop(); $('shopList').scrollTop = 0; } return; }
  const b = e.target.closest('.buy'); if (!b || b.disabled) return;
  if (b.dataset.tg) { const k = b.dataset.tg; if (k === 'skip') S.skipOff = !S.skipOff; else S.slowOff = !S.slowOff; sfx('tap'); save(); renderShop(); return; }
  if (b.dataset.play) { sheet(null); miniOpen(b.dataset.play); return; }
  if (b.dataset.tkf) { const it = takaBuy(b.dataset.tkf); if (!it) return; sfx('buy'); buzz('buy'); save(); renderShop(); hud();
    if (it.st) { banner(it.name + '！', 'big'); sfx('fever'); }
    $('shopList').querySelector(`.row[data-tkr="${b.dataset.tkf}"]`)?.classList.add('flash'); return; }
  if (b.dataset.star) { rebirth(); return; }
  if (b.dataset.trio) { trioBuy(b.dataset.trio); return; }
  if (b.dataset.use) { useTix(b.dataset.use); return; }
  if (b.dataset.hu) { S.hs.use = b.dataset.hu; sfx('tap'); save(); renderShop(); return; }
  if (b.dataset.hk) { const it = HSTY.find(x => x.k === b.dataset.hk); if (!it || S.hs.own[it.k] || have() < it.p || hsLock(it)) return;
    S.money -= it.p; S.hs.own[it.k] = 1; S.hs.use = it.k; spend(it.p); sfx('buy'); buzz('buy'); save(); renderShop(); hud();
    if (it.sec) { banner(it.name + '！', 'big'); sfx('fever'); shake(0.06, 0.2); }
    $('shopList').querySelector(`.row[data-hs="${it.k}"]`)?.classList.add('flash'); return; }
  if (b.dataset.auto) { S.autoOff = !S.autoOff; autoT = 0; sfx('tap'); save(); renderShop(); toast(S.autoOff ? '自動購入を止めました' : '自動購入を動かしました'); return; }
  if (b.dataset.tk) { const k = b.dataset.tk, p = TIX.find(t => t.k === k).price(S.tixB[k] || 0); if (have() < p || chLock(TIX.find(t => t.k === k))) return;
    S.money -= p; S.tix[k] = (S.tix[k] || 0) + 1; S.tixB[k] = (S.tixB[k] || 0) + 1; spend(p); sfx('buy'); save(); renderShop(); hud();
    $('shopList').querySelector(`.row[data-tix="${k}"]`).classList.add('flash'); return; }
  if (b.dataset.uk) { const u = URA.find(x => x.k === b.dataset.uk), l = ul(u.k), p = u.price(l); if (have() < p || l >= u.max || (u.need && !ul(u.need)) || chLock(u) || (u.lockF && u.lockF())) return;
    S.money -= p; S.ura[u.k] = l + 1; spend(p); sfx('buy');
    if (u.k === 'wide') { applyWide(); rebuildQuiet(); }
    if (u.k === 'soko') rebuildQuiet();
    if (u.k === 'auto') { S.autoOff = false; autoT = 0; }
    if (u.tab) ann('mane', u.name + 'で遊べるよ！');
    save(); renderShop(); hud(); $('shopList').querySelector(`.row[data-ura="${u.k}"]`).classList.add('flash'); return; }
  if (b.dataset.u) { // 鍵を開ける
    const i = +b.dataset.u, p = unlockPrice(i); if (i !== S.open || have() < p) return;
    S.money -= p; S.open++; spend(p); sfx('buy'); save(); renderShop(); hud();
    const row = $('shopList').querySelector(`.row[data-k="${UP[i].k}"]`); row.classList.add('flash'); ann('mane', `「${UP[i].name}」が買えるよ`); return;
  }
  const u = U(b.dataset.k), l = lv(u.k), p = u.price(l); if (have() < p || l >= capLv(u) || (u.k === 'hero' && !l && heroLeft())) return;
  S.money -= p; S.up[u.k] = l + 1; spend(p); sfx('buy'); dly('buy'); save(); renderShop(); hud();
  const row = $('shopList').querySelector(`.row[data-k="${u.k}"]`); row.classList.add('flash');
  if (u.k === 'hero' && !l) { questTab(); questT = 0; ann('jan', 'クエストに行けるぞ！'); ann('mane', '勇者さんが稼いでくれるって'); sfx('win'); buzz('unlock'); }
});
// 自動購入：決まった間隔で、使ってよい額（所持金×割合）の中で買う。強化はいちばん安い物から。段が上がると鍵と裏ショップの拡張も1つずつ
function autoPick(budget, kind) {
  let best = null; const c = (p, f, name) => { if (p <= budget && (!best || p < best.p)) best = {p, f, name}; };
  if (kind === 'up') UP.forEach((u, i) => { if (i >= S.open) return; const l = lv(u.k); if (l >= u.max || l >= capLv(u) || (u.k === 'hero' && !l)) return;
    c(u.price(l), () => { S.up[u.k] = l + 1; }, `${u.name} Lv${l + 1}`); });
  if (kind === 'unlock' && S.open < UP.length) { const i = S.open; c(unlockPrice(i), () => { S.open++; }, `「${UP[i].name}」を解放`); }
  if (kind === 'ura') URA.forEach(u => { if (u.k === 'auto' || u.tg || u.tab) return; const l = ul(u.k); if (l >= u.max || (u.need && !ul(u.need)) || chLock(u)) return;
    c(u.price(l), () => { S.ura[u.k] = l + 1; if (u.k === 'wide') applyWide(); }, u.max > 1 ? `${u.name} Lv${l + 1}` : u.name); });
  if (kind === 'ura') TAKA.forEach(f => { const it = tkNext(f); if (!it || tkLock(it)) return; c(it.p, () => { S.taka[f.k] = tkN(f.k) + 1; }, it.name); });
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
// 短い間に何度も買ったとき（自動購入・連打）は、消える演出と降ってくる演出を省いてすぐ入れ替える
const buyTs = [];
function spend() {
  const now = performance.now(); buyTs.push(now); while (buyTs.length && now - buyTs[0] > 1200) buyTs.shift();
  // 合体中なら先に済ませ、舞台の物ぜんぶ（飛んでいる物も）で残高に合わせる
  if (merging) finishMerge(); roomba.bag = 0;
  if (gather) finishGather(true);
  const rush = buyTs.length > 3 || pile.filter(p => p.state === 'gone' || p.state === 'drop').length > 30;
  const want = split(pileMoney()), rest = pile.filter(p => p.state !== 'gone');
  for (let t = TIERS.length - 1; t >= 0; t--) {
    const mine = rest.filter(p => p.tier === t), extra = mine.length - want[t];
    if (extra > 0) mine.sort((a, b) => (b.state !== 'rest') - (a.state !== 'rest') || b.ty - a.ty).slice(0, extra).forEach(p => { if (p.state === 'wait' || rush) { scene.remove(p.o); p.dead = true; } p.state = 'gone'; p.g = rush ? 1 : 0; });
    for (let j = 0; j < -extra; j++) { const n = makeObj(t, lastWinner), sp = spot(n.r, t); n.x = sp.x; n.z = sp.z; n.ty = 0; n.state = 'drop'; n.pop = 0; n.cx = n.x; n.cz = n.z; n.rush = rush; pile.push(n); }
  }
  // 一度にたくさん入れ替わるときも、演出を省く（同時に動く物は40個まで）
  if (!rush && pile.filter(p => p.state === 'gone' || p.state === 'drop').length > 40) { for (const p of pile) { if (p.state === 'gone' && !p.dead) { scene.remove(p.o); p.dead = true; p.g = 1; } if (p.state === 'drop' && p.pop === 0) p.rush = true; } }
  for (let i = pile.length - 1; i >= 0; i--) if (pile[i].dead) pile.splice(i, 1);
  restack(); pile.filter(p => p.state === 'drop' && p.pop === 0).forEach(p => { if (p.rush) { p.rush = false; p.state = 'rest'; p.y = p.ty; p.o.position.set(p.x, p.y, p.z); return; } p.y = p.ty + 0.3; p.o.position.set(p.x, p.y, p.z); });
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
$('adBoost').addEventListener('click', () => { if (boostLeft() > 0 || adBusy) return; sfx('tap'); adReward('boost').then(ok => { if (!ok) return; S.boostEnd = Date.now() + BOOST_SEC * 1000; save(); boostUi(); stamp('win', 'ブースト', '5分間 ×2'); sfx('win'); buzz('fanfare'); }); });
$('camReset').addEventListener('click', () => { sfx('tap'); camBack = {k: 0, p0: camera.position.clone(), t0: controls.target.clone()}; $('camReset').hidden = true; });
$('setBtn').addEventListener('click', () => { sfx('tap'); renderSettings(); sheet('settings'); });
$('questBtn').addEventListener('click', () => { sfx('tap'); if (!questOpen()) { toast('まだ開いていません'); return; } sheet(null); Q.show(); });
// クエストのボタンの鍵を外す
function questTab() { designTab(); const b = $('questBtn'), o = questOpen(); b.classList.toggle('lock', !o); b.querySelector('span').textContent = o ? 'クエスト' : '？？？'; b.setAttribute('aria-label', o ? 'クエスト' : 'まだ開いていません'); }
// クエスト本体は quest.js。勇者のLvは「ショップで上げた分＋クエストで上げた分」
Q = questInit({get S() { return S; }, get devOn() { return devOn; }, reduce, lv, fmt, save, sfx, buzz, money: () => shown,
  ad: {quest: adQuest, reward: adReward, closed: () => setTimeout(() => adFull('quest'), 400)},
  perRound: () => perRound(), fast: () => fxFast(),
  addMoney: g => { S.money += g; spill(g, 0, S.pick); gainPop(g, true); hud(); save(); }});
const heroEarn = () => U('hero').val(Q.total()) * tkE('bous');
// 勇者はクエストを開いていなくても戦い続け、5秒ごとにお金を持ってくる
const QUEST_SEC = 5;
let questT = 0;
function questEarn() {
  const g = Math.floor(heroEarn() * incMul()); if (g < 1) return;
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
$('designBtn').addEventListener('click', () => { sfx('tap'); if (!designOpen()) { toast('まだ開いていません'); return; } dzTab = dzTab || 'stage'; renderDesign(); sheet('design'); });
$('scrim').addEventListener('click', () => sheet(null));
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => sheet(null)));
// シートは下へなでても閉じる
document.querySelectorAll('.sheet').forEach(sh => {
  let y0 = null;
  sh.addEventListener('touchstart', e => { const sc = e.target.closest?.('.list,.set') || sh.querySelector('.list,.set'); y0 = null; if (sc && sc.scrollTop > 0) return; y0 = e.touches[0].clientY; }, {passive: true});
  sh.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translateY(${dy}px)`; }, {passive: true});
  sh.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transform = ''; y0 = null; if (dy > 90) sheet(null); });
});

// ================= 設定 =================
let wipeArm = false;
function renderSettings() { $('pileState').textContent = S.pileOff ? 'オフ' : 'オン'; $('callState').textContent = S.callOff ? '非表示' : '表示'; $('soundState').textContent = S.sound ? 'オン' : 'オフ'; $('vibState').textContent = S.vib ? 'オン' : 'オフ'; $('pipState').textContent = S.pip ? '表示' : '常に非表示'; adSetUi(); wipeArm = false; $('wipeBtn').classList.remove('arm'); $('wipeState').textContent = ''; }
// 開発モード：設定の見出しを5回続けてタップすると合言葉の欄が出る（リリース前に必ず消す）
if (DEV_BUILD) {
  let taps = 0, tapT = 0;
  $('setTitle').addEventListener('click', () => { const n = performance.now(); taps = n - tapT < 600 ? taps + 1 : 1; tapT = n; if (taps >= 5 && !devOn) { taps = 0; $('devGate').hidden = false; $('devCode').value = ''; $('devCode').focus(); } });
  const devShow = () => { $('devPanel').hidden = !devOn; $('devGate').hidden = true; $('devTag').hidden = !devOn; };
  const devAll = () => { S.open = UP.length; if (!lv('hero')) { S.up.hero = 1; questT = 0; } questTab(); save(); renderShop(); hud(); };
  const devGive = n => { n = Math.floor(n); if (n <= 0) return; S.money += n; spill(n, 0, S.pick); gainPop(n, true); save(); hud(); };
  $('devGo').addEventListener('click', () => {
    if ($('devCode').value.trim() !== DEV_CODE) { $('devCode').value = ''; toast('合言葉がちがいます'); sfx('lose'); return; }
    devOn = true; try { localStorage.setItem(DEV_KEY, '1'); } catch (e) {} devAll(); devShow(); toast('開発モード：全部表示します'); sfx('win');
  });
  $('devCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('devGo').click(); });
  $('devMoney').addEventListener('click', () => devGive(1e8));
  $('devMoney10').addEventListener('click', () => devGive(S.money * 9 || 1e4));
  $('devMax').addEventListener('click', () => { devAll(); UP.forEach(u => { S.up[u.k] = u.max; }); URA.forEach(u => { S.ura[u.k] = u.max; }); TAKA.forEach(f => { S.taka[f.k] = f.n; }); S.tix.win += 3; S.tix.dbl += 3; applyWide(); rebuildQuiet(); questTab(); save(); renderShop(); hud(); toast('全部最大にしました'); });
  $('devAway').addEventListener('click', () => { sheet(null); S.last = Date.now() - 2 * 3600 * 1000; welcomeBack(); });
  $('devEv').addEventListener('click', () => { sheet(null); startEv(EVS[evNext++ % EVS.length].k); });
  $('devJp').addEventListener('click', () => { sheet(null); startJp(jpNext++ % JPS.length); });
  let devR = 0;
  $('devChest').addEventListener('click', () => { sheet(null); chestAdd(devR++ % 4); pumpT = 0.5; });
  $('devFev').addEventListener('click', () => { sheet(null); S.streak = Math.max(S.streak, 4); S.streak = S.streak < 5 ? 4 : S.streak < 10 ? 9 : 19; hud(); toast(`次に当てると${S.streak + 1}連勝`); });
  $('devDay').addEventListener('click', () => { devDay++; sheet(null); toast('次の日にしました'); pumpT = 0.5; });
  $('devOff').addEventListener('click', () => { devOn = false; try { localStorage.removeItem(DEV_KEY); } catch (e) {} devShow(); renderShop(); hud(); toast('開発モードを切りました'); });
  devShow();
}
$('pileBtn').addEventListener('click', () => { S.pileOff = !S.pileOff; save(); rebuildQuiet(); renderSettings(); sfx('tap'); });
$('callBtn').addEventListener('click', () => { S.callOff = !S.callOff; save(); callLook(); renderSettings(); sfx('tap'); });
let noAdsPrice = '300円';
const iapPrice = {x2: '360円', pack: '120円'};
function adSetUi() {
  const paid = !!S.noAdsPaid, left = (S.adFreeUntil || 0) - Date.now();
  $('adDayBtn').hidden = paid; $('restoreBtn').hidden = paid;
  $('adDayState').textContent = left > 0 ? `あと${Math.ceil(left / 3600000)}時間` : '▶';
  $('noAdsState').textContent = paid ? '購入済み' : noAdsPrice;
  $('x2State').textContent = S.x2Paid ? '購入済み' : iapPrice.x2;
  const pl = packLeft(); $('packState').textContent = pl > 0 ? `あと${Math.ceil(pl / 3600e3)}時間` : S.packPaid ? '購入済み' : iapPrice.pack;
  $('restoreBtn').hidden = paid && S.x2Paid && S.packPaid;
}
$('adDayBtn').addEventListener('click', () => { if (adBusy) return; sfx('tap');
  adReward('dayoff').then(ok => { if (!ok) return; S.adFreeUntil = Math.max(Date.now(), S.adFreeUntil || 0) + DAY_OFF; save(); adSetUi(); toast('24時間、広告なし'); sfx('win'); }); });
const iap = kind => { const n = globalThis.webkit?.messageHandlers?.iap; if (n) n.postMessage({kind}); else toast('アプリ版で買えます'); };
$('noAdsBtn').addEventListener('click', () => { if (S.noAdsPaid) return; sfx('tap'); iap('noads'); });
$('restoreBtn').addEventListener('click', () => { sfx('tap'); iap('restore'); });
$('x2Btn').addEventListener('click', () => { if (S.x2Paid) return; sfx('tap'); iap('x2'); });
$('packBtn').addEventListener('click', () => { if (S.packPaid) return; sfx('tap'); iap('pack'); });
// iOS側から：買えた・復元できた／値段（その国の表示）
globalThis.__noAdsPaid = () => { if (!S.noAdsPaid) toast('ずっと広告なしになりました'); S.noAdsPaid = true; save(); adSetUi(); };
// 買えた・復元できた（kind は x2 か pack。at は買った時刻のミリ秒。パックの24時間は買った時から数える）
globalThis.__iapPaid = (kind, at) => {
  if (kind === 'noads') return globalThis.__noAdsPaid();
  if (kind === 'x2') { const fresh = !S.x2Paid; S.x2Paid = true; if (fresh) { stamp('win', 'ずっと2倍！', '稼ぎがいつでも×2'); ann('jan', 'ずっと2倍だー！'); ann('mane', 'ありがとう、大事にするね'); sfx('win'); buzz('fanfare'); rainFx(perRound() * 50); } }
  else if (kind === 'pack') { const fresh = !S.packPaid, t = Number(at) > 0 ? Number(at) : Date.now(); S.packPaid = true; S.packUntil = Math.max(S.packUntil || 0, Math.min(Date.now(), t) + PACK_MS); packGift();
    if (fresh) { stamp('win', '最初のパック！', packLeft() > 0 ? '24時間×2・招き猫' : '招き猫'); ann('mane', '招き猫が来たよ！'); sfx('win'); buzz('fanfare'); rainFx(perRound() * 50); } }
  else return; save(); adSetUi(); hud(); if (openSheet === 'shop') renderShop();
};
globalThis.__iapPrice = (kind, p) => { if (typeof p !== 'string' || p.length >= 20) return; if (kind === 'noads') noAdsPrice = p; else if (kind in iapPrice) iapPrice[kind] = p; else return; adSetUi(); if (openSheet === 'shop') renderShop(); };
function packOwn() { if (!S.packPaid) return; S.dz.own.maneki = 1; if (S.dz.orn.maneki === undefined) S.dz.orn.maneki = true; }
function packGift() { packOwn(); applyDesign(); if (S.dz.orn.maneki) clearOrnSpot(); }
// ショップの上に出す、お金で買う2つ（はじめの30回は出さない。買ったら消える）
globalThis.__noAdsPrice = p => { if (typeof p === 'string' && p.length < 20) { noAdsPrice = p; adSetUi(); } };
globalThis.__iapNone = () => toast('復元できる購入はありません');
globalThis.webkit?.messageHandlers?.iap?.postMessage({kind: 'check'}); // 起動時：値段と、買ってあるかをアプリにたずねる
$('pipBtn').addEventListener('click', () => { S.pip = !S.pip; save(); renderSettings(); Q.pipState(); sfx('tap'); });
$('soundBtn').addEventListener('click', () => { S.sound = !S.sound; save(); renderSettings(); sfx('tap'); });
$('vibBtn').addEventListener('click', () => { S.vib = !S.vib; save(); renderSettings(); sfx('tap'); buzz('ok'); });
$('tutBtn').addEventListener('click', () => { S.tut = 0; save(); sheet(null); startTutorial(); });
$('wipeBtn').addEventListener('click', () => {
  if (!wipeArm) { wipeArm = true; $('wipeBtn').classList.add('arm'); $('wipeState').textContent = 'もう一度押すと消えます'; return; }
  devOn = false; try { localStorage.removeItem(DEV_KEY); } catch (e) {} if ($('devPanel')) $('devPanel').hidden = true; if ($('devTag')) $('devTag').hidden = true;
  const sound = S.sound, vib = S.vib, paid = S.noAdsPaid, keepPay = {x2: S.x2Paid, pack: S.packPaid, until: S.packUntil}; S = structuredClone(DEF); S.sound = sound; S.vib = vib; if (paid) S.noAdsPaid = true; /* 買った「常に広告なし」は消さない */ if (keepPay.x2) S.x2Paid = true; if (keepPay.pack) { S.packPaid = true; S.packUntil = keepPay.until; } S.last = Date.now(); S.dz = dzDef(); packOwn(); S.hs = {use: 'base', own: {}}; S.taka = {}; endEv(); endJp(); dopaReset(); applyDesign(); maxHit = maxShown = false; save(); shown = 0; $('money').textContent = '0';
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
  if (placing) { down = null; return; }
  if (!down || down.id !== e.pointerId) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 450; down = null;
  if (moved > 8 || !quick) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const ch = drops3.filter(d => d.st === 'idle').map(d => d.o.userData.hit);
  if (ch.length) { const h = ray.intersectObjects(ch, false); if (h.length && chestTap3(h[0].object)) return; }
  if (ev && ev.o && !ev.tapped && ray.intersectObject(ev.o, true).length) { evTap(); return; }
  const hits = ray.intersectObjects(Object.values(chars).filter(c => c.root.visible !== false).map(c => c.hit), false);
  if (hits.length) { const k = hits[0].object.userData.key; if (S.pick === k && started) { if (!kiaiTap(k)) poke(k); } else choose(k); }
});
document.querySelectorAll('#tend button').forEach(b => b.addEventListener('click', () => setTend(b.dataset.t)));
// 下の札でも選べる
[['handJ', 'jan'], ['handM', 'mane'], ['handP', 'pon']].forEach(([id, k]) => {
  $(id).addEventListener('click', () => { unlockAudio(); if (S.pick === k && started && kiaiTap(k)) return; choose(k); });
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(k); } });
});

// ================= 画面の大きさ =================
// 上の財布と下のボタンにはさまれた場所の真ん中に、2人の手が来るようにずらす
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const top = $('hud').getBoundingClientRect().bottom, bot = $('dock').getBoundingClientRect().top + 28;
  const mid = (top + bot) / 2, off = h / 2 - mid;
  camera.setViewOffset(w, h, 0, off * 0.85, w, h); camera.updateProjectionMatrix(); lanes();
}
addEventListener('resize', resize);

// ================= 留守の間 =================
function welcomeBack() {
  if (!hadSave) return;
  const away = Math.max(0, (Date.now() - S.last) / 1000); if (away < 5 && (!S.pend || $('modal').classList.contains('on'))) return;
  const per = 3.45 * uv('speed'), maxH = uv('away'), sec = Math.min(away, maxH * 3600), rounds = Math.max(1, Math.floor(sec / per));
  const gain = away < 5 ? 0 : Math.max(1, Math.floor(rounds * uv('fight') * uv('fightMul') * uv('awayRate') * starMul()));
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
  const take = (x2, after) => {
    $('modal').classList.remove('on'); unlockAudio(); const g = (S.pend || 0) * x2; S.pend = 0; if (!g) return after && after(); buzz('jackpot');
    S.money += g; spill(g, 0, S.pick); gainPop(g, true); burst(spots[S.pick].x, 18, g); sfx('win'); setTimeout(() => sfx('coin'), 250); save(); hud();
    if (x2 > 1) stamp('win', '2倍！', '+' + fmt(g) + 'J');
    after && after();
  };
  // 広告を見ると2倍。見なかったときは、長く留守にしていたら受け取ったあとに全面広告
  $('mAd').hidden = !all; $('mAd').disabled = false;
  $('mAd').onclick = () => { unlockAudio(); $('mAd').disabled = true; $('modal').classList.remove('on'); adReward('back').then(ok => take(ok ? 2 : 1)); };
  $('mOk').onclick = () => take(1, () => { if (away >= 1200) setTimeout(() => adFull('back'), 900); });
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
  gather = {g, m, t: 0, k}; sfx('merge'); buzz('merge');
}
function finishGather(quiet) {
  const {k} = gather; gather = null;
  rebuild(); renderBigs(k); topTier();
  if (quiet) return;
  const n = bigCount(S.money, k);
  burst(bigPos(k).x / 0.45 * 0.5, 16, S.money); stamp('win', BIG[k].name + '！', n > 1 ? '×' + n : ''); sfx('win'); buzz('transform'); setTimeout(() => sfx('coin'), 250);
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
    {k: 'shrine', name: '夕暮れの神社', p: 3e11, sw: 'linear-gradient(#ff8a5a,#2a1a3a)'},
    {k: 'beach', name: '南の島', p: 3e12, sw: 'linear-gradient(#3ab0ff,#f0d8a0)'},
  ],
  coin: [
    {k: 'copper', name: '銅のコイン', p: 0, c: 0xd07a3c, e: 0x3a1600},
    {k: 'shiny', name: '金ぴかのコイン', p: 1e4, c: 0xffd84a, e: 0x6a4a00},
    {k: 'ruby', name: '赤いコイン', p: 8e4, c: 0xe8343a, e: 0x4a0008},
    {k: 'sky', name: '青いコイン', p: 6e5, c: 0x3a8cff, e: 0x08204a},
    {k: 'jade', name: '翡翠のコイン', p: 5e6, c: 0x3ad08a, e: 0x063a20},
    {k: 'black', name: '黒いコイン', p: 4e7, c: 0x2a2a34, e: 0x000000},
    {k: 'rainbow', name: '虹のコイン', p: 5e9, c: 0xff3a3a, e: 0x301010},
    {k: 'pearl', name: '真珠のコイン', p: 4e10, c: 0xf4eef0, e: 0x302830},
    {k: 'star', name: '星くずのコイン', p: 3e11, c: 0xfff6a0, e: 0x8a7a20},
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
    {k: 'maneki', name: '招き猫', p: 4e9, slot: 5, sw: '#fff6ea'},
    {k: 'kingyo', name: '金魚鉢', p: 3e10, slot: 6, sw: 'radial-gradient(#ff7a2a,#9fe0ff)'},
  ],
  glove: [
    {k: 'gNone', name: '素手', p: 0, sw: '#f6d2a6'},
    {k: 'gWhite', name: '白い手袋', p: 2e5, sw: '#f4f4f0'},
    {k: 'gKnit', name: '軍手', p: 1e6, sw: '#d8cfb4'},
    {k: 'gLeather', name: '革の手袋', p: 8e6, sw: '#5a3418'},
    {k: 'gBox', name: 'ボクシンググローブ', p: 6e7, sw: '#d8262e'},
    {k: 'gNeon', name: '光る手袋', p: 5e8, sw: '#3af0ff'},
    {k: 'gGold', name: '金の手袋', p: 4e10, sw: '#ffc83a'},
  ],
  cos: [
    {k: 'cNone', name: 'いつもの服', p: 0, sw: '#7a5aa0'},
    {k: 'cJersey', name: 'ジャージ', p: 3e5, sw: 'linear-gradient(90deg,#2f6fe0 70%,#fff 70%)'},
    {k: 'cSuit', name: 'スーツ', p: 2e6, sw: 'linear-gradient(90deg,#1c1c28 40%,#fff 40%,#fff 50%,#d8262e 50%,#d8262e 60%,#1c1c28 60%)'},
    {k: 'cKimono', name: '着物', p: 1.5e7, sw: 'linear-gradient(#2a3a7a 55%,#e8b830 55%)'},
    {k: 'cArmor', name: 'よろい', p: 1.2e8, sw: 'repeating-linear-gradient(#6a1414 0 4px,#e8b830 4px 6px)'},
    {k: 'cHero', name: 'ヒーロー', p: 1e9, sw: 'linear-gradient(90deg,#2a4ad8 60%,#d8262e 60%)'},
    {k: 'cSpace', name: '宇宙服', p: 8e9, sw: '#eef2f8'},
    {k: 'cGold', name: '金のタキシード', p: 2e12, sw: '#ffc83a'},
  ],
  // 広さ：Lv1が最初の広さ、Lv10で最初の10倍。持っている中から選べる。Lv2から2本指でカメラを動かせる
  size: [1, 1.5, 2, 2.7, 3.5, 4.5, 5.6, 7, 8.5, 10].map((f, i) => ({k: 'sz' + (i + 1), name: `広さLv${i + 1}`, f, p: i ? Math.floor(1e5 * 10 ** i) : 0, sw: `radial-gradient(circle,#ffd23f ${Math.round(18 + i * 8)}%,#3b1d70 ${Math.round(20 + i * 8)}%)`})),
};
// 画面：買うと、画面の札やバーを隠せるようになる（設定にも切りかえが出る）
DZ.ui = [
  {k: 'uiHands', name: '手の札', p: 3e5, sw: 'linear-gradient(90deg,#d8262e 50%,#16295e 50%)', set: 'handsUI', btn: 'handsBtn'},
  {k: 'uiTend', name: '出し方の札', p: 1e6, sw: '#3b1d70', set: 'tendUI', btn: 'tendBtn'},
  {k: 'uiMults', name: '連勝の札', p: 5e6, sw: '#7a1a2a', set: 'multsUI', btn: 'multsBtn'},
  {k: 'uiRank', name: 'ランクのバー', p: 2e7, sw: 'linear-gradient(90deg,#3ad08a 60%,#2a1a44 60%)', set: 'rankUI', btn: 'rankBtn'},
];
const uiOn = k => S[k] !== false;
function applyUi() {
  $('hands').hidden = !uiOn('handsUI'); const b = document.body.classList;
  b.toggle('noTend', !uiOn('tendUI')); b.toggle('noMults', !uiOn('multsUI')); b.toggle('noRank', !uiOn('rankUI'));
  for (const it of DZ.ui) { const own = !!S.dz.own[it.k], e = $(it.btn); if (!e) continue; e.hidden = !own && !devOn; const st = e.querySelector('span'); if (st) st.textContent = uiOn(it.set) ? '表示' : '非表示'; }
  resize();
}
DZ.ui.forEach(it => $(it.btn)?.addEventListener('click', () => { S[it.set] = !uiOn(it.set); save(); applyUi(); sfx('tap'); }));
// 掛け声の文字（フォント）
DZ.font = [
  {k: 'fBase', name: 'いつもの文字', p: 0, sw: 'linear-gradient(#fff,#ffd23f)'},
  {k: 'fMaru', name: '丸い文字', p: 2e5, sw: 'radial-gradient(circle,#fff 40%,#ff7ab0 42%)'},
  {k: 'fFude', name: '筆の文字', p: 2e6, sw: 'linear-gradient(135deg,#111 50%,#c0262d 50%)'},
  {k: 'fManga', name: 'まんがの文字', p: 2e7, sw: 'linear-gradient(#ffe23a,#ff7a1a)'},
  {k: 'fNeon', name: 'ネオンの文字', p: 2e8, sw: 'radial-gradient(circle,#bff 30%,#0af 60%,#102 62%)'},
  {k: 'fGold', name: '金の文字', p: 2e9, sw: 'linear-gradient(#fff6c0,#ffd23f 45%,#a86a00)'},
  {k: 'fRbw', name: '虹の文字', p: 3e10, sw: 'linear-gradient(90deg,#f55,#fd4,#4f7,#4cf,#b5f)'},
];
const DZ_TABS = [['stage', '場所'], ['char', 'キャラ'], ['pose', '配置'], ['coin', 'コイン'], ['orn', '置物'], ['glove', '手袋'], ['cos', '衣装'], ['font', '文字'], ['size', '広さ'], ['ui', '画面']];
const designOpen = () => devOn || S.dz.open;
let dzTab = null, maxHit = S.money >= MAX_J, maxShown = maxHit;
function designTab() { const b = $('designBtn'), o = designOpen(); b.classList.toggle('lock', !o); b.querySelector('span').textContent = o ? 'デザイン' : '？？？'; b.setAttribute('aria-label', o ? 'デザイン' : 'まだ開いていません'); }
// 初めて札束（10万J）に届いたら開く
function checkDesignOpen() { if (S.dz.open || S.money < 1e5) return; S.dz.open = true; designTab(); save(); ann('jan', 'デザインが開いたぞ！'); ann('mane', 'おしゃれしようよ'); sfx('win'); buzz('unlock'); }
// 9999垓に届いた
function hitMax() { maxHit = true; maxShown = false; setTimeout(() => { stamp('win', '9999垓！', 'MAX'); rainFx(1e13); burst(0, 18, 1e12); sfx('win'); buzz('jackpot'); setTimeout(() => sfx('coin'), 250); }, 400); }

// 置物を置く場所（舞台のふち）。a は奥を0とした角度
const ORN_A = [-1.4, 1.4, -1.92, 1.92, -2.4, 2.4, 2.85];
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
  shrine: {bg: 'linear-gradient(180deg,#1a2a5a 0%,#8a3a5a 45%,#ff8a5a 70%,#2a1a1a 100%)', dais: 0x8a5a32, ring: 0xe8343a, sky: 0xffe0c0, gnd: 0x3a2a20, rim: 0xff8a5a},
  beach: {bg: 'linear-gradient(180deg,#2a90f0 0%,#9fe0ff 52%,#3ac0d8 53%,#1a6ab0 100%)', dais: 0xf0d8a0, ring: 0x3ad0c0, sky: 0xffffff, gnd: 0x2a6ab0, rim: 0xffe0a0},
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
  } else if (k === 'shrine') {
    const red = dzMat(0xe8343a, 0x300404), dk = dzMat(0x2a1a14), st = dzMat(0x9a9aa0);
    const tz = back - 0.6;
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 12), red); p.position.set(s * 1.7, 1.6, tz); g.add(p); }
    box(4.6, 0.22, 0.32, dk, 0, 3.3, tz); box(4.0, 0.18, 0.26, red, 0, 3.1, tz); box(3.6, 0.16, 0.2, red, 0, 2.55, tz); box(0.2, 0.55, 0.16, dk, 0, 2.82, tz);
    for (const s of [-1, 1]) { const x = s * (R * 0.85), z = back + 0.5; box(0.3, 0.12, 0.3, st, x, 0.06, z); box(0.12, 0.5, 0.12, st, x, 0.37, z); box(0.36, 0.26, 0.36, st, x, 0.75, z); box(0.18, 0.12, 0.02, glowM(0xffd28a), x, 0.75, z + 0.19); box(0.46, 0.08, 0.46, st, x, 0.92, z); }
    const pink = dzMat(0xffa0c8, 0x401020);
    for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.6, 6), dk); tr.position.set(s * (R + 1.2), 0.8, back - 0.2); g.add(tr);
      for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), pink); b.position.set(s * (R + 1.2) + (i % 2 - 0.5) * 0.6, 1.8 + (i > 1 ? 0.35 : 0), back - 0.2 + (i % 2) * 0.3); g.add(b); } }
  } else if (k === 'beach') {
    const trunk = dzMat(0x8a5a32), leaf = dzMat(0x2aa04a, 0x062010);
    for (const [x, z, h] of [[-(R + 0.6), back + 0.4, 2.6], [R + 0.8, back + 0.1, 3.2], [-(R + 1.6), back - 1.2, 3.6]]) {
      for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, h / 6, 7), trunk); s.position.set(x + Math.sin(i * 0.4) * 0.15 * i * 0.3, h / 12 + i * h / 6, z); g.add(s); }
      for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.3, 4), leaf); const a = i / 6 * Math.PI * 2; lf.position.set(x + Math.cos(a) * 0.5, h + 0.05, z + Math.sin(a) * 0.5); lf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); lf.scale.z = 0.3; g.add(lf); }
    }
    const sunM = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), glowM(0xfff2a0)); sunM.position.set(3.2, 4.4, back - 6); g.add(sunM);
    const pole = box(0.04, 1.5, 0.04, dzMat(0xffffff), R * 0.75, 0.75, back + 0.6);
    const um = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.35, 8), dzMat(0xff5a5a)); um.position.set(R * 0.75, 1.55, back + 0.6); g.add(um);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), dzMat(0x3a8cff)); ball.position.set(-R * 0.7, 0.16, back + 0.9); g.add(ball);
  }
  return g;
}
function makeOrn(k) {
  const o = new THREE.Group(), m = (geo, mat, x, y, z) => { const e = new THREE.Mesh(geo, mat); e.position.set(x, y, z); o.add(e); return e; };
  if (k === 'plant') { m(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12), dzMat(0xb0582a), 0, 0.14, 0); [[0, 0.5, 0, 0.2], [-0.1, 0.42, 0.06, 0.15], [0.11, 0.44, -0.04, 0.16], [0.02, 0.66, 0.02, 0.13]].forEach(([x, y, z, r]) => m(new THREE.SphereGeometry(r, 12, 8), dzMat(0x2a9a4a, 0x062010), x, y, z)); }
  else if (k === 'lantern') { m(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), dzMat(0x3a2410), 0, 0.6, -0.12); const l = m(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshLambertMaterial({color: 0xe8343a, emissive: 0x7a1008}), 0, 0.86, 0); l.scale.y = 1.3; m(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), dzMat(0x111111), 0, 1.13, 0); m(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), dzMat(0x111111), 0, 0.59, 0); }
  else if (k === 'daruma') { const b = m(new THREE.SphereGeometry(0.24, 18, 14), dzMat(0xd02a2e), 0, 0.24, 0); b.scale.y = 1.15; const f = m(new THREE.SphereGeometry(0.15, 14, 10), dzMat(0xfff2e0), 0, 0.3, 0.13); f.scale.z = 0.5; m(new THREE.SphereGeometry(0.03, 8, 6), dzMat(0x111111), -0.05, 0.33, 0.2); m(new THREE.BoxGeometry(0.12, 0.02, 0.02), dzMat(0xd8a020), 0, 0.12, 0.22); }
  else if (k === 'maneki') { const w = dzMat(0xfff6ea), r = dzMat(0xd8262e), gd = dzMat(0xffc83a, 0x5a3a00), bk = dzMat(0x1a1a1a);
    const b = m(new THREE.SphereGeometry(0.2, 14, 10), w, 0, 0.2, 0); b.scale.set(1, 1.1, 0.9); m(new THREE.SphereGeometry(0.16, 14, 10), w, 0, 0.5, 0.02);
    for (const s of [-1, 1]) { const e = m(new THREE.ConeGeometry(0.05, 0.1, 4), w, s * 0.1, 0.65, 0.02); e.rotation.z = -s * 0.3; m(new THREE.BoxGeometry(0.04, 0.012, 0.01), bk, s * 0.06, 0.52, 0.17); }
    const col = m(new THREE.TorusGeometry(0.13, 0.025, 6, 16), r, 0, 0.37, 0.02); col.rotation.x = Math.PI / 2; m(new THREE.SphereGeometry(0.03, 8, 6), gd, 0, 0.34, 0.15);
    const arm = new THREE.Group(); arm.position.set(0.16, 0.42, 0.04); o.add(arm); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.2, 8), w); a.position.y = 0.09; arm.add(a); o.userData.wave = arm;
    const coin = m(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), gd, -0.06, 0.22, 0.17); coin.rotation.x = Math.PI / 2; }
  else if (k === 'kingyo') { m(new THREE.CylinderGeometry(0.16, 0.13, 0.12, 14), dzMat(0x6a4a2a), 0, 0.06, 0);
    m(new THREE.SphereGeometry(0.24, 18, 14), new THREE.MeshLambertMaterial({color: 0xcff4ff, transparent: true, opacity: 0.35, depthWrite: false}), 0, 0.34, 0);
    m(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), new THREE.MeshLambertMaterial({color: 0x3a9adf, transparent: true, opacity: 0.45, depthWrite: false}), 0, 0.33, 0);
    const fish = []; for (let i = 0; i < 2; i++) { const f = new THREE.Group(); const bd = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), dzMat(0xff6a1a, 0x401000)); bd.scale.set(1.5, 1, 0.8); f.add(bd);
      const tl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 4), dzMat(0xff9a4a)); tl.rotation.z = Math.PI / 2; tl.position.x = -0.07; f.add(tl); o.add(f); fish.push(f); } o.userData.fish = fish; }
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
  else if (k === 'pon') { // 3人目：青いキャップと背中の星
    add(head, new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x2a6ae0), 0, top - 0.12, 0);
    const br = add(head, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 18, 1, false, 0, Math.PI), M(0x2a6ae0), 0, top - 0.12, 0.12); br.rotation.y = -Math.PI / 2;
    const st = add(body, new THREE.OctahedronGeometry(0.11, 0), M(0xffd23f, 0x5a4000), 0, 0.5, -0.27); st.scale.z = 0.3; }
  head.userData = ud; return {head, body};
}
const PON = {k: 'pon', name: 'ポン', t: 0x8fd0ff};
function applyChar(key, k) {
  const c = chars[key]; if (!c) return;
  const it = key === 'pon' ? PON : DZ.char.find(x => x.k === k && x.side === (key === 'jan' ? 'L' : 'R')) || DZ.char[key === 'jan' ? 0 : 1];
  if (c.skin === it.k) return;
  c.skin = it.k; c.em = it.em || 0;
  for (const m of c.mats) m.color.setHex(it.t);
  // 金の像が形を共有しているので、外した物は捨てずに外すだけ
  if (c.acc) { c.acc.parent?.remove(c.acc); c.accB.parent?.remove(c.accB); }
  const a = makeAcc(it.k, c.rig || key); c.acc = a.head; c.accB = a.body;
  (c.root.getObjectByName('head') || c.root).add(a.head); (c.root.getObjectByName('body') || c.root).add(a.body);
  charGlow();
  const id = key === 'jan' ? 'handJ' : key === 'pon' ? 'handP' : 'handM', e = $(id); e.querySelector('.who').textContent = it.name + ' ' + (FAV_IC[PERS[it.k]?.fav] || ''); e.setAttribute('aria-label', it.name + 'を選ぶ');
}
// ================= キャラの個性：得意の手・特技・勝ち／負けのポーズ・声 =================
// fav：そのキャラがよく出す手（選んでいない側はこの手を出しやすい）／pk：選んだときの特技／win・lose：ポーズ／vo：声（高さ・音色・音の並び）
const PERS = {
  pon:   {fav: 'scissors', pk: ['prize', 1.3],   win: ['spin', 'hop3', 'dance', 'flip'],      lose: 'topple',  vo: [740, 'square', [0, 7, 4, 12]]},
  jan:   {fav: 'rock',     pk: ['growth', 0.2],  win: ['fist', 'jump', 'dance', 'hop3'],       lose: 'slump',   vo: [523, 'square', [0, 4, 7]]},
  mane:  {fav: 'paper',    pk: ['insure', 0.1],  win: ['twirl', 'bow', 'wave', 'bounce'],      lose: 'sink',    vo: [659, 'triangle', [0, 3, 7, 12]]},
  neko:  {fav: 'scissors', pk: ['crit', 0.05],   win: ['flip', 'bounce', 'twirl', 'hop3'],     lose: 'shiver',  vo: [880, 'sine', [0, 7, 12], 1.25]},
  kappa: {fav: 'paper',    pk: ['aiko', 0.5],    win: ['float', 'dance', 'wave', 'bounce'],    lose: 'topple',  vo: [392, 'triangle', [0, 5, 9]]},
  ninja: {fav: 'scissors', pk: ['tempo', 0.85],  win: ['flip', 'dash', 'vanish', 'spin'],      lose: 'spinout', vo: [784, 'square', [0, 12, 7, 12]]},
  alien: {fav: 'rock',     pk: ['rain', 0.03],   win: ['float', 'vibrate', 'twirl', 'moon'],   lose: 'spinout', vo: [1046, 'sine', [0, 6, 0, 9], 0.8]},
  robo:  {fav: 'rock',     pk: ['fight', 3],     win: ['vibrate', 'grow', 'spin', 'moon'],     lose: 'topple',  vo: [330, 'sawtooth', [0, 0, 7, 12]]},
  oni:   {fav: 'rock',     pk: ['critMul', 2],   win: ['stomp', 'grow', 'shake', 'fist'],      lose: 'flat',    vo: [196, 'sawtooth', [0, 3, 0, 7]]},
  king:  {fav: 'paper',    pk: ['prize', 2],     win: ['royal', 'bow', 'grow', 'wave'],        lose: 'sink',    vo: [440, 'square', [0, 4, 7, 12]]},
  queen: {fav: 'scissors', pk: ['keep', 0.3],    win: ['royal', 'twirl', 'bow', 'float'],      lose: 'shiver',  vo: [880, 'triangle', [0, 4, 9, 12]]},
  goldJ: {fav: 'rock',     pk: ['prize', 4],     win: ['shine', 'royal', 'flip', 'stomp'],     lose: 'slump',   vo: [784, 'square', [0, 4, 7, 12, 16]]},
  goldM: {fav: 'paper',    pk: ['prize', 4],     win: ['shine', 'royal', 'twirl', 'float'],    lose: 'sink',    vo: [988, 'triangle', [0, 4, 7, 12, 16]]},
};
const PK_NAME = {growth: v => `連勝の伸び+${v}`, insure: v => `はずれ保険+${pct(v)}`, crit: v => `大当たり+${pct(v)}`, aiko: v => `あいこ+${v}`, tempo: v => `テンポ${pct(1 / v - 1)}アップ`,
  rain: v => `コインの雨+${pct(v)}`, fight: v => `ファイトマネー×${v}`, critMul: v => `大当たり倍率+${v}`, prize: v => `賞金×${v}`, keep: v => `持ち越し+${pct(v)}`};
const FAV_IC = {rock: '✊', scissors: '✌️', paper: '🖐️'};
const persText = k => { const p = PERS[k]; return p ? `${FAV_IC[p.fav]} ${PK_NAME[p.pk[0]](p.pk[1])}` : ''; };
const curK = key => key === 'jan' ? S.dz.cL : key === 'mane' ? S.dz.cR : (S.dz.cP || 'pon');
const pers = key => PERS[curK(key)] || PERS[key === 'mane' ? 'mane' : 'jan'];
// 選んでいるキャラの特技（その種類でなければ def）
const pk = (kind, def) => { const p = S.pick && chars[S.pick] ? pers(S.pick).pk : null; return p && p[0] === kind ? p[1] : def; };
// 選んでいない側は、得意の手を少し多めに出す
const favHand = key => Math.random() < 0.22 ? pers(key).fav : HANDS[Math.random() * 3 | 0];

const EZ = x => 1 - (1 - x) ** 3;
const POSE = {
  jump:    {d: 0.9, f: (t, o) => { o.y = Math.abs(Math.sin(t * Math.PI * 2)) * 0.32; }},
  hop3:    {d: 1.0, f: (t, o) => { o.y = Math.abs(Math.sin(t * Math.PI * 3)) * 0.22; o.ry = Math.min(2, Math.floor(t * 3)) * 0.7; }},
  fist:    {d: 0.9, f: (t, o) => { const k = Math.min(1, t * 1.4); o.y = Math.sin(k * Math.PI) * 0.5; if (t < 0.12) o.sy = 1 - 0.22 * Math.sin(t / 0.12 * Math.PI); }},
  bounce:  {d: 0.8, f: (t, o) => { const w = Math.sin(t * Math.PI * 4) * (1 - t); o.sy = 1 + w * 0.25; o.s = 1 - w * 0.08; }},
  dance:   {d: 1.1, f: (t, o) => { o.rz = Math.sin(t * Math.PI * 6) * 0.22 * (1 - t * 0.5); o.y = Math.abs(Math.sin(t * Math.PI * 6)) * 0.08; o.ry = Math.sin(t * Math.PI * 3) * 0.4; }},
  twirl:   {d: 0.9, f: (t, o) => { o.ry = EZ(t) * Math.PI * 4; o.y = Math.sin(t * Math.PI) * 0.12; }},
  spin:    {d: 1.0, f: (t, o) => { o.ry = EZ(t) * Math.PI * 2; o.y = Math.sin(t * Math.PI) * 0.35; }},
  flip:    {d: 0.9, piv: 1, f: (t, o) => { const k = Math.min(1, t * 1.15); o.y = Math.sin(k * Math.PI) * 0.6; o.rx = -EZ(k) * Math.PI * 2; }},
  bow:     {d: 1.1, f: (t, o) => { o.rx = Math.sin(Math.min(1, t * 1.2) * Math.PI) * 0.55; }},
  wave:    {d: 1.0, f: (t, o) => { o.rz = Math.sin(t * Math.PI * 4) * 0.25 * (1 - t); o.y = Math.sin(t * Math.PI) * 0.1; }},
  shake:   {d: 0.8, f: (t, o) => { o.rz = Math.sin(t * Math.PI * 10) * 0.18 * (1 - t); }},
  float:   {d: 1.4, f: (t, o) => { o.y = Math.sin(t * Math.PI) * 0.5; o.rz = Math.sin(t * Math.PI * 4) * 0.1; o.ry = Math.sin(t * Math.PI * 2) * 0.5; }},
  dash:    {d: 0.9, f: (t, o) => { const k = Math.sin(t * Math.PI); o.z = k * 0.55; o.s = 1 + k * 0.15; }},
  vanish:  {d: 1.0, f: (t, o) => { o.s = t < 0.3 ? 1 - EZ(t / 0.3) * 0.999 : t < 0.55 ? 0.001 : 0.001 + EZ((t - 0.55) / 0.45) * 0.999; o.ry = t * Math.PI * 2; }},
  vibrate: {d: 0.9, f: (t, o) => { const a = 0.05 * (1 - t); o.x = (Math.random() - 0.5) * a; o.z = (Math.random() - 0.5) * a; o.y = Math.abs(Math.sin(t * Math.PI * 8)) * 0.06; }},
  grow:    {d: 1.1, f: (t, o) => { o.s = 1 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 0.35; }},
  moon:    {d: 1.2, f: (t, o) => { o.z = -Math.sin(t * Math.PI) * 0.4; o.rz = Math.sin(t * Math.PI * 8) * 0.06; }},
  stomp:   {d: 1.0, f: (t, o, c, p) => { if (t < 0.55) o.y = Math.sin(t / 0.55 * Math.PI) * 0.7; else { o.sy = 1 - Math.sin((t - 0.55) / 0.45 * Math.PI) * 0.2; if (!p.hit) { p.hit = 1; shake(0.05); buzz('thud'); } } }},
  royal:   {d: 1.6, f: (t, o) => { o.y = Math.sin(t * Math.PI) * 0.35; o.ry = EZ(t) * Math.PI * 2; o.s = 1 + Math.sin(t * Math.PI) * 0.1; }},
  shine:   {d: 1.4, f: (t, o, c, p) => { o.y = Math.sin(t * Math.PI) * 0.4; o.ry = EZ(t) * Math.PI * 4; if (!p.b && t > 0.4) { p.b = 1; burst(spots[c.key].x, 14, 1e15); } }},
  // 負け
  slump:   {d: 1.2, f: (t, o) => { const k = Math.sin(Math.min(1, t * 1.1) * Math.PI); o.sy = 1 - k * 0.15; o.rx = k * 0.3; }},
  sink:    {d: 1.2, f: (t, o) => { o.y = -Math.sin(t * Math.PI) * 0.25; }},
  shiver:  {d: 1.0, f: (t, o) => { o.x = Math.sin(t * 90) * 0.025 * (1 - t); o.sy = 1 - Math.sin(t * Math.PI) * 0.06; }},
  topple:  {d: 1.3, f: (t, o) => { const k = t < 0.35 ? EZ(t / 0.35) : t < 0.7 ? 1 : 1 - EZ((t - 0.7) / 0.3); o.rz = k * 1.1; o.y = k * 0.1; }},
  spinout: {d: 1.2, f: (t, o) => { o.ry = Math.sin(t * Math.PI) * Math.PI * 1.5; o.rz = Math.sin(t * Math.PI * 6) * 0.15 * (1 - t); }},
  flat:    {d: 1.2, f: (t, o) => { const k = Math.sin(Math.min(1, t * 1.1) * Math.PI); o.sy = 1 - k * 0.5; o.s = 1 + k * 0.15; }},
};
function poseStart(key, win) {
  const c = chars[key]; if (!c || reduce) return;
  const p = pers(key), list = win ? p.win : [p.lose];
  // 10連勝ごとは、そのキャラのいちばん派手なポーズ
  const k = win && key === S.pick && S.streak && S.streak % 10 === 0 ? list[0] : list[Math.random() * list.length | 0];
  c.pz = {k, t: 0, st: {}};
}
function stepPose(dt) {
  for (const key in chars) {
    const c = chars[key], z = c.pz; if (!z) continue;
    if (jp) { c.pz = null; continue; }
    const P = POSE[z.k], sp = spots[key]; z.t += dt; const t = Math.min(1, z.t / (P.d * Math.min(1.4, rk())));
    const o = {x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sy: 1};
    if (t < 1) P.f(t, o, c, z.st);
    let lx = 0, ly = 0; if (P.piv) { const h = 0.45; ly = h - h * Math.cos(o.rx); lx = -h * Math.sin(o.rx); }
    c.root.position.set(sp.x + o.x + Math.sin(sp.yaw) * lx, o.y + ly, sp.z + o.z + Math.cos(sp.yaw) * lx);
    c.root.rotation.set(o.rx, sp.yaw + o.ry, o.rz); c.root.scale.set(o.s, o.s * o.sy, o.s);
    if (t >= 1) c.pz = null;
  }
}
// 声：勝ったキャラが短く鳴く（負けたときは選んだキャラだけ）
function voice(key, win) {
  if (adMute || !S.sound || !ac || ac.state !== 'running' || (Q && Q.isOpen()) || !chars[key]) return;
  const [f, w, pat, sl] = pers(key).vo, d = 0.075;
  if (win) pat.forEach((n, i) => tone(f * 2 ** (n / 12), 0.3 + i * d, d * 1.5, w, 0.035, i === pat.length - 1 ? (sl || 1.06) : 0));
  else { tone(f * 0.84, 0.25, 0.14, w, 0.035, 0.85); tone(f * 0.63, 0.4, 0.26, w, 0.03, 0.7); }
}
// ================= フキダシ：キャラがしゃべる・かけあい・ひとりごと =================
// 文字の段を分けて、重ならないようにする：財布のすぐ下＝フキダシ（--laneB）、その下＝掛け声と当たり／はずれ（--laneS）、
// その下＝帯（--laneN）、下の札のすぐ上＝お知らせ（--laneT）。財布や札の高さが変わったら、そのたびに測りなおす
function lanes() {
  try {
    const h = innerHeight, top = $('hud').getBoundingClientRect().bottom || 0, d = $('dock').getBoundingClientRect().top, bot = (d || h) + 28, sp = Math.max(160, bot - top);
    const st = top + Math.min(62, Math.max(48, sp * 0.17)), bn = st + Math.min(122, Math.max(92, sp * 0.36)), r = document.documentElement.style;
    r.setProperty('--laneB', Math.round(top + 6) + 'px'); r.setProperty('--laneS', Math.round(st) + 'px');
    r.setProperty('--laneN', Math.round(bn) + 'px'); r.setProperty('--laneT', Math.round(Math.max(bn + 70, bot - 46)) + 'px');
  } catch (e) {}
}
// キャラごとのせりふ。pick＝選ばれた／win・lose／streak＝連勝／big＝大当たり／aiko／idle＝ひとりごと／tap＝さわられた／poke＝何度もさわられた
const LINES = {
  jan:   {pick: ['まかせとけ！', 'いくぜ！', 'オレを選ぶとは、わかってるね'], win: ['よっしゃー！', '見たか！', 'グーは最強！', 'へへん！'], lose: ['くそー！', 'つぎは勝つ！', 'いまのナシ！'],
          streak: ['止まらないぜ！', 'まだまだー！', 'オレ、天才かも'], big: ['うおおお！大当たり！', 'すげえ！見て見て！'], aiko: ['またかよ！', '気が合うな！'],
          idle: ['おなかすいた…', 'グー出したい…', 'ねむい…', 'コインの上で寝たい', 'かけ声のあいだにオレを連打すると、気合が入るぜ'], tap: ['なんだよー', 'くすぐったい！', 'へへっ', 'よっ！'], poke: ['しつこいぞ！', 'もう、やめろって！', 'わかった、わかった！']},
  mane:  {pick: ['がんばります！', 'よろしくね', '選んでくれてありがとう'], win: ['やったぁ！', 'パーの勝ち！', 'ふふん', 'いぇーい！'], lose: ['あらら…', 'ざんねん…', 'もう一回！'],
          streak: ['調子いいかも！', 'この流れ、すき', 'ふふ、止まらない'], big: ['すごい、大当たり！', 'きゃー！'], aiko: ['あいこだね', 'まねしないで！'],
          idle: ['お茶にしない？', 'コイン、きれいだね', 'ふぁ〜あ', '今日はいい日になりそう', 'かけ声のとき、連打してくれたら当てられそう'], tap: ['なあに？', 'えへへ', 'くすぐったいよ', 'はーい'], poke: ['ちょっと！', 'おこるよ？', 'もう〜っ！']},
  neko:  {pick: ['まかせるにゃ！'], win: ['にゃっほー！', 'ネコパンチにゃ'], lose: ['にゃーん…', 'しっぽがしょんぼり…'], streak: ['ゴロゴロ…ごきげんにゃ'], big: ['にゃにゃにゃ！大当たり！'], aiko: ['まねっこにゃ'],
          idle: ['ひなたぼっこしたいにゃ', 'コインで遊ぶにゃ', 'ふわぁ…'], tap: ['にゃ？', 'ゴロゴロ…'], poke: ['シャーッ！', 'ひっかくにゃ！']},
  kappa: {pick: ['かっぱっぱ！'], win: ['かっぱの勝ち！', 'お皿がピカピカ！'], lose: ['お皿がかわく…', 'きゅうり…'], streak: ['川の流れのように連勝！'], big: ['かっぱっぱー！大当たり！'], aiko: ['水入りだね'],
          idle: ['きゅうり食べたい', '川が恋しい…'], tap: ['お皿はさわらないで'], poke: ['お皿がわれる！']},
  ninja: {pick: ['しのびの力、見せるでござる'], win: ['ニンニン！', '勝利でござる'], lose: ['不覚…', '修行が足りぬ…'], streak: ['影のごとく連勝でござる'], big: ['奥義・大当たり！'], aiko: ['読まれたでござる'],
          idle: ['……（かくれている）', '手裏剣の手入れでござる'], tap: ['見つかったでござる', 'ドロン！'], poke: ['しつこいでござる！']},
  alien: {pick: ['ワレワレハ、カツ'], win: ['ピロロロ！', 'チキュウジン、ヤルナ'], lose: ['ナゼダ…', 'ケイサンガイ…'], streak: ['ワレワレ、ムテキ'], big: ['ピロピロピロ！'], aiko: ['シンクロ…'],
          idle: ['ボセイニ、カエリタイ', 'チキュウノ、コイン…'], tap: ['ピポパ？'], poke: ['ジャンケン、ハカイスルゾ']},
  robo:  {pick: ['ピピッ。キドウ'], win: ['ピピッ。ショウリ', 'ケイサンドオリ'], lose: ['エラー…エラー…'], streak: ['レンショウ、カウント中'], big: ['オオアタリ！ピピピピ！'], aiko: ['ドウキ、カンリョウ'],
          idle: ['ジュウデン中…', 'ネジガ、ユルイ'], tap: ['ピピッ？'], poke: ['ボウソウ、シマス']},
  oni:   {pick: ['鬼の力を見せてやる！'], win: ['ガハハ！', 'オレ様の勝ちだ！'], lose: ['ぐぬぬ…', 'おのれ…'], streak: ['鬼に金棒だ！'], big: ['ガハハハ！大当たりだ！'], aiko: ['まねするな！'],
          idle: ['豆はきらいだぞ', '金棒、どこ置いたっけ'], tap: ['さわるな！'], poke: ['食っちまうぞ！']},
  king:  {pick: ['よかろう、まかせよ'], win: ['わっはっは！', '王の勝ちじゃ'], lose: ['無礼者め…', 'ぐぬ…'], streak: ['王の連勝じゃ！'], big: ['あっぱれ！大当たりじゃ！'], aiko: ['ほう、やるのう'],
          idle: ['たいくつじゃのう', 'わしの城を建てたい'], tap: ['ひかえおろう'], poke: ['打ち首じゃ！']},
  queen: {pick: ['わたくしにおまかせ'], win: ['おーっほっほ！', '当然ですわ'], lose: ['ありえませんわ…'], streak: ['華麗な連勝ですわ'], big: ['大当たりですわ！'], aiko: ['まねなさらないで'],
          idle: ['紅茶がほしいですわ', 'ドレスにコインがつきましたわ'], tap: ['無礼ですわよ'], poke: ['もう、しつこいですわ！']},
  goldJ: {pick: ['キラーン！'], win: ['ゴールデン勝利！', 'まぶしいだろ？'], lose: ['金メッキがはげる…'], streak: ['ピカピカ連勝！'], big: ['金ピカの大当たり！'], aiko: ['キラッ'],
          idle: ['今日も光ってる？', 'まぶしすぎたらごめん'], tap: ['ピカピカだろ'], poke: ['指紋がつく！']},
  goldM: {pick: ['キラキラいくよ'], win: ['金ピカの勝ち！', 'きらり！'], lose: ['くすんじゃう…'], streak: ['ずっと光ってる！'], big: ['キラキラ大当たり！'], aiko: ['キラッ'],
          idle: ['みがいてほしいな', 'まぶしい？'], tap: ['きらり'], poke: ['みがいてよ！']},
  pon:   {pick: ['ぼくの出番！'], win: ['チョキの勝ち！', 'やったね！'], lose: ['ちぇっ', 'つぎこそ！'], streak: ['ノってきた！'], big: ['わあ、大当たり！'], aiko: ['3人そろった！'],
          idle: ['ぼくのこと、忘れてない？', 'チョキ、かっこいいでしょ'], tap: ['なになに？', 'えへへ'], poke: ['もうっ！']},
};
// 2人のかけあい（左が先に話す）
const BANTER = [
  ['なあ、次なに出す？', 'ひみつ！'], ['コイン、山になってきたな', 'あとで数えようね'], ['オレ、グーしか出さないかも', '知ってる'],
  ['おなかすいた', 'さっき食べたよね？'], ['今日の運勢、大吉だって', 'わたしは大大吉'], ['勝ったらおやつな', 'のぞむところ！'],
  ['なんでパーばっかり？', 'つつみこむのが好きなの'], ['あいこ、多くない？', '気が合うってことだね'], ['このお金、何に使う？', 'もっとじゃんけんする！'],
  ['くしゃみ出そう…', 'こっち向かないで！'], ['（じーっ）', '…なに？'], ['ねえ、ずっと見られてない？', '手、ふっとく？'],
  ['ルンバ、ほしくない？', 'コイン吸われちゃうよ'], ['いつか宇宙でじゃんけんしたい', 'それ、いいね！'], ['オレたち、いいコンビだよな', 'えへへ、そうかも'],
];
const LN = (key, cat) => { const L = LINES[curK(key)] || {}, B = LINES[key === 'mane' ? 'mane' : key === 'pon' ? 'pon' : 'jan'], a = L[cat] || B[cat]; return a ? a[Math.random() * a.length | 0] : ''; };
const bubQ = [], bubV = new THREE.Vector3(); let bub = null, bubT = 0, bubGap = 0, talkT = 0, talkNext = 2.5, greeted = false, tapN = 0, tapAt = 0;
const quiet = () => (Q && Q.isOpen()) || $('coach').classList.contains('on');
// pri：2＝お知らせ（順番に必ず出す）、1＝反応、0＝ひとりごと（空いているときだけ）
function speak(who, text, pri = 1, ann = false) {
  if (!text || !chars[who]) return false;
  if (pri < 2 && (bub || bubQ.length || quiet())) return false;
  if (bubQ.length >= 6) bubQ.shift();
  bubQ.push({who, text, pri, ann}); return true;
}
const talk = (who, cat, pri = 1) => speak(who, LN(who, cat), pri);
const ann = (who, text) => speak(who, text, 2, true);
function banter(a, b, ta, tb, pri = 0) { if (speak(a, ta, pri)) bubQ.push({who: b, text: tb, pri: 2}); }
// さわられたときは、話している途中でもすぐ返す
function speakNow(who, text) {
  if (!text || !chars[who]) return;
  if (bub && bub.pri < 2) { $('bub').classList.remove('on'); bub = null; }
  bubQ.unshift({who, text, pri: 1}); bubGap = 0;
}
let pokedAt = 0;
function poke(k) {
  const now = performance.now(); if (now - pokedAt < 1200) return; tapN = now - tapAt < 1600 ? tapN + 1 : 1; tapAt = now;
  if (tapN >= 5) { tapN = 0; pokedAt = now; speakNow(k, LN(k, 'poke')); poseStart(k, false); buzz('poke'); }
  else { speakNow(k, LN(k, 'tap')); if (tapN >= 2) poseStart(k, true); sfx('tap'); }
}
function blip(who) {
  if (adMute || !S.sound || !ac || ac.state !== 'running' || (Q && Q.isOpen())) return;
  const v = pers(who).vo || [600, 'square']; for (let i = 0; i < 3; i++) tone(v[0] * (1.15 + Math.random() * 0.5), i * 0.075, 0.045, v[1], 0.02);
}
function placeBub(e) {
  const c = chars[bub.who]; let x = innerWidth / 2;
  try { bubV.setFromMatrixPosition(c.root.matrixWorld); bubV.y += 1.6; bubV.project(camera); if (isFinite(bubV.x)) x = (bubV.x + 1) / 2 * innerWidth; } catch (err) {}
  const w = e.offsetWidth || 120, l = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
  e.style.left = Math.round(l) + 'px'; e.style.setProperty('--tx', Math.round(Math.max(16, Math.min(w - 16, x - l))) + 'px');
}
const sides = () => Object.keys(chars).filter(k => chars[k].root.visible !== false);
function idleTalk() {
  const [L, R] = ['jan', 'mane'], hr = new Date().getHours();
  if (!greeted) { greeted = true; banter(L, R, hr < 5 ? 'まだ起きてるの？' : hr < 11 ? 'おはよう！' : hr < 17 ? 'やあ！' : 'こんばんは！', hr < 5 ? 'いっしょに夜ふかしだね' : 'きょうもよろしくね'); return; }
  const r = Math.random();
  if (r < 0.5) { const b = BANTER[Math.random() * BANTER.length | 0]; banter(L, R, b[0], b[1]); }
  else if (r < 0.62 && (hr >= 22 || hr < 5)) speak(Math.random() < 0.5 ? L : R, ['もう夜だよ、ねむくない？', '夜のじゃんけんも、いいね'][Math.random() * 2 | 0], 0);
  else { const ks = sides(); talk(ks[Math.random() * ks.length | 0], 'idle', 0); }
}
function stepBub(dt) {
  const e = $('bub'); if (!e) return;
  talkT += dt;
  if (bub) { placeBub(e); if ((bubT -= dt) <= 0 || (Q && Q.isOpen())) { e.classList.remove('on'); bub = null; bubGap = 0.22; } return; }
  if (bubGap > 0) { bubGap -= dt; return; }
  if (!started) return;
  if (bubQ.length && !(Q && Q.isOpen())) {
    bub = bubQ.shift(); if (!chars[bub.who]) { bub = null; return; }
    bubT = Math.min(3.4, 1.5 + bub.text.length * 0.1); talkT = 0;
    e.className = 'bub ' + bub.who + (bub.ann ? ' ann' : ''); e.querySelector('b').textContent = bub.text;
    placeBub(e); void e.offsetWidth; e.classList.add('on'); blip(bub.who); return;
  }
  // しばらく静かだと、ひとりごとや2人のかけあいが始まる
  if (talkT > talkNext && !jp && !quiet()) { talkNext = 20 + Math.random() * 25; talkT = 0; idleTalk(); }
}
// じゃんけんの結果への反応（毎回ではなく、ときどき）
function talkRound(win, lose, myPick, crit, big) {
  if (!myPick) { if (Math.random() < 0.05) talk(win, 'win', 0); return; }
  if (myPick === win) {
    if (big || crit) { talk(win, 'big'); if (Math.random() < 0.4) bubQ.length && bubQ.push({who: lose, text: LN(lose, 'lose'), pri: 2}); }
    else if ([3, 5, 10, 20, 30, 50, 100].includes(S.streak)) talk(win, 'streak');
    else if (Math.random() < 0.18) { if (talk(win, 'win') && Math.random() < 0.35) bubQ.push({who: lose, text: LN(lose, 'lose'), pri: 2}); }
  } else if (Math.random() < 0.22) { if (Math.random() < 0.6) talk(myPick, 'lose'); else talk(win, 'win'); }
}

// ---- 両手・ロボの手の見た目 ----
// 両手：出す方の腕を写して、反対の肩につける（鏡うつし）。もとの反対の腕は隠す。毎フレーム、出す方の腕の動きを写す
// ロボの手：出す方の手（と写した手）を金属にして、手首に輪と光る点をつける
const ROBO_M = new THREE.MeshLambertMaterial({color: 0xb8c4d4, emissive: 0x141c28}), ROBO_ORIG = new WeakMap();
function handNodes(c) { const j = (c.rig || c.key) === 'jan'; return {arm: c.root.getObjectByName(j ? 'arm_r' : 'arm_l'), hand: c.root.getObjectByName(j ? 'hand_r' : 'hand_l'), other: c.root.getObjectByName(j ? 'arm_l' : 'arm_r')}; }
function applyHands(c) {
  const st = S.hs.use || 'base', gl = S.dz.glove || 'gNone';
  const key = `${ul('twin')}${ul('robo')}${st}${gl}`; if (c.handKey === key) return; c.handKey = key;
  const n = handNodes(c); if (!n.arm || !n.hand) return;
  const oh = n.other ? n.other.getObjectByName((c.rig || c.key) === 'jan' ? 'hand_l' : 'hand_r') : null;
  if (c.twin) { c.twin.arm.parent?.remove(c.twin.arm); c.twin = null; }
  if (n.other) n.other.visible = true;
  if (c.wrist) { c.wrist.parent?.remove(c.wrist); c.wrist = null; }
  if (c.handAdd) c.handAdd.forEach(o => o.parent?.remove(o)); c.handAdd = [];
  // いったん元の色と大きさに戻す
  for (const h of [n.hand, oh]) if (h) { h.traverse(o => { if (o.isMesh && ROBO_ORIG.has(o)) { o.material = ROBO_ORIG.get(o); ROBO_ORIG.delete(o); } }); if (h.userData.s0) h.scale.copy(h.userData.s0); else h.userData.s0 = h.scale.clone(); }
  const setM = (h, m) => h.traverse(o => { if (o.isMesh) { if (!ROBO_ORIG.has(o)) ROBO_ORIG.set(o, o.material); o.material = m; } });
  // 色：手の種類（裏ショップ）＞ロボの手＞手袋（デザイン）。反対の手は手袋だけ
  const gm = gl !== 'gNone' ? GLOVE_M[gl] : null, sm = st !== 'base' && HS_M[st] ? HS_M[st] : ul('robo') ? ROBO_M : gm;
  if (sm) setM(n.hand, sm); if (gm && oh) setM(oh, gm);
  const big = (gl === 'gBox' ? 1.25 : 1) * (st === 'big' ? 1.5 : 1);
  if (big !== 1) n.hand.scale.multiplyScalar(big); if (gl === 'gBox' && oh) oh.scale.multiplyScalar(1.25);
  const deco = (h, o) => { h.add(o); c.handAdd.push(o); return o; };
  if (gm) for (const h of [n.hand, oh]) if (h) { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.06, 14), gl === 'gGold' ? GLOVE_M.gGold : gl === 'gNeon' ? GLOVE_M.gNeon : lm(0xffffff, 0x303030)); cuff.position.y = 0.0; deco(h, cuff); }
  if (ul('robo') && st === 'base') {
    const w = new THREE.Group(), r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), new THREE.MeshLambertMaterial({color: 0x5a6678})); r2.position.y = -0.04; w.add(r2);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({color: 0x4ae8ff})); led.name = 'robo_led'; led.position.set(0, -0.04, 0.1); w.add(led);
    n.hand.add(w); c.wrist = w;
  }
  if (st === 'fire') { const fm = new THREE.MeshBasicMaterial({color: 0xffa020, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false});
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), fm); f.name = 'hand_fire'; f.position.set(Math.cos(a) * 0.07, -0.12, Math.sin(a) * 0.07); deco(n.hand, f); } }
  const H = HSTY.find(x => x.k === st);
  if (H?.fire) { const fm = new THREE.MeshBasicMaterial({color: H.fire, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false});
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 6), fm); f.name = 'hand_fire'; f.position.set(Math.cos(a) * 0.075, -0.12, Math.sin(a) * 0.075); deco(n.hand, f); } }
  if (H?.orb) { const [col, cnt, kind] = H.orb, om = new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false});
    const geo = kind === 'puff' ? new THREE.SphereGeometry(0.045, 8, 6) : kind === 'star' ? new THREE.OctahedronGeometry(0.03, 0) : kind === 'petal' ? new THREE.CircleGeometry(0.03, 5) : kind === 'bolt' ? new THREE.ConeGeometry(0.018, 0.09, 4) : new THREE.SphereGeometry(0.018, 6, 4);
    for (let i = 0; i < cnt; i++) { const o = new THREE.Mesh(geo, om); o.name = 'hand_orb'; o.userData.ph = i / cnt * Math.PI * 2; o.userData.r = 0.16 + (i % 2) * 0.04; if (kind === 'petal') om.side = THREE.DoubleSide; deco(n.hand, o); } }
  if (ul('twin')) {
    const arm = n.arm.clone(true); arm.name = 'twin_arm'; const hand = arm.children.find(o => o.name === n.hand.name); if (hand) hand.name = 'twin_hand';
    arm.position.x = -n.arm.position.x; arm.scale.x = -1; n.arm.parent.add(arm); if (n.other) n.other.visible = false;
    c.twin = {arm, hand, src: n.arm, srcHand: n.hand};
    for (const hh of HANDS) { const o = n.hand.getObjectByName('hand_' + hh); if (o?.visible) setHand(c, hh); }
  }
  c.leds = []; c.fires = []; c.orbs = []; c.root.traverse(o => { if (o.name === 'robo_led') c.leds.push(o); if (o.name === 'hand_fire') c.fires.push(o); if (o.name === 'hand_orb') c.orbs.push(o); });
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
  applyChar('jan', S.dz.cL); applyChar('mane', S.dz.cR); applyChar('pon', 'pon'); for (const key in chars) applyCos(chars[key]);
  callLook(); applyPose();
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
  const mk = ornObj.maneki; if (mk?.visible && mk.userData.wave) mk.userData.wave.rotation.x = -0.4 + Math.sin(t * 4) * 0.5;
  const kg = ornObj.kingyo; if (kg?.visible && kg.userData.fish) kg.userData.fish.forEach((f, i) => { const a = t * (0.8 + i * 0.3) + i * 3; f.position.set(Math.cos(a) * 0.1, 0.3 + Math.sin(t * 1.3 + i) * 0.04, Math.sin(a) * 0.1); f.rotation.y = -a; });
  if (scenery?.userData.earth) scenery.userData.earth.rotation.y = t * 0.05;
  for (const key in chars) { const a = chars[key].acc; if (!a) continue;
    if (a.userData.blink) a.userData.blink.visible = Math.sin(t * 5) > -0.3;
    if (a.userData.bob) a.userData.bob.forEach((b, i) => { b.position.y = b.userData.y0 + Math.sin(t * 3 + i * 2) * 0.03; });
    if (a.userData.halo) { a.userData.halo.rotation.z = t * 1.5; a.userData.halo.position.y = a.userData.halo.userData.y0 + Math.sin(t * 2) * 0.02; } }
  if (scenery?.userData.blink) scenery.children.forEach((c, i) => { if (c.material?.isMeshBasicMaterial) c.visible = Math.sin(t * 2.3 + i * 1.7) > -0.85; });
}
// 置いた置物の下に物が埋まっていたら、積み直す
function clearOrnSpot() { rebuildQuiet(); }
// 配置：「指で動かす」を押すと、舞台の上でキャラを指でつかんで動かせる。2本指でひねると向きが変わる（パソコンはホイール）
let placing = null;
function placeStart() {
  placing = {sel: S.pick === 'mane' ? 'mane' : 'jan', p: new Map(), grab: null, ang: null}; sheet(null); controls.enabled = false; camBack = null;
  document.body.classList.add('placing'); $('poseDone').hidden = false; placeRing(); sfx('tap');
}
function placeEnd() {
  if (!placing) return; placing = null; controls.enabled = true; document.body.classList.remove('placing'); $('poseDone').hidden = true; placeRing(); save(); sfx('tap');
  clearTimeout(poseT); poseT = setTimeout(() => { if (!gather && !merging) rebuildQuiet(); }, 300);
}
function placeRing() { for (const k of ['jan', 'mane']) { const c = chars[k]; if (!c) continue;
  if (!c.ring) { c.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 40), new THREE.MeshBasicMaterial({color: 0xffd23f, transparent: true, opacity: 0.8, depthWrite: false})); c.ring.rotation.x = -Math.PI / 2; c.ring.position.y = 0.02; scene.add(c.ring); }
  c.ring.visible = !!placing; if (placing) { c.ring.position.x = spots[k].x; c.ring.position.z = spots[k].z; c.ring.material.color.setHex(placing.sel === k ? 0xffd23f : 0x9aa0c0); } } }
const floorPt = (x, y) => { ndc.set(x / innerWidth * 2 - 1, -y / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -1e-4) return null; const t = -o.y / d.y; return {x: o.x + d.x * t, z: o.z + d.z * t}; };
function placeTo(k, x, z) {
  const p = S.dz.pose[k], b = SPOT0[k], o = k === 'jan' ? 'mane' : 'jan';
  let dx = Math.max(POSE_LIM.dx[0], Math.min(POSE_LIM.dx[1], x - b.x)), dz = Math.max(POSE_LIM.dz[0], Math.min(POSE_LIM.dz[1], z));
  // もう1人と重ならないように押し返す
  const ox = spots[o].x, oz = spots[o].z; let vx = b.x + dx - ox, vz = dz - oz, d = Math.hypot(vx, vz);
  if (d < 0.6) { if (d < 1e-3) { vx = k === 'jan' ? -1 : 1; vz = 0; d = 1; } dx = ox + vx / d * 0.6 - b.x; dz = oz + vz / d * 0.6; }
  p.dx = Math.round(dx * 100) / 100; p.dz = Math.round(dz * 100) / 100; applyPose(); placeRing();
}
function placeTurn(k, a) { const p = S.dz.pose[k]; let r = p.ry + a; while (r > Math.PI) r -= Math.PI * 2; while (r < -Math.PI) r += Math.PI * 2; p.ry = Math.round(r * 1000) / 1000; applyPose(); }
cv.addEventListener('pointerdown', e => {
  if (!placing) return; placing.p.set(e.pointerId, {x: e.clientX, y: e.clientY}); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (placing.p.size === 1) {
    ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(['jan', 'mane'].map(k => chars[k]?.hit).filter(Boolean), false), f = floorPt(e.clientX, e.clientY);
    let k = h.length ? h[0].object.userData.key : null;
    if (!k && f) { const dj = Math.hypot(f.x - spots.jan.x, f.z - spots.jan.z), dm = Math.hypot(f.x - spots.mane.x, f.z - spots.mane.z); if (Math.min(dj, dm) < 0.6) k = dj < dm ? 'jan' : 'mane'; }
    if (k && f) { placing.sel = k; placing.grab = {k, ox: spots[k].x - f.x, oz: spots[k].z - f.z}; buzz('grab'); placeRing(); }
  } else { placing.grab = null; placing.ang = null; }
});
cv.addEventListener('pointermove', e => {
  if (!placing || !placing.p.has(e.pointerId)) return; placing.p.set(e.pointerId, {x: e.clientX, y: e.clientY});
  if (placing.p.size >= 2) { const [a, b] = [...placing.p.values()], ang = Math.atan2(b.y - a.y, b.x - a.x);
    if (placing.ang != null) { let d = ang - placing.ang; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; placeTurn(placing.sel, -d); } placing.ang = ang; return; }
  const g = placing.grab; if (!g) return; const f = floorPt(e.clientX, e.clientY); if (f) placeTo(g.k, f.x + g.ox, f.z + g.oz);
});
const placeUp = e => { if (!placing) return; placing.p.delete(e.pointerId); if (placing.p.size < 2) placing.ang = null; if (!placing.p.size) placing.grab = null; };
cv.addEventListener('pointerup', placeUp); cv.addEventListener('pointercancel', placeUp);
cv.addEventListener('wheel', e => { if (!placing) return; e.preventDefault(); placeTurn(placing.sel, e.deltaY * 0.004); }, {passive: false});
function renderPose() {
  const P = S.dz.pose, deg = r => Math.round(r * 180 / Math.PI);
  const row = (k, nm) => `<div class="pose" data-pk="${k}"><h3>${nm}<small>${deg(P[k].ry) ? (deg(P[k].ry) > 0 ? '↺' : '↻') + Math.abs(deg(P[k].ry)) + '°' : ''}</small></h3>
    <div class="pad"><button data-pm="dz:-1" aria-label="${nm}を奥へ">▲</button><button data-pm="dx:-1" aria-label="${nm}を左へ">◀</button><button data-pm="dx:1" aria-label="${nm}を右へ">▶</button><button data-pm="dz:1" aria-label="${nm}を手前へ">▼</button></div>
    <div class="pad"><button data-pm="ry:1" aria-label="${nm}を左に回す">↺</button><button data-pm="ry:-1" aria-label="${nm}を右に回す">↻</button><button data-pm="reset" aria-label="${nm}をもとの位置に">もと</button></div></div>`;
  $('dzList').innerHTML = `<button class="poseGo" id="poseGo">指で動かす</button>` + ['jan', 'mane'].map(k => `<div class="row pose2" data-pk="${k}"><div><h3>${NAME[k]}<small>${deg(P[k].ry) ? (deg(P[k].ry) > 0 ? '↺' : '↻') + Math.abs(deg(P[k].ry)) + '°' : ''}</small></h3></div><button class="buy use2" data-pm="reset" aria-label="${NAME[k]}をもとの位置に">もと</button></div>`).join('');
  void row;
}
let poseT = 0;
function movePose(k, m) {
  const p = S.dz.pose[k];
  if (m === 'reset') { p.dx = p.dz = p.ry = 0; }
  else { const [a, d] = m.split(':'), v = +d;
    if (a === 'ry') p.ry = Math.round((p.ry + v * Math.PI / 12) * 1000) / 1000, p.ry = Math.max(-Math.PI, Math.min(Math.PI, p.ry));
    else { p[a] = Math.max(POSE_LIM[a][0], Math.min(POSE_LIM[a][1], Math.round((p[a] + v * 0.1) * 100) / 100)); }
    // 二人が重ならないようにする
    const jx = SPOT0.jan.x + S.dz.pose.jan.dx, mx = SPOT0.mane.x + S.dz.pose.mane.dx;
    if (mx - jx < 0.55 && Math.abs(S.dz.pose.jan.dz - S.dz.pose.mane.dz) < 0.5 && a === 'dx') { p.dx -= v * 0.1; p.dx = Math.round(p.dx * 100) / 100; buzz('sel'); } }
  applyPose(); sfx('tap'); save(); renderPose();
  clearTimeout(poseT); poseT = setTimeout(() => { if (!gather && !merging) rebuildQuiet(); }, 700);
}
function renderDesign() {
  $('dzTabs').innerHTML = DZ_TABS.map(([k, n]) => `<button data-dt="${k}" class="${dzTab === k ? 'on' : ''}" role="tab" aria-selected="${dzTab === k}">${n}</button>`).join('');
  if (dzTab === 'pose') { renderPose(); return; }
  const h = have(), list = DZ[dzTab]; let seen = true;
  $('dzList').innerHTML = list.map((it, i) => {
    const own = !!S.dz.own[it.k] || it.p === 0, show = devOn || i === 0 || own || seen; if (!own) seen = false;
    const sw = dzTab === 'char' ? `<i class="sw ch ${it.side}" style="background:#${it.t.toString(16).padStart(6, '0')}"></i>` : `<i class="sw${dzTab === 'coin' ? ' coin' : ''}" style="background:${it.sw || '#' + it.c.toString(16).padStart(6, '0')}"></i>`;
    if (!show) return `<div class="row locked"><div><h3>？？？</h3></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (!own && chLock(it)) return chRow(it, '');
    if (!own) return `<div class="row dz" data-dz="${it.k}"><div><h3>${sw}${it.name}</h3>${dzTab === 'char' ? `<p>${persText(it.k)}</p>` : ''}</div><button class="buy" data-dk="${it.k}" data-p="${it.p}" ${h < it.p ? 'disabled' : ''} aria-label="${it.name}を${fmt(it.p)}Jで買う">${fmt(it.p)}J</button></div>`;
    if (dzTab === 'ui') { const on = uiOn(it.set); return `<div class="row dz own${on ? '' : ' using'}" data-dz="${it.k}"><div><h3>${sw}${it.name}</h3></div><button class="buy use2" data-du="${it.k}" aria-label="${it.name}を${on ? 'かくす' : '出す'}">${on ? 'かくす' : '出す'}</button></div>`; }
    const using = dzTab === 'orn' ? !!S.dz.orn[it.k] : dzTab === 'char' ? S.dz['c' + it.side] === it.k : S.dz[dzTab] === it.k;
    const label = dzTab === 'orn' ? (using ? 'しまう' : '置く') : (using ? '使用中' : '使う');
    return `<div class="row dz own${using ? ' using' : ''}" data-dz="${it.k}"><div><h3>${sw}${it.name}</h3>${dzTab === 'char' ? `<p>${persText(it.k)}</p>` : ''}</div><button class="buy use2${using && dzTab !== 'orn' ? ' max' : ''}" data-du="${it.k}" ${using && dzTab !== 'orn' ? 'disabled' : ''} aria-label="${it.name}を${label}">${label}</button></div>`;
  }).join('');
}
function useDz(k) {
  if (dzTab === 'orn') { S.dz.orn[k] = !S.dz.orn[k]; applyDesign(); if (S.dz.orn[k]) clearOrnSpot(); }
  else if (dzTab === 'char') { const it = DZ.char.find(x => x.k === k); S.dz['c' + it.side] = k; applyDesign(); }
  else if (dzTab === 'ui') { const it = DZ.ui.find(x => x.k === k); S[it.set] = !uiOn(it.set); applyUi(); }
  else if (dzTab === 'size') { S.dz.size = k; applyWide(); rebuildQuiet(); toast(sizeLv() ? '2本指で左右に動かすと、カメラを動かせます' : 'もとの広さにしました'); }
  else { S.dz[dzTab] = k; applyDesign(); }
  sfx('tap'); save(); renderDesign();
}
$('dzTabs').addEventListener('click', e => { const b = e.target.closest('[data-dt]'); if (!b || b.dataset.dt === dzTab) return; dzTab = b.dataset.dt; sfx('tap'); renderDesign(); $('dzList').scrollTop = 0; });
$('dzList').addEventListener('click', e => {
  if (e.target.closest('#poseGo')) { placeStart(); return; }
  const pm = e.target.closest('[data-pm]'); if (pm) { movePose(pm.closest('[data-pk]').dataset.pk, pm.dataset.pm); return; }
  const b = e.target.closest('.buy'); if (!b || b.disabled) return;
  if (b.dataset.du) { useDz(b.dataset.du); return; }
  const it = DZ[dzTab].find(x => x.k === b.dataset.dk); if (!it || S.dz.own[it.k] || have() < it.p) return;
  S.money -= it.p; S.dz.own[it.k] = 1; spend(it.p); sfx('buy'); buzz('buy');
  if (dzTab === 'ui') { applyUi(); save(); renderDesign(); } else useDz(it.k); hud(); $('dzList').querySelector(`.row[data-dz="${it.k}"]`)?.classList.add('flash');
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

// ================= 顔 =================
// ================= 顔：勝つと嬉しい顔、負けると悲しい顔 =================
// 頭の絵の顔の部分（24×22ドット）だけを描き直した絵を2枚作り、勝ち負けで頭の絵だけ差し替える
const FACE = {jan: {x: 46, y: 24, clr: [[8, 21, 0, 24]]}, mane: {x: 100, y: 0, clr: [[7, 9, 0, 24], [10, 14, 4, 9], [10, 14, 13, 18], [15, 21, 0, 24]]}};
const FACE_C = {'#': [29, 21, 48], w: [255, 255, 255], p: [255, 143, 163], m: [90, 16, 32], k: [150, 30, 50], t: [232, 80, 90], b: [110, 190, 255]};
const MOODS = {
  jan: {
    happy: [10, [
      '......###......###......',
      '.....#...#....#...#.....',
      '....#.....#..#.....#....',
      '..ppp..............ppp..',
      '..ppp..............ppp..',
      '.......mmmmmmmmmm.......',
      '.......mkkkkkkkkm.......',
      '........mkkttkkm........',
      '.........mttttm.........',
      '..........mmmm..........']],
    sad: [8, [
      '........##....##........',
      '.....###........###.....',
      '........................',
      '......##........##......',
      '......##........##......',
      '.......b........b.......',
      '.......b........b.......',
      '......bb........bb......',
      '..........mmmm..........',
      '.........m....m.........',
      '........m......m........']],
  },
  mane: {
    happy: [7, [
      '........................',
      '........................',
      '........................',
      '........................',
      '......##.......##.......',
      '.....#..#.....#..#......',
      '........................',
      '........................',
      '..pp...............pp...',
      '..pp.....mmmmmmmm..pp...',
      '.........mkkkkkkm.......',
      '..........mttttm........',
      '...........mmmm.........']],
    sad: [7, [
      '........#....#..........',
      '.....###......###.......',
      '........................',
      '........................',
      '........................',
      '......##.......##.......',
      '........................',
      '........................',
      '.......b........b.......',
      '.......b........b.......',
      '...........mmmm.........',
      '..........m....m........']],
  },
};
function paintFace(px, W, key, mood, s = 1) {
  const F = FACE[key], [r0, rows] = MOODS[key][mood];
  const put = (fx, fy, c) => { for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) { const i = (((F.y + fy) * s + dy) * W + (F.x + fx) * s + dx) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; } };
  const get = (fx, fy) => { const i = ((F.y + fy) * s * W + (F.x + fx) * s) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  // 目と口のまわりを、同じ列の上の方の肌で塗りつぶす（肌のむらも写る）
  for (const [y0, y1, x0, x1] of F.clr) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(x, y, get(x, (y * 5 + x * 3) % 7));
  rows.forEach((row, j) => { for (let x = 0; x < row.length; x++) { const c = FACE_C[row[x]]; if (c) put(x, r0 + j, c); } });
}

function initFace(c) {
  try {
    const head = c.root.getObjectByName('head'); if (!head) return;
    const ms = []; head.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.map.image) ms.push(o); });
    if (!ms.length) return;
    const src = ms[0].material.map, img = src.image, W = img.width, H = img.height; if (!W || !H) return;
    const make = mood => {
      const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; const g = cv2.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, W, H); if (!d || !d.data) return null;
      paintFace(d.data, W, c.rig || c.key, mood, Math.max(1, Math.round(W / 128))); g.putImageData(d, 0, 0);
      const t = new THREE.CanvasTexture(cv2); for (const k of ['flipY', 'colorSpace', 'magFilter', 'minFilter', 'wrapS', 'wrapT', 'generateMipmaps', 'anisotropy']) t[k] = src[k]; t.needsUpdate = true; return t;
    };
    const happy = make('happy'), sad = make('sad'); if (!happy || !sad) return;
    c.faceMats = ms.map(o => o.material); c.faceTex = {normal: src, happy, sad}; c.face = null;
  } catch (e) {}
}
function face(c, mood) { if (!c || !c.faceTex || c.face === mood) return; c.face = mood; const t = c.faceTex[mood || 'normal']; for (const m of c.faceMats) m.map = t; }

// ================= 画面の揺れ =================
let shakeA = 0, shakeHold = 0; const camOff = new THREE.Vector3();
function shake(a, hold = 0) { shakeA = Math.max(shakeA, a); shakeHold = Math.max(shakeHold, hold); }
function shakeOn() { if (shakeA < 0.002 || reduce) return; camOff.set((Math.random() - .5) * shakeA, (Math.random() - .5) * shakeA, 0); camera.position.add(camOff); }
function shakeOff() { camera.position.sub(camOff); camOff.set(0, 0, 0); }
function stepShake(dt) { if (shakeHold > 0) shakeHold -= dt; else shakeA = Math.max(0, shakeA - dt * 0.25); }

// ================= ランダムな出来事（じゃんけんとは関係なく起きる） =================
// ジャーマネが増えるものと、見るだけのものがある
// 今の稼ぎの目安：じゃんけん1回で入るおおよその額。ごほうびは全部これの何回分かで決める（はじめの1分で数千Jなどにならない）
const perRound = () => Math.max(2, Math.floor((uv('fight') * uv('fightMul') + 0.5 * uv('prize') * uv('prizeMul') * Math.min(Math.max(1, S.mult || 1), capTotal()) * handMul()) * incMul()));
const evBase = () => perRound() * tkE('suzu');
function gift(n, x = 0, who = S.pick) { n = Math.floor(n); if (n <= 0) return; S.money += n; spill(n, x, who); gainPop(n, true); hud(true); save(); }
const lm = (c, e = 0, o) => new THREE.MeshLambertMaterial({color: c, emissive: e, ...(o || {})});
const addM = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
function dropObj(o) { scene.remove(o); o.traverse(m => { m.geometry?.dispose(); }); }
function makeCat() {
  const cols = [[0xe8955a, 0xfff2e0], [0x8a8a94, 0xd8d8e0], [0x2a2a30, 0x2a2a30], [0xf4f0e8, 0xf4f0e8]], [c1, c2] = cols[Math.random() * cols.length | 0];
  const g = new THREE.Group(), m = lm(c1), w = lm(c2), d = lm(0x14101a), body = new THREE.Group(); g.add(body);
  addM(body, new THREE.BoxGeometry(0.3, 0.14, 0.14), m, 0, 0.16, 0); addM(body, new THREE.BoxGeometry(0.16, 0.08, 0.12), w, 0.05, 0.11, 0);
  const head = new THREE.Group(); head.position.set(0.19, 0.25, 0); body.add(head); addM(head, new THREE.BoxGeometry(0.15, 0.13, 0.14), m);
  addM(head, new THREE.BoxGeometry(0.03, 0.05, 0.1), w, 0.075, -0.03, 0);
  for (const s of [-1, 1]) { const e = addM(head, new THREE.ConeGeometry(0.035, 0.07, 4), m, 0, 0.09, s * 0.04); e.rotation.y = Math.PI / 4; addM(head, new THREE.BoxGeometry(0.01, 0.025, 0.02), d, 0.076, 0.015, s * 0.035); }
  const legs = []; for (const [x, z] of [[0.1, 0.045], [0.1, -0.045], [-0.1, 0.045], [-0.1, -0.045]]) { const p = new THREE.Group(); p.position.set(x, 0.11, z); body.add(p); addM(p, new THREE.BoxGeometry(0.04, 0.11, 0.04), m, 0, -0.055, 0); legs.push(p); }
  const tail = new THREE.Group(); tail.position.set(-0.15, 0.2, 0); body.add(tail); const tm = addM(tail, new THREE.CylinderGeometry(0.014, 0.018, 0.22, 6), m, 0, 0.11, 0); tail.rotation.z = 0.5;
  g.userData = {legs, tail, head, body}; g.scale.setScalar(1.5); return g;
}
function makeDrone() {
  const g = new THREE.Group(), k = lm(0x2a2e3a), wM = lm(0xe8ecf2), led = new THREE.MeshBasicMaterial({color: 0x4ae8ff});
  addM(g, new THREE.BoxGeometry(0.22, 0.07, 0.22), wM); addM(g, new THREE.BoxGeometry(0.1, 0.05, 0.08), k, 0, -0.05, 0.06); addM(g, new THREE.SphereGeometry(0.02, 8, 6), led, 0, 0, 0.12);
  const rot = []; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = addM(g, new THREE.BoxGeometry(0.2, 0.02, 0.025), k, x * 0.12, 0.02, z * 0.12); a.rotation.y = Math.atan2(z, x) * -1 + Math.PI / 2 * 0;
    a.rotation.y = -Math.atan2(z, x); const r = addM(g, new THREE.CylinderGeometry(0.09, 0.09, 0.006, 12), new THREE.MeshBasicMaterial({color: 0xcfd6e0, transparent: true, opacity: 0.45}), x * 0.2, 0.05, z * 0.2); rot.push(r); }
  const box = new THREE.Group(); addM(box, new THREE.BoxGeometry(0.16, 0.12, 0.16), lm(0xc89a5a)); addM(box, new THREE.BoxGeometry(0.17, 0.125, 0.03), lm(0xffd23f)); box.position.y = -0.14; g.add(box);
  g.userData = {rot, box}; g.scale.setScalar(1.3); return g;
}
function makeDino() {
  const g = new THREE.Group(), m = lm(0x4a8a3a, 0x0a1a06, {flatShading: true}), b = lm(0xcfe08a, 0, {flatShading: true}), d = lm(0x14101a), wh = lm(0xffffff);
  const body = addM(g, new THREE.IcosahedronGeometry(0.9, 1), m, 0, 1.7, 0); body.scale.set(1.4, 0.95, 0.85);
  addM(g, new THREE.IcosahedronGeometry(0.55, 1), b, 0.35, 1.55, 0).scale.set(1.2, 0.8, 0.75);
  const tail = addM(g, new THREE.ConeGeometry(0.55, 2.2, 7), m, -1.9, 1.75, 0); tail.rotation.z = Math.PI / 2 + 0.2;
  const neck = new THREE.Group(); neck.position.set(1.0, 2.3, 0); g.add(neck);
  addM(neck, new THREE.BoxGeometry(0.9, 0.55, 0.6), m, 0.45, 0.25, 0); const jaw = addM(neck, new THREE.BoxGeometry(0.8, 0.16, 0.5), m, 0.45, -0.05, 0);
  for (const s of [-1, 1]) { addM(neck, new THREE.BoxGeometry(0.1, 0.1, 0.02), wh, 0.6, 0.38, s * 0.3); addM(neck, new THREE.BoxGeometry(0.05, 0.06, 0.03), d, 0.62, 0.38, s * 0.31); }
  for (let i = 0; i < 5; i++) addM(neck, new THREE.ConeGeometry(0.035, 0.09, 4), wh, 0.15 + i * 0.16, 0.0, 0.2).rotation.x = Math.PI;
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(-0.1, 1.3, s * 0.45); g.add(l); addM(l, new THREE.BoxGeometry(0.45, 0.8, 0.35), m, 0, -0.35, 0); addM(l, new THREE.BoxGeometry(0.55, 0.15, 0.4), m, 0.1, -0.85, 0); legs.push(l);
    const a = addM(g, new THREE.BoxGeometry(0.28, 0.08, 0.08), m, 0.95, 1.6, s * 0.35); a.rotation.z = -0.6; }
  for (let i = 0; i < 6; i++) { const sp = addM(g, new THREE.ConeGeometry(0.12, 0.3, 4), lm(0x2a5a2a), 0.6 - i * 0.45, 2.55 - Math.abs(i - 1.5) * 0.08, 0); sp.rotation.z = -0.1 * i; }
  g.userData = {legs, neck, jaw}; return g;
}
function makeMeteor() {
  const g = new THREE.Group(), add = {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false};
  addM(g, new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({color: 0xfff2c0}));
  const t = addM(g, new THREE.ConeGeometry(0.09, 1.4, 10, 1, true), new THREE.MeshBasicMaterial({color: 0xffa040, opacity: 0.55, ...add}), 0, 0.7, 0);
  addM(g, new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({color: 0xffc860, opacity: 0.35, ...add}));
  return g;
}
function makeVisitorRoomba() {
  const g = new THREE.Group(); addM(g, new THREE.CylinderGeometry(0.2, 0.2, 0.07, 20), lm(0x2a2a34)); addM(g, new THREE.CylinderGeometry(0.17, 0.17, 0.075, 20), lm(0xe8343a), 0, 0.01, 0);
  addM(g, new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({color: 0x7aff5a}), 0.12, 0.05, 0);
  const cat = makeCat(); cat.scale.setScalar(0.9); cat.position.y = 0.035; g.add(cat); g.userData.cat = cat; g.scale.setScalar(1.25); return g;
}
const EVS = [
  {k: 'cat', w: 3, dur: 7, init(e) { e.o = makeCat(); e.dir = Math.random() < 0.5 ? 1 : -1; e.o.rotation.y = e.dir > 0 ? 0 : Math.PI; e.give = Math.random() < 0.5; scene.add(e.o); },
    step(e, t) { const z = 0.95, sit = t > 2.6 && t < 4.4, x = e.dir * (-2.4 + Math.min(t, 2.6) * 0.92 + Math.max(0, t - 4.4) * 0.92);
      const u = e.o.userData; e.o.position.set(x, surf(x, z, 0.15), z);
      u.legs.forEach((l, i) => { l.rotation.z = sit ? 0 : Math.sin(t * 12 + (i % 2) * Math.PI + (i > 1 ? Math.PI / 2 : 0)) * 0.5; });
      u.tail.rotation.z = 0.5 + Math.sin(t * 3) * 0.3; u.head.rotation.y = sit ? Math.sin(t * 1.5) * 0.4 + e.dir * 0.6 : 0; u.body.rotation.z = sit ? 0.25 : 0;
      if (sit && !e.meow) { e.meow = 1; sfx('meow'); if (e.give) gift(evBase() * 3, 0); } } },
  {k: 'roomba', w: 2, dur: 7, init(e) { e.o = makeVisitorRoomba(); scene.add(e.o); e.give = Math.random() < 0.6; },
    step(e, t) { const a = t * 1.1 - 1.7, r = 0.9 + Math.sin(t * 2) * 0.15, x = Math.sin(a) * r * 1.6, z = 0.75 + Math.cos(a) * 0.35;
      e.o.position.set(x, surf(x, z, 0.25), z); e.o.rotation.y = -a + Math.PI; e.o.userData.cat.rotation.y = Math.sin(t * 2) * 0.6;
      if (t > 3.5 && !e.got) { e.got = 1; if (e.give) gift(evBase() * 5, x * 2, 'mane'); else sfx('suck'); } } },
  {k: 'drone', w: 2, dur: 6.5, init(e) { e.o = makeDrone(); scene.add(e.o); e.o.position.set(3, 2.2, 0.6); },
    step(e, t) { const u = e.o.userData; u.rot.forEach(r => { r.rotation.y += 0.9; });
      if (t < 2) { const k = ease(t / 2); e.o.position.set(3 * (1 - k), 2.2 - 0.75 * k, 0.6); e.o.rotation.z = (1 - k) * 0.25; }
      else if (t < 3.6) { e.o.position.set(Math.sin(t * 3) * 0.04, 1.45 + Math.sin(t * 4) * 0.03, 0.6); e.o.rotation.z = 0;
        if (t > 2.4 && !e.drop) { e.drop = {y: 1.45 - 0.18, v: 0}; e.box = u.box; e.o.remove(u.box); scene.add(u.box); u.box.scale.setScalar(1.3); u.box.position.set(0, e.drop.y, 0.6); } }
      else { const k = ease(Math.min(1, (t - 3.6) / 2)); e.o.position.set(-3.2 * k, 1.45 + 1.2 * k, 0.6); e.o.rotation.z = -k * 0.3; }
      if (e.drop && !e.landed) { e.drop.v -= 9 * 1 / 60; e.drop.y += e.drop.v / 60 * 1; const fl = surf(0, 0.6, 0.12) + 0.08; e.box.position.y = Math.max(fl, e.box.position.y + e.drop.v / 30);
        if (e.box.position.y <= fl) { e.landed = 1; dropObj(e.box); e.box = null; const n = evBase() * 10; burst(0, 14, n); gift(n, 0); sfx('merge'); } } },
    end(e) { if (e.box) dropObj(e.box); } },
  {k: 'dino', w: 1, dur: 9, init(e) { e.o = makeDino(); e.o.position.set(-8, -0.1, -4.6); e.o.scale.setScalar(1.1); scene.add(e.o); e.step = 0; },
    step(e, t) { const u = e.o.userData, stop = t > 3.6 && t < 5.4, x = -8 + Math.min(t, 3.6) * 2.2 + Math.max(0, t - 5.4) * 2.2;
      e.o.position.x = x; const ph = stop ? 0 : Math.sin(t * 5.2);
      u.legs[0].rotation.z = ph * 0.45; u.legs[1].rotation.z = -ph * 0.45; e.o.position.y = -0.1 + (stop ? 0 : Math.abs(ph) * 0.08);
      if (!stop && Math.floor(t * 5.2 / Math.PI) !== e.step) { e.step = Math.floor(t * 5.2 / Math.PI); shake(0.05); sfx('thud'); }
      u.neck.rotation.y = stop ? Math.min(1, (t - 3.6) * 2) * 0.9 : 0; u.neck.rotation.z = stop ? 0.15 : 0; u.jaw.rotation.z = stop && t > 4 && t < 5 ? -0.5 : 0;
      if (stop && t > 4 && !e.roar) { e.roar = 1; sfx('roar'); shake(0.14, 0.6); for (const k in chars) face(chars[k], 'sad'); } } },
  {k: 'meteor', w: 1.5, dur: 6, init(e) { e.m = []; e.got = 0; e.sky = {h: hemi.intensity}; },
    step(e, t, dt) { hemi.intensity = e.sky.h * (t < 0.6 ? 1 - t * 0.6 : t > 5.2 ? 0.64 + (t - 5.2) * 0.45 : 0.64);
      if (t < 4.5 && Math.random() < dt * 4) { const land = e.got < 4 && Math.random() < 0.45, o = makeMeteor(); scene.add(o);
        const p0 = land ? new THREE.Vector3(1.6 + Math.random(), 4.2, -0.5) : new THREE.Vector3(-2 + Math.random() * 6, 5, -5 - Math.random() * 3);
        const p1 = land ? new THREE.Vector3((Math.random() - .5) * 0.8, 0, 0.3 + Math.random() * 0.5) : new THREE.Vector3(p0.x - 3.5, -0.5, p0.z + 1);
        if (land) { e.got++; p1.y = surf(p1.x, p1.z, 0.1); }
        const dir = p1.clone().sub(p0); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize().negate()); e.m.push({o, p0, p1, t: 0, T: land ? 0.9 : 1.3, land}); sfx('whoosh'); }
      for (let i = e.m.length - 1; i >= 0; i--) { const s = e.m[i]; s.t += dt; const u = Math.min(1, s.t / s.T); s.o.position.lerpVectors(s.p0, s.p1, u);
        if (u >= 1) { dropObj(s.o); e.m.splice(i, 1); if (s.land) { const n = evBase() * 2; burst(s.p1.x / 0.45, 8, n * 20); gift(n, s.p1.x / 0.45); shake(0.04); } } } },
    end(e) { e.m.forEach(s => dropObj(s.o)); hemi.intensity = e.sky.h; } },
  {k: 'quake', w: 1.5, dur: 3.2, init(e) { e.give = Math.random() < 0.5; shake(0.07, 2.4); sfx('thud'); for (const k in chars) face(chars[k], 'sad'); },
    step(e, t) { if (t < 2.6) for (const p of pile) if (p.state === 'rest' && Math.random() < 0.5) { p.o.position.x += (Math.random() - .5) * 0.02; p.o.position.y += Math.random() * 0.02; }
      if (t > 0.8 && !e.t2) { e.t2 = 1; sfx('thud'); } if (t > 2.8 && !e.done) { e.done = 1; if (e.give) { const n = evBase() * 4; burst(0, 10, n); gift(n, 0); } } } },
  {k: 'money', w: 1, dur: 4, init(e) { e.n = evBase() * 25; e.wave = 0; for (const k in chars) face(chars[k], 'happy'); },
    step(e, t) { const w = Math.min(3, Math.floor(t / 0.8) + 1); while (e.wave < w) { e.wave++; rainFx(e.n * 10); gift(e.n / 3, (Math.random() - .5) * 2); sfx('coin'); } } },
];
let evT = 45 + Math.random() * 45, ev = null, evNext = 0;
// 出てきた猫・ルンバ・ドローン・恐竜をタップすると、一度だけお金をくれる
function evTap() {
  ev.tapped = 1; const p = new THREE.Vector3(); ev.o.getWorldPosition(p); const n = evBase() * (ev.d.k === 'dino' ? 12 : 4);
  const tier = fxTier(n); for (let i = 0; i < 10; i++) { const a = Math.random() * Math.PI * 2; fxAdd(tier, new THREE.Vector3(p.x, Math.min(p.y + 0.4, 2.5), Math.max(p.z, -1)), new THREE.Vector3(Math.cos(a) * 0.8, 2.4 + Math.random(), Math.sin(a) * 0.4 + 0.4), 1.4); }
  gift(n, p.x / 0.45); sfx(ev.d.k === 'cat' || ev.d.k === 'roomba' ? 'meow' : 'coin'); buzz('soft'); for (const k in chars) face(chars[k], 'happy');
}
function startEv(k) {
  if (ev) endEv();
  const d = k ? EVS.find(x => x.k === k) : (() => { let r = Math.random() * EVS.reduce((a, x) => a + x.w, 0); return EVS.find(x => (r -= x.w) < 0) || EVS[0]; })();
  ev = {d, t: 0}; d.init(ev); dly('ev');
}
function endEv() { if (!ev) return; ev.d.end?.(ev); if (ev.o) dropObj(ev.o); ev = null; }
function stepEv(dt) {
  if (ev) { ev.t += dt; ev.d.step(ev, ev.t, dt); if (ev.t >= ev.d.dur) endEv(); return; }
  if (!started || jp || Q.isOpen() || S.rounds < 8) return;
  evT -= dt; if (evT > 0) return; evT = (40 + Math.random() * 70) / Math.sqrt(tkE('suzu')); startEv();
}

// ================= レアな大当たり（10種類の場面） =================
const JP_DUR = 4.2;
const JPS = [
  {k: 'kin', bg: 'radial-gradient(120% 80% at 50% 40%,#fff2a0 0%,#e0a010 45%,#4a2a00 100%)', hemi: [0xfff0b0, 0x8a5a00], rim: 0xffd23f,
    step(j, t) { if (t - (j.r || 0) > 0.5 && t < 3.4) { j.r = t; rainFx(1e13); } } },
  {k: 'uchu', bg: '#000', hemi: [0x9fb8ff, 0x101030], rim: 0x6a8aff, dots: 'star',
    step(j, t) { const k = Math.sin(Math.min(1, t / 3.6) * Math.PI); for (const key in chars) { const c = chars[key]; c.root.position.y = k * 0.5; c.root.rotation.z = Math.sin(t * 1.3 + (key === 'jan' ? 0 : 2)) * 0.15 * k; } },
    end() { for (const key in chars) { chars[key].root.position.y = 0; chars[key].root.rotation.z = 0; } } },
  {k: 'sakura', bg: 'linear-gradient(180deg,#ffd8ea 0%,#ff9ac4 55%,#8a3a6a 100%)', hemi: [0xffe0f0, 0x8a3a6a], rim: 0xff8ac0, dots: 'petal'},
  {k: 'hanabi', bg: 'linear-gradient(180deg,#05051a 0%,#141440 70%,#2a1a3a 100%)', hemi: [0xb0a0ff, 0x101030], rim: 0xff6ad0,
    init(j) { j.p = []; },
    step(j, t, dt) { if (t < 3.5 && t - (j.r ?? -1) > (reduce ? 1 : 0.42)) { j.r = t; const c = [0xff3a5a, 0xffd23f, 0x3af0ff, 0x7aff5a, 0xff7aff][Math.random() * 5 | 0], at = new THREE.Vector3((Math.random() - .5) * 3.2, 1.8 + Math.random() * 1.2, -1.5 - Math.random());
        const mat = new THREE.MeshBasicMaterial({color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}), geo = GEO.spark || (GEO.spark = new THREE.SphereGeometry(0.035, 6, 4));
        for (let i = 0; i < (reduce ? 16 : 36); i++) { const o = new THREE.Mesh(geo, mat); o.position.copy(at); scene.add(o); const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1), v = 1.6 + Math.random() * 0.4;
          j.p.push({o, mat, v: new THREE.Vector3(Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v), l: 1.4}); } sfx('pop'); }
      for (let i = j.p.length - 1; i >= 0; i--) { const s = j.p[i]; s.l -= dt; s.v.y -= 1.4 * dt; s.v.multiplyScalar(1 - dt * 1.2); s.o.position.addScaledVector(s.v, dt); s.mat.opacity = Math.max(0, s.l / 1.4); if (s.l <= 0) { scene.remove(s.o); j.p.splice(i, 1); } } },
    end(j) { j.p.forEach(s => scene.remove(s.o)); } },
  {k: 'aurora', bg: 'linear-gradient(180deg,#020818 0%,#0a2a3a 60%,#04101a 100%)', hemi: [0xa0ffd0, 0x102030], rim: 0x7affc0, dots: 'aurora'},
  {k: 'umi', bg: 'linear-gradient(180deg,#0a5ab0 0%,#063a7a 50%,#021a3a 100%)', hemi: [0x8ad0ff, 0x02204a], rim: 0x3af0ff, dots: 'bubble',
    init() { scene.fog = new THREE.Fog(0x0a4a8a, 3, 11); }, end() { scene.fog = null; } },
  {k: 'kaminari', bg: 'linear-gradient(180deg,#0a0a14 0%,#1a1a2a 100%)', hemi: [0xc0c8ff, 0x101018], rim: 0xa0b0ff, dots: 'flash',
    init(j) { j.b = null; j.n = 0; },
    step(j, t) { const at = [0.5, 1.5, 2.6, 3.3]; if (j.n < at.length && t > at[j.n]) { j.n++; if (j.b) dropObj(j.b);
        const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({color: 0xf0f4ff}); let x = (Math.random() - .5) * 3, y = 4.5; const z = -2;
        while (y > 0) { const nx = x + (Math.random() - .5) * 0.7, ny = y - 0.5 - Math.random() * 0.3, len = Math.hypot(nx - x, ny - y), seg = addM(g, new THREE.BoxGeometry(0.05, len, 0.05), m, (x + nx) / 2, (y + ny) / 2, z); seg.rotation.z = Math.atan2(x - nx, ny - y) * -1; x = nx; y = ny; }
        scene.add(g); j.b = g; j.bt = t; shake(0.12); sfx('zap'); }
      if (j.b && t - j.bt > 0.25) { dropObj(j.b); j.b = null; } },
    end(j) { if (j.b) dropObj(j.b); } },
  {k: 'slot', bg: 'radial-gradient(120% 70% at 50% 40%,#a0101a 0%,#4a0010 60%,#120006 100%)', hemi: [0xffe2b0, 0x3a0a10], rim: 0xff3a5a, dots: 'reel'},
  {k: 'disco', bg: 'radial-gradient(120% 80% at 50% 30%,#3a0a5a 0%,#10051e 70%)', hemi: [0xffffff, 0x200a30], rim: 0xff3ad0, dots: 'disco',
    init(j) { j.g = new THREE.Group(); const ball = addM(j.g, new THREE.IcosahedronGeometry(0.3, 2), lm(0xe8eef8, 0x50506a, {flatShading: true}), 0, 2.4, 0); j.ball = ball; j.cones = [];
      for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({color: [0xff3a5a, 0x3af0ff, 0x7aff5a, 0xffd23f][i], transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
        const piv = new THREE.Group(); piv.position.y = 2.4; j.g.add(piv); const cn = addM(piv, new THREE.ConeGeometry(0.5, 2.6, 16, 1, true), m, 0, -1.3, 0); j.cones.push(piv); }
      scene.add(j.g); },
    step(j, t) { j.ball.rotation.y = t * 2; j.cones.forEach((p, i) => { p.rotation.set(Math.sin(t * 2 + i) * 0.6, t * 1.5 + i * Math.PI / 2, Math.cos(t * 1.7 + i) * 0.5); }); hemi.color.setHSL((t * 0.5) % 1, 0.8, 0.6);
      for (const key in chars) chars[key].root.position.y = Math.abs(Math.sin(t * 6)) * 0.08; },
    end(j) { dropObj(j.g); for (const key in chars) chars[key].root.position.y = 0; } },
  {k: 'ryu', bg: 'radial-gradient(120% 80% at 50% 40%,#5a3a00 0%,#1e1200 70%)', hemi: [0xffe8a0, 0x4a2a00], rim: 0xffd23f,
    init(j) { j.g = new THREE.Group(); const gm = lm(0xffc83a, 0x7a4a00, {flatShading: true}); j.seg = [];
      for (let i = 0; i < 18; i++) { const r = 0.2 - i * 0.008, s = addM(j.g, new THREE.IcosahedronGeometry(r, 0), gm); j.seg.push(s); if (i % 3 === 1) { const f = addM(s, new THREE.ConeGeometry(0.06, 0.18, 4), lm(0xff5a2a, 0x601000), 0, r, 0); } }
      const h = j.seg[0]; addM(h, new THREE.BoxGeometry(0.34, 0.2, 0.24), gm, 0.12, 0, 0); for (const s of [-1, 1]) { const hn = addM(h, new THREE.ConeGeometry(0.03, 0.22, 5), lm(0xfff2c0), -0.02, 0.18, s * 0.08); hn.rotation.z = 0.7; addM(h, new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({color: 0xff2a2a}), 0.18, 0.06, s * 0.1); }
      scene.add(j.g); },
    step(j, t) { j.seg.forEach((s, i) => { const u = t * 1.6 - i * 0.16, r = 1.5 - Math.sin(u * 0.5) * 0.3; s.position.set(Math.sin(u) * r, 0.7 + u * 0.18 + Math.sin(u * 2) * 0.2, Math.cos(u) * r * 0.7 - 0.2); });
      const a = j.seg[0], b = j.seg[1]; a.lookAt(b.position); a.rotateY(Math.PI / 2 + Math.PI); if (t - (j.r || 0) > 0.7 && t < 3.6) { j.r = t; burst(0, 6, 1e12); } },
    end(j) { dropObj(j.g); } },
];
let jp = null, jpNext = 0;
function jpDots(kind) {
  const n = reduce ? 6 : 26, r = Math.random;
  if (kind === 'reel') return '<div class="reels">' + [0, 1, 2].map(i => `<div class="reel r${i}"><div>${['7', '★', '¥', '♦', '$', '♣', '7'].map(c => `<b>${c}</b>`).join('')}<b>7</b></div></div>`).join('') + '</div>';
  if (kind === 'flash' || kind === 'aurora' || kind === 'disco') return `<i class="fx ${kind}"></i>`;
  let h = ''; for (let i = 0; i < n; i++) h += `<i class="d ${kind}" style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;animation-delay:${(r() * 2).toFixed(2)}s;animation-duration:${(1.6 + r() * 2).toFixed(2)}s"></i>`;
  return h;
}
function startJp(i) {
  if (jp) endJp();
  const d = JPS[i ?? (Math.random() * JPS.length | 0)];
  jp = {d, t: 0, sun: sun.color.getHex(), si: sun.intensity, hi: hemi.intensity};
  document.body.style.background = d.bg; hemi.color.setHex(d.hemi[0]); hemi.groundColor.setHex(d.hemi[1]); rim.color.setHex(d.rim);
  const o = $('jp'); o.innerHTML = d.dots ? jpDots(d.dots) : ''; o.className = 'jp on ' + d.k;
  d.init?.(jp); sfx('jp'); buzz('jackpot'); shake(0.05);
}
function endJp() {
  if (!jp) return; jp.d.end?.(jp);
  sun.color.setHex(jp.sun); sun.intensity = jp.si; hemi.intensity = jp.hi; const o = $('jp'); o.className = 'jp'; o.innerHTML = '';
  jp = null; applyDesign();
}
function stepJp(dt) { if (!jp) return; jp.t += dt; jp.d.step?.(jp, jp.t, dt); if (jp.t >= (reduce ? 2.4 : JP_DUR)) endJp(); }
function stepExtra(dt) { stepEv(dt); stepJp(dt); stepShake(dt); stepHandFx(); }

// ================= 裏ショップ：出す手のバリエーション =================
const HSTY = [
  {k: 'base', name: 'いつもの手', p: 0, sw: '#f6d2a6'},
  {k: 'big', name: '大きな手', p: 1e9, sw: '#f6d2a6', ch: 1},
  {k: 'paw', name: 'ネコの手', p: 8e9, sw: '#e8a060', ch: 2},
  {k: 'ice', name: '氷の手', p: 6e10, sw: '#bfe8ff', ch: 3},
  {k: 'fire', name: '炎の手', p: 4e11, sw: '#ff7a2a', ch: 4},
  {k: 'ghost', name: 'おばけの手', p: 3e12, sw: 'rgba(255,255,255,.45)', ch: 5},
  {k: 'goldH', name: '金の手', p: 2e13, sw: '#ffc83a', ch: 6},
  {k: 'rainbowH', name: '虹の手', p: 1.5e14, sw: 'linear-gradient(90deg,#f33,#fd3,#3f6,#3cf,#a3f)', ch: 7},
  // 虹の手より先の10個は、買うまで名前も色も「？？？？」（sec）。第8〜12章のクリアと、転生の★の数で順に並ぶ
  {k: 'cloudH', name: '雲の手', p: 1e15, sw: '#eef2ff', ch: 8, sec: 1, orb: [0xffffff, 5, 'puff']},
  {k: 'starH', name: '星の手', p: 7e15, sw: 'radial-gradient(#fff 18%,#2a3aaa 45%)', ch: 9, sec: 1, orb: [0xffe44a, 5, 'star']},
  {k: 'alienH', name: '宇宙人の手', p: 5e16, sw: '#5aff7a', ch: 10, sec: 1, pulse: [0x1a8030, 0x3aff60, 3], orb: [0x9affb0, 3, 'dot']},
  {k: 'magmaH', name: 'マグマの手', p: 3e17, sw: 'linear-gradient(#2a1410,#ff4a00)', ch: 11, sec: 1, pulse: [0x801800, 0xff5a00, 5], fire: 0xff3a10},
  {k: 'sakuraH', name: 'さくらの手', p: 2e18, sw: '#ffb8d0', ch: 12, sec: 1, orb: [0xff9ac0, 6, 'petal']},
  {k: 'crystalH', name: '水晶の手', p: 1.5e19, sw: 'linear-gradient(135deg,#e8fbff,#7ad8f0)', st: 1, sec: 1, orb: [0xa8f0ff, 4, 'star']},
  {k: 'thunderH', name: '雷の手', p: 1e20, sw: '#ffe84a', st: 10, sec: 1, flick: 1, orb: [0xfff6a0, 4, 'bolt']},
  {k: 'darkH', name: '闇の手', p: 8e20, sw: '#2a0a3a', st: 30, sec: 1, pulse: [0x1a0430, 0x6a20b0, 2], orb: [0x8a3aff, 6, 'dot']},
  {k: 'lightH', name: '光の手', p: 6e21, sw: 'radial-gradient(#fff,#fff6c8)', st: 100, sec: 1, orb: [0xffffff, 8, 'dot']},
  {k: 'godH', name: '神の手', p: 5e22, sw: 'conic-gradient(#ffd23f,#f33,#a3f,#3cf,#3f6,#ffd23f)', st: 300, sec: 1, orb: [0xffd23f, 8, 'star'], rbow: 1},
];
const stLock = it => !devOn && (it.st || 0) > (S.star || 0), hsLock = it => chLock(it) || stLock(it);
const HS_M = {paw: lm(0xe8a060, 0x2a1408), ice: lm(0xbfe8ff, 0x10345a, {transparent: true, opacity: 0.78}), fire: lm(0xff7a2a, 0xb03000), ghost: lm(0xffffff, 0x303050, {transparent: true, opacity: 0.42, depthWrite: false}),
  goldH: lm(0xffc83a, 0x6a4300), rainbowH: lm(0xff3a3a, 0x301010),
  cloudH: lm(0xf6f8ff, 0x5a6078, {transparent: true, opacity: 0.86}), starH: lm(0x1a2a8a, 0x0a1440), alienH: lm(0x5aff7a, 0x1a8030), magmaH: lm(0x2a1410, 0x801800),
  sakuraH: lm(0xffb8d0, 0x4a1828), crystalH: lm(0xc8f4ff, 0x2a6a8a, {transparent: true, opacity: 0.55}), thunderH: lm(0xffe84a, 0x8a6a00), darkH: lm(0x1a0a2a, 0x1a0430),
  lightH: lm(0xffffff, 0xc8c8b0), godH: lm(0xffd23f, 0x8a5a00)};
function hsRows(h) {
  let seen = true;
  return HSTY.map((it, i) => {
    const own = it.p === 0 || !!S.hs.own[it.k], show = devOn || i === 0 || own || seen; if (!own) seen = false;
    const hid = it.sec && !own, sw = hid ? '<i class="sw q">?</i>' : `<i class="sw" style="background:${it.sw}"></i>`, nm = hid ? '？？？？' : it.name;
    if (!show) return `<div class="row locked"><div><h3>？？？</h3></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (!own && chLock(it)) return chRow(it, '');
    if (!own && stLock(it)) return `<div class="row locked"><div><h3>？？？？</h3><p>★${it.st}で</p></div><button class="buy" disabled aria-label="まだ買えません">🔒</button></div>`;
    if (!own) return `<div class="row ura hs${hid ? ' sec' : ''}" data-hs="${it.k}"><div><h3>${sw}${nm}</h3></div><button class="buy" data-hk="${it.k}" data-p="${it.p}" ${h < it.p ? 'disabled' : ''} aria-label="${nm}を${fmt(it.p)}Jで買う">${fmt(it.p)}J</button></div>`;
    const using = S.hs.use === it.k;
    return `<div class="row ura hs dz own${using ? ' using' : ''}" data-hs="${it.k}"><div><h3>${sw}${it.name}</h3></div><button class="buy use2${using ? ' max' : ''}" data-hu="${it.k}" ${using ? 'disabled' : ''} aria-label="${it.name}を${using ? '使用中' : '使う'}">${using ? '使用中' : '使う'}</button></div>`;
  }).join('');
}
function stepHandFx() {
  const t = clock.elapsedTime;
  if (S.hs.use === 'rainbowH') HS_M.rainbowH.color.setHSL((t * 0.3) % 1, 0.9, 0.55);
  const H = HSTY.find(x => x.k === S.hs.use), M = H && HS_M[H.k];
  if (H?.pulse) { const k = (Math.sin(t * H.pulse[2]) + 1) / 2; M.emissive.setHex(H.pulse[0]).lerp(new THREE.Color(H.pulse[1]), k); }
  if (H?.flick) M.emissive.setHex(Math.random() < 0.08 ? 0xfff6c0 : 0x8a6a00);
  if (H?.rbow) M.emissive.setHSL((t * 0.25) % 1, 0.9, 0.3);
  for (const key in chars) { const c = chars[key]; if (c.orbs) c.orbs.forEach((o, i) => { const a = o.userData.ph + t * (1.2 + (i % 3) * 0.3), r = o.userData.r;
    o.position.set(Math.cos(a) * r, -0.1 + Math.sin(t * 2 + i) * 0.05, Math.sin(a) * r); o.rotation.set(t * 2 + i, t * 3, 0); if (H?.rbow) o.material.color.setHSL((t * 0.4 + i / 8) % 1, 0.9, 0.6); }); }
  if (S.dz.glove === 'gNeon') GLOVE_M.gNeon.emissive.setHSL(0.5 + Math.sin(t * 3) * 0.05, 0.9, 0.25 + Math.sin(t * 6) * 0.08);
  for (const key in chars) { const c = chars[key]; if (c.fires) c.fires.forEach((f, i) => { const s = 0.8 + Math.sin(t * 18 + i * 2.1) * 0.25; f.scale.set(s, 0.8 + Math.sin(t * 13 + i) * 0.35, s); }); }
}

// ================= デザイン：手袋・衣装 =================
const GLOVE_M = {gWhite: lm(0xf4f4f0, 0x202020), gKnit: lm(0xd8cfb4), gLeather: lm(0x5a3418, 0x100400), gBox: lm(0xd8262e, 0x300404), gNeon: lm(0x3af0ff, 0x1a8090), gGold: lm(0xffc83a, 0x6a4300)};
function bodyBox(c) {
  const b = c.root.getObjectByName('body'); if (b?.isMesh && b.geometry) { b.geometry.computeBoundingBox(); const bb = b.geometry.boundingBox.clone(); if (bb.max.y - bb.min.y < 1.2 && bb.max.x - bb.min.x < 1.2) return {node: b, bb}; }
  return {node: b || c.root, bb: new THREE.Box3(new THREE.Vector3(-0.3, 0, -0.24), new THREE.Vector3(0.3, 0.78, 0.24))};
}
function makeCos(k, bb) {
  const g = new THREE.Group(), e = 0.025, W = bb.max.x - bb.min.x + e * 2, H = bb.max.y - bb.min.y + e, D = bb.max.z - bb.min.z + e * 2;
  const cx = (bb.max.x + bb.min.x) / 2, cy = bb.min.y + H / 2 - e / 2, cz = (bb.max.z + bb.min.z) / 2, fz = cz + D / 2, bz = cz - D / 2;
  const shell = (c, em = 0, h = H) => addM(g, new THREE.BoxGeometry(W, h, D), lm(c, em), cx, bb.min.y + h / 2, cz);
  const front = (w, h, c, y, x = cx, z = fz + 0.005, d = 0.01, em = 0) => addM(g, new THREE.BoxGeometry(w, h, d), lm(c, em), x, y, z);
  if (k === 'cJersey') { shell(0x2f6fe0); for (const s of [-1, 1]) front(0.04, H * 0.98, 0xffffff, cy, cx + s * W * 0.32); front(0.015, H * 0.8, 0xdddddd, cy + H * 0.08); }
  else if (k === 'cSuit') { shell(0x1c1c28); const v = new THREE.Shape(); v.moveTo(-W * 0.2, H / 2); v.lineTo(W * 0.2, H / 2); v.lineTo(0, -H * 0.05); v.lineTo(-W * 0.2, H / 2);
    const sh = addM(g, new THREE.ShapeGeometry(v), lm(0xffffff, 0x202020), cx, cy, fz + 0.006); front(0.06, H * 0.36, 0xd8262e, cy + H * 0.18, cx, fz + 0.012, 0.012); front(0.04, 0.04, 0xd8262e, cy + H * 0.4, cx, fz + 0.014, 0.014);
    for (let i = 0; i < 2; i++) front(0.03, 0.03, 0xc8c8c8, cy - H * 0.15 - i * 0.12, cx + 0.06, fz + 0.012, 0.012); }
  else if (k === 'cKimono') { shell(0x2a3a7a, 0x04081a); for (const s of [-1, 1]) { const c = front(0.05, H * 0.7, 0xfff6e8, cy + H * 0.12, cx + s * W * 0.1); c.rotation.z = s * 0.45; }
    addM(g, new THREE.BoxGeometry(W + 0.02, H * 0.18, D + 0.02), lm(0xe8b830, 0x3a2600), cx, bb.min.y + H * 0.42, cz); front(0.12, 0.05, 0xd8262e, bb.min.y + H * 0.42, cx, fz + 0.016, 0.02); }
  else if (k === 'cArmor') { shell(0x6a1414, 0x140202); for (let i = 0; i < 4; i++) front(W * 0.96, 0.025, 0xe8b830, bb.min.y + H * (0.2 + i * 0.18), cx, fz + 0.006, 0.012, 0x3a2600);
    for (const s of [-1, 1]) { const sp = addM(g, new THREE.BoxGeometry(0.22, 0.06, D * 0.9), lm(0x2a2a30), cx + s * (W / 2 + 0.06), bb.max.y - 0.02, cz); sp.rotation.z = -s * 0.35; } }
  else if (k === 'cHero') { shell(0x2a4ad8, 0x060a30); const em = addM(g, new THREE.OctahedronGeometry(0.11, 0), lm(0xffd23f, 0x5a4000), cx, cy + H * 0.12, fz + 0.01); em.scale.z = 0.2;
    front(W * 1.0, 0.05, 0xffd23f, bb.min.y + H * 0.22, cx, fz + 0.006, 0.012); const cape = addM(g, new THREE.BoxGeometry(W * 1.05, H * 1.15, 0.03), lm(0xd8262e, 0x300404), cx, cy - H * 0.08, bz - 0.04); cape.rotation.x = 0.14; }
  else if (k === 'cSpace') { shell(0xeef2f8, 0x202428); addM(g, new THREE.BoxGeometry(W * 0.7, H * 0.7, 0.18), lm(0xc8ccd4), cx, cy + 0.02, bz - 0.09);
    front(W * 0.42, H * 0.22, 0x2a2e3a, cy + H * 0.08); [0xff3a3a, 0x3ad08a, 0x3a8cff].forEach((c, i) => front(0.04, 0.04, c, cy + H * 0.08, cx - 0.07 + i * 0.07, fz + 0.012, 0.012, c)); front(W, 0.04, 0xff7a2a, bb.min.y + H * 0.3); }
  else if (k === 'cGold') { shell(0xffc83a, 0x6a4300); const v = new THREE.Shape(); v.moveTo(-W * 0.16, H / 2); v.lineTo(W * 0.16, H / 2); v.lineTo(0, H * 0.05); v.lineTo(-W * 0.16, H / 2);
    addM(g, new THREE.ShapeGeometry(v), lm(0xffffff, 0x303030), cx, cy, fz + 0.006); for (const s of [-1, 1]) { const b = front(0.07, 0.05, 0x111111, cy + H * 0.4, cx + s * 0.035, fz + 0.012, 0.02); b.rotation.z = s * 0.3; } }
  return g;
}
function applyCos(c) {
  const k = S.dz.cos || 'cNone'; if (c.cosK === k) return; c.cosK = k;
  if (c.cos) { c.cos.parent?.remove(c.cos); c.cos.traverse(m => m.geometry?.dispose()); c.cos = null; }
  if (k === 'cNone') return; const {node, bb} = bodyBox(c); c.cos = makeCos(k, bb); node.add(c.cos);
}

// ================= ドキドキ：フィーバー・チャンス・ランク・宝箱・ミッション・はじめての大台 =================
let devDay = 0;
const DAY = (o = 0) => { const d = new Date(Date.now() + (devDay + o) * 864e5); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
// ---- 見出しの帯（重なるときは順番に出す） ----
const bnrQ = []; let bnrBusy = false;
function banner(t, cls) { bnrQ.push([t, cls]); if (!bnrBusy) bnrNext(); }
function bnrNext() {
  const n = bnrQ.shift(); if (!n) { bnrBusy = false; return; } bnrBusy = true;
  const e = $('bnr'); e.className = 'bnr ' + n[1]; e.querySelector('b').textContent = n[0]; void e.offsetWidth; e.classList.add('go');
  setTimeout(bnrNext, (n[1].startsWith('ch') ? 700 : 1050) * (fxFast() ? 0.5 : 1));
}
// ---- フィーバー：5連勝・10連勝・20連勝で段が上がり、賞金が2倍・3倍・5倍。はずれで終わる ----
const FEV = [{n: 5, m: 2, name: 'FEVER'}, {n: 10, m: 3, name: 'SUPER FEVER'}, {n: 20, m: 5, name: 'ULTRA FEVER'}];
const fevLv = (s = S.streak) => FEV.reduce((a, f, i) => s >= f.n ? i + 1 : a, 0);
const fevMul = () => { const l = fevLv(); return l ? FEV[l - 1].m : 1; };
let fevShown = 0;
function fevApply(quiet) {
  const l = fevLv(); document.body.dataset.fev = l || '';
  const c = $('fevChip'); c.hidden = !l; if (l) c.textContent = `${FEV[l - 1].name} ×${FEV[l - 1].m}`;
  if (l > fevShown && !quiet) { banner(FEV[l - 1].name + '!!', 'fev f' + l); setTimeout(() => sfx('fever'), 120); buzz('fever'); shake(0.04 + l * 0.03, 0.15); dly('fever'); }
  fevShown = l;
}
// ---- チャンス：次に当てるとフィーバーや10連勝になる回。ときどき「激アツ」（当たりやすく、大当たりも出やすい） ----
function chanceRoll() {
  if (!S.pick || S.rounds < 10 || winT > 0 || jp) return null;
  const n = S.streak + 1; if (FEV.some(f => f.n === n) || (n >= 10 && n % 10 === 0)) return 'chance';
  return Math.random() < 0.04 ? 'geki' : null;
}
function chanceFx(kind) {
  document.body.classList.add('chance'); document.body.classList.toggle('geki', kind === 'geki');
  banner(kind === 'geki' ? '激アツ！' : 'チャンス！', 'ch ' + kind); sfx(kind === 'geki' ? 'geki' : 'heart'); buzz(kind === 'geki' ? 'geki' : 'heart');
  if (kind === 'geki') shake(0.03, 0.3);
}
function chanceOff() { document.body.classList.remove('chance', 'geki'); }
// ---- ランク：じゃんけんのたびに経験値。上がると宝箱 ----
const xpNeed = r => Math.floor(10 + r * 6 + 1.12 ** r);
function addXp(n) {
  S.xp += n; let up = 0; while (S.xp >= xpNeed(S.rank)) { S.xp -= xpNeed(S.rank); S.rank++; up++; }
  rankUi(up);
  if (up) { banner('RANK UP!', 'rk'); setTimeout(() => sfx('rank'), 200); for (let r = Math.max(S.rank - up + 1, S.rank - 2); r <= S.rank; r++) if (r % 5 === 0) chestAdd(r % 50 === 0 ? 3 : r % 25 === 0 ? 2 : r % 10 === 0 ? 1 : 0); }
}
function rankUi(up) {
  const p = S.xp / xpNeed(S.rank), r = $('rank'); $('rankLv').textContent = S.rank; $('xpBar').style.width = Math.min(100, p * 100) + '%'; r.classList.toggle('near', p > 0.8);
  if (up) { r.classList.remove('up'); void r.offsetWidth; r.classList.add('up'); }
}
// ---- 宝箱：3回タップ。タップのたびに色が上がることがある（銅→銀→金→虹） ----
const RAR = [{name: '銅の宝箱', m: 10}, {name: '銀の宝箱', m: 30}, {name: '金の宝箱', m: 100}, {name: '虹の宝箱', m: 400}];
function chestAdd(r) { S.chests.push(Math.max(0, Math.min(3, r))); save(); }
function freeDz() {
  if (!S.dz.open) return null; const all = [];
  for (const t of ['stage', 'char', 'coin', 'orn', 'glove', 'cos', 'font']) for (const it of DZ[t]) if (it.p > 0 && !S.dz.own[it.k]) all.push(it);
  all.sort((a, b) => a.p - b.p); return all.length ? all[Math.random() * Math.min(3, all.length) | 0] : null;
}
function chestReward(r) {
  const give = {j: Math.floor(perRound() * RAR[r].m * tkE('chiz')), tix: 0, dz: null, hs: null};
  if (r >= 2 && uraOpen()) give.tix = r === 3 ? 2 : 1;
  if (r === 3) { const d = freeDz(); if (d) give.dz = d; else { const h = uraOpen() && HSTY.find(it => it.p > 0 && !it.sec && !S.hs.own[it.k]); if (h) give.hs = h; else give.j *= 3; } }
  const lines = ['+' + fmt(give.j) + 'J'];
  if (give.tix) lines.push(`10秒勝ちっぱなし ×${give.tix}`);
  if (give.dz) lines.push('デザイン：' + give.dz.name);
  if (give.hs) lines.push('出す手：' + give.hs.name);
  return {give, lines};
}
// ---- 宝箱：空から3Dで落ちてくる。タップするとふたが開いてお金が飛び出す（銅→銀→金→虹。たたいた瞬間に色が上がることがある） ----
const CHM = [[0xc47a3c, 0x2a1000, 0xf0b878], [0xe8eef6, 0x262a32, 0xffffff], [0xffd23f, 0x5a3a00, 0xfff3a0], [0xff7ad0, 0x3a0a40, 0xffffff]];
const BEAM = [0xffb070, 0xe0f0ff, 0xffe27a, 0xffffff];
const drops3 = [], DROP_MAX = 3, DROP_X = [-0.28, 0.34, -0.86, 0.9];
const CG = {};
const cg = (k, f) => CG[k] || (CG[k] = f());
function chestMesh(r) {
  const g = new THREE.Group(), [c, e, t] = CHM[r], body = lam(c, e), trim = lam(t, e), inner = new THREE.MeshBasicMaterial({color: 0xfff2b0});
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };
  const box = new THREE.Group(); g.add(box);
  box.add(add(cg('b', () => new THREE.BoxGeometry(0.42, 0.22, 0.28)), body, 0, 0.11, 0));
  for (const x of [-0.14, 0.14]) box.add(add(cg('bs', () => new THREE.BoxGeometry(0.045, 0.226, 0.286)), trim, x, 0.11, 0));
  box.add(add(cg('br', () => new THREE.BoxGeometry(0.43, 0.03, 0.29)), trim, 0, 0.212, 0));
  box.add(add(cg('in', () => new THREE.BoxGeometry(0.38, 0.01, 0.24)), inner, 0, 0.215, 0));
  const lock = add(cg('lk', () => new THREE.BoxGeometry(0.07, 0.08, 0.03)), trim, 0, 0.19, 0.15); box.add(lock);
  const lid = new THREE.Group(); lid.position.set(0, 0.227, -0.14); g.add(lid);
  const dome = add(cg('d', () => new THREE.CylinderGeometry(0.14, 0.14, 0.42, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), body, 0, 0, 0.14); lid.add(dome);
  for (const x of [-0.14, 0.14]) lid.add(add(cg('ds', () => new THREE.CylinderGeometry(0.146, 0.146, 0.045, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), trim, x, 0, 0.14));
  const beamM = new THREE.MeshBasicMaterial({color: BEAM[r], transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false});
  const beam = add(cg('bm', () => new THREE.CylinderGeometry(0.16, 0.24, 2.6, 16, 1, true)), beamM, 0, 1.3, 0); g.add(beam);
  const hit = add(cg('hit', () => new THREE.BoxGeometry(0.8, 0.7, 0.7)), new THREE.MeshBasicMaterial({visible: false}), 0, 0.25, 0); g.add(hit);
  g.userData = {box, lid, body, trim, beam, beamM, hit, lock};
  return g;
}
function chestColor(d, r) { const [c, e, t] = CHM[r], u = d.o.userData; u.body.color.setHex(c); u.body.emissive.setHex(e); u.trim.color.setHex(t); u.trim.emissive.setHex(e); u.beamM.color.setHex(BEAM[r]); d.r = r; }
function chestSync() {
  if (drops3.filter(d => d.st !== 'gone').length >= DROP_MAX) return;
  const shown = drops3.filter(d => d.st !== 'gone').length; if (S.chests.length <= shown) return;
  const used = new Set(drops3.filter(d => d.st !== 'gone').map(d => d.slot)), slot = [0, 1, 2, 3].find(i => !used.has(i));
  const r0 = S.chests[shown], o = chestMesh(r0), x = DROP_X[slot] * Math.min(1, PILE_R / 2.62 + 0.2), z = 0.95 + (slot % 2) * 0.12;
  const d = {o, r0, r: r0, slot, x, z, st: 'fall', t: 0, y: 3.4 + Math.random() * 0.6, v: 0, bounce: 0, yaw: (Math.random() - 0.5) * 0.8};
  o.position.set(x, d.y, z); o.rotation.y = d.yaw; o.scale.setScalar(1.35); scene.add(o); drops3.push(d); sfx('whoosh');
}
function chestTap3(obj) {
  const d = drops3.find(q => q.o.userData.hit === obj); if (!d || d.st !== 'idle') return false;
  d.st = 'shake'; d.t = 0; d.up = d.r < 3 && Math.random() < [0.3, 0.2, 0.12][d.r]; sfx('tick1'); buzz('tick'); unlockAudio(); return true;
}
function chestFountain(d, amount) {
  const t = fxTier(amount), n = t >= 7 ? 6 : t >= 4 ? 12 : 22, y = d.o.position.y + 0.3;
  for (let i = 0; i < n; i++) { const tier = t > 0 && i % 3 === 2 ? t - 1 : t, paper = tier === 2 || tier === 3, a = Math.random() * Math.PI * 2, sp = 0.4 + Math.random() * 0.6;
    fxAdd(tier, new THREE.Vector3(d.x + (Math.random() - .5) * .15, y, d.z), new THREE.Vector3(Math.cos(a) * sp, 2.6 + Math.random() * 1.6, Math.sin(a) * sp * 0.6 + 0.2), paper ? 2.4 : 1.5); }
}
function chestOpen3(d) {
  d.st = 'open'; d.t = 0; stc('chest'); const rw = chestReward(d.r).give, i = S.chests.indexOf(d.r0); if (i >= 0) S.chests.splice(i, 1); else S.chests.shift();
  if (rw.tix) S.tix.win = (S.tix.win || 0) + rw.tix;
  if (rw.dz) S.dz.own[rw.dz.k] = 1;
  if (rw.hs) S.hs.own[rw.hs.k] = 1;
  const from = d.x / 0.45; S.money += rw.j; spill(rw.j, from, S.pick); gainPop(rw.j, true); hud(true); save();
  chestFountain(d, rw.j); sfx('open'); buzz('chest', Math.min(1, 0.6 + d.r * 0.15)); setTimeout(() => sfx('coin'), 200); if (d.r >= 2) { shake(0.05, 0.12); rainFx(rw.j); }
  const extra = [rw.tix && `10秒勝ちっぱなし ×${rw.tix}`, rw.dz && 'デザイン：' + rw.dz.name, rw.hs && '出す手：' + rw.hs.name].filter(Boolean);
  if (d.r === 3) banner('虹の宝箱！', 'ms'); if (extra.length) setTimeout(() => toast(extra.join('　')), 500);
  for (const k in chars) face(chars[k], 'happy');
}
function stepChests(dt) {
  const tm = clock.elapsedTime;
  for (const d of drops3) {
    d.t += dt; const u = d.o.userData, base = surf(d.x, d.z, 0.25);
    if (d.r === 3 && d.st !== 'gone') { u.body.color.setHSL((tm * 0.4) % 1, 0.8, 0.62); u.beamM.color.setHSL((tm * 0.4 + 0.3) % 1, 0.7, 0.7); }
    if (d.st === 'fall') { d.v -= 9.8 * dt; d.y += d.v * dt; d.o.rotation.y = d.yaw + d.t * 2;
      if (d.y <= base) { d.y = base; if (d.bounce < 2 && d.v < -1.2) { d.v = -d.v * 0.32; d.bounce++; sfx(d.bounce === 1 ? 'thud' : 'tick1'); if (d.bounce === 1) shake(0.03); } else { d.st = 'idle'; d.t = 0; d.v = 0; } }
      d.o.position.set(d.x, d.y, d.z); }
    else if (d.st === 'idle') { d.y += (base - d.y) * Math.min(1, dt * 8); const w = (d.t % 2.4) < 0.4 ? Math.sin(d.t * 40) * 0.06 * (1 - (d.t % 2.4) / 0.4) : 0;
      d.o.position.set(d.x, d.y + Math.abs(Math.sin(d.t * 2)) * 0.03, d.z); d.o.rotation.set(0, d.yaw + Math.sin(d.t * 0.8) * 0.15, w); u.lid.rotation.x = w ? -0.15 : 0;
      u.beamM.opacity = 0.16 + 0.1 * Math.sin(d.t * 3); u.beam.rotation.y += dt; }
    else if (d.st === 'shake') { const k = Math.min(1, d.t / 0.45); d.o.rotation.z = Math.sin(d.t * 55) * 0.12 * (1 - k * 0.5); d.o.position.y = d.y + Math.sin(k * Math.PI) * 0.12; d.o.scale.setScalar(1.35 * (1 + Math.sin(k * Math.PI) * 0.12));
      if (d.up && d.t > 0.26) { d.up = false; chestColor(d, d.r + 1); sfx('rup'); buzz('rup'); u.beamM.opacity = 0.6; }
      if (d.t >= 0.45) { d.o.rotation.z = 0; d.o.position.y = d.y; chestOpen3(d); } }
    else if (d.st === 'open') { const k = Math.min(1, d.t / 0.3); u.lid.rotation.x = -1.95 * (1 - (1 - k) ** 3); u.beamM.opacity = 0.5 * (1 - Math.min(1, d.t / 1.4)); u.lock.visible = false;
      d.o.scale.setScalar(1.35 * (1 + Math.max(0, 0.15 - d.t) )); if (d.t > 1.3) { d.st = 'gone'; d.t = 0; } }
    else if (d.st === 'gone') { const k = Math.min(1, d.t / 0.4); d.o.scale.setScalar(1.35 * (1 - k) + 0.001); d.o.position.y = d.y + k * 0.3; if (k >= 1) d.dead = true; }
  }
  for (let i = drops3.length - 1; i >= 0; i--) if (drops3[i].dead) { scene.remove(drops3[i].o); drops3.splice(i, 1); }
}
function chestsClear() { for (const d of drops3) scene.remove(d.o); drops3.length = 0; }
// ---- 今日のミッション（毎日3つ。ぜんぶ達成でもう1箱） ----
const MS = [
  {k: 'round', t: n => `じゃんけんを${n}回`, g: [30, 60, 120]},
  {k: 'win', t: n => `${n}回当てる`, g: [15, 30, 60]},
  {k: 'streak', t: n => `${n}連勝する`, g: [5, 8, 12], top: true},
  {k: 'aiko', t: n => `あいこを${n}回`, g: [5, 10, 20]},
  {k: 'crit', t: n => `大当たりを${n}回`, g: [1, 3, 6], need: () => lv('crit') > 0},
  {k: 'buy', t: n => `強化を${n}回買う`, g: [5, 10, 20]},
  {k: 'ev', t: n => `出来事を${n}回見る`, g: [1, 2, 3], need: () => S.rounds >= 8},
  {k: 'fever', t: n => `フィーバーに${n}回入る`, g: [1, 2, 4]},
  {k: 'chance', t: n => `チャンスで${n}回当てる`, g: [1, 3, 5], need: () => S.rounds >= 10},
];
const msOpen = () => devOn || S.rounds >= 5;
function dlyRoll() {
  if (S.dly && S.dly.d === DAY()) return;
  const di = S.rank < 10 ? 0 : S.rank < 30 ? 1 : 2, pool = MS.filter(m => !m.need || m.need()), out = [];
  while (out.length < 3 && pool.length) { const m = pool.splice(Math.random() * pool.length | 0, 1)[0]; out.push({k: m.k, g: m.g[di], n: 0, got: false}); }
  S.dly = {d: DAY(), list: out, all: false}; msBadge();
}
function dly(k, v = 1) {
  if (k !== 'streak' && k !== 'round') stc(k, v);
  if (!S.dly || !msOpen()) return; let done = false;
  for (const m of S.dly.list) { if (m.k !== k || m.got || m.n >= m.g) continue; const d = MS.find(x => x.k === k); m.n = d.top ? Math.max(m.n, v) : m.n + v; if (m.n >= m.g) done = true; }
  if (done) { banner('ミッション達成！', 'mi'); setTimeout(() => sfx('mi'), 300); }
  msBadge(); if (openSheet === 'missions' && msView === 'day') renderMs();
}
function msBadge() {
  const L = S.dly ? S.dly.list : [], n = L.filter(m => !m.got && m.n >= m.g).length + (L.length && L.every(m => m.got) && !S.dly.all ? 1 : 0);
  const a = achOn ? achReady() : 0, b = $('msBadge'); b.textContent = n + a; b.classList.toggle('on', n + a > 0 && msOpen());
  const t = document.querySelector('#msTabs [data-mt="ach"]'); if (t) t.classList.toggle('new', a > 0 && msView !== 'ach');
}
const ci = r => `<i class="ci r${r}"></i>`;
function renderMs() {
  dlyRoll(); const L = S.dly.list, gotN = L.filter(m => m.got).length;
  let h = L.map((m, i) => {
    const d = MS.find(x => x.k === m.k), ok = m.n >= m.g, p = Math.min(1, m.n / m.g);
    return `<div class="row ms${m.got ? ' got' : ok ? ' ok' : ''}"><div><h3>${ci(1)}${d.t(m.g)}</h3><p>${fmt(Math.min(m.n, m.g))} / ${fmt(m.g)}</p><div class="pg"><u style="width:${p * 100}%"></u></div></div>` +
      (m.got ? '<button class="buy max" disabled>済み</button>' : `<button class="buy claim" data-mi="${i}" ${ok ? '' : 'disabled'}>受け取る</button>`) + '</div>';
  }).join('');
  const all = L.every(m => m.got);
  h += `<div class="row ms all${S.dly.all ? ' got' : all ? ' ok' : ''}"><div><h3>${ci(2)}ぜんぶ達成</h3><p>${gotN} / ${L.length}</p><div class="pg"><u style="width:${gotN / L.length * 100}%"></u></div></div>` +
    (S.dly.all ? '<button class="buy max" disabled>済み</button>' : `<button class="buy claim" data-mi="all" ${all ? '' : 'disabled'}>受け取る</button>`) + '</div>';
  $('msList').innerHTML = h;
}
$('msList').addEventListener('click', e => {
  const b = e.target.closest('button[data-mi]'); if (!b || b.disabled) return; const i = b.dataset.mi;
  if (i === 'all') { if (S.dly.all || !S.dly.list.every(m => m.got)) return; S.dly.all = true; chestAdd(2); }
  else { const m = S.dly.list[+i]; if (!m || m.got || m.n < m.g) return; m.got = true; chestAdd(1); stc('ms'); }
  sfx('buy'); buzz('ok'); save(); msBadge(); sheet(null); pumpT = -0.35;
});
function msTab() { const b = $('missionBtn'), o = msOpen(); b.classList.toggle('lock', !o); b.setAttribute('aria-label', o ? 'ミッション' : 'ミッション（まだ開いていません）'); msBadge(); }
$('missionBtn').addEventListener('click', () => { sfx('tap'); if (!msOpen()) { toast('ミッションはまだ開いていません'); return; } msRender(); sheet('missions'); });
// ================= 実績と図鑑（ミッションの画面にタブで並べる） =================
// 生涯の数：S.st。実績は1つ4段。段に届いたら受け取り、宝箱がもらえる（4段目ほど良い箱）。まだ縁のないものは「？？？」
function stc(k, v = 1) { S.st[k] = (S.st[k] || 0) + v; if (achOn && ACH_K.has(k) && openSheet === 'missions' && msView === 'ach') renderAch(); }
const dzAllN = () => DZ_TABS.filter(t => DZ[t[0]] && t[0] !== 'pose' && t[0] !== 'size' && t[0] !== 'ui').reduce((n, t) => n + DZ[t[0]].length, 0);
const ACH = [
  {k: 'round', name: 'じゃんけん', u: '回', g: [100, 1000, 1e4, 1e5], v: () => S.rounds},
  {k: 'win', name: '当てた数', u: '回', g: [50, 500, 5000, 5e4], v: () => S.st.win || 0},
  {k: 'best', name: '最高の連勝', u: '連勝', g: [10, 25, 50, 100], v: () => S.best || 0},
  {k: 'aiko', name: 'あいこ', u: '回', g: [20, 200, 2000, 2e4], v: () => S.st.aiko || 0},
  {k: 'kiai', name: '気合', u: '回', g: [30, 300, 3000, 3e4], v: () => S.st.kiai || 0, need: () => (S.st.kiai || 0) > 0},
  {k: 'eq', name: '装備を集める', u: 'こ', g: [1, 4, 8, 12], v: () => EQ.filter(e => chDone() >= e.ch).length, need: () => eqOpen()},
  {k: 'buy', name: '強化を買う', u: '回', g: [20, 200, 1000, 3000], v: () => S.st.buy || 0},
  {k: 'peak', name: 'いちばん持っていた額', u: 'J', g: [1e8, 1e12, 1e16, 1e20], v: () => S.st.peak || 0},
  {k: 'zukan', name: '図鑑', u: '%', g: [25, 50, 75, 100], v: () => Math.floor(zkCount().p * 100)},
  {k: 'crit', name: '大当たり', u: '回', g: [5, 50, 500, 5000], v: () => S.st.crit || 0, need: () => lv('crit') > 0 || S.st.crit},
  {k: 'fever', name: 'フィーバー', u: '回', g: [3, 30, 300, 3000], v: () => S.st.fever || 0, need: () => S.st.fever},
  {k: 'ev', name: '出来事に出会う', u: '回', g: [5, 50, 500, 5000], v: () => S.st.ev || 0, need: () => S.st.ev},
  {k: 'ms', name: 'ミッション達成', u: '回', g: [10, 50, 200, 1000], v: () => S.st.ms || 0, need: () => S.st.ms},
  {k: 'chest', name: '宝箱を開ける', u: '個', g: [10, 100, 500, 2000], v: () => S.st.chest || 0, need: () => S.st.chest},
  {k: 'dz', name: 'デザインを集める', u: '個', g: [10, 25, 40, dzAllN()], v: () => dzOwnN(), need: () => S.dz.open},
  {k: 'quest', name: 'クエストを進める', u: '面', g: [10, 40, 80, 120], v: () => S.q.clear || 0, need: () => questOpen()},
  {k: 'hero', name: '勇者のレベル', u: '', g: [10, 50, 100, 200], v: () => Q ? Q.total() : 0, need: () => questOpen(), pre: 'Lv'},
  {k: 'ura', name: '裏ショップを集める', u: '個', g: [30, 100, 200, 300], v: () => uraCount(), need: () => uraOpen()},
  {k: 'ufo', name: 'UFOキャッチャーで取る', u: '個', g: [5, 30, 100, 500], v: () => S.st.ufo || 0, need: () => ul('ufo')},
  {k: 'tw', name: '札束タワーを積む', u: 'だん', g: [5, 10, 15, 20], v: () => S.st.tw || 0, need: () => ul('tower')},
  {k: 'solo', name: '3人でひとり勝ち', u: '回', g: [10, 100, 1000, 1e4], v: () => S.st.solo || 0, need: () => S.trio},
  {k: 'star', name: '転生の★', u: '', g: [1, 10, 30, 100], v: () => S.star || 0, need: () => S.rebirths || allClear(), pre: '★'},
];
const ACH_K = new Set(ACH.map(a => a.k)); achOn = true;
// 称号：集めた★の数で変わる（全部で80）
const TITLES = [[0, 'じゃんけん見習い'], [5, 'ふつうのじゃんけん好き'], [12, 'じゃんけん名人'], [22, 'じゃんけん屋'], [34, 'じゃんけん社長'], [46, 'じゃんけん大富豪'], [58, 'じゃんけん仙人'], [70, 'じゃんけんの王'], [80, 'じゃんけんの神']];
const achLv = a => { const v = a.v(); let n = 0; while (n < 4 && v >= a.g[n]) n++; return n; };
const achGot = a => S.ach[a.k] || 0;
const achShow = a => devOn || !a.need || !!a.need() || achGot(a) > 0;
const achReady = () => { if (!msOpen()) return 0; let n = 0; for (const a of ACH) if (achShow(a) && achLv(a) > achGot(a)) n++; return n; };
const achStars = () => ACH.reduce((s, a) => s + achGot(a), 0);
const achFmt = (a, v) => (a.pre || '') + (a.u === 'J' ? fmt(v) + 'J' : fmt(v) + a.u);
function renderAch() {
  const st = achStars(), ti = TITLES.filter(t => st >= t[0]).pop(), nx = TITLES.find(t => t[0] > st);
  let h = `<div class="achtop"><span>称号</span><b>${ti[1]}</b><span>★${st}/${ACH.length * 4}</span></div>`;
  if (S.rounds >= 10) h += `<div class="achrate"><span>勝率 <b>${Math.round((S.st.win || 0) / Math.max(1, S.st.round || S.rounds) * 1000) / 10}%</b></span><span>最高 <b>${S.best || 0}</b>連勝</span><span>あいこ <b>${fmt(S.st.aiko || 0)}</b>回</span></div>`;
  if (nx) h += `<div class="zkpct"><u style="width:${(st - ti[0]) / (nx[0] - ti[0]) * 100}%"></u></div>`;
  h += ACH.map((a, i) => {
    if (!achShow(a)) return `<div class="row ms hid"><div><h3>${ci(0)}？？？</h3><p>？？？</p></div><button class="buy max" disabled>？</button></div>`;
    const got = achGot(a), lvN = achLv(a), v = a.v(), ok = lvN > got, nxt = Math.min(3, got), goal = a.g[nxt], p = got >= 4 ? 1 : Math.min(1, v / goal);
    const stars = `<span class="stars">${'★'.repeat(got)}<i>${'★'.repeat(4 - got)}</i></span>`;
    return `<div class="row ms${got >= 4 ? ' got' : ok ? ' ok' : ''}"><div><h3>${ci(Math.min(3, got))}${a.name}${stars}</h3><p>${got >= 4 ? achFmt(a, v) : `${achFmt(a, Math.min(v, goal))} / ${achFmt(a, goal)}`}</p><div class="pg"><u style="width:${p * 100}%"></u></div></div>` +
      (got >= 4 ? '<button class="buy max" disabled>済み</button>' : `<button class="buy claim" data-ach="${i}" ${ok ? '' : 'disabled'}>受け取る</button>`) + '</div>';
  }).join('');
  $('msList').innerHTML = h;
}
function achCheck() { msBadge(); }
function achClaim(i) {
  const a = ACH[i]; if (!a || !achShow(a)) return; const got = achGot(a); if (achLv(a) <= got) return;
  S.ach[a.k] = got + 1; chestAdd([1, 1, 2, 3][got]); sfx('buy'); buzz('fanfare');
  const st = achStars(), t = TITLES.find(t => t[0] === st); if (t) { banner('称号「' + t[1] + '」', 'mi'); setTimeout(() => sfx('jp'), 200); talk(S.pick || 'jan', 'big', 2); }
  save(); msBadge(); renderAch();
}
// ---- 図鑑：倒した相手・見たお金の姿・持っているキャラと手とデザイン ----
const dzOwnN = () => DZ_TABS.filter(t => DZ[t[0]] && t[0] !== 'pose' && t[0] !== 'size' && t[0] !== 'ui').reduce((n, t) => n + DZ[t[0]].filter(it => S.dz.own[it.k]).length, 0);
const ZK_MONEY = () => [...TIERS.map((t, i) => ({name: t.name, at: i ? t.v * 3 : 0, k: 't' + i})), ...BIG.map((b, i) => ({name: b.name, at: b.v, k: 'b' + i, big: 1}))];
const ZK_DZ = [['char', 'キャラ'], ['stage', '場所'], ['coin', 'コイン'], ['orn', '置物'], ['glove', '手袋'], ['cos', '衣装']];
function zkCount() {
  let n = 0, all = 0;
  if (Q) { const cl = Q.cleared(); for (const c of Q.foes()) for (const f of c.list) { all++; if (f.n < cl) n++; } }
  for (const m of ZK_MONEY()) { all++; if ((S.st.peak || 0) >= m.at) n++; }
  for (const [k] of ZK_DZ) for (const it of DZ[k] || []) { all++; if (S.dz.own[it.k]) n++; }
  for (const it of HSTY) { all++; if (it.k === 'base' || S.hs.own[it.k]) n++; }
  for (const e of EQ) { all++; if (chDone() >= e.ch) n++; }
  return {n, all, p: all ? n / all : 0};
}
const zkTile = (on, img, name, cls = '') => `<div class="zk${on ? '' : ' no'}${cls}">${on ? img : '<i>？</i>'}<span>${on ? name : '？？？'}</span></div>`;
const zkSw = sw => `<i style="background:${sw}"></i>`;
const hexC = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
function zkSec(title, tiles, n, all) { return `<div class="zksec">${title}<span>${n}/${all}</span></div><div class="zkgrid">${tiles}</div>`; }
function renderZk() {
  const c = zkCount(); let h = `<div class="achtop"><span>図鑑</span><b>${Math.floor(c.p * 100)}%</b><span>${c.n}/${c.all}</span></div><div class="zkpct"><u style="width:${c.p * 100}%"></u></div>`;
  if (Q && questOpen()) { const cl = Q.cleared(), F = Q.foes(); let t = '', n = 0, all = 0;
    F.forEach((ch, i) => { const reach = devOn || i * 10 <= cl; all += ch.list.length; if (!reach) return;
      t += `</div><div class="zkch">${i + 1}章 ${ch.name}</div><div class="zkgrid">` + ch.list.map(f => { const on = f.n < cl; if (on) n++; return zkTile(on, on ? `<img alt="" src="${Q.foeImg(f.foe)}">` : '', f.name, f.boss ? ' boss' : ''); }).join(''); });
    h += `<div class="zksec">クエストの相手<span>${n}/${all}</span></div><div class="zkgrid">${t}</div>`;
  } else h += `<div class="zksec">？？？<span></span></div>`;
  { const L = ZK_MONEY(), pk = S.st.peak || 0; let n = 0; h += zkSec('お金のすがた', L.map(m => { const on = pk >= m.at; if (on) n++; return zkTile(on, `<i style="background:${m.big ? 'radial-gradient(#fff6c8,#ffc83a 60%,#8a5a00)' : 'linear-gradient(#ffe27a,#c8901a)'};color:#5a3a00">${m.big ? '金' : '¥'}</i>`, m.name); }).join(''), n, L.length); }
  if (S.dz.open || devOn) for (const [k, ttl] of ZK_DZ) { const L = DZ[k] || []; let n = 0; h += zkSec(ttl, L.map(it => { const on = !!S.dz.own[it.k]; if (on) n++; return zkTile(on, zkSw(it.sw || hexC(it.c ?? it.t ?? 0xffffff)), it.name); }).join(''), n, L.length); }
  else h += `<div class="zksec">？？？<span></span></div>`;
  if (uraOpen()) { let n = 0; h += zkSec('手', HSTY.map(it => { const on = it.k === 'base' || !!S.hs.own[it.k]; if (on) n++; return zkTile(on, zkSw(it.sw), it.name); }).join(''), n, HSTY.length); }
  else h += `<div class="zksec">？？？<span></span></div>`;
  if (eqOpen()) { let n = 0; h += zkSec('装備', EQ.map(e => { const on = chDone() >= e.ch || devOn; if (on) n++; return zkTile(on, `<i class="eqi">${e.ic}</i>`, e.name); }).join(''), n, EQ.length); }
  else h += `<div class="zksec">？？？<span></span></div>`;
  $('msList').innerHTML = h;
}
function msRender() {
  document.querySelectorAll('#msTabs button').forEach(b => { const on = b.dataset.mt === msView; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  if (msView === 'ach') renderAch(); else if (msView === 'zk') renderZk(); else renderMs(); msBadge();
}
$('msTabs').addEventListener('click', e => { const b = e.target.closest('button[data-mt]'); if (!b || b.dataset.mt === msView) return; msView = b.dataset.mt; sfx('tap'); msRender(); $('msList').scrollTop = 0; });
$('msList').addEventListener('click', e => { const b = e.target.closest('button[data-ach]'); if (!b || b.disabled) return; achClaim(+b.dataset.ach); });

// ---- はじめての大台 ----
const MSL = [[1e4, '1万'], [1e8, '1億'], [1e12, '1兆'], [1e16, '1京'], [1e20, '1垓']];
function msCheck() {
  if (S.ms == null) return; let hit = null;
  while (S.ms < MSL.length && S.money >= MSL[S.ms][0]) hit = MSL[S.ms++];
  if (hit) { banner(`はじめての${hit[1]}！`, 'ms'); talk(S.pick || 'jan', 'big', 2); rainFx(hit[0] / 10); setTimeout(() => sfx('jp'), 150); buzz('fanfare'); chestAdd(S.ms <= 1 ? 0 : S.ms <= 3 ? 1 : 2); save(); }
}
// ---- 出す順番：おかえり→宝箱。シートや別の画面が開いている間は待つ ----
let pumpT = 0, msWas = false;
const busyUi = () => !started || $('modal').classList.contains('on') || openSheet || (Q && Q.isOpen()) || $('coach').classList.contains('on');
function stepDopa(dt) {
  pumpT += dt; if (pumpT < 0.5) return; pumpT = 0;
  if (!S.dly || S.dly.d !== DAY()) { if (msOpen()) dlyRoll(); }
  const mo = msOpen(); if (mo !== msWas) { if (mo && msWas !== null && started && S.rounds >= 5 && !devOn) { ann('jan', 'ミッションが開いたぞ！'); sfx('win'); } msWas = mo; msTab(); if (mo) dlyRoll(); }
  if (busyUi()) return;
  chestSync();
}
function dopaInit() {
  S.xp = S.xp || 0; S.rank = S.rank || 1; S.chests = [...(S.chests || [])]; delete S.lb;
  if (S.ms == null) S.ms = MSL.filter(m => S.money >= m[0]).length;
  msWas = msOpen(); fevShown = fevLv(); fevApply(true); rankUi(); msTab(); if (msOpen()) dlyRoll();
}
function dopaReset() { S.xp = 0; S.rank = 1; S.chests = []; chestsClear(); S.dly = null; S.ms = 0; chanceOff(); fevShown = 0; fevApply(true); rankUi(); msWas = false; msTab(); }

// ================= ループ =================
const clock = new THREE.Clock();
let started = false, pulse = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  { const now = Date.now(); if (started && now - wallT > 5000) welcomeBack(); wallT = now; }
  if (started) { roundT += dt; while (steps.length && steps[0].s <= roundT) steps.shift().fn(); }
  for (const k in chars) chars[k].mixer.update(dt);
  stepPose(dt);
  stepCoins(dt); stepPile(dt); stepBigs(dt); stepDesign(dt); stepHands(); stepAuto(dt); stepRoomba(dt); stepMoney(dt); stepExtra(dt); stepDopa(dt); stepChests(dt); stepBub(dt);
  if (winT > 0) { winT = Math.max(0, winT - dt); const c = $('winChip'), sec = Math.ceil(winT); c.hidden = !winT; if (c.dataset.s != sec) { c.dataset.s = sec; c.textContent = '勝ちっぱなし ' + sec; if (!winT && openSheet === 'shop') renderShop(); } }
  if (started && questOpen() && chDone() > (S.uraCh || 0)) { // 章をクリアしたら、裏ショップに新しい品が並んだことを知らせる
    const was = S.uraCh || 0; S.uraCh = chDone();
    if (!S.uraOn) { S.uraOn = true; S.uraNew = true; ann('mane', 'あやしいお店が開いたみたい…'); ann('jan', 'のぞいてみようぜ'); sfx('win'); buzz('unlock'); shopBadge(); if ($('shop').classList.contains('on')) renderShop(); }
    else if ([...URA, ...TIX, ...HSTY, ...TAKA_ALL].some(x => x.ch > was && x.ch <= S.uraCh)) { S.uraNew = true; ann('jan', '裏ショップに新しい品だって！'); shopBadge(); if ($('shop').classList.contains('on')) renderShop(); }
    save(); }
  if (started && chDone() > (S.eqCh || 0)) { // 章をクリアすると装備が1つ手に入る。あきがあれば付ける
    const was = S.eqCh || 0, got = EQ.filter(e => e.ch > was && e.ch <= chDone()); S.eqCh = chDone();
    if (got.length) { for (const e of got) if (S.eq.on.length < EQ_SLOTS && !S.eq.on.includes(e.k)) S.eq.on.push(e.k); S.eqNew = true;
      ann('jan', got.length === 1 ? `装備『${got[0].name}』を手に入れた！` : `装備が${got.length}つも届いたぞ！`); if (was === 0) ann('mane', 'ショップの「装備」で付けかえられるよ'); sfx('win'); shopBadge(); if ($('shop').classList.contains('on')) renderShop(); }
    save(); }
  if (!S.allClr && chDone() >= 12) { S.allClr = 1; save(); ann('jan', 'もう一周、いけるぞ！'); ann('mane', '3人目も来たみたい'); shopBadge(); }
  if (started && questOpen()) { questT += dt; if (questT >= QUEST_SEC) { questT -= QUEST_SEC; questEarn(); } }
  pulse += dt; if (glow.visible) { beamMat.opacity = 0.42 + 0.18 * Math.sin(pulse * 5); halo.rotation.z += dt; }
  if ((boostT += dt) > 0.5) { boostT = 0; boostUi(); lanes(); }
  if (Q.isOpen()) { if (Q.pipOn()) { stepCine(dt); renderPip(); } }
  else { cc = cn = null; controls.update(); stepCam(dt); clampTarget(); shakeOn(); renderer.render(scene, camera); shakeOff(); }
  Q.frame(dt, cv);
});
Promise.all([load('jan'), load('mane')]).then(([j, m]) => {
  chars.jan = j; chars.mane = m; initFace(j); initFace(m); dopaInit(); ensurePon(); trioVis();
  $('poseDone').addEventListener('click', placeEnd);
  setHandsUI(); setTend(S.tend, true); questTab(); applyWide(); rebuild(); topTier(); $('money').textContent = fmt(S.money);
  { const p = S.pick; S.pick = null; choose(p); }
  hud(); intro($('load'));
  started = true; round(); startTutorial(); welcomeBack(); save();
}).catch(() => { $('load').innerHTML = '<div>読み込めませんでした。<br>もう一度開いてください。</div>'; });
