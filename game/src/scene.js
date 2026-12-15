// Lantern Row scene painter.
// One harbor market street, painted twice per level: the right-hand picture
// quietly changes a handful of details. Everything is drawn with canvas
// shapes — no images, no fonts, no network — and a seeded random generator
// guarantees both pictures are pixel-identical except for the differences.

export const PANEL_W = 600;
export const PANEL_H = 560;

// Deterministic little generator so stars, bricks and window glow never
// shuffle between the two pictures (or between frames).
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// ---------------------------------------------------------------- palettes
export const LEVELS = [
  {
    id: "dawn",
    name: "Harbor Dawn",
    sub: "7 differences · gentle",
    seconds: 180,
    hints: 3,
    seed: 1207,
    sky: ["#2c3a6e", "#7a4a7d", "#e8845f", "#ffc98a"],
    hill: "#3d3a63",
    sea: "#33507e",
    seaHi: "#f7b267",
    wallA: "#8a5a44", wallB: "#74506b", wallC: "#5d6b8a", wallD: "#96684a",
    roof: "#4a3350", roofB: "#5d3a4a",
    dock: "#5b4030", dockDark: "#46301f",
    glow: "rgba(255,196,96,",
    starAlpha: 0.55,
    moon: "sun",
    diffs: [
      { id: "sign-word", x: 128, y: 300, r: 34, label: "the tea-shop sign" },
      { id: "lantern-teal", x: 163, y: 187, r: 30, label: "one string lantern" },
      { id: "window-dark", x: 392, y: 238, r: 30, label: "a lit window" },
      { id: "cat-tail", x: 86, y: 478, r: 36, label: "the dock cat" },
      { id: "crates", x: 492, y: 486, r: 38, label: "the crate stack" },
      { id: "sail-stripe", x: 522, y: 208, r: 34, label: "the boat sail" },
      { id: "birds", x: 218, y: 86, r: 36, label: "birds on the wire" },
    ],
  },
  {
    id: "market",
    name: "Night Market",
    sub: "8 differences · sneaky",
    seconds: 210,
    hints: 3,
    seed: 4242,
    sky: ["#070d2b", "#14204d", "#27356e", "#3d4a86"],
    hill: "#131c3f",
    sea: "#16294f",
    seaHi: "#ffd98a",
    wallA: "#6e4a3a", wallB: "#5b4060", wallC: "#46557a", wallD: "#7a563e",
    roof: "#33253f", roofB: "#462c3c",
    dock: "#4a3423", dockDark: "#382716",
    glow: "rgba(255,190,90,",
    starAlpha: 1,
    moon: "crescent",
    diffs: [
      { id: "moon-phase", x: 516, y: 64, r: 36, label: "the moon" },
      { id: "clock-hands", x: 300, y: 196, r: 32, label: "the tower clock" },
      { id: "awning-swap", x: 212, y: 352, r: 38, label: "the stall awning" },
      { id: "flag-color", x: 466, y: 137, r: 32, label: "the roof flag" },
      { id: "flowers", x: 238, y: 448, r: 32, label: "the flower pots" },
      { id: "smoke", x: 112, y: 132, r: 34, label: "chimney smoke" },
      { id: "menu-board", x: 410, y: 452, r: 34, label: "the chalk menu" },
      { id: "barrel-hoops", x: 540, y: 492, r: 34, label: "the barrel" },
    ],
  },
  {
    id: "festival",
    name: "Festival Finale",
    sub: "9 differences · devious",
    seconds: 240,
    hints: 2,
    seed: 90210,
    sky: ["#0b1030", "#1d1b4d", "#3a2560", "#5c3468"],
    hill: "#191640",
    sea: "#1b2c55",
    seaHi: "#ffb3d9",
    wallA: "#7a5040", wallB: "#64466a", wallC: "#4d5f88", wallD: "#86603f",
    roof: "#3a2a4a", roofB: "#503244",
    dock: "#523a27", dockDark: "#3f2c1a",
    glow: "rgba(255,205,110,",
    starAlpha: 0.9,
    moon: "full",
    diffs: [
      { id: "firework", x: 118, y: 76, r: 40, label: "a firework burst" },
      { id: "bunting", x: 347, y: 232, r: 36, label: "the bunting flags" },
      { id: "curtains", x: 196, y: 246, r: 30, label: "the curtained window" },
      { id: "sign-symbol", x: 487, y: 308, r: 34, label: "the hanging sign" },
      { id: "hat-color", x: 318, y: 452, r: 34, label: "the market-goer's hat" },
      { id: "fish-basket", x: 128, y: 500, r: 36, label: "the fish basket" },
      { id: "puddle", x: 430, y: 524, r: 38, label: "the puddle reflection" },
      { id: "lighthouse", x: 52, y: 150, r: 34, label: "the lighthouse lamp" },
      { id: "parasol", x: 548, y: 392, r: 36, label: "the parasol" },
    ],
  },
];

// ------------------------------------------------------------ sky & harbor
function paintSky(ctx, level, changed, rand) {
  const grad = ctx.createLinearGradient(0, 0, 0, 330);
  level.sky.forEach((c, i) => grad.addColorStop(i / (level.sky.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // stars (same field in both pictures)
  for (let i = 0; i < 110; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 250;
    const r = 0.6 + rand() * 1.5;
    const tw = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, `rgba(255,244,214,${(tw * level.starAlpha).toFixed(2)})`);
  }
  // one bright named star near the wire — level 1 hides a bird beside it
  circle(ctx, 178, 62, 2.6, "rgba(255,240,200,.95)");
  line(ctx, 168, 62, 188, 62, "rgba(255,240,200,.5)", 1.4);
  line(ctx, 178, 52, 178, 72, "rgba(255,240,200,.5)", 1.4);

  // moon / low sun, top right
  const mx = 516, my = 64;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 74);
  halo.addColorStop(0, level.glow + "0.5)");
  halo.addColorStop(1, level.glow + "0)");
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 80, my - 80, 160, 160);
  if (level.moon === "sun") {
    circle(ctx, mx, my, 30, "#ffd98a");
    circle(ctx, mx, my, 24, "#ffe9b0");
  } else if (level.moon === "full" || changed("moon-phase")) {
    circle(ctx, mx, my, 27, "#f4ecd2");
    circle(ctx, mx - 9, my - 6, 5, "#ddd2b2");
    circle(ctx, mx + 8, my + 9, 4, "#ddd2b2");
    circle(ctx, mx + 12, my - 11, 3, "#e4dab9");
  } else {
    circle(ctx, mx, my, 27, "#f4ecd2");
    circle(ctx, mx + 13, my - 7, 23, level.sky[1]);
  }

  // festival fireworks (level 3): two bursts, one may vanish
  if (level.id === "festival") {
    burst(ctx, 118, 76, "#ffb3d9", changed("firework") ? 0 : 1);
    burst(ctx, 392, 58, "#8be0d4", 1);
    burst(ctx, 262, 120, "#ffd98a", 0.8);
  }

  // soft clouds
  cloud(ctx, 92, 96, 1, level.id === "dawn" ? "rgba(255,190,160,.5)" : "rgba(140,155,220,.28)");
  cloud(ctx, 352, 70, 0.75, level.id === "dawn" ? "rgba(255,205,175,.45)" : "rgba(140,155,220,.22)");
  cloud(ctx, 470, 128, 0.6, level.id === "dawn" ? "rgba(255,190,160,.4)" : "rgba(140,155,220,.2)");

  // bird wire across the top-left sky
  ctx.beginPath();
  ctx.moveTo(-6, 66);
  ctx.quadraticCurveTo(150, 104, 320, 74);
  ctx.strokeStyle = "rgba(10,12,30,.75)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  const birdXs = changed("birds") ? [196, 238] : [196, 218, 238];
  birdXs.forEach((bx, i) => bird(ctx, bx, 84 + (i % 2) * 3));
}

function burst(ctx, x, y, color, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r1 = 10, r2 = 30 + (i % 3) * 7;
    line(ctx, x + Math.cos(a) * r1, y + Math.sin(a) * r1,
      x + Math.cos(a) * r2, y + Math.sin(a) * r2, color, 2.4);
    circle(ctx, x + Math.cos(a) * (r2 + 5), y + Math.sin(a) * (r2 + 5), 2.2, color);
  }
  circle(ctx, x, y, 3.4, "#fff6dd");
  ctx.restore();
}

function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 46 * s, 15 * s, fill);
  ellipse(ctx, x - 30 * s, y + 5 * s, 30 * s, 11 * s, fill);
  ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, fill);
  ellipse(ctx, x + 4 * s, y - 10 * s, 28 * s, 13 * s, fill);
}

function bird(ctx, x, y) {
  ellipse(ctx, x, y, 8, 6, "#141a33", -0.25);
  circle(ctx, x + 7, y - 5, 4.4, "#141a33");
  poly(ctx, [[x + 11, y - 5], [x + 17, y - 3.4], [x + 11, y - 2]], "#e8a13c");
  poly(ctx, [[x - 7, y - 1], [x - 16, y + 3], [x - 6, y + 4]], "#141a33");
  line(ctx, x - 1, y + 6, x - 1, y + 11, "#141a33", 1.6);
  line(ctx, x + 3, y + 6, x + 3, y + 11, "#141a33", 1.6);
  circle(ctx, x + 8, y - 6, 1.1, "#ffe9b0");
}

// ------------------------------------------------------- hills, sea, boats
function paintHarbor(ctx, level, changed, rand) {
  // far headland
  poly(ctx, [[0, 300], [0, 252], [70, 228], [150, 244], [215, 272], [215, 300]], level.hill);
  poly(ctx, [[600, 300], [600, 240], [530, 224], [462, 252], [420, 300]], level.hill);

  // sea strip behind the rooftops' gaps
  ctx.fillStyle = level.sea;
  ctx.fillRect(0, 292, PANEL_W, 46);
  for (let i = 0; i < 46; i++) {
    const x = rand() * PANEL_W;
    const y = 298 + rand() * 34;
    const w = 8 + rand() * 26;
    ctx.fillStyle = i % 5 === 0 ? level.seaHi : "rgba(255,255,255,.28)";
    ctx.globalAlpha = 0.25 + rand() * 0.5;
    rr(ctx, x, y, w, 2.4, 1.2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon/sun glitter path
  for (let i = 0; i < 16; i++) {
    const y = 296 + i * 2.6;
    const w = 12 + rand() * 34;
    ctx.fillStyle = level.seaHi;
    ctx.globalAlpha = 0.5 - i * 0.02;
    rr(ctx, 516 - w / 2 + (rand() - 0.5) * 14, y, w, 2.2, 1.1);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  lighthouse(ctx, level, changed);
  sailboat(ctx, level, changed);
}

function lighthouse(ctx, level, changed) {
  const x = 52, base = 292;
  // rocky foot
  poly(ctx, [[x - 30, base], [x - 16, base - 16], [x + 18, base - 14], [x + 30, base]], "#232a4a");
  // striped tower, tall enough for its lamp to clear the rooftops
  for (let i = 0; i < 6; i++) {
    const y = base - 16 - i * 17;
    const wTop = 21 - i * 2.4, wBot = 23.4 - i * 2.4;
    poly(ctx, [[x - wBot / 2, y], [x + wBot / 2, y], [x + wTop / 2, y - 17], [x - wTop / 2, y - 17]],
      i % 2 ? "#e8e0cc" : "#c64b4b");
  }
  // gallery + lamp room
  rr(ctx, x - 15, base - 134, 30, 6, 2); ctx.fillStyle = "#232a4a"; ctx.fill();
  const lampOn = !changed("lighthouse");
  if (lampOn) {
    const beam = ctx.createLinearGradient(x, base - 142, x + 190, base - 172);
    beam.addColorStop(0, "rgba(255,233,176,.5)");
    beam.addColorStop(1, "rgba(255,233,176,0)");
    poly(ctx, [[x + 6, base - 148], [x + 196, base - 184], [x + 196, base - 136], [x + 6, base - 136]],
      beam);
    const halo = ctx.createRadialGradient(x, base - 142, 2, x, base - 142, 34);
    halo.addColorStop(0, "rgba(255,233,176,.85)");
    halo.addColorStop(1, "rgba(255,233,176,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(x - 36, base - 178, 72, 72);
  }
  rr(ctx, x - 9, base - 152, 18, 18, 2);
  ctx.fillStyle = lampOn ? "#ffe9b0" : "#3a4266"; ctx.fill();
  ctx.strokeStyle = "#232a4a"; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, x, base - 152, x, base - 134, "#232a4a", 2);
  poly(ctx, [[x - 13, base - 152], [x + 13, base - 152], [x, base - 168]], "#232a4a");
  circle(ctx, x, base - 170, 2.6, "#232a4a");
  // keeper's door + window
  rr(ctx, x - 5, base - 34, 10, 18, 4); ctx.fillStyle = "#33253f"; ctx.fill();
  circle(ctx, x, base - 52, 3.6, lampOn ? "#ffd98a" : "#3a4266");
}

function sailboat(ctx, level, changed) {
  const x = 502, waterY = 330;
  // hull peeking over the rooftops' right gap
  poly(ctx, [[x - 34, waterY], [x + 36, waterY], [x + 24, waterY + 13], [x - 22, waterY + 13]], "#7a4632");
  rr(ctx, x - 34, waterY - 4, 70, 6, 2); ctx.fillStyle = "#96684a"; ctx.fill();
  line(ctx, x, waterY - 4, x, 158, "#2c2138", 3.4);
  // mainsail with a stripe that may change colour
  poly(ctx, [[x + 3, 166], [x + 3, waterY - 12], [x + 40, waterY - 12]], "#f2e7cf");
  const stripe = changed("sail-stripe") ? "#3f9db8" : "#c64b4b";
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 3, 166); ctx.lineTo(x + 3, waterY - 12); ctx.lineTo(x + 40, waterY - 12);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(x, 192, 46, 16);
  ctx.fillRect(x, 228, 46, 12);
  ctx.restore();
  // jib
  poly(ctx, [[x - 3, 178], [x - 3, waterY - 12], [x - 34, waterY - 12]], "#e3d3ae");
  // pennant
  poly(ctx, [[x, 158], [x + 20, 163], [x, 169]], "#ffb84d");
  circle(ctx, x - 14, waterY + 4, 3, "#ffd98a");
  circle(ctx, x + 12, waterY + 4, 3, "#ffd98a");
}

// ------------------------------------------------------------- buildings
const BUILDINGS = [
  { x: 18, w: 128, top: 218, wall: "wallA", roof: "roof" },
  { x: 152, w: 118, top: 196, wall: "wallB", roof: "roofB" },
  { x: 276, w: 104, top: 232, wall: "wallC", roof: "roof" },
  { x: 386, w: 118, top: 204, wall: "wallD", roof: "roofB" },
  { x: 510, w: 84, top: 238, wall: "wallB", roof: "roof" },
];
const STREET_Y = 438;

function paintBuildings(ctx, level, changed, rand) {
  BUILDINGS.forEach((b, bi) => {
    // wall with a soft vertical shade
    const g = ctx.createLinearGradient(b.x, b.top, b.x, STREET_Y);
    g.addColorStop(0, level[b.wall]);
    g.addColorStop(1, shade(level[b.wall], -26));
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.top, b.w, STREET_Y - b.top);
    // brick hints
    ctx.fillStyle = "rgba(0,0,0,.13)";
    for (let i = 0; i < 26; i++) {
      const bx = b.x + 6 + rand() * (b.w - 22);
      const by = b.top + 10 + rand() * (STREET_Y - b.top - 26);
      ctx.fillRect(bx, by, 13, 3.4);
    }
    // timber beams
    ctx.fillStyle = "rgba(38,24,20,.55)";
    ctx.fillRect(b.x, b.top, 5, STREET_Y - b.top);
    ctx.fillRect(b.x + b.w - 5, b.top, 5, STREET_Y - b.top);
    ctx.fillRect(b.x, b.top + 62, b.w, 5);
    // roof: steep gable with tile rows
    const peak = b.top - 44 - (bi % 2) * 10;
    poly(ctx, [[b.x - 9, b.top + 4], [b.x + b.w / 2, peak], [b.x + b.w + 9, b.top + 4]], level[b.roof]);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.top + 4); ctx.lineTo(b.x + b.w / 2, peak); ctx.lineTo(b.x + b.w + 9, b.top + 4);
    ctx.closePath(); ctx.clip();
    ctx.strokeStyle = "rgba(0,0,0,.28)";
    ctx.lineWidth = 2;
    for (let y = peak + 12; y < b.top + 6; y += 11) {
      ctx.beginPath(); ctx.moveTo(b.x - 10, y); ctx.lineTo(b.x + b.w + 10, y); ctx.stroke();
    }
    ctx.restore();
    line(ctx, b.x - 9, b.top + 4, b.x + b.w / 2, peak, "rgba(255,220,170,.35)", 2.4);
    // attic round window
    circle(ctx, b.x + b.w / 2, b.top - 16, 9, "#2c2138");
    circle(ctx, b.x + b.w / 2, b.top - 16, 6.4, bi % 2 ? "#ffd98a" : "#8fb6d9");
    line(ctx, b.x + b.w / 2, b.top - 22, b.x + b.w / 2, b.top - 10, "#2c2138", 1.8);
  });

  chimney(ctx, level, changed);
  clockTower(ctx, level, changed);
  roofFlag(ctx, level, changed);
  windows(ctx, level, changed);
  shopFronts(ctx, level, changed);
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

function chimney(ctx, level, changed) {
  const x = 96, top = 176;
  ctx.fillStyle = "#6e4a3a";
  ctx.fillRect(x - 10, top, 20, 34);
  ctx.fillStyle = "#54382a";
  ctx.fillRect(x - 13, top - 6, 26, 8);
  // smoke curls — one picture puffs a third ring
  const puffs = changed("smoke") ? 2 : 3;
  for (let i = 0; i < puffs; i++) {
    const px = x + 4 + i * 13, py = top - 22 - i * 17, pr = 8 + i * 4.5;
    circle(ctx, px, py, pr, "rgba(232,228,240,.5)");
    circle(ctx, px - pr * 0.5, py + 3, pr * 0.65, "rgba(232,228,240,.4)");
  }
}

function clockTower(ctx, level, changed) {
  const x = 300, y = 196;
  // little dormer housing on the middle roof
  rr(ctx, x - 30, y - 34, 60, 62, 6); ctx.fillStyle = "#4d5f88"; ctx.fill();
  poly(ctx, [[x - 36, y - 32], [x, y - 58], [x + 36, y - 32]], "#33253f");
  circle(ctx, x, y - 60, 3, "#ffb84d");
  // clock face
  circle(ctx, x, y, 24, "#2c2138");
  circle(ctx, x, y, 20.5, "#f6ead2");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 15.5 : 17.5;
    line(ctx, x + Math.sin(a) * r1, y - Math.cos(a) * r1,
      x + Math.sin(a) * 19, y - Math.cos(a) * 19, "#4a3a2a", i % 3 === 0 ? 2.4 : 1.4);
  }
  // hands: 7:05 in one picture, 7:35 in the other (night market)
  const minute = changed("clock-hands") ? 35 : 5;
  const hourA = ((7 + minute / 60) / 12) * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(hourA) * 11, y - Math.cos(hourA) * 11, "#33253f", 3.6);
  line(ctx, x, y, x + Math.sin(minA) * 16.5, y - Math.cos(minA) * 16.5, "#33253f", 2.6);
  circle(ctx, x, y, 2.8, "#c64b4b");
}

function roofFlag(ctx, level, changed) {
  const x = 452, top = 128;
  line(ctx, x, 196, x, top, "#2c2138", 3);
  circle(ctx, x, top - 3, 3.4, "#ffb84d");
  const color = changed("flag-color") ? "#3f9db8" : "#e05a4e";
  ctx.beginPath();
  ctx.moveTo(x, top + 2);
  ctx.quadraticCurveTo(x + 17, top - 3, x + 34, top + 5);
  ctx.quadraticCurveTo(x + 17, top + 11, x, top + 18);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  circle(ctx, x + 13, top + 8, 4.2, "#ffe9b0");
}

function windows(ctx, level, changed) {
  // [x, y, lit, special]
  const wins = [
    [44, 246, 1], [96, 246, 0], [44, 312, 1],
    [228, 228, 1], [178, 292, 0], [238, 292, 1],
    [392, 238, 1, "window-dark"], [452, 238, 1], [392, 302, 0], [452, 302, 1],
    [532, 268, 1], [532, 322, 0],
    [196, 246, 1, "curtains"],
  ];
  wins.forEach(([x, y, lit, special]) => {
    const isLit = special === "window-dark" && changed("window-dark") ? 0 : lit;
    // frame + sill
    rr(ctx, x - 16, y - 21, 32, 42, 4);
    ctx.fillStyle = "#2c2138"; ctx.fill();
    if (isLit) {
      const g = ctx.createLinearGradient(x, y - 18, x, y + 18);
      g.addColorStop(0, "#ffe9b0");
      g.addColorStop(1, "#f7a94d");
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = "#2e3a5e";
    }
    rr(ctx, x - 12.5, y - 17.5, 25, 35, 3);
    ctx.fill();
    if (!isLit) {
      poly(ctx, [[x - 12, y + 14], [x + 2, y - 17], [x + 9, y - 17], [x - 5, y + 14]],
        "rgba(190,215,255,.22)");
    }
    if (special === "curtains") {
      const closed = changed("curtains");
      ctx.fillStyle = "#a83a5c";
      if (closed) {
        ctx.fillRect(x - 12.5, y - 17.5, 25, 35);
        ctx.fillStyle = "rgba(0,0,0,.22)";
        for (let i = -9; i <= 9; i += 6) ctx.fillRect(x + i, y - 17.5, 2.6, 35);
      } else {
        poly(ctx, [[x - 12.5, y - 17.5], [x - 3, y - 17.5], [x - 9, y + 17.5], [x - 12.5, y + 17.5]], "#a83a5c");
        poly(ctx, [[x + 12.5, y - 17.5], [x + 3, y - 17.5], [x + 9, y + 17.5], [x + 12.5, y + 17.5]], "#a83a5c");
      }
      ctx.fillStyle = "#7c2a44";
      ctx.fillRect(x - 12.5, y - 17.5, 25, 4);
    }
    line(ctx, x, y - 17.5, x, y + 17.5, "#2c2138", 2.4);
    line(ctx, x - 12.5, y, x + 12.5, y, "#2c2138", 2.4);
    ctx.fillStyle = "#3a2c22";
    ctx.fillRect(x - 19, y + 21, 38, 5);
    // tiny plant on some sills
    if ((x + y) % 3 === 0) {
      circle(ctx, x - 12, y + 16, 4.6, "#4e7d4a");
      circle(ctx, x - 8, y + 13, 3.6, "#5d9157");
      poly(ctx, [[x - 16, y + 18], [x - 6, y + 18], [x - 8, y + 24], [x - 14, y + 24]], "#b4623a");
    }
  });
}

function shopFronts(ctx, level, changed) {
  // ground-floor shopfronts: doors, big windows, awnings, signs
  const shops = [
    { x: 34, w: 96, door: "#5d3a4a", awn: ["#c64b4b", "#f2e7cf"] },
    { x: 168, w: 88, door: "#33506e", awn: ["#3f7d6b", "#f2e7cf"] },
    { x: 402, w: 88, door: "#6b4a2a", awn: ["#e8a13c", "#a83a5c"] },
    { x: 520, w: 62, door: "#4a3350", awn: ["#5d6bba", "#f2e7cf"] },
  ];
  shops.forEach((s, i) => {
    const top = 356;
    // recessed front
    ctx.fillStyle = "rgba(20,14,26,.45)";
    ctx.fillRect(s.x - 4, top, s.w + 8, STREET_Y - top);
    // glowing shop window
    const g = ctx.createLinearGradient(s.x, top + 14, s.x, STREET_Y - 6);
    g.addColorStop(0, "#ffdf9e");
    g.addColorStop(1, "#e88f3c");
    rr(ctx, s.x + 6, top + 16, s.w - 44, STREET_Y - top - 24, 4);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "#2c2138"; ctx.lineWidth = 3; ctx.stroke();
    // shelves with jars inside the glow
    ctx.fillStyle = "rgba(90,50,20,.75)";
    for (let shelf = 0; shelf < 2; shelf++) {
      const sy = top + 40 + shelf * 24;
      ctx.fillRect(s.x + 10, sy + 12, s.w - 52, 3);
      for (let j = 0; j < 4; j++) {
        const jx = s.x + 14 + j * ((s.w - 58) / 4);
        rr(ctx, jx, sy - 2 - (j % 2) * 4, 8, 14 + (j % 2) * 4, 2);
        ctx.fillStyle = ["rgba(168,58,92,.85)", "rgba(63,125,107,.85)",
          "rgba(63,93,184,.85)", "rgba(232,161,60,.9)"][(j + i) % 4];
        ctx.fill();
        ctx.fillStyle = "rgba(90,50,20,.75)";
      }
    }
    // door with round window + knob
    const dx = s.x + s.w - 32;
    rr(ctx, dx, top + 14, 28, STREET_Y - top - 14, 5);
    ctx.fillStyle = s.door; ctx.fill();
    ctx.strokeStyle = "#241a30"; ctx.lineWidth = 2.4; ctx.stroke();
    circle(ctx, dx + 14, top + 34, 7.5, "#ffe9b0");
    ctx.strokeStyle = "#241a30"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(dx + 14, top + 34, 7.5, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, dx + 23, top + 58, 2.6, "#ffb84d");
    // striped awning (one stall swaps its colours at night)
    let [a1, a2] = s.awn;
    if (i === 1 && changed("awning-swap")) [a1, a2] = ["#e8a13c", "#3f7d6b"];
    awning(ctx, s.x - 6, top - 2, s.w + 12, a1, a2);
  });

  teaSign(ctx, changed);
  hangingSign(ctx, changed);
  middleDoor(ctx, level);
}

function awning(ctx, x, y, w, c1, c2) {
  const stripes = 8, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? c2 : c1;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y - 16);
    ctx.lineTo(x + (i + 1) * sw, y - 16);
    ctx.lineTo(x + (i + 1) * sw + 3, y + 8);
    ctx.lineTo(x + i * sw + 3, y + 8);
    ctx.closePath();
    ctx.fill();
    // scalloped hem
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2 + 3, y + 8, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(x, y + 12, w + 6, 4);
}

function teaSign(ctx, changed) {
  // painted board over the first shop: TEA in one picture, SEA in the other
  const x = 128, y = 300;
  line(ctx, x - 34, y - 26, x - 34, y - 14, "#2c2138", 3);
  line(ctx, x + 34, y - 26, x + 34, y - 14, "#2c2138", 3);
  rr(ctx, x - 46, y - 16, 92, 34, 6);
  ctx.fillStyle = "#3a2c22"; ctx.fill();
  ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#ffe3ae";
  ctx.font = "800 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(changed("sign-word") ? "S E A" : "T E A", x, y + 2);
  circle(ctx, x - 38, y + 1, 3, "#ffb84d");
  circle(ctx, x + 38, y + 1, 3, "#ffb84d");
}

function hangingSign(ctx, changed) {
  // swinging bracket sign by the third shop: fish, or anchor at the festival
  const x = 470, y = 306;
  line(ctx, x - 6, y - 34, x + 30, y - 34, "#241a30", 4);
  line(ctx, x - 6, y - 34, x + 24, y - 16, "#241a30", 2.6);
  line(ctx, x + 8, y - 34, x + 8, y - 18, "#241a30", 2.4);
  line(ctx, x + 26, y - 34, x + 26, y - 18, "#241a30", 2.4);
  circle(ctx, x + 17, y + 2, 21, "#2e4a63");
  ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x + 17, y + 2, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ffe3ae";
  ctx.fillStyle = "#ffe3ae";
  ctx.lineWidth = 2.8;
  if (changed("sign-symbol")) {
    // anchor
    line(ctx, x + 17, y - 10, x + 17, y + 12, "#ffe3ae", 3);
    ctx.beginPath(); ctx.arc(x + 17, y - 12, 4, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x + 8, y - 4, x + 26, y - 4, "#ffe3ae", 2.8);
    ctx.beginPath();
    ctx.arc(x + 17, y + 4, 10, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    poly(ctx, [[x + 6, y + 9], [x + 12, y + 8], [x + 8, y + 15]], "#ffe3ae");
    poly(ctx, [[x + 28, y + 9], [x + 22, y + 8], [x + 26, y + 15]], "#ffe3ae");
  } else {
    // fish
    ellipse(ctx, x + 14, y + 2, 12, 6.4, "#ffe3ae");
    poly(ctx, [[x + 24, y + 2], [x + 32, y - 5], [x + 32, y + 9]], "#ffe3ae");
    circle(ctx, x + 8, y, 1.8, "#2e4a63");
    ctx.beginPath();
    ctx.arc(x + 15, y + 2, 6, -1.1, 1.1);
    ctx.strokeStyle = "#2e4a63"; ctx.lineWidth = 2; ctx.stroke();
  }
}

function middleDoor(ctx, level) {
  // arched doorway under the clock, with a lantern beside it
  const x = 328, top = 356;
  ctx.beginPath();
  ctx.moveTo(x - 24, STREET_Y);
  ctx.lineTo(x - 24, top + 26);
  ctx.arc(x, top + 26, 24, Math.PI, 0);
  ctx.lineTo(x + 24, STREET_Y);
  ctx.closePath();
  ctx.fillStyle = "#43304e";
  ctx.fill();
  ctx.strokeStyle = "#241a30"; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, x, top + 4, x, STREET_Y, "#241a30", 2.4);
  circle(ctx, x - 7, top + 52, 2.8, "#ffb84d");
  circle(ctx, x + 7, top + 52, 2.8, "#ffb84d");
  // wreath
  ctx.strokeStyle = "#4e7d4a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, top + 30, 10, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x - 8, top + 24, 2.6, "#e05a4e");
  circle(ctx, x + 9, top + 33, 2.6, "#e05a4e");
  circle(ctx, x, top + 40, 2.6, "#ffb84d");
  paperLantern(ctx, x + 42, top + 22, 11, "#ff8a5c", level);
  line(ctx, x + 42, top - 2, x + 42, top + 9, "#241a30", 2);
}

// ------------------------------------------------- lanterns & bunting
function paperLantern(ctx, x, y, r, color, level) {
  const halo = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  halo.addColorStop(0, level.glow + "0.55)");
  halo.addColorStop(1, level.glow + "0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.strokeStyle = "rgba(90,30,10,.45)";
  ctx.lineWidth = 1.3;
  [-0.5, 0, 0.5].forEach((k) => {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.4)) + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ellipse(ctx, x - r * 0.28, y - r * 0.34, r * 0.3, r * 0.42, "rgba(255,246,220,.75)");
  ctx.fillStyle = "#8a4b21";
  ctx.fillRect(x - r * 0.34, y - r - 3.4, r * 0.68, 4);
  ctx.fillRect(x - r * 0.34, y + r - 0.6, r * 0.68, 4);
  line(ctx, x, y + r + 3, x, y + r + 10, "#e06a2c", 2.2);
}

function paintStrings(ctx, level, changed) {
  // two catenary strings of paper lanterns across the street
  const strings = [
    { x1: -8, y1: 128, x2: 608, y2: 104, sag: 52, n: 9 },
    { x1: -8, y1: 168, x2: 608, y2: 150, sag: 44, n: 8 },
  ];
  const colors = ["#ff8a5c", "#ffb84d", "#ff6b8a", "#ffd98a", "#ff7a59"];
  strings.forEach((s, si) => {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.quadraticCurveTo(300, Math.max(s.y1, s.y2) + s.sag * 2, s.x2, s.y2);
    ctx.strokeStyle = "rgba(12,14,34,.8)";
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < s.n; i++) {
      const t = (i + 0.5) / s.n;
      const x = (1 - t) * (1 - t) * s.x1 + 2 * (1 - t) * t * 300 + t * t * s.x2;
      const y = (1 - t) * (1 - t) * s.y1 +
        2 * (1 - t) * t * (Math.max(s.y1, s.y2) + s.sag * 2) + t * t * s.y2;
      let color = colors[(i + si * 2) % colors.length];
      // the middle lantern of the top string turns teal at dawn
      if (si === 0 && i === 2 && changed("lantern-teal")) color = "#2fb8a6";
      line(ctx, x, y, x, y + 7, "rgba(12,14,34,.8)", 1.8);
      paperLantern(ctx, x, y + 19, si === 0 ? 13 : 11, color, level);
    }
  });

  // festival bunting under the strings: triangle flags, one colour flips
  if (level.id === "festival") {
    ctx.beginPath();
    ctx.moveTo(-6, 196);
    ctx.quadraticCurveTo(300, 262, 606, 188);
    ctx.strokeStyle = "rgba(12,14,34,.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const flagColors = ["#ff6b8a", "#ffb84d", "#2fb8a6", "#8be0d4", "#c792ff"];
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 300 + t * t * 606;
      const y = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 262 + t * t * 188;
      let color = flagColors[i % flagColors.length];
      if (i === 7 && changed("bunting")) color = "#f2e7cf";
      poly(ctx, [[x - 11, y], [x + 11, y - 1], [x, y + 22]], color);
    }
  }
}

// ------------------------------------------------------------ foreground
function paintStreet(ctx, level, changed, rand) {
  // cobbled street then wooden dock boards
  const g = ctx.createLinearGradient(0, STREET_Y, 0, PANEL_H);
  g.addColorStop(0, shade(level.dock, 14));
  g.addColorStop(1, level.dockDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, STREET_Y, PANEL_W, PANEL_H - STREET_Y);
  ctx.fillStyle = "rgba(255,220,170,.16)";
  ctx.fillRect(0, STREET_Y, PANEL_W, 3);
  // planks
  ctx.strokeStyle = "rgba(0,0,0,.32)";
  ctx.lineWidth = 2;
  for (let y = STREET_Y + 22; y < PANEL_H; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const x = rand() * PANEL_W;
    const y = STREET_Y + 12 + Math.floor(rand() * 5) * 24;
    line(ctx, x, y, x, y + 22, "rgba(0,0,0,.3)", 2);
  }
  // warm light pools under the shopfronts
  [80, 212, 446, 552].forEach((x) => {
    const pool = ctx.createRadialGradient(x, STREET_Y + 26, 6, x, STREET_Y + 26, 86);
    pool.addColorStop(0, level.glow + "0.34)");
    pool.addColorStop(1, level.glow + "0)");
    ctx.fillStyle = pool;
    ctx.fillRect(x - 90, STREET_Y - 8, 180, 96);
  });

  puddle(ctx, level, changed);
  flowerPots(ctx, changed);
  menuBoard(ctx, changed);
  fishBasket(ctx, changed);
  catOnCrate(ctx, changed);
  crateStack(ctx, changed);
  barrel(ctx, changed);
  marketGoer(ctx, changed);
  parasol(ctx, changed);
  bollardsAndRope(ctx);
}

function puddle(ctx, level, changed) {
  const x = 430, y = 524;
  ellipse(ctx, x, y, 62, 15, "rgba(24,34,66,.85)");
  ellipse(ctx, x, y - 2, 54, 11.5, "rgba(70,100,160,.5)");
  // reflected lantern: orange, or teal at the festival
  const color = changed("puddle") ? "#2fb8a6" : "#ff9a4d";
  for (let i = 0; i < 5; i++) {
    const w = 30 - i * 4.6;
    ctx.globalAlpha = 0.75 - i * 0.12;
    ctx.fillStyle = color;
    rr(ctx, x - w / 2 + (i % 2 ? 3 : -3), y - 8 + i * 4.4, w, 2.8, 1.4);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, x - 38, y + 3, 12, 3, "rgba(255,255,255,.35)");
}

function flowerPots(ctx, changed) {
  const pots = [[214, 462], [238, 448], [262, 462]];
  const petal = changed("flowers") ? "#c792ff" : "#ff6b8a";
  pots.forEach(([x, y], pi) => {
    poly(ctx, [[x - 13, y], [x + 13, y], [x + 9, y + 22], [x - 9, y + 22]], "#b4623a");
    ctx.fillStyle = "#96502c";
    ctx.fillRect(x - 14.5, y - 5, 29, 7);
    circle(ctx, x - 8, y - 12, 8, "#4e7d4a");
    circle(ctx, x + 8, y - 12, 8, "#557f4e");
    circle(ctx, x, y - 18, 9, "#5d9157");
    const blooms = [[-9, -16], [2, -22], [10, -14], [-2, -12]];
    blooms.forEach(([bx, by], bi) => {
      const c = pi === 1 ? petal : (bi % 2 ? "#ffb84d" : "#ff8a5c");
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, x + bx + Math.cos(a) * 3.4, y + by + Math.sin(a) * 3.4, 2.9, c);
      }
      circle(ctx, x + bx, y + by, 2.2, "#ffe9b0");
    });
  });
}

function menuBoard(ctx, changed) {
  const x = 410, y = 452;
  // A-frame chalkboard
  poly(ctx, [[x - 24, y + 40], [x - 16, y - 26], [x + 16, y - 26], [x + 24, y + 40]], "#5b4030");
  poly(ctx, [[x - 18, y + 34], [x - 12, y - 20], [x + 12, y - 20], [x + 18, y + 34]], "#26343a");
  ctx.strokeStyle = "rgba(246,234,210,.9)";
  ctx.lineWidth = 2.2;
  if (changed("menu-board")) {
    // chalk fish
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 6, 11, 5.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    poly(ctx, [[x + 8, y - 6], [x + 15, y - 11], [x + 15, y - 1]], "rgba(246,234,210,.9)");
    circle(ctx, x - 7, y - 8, 1.6, "#f6ead2");
  } else {
    // chalk teacup with steam
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 12);
    ctx.lineTo(x + 9, y - 12);
    ctx.quadraticCurveTo(x + 8, y + 2, x - 1, y + 2);
    ctx.quadraticCurveTo(x - 10, y + 2, x - 11, y - 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 12, y - 7, 4.6, -1.2, 1.2);
    ctx.stroke();
    line(ctx, x - 13, y + 7, x + 11, y + 7, "rgba(246,234,210,.9)", 2.2);
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 16);
    ctx.quadraticCurveTo(x - 8, y - 21, x - 5, y - 25);
    ctx.moveTo(x + 3, y - 16);
    ctx.quadraticCurveTo(x, y - 21, x + 3, y - 25);
    ctx.stroke();
  }
  // chalk lines of "writing"
  ctx.fillStyle = "rgba(246,234,210,.65)";
  [[-12, 14, 24], [-10, 21, 19], [-12, 28, 22]].forEach(([ox, oy, w]) => {
    rr(ctx, x + ox, y + oy, w, 3, 1.5);
    ctx.fill();
  });
}

function fishBasket(ctx, changed) {
  const x = 128, y = 500;
  // woven basket
  poly(ctx, [[x - 34, y - 6], [x + 34, y - 6], [x + 26, y + 30], [x - 26, y + 30]], "#a87c4a");
  ctx.strokeStyle = "rgba(90,58,28,.65)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    const yy = y + 2 + i * 8;
    line(ctx, x - 32 + i * 1.6, yy, x + 32 - i * 1.6, yy, "rgba(90,58,28,.65)", 2.2);
  }
  for (let i = -3; i <= 3; i++) {
    line(ctx, x + i * 9, y - 6, x + i * 7.4, y + 30, "rgba(90,58,28,.45)", 2);
  }
  ctx.fillStyle = "#8a6538";
  ctx.fillRect(x - 36, y - 11, 72, 7);
  // silvery fish tails poking out — three, or two at the festival
  const tails = changed("fish-basket") ? [-16, 14] : [-16, 0, 14];
  tails.forEach((ox, i) => {
    const tilt = (i - 1) * 0.35;
    ctx.save();
    ctx.translate(x + ox, y - 10);
    ctx.rotate(tilt);
    ellipse(ctx, 0, -8, 6.4, 13, "#b9c9d9");
    poly(ctx, [[0, -18], [-8, -30], [0, -25], [8, -30]], "#8fb0c9");
    ctx.strokeStyle = "rgba(70,100,130,.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -8, 4.6, 0.4, 2.6); ctx.stroke();
    ctx.restore();
  });
  // ice sparkle
  circle(ctx, x - 24, y - 8, 2.4, "rgba(255,255,255,.9)");
  circle(ctx, x + 24, y - 9, 2, "rgba(255,255,255,.8)");
}

function catOnCrate(ctx, changed) {
  const x = 86, y = 478;
  // crate the cat sits on
  crate(ctx, x - 34, y + 18, 68, 44);
  // body, sitting upright
  ellipse(ctx, x, y + 2, 17, 19, "#3a3348");
  ellipse(ctx, x, y + 8, 10.5, 12.5, "#574e6e");
  circle(ctx, x, y - 22, 13.5, "#3a3348");
  // ears
  poly(ctx, [[x - 12, y - 30], [x - 13, y - 43], [x - 3, y - 34]], "#3a3348");
  poly(ctx, [[x + 12, y - 30], [x + 13, y - 43], [x + 3, y - 34]], "#3a3348");
  poly(ctx, [[x - 10.5, y - 32], [x - 11, y - 39], [x - 5.5, y - 34]], "#ff9db0");
  poly(ctx, [[x + 10.5, y - 32], [x + 11, y - 39], [x + 5.5, y - 34]], "#ff9db0");
  // sleepy eyes + nose + whiskers
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x - 5.5, y - 23, 3.2, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 5.5, y - 23, 3.2, 0.25, Math.PI - 0.25); ctx.stroke();
  poly(ctx, [[x - 2, y - 17.5], [x + 2, y - 17.5], [x, y - 15]], "#ff9db0");
  ctx.strokeStyle = "rgba(246,234,210,.75)";
  ctx.lineWidth = 1.3;
  [-1, 1].forEach((s) => {
    line(ctx, x + s * 6, y - 16, x + s * 17, y - 18, "rgba(246,234,210,.75)", 1.3);
    line(ctx, x + s * 6, y - 14, x + s * 16, y - 12, "rgba(246,234,210,.75)", 1.3);
  });
  // front paws
  ellipse(ctx, x - 8, y + 19, 6, 4, "#3a3348");
  ellipse(ctx, x + 8, y + 19, 6, 4, "#3a3348");
  // tail: curled round the paws, or raised high with a pale tip
  ctx.strokeStyle = "#3a3348";
  ctx.lineCap = "round";
  if (changed("cat-tail")) {
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 14);
    ctx.quadraticCurveTo(x + 34, y + 2, x + 30, y - 30);
    ctx.stroke();
    circle(ctx, x + 30, y - 32, 5.4, "#f2e7cf");
  } else {
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 12);
    ctx.quadraticCurveTo(x + 30, y + 24, x + 8, y + 26);
    ctx.quadraticCurveTo(x - 12, y + 27, x - 19, y + 21);
    ctx.stroke();
    circle(ctx, x - 20, y + 20, 4.8, "#f2e7cf");
  }
  // collar bell
  ctx.strokeStyle = "#c64b4b";
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y - 12, 9.5, 0.5, Math.PI - 0.5); ctx.stroke();
  circle(ctx, x, y - 3.5, 3.4, "#ffb84d");
}

function crate(ctx, x, y, w, h) {
  ctx.fillStyle = "#8a6538";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#a87c4a";
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  ctx.strokeStyle = "#6e4f28";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 3, y + 3, x + w - 3, y + h - 3, "rgba(110,79,40,.8)", 3.4);
  line(ctx, x + w - 3, y + 3, x + 3, y + h - 3, "rgba(110,79,40,.8)", 3.4);
}

function crateStack(ctx, changed) {
  const x = 492, ground = 528;
  crate(ctx, x - 36, ground - 42, 72, 42);
  crate(ctx, x - 30, ground - 80, 60, 38);
  if (!changed("crates")) {
    crate(ctx, x - 22, ground - 112, 46, 32);
    // apples in the top crate
    [[-12, -116], [0, -120], [12, -116], [-6, -112], [7, -112]].forEach(([ox, oy]) => {
      circle(ctx, x + ox, ground + oy, 6.4, "#c64b4b");
      circle(ctx, x + ox - 2, ground + oy - 2, 2, "rgba(255,255,255,.55)");
      line(ctx, x + ox, ground + oy - 6, x + ox + 2, ground + oy - 10, "#4e7d4a", 1.8);
    });
  } else {
    // instead: a folded blanket where the top crate was
    rr(ctx, x - 26, ground - 96, 52, 16, 6);
    ctx.fillStyle = "#3f7d6b"; ctx.fill();
    ctx.fillStyle = "#2fb8a6";
    ctx.fillRect(x - 26, ground - 90, 52, 4);
  }
}

function barrel(ctx, changed) {
  const x = 540, y = 492;
  ctx.beginPath();
  ctx.moveTo(x - 21, y - 34);
  ctx.quadraticCurveTo(x - 27, y, x - 21, y + 36);
  ctx.lineTo(x + 21, y + 36);
  ctx.quadraticCurveTo(x + 27, y, x + 21, y - 34);
  ctx.closePath();
  ctx.fillStyle = "#7a5636";
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(70,45,20,.6)";
  ctx.lineWidth = 2;
  [-13, -6.5, 0, 6.5, 13].forEach((ox) => {
    ctx.beginPath();
    ctx.moveTo(x + ox * 0.9, y - 36);
    ctx.quadraticCurveTo(x + ox * 1.25, y, x + ox * 0.9, y + 38);
    ctx.stroke();
  });
  ctx.restore();
  ellipse(ctx, x, y - 34, 21, 6, "#96684a");
  ellipse(ctx, x, y - 34, 15, 4, "#7a5636");
  // iron hoops: three, or two on market night
  const hoops = changed("barrel-hoops") ? [-20, 22] : [-20, 2, 22];
  hoops.forEach((oy) => {
    ctx.strokeStyle = "#3a3f52";
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.ellipse(x, y + oy, 25.5 - Math.abs(oy) * 0.12, 5.4, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
  });
  // a mug left on top
  rr(ctx, x - 6, y - 50, 13, 14, 2.5);
  ctx.fillStyle = "#c64b4b"; ctx.fill();
  ctx.strokeStyle = "#c64b4b"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x + 9, y - 43, 4.6, -1.2, 1.2); ctx.stroke();
  ellipse(ctx, x + 0.5, y - 50, 6.5, 2.2, "#f6ead2");
}

function marketGoer(ctx, changed) {
  const x = 318, ground = 516;
  // long coat figure with a shopping basket
  ellipse(ctx, x, ground + 4, 26, 6, "rgba(0,0,0,.35)");
  poly(ctx, [[x - 15, ground], [x - 10, ground - 62], [x + 10, ground - 62], [x + 16, ground]], "#4a5d8a");
  poly(ctx, [[x - 15, ground], [x - 10, ground - 62], [x - 2, ground - 62], [x - 4, ground]], "#3d4e75");
  // scarf
  rr(ctx, x - 10, ground - 70, 20, 9, 4);
  ctx.fillStyle = "#e8a13c"; ctx.fill();
  poly(ctx, [[x + 4, ground - 62], [x + 13, ground - 62], [x + 11, ground - 40], [x + 5, ground - 42]], "#e8a13c");
  // head + hair bun
  circle(ctx, x, ground - 82, 11.5, "#e8b48c");
  ctx.beginPath();
  ctx.arc(x, ground - 84, 11.5, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fillStyle = "#4a2f22";
  ctx.fill();
  circle(ctx, x + 10, ground - 92, 5, "#4a2f22");
  circle(ctx, x - 4, ground - 81, 1.5, "#33253f");
  circle(ctx, x + 4.5, ground - 81, 1.5, "#33253f");
  ctx.strokeStyle = "#a85a44"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, ground - 76, 4, 0.3, Math.PI - 0.3); ctx.stroke();
  circle(ctx, x - 8, ground - 76, 2.6, "rgba(255,140,140,.6)");
  circle(ctx, x + 8, ground - 76, 2.6, "rgba(255,140,140,.6)");
  // hat: mustard in one picture, plum at the festival
  const hat = changed("hat-color") ? "#a83a5c" : "#e8c33c";
  ellipse(ctx, x, ground - 92, 19, 5, hat);
  ctx.beginPath();
  ctx.arc(x, ground - 92, 11, Math.PI, 0);
  ctx.fillStyle = hat;
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.25)";
  ctx.fillRect(x - 11, ground - 95, 22, 3.4);
  circle(ctx, x + 12, ground - 94, 3.4, "#ff6b8a");
  // arm + basket of bread
  line(ctx, x + 11, ground - 54, x + 26, ground - 34, "#4a5d8a", 8);
  circle(ctx, x + 27, ground - 33, 4.4, "#e8b48c");
  poly(ctx, [[x + 14, ground - 30], [x + 42, ground - 30], [x + 37, ground - 8], [x + 19, ground - 8]], "#a87c4a");
  ctx.strokeStyle = "#6e4f28"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + 28, ground - 30, 12, Math.PI, 0); ctx.stroke();
  ellipse(ctx, x + 23, ground - 33, 8, 5, "#e0aa62", -0.4);
  ellipse(ctx, x + 33, ground - 34, 8, 5, "#c98f45", 0.35);
  // boots
  ctx.fillStyle = "#33253f";
  rr(ctx, x - 13, ground - 2, 11, 6, 2.5); ctx.fill();
  rr(ctx, x + 3, ground - 2, 11, 6, 2.5); ctx.fill();
}

function parasol(ctx, changed) {
  const x = 548, y = 392;
  line(ctx, x + 16, y + 66, x, y - 6, "#5b4030", 4);
  const c1 = changed("parasol") ? "#2fb8a6" : "#ff6b8a";
  const c2 = "#f6ead2";
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.arc(x, y - 6, 52, a1, a2);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? c2 : c1;
    ctx.fill();
    // scallop
    const mx = x + Math.cos((a1 + a2) / 2) * 52;
    const my = y - 6 + Math.sin((a1 + a2) / 2) * 52;
    circle(ctx, mx, my, 7.5, i % 2 ? c2 : c1);
  }
  circle(ctx, x, y - 62, 4.4, "#ffb84d");
  line(ctx, x, y - 58, x, y - 50, "#5b4030", 3);
}

function bollardsAndRope(ctx) {
  [176, 288, 468].forEach((x) => {
    rr(ctx, x - 7, 532, 14, 26, 5);
    ctx.fillStyle = "#2c334e"; ctx.fill();
    ctx.fillStyle = "#ffb84d";
    ctx.fillRect(x - 7, 538, 14, 4);
    ellipse(ctx, x, 532, 7, 3.4, "#3d4a7d");
  });
  ctx.strokeStyle = "rgba(220,190,150,.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(176, 540);
  ctx.quadraticCurveTo(232, 556, 288, 540);
  ctx.moveTo(288, 540);
  ctx.quadraticCurveTo(378, 560, 468, 540);
  ctx.stroke();
}

// ------------------------------------------------------------- entry point
export function paintPanel(ctx, level, variant) {
  const ids = new Set(level.diffs.map((d) => d.id));
  const changed = (id) => variant === 1 && ids.has(id);
  const rand = seeded(level.seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  paintSky(ctx, level, changed, rand);
  paintHarbor(ctx, level, changed, rand);
  paintBuildings(ctx, level, changed, rand);
  paintStrings(ctx, level, changed);
  paintStreet(ctx, level, changed, rand);
  // gentle vignette so the two pictures feel like lit postcards
  const v = ctx.createRadialGradient(300, 280, 240, 300, 280, 460);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(5,6,20,.34)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}
