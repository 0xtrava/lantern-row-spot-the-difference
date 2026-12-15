// Lantern Row — game logic.
// Click a difference on either picture; it rings on both. Wrong clicks burn
// lantern-clock time, hints pulse a spot for points, and quick finds build a
// combo multiplier. Fully keyboard playable with a brass crosshair.

import { LEVELS, PANEL_W, PANEL_H, paintPanel } from "./scene.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const PANEL_X = [14, 626];
const PANEL_Y = 64;

const els = {
  remaining: document.getElementById("remaining-count"),
  total: document.getElementById("total-count"),
  dots: document.getElementById("found-dots"),
  score: document.getElementById("score-value"),
  combo: document.getElementById("combo-value"),
  time: document.getElementById("time-value"),
  timeFill: document.getElementById("time-fill"),
  hintBtn: document.getElementById("hint-btn"),
  hintCount: document.getElementById("hint-count"),
  pauseBtn: document.getElementById("pause-btn"),
  restartBtn: document.getElementById("restart-btn"),
  soundBtn: document.getElementById("sound-btn"),
  tabs: document.getElementById("level-tabs"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayStars: document.getElementById("overlay-stars"),
  overlayText: document.getElementById("overlay-text"),
  overlayNext: document.getElementById("overlay-next"),
  overlayReplay: document.getElementById("overlay-replay"),
};

// Screenshot staging: ?shot=play&level=1&found=4 freezes a photogenic state
// (used for the entry screenshots; harmless in normal play).
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  combo: 1,
  bestCombo: 1,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 180,
  playing: false,
  paused: false,
  over: false,
  hintPulse: null,     // {x, y, until}
  wrongMarks: [],      // {panel, x, y, until}
  popups: [],          // {panel, x, y, text, born, color}
  particles: [],       // {panel, x, y, vx, vy, born, life, color}
  foundAt: new Map(),  // diff id -> timestamp, for the ring pop animation
  crosshair: { panel: 0, x: 300, y: 280, visible: false },
  shakeUntil: 0,
  lastTickSecond: -1,
  sound: true,
};

let panelCache = [null, null];
let lastFrame = performance.now();

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

// ------------------------------------------------------------------ audio
let audioCtx = null;
function tone(freq, start, dur, type = "sine", gain = 0.16) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + start;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is a garnish, never a blocker */ }
}
const sfx = {
  find(combo) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
    tone(base, 0, 0.16, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.22, "sine", 0.16);
    tone(base * 2, 0.14, 0.3, "triangle", 0.1);
  },
  wrong() { tone(150, 0, 0.22, "sawtooth", 0.07); tone(112, 0.05, 0.26, "sawtooth", 0.06); },
  hint() { tone(1180, 0, 0.3, "sine", 0.1); tone(1560, 0.1, 0.4, "sine", 0.08); },
  tick() { tone(980, 0, 0.06, "square", 0.045); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.42, "triangle", 0.16)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, "triangle", 0.13)); },
};

// ------------------------------------------------------------------ setup
function buildTabs() {
  els.tabs.innerHTML = "";
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `${i + 1}. ${lv.name} <span class="tab-sub">${lv.sub}</span>`;
    btn.classList.toggle("active", i === state.levelIndex);
    btn.addEventListener("click", () => startLevel(i));
    els.tabs.appendChild(btn);
  });
}

function renderPanelToCache() {
  panelCache = [0, 1].map((variant) => {
    const c = document.createElement("canvas");
    c.width = PANEL_W;
    c.height = PANEL_H;
    paintPanel(c.getContext("2d"), level(), variant);
    return c;
  });
}

function startLevel(index) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.score = 0;
  state.combo = 1;
  state.bestCombo = 1;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.timeLeft = level().seconds;
  state.playing = true;
  state.paused = false;
  state.over = false;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.popups = [];
  state.particles = [];
  state.lastTickSecond = -1;
  els.overlay.hidden = true;
  els.pauseBtn.innerHTML = 'Pause <kbd>P</kbd>';
  renderPanelToCache();
  buildTabs();
  syncHud();
}

function syncHud() {
  els.remaining.textContent = remaining();
  els.total.textContent = level().diffs.length;
  els.score.textContent = state.score.toLocaleString("en-US");
  els.combo.textContent = state.combo > 1 ? `combo ×${state.combo} — keep it glowing` : "combo ×1";
  els.hintCount.textContent = `(${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.playing || state.over;
  els.dots.innerHTML = level().diffs
    .map((d) => `<i class="${state.found.has(d.id) ? "found" : ""}"></i>`)
    .join("");
  const t = Math.max(0, Math.ceil(state.timeLeft));
  els.time.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const frac = Math.max(0, state.timeLeft / level().seconds);
  els.timeFill.style.width = `${frac * 100}%`;
  const low = state.timeLeft <= 30 && state.playing && !state.over;
  els.time.classList.toggle("low", low);
  els.timeFill.classList.toggle("low", low);
}

// ------------------------------------------------------------------ play
function guess(panel, x, y) {
  if (!state.playing || state.paused || state.over) return;
  const now = performance.now();
  const hit = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
  );
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, now);
    const gained = 100 * state.combo;
    state.score += gained;
    state.combo = Math.min(8, state.combo + 1);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.popups.push({ panel, x: hit.x, y: hit.y - hit.r - 8, text: `+${gained}`, born: now, color: "#ffe27a" });
    burstParticles(hit.x, hit.y);
    if (state.hintPulse && Math.hypot(state.hintPulse.x - hit.x, state.hintPulse.y - hit.y) < 4) {
      state.hintPulse = null;
    }
    sfx.find(state.combo);
    if (remaining() === 0) finishLevel(true);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 8);
    state.wrongMarks.push({ panel, x, y, until: now + 900 });
    state.popups.push({ panel, x, y: y - 22, text: "−8s", born: now, color: "#ff8a8a" });
    state.shakeUntil = now + 260;
    sfx.wrong();
    if (state.timeLeft <= 0) finishLevel(false);
  }
  syncHud();
}

function burstParticles(x, y) {
  const colors = ["#ffe27a", "#ffb84d", "#ff8a5c", "#fff3da", "#7be0a3"];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    [0, 1].forEach((panel) => {
      state.particles.push({
        panel, x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
        born: performance.now(), life: 620 + Math.random() * 420,
        color: colors[i % colors.length],
        size: 2 + Math.random() * 3.2,
      });
    });
  }
}

function useHint() {
  if (!state.playing || state.paused || state.over || state.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 150);
  state.hintPulse = { x: pick.x, y: pick.y, until: performance.now() + 2600 };
  state.popups.push({
    panel: 0, x: pick.x, y: pick.y - pick.r - 10,
    text: "hint −150", born: performance.now(), color: "#8be0d4",
  });
  sfx.hint();
  syncHud();
}

function finishLevel(won) {
  state.over = true;
  state.playing = false;
  const timeBonus = won ? Math.ceil(state.timeLeft) * 5 : 0;
  if (won) state.score += timeBonus;
  const stars = !won ? 0
    : state.mistakes === 0 && state.hintsUsed === 0 ? 3
    : state.mistakes <= 3 ? 2 : 1;
  els.overlayTitle.textContent = won
    ? (state.levelIndex === LEVELS.length - 1 ? "Festival complete!" : `${level().name} cleared!`)
    : "The lanterns went out…";
  els.overlayStars.textContent = won ? "★".repeat(stars) + "☆".repeat(3 - stars) : "";
  els.overlayText.innerHTML = won
    ? `Every difference found with <strong>${Math.ceil(state.timeLeft)}s</strong> to spare
       (time bonus +${timeBonus}).<br>Score <strong>${state.score.toLocaleString("en-US")}</strong> ·
       best combo ×${state.bestCombo} · ${state.mistakes} wrong click${state.mistakes === 1 ? "" : "s"} ·
       ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}.`
    : `You found <strong>${state.found.size} of ${level().diffs.length}</strong> differences
       for <strong>${state.score.toLocaleString("en-US")}</strong> points.
       The unfound ones are ringed in teal — study them, then try again.`;
  els.overlayNext.textContent = state.levelIndex < LEVELS.length - 1 ? "Next level" : "Play again from dawn";
  els.overlay.hidden = false;
  if (won) sfx.win(); else sfx.lose();
  syncHud();
}

function togglePause() {
  if (state.over || !state.playing) return;
  state.paused = !state.paused;
  els.pauseBtn.innerHTML = state.paused ? 'Resume <kbd>P</kbd>' : 'Pause <kbd>P</kbd>';
}

// ------------------------------------------------------------------ draw
function draw(now) {
  const shake = now < state.shakeUntil
    ? Math.sin(now / 16) * 4 * ((state.shakeUntil - now) / 260) : 0;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(shake, 0);

  // canvas header: level name + big remaining pill
  ctx.fillStyle = "#ffe3ae";
  ctx.font = "700 25px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const title = `${state.levelIndex + 1} · ${level().name}`;
  ctx.fillText(title, 16, 30);
  const titleW = ctx.measureText(title).width;
  ctx.fillStyle = "#cdbb96";
  ctx.font = "15px 'Trebuchet MS', sans-serif";
  ctx.fillText("— same street, two pictures, find what changed", 16 + titleW + 14, 32);

  const pillText = remaining() === 0
    ? "all differences found"
    : `${remaining()} difference${remaining() === 1 ? "" : "s"} left to find`;
  ctx.font = "800 19px 'Trebuchet MS', sans-serif";
  const pillW = ctx.measureText(pillText).width + 44;
  const pillX = canvas.width - pillW - 14;
  ctx.beginPath();
  ctx.roundRect(pillX, 10, pillW, 38, 19);
  ctx.fillStyle = remaining() === 0 ? "#2c6e4a" : "#8a4b21";
  ctx.fill();
  ctx.strokeStyle = "#ffb84d";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#fff3da";
  ctx.textAlign = "center";
  ctx.fillText(pillText, pillX + pillW / 2, 30);

  // panels
  for (let panel = 0; panel < 2; panel++) {
    const px = PANEL_X[panel];
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.fillStyle = "#0e1430";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.clip();
    ctx.drawImage(panelCache[panel], px, PANEL_Y);
    drawMarkers(panel, px, now);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.strokeStyle = "rgba(255,214,150,.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // picture label
    ctx.font = "700 13px 'Trebuchet MS', sans-serif";
    ctx.textAlign = panel === 0 ? "left" : "right";
    ctx.fillStyle = "rgba(255,243,218,.92)";
    ctx.fillText(panel === 0 ? "◐ original" : "changed ◑",
      panel === 0 ? px + 12 : px + PANEL_W - 12, PANEL_Y + PANEL_H - 14);
  }

  if (state.paused) {
    ctx.fillStyle = "rgba(8,10,26,.62)";
    ctx.fillRect(0, PANEL_Y, canvas.width, PANEL_H);
    ctx.fillStyle = "#ffe3ae";
    ctx.font = "700 40px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused — the lanterns wait", canvas.width / 2, PANEL_Y + PANEL_H / 2);
  }
  ctx.restore();
}

function drawMarkers(panel, px, now) {
  const ox = px, oy = PANEL_Y;
  // found rings on both pictures, with a pop when fresh
  level().diffs.forEach((d) => {
    if (!state.found.has(d.id)) return;
    const age = now - (state.foundAt.get(d.id) || 0);
    const pop = age < 380 ? 1 + 0.45 * Math.sin((age / 380) * Math.PI) : 1;
    ring(ox + d.x, oy + d.y, d.r * pop, "#7be0a3", 3.6, now);
    // check badge
    const bx = ox + d.x + d.r * 0.72, by = oy + d.y - d.r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = "#2c6e4a";
    ctx.fill();
    ctx.strokeStyle = "#d9ffe6";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4.6, by + 0.4);
    ctx.lineTo(bx - 1.2, by + 3.8);
    ctx.lineTo(bx + 5, by - 3.8);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  });

  // after a loss, reveal the ones that got away in teal
  if (state.over && remaining() > 0) {
    level().diffs.forEach((d) => {
      if (!state.found.has(d.id)) ring(ox + d.x, oy + d.y, d.r, "#2fb8a6", 3, now, true);
    });
  }

  // hint pulse: expanding sonar rings around one unfound spot
  if (state.hintPulse && now < state.hintPulse.until) {
    const { x, y } = state.hintPulse;
    for (let i = 0; i < 3; i++) {
      const phase = ((now / 620) + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(ox + x, oy + y, 14 + phase * 52, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,224,212,${0.85 * (1 - phase)})`;
      ctx.lineWidth = 3.4;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(ox + x, oy + y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#8be0d4";
    ctx.fill();
  }

  // wrong-click X marks
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  state.wrongMarks.forEach((m) => {
    if (m.panel !== panel) return;
    const fade = Math.min(1, (m.until - now) / 300);
    ctx.strokeStyle = `rgba(255,107,107,${fade})`;
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(ox + m.x - s, oy + m.y - s);
    ctx.lineTo(ox + m.x + s, oy + m.y + s);
    ctx.moveTo(ox + m.x + s, oy + m.y - s);
    ctx.lineTo(ox + m.x - s, oy + m.y + s);
    ctx.stroke();
  });

  // particles
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  state.particles.forEach((p) => {
    if (p.panel !== panel) return;
    const t = (now - p.born) / 1000;
    const x = ox + p.x + p.vx * t;
    const y = oy + p.y + p.vy * t + 190 * t * t;
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // floating score popups (shown on the picture that was clicked)
  state.popups = state.popups.filter((p) => now - p.born < 1150);
  state.popups.forEach((p) => {
    if (p.panel !== panel) return;
    const age = now - p.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1150);
    ctx.font = "800 21px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(20,14,26,.85)";
    const y = oy + p.y - age * 0.045;
    ctx.strokeText(p.text, ox + p.x, y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, ox + p.x, y);
    ctx.globalAlpha = 1;
  });

  // brass keyboard crosshair
  const ch = state.crosshair;
  if (ch.visible && ch.panel === panel && state.playing && !state.paused) {
    const x = ox + ch.x, y = oy + ch.y;
    ctx.strokeStyle = "#ffd27a";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    [[0, -27, 0, -11], [0, 11, 0, 27], [-27, 0, -11, 0], [11, 0, 27, 0]].forEach(([a, b, c, d]) => {
      ctx.beginPath();
      ctx.moveTo(x + a, y + b);
      ctx.lineTo(x + c, y + d);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd27a";
    ctx.fill();
  }
}

function ring(x, y, r, color, width, now, dashed = false) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(10,16,30,.75)";
  ctx.lineWidth = width + 3.4;
  if (dashed) ctx.setLineDash([8, 7]);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ loop
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && !state.over && !SHOT) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec !== state.lastTickSecond && sec > 0) {
      state.lastTickSecond = sec;
      sfx.tick();
    }
    if (state.timeLeft <= 0) finishLevel(false);
    syncHud();
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  for (let panel = 0; panel < 2; panel++) {
    if (x >= PANEL_X[panel] && x <= PANEL_X[panel] + PANEL_W &&
        y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel, x: x - PANEL_X[panel], y: y - PANEL_Y };
    }
  }
  return null;
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  if (p) {
    state.crosshair.visible = false;
    guess(p.panel, p.x, p.y);
  }
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const ch = state.crosshair;
  const step = event.shiftKey ? 42 : 15;
  if (key.startsWith("arrow")) {
    event.preventDefault();
    ch.visible = true;
    if (key === "arrowleft") ch.x = Math.max(8, ch.x - step);
    if (key === "arrowright") ch.x = Math.min(PANEL_W - 8, ch.x + step);
    if (key === "arrowup") ch.y = Math.max(8, ch.y - step);
    if (key === "arrowdown") ch.y = Math.min(PANEL_H - 8, ch.y + step);
  } else if (key === "enter" || key === " ") {
    if (ch.visible) {
      event.preventDefault();
      guess(ch.panel, ch.x, ch.y);
    }
  } else if (key === "tab") {
    event.preventDefault();
    ch.visible = true;
    ch.panel = 1 - ch.panel;
  } else if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(state.levelIndex);
  else if (key === "m") toggleSound();
  else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
});

function toggleSound() {
  state.sound = !state.sound;
  els.soundBtn.innerHTML = state.sound ? 'Sound on <kbd>M</kbd>' : 'Sound off <kbd>M</kbd>';
  els.soundBtn.setAttribute("aria-pressed", String(state.sound));
}

els.hintBtn.addEventListener("click", useHint);
els.pauseBtn.addEventListener("click", togglePause);
els.restartBtn.addEventListener("click", () => startLevel(state.levelIndex));
els.soundBtn.addEventListener("click", toggleSound);
els.overlayReplay.addEventListener("click", () => startLevel(state.levelIndex));
els.overlayNext.addEventListener("click", () =>
  startLevel(state.levelIndex < LEVELS.length - 1 ? state.levelIndex + 1 : 0));

// ------------------------------------------------------- screenshot staging
function stageShot() {
  const lvl = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get("level") || 0)));
  startLevel(lvl);
  const foundN = Math.min(level().diffs.length, Number(params.get("found") || 0));
  const now = performance.now();
  level().diffs.slice(0, foundN).forEach((d, i) => {
    state.found.add(d.id);
    state.foundAt.set(d.id, now - 900 - i * 120);
  });
  state.score = foundN * 100 + Math.max(0, foundN - 1) * 100;
  state.combo = Math.min(8, foundN + 1);
  state.bestCombo = state.combo;
  state.timeLeft = level().seconds * Number(params.get("timefrac") || 0.72);
  if (params.get("hint") === "1") {
    const next = level().diffs[foundN];
    if (next) {
      state.hintPulse = { x: next.x, y: next.y, until: now + 60000 };
      state.hintsLeft -= 1;
      state.hintsUsed = 1;
    }
  }
  if (params.get("crosshair") === "1") {
    const next = level().diffs[foundN] || level().diffs[0];
    state.crosshair = { panel: 1, x: next.x + 46, y: next.y + 30, visible: true };
  }
  if (SHOT === "win") {
    level().diffs.forEach((d) => state.found.add(d.id));
    finishLevel(true);
  }
  syncHud();
}

if (SHOT) stageShot();
else startLevel(0);
requestAnimationFrame(frame);
