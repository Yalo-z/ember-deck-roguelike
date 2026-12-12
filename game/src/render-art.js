// Canvas art for Emberfall: palette, card faces, enemy sprites, icons.
// Everything is drawn with a small canvas subset (rects, paths, arcs,
// lines, text) so the game needs no image assets at all.

export const PAL = {
  ink: "#17101f", panel: "#241832", panel2: "#2f2044", line: "#5a4370",
  parchment: "#f3e5c3", parchment2: "#e6d2a4", text: "#f7ecd2", dim: "#c9b8a3",
  ember: "#ff8c42", flame: "#ffb703", red: "#e63946", blood: "#b02334",
  teal: "#7fd1c0", block: "#9fd8e8", gold: "#ffd166", green: "#8be08b",
  violet: "#b388eb", pink: "#ef7aa8",
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

export function poly(ctx, points, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function circle(ctx, x, y, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke) {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
  }
  poly(ctx, pts, fill, stroke);
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align = "center", bold = true, serif = false) {
  ctx.font = `${bold ? "bold " : ""}${size}px ${serif ? "Georgia, 'Times New Roman', serif" : "'Segoe UI', Arial, sans-serif"}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Layered night sky, the Ashen Stair silhouette, drifting embers.
export function drawBackdrop(ctx, w, h, groundY) {
  const bands = ["#120b1e", "#1a1029", "#241536", "#2e1a3a", "#3a1f38"];
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, (h / bands.length) * i, w, h / bands.length + 1);
  });
  circle(ctx, w - 170, 105, 46, "#f3e5c3");
  circle(ctx, w - 192, 92, 40, "#241536");
  // Distant towers and the great stair climbing to the right.
  ctx.fillStyle = "#1d1230";
  for (let i = 0; i < 9; i++) {
    const tw = 60 + hash(i) * 70;
    const th = 130 + hash(i + 20) * 220;
    ctx.fillRect(i * 150 - 30, groundY - th, tw, th);
    poly(ctx, [[i * 150 - 36, groundY - th], [i * 150 - 30 + tw / 2, groundY - th - 34], [i * 150 - 24 + tw, groundY - th]], "#1d1230");
  }
  ctx.fillStyle = "#2a1838";
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(560 + i * 62, groundY - 26 - i * 30, 62, 26 + i * 30);
  }
  // Lit windows.
  ctx.fillStyle = PAL.flame;
  for (let i = 0; i < 46; i++) {
    if (hash(i + 90) < 0.45) continue;
    ctx.globalAlpha = 0.35 + hash(i + 40) * 0.6;
    ctx.fillRect(hash(i) * w, 120 + hash(i + 7) * (groundY - 200), 5, 7);
  }
  ctx.globalAlpha = 1;
  // Ground.
  ctx.fillStyle = "#20142c";
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = "#31204a";
  ctx.fillRect(0, groundY, w, 5);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = hash(i + 3) < 0.5 ? "#2a1a3e" : "#3a2650";
    ctx.fillRect(hash(i + 11) * w, groundY + 14 + hash(i + 5) * (h - groundY - 30), 26 + hash(i) * 40, 4);
  }
  // Drifting embers.
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.25 + hash(i + 60) * 0.7;
    circle(ctx, hash(i + 31) * w, 60 + hash(i + 17) * (groundY - 60), 1.6 + hash(i) * 2.2, hash(i) < 0.6 ? PAL.ember : PAL.flame);
  }
  ctx.globalAlpha = 1;
}

// Small pictograms used for intents, map nodes, relics and card art.
export function drawIcon(ctx, kind, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === "sword" || kind === "jab" || kind === "shard" || kind === "dart" || kind === "trip") {
    poly(ctx, [[-r * 0.7, r * 0.7], [r * 0.55, -r * 0.55], [r * 0.85, -r * 0.85], [r * 0.75, -r * 0.25], [-r * 0.4, r * 0.85]], color);
    line(ctx, -r * 0.85, r * 0.35, -r * 0.35, r * 0.85, PAL.gold, r * 0.22);
  } else if (kind === "shield" || kind === "guard" || kind === "screen" || kind === "brace" || kind === "aegis" || kind === "mantle" || kind === "cloak" || kind === "veil") {
    poly(ctx, [[0, -r], [r * 0.8, -r * 0.7], [r * 0.8, r * 0.15], [0, r], [-r * 0.8, r * 0.15], [-r * 0.8, -r * 0.7]], color, PAL.ink, 2);
    poly(ctx, [[0, -r * 0.7], [r * 0.5, -r * 0.5], [r * 0.5, r * 0.1], [0, r * 0.65], [-r * 0.5, r * 0.1], [-r * 0.5, -r * 0.5]], "rgba(255,255,255,0.25)");
  } else if (kind === "flame" || kind === "spark" || kind === "stoke" || kind === "heart" || kind === "detonate" || kind === "grand" || kind === "pyre" || kind === "last" || kind === "brand" || kind === "coal" || kind === "kilnheart" || kind === "sweep" || kind === "chain") {
    poly(ctx, [[0, -r], [r * 0.55, -r * 0.25], [r * 0.75, r * 0.35], [r * 0.4, r * 0.9], [-r * 0.4, r * 0.9], [-r * 0.75, r * 0.35], [-r * 0.45, -r * 0.3]], color);
    poly(ctx, [[0, -r * 0.25], [r * 0.35, r * 0.25], [r * 0.2, r * 0.8], [-r * 0.2, r * 0.8], [-r * 0.35, r * 0.25]], PAL.flame);
    circle(ctx, 0, r * 0.55, r * 0.18, "#fff3d6");
  } else if (kind === "bellows" || kind === "double" || kind === "perfect") {
    poly(ctx, [[-r * 0.8, -r * 0.6], [r * 0.4, -r * 0.9], [r * 0.4, r * 0.9], [-r * 0.8, r * 0.6]], color, PAL.ink, 2);
    line(ctx, r * 0.4, -r * 0.5, r * 0.95, -r * 0.5, PAL.gold, r * 0.18);
    line(ctx, r * 0.4, 0, r * 0.95, 0, PAL.gold, r * 0.18);
    line(ctx, r * 0.4, r * 0.5, r * 0.95, r * 0.5, PAL.gold, r * 0.18);
  } else if (kind === "eye" || kind === "hymn") {
    ellipse(ctx, 0, 0, r, r * 0.55, "#ffffff", PAL.ink);
    circle(ctx, 0, 0, r * 0.34, color);
    circle(ctx, 0, 0, r * 0.15, PAL.ink);
  } else if (kind === "coin") {
    circle(ctx, 0, 0, r * 0.85, PAL.gold, "#b8860b", 3);
    text(ctx, "G", 0, 1, r * 0.95, "#8a5a00");
  } else if (kind === "skull" || kind === "elite") {
    circle(ctx, 0, -r * 0.15, r * 0.72, "#efe6d0", PAL.ink, 2);
    ctx.fillStyle = "#efe6d0"; ctx.fillRect(-r * 0.4, r * 0.35, r * 0.8, r * 0.45);
    circle(ctx, -r * 0.3, -r * 0.15, r * 0.18, PAL.ink);
    circle(ctx, r * 0.3, -r * 0.15, r * 0.18, PAL.ink);
    poly(ctx, [[0, r * 0.05], [r * 0.14, r * 0.32], [-r * 0.14, r * 0.32]], PAL.ink);
  } else if (kind === "crown" || kind === "boss") {
    poly(ctx, [[-r * 0.9, r * 0.7], [-r * 0.9, -r * 0.5], [-r * 0.35, r * 0.05], [0, -r * 0.85], [r * 0.35, r * 0.05], [r * 0.9, -r * 0.5], [r * 0.9, r * 0.7]], PAL.gold, "#8a5a00", 2);
    circle(ctx, 0, r * 0.35, r * 0.16, PAL.red);
  } else if (kind === "feather" || kind === "phoenix") {
    poly(ctx, [[r * 0.7, -r], [r * 0.85, r * 0.1], [r * 0.1, r * 0.85], [-r * 0.55, r * 0.95], [-r * 0.2, r * 0.1], [r * 0.25, -r * 0.7]], color);
    line(ctx, -r * 0.5, r * 0.9, r * 0.65, -r * 0.9, "#fff3d6", 2.5);
  } else if (kind === "hourglass" || kind === "recycle") {
    poly(ctx, [[-r * 0.6, -r * 0.9], [r * 0.6, -r * 0.9], [r * 0.12, 0], [r * 0.6, r * 0.9], [-r * 0.6, r * 0.9], [-r * 0.12, 0]], color, PAL.ink, 2);
    line(ctx, -r * 0.75, -r * 0.95, r * 0.75, -r * 0.95, PAL.gold, 4);
    line(ctx, -r * 0.75, r * 0.95, r * 0.75, r * 0.95, PAL.gold, 4);
  } else if (kind === "pearl" || kind === "charm") {
    circle(ctx, 0, 0, r * 0.7, color, PAL.ink, 2);
    circle(ctx, -r * 0.25, -r * 0.25, r * 0.2, "#ffffff");
  } else if (kind === "camp" || kind === "rest") {
    line(ctx, -r * 0.8, r * 0.8, r * 0.8, r * 0.45, "#8a5a33", r * 0.22);
    line(ctx, r * 0.8, r * 0.8, -r * 0.8, r * 0.45, "#6e4525", r * 0.22);
    poly(ctx, [[0, -r], [r * 0.5, r * 0.1], [r * 0.3, r * 0.55], [-r * 0.3, r * 0.55], [-r * 0.5, r * 0.1]], PAL.ember);
    poly(ctx, [[0, -r * 0.35], [r * 0.25, r * 0.2], [-r * 0.25, r * 0.2]], PAL.flame);
  } else if (kind === "shop") {
    poly(ctx, [[-r * 0.7, -r * 0.2], [r * 0.7, -r * 0.2], [r * 0.55, r * 0.9], [-r * 0.55, r * 0.9]], color, PAL.ink, 2);
    ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.42, Math.PI, Math.PI * 2);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = r * 0.16; ctx.stroke();
    circle(ctx, 0, r * 0.35, r * 0.2, PAL.gold);
  } else if (kind === "chest" || kind === "treasure") {
    ctx.fillStyle = "#8a5a33"; ctx.fillRect(-r * 0.9, -r * 0.25, r * 1.8, r * 1.05);
    ctx.fillStyle = "#a06a3a"; ctx.fillRect(-r * 0.9, -r * 0.75, r * 1.8, r * 0.55);
    ctx.fillStyle = PAL.gold; ctx.fillRect(-r * 0.16, -r * 0.75, r * 0.32, r * 1.55);
    circle(ctx, 0, r * 0.05, r * 0.2, "#8a5a00");
  } else if (kind === "omen" || kind === "event") {
    text(ctx, "?", 0, 2, r * 1.9, color, "center", true, true);
  } else if (kind === "buff" || kind === "strength") {
    poly(ctx, [[0, -r], [r * 0.7, -r * 0.1], [r * 0.3, -r * 0.1], [r * 0.3, r * 0.9], [-r * 0.3, r * 0.9], [-r * 0.3, -r * 0.1], [-r * 0.7, -r * 0.1]], color);
  } else if (kind === "debuff" || kind === "weak") {
    poly(ctx, [[0, r], [r * 0.7, r * 0.1], [r * 0.3, r * 0.1], [r * 0.3, -r * 0.9], [-r * 0.3, -r * 0.9], [-r * 0.3, r * 0.1], [-r * 0.7, r * 0.1]], color);
  } else if (kind === "charge") {
    text(ctx, "!", 0, 2, r * 1.9, color);
  } else if (kind === "battle") {
    drawIcon(ctx, "sword", -r * 0.25, 0, r * 0.8, color);
    ctx.save(); ctx.translate(r * 0.5, 0);
    poly(ctx, [[r * 0.45, r * 0.55], [-r * 0.5, -r * 0.45], [-r * 0.75, -r * 0.7], [-r * 0.65, -r * 0.15], [r * 0.25, r * 0.7]], "#d8cfc0");
    ctx.restore();
  } else {
    circle(ctx, 0, 0, r * 0.6, color);
  }
  ctx.restore();
}

const RARITY_COLOR = { Starter: "#8d7b68", Common: "#7a9e7e", Uncommon: "#4a90c4", Rare: "#c99700" };
const TYPE_COLOR = { Attack: "#b02334", Skill: "#2a6f77", Power: "#6c3483" };

// One card face. opts: { dim, glow, keyHint }
export function drawCard(ctx, x, y, w, h, def, upgraded, opts = {}) {
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  // Drop shadow + frame.
  rr(ctx, x + 4, y + 6, w, h, 12);
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = PAL.parchment; ctx.fill();
  ctx.strokeStyle = opts.glow ? PAL.flame : RARITY_COLOR[def.rarity];
  ctx.lineWidth = opts.glow ? 5 : 4; ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 9);
  ctx.strokeStyle = "rgba(90,60,30,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();

  // Name banner.
  const nameLen = def.name.length + (upgraded ? 2 : 0);
  const nameSize = nameLen >= 15 ? w * 0.078 : nameLen >= 12 ? w * 0.09 : w * 0.105;
  text(ctx, def.name + (upgraded ? " +" : ""), x + w / 2 + w * 0.1, y + h * 0.075, nameSize, upgraded ? "#8a5a00" : "#33241a", "center", true, true);

  // Art window.
  const ax = x + w * 0.09, ay = y + h * 0.13, aw = w * 0.82, ah = h * 0.34;
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.fillStyle = TYPE_COLOR[def.type]; ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(ax, ay, aw, ah * 0.32);
  ctx.restore();
  // Little scene: hills + motif.
  poly(ctx, [[ax, ay + ah], [ax + aw * 0.3, ay + ah * 0.55], [ax + aw * 0.55, ay + ah], ], "rgba(0,0,0,0.28)");
  poly(ctx, [[ax + aw * 0.45, ay + ah], [ax + aw * 0.75, ay + ah * 0.45], [ax + aw, ay + ah]], "rgba(0,0,0,0.35)");
  drawIcon(ctx, def.art, x + w / 2, ay + ah / 2, Math.min(aw, ah) * 0.36, def.type === "Attack" ? "#ffd166" : "#ffffff");
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.strokeStyle = "rgba(51,36,26,0.6)"; ctx.lineWidth = 2; ctx.stroke();

  // Type ribbon.
  const rw = w * 0.52;
  rr(ctx, x + w / 2 - rw / 2, ay + ah - h * 0.028, rw, h * 0.062, 6);
  ctx.fillStyle = TYPE_COLOR[def.type]; ctx.fill();
  ctx.strokeStyle = PAL.parchment; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, def.type.toUpperCase(), x + w / 2, ay + ah + h * 0.004, w * 0.085, "#ffffff");

  // Effect lines.
  const lineSize = w * 0.09;
  def.lines.forEach((ln, i) => {
    const emph = ln === "POWER" || ln === "RETAIN" || ln === "Exhaust.";
    text(ctx, ln, x + w / 2, y + h * 0.585 + i * lineSize * 1.32, lineSize, emph ? TYPE_COLOR[def.type] : "#33241a");
  });

  // Rarity footer.
  text(ctx, def.rarity, x + w / 2, y + h * 0.955, w * 0.078, RARITY_COLOR[def.rarity]);

  // Cost orb, top-left, overlapping the frame.
  circle(ctx, x + w * 0.11, y + h * 0.075, w * 0.11, PAL.ember, "#7a2e0e", 3);
  circle(ctx, x + w * 0.075, y + h * 0.045, w * 0.035, "rgba(255,255,255,0.75)");
  text(ctx, String(def.cost), x + w * 0.11, y + h * 0.078, w * 0.145, "#ffffff");

  if (opts.keyHint) {
    circle(ctx, x + w - 14, y + h - 14, 11, "rgba(23,16,31,0.85)", PAL.gold, 1.5);
    text(ctx, opts.keyHint, x + w - 14, y + h - 13, 13, PAL.gold);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, count, label) {
  rr(ctx, x + 3, y + 4, w, h, 10);
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = "#3a2350"; ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 7);
  ctx.strokeStyle = "rgba(255,209,102,0.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  drawIcon(ctx, "flame", x + w / 2, y + h * 0.42, w * 0.3, PAL.ember);
  text(ctx, String(count), x + w / 2, y + h * 0.78, w * 0.34, "#ffffff");
  if (label) text(ctx, label, x + w / 2, y + h + 14, 15, PAL.text);
}
