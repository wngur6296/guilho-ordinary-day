'use strict';
(() => {
const $ = id => document.getElementById(id);
const W = 320, H = 180, cv = $('cv'), g = cv.getContext('2d', { alpha: false });
const LS = 'gil1';

// ───────── 저장 ─────────
let SV = { ends: [], snd: true, mus: true, voice: true };
try { Object.assign(SV, JSON.parse(localStorage.getItem(LS)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(SV)); } catch (e) {} };

// ───────── 사운드 (WebAudio 합성, 파일 없음) ─────────
const AU = (() => {
  let c, m, mood = 'calm', n = 0;
  const SC = { calm: [0, 3, 5, 7, 10, 12], tense: [0, 1, 5, 6, 10, 11], silly: [0, 2, 4, 7, 9, 12] };
  function init() {
    if (c) { if (c.state === 'suspended') c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    c = new AC(); m = c.createGain(); m.gain.value = .55; m.connect(c.destination);
    if (c.state === 'suspended') c.resume();
    setInterval(tick, 650);
  }
  const on = () => c && SV.snd;
  function tone(f, d, type, v, sl, dl) {
    if (!on()) return; const t = c.currentTime + (dl || 0);
    const o = c.createOscillator(), a = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), t + d);
    a.gain.setValueAtTime(v || .05, t); a.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(a); a.connect(m); o.start(t); o.stop(t + d + .03);
  }
  function nz(d, v, fc, dl) {
    if (!on()) return; const t = c.currentTime + (dl || 0), len = Math.max(1, (c.sampleRate * d) | 0);
    const b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    f.type = 'lowpass'; f.frequency.value = fc || 800; a.gain.value = v || .1;
    s.buffer = b; s.connect(f); f.connect(a); a.connect(m); s.start(t);
  }
  const FX = {
    blip: () => tone(520 + Math.random() * 90, .035, 'square', .018),
    click: () => { tone(880, .05, 'square', .05); tone(1320, .06, 'square', .03, 0, .04); },
    door: () => { nz(.25, .12, 500); tone(110, .25, 'sawtooth', .05, -50); },
    step: () => { nz(.08, .1, 300); nz(.08, .1, 300, .22); },
    ding: () => { tone(1320, .5, 'sine', .06); tone(1760, .6, 'sine', .04, 0, .1); },
    buzz: () => tone(110, .35, 'sawtooth', .07),
    glitch: () => { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 1500, .05, 'square', .04, 0, i * .04); },
    pop: () => tone(300, .12, 'sine', .08, 500),
    end: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .55, 'triangle', .06, 0, i * .16)),
    sad: () => [392, 349, 294].forEach((f, i) => tone(f, .6, 'triangle', .06, 0, i * .28)),
    off: () => { tone(400, .8, 'sawtooth', .07, -350); nz(.6, .08, 200); }
  };
  function tick() {
    if (!on() || !SV.mus || document.hidden || mood === 'none') return;
    const sc = SC[mood] || SC.calm; n++;
    const note = sc[(Math.random() * sc.length) | 0];
    tone(110 * Math.pow(2, note / 12) * (Math.random() < .3 ? 2 : 1), 1.6, 'triangle', .028);
    if (n % 6 === 0) tone(55 * Math.pow(2, sc[0] / 12), 3, 'sine', .05);
  }
  return { init, fx: k => { if (FX[k]) FX[k](); }, mood: x => { mood = x || 'calm'; } };
})();

// ───────── 내레이터 음성 (기기 TTS, 무료) ─────────
const VO = {
  say(t) {
    if (!SV.voice || !SV.snd || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t.replace(/[…~*“”]/g, ''));
      u.lang = 'ko-KR'; u.rate = .98; u.pitch = .55; speechSynthesis.speak(u);
    } catch (e) {}
  },
  stop() { try { speechSynthesis.cancel(); } catch (e) {} }
};

// ───────── 그림 (코드로 그리는 픽셀 아트) ─────────
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const L = (x1, y1, x2, y2, c) => { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
function person(x, y, s, bob) {
  bob = bob || 0;
  R(x - 4 * s, y - 26 * s + bob, 8 * s, 12 * s, '#e8e8ee');
  R(x - 1 * s, y - 26 * s + bob, 2 * s, 9 * s, '#c33');
  R(x - 4 * s, y - 14 * s + bob, 3.5 * s, 14 * s - bob, '#2b3350');
  R(x + .5 * s, y - 14 * s + bob, 3.5 * s, 14 * s - bob, '#2b3350');
  R(x - 3 * s, y - 34 * s + bob, 6 * s, 8 * s, '#f2c9a0');
  R(x - 3.5 * s, y - 35 * s + bob, 7 * s, 3 * s, '#222');
}
function door(x, y, w, h, c) { R(x, y, w, h, c); R(x + 3, y + 3, w - 6, h - 3, 'rgba(0,0,0,.25)'); R(x + w - 9, y + h / 2, 3, 3, '#e8c85a'); }
function stars(t, x0, y0, w, h) { for (let i = 0; i < 22; i++) if (Math.sin(t * 2 + i * 3) > -.5) R(x0 + (i * 29) % w, y0 + (i * 41) % h, 1, 1, '#fff'); }
const floorBase = (wall, floor) => { R(0, 0, W, H, wall); R(0, 128, W, 52, floor); R(0, 126, W, 2, 'rgba(255,255,255,.08)'); };

const A = {};
A.desk = t => {
  floorBase('#1b2030', '#2a2f40');
  R(200, 22, 92, 58, '#101830'); R(244, 22, 2, 58, '#1b2030'); R(200, 50, 92, 2, '#1b2030');
  stars(t, 203, 25, 86, 52); R(262, 30, 9, 9, '#efe8b8');
  R(38, 22, 28, 28, '#cfd3dc'); R(41, 25, 22, 22, '#161a26'); L(52, 36, 52, 28, '#fff'); L(52, 36, 57, 38, '#ff8');
  R(70, 108, 150, 8, '#6b4a2f'); R(76, 116, 6, 30, '#4a321f'); R(208, 116, 6, 30, '#4a321f');
  R(122, 78, 50, 30, '#222'); R(125, 81, 44, 22, '#0e3a2c'); if (t % 1 < .5) R(128, 85, 4, 7, '#7cffb0'); R(142, 108, 10, 3, '#222');
  const p = (Math.sin(t * 6) > .8) ? 1 : 0;
  R(190, 102, 16, 6, '#2a7a3a'); R(192, 99 + p * 2, 12, 4 - p, '#4cd964');
  person(92, 144, 1.4, Math.sin(t * 2) * 1);
};
A.under = t => {
  R(0, 0, W, H, '#0a0c12'); R(0, 120, W, 60, '#1a1d28');
  R(130, 100, 60, 36, '#e8e8ee'); R(130, 100, 60, 8, '#2a7a3a'); R(138, 116, 14, 14, '#f2c9a0'); R(160, 118, 24, 3, '#999'); R(160, 124, 18, 3, '#999');
  for (let i = 0; i < 10; i++) R(40 + i * 25, 135 + (i % 3) * 8, 3, 2, '#7a6a52');
  R(0, 0, W, 20, '#2a1c10'); R(0, 0, 12, H, '#2a1c10'); R(W - 12, 0, 12, H, '#2a1c10');
  if (Math.sin(t * 3) > 0) R(158, 98, 4, 2, '#fff6');
};
A.hall = t => {
  R(0, 0, W, H, '#12151f'); R(0, 0, W, 46, '#1a1f2d'); R(0, 132, W, 48, '#222838');
  for (let i = 0; i < 6; i++) L(i * 64, 180, 160, 132, '#2e3548');
  door(24, 52, 44, 80, '#3b4663'); door(252, 52, 44, 80, '#3b4663');
  R(136, 62, 48, 70, '#7b8294'); R(158, 62, 4, 70, '#444b5c'); R(148, 50, 24, 8, '#111'); R(152, 52, 4, 4, t % 2 < 1 ? '#ff5050' : '#401010');
  R(216, 28, 30, 10, Math.sin(t * 3) > 0 ? '#1f9d55' : '#0e4b2a');
  const f = Math.sin(t * 17) * Math.sin(t * 5) > -.7;
  R(144, 14, 32, 4, f ? '#fff6c8' : '#5a5a50');
  if (f) { g.globalAlpha = .07; R(120, 18, 80, 114, '#fff6c8'); g.globalAlpha = 1; }
  person(160, 176, 1.5);
};
A.meeting = t => {
  floorBase('#1d2331', '#2c3345');
  R(100, 26, 120, 56, '#e8eaf0'); R(100, 26, 120, 3, '#999'); L(112, 60, 150, 44, '#c33'); L(160, 44, 200, 56, '#33c');
  R(60, 98, 200, 10, '#7a5636'); R(70, 108, 6, 24, '#4a321f'); R(244, 108, 6, 24, '#4a321f');
  for (let i = 0; i < 4; i++) { R(84 + i * 42, 110, 18, 8, '#3a4258'); R(86 + i * 42, 88, 14, 10, '#3a4258'); }
  R(150, 90, 20, 8, '#222'); g.globalAlpha = .12; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(160, 90); g.lineTo(104, 30); g.lineTo(216, 30); g.fill(); g.globalAlpha = 1;
  R(150, 94, 20, 2, Math.sin(t * 8) > 0 ? '#f55' : '#511');
};
A.board = t => {
  A.meeting(t); R(0, 0, W, H, 'rgba(0,0,0,.45)');
  R(60, 20, 200, 110, '#e8eaf0'); R(60, 20, 200, 4, '#999');
  R(125, 50, 70, 50, '#ffd9b0'); R(139, 66, 8, 8, '#222'); R(173, 66, 8, 8, '#222'); R(130, 85, 60, 3, '#222'); R(146, 80, 28, 4, '#3a2a1a');
  R(220, 112, 30, 6, '#c33');
};
A.break = t => {
  floorBase('#24202a', '#33303c');
  R(30, 70, 100, 8, '#8a8f9e'); R(30, 78, 100, 52, '#4a4f60');
  R(52, 40, 34, 30, '#2c2c34'); R(58, 46, 22, 12, '#60e0ff'); R(62, 58, 14, 8, '#111');
  R(66, 62, 6, 6, (Math.sin(t * 4) > 0) ? '#6b3f1f' : '#9a5a2c');
  R(160, 36, 56, 94, '#d9dde8'); R(160, 80, 56, 2, '#888'); R(206, 50, 3, 16, '#888'); R(206, 90, 3, 16, '#888');
  R(246, 44, 30, 26, '#ffe34d'); R(251, 50, 20, 2, '#222'); R(251, 56, 14, 2, '#222');
};
A.fridge = t => {
  R(0, 0, W, H, '#0d1018'); R(70, 10, 180, 160, '#d9dde8'); R(78, 18, 164, 144, '#eef7ff'); R(78, 90, 164, 3, '#bcc');
  g.globalAlpha = .12; R(78, 18, 164, 144, '#bde'); g.globalAlpha = 1;
  A._cake(160, 80, t, .8);
};
A.cake = t => {
  R(0, 0, W, H, '#241a2e'); R(0, 130, W, 50, '#33284a');
  for (let i = 0; i < 14; i++) { const x = (i * 47 + t * 10) % W; R(x, 20 + (i * 31) % 90, 4, 4, ['#ff6b8b', '#ffd86b', '#6bd6ff', '#9bff6b'][i % 4]); }
  A._cake(160, 120, t, 1.6);
};
A._cake = (x, y, t, s) => {
  R(x - 30 * s, y - 14 * s, 60 * s, 16 * s, '#c97b4a'); R(x - 30 * s, y - 22 * s, 60 * s, 9 * s, '#fff0f0');
  for (let i = -2; i <= 2; i++) { R(x + i * 10 * s, y - 32 * s, 3 * s, 10 * s, '#6bd6ff'); R(x + i * 10 * s + s, y - 38 * s + Math.sin(t * 9 + i) * s, 2 * s, 5 * s, '#ffb02e'); }
};
A.elev = t => {
  floorBase('#171b27', '#252b3b');
  R(100, 30, 120, 100, '#8a91a3'); const o = Math.max(0, 8 + Math.sin(t * 1.5) * 8);
  R(106, 36, 52 - o, 94, '#b9bfce'); R(162 + o, 36, 52 - o, 94, '#b9bfce'); R(154, 36, 12, 94, '#101318');
  R(130, 14, 60, 12, '#000'); const fl = ['9', '8', '7', '6', '9', 'B13'][Math.floor(t / 1.2) % 6];
  g.fillStyle = '#ff4d4d'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(fl, 160, 24);
  R(230, 70, 8, 16, '#444'); R(232, 73, 4, 4, '#fe5');
};
A.b13 = t => {
  R(0, 0, W, H, '#05060a'); R(0, 120, W, 60, '#10131c');
  for (let i = 0; i < 6; i++) L(i * 64, 180, 160, 100, '#1b2030');
  R(130, 40, 60, 80, '#1a1f2d'); R(140, 50, 40, 70, '#0a0c12'); R(142, 36, 36, 8, '#900');
  g.fillStyle = '#ff4d4d'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText('B13', 160, 43);
  if (Math.sin(t * 20) > .95) R(0, 0, W, H, '#fff1');
};
A.stairs = t => {
  R(0, 0, W, H, '#14171f');
  for (let i = 0; i < 9; i++) { R(40 + i * 20, 150 - i * 12, 120, 8, '#2d3447'); R(40 + i * 20, 158 - i * 12, 120, 4, '#1c2130'); }
  R(240, 14, 40, 14, Math.sin(t * 3) > 0 ? '#1f9d55' : '#0e4b2a');
  R(250, 18, 6, 6, '#fff'); R(262, 18, 10, 2, '#fff');
  person(70 + Math.sin(t) * 2, 150, 1.2);
};
A.servdoor = t => {
  R(0, 0, W, H, '#0e1018'); R(0, 130, W, 50, '#181b26');
  R(120, 30, 80, 100, '#4a5168'); R(124, 34, 72, 96, '#38405a'); R(176, 80, 12, 12, '#111'); R(180, 84, 4, 4, Math.sin(t * 5) > 0 ? '#f33' : '#600');
  R(140, 12, 40, 10, '#900'); R(70, 40, 26, 40, '#222');
};
A.roof = t => {
  R(0, 0, W, H, '#0a1030'); for (let i = 0; i < 90; i++) R(i * 3.6, 130 - 20 - (i * 37) % 30, 3, 40, i % 2 ? '#10163a' : '#0d1233');
  stars(t, 0, 0, W, 90); R(260, 20, 16, 16, '#efe8b8'); R(264, 24, 4, 4, '#d7cf9b');
  const sunr = Math.min(1, (t % 40) / 40); g.globalAlpha = .25 * sunr; R(0, 100, W, 30, '#ff9a5a'); g.globalAlpha = 1;
  R(0, 128, W, 52, '#252a3c'); for (let x = 0; x < W; x += 12) R(x, 128, 2, 22, '#6a728a'); R(0, 128, W, 2, '#6a728a');
  for (let i = 0; i < 24; i++) if (Math.sin(t + i * 2) > -.7) R(10 + i * 13, 108 + (i * 7) % 18, 2, 2, '#ffe9a8');
  person(90, 160, 1.5);
};
A.server = t => {
  R(0, 0, W, H, '#07090f'); R(0, 140, W, 40, '#10131c');
  for (let k = 0; k < 4; k++) { const x = 20 + k * 66; R(x, 16, 50, 124, '#1c2232'); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) R(x + 6 + j * 11, 22 + i * 10, 7, 4, Math.sin(t * (2 + j) + i * k) > .3 ? '#4cffa0' : (Math.sin(t * 3 + i) > .9 ? '#ff5050' : '#12301f')); }
  R(135, 110, 50, 30, '#444'); R(150, 100, 20, 14, '#e22'); R(153, 98, 14, 4, '#f66');
};
A.keypad = t => {
  R(0, 0, W, H, '#07090f'); R(100, 20, 120, 130, '#3a4258'); R(106, 26, 108, 118, '#2a3046');
  R(136, 40, 48, 18, '#071'); g.fillStyle = '#7cffb0'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(t % 1 < .5 ? '_ _ _ _' : '_ _ _  ', 160, 53);
  for (let i = 0; i < 12; i++) R(136 + (i % 3) * 17, 66 + ((i / 3) | 0) * 17, 13, 13, '#8a91a3');
};
A.vent = t => {
  R(0, 0, W, H, '#050507');
  for (let i = 0; i < 8; i++) { const s = 140 - i * 15; R(160 - s / 2, 90 - s / 2.6, s, s / 1.3, i % 2 ? '#10121a' : '#161922'); }
  R(156, 86, 8, 8, '#000'); if (Math.sin(t * 2) > 0) R(158, 88, 2, 2, '#fe5');
};
A.endcard = (t, seed) => {
  R(0, 0, W, H, '#05060a');
  for (let i = 0; i < 50; i++) { const x = (i * 73 + t * (8 + i % 7)) % W, y = (i * 37 + t * (3 + i % 5) * 4) % H; R(x, y, 1.5, 1.5, i % 3 ? '#2a3050' : '#8890b0'); }
  for (let i = 0; i < 40; i++) R(Math.random() * W, Math.random() * H, 1, 1, '#ffffff22');
  R(0, 0, W, 24, '#000'); R(0, 156, W, 24, '#000');
};

// 화면 터치로 발견하는 이스터에그
const HIT = {
  desk: (x, y) => {
    if (x > 36 && x < 68 && y > 20 && y < 52) return ['시계는 9시 14분에서 멈춰 있다. 언제나.', 'glitch'];
    if (x > 120 && x < 174 && y > 76 && y < 110) return ['모니터: “업무 완료. 업무 완료. 업무 완료.”', 'click'];
    if (x > 260 && x < 274 && y > 28 && y < 42) return ['달이 스티커처럼 보인다…', 'pop'];
  },
  roof: (x, y) => { if (x > 258 && x < 280 && y > 18 && y < 40) return ['달을 만졌다. 내레이터: “그거 스티커야.”', 'pop']; },
  hall: (x, y) => { if (y < 24 && x > 130 && x < 190) return ['형광등: 지직… 이 건물의 전기는 내가 아니라 관리실 소관이다.', 'buzz']; },
  cake: () => ['케이크 위의 촛불이 일렁인다. 소원은 비밀.', 'ding'],
  fridge: () => ['냉장고 불빛이 따뜻하다.', 'pop'],
  meeting: (x, y) => { if (y > 86 && y < 100 && x > 148 && x < 172) return ['프로젝터: “여러분, 박수.”', 'ding']; }
};

// ───────── 엔진 ─────────
let art = 'desk', S, node, nodeId, lines = [], li = 0, typing = false, tm, idleSec = 0, titleTaps = 0, spkTaps = 0, toastTm;
let artT0 = performance.now(), lastF = 0, seed = 0;

function loop(ts) {
  requestAnimationFrame(loop);
  if (document.hidden || ts - lastF < 33) return; lastF = ts;
  const f = A[art] || A.desk; f((ts - artT0) / 1000, seed);
}
function setArt(a) { art = a; artT0 = performance.now(); }
function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastTm); toastTm = setTimeout(() => e.classList.remove('on'), 2400); }

function resolve(v) { return typeof v === 'function' ? v(S) : v; }

function newRun() {
  S = { stats: { obey: 0, defy: 0, kind: 0 }, flag: {}, cnt: { btn: 0, elev: 0 }, v: {}, silent: false, react: null };
  $('endover').innerHTML = '';
  go('start');
}

function go(id) {
  let n = STORY[id];
  if (n.redirect) { const r = n.redirect(S); if (r && r !== id) return go(r); }
  nodeId = id; node = n; S.v[id] = (S.v[id] || 0) + 1;
  if (n.enter) n.enter(S);
  clearTimeout(tm); VO.stop(); idleSec = 0;
  $('choices').innerHTML = ''; $('choices').classList.remove('on'); $('endover').innerHTML = '';
  const w = $('artwrap'); w.classList.add('fade');
  setTimeout(() => { setArt(n.art); AU.mood(n.mood); w.classList.remove('fade'); }, 120);
  if (n.mood === 'none') AU.fx('off');
  let ls = resolve(n.text).slice();
  if (S.react && !n.end && !S.silent) { ls.unshift(S.react); }
  S.react = null;
  lines = ls; li = 0; showLine();
}

function showLine() {
  const raw = lines[li]; let k = 'n', s = raw;
  if (raw[0] === '~') { k = 'p'; s = raw.slice(1); } else if (raw[0] === '*') { k = 's'; s = raw.slice(1); }
  const sp = $('spk'); sp.className = k;
  sp.textContent = k === 'n' ? (S.silent ? '' : '내레이터') : k === 'p' ? '구일호' : '';
  if (k === 'n' && !S.silent) VO.say(s);
  type(s, k === 'n' && !S.silent);
}
function type(str, sfx) {
  clearTimeout(tm); typing = true; let i = 0; const el = $('txt');
  $('hint').style.visibility = 'hidden';
  (function step() {
    i++; el.textContent = str.slice(0, i);
    if (sfx && i % 3 === 0) AU.fx('blip');
    if (i < str.length) tm = setTimeout(step, 26); else { typing = false; afterLine(); }
  })();
  type.full = str;
}
function afterLine() { $('hint').style.visibility = li < lines.length - 1 ? 'visible' : 'hidden'; if (li >= lines.length - 1) finishNode(); }
function advance() {
  AU.init();
  if (typing) { clearTimeout(tm); $('txt').textContent = type.full; typing = false; afterLine(); return; }
  if (li < lines.length - 1) { li++; showLine(); }
}
function finishNode() {
  if (node.end) return showEnd();
  const ch = $('choices'); ch.innerHTML = '';
  node.opts.filter(o => !o.req || o.req(S)).forEach(o => {
    const b = document.createElement('button'); b.textContent = o.t; b.onclick = () => pick(o); ch.appendChild(b);
  });
  ch.classList.add('on'); ch.scrollTop = 0; idleSec = 0;
}
function pick(o) {
  AU.init(); AU.fx('click');
  const st = S.stats;
  if (o.rec) st.obey++; else if (!o.neutral) { st.defy++; if (Math.random() < .65 && !S.silent) { const lv = st.defy <= 2 ? 0 : st.defy <= 5 ? 1 : 2; const p = REACT[lv]; S.react = p[(Math.random() * p.length) | 0]; } }
  if (o.kind) st.kind++;
  if (o.set) Object.assign(S.flag, o.set);
  go(typeof o.go === 'function' ? o.go(S) : o.go);
}

function showEnd() {
  const id = node.end, idx = ENDINGS.findIndex(e => e[0] === id), e = ENDINGS[idx];
  const first = SV.ends.indexOf(id) < 0; if (first) { SV.ends.push(id); save(); }
  setArt('endcard'); AU.mood('none'); AU.fx(['loop', 'thief', 'coffee', 'rebel'].includes(id) ? 'sad' : 'end');
  $('endover').innerHTML = '<div class="et">ENDING ' + (idx + 1) + ' / ' + ENDINGS.length + '</div><div class="en">' + e[1] + '</div><div class="ec">' + SV.ends.length + ' / ' + ENDINGS.length + ' 발견' + (first ? ' · NEW!' : '') + '</div>';
  const ch = $('choices'); ch.innerHTML = '';
  const add = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; ch.appendChild(b); };
  if (SV.ends.length === ENDINGS.length) { toast('🎉 모든 엔딩 달성! 평범한 하루, 졸업.'); }
  add('처음부터 다시', () => { AU.fx('click'); newRun(); });
  add('엔딩 목록', () => openMenu());
  ch.classList.add('on');
}

// ───────── 메뉴/이벤트 ─────────
function renderMenu() {
  $('elist').innerHTML = ENDINGS.map((e, i) => SV.ends.indexOf(e[0]) >= 0
    ? '<div><span>' + (i + 1) + '. ' + e[1] + '</span><span>✓</span></div>'
    : '<div class="lk"><span>' + (i + 1) + '. ???</span><span>힌트: ' + e[2] + '</span></div>').join('');
  $('tSnd').textContent = '효과음: ' + (SV.snd ? 'ON' : 'OFF');
  $('tMus').textContent = '배경음: ' + (SV.mus ? 'ON' : 'OFF');
  $('tVoc').textContent = '내레이터 음성: ' + (SV.voice ? 'ON' : 'OFF');
}
function openMenu() { AU.init(); renderMenu(); $('menu').classList.remove('hidden'); }
const closeMenu = () => $('menu').classList.add('hidden');

$('bStart').onclick = () => { AU.init(); AU.fx('door'); $('title').classList.add('hidden'); newRun(); };
$('bEnd1').onclick = openMenu;
$('bMenu').onclick = openMenu; $('bClose').onclick = closeMenu;
$('tSnd').onclick = () => { SV.snd = !SV.snd; if (!SV.snd) VO.stop(); save(); renderMenu(); };
$('tMus').onclick = () => { SV.mus = !SV.mus; save(); renderMenu(); };
$('tVoc').onclick = () => { SV.voice = !SV.voice; if (!SV.voice) VO.stop(); save(); renderMenu(); };
$('bRestart').onclick = () => { closeMenu(); $('title').classList.add('hidden'); newRun(); };
$('bWipe').onclick = () => { if (confirm('발견한 엔딩 기록이 모두 지워져요. 계속할까요?')) { SV.ends = []; save(); renderMenu(); } };
$('box').addEventListener('click', advance);
$('spk').addEventListener('click', e => { e.stopPropagation(); if (++spkTaps === 10) { spkTaps = 0; AU.init(); AU.fx('glitch'); toast('내레이터: …그만 눌러. 간지러워.'); } });
$('ttl').addEventListener('click', () => { AU.init(); if (++titleTaps === 7) { titleTaps = 0; AU.fx('ding'); toast('개발자 코멘터리: 이 게임엔 사진도 영상도 없고, 전부 코드로 그렸습니다.'); $('ttl').style.color = '#6bd6ff'; } });
cv.addEventListener('pointerdown', e => {
  AU.init();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  const h = HIT[art] && HIT[art](x, y); if (h) { toast(h[0]); AU.fx(h[1]); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) VO.stop(); });

// 방치 이스터에그
setInterval(() => {
  if (!node || document.hidden || !node.idle || $('choices').classList.contains('on') === false) return;
  idleSec++;
  const [s1, line] = node.idle.say, [s2, to] = node.idle.end;
  if (idleSec === s1) { $('spk').className = ''; $('spk').textContent = '내레이터'; $('txt').textContent = line; VO.say(line); AU.fx('buzz'); }
  if (idleSec >= s2) { idleSec = 0; go(to); }
}, 1000);

// 시작
if (window.navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('inst').classList.add('hidden');
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
setArt('desk'); requestAnimationFrame(loop);
})();
