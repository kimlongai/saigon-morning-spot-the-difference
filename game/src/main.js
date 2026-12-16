// Saigon Morning — spot the difference across four hand-drawn Saigon scenes.
// Click a difference in either picture. Keyboard: arrows + Enter, H hint, N next.
import { SCENES, PW, PH } from './scenes.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 800;
const PANEL_Y = 168, PANEL_W = 584, PANEL_H = 438, LEFT_X = 36, RIGHT_X = W - 36 - PANEL_W;
const RADIUS = 0.062; // click tolerance in normalized scene units

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  scene: 0, found: new Set(), score: 0, combo: 0, mistakes: 0, hints: 0,
  timeLeft: 180, started: false, finished: false, sceneDone: false,
  cursor: { x: 0.5, y: 0.5, panel: 0 }, mouse: null, message: '', messageUntil: 0,
  hintAt: -1, hintUntil: 0, popAt: new Map(), shakeUntil: 0, totalFound: 0,
  catFound: false, catsFound: 0, catPopAt: 0,
  sceneScores: [],
};

let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const foundSound = () => { beep(880, .12); setTimeout(() => beep(1318, .16), 70); };
const missSound = () => beep(196, .18, 'triangle', .05);

function say(msg, ms = 2600) {
  state.message = msg; state.messageUntil = performance.now() + ms;
  statusEl.textContent = msg;
}
function loadScene(i, keepScore = true) {
  state.scene = i; state.found = new Set(); state.timeLeft = 180; state.catFound = false;
  state.sceneDone = false; state.hintAt = -1;
  if (!keepScore) { state.score = 0; state.totalFound = 0; state.sceneScores = []; state.mistakes = 0; state.hints = 0; state.catsFound = 0; }
  say(`${SCENES[i].name} — find ${SCENES[i].diffs.length} differences`);
}
function remaining() { return SCENES[state.scene].diffs.length - state.found.size; }

function guess(panel, nx, ny) {
  if (state.finished || state.sceneDone || !state.started) return;
  // Miu the hidden cat: a +300 bonus in every scene, separate from the 12 differences.
  const cat = SCENES[state.scene].cat;
  if (!state.catFound && Math.hypot(cat[0] - nx, (cat[1] - ny) * (PW / PH)) <= 0.055) {
    state.catFound = true; state.catsFound++;
    state.score += 300; state.catPopAt = performance.now();
    beep(1175, .14); setTimeout(() => beep(1568, .2), 90); setTimeout(() => beep(2093, .26), 190);
    say(`Bonus: you found Miu! ${cat[2]}  (+300)`);
    return;
  }
  const diffs = SCENES[state.scene].diffs;
  let best = -1, bestD = 1e9;
  diffs.forEach(([dx, dy], i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(dx - nx, (dy - ny) * (PW / PH));
    if (d < bestD) { bestD = d; best = i; }
  });
  if (best >= 0 && bestD <= RADIUS) {
    state.found.add(best); state.totalFound++;
    state.combo++;
    const pts = 100 + (state.combo - 1) * 25;
    state.score += pts;
    state.popAt.set(best, performance.now());
    foundSound();
    say(`Found: ${diffs[best][2]}  (+${pts})`);
    if (remaining() === 0) completeScene();
  } else {
    state.combo = 0; state.mistakes++;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shakeUntil = performance.now() + 280;
    missSound();
    say('Not there — minus 5 seconds');
  }
}
function completeScene() {
  state.sceneDone = true;
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  state.sceneScores[state.scene] = state.score;
  beep(1046, .2); setTimeout(() => beep(1568, .3), 120);
  say(`Scene complete! Time bonus +${bonus}`);
}
function useHint() {
  if (state.finished || state.sceneDone || !state.started) return;
  const open = SCENES[state.scene].diffs.map((d, i) => i).filter(i => !state.found.has(i));
  if (!open.length) return;
  state.hintAt = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2400;
  state.hints++; state.score = Math.max(0, state.score - 50); state.combo = 0;
  beep(659, .15, 'sine', .04);
  say('Hint shown — minus 50 points');
}
function nextScene() {
  if (state.scene < SCENES.length - 1) loadScene(state.scene + 1);
  else { state.finished = true; say('All scenes complete'); }
}

// ---------- input ----------
function panelAt(mx, my) {
  if (my < PANEL_Y || my > PANEL_Y + PANEL_H) return null;
  if (mx >= LEFT_X && mx <= LEFT_X + PANEL_W) return { panel: 0, nx: (mx - LEFT_X) / PANEL_W, ny: (my - PANEL_Y) / PANEL_H };
  if (mx >= RIGHT_X && mx <= RIGHT_X + PANEL_W) return { panel: 1, nx: (mx - RIGHT_X) / PANEL_W, ny: (my - PANEL_Y) / PANEL_H };
  return null;
}
const buttons = [];
function addButton(x, y, w, h, label, action, primary = false) { buttons.push({ x, y, w, h, label, action, primary }); }

cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  state.mouse = panelAt(mx, my);
});
cv.addEventListener('pointerleave', () => { state.mouse = null; });
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  for (const b of buttons) if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { b.action(); return; }
  if (!state.started) { state.started = true; loadScene(0, false); return; }
  if (state.sceneDone || state.finished) return;
  const hit = panelAt(mx, my);
  if (hit) { state.cursor = { x: hit.nx, y: hit.ny, panel: hit.panel }; guess(hit.panel, hit.nx, hit.ny); }
});
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (!state.started && (k === 'enter' || k === ' ')) { state.started = true; loadScene(0, false); return; }
  const step = e.shiftKey ? 0.02 : 0.045;
  if (k === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
  else if (k === 'arrowright') state.cursor.x = Math.min(1, state.cursor.x + step);
  else if (k === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
  else if (k === 'arrowdown') state.cursor.y = Math.min(1, state.cursor.y + step);
  else if (k === 'tab') { e.preventDefault(); state.cursor.panel = 1 - state.cursor.panel; }
  else if (k === 'enter' || k === ' ') { if (state.sceneDone) nextScene(); else guess(state.cursor.panel, state.cursor.x, state.cursor.y); }
  else if (k === 'h') useHint();
  else if (k === 'n' && state.sceneDone) nextScene();
  else if (k === 'r') { state.finished = false; state.started = true; loadScene(state.scene, false); }
  else if (['1', '2', '3', '4'].includes(k)) { state.finished = false; state.started = true; loadScene(+k - 1); }
});

// ---------- drawing ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(s, x, y, size, color, align = 'center', weight = 'bold', font = 'Georgia,serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function drawPanel(x, variant, now) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 14); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
  ctx.save();
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 14); ctx.clip();
  ctx.translate(x, PANEL_Y); ctx.scale(PANEL_W / PW, PANEL_H / PH);
  SCENES[state.scene].draw(ctx, variant);
  ctx.restore();
  // markers
  const diffs = SCENES[state.scene].diffs;
  for (const i of state.found) {
    const [dx, dy] = diffs[i];
    const mx = x + dx * PANEL_W, my = PANEL_Y + dy * PANEL_H;
    const age = now - (state.popAt.get(i) ?? 0);
    const r = 30 + Math.max(0, 26 - age / 12);
    ctx.strokeStyle = '#37e08b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mx, my, Math.min(r, 34), 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mx, my, Math.min(r, 34) + 4, 0, 7); ctx.stroke();
    ctx.fillStyle = '#37e08b'; ctx.beginPath(); ctx.arc(mx + 24, my - 24, 11, 0, 7); ctx.fill();
    text('✓', mx + 24, my - 23, 14, '#0c2b1a');
  }
  if (state.catFound) {
    const [cx0, cy0] = SCENES[state.scene].cat;
    const mx = x + cx0 * PANEL_W, my = PANEL_Y + cy0 * PANEL_H;
    const age = now - state.catPopAt;
    const r = Math.min(30 + Math.max(0, 26 - age / 12), 36);
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mx, my, r + 4.4, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd76e'; ctx.beginPath(); ctx.arc(mx + 26, my - 26, 12.5, 0, 7); ctx.fill();
    text('🐾', mx + 26, my - 25, 14, '#5d3a00');
  }
  if (state.hintAt >= 0 && now < state.hintUntil) {
    const [dx, dy] = diffs[state.hintAt];
    const mx = x + dx * PANEL_W, my = PANEL_Y + dy * PANEL_H;
    const pulse = 34 + Math.sin(now / 130) * 9;
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(mx, my, pulse, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.strokeStyle = 'rgba(245,200,107,.65)'; ctx.lineWidth = 2.5;
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 14); ctx.stroke();
}
function drawButton(b) {
  rr(b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = b.primary ? '#c94f38' : 'rgba(246,234,210,.12)'; ctx.fill();
  ctx.strokeStyle = b.primary ? '#f5c86b' : 'rgba(245,200,107,.55)'; ctx.lineWidth = 2; ctx.stroke();
  text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 21, b.primary ? '#fff6e0' : '#f6ead2');
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function draw(now) {
  buttons.length = 0;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b1c12'); g.addColorStop(0.55, '#1f140d'); g.addColorStop(1, '#150d08');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // decorative skyline silhouette
  ctx.fillStyle = 'rgba(245,200,107,.07)';
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let x = 0; x < W; x += 46) { const h = 40 + rnd() * 90; ctx.fillRect(x, H - h, 40, h); }

  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  ctx.save(); ctx.translate(shake, 0);

  text('SAIGON MORNING', W / 2, 44, 46, '#ffe3a1');
  text('spot the difference · four scenes · forty-eight details', W / 2, 80, 19, '#d8b48c', 'center', 'normal', 'Georgia,serif');
  const scene = SCENES[state.scene];
  text(`Scene ${state.scene + 1} of ${SCENES.length} — ${scene.name}`, LEFT_X, 122, 25, '#f6ead2', 'left');
  text(scene.sub, LEFT_X, 148, 17, '#c9a877', 'left', 'normal');

  // HUD pills
  const pills = [
    [`${remaining()} left`, '#37e08b'],
    [`found ${state.found.size}/${scene.diffs.length}`, '#f6ead2'],
    [`⏱ ${fmtTime(state.timeLeft)}`, state.timeLeft < 30 ? '#ff8a75' : '#f6ead2'],
    [`score ${state.score}`, '#ffd76e'],
  ];
  pills.push([state.catFound ? '🐾 Miu +300' : '🐱 Miu +300?', state.catFound ? '#ffd76e' : '#c9a877']);
  if (state.combo > 1) pills.push([`combo ×${state.combo}`, '#ff9d5c']);
  let px = W - 36;
  for (const [label, color] of pills.reverse()) {
    ctx.font = 'bold 20px Georgia,serif';
    const w = ctx.measureText(label).width + 34;
    px -= w;
    rr(px, 104, w, 40, 20); ctx.fillStyle = 'rgba(246,234,210,.1)'; ctx.fill();
    ctx.strokeStyle = 'rgba(245,200,107,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(label, px + w / 2, 125, 20, color);
    px -= 12;
  }
  // progress dots
  scene.diffs.forEach((_, i) => {
    const x = W / 2 - (scene.diffs.length - 1) * 17 + i * 34;
    ctx.beginPath(); ctx.arc(x, 148, 9, 0, 7);
    ctx.fillStyle = state.found.has(i) ? '#37e08b' : 'rgba(246,234,210,.22)'; ctx.fill();
    if (state.found.has(i)) text('✓', x, 149, 11, '#0c2b1a');
  });

  drawPanel(LEFT_X, 0, now);
  drawPanel(RIGHT_X, 1, now);
  // magnifier lens follows the mouse (learned from prior entries: it is table stakes)
  if (state.mouse && state.started && !state.sceneDone && !state.finished) {
    const { panel, nx, ny } = state.mouse;
    const cx = (panel ? RIGHT_X : LEFT_X) + nx * PANEL_W, cy = PANEL_Y + ny * PANEL_H, R = 74, Z = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(Z, Z); ctx.translate(-cx, -cy);
    ctx.save();
    ctx.translate(panel ? RIGHT_X : LEFT_X, PANEL_Y); ctx.scale(PANEL_W / PW, PANEL_H / PH);
    SCENES[state.scene].draw(ctx, panel);
    ctx.restore();
    ctx.restore();
    ctx.strokeStyle = '#f5c86b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + R * 0.72, cy + R * 0.72); ctx.lineTo(cx + R * 1.25, cy + R * 1.25); ctx.stroke();
  }
  text('ORIGINAL', LEFT_X + PANEL_W / 2, PANEL_Y + PANEL_H + 26, 16, '#c9a877');
  text('CHANGED', RIGHT_X + PANEL_W / 2, PANEL_Y + PANEL_H + 26, 16, '#c9a877');

  // keyboard cursor
  if (state.started && !state.sceneDone && !state.finished) {
    const cx = (state.cursor.panel ? RIGHT_X : LEFT_X) + state.cursor.x * PANEL_W;
    const cy = PANEL_Y + state.cursor.y * PANEL_H;
    ctx.strokeStyle = 'rgba(255,215,110,.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 10, cy); ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 24, cy);
    ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 10); ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 24); ctx.stroke();
  }

  if (now < state.messageUntil && state.message)
    text(state.message, W / 2, 688, 23, '#ffe9b8');

  if (!state.started) {
    ctx.fillStyle = 'rgba(18,10,6,.72)'; ctx.fillRect(0, 0, W, H);
    text('SAIGON MORNING', W / 2, 250, 74, '#ffe3a1');
    text('Spot the difference in four hand-drawn Saigon scenes', W / 2, 308, 26, '#f6ead2', 'center', 'normal');
    text('Phở stall · tailor shop · rooftop garden · evening train', W / 2, 348, 21, '#d8b48c', 'center', 'normal');
    text('12 differences per scene · 3 minutes · hints cost 50 · wrong clicks cost 5 seconds', W / 2, 384, 20, '#c9a877', 'center', 'normal');
    text('🐱 Miu the cat hides in every scene — find her for +300', W / 2, 414, 20, '#ffd76e', 'center', 'normal');
    addButton(W / 2 - 150, 440, 300, 64, '▶  Start playing', () => { state.started = true; loadScene(0, false); }, true);
    text('Mouse: click either picture   ·   Keyboard: arrows + Enter, Tab switches picture, H hint', W / 2, 548, 18, '#a98a64', 'center', 'normal');
  } else if (state.finished) {
    ctx.fillStyle = 'rgba(18,10,6,.78)'; ctx.fillRect(0, 0, W, H);
    const grade = state.score >= 6500 ? 'Eagle of District 1' : state.score >= 5000 ? 'Sharp-eyed local' : state.score >= 3500 ? 'Market regular' : 'Still waking up';
    text('All four scenes complete', W / 2, 240, 54, '#ffe3a1');
    text(`Final score ${state.score}`, W / 2, 312, 40, '#ffd76e');
    text(`${state.totalFound} differences found · 🐾 Miu found ${state.catsFound}/4 · ${state.mistakes} wrong clicks · ${state.hints} hints`, W / 2, 364, 22, '#f6ead2', 'center', 'normal');
    text(`Rank: ${grade}`, W / 2, 412, 28, '#37e08b');
    addButton(W / 2 - 150, 470, 300, 64, '↻  Play again', () => { state.finished = false; loadScene(0, false); }, true);
  } else if (state.sceneDone) {
    ctx.fillStyle = 'rgba(18,10,6,.55)'; ctx.fillRect(0, PANEL_Y, W, PANEL_H + 60);
    text('Scene complete!', W / 2, 400, 56, '#37e08b');
    text(`Score so far: ${state.score}`, W / 2, 456, 28, '#ffe9b8');
    addButton(W / 2 - 160, 500, 320, 62,
      state.scene < SCENES.length - 1 ? `Next: ${SCENES[state.scene + 1].name} →` : 'See final score →',
      nextScene, true);
  } else {
    addButton(LEFT_X, 716, 170, 52, '💡 Hint −50', useHint);
    addButton(LEFT_X + 186, 716, 170, 52, '↻ Restart', () => loadScene(state.scene, false));
    SCENES.forEach((s, i) => addButton(560 + i * 92, 716, 80, 52, `${i + 1}`,
      () => loadScene(i), i === state.scene));
    text('hover = magnifier', W - 36, 743, 17, '#a98a64', 'right', 'normal');
  }
  for (const b of buttons) drawButton(b);
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (state.started && !state.sceneDone && !state.finished && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.sceneDone = true;
      say(`Time up — ${remaining()} differences stayed hidden`);
    }
  }
  const scale = Math.min(innerWidth / W, innerHeight / H);
  cv.width = W; cv.height = H;
  cv.style.width = `${W * scale}px`; cv.style.height = `${H * scale}px`;
  cv.style.position = 'fixed';
  cv.style.left = `${(innerWidth - W * scale) / 2}px`;
  cv.style.top = `${(innerHeight - H * scale) / 2}px`;
  draw(now);
  requestAnimationFrame(frame);
}

// deterministic screenshot states: ?shot=title|play|hint|done &scene=0..3 &found=n
if (shot) {
  const sc = Math.min(3, Math.max(0, +(params.get('scene') ?? 0)));
  if (shot === 'title') { state.scene = sc; }
  else {
    state.started = true; loadScene(sc, false);
    const n = Math.min(SCENES[sc].diffs.length, +(params.get('found') ?? 5));
    for (let i = 0; i < n; i++) { state.found.add(i); state.popAt.set(i, performance.now() - 2000); }
    state.totalFound = n; state.score = 640; state.combo = 3; state.timeLeft = 132;
    if (n > 0) { state.cursor = { x: SCENES[sc].diffs[n - 1][0], y: SCENES[sc].diffs[n - 1][1], panel: 0 }; }
    if (params.get('cat') === '1') { state.catFound = true; state.catsFound = 1; state.score += 300; state.catPopAt = performance.now() - 2000; }
    if (shot === 'hint') { state.hintAt = n; state.hintUntil = performance.now() + 1e9; }
    if (shot === 'done') { state.sceneDone = true; }
    say(shot === 'hint' ? 'Hint shown — minus 50 points'
      : params.get('cat') === '1' ? `Bonus: you found Miu! ${SCENES[sc].cat[2]}  (+300)`
      : n > 0 ? `Found: ${SCENES[sc].diffs[n - 1][2]}  (+150)`
      : `${SCENES[sc].name} — find ${SCENES[sc].diffs.length} differences`, 1e9);
  }
}
requestAnimationFrame(frame);
