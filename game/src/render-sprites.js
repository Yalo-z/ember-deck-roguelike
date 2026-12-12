// Character sprites, drawn from shapes: the hooded Cinder Warden and
// each enemy of the Ashen Stair. `s` scales a roughly 190px-tall figure
// standing on groundY at centre x.

import { PAL, circle, ellipse, line, poly, rr } from "./render-art.js";

function shadow(ctx, x, groundY, w) {
  ellipse(ctx, x, groundY + 6, w, 12, "rgba(0,0,0,0.4)");
}

function eyes(ctx, x, y, gap, r, color = PAL.flame) {
  circle(ctx, x - gap, y, r, color);
  circle(ctx, x + gap, y, r, color);
}

export function drawPlayer(ctx, x, groundY, s = 1, flash = 0) {
  shadow(ctx, x, groundY, 58 * s);
  const u = s;
  // Cloak.
  poly(ctx, [
    [x - 46 * u, groundY], [x - 34 * u, groundY - 118 * u], [x - 12 * u, groundY - 168 * u],
    [x + 20 * u, groundY - 168 * u], [x + 40 * u, groundY - 112 * u], [x + 52 * u, groundY],
  ], flash > 0 ? "#e8b4b8" : "#2a6f77", "#123a40", 3);
  poly(ctx, [
    [x - 46 * u, groundY], [x - 20 * u, groundY - 90 * u], [x - 6 * u, groundY],
  ], "rgba(0,0,0,0.25)");
  // Sash and belt.
  poly(ctx, [[x - 30 * u, groundY - 84 * u], [x + 34 * u, groundY - 104 * u], [x + 38 * u, groundY - 88 * u], [x - 26 * u, groundY - 68 * u]], PAL.ember);
  ctx.fillStyle = "#5a3a1a";
  ctx.fillRect(x - 30 * u, groundY - 66 * u, 66 * u, 10 * u);
  circle(ctx, x + 4 * u, groundY - 61 * u, 7 * u, PAL.gold);
  // Hood and face.
  poly(ctx, [
    [x - 30 * u, groundY - 128 * u], [x - 26 * u, groundY - 182 * u], [x + 2 * u, groundY - 202 * u],
    [x + 30 * u, groundY - 180 * u], [x + 32 * u, groundY - 128 * u], [x + 10 * u, groundY - 142 * u], [x - 14 * u, groundY - 142 * u],
  ], "#1d4e55", "#123a40", 3);
  ellipse(ctx, x + 2 * u, groundY - 158 * u, 17 * u, 20 * u, "#f0c8a0");
  eyes(ctx, x + 2 * u, groundY - 160 * u, 7 * u, 2.6 * u, "#33241a");
  line(ctx, x - 4 * u, groundY - 146 * u, x + 9 * u, groundY - 146 * u, "#a06a4a", 2.5 * u);
  // Scarf.
  poly(ctx, [[x - 22 * u, groundY - 136 * u], [x + 26 * u, groundY - 136 * u], [x + 20 * u, groundY - 120 * u], [x - 16 * u, groundY - 120 * u]], PAL.red);
  poly(ctx, [[x - 20 * u, groundY - 124 * u], [x - 44 * u, groundY - 96 * u], [x - 30 * u, groundY - 88 * u], [x - 10 * u, groundY - 114 * u]], "#c22f42");
  // Staff with a caged ember, held toward the enemies.
  line(ctx, x + 52 * u, groundY - 6 * u, x + 66 * u, groundY - 178 * u, "#6e4525", 7 * u);
  circle(ctx, x + 68 * u, groundY - 192 * u, 17 * u, "rgba(255,183,3,0.28)");
  circle(ctx, x + 68 * u, groundY - 192 * u, 10 * u, PAL.flame, "#8a5a00", 2);
  circle(ctx, x + 68 * u, groundY - 192 * u, 5 * u, "#fff3d6");
  line(ctx, x + 40 * u, groundY - 104 * u, x + 60 * u, groundY - 122 * u, "#f0c8a0", 9 * u);
  // Satchel.
  rr(ctx, x - 52 * u, groundY - 78 * u, 26 * u, 30 * u, 5 * u);
  ctx.fillStyle = "#8a5a33"; ctx.fill();
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2; ctx.stroke();
}

export function drawEnemy(ctx, art, x, groundY, s = 1, flash = 0) {
  shadow(ctx, x, groundY, 62 * s);
  const u = s;
  const tint = (normal) => (flash > 0 ? "#f2c9cd" : normal);

  if (art === "imp") {
    poly(ctx, [[x - 34 * u, groundY], [x - 26 * u, groundY - 84 * u], [x + 26 * u, groundY - 84 * u], [x + 38 * u, groundY]], tint("#7a3b2e"), "#3d1d16", 3);
    circle(ctx, x, groundY - 112 * u, 34 * u, tint("#96503c"), "#3d1d16", 3);
    poly(ctx, [[x - 28 * u, groundY - 136 * u], [x - 52 * u, groundY - 176 * u], [x - 12 * u, groundY - 146 * u]], tint("#5a2c20"));
    poly(ctx, [[x + 28 * u, groundY - 136 * u], [x + 52 * u, groundY - 176 * u], [x + 12 * u, groundY - 146 * u]], tint("#5a2c20"));
    eyes(ctx, x, groundY - 116 * u, 12 * u, 5 * u);
    poly(ctx, [[x - 14 * u, groundY - 92 * u], [x - 6 * u, groundY - 78 * u], [x, groundY - 92 * u], [x + 7 * u, groundY - 78 * u], [x + 14 * u, groundY - 92 * u]], "#ffffff");
    line(ctx, x - 30 * u, groundY - 66 * u, x - 62 * u, groundY - 34 * u, tint("#96503c"), 11 * u);
    line(ctx, x + 30 * u, groundY - 66 * u, x + 60 * u, groundY - 92 * u, tint("#96503c"), 11 * u);
    poly(ctx, [[x + 58 * u, groundY - 96 * u], [x + 86 * u, groundY - 138 * u], [x + 70 * u, groundY - 88 * u]], "#d8cfc0");
    circle(ctx, x, groundY - 46 * u, 13 * u, PAL.ember);
  } else if (art === "hound") {
    ellipse(ctx, x, groundY - 66 * u, 66 * u, 34 * u, tint("#4a3a52"), "#241832", 3);
    poly(ctx, [[x - 58 * u, groundY - 78 * u], [x - 96 * u, groundY - 108 * u], [x - 104 * u, groundY - 82 * u], [x - 72 * u, groundY - 56 * u]], tint("#5a4766"), "#241832", 3);
    poly(ctx, [[x - 84 * u, groundY - 104 * u], [x - 92 * u, groundY - 140 * u], [x - 64 * u, groundY - 112 * u]], tint("#3a2c44"));
    eyes(ctx, x - 84 * u, groundY - 94 * u, 8 * u, 4 * u, PAL.red);
    poly(ctx, [[x - 104 * u, groundY - 80 * u], [x - 92 * u, groundY - 66 * u], [x - 84 * u, groundY - 80 * u], [x - 74 * u, groundY - 66 * u], [x - 68 * u, groundY - 80 * u]], "#ffffff");
    for (const dx of [-44, -18, 30, 54]) {
      ctx.fillStyle = tint("#3a2c44");
      ctx.fillRect(x + dx * u - 7 * u, groundY - 44 * u, 14 * u, 44 * u);
    }
    poly(ctx, [[x + 60 * u, groundY - 84 * u], [x + 104 * u, groundY - 128 * u], [x + 92 * u, groundY - 66 * u]], tint("#5a4766"));
    for (let i = 0; i < 5; i++) {
      poly(ctx, [[x + (-40 + i * 20) * u, groundY - 96 * u], [x + (-30 + i * 20) * u, groundY - 124 * u], [x + (-18 + i * 20) * u, groundY - 94 * u]], PAL.ember);
    }
    circle(ctx, x + 6 * u, groundY - 66 * u, 11 * u, PAL.flame);
  } else if (art === "bat") {
    const flap = 10 * u;
    poly(ctx, [[x - 12 * u, groundY - 120 * u], [x - 96 * u, groundY - 168 * u - flap], [x - 76 * u, groundY - 104 * u], [x - 44 * u, groundY - 128 * u], [x - 30 * u, groundY - 92 * u]], tint("#5a3a6e"), "#2c1a3a", 3);
    poly(ctx, [[x + 12 * u, groundY - 120 * u], [x + 96 * u, groundY - 168 * u - flap], [x + 76 * u, groundY - 104 * u], [x + 44 * u, groundY - 128 * u], [x + 30 * u, groundY - 92 * u]], tint("#5a3a6e"), "#2c1a3a", 3);
    ellipse(ctx, x, groundY - 104 * u, 30 * u, 40 * u, tint("#7a5296"), "#2c1a3a", 3);
    poly(ctx, [[x - 20 * u, groundY - 138 * u], [x - 30 * u, groundY - 176 * u], [x - 4 * u, groundY - 148 * u]], tint("#7a5296"));
    poly(ctx, [[x + 20 * u, groundY - 138 * u], [x + 30 * u, groundY - 176 * u], [x + 4 * u, groundY - 148 * u]], tint("#7a5296"));
    eyes(ctx, x, groundY - 122 * u, 11 * u, 5 * u, PAL.red);
    poly(ctx, [[x - 10 * u, groundY - 100 * u], [x - 4 * u, groundY - 86 * u], [x + 2 * u, groundY - 100 * u], [x + 8 * u, groundY - 86 * u], [x + 12 * u, groundY - 100 * u]], "#ffffff");
    ellipse(ctx, x, groundY - 78 * u, 16 * u, 20 * u, "#a884c4");
    line(ctx, x - 12 * u, groundY - 66 * u, x - 18 * u, groundY - 40 * u, "#2c1a3a", 5 * u);
    line(ctx, x + 12 * u, groundY - 66 * u, x + 18 * u, groundY - 40 * u, "#2c1a3a", 5 * u);
  } else if (art === "wraith") {
    poly(ctx, [
      [x - 44 * u, groundY - 6 * u], [x - 30 * u, groundY - 60 * u], [x - 38 * u, groundY - 118 * u],
      [x - 14 * u, groundY - 172 * u], [x + 20 * u, groundY - 176 * u], [x + 40 * u, groundY - 116 * u],
      [x + 30 * u, groundY - 58 * u], [x + 46 * u, groundY - 6 * u], [x + 22 * u, groundY - 26 * u],
      [x + 2 * u, groundY - 4 * u], [x - 20 * u, groundY - 28 * u],
    ], tint("#8fa3b8"), "#46586e", 3);
    ellipse(ctx, x + 2 * u, groundY - 146 * u, 20 * u, 25 * u, "#1c2733");
    eyes(ctx, x + 2 * u, groundY - 150 * u, 8 * u, 4 * u, PAL.teal);
    ellipse(ctx, x + 2 * u, groundY - 128 * u, 6 * u, 9 * u, "#0d141c");
    line(ctx, x - 34 * u, groundY - 104 * u, x - 70 * u, groundY - 70 * u, tint("#8fa3b8"), 12 * u);
    line(ctx, x + 36 * u, groundY - 104 * u, x + 72 * u, groundY - 130 * u, tint("#8fa3b8"), 12 * u);
    for (const dx of [-72, 74]) {
      for (let f = -1; f <= 1; f++) line(ctx, x + dx * u, groundY - (dx < 0 ? 70 : 130) * u, x + (dx + f * 8) * u, groundY - (dx < 0 ? 48 : 152) * u, "#dfe9f2", 3.5 * u);
    }
    circle(ctx, x + 2 * u, groundY - 92 * u, 9 * u, PAL.teal);
  } else if (art === "golem") {
    ctx.fillStyle = tint("#3d3d4a");
    ctx.fillRect(x - 44 * u, groundY - 52 * u, 30 * u, 52 * u);
    ctx.fillRect(x + 14 * u, groundY - 52 * u, 30 * u, 52 * u);
    poly(ctx, [[x - 58 * u, groundY - 48 * u], [x - 52 * u, groundY - 140 * u], [x + 52 * u, groundY - 140 * u], [x + 58 * u, groundY - 48 * u]], tint("#4c4c5e"), "#23232e", 3);
    poly(ctx, [[x - 52 * u, groundY - 140 * u], [x - 20 * u, groundY - 168 * u], [x + 30 * u, groundY - 162 * u], [x + 52 * u, groundY - 140 * u]], tint("#5c5c70"), "#23232e", 3);
    ctx.fillStyle = tint("#434354");
    ctx.fillRect(x - 92 * u, groundY - 138 * u, 34 * u, 84 * u);
    ctx.fillRect(x + 58 * u, groundY - 138 * u, 34 * u, 84 * u);
    circle(ctx, x - 75 * u, groundY - 46 * u, 20 * u, tint("#34343f"), "#23232e", 3);
    circle(ctx, x + 75 * u, groundY - 46 * u, 20 * u, tint("#34343f"), "#23232e", 3);
    eyes(ctx, x, groundY - 150 * u, 13 * u, 4.5 * u, PAL.ember);
    line(ctx, x - 16 * u, groundY - 132 * u, x + 16 * u, groundY - 132 * u, "#23232e", 5 * u);
    // Glowing cracks.
    line(ctx, x - 30 * u, groundY - 120 * u, x - 8 * u, groundY - 92 * u, PAL.ember, 3.5 * u);
    line(ctx, x - 8 * u, groundY - 92 * u, x - 22 * u, groundY - 64 * u, PAL.flame, 3 * u);
    line(ctx, x + 34 * u, groundY - 116 * u, x + 14 * u, groundY - 84 * u, PAL.ember, 3.5 * u);
    circle(ctx, x + 2 * u, groundY - 100 * u, 12 * u, PAL.flame);
    circle(ctx, x + 2 * u, groundY - 100 * u, 6 * u, "#fff3d6");
  } else if (art === "revenant") {
    poly(ctx, [[x, groundY - 196 * u], [x + 26 * u, groundY - 130 * u], [x + 14 * u, groundY - 40 * u], [x - 14 * u, groundY - 40 * u], [x - 26 * u, groundY - 130 * u]], tint("#bfe3ea"), "#5a7d8a", 3);
    poly(ctx, [[x, groundY - 196 * u], [x + 26 * u, groundY - 130 * u], [x, groundY - 110 * u]], "rgba(255,255,255,0.55)");
    eyes(ctx, x, groundY - 152 * u, 9 * u, 4 * u, "#1c4a5a");
    poly(ctx, [[x - 44 * u, groundY - 120 * u], [x - 88 * u, groundY - 160 * u], [x - 58 * u, groundY - 96 * u]], tint("#9fd0dc"), "#5a7d8a", 2);
    poly(ctx, [[x + 44 * u, groundY - 120 * u], [x + 88 * u, groundY - 160 * u], [x + 58 * u, groundY - 96 * u]], tint("#9fd0dc"), "#5a7d8a", 2);
    poly(ctx, [[x - 30 * u, groundY - 70 * u], [x - 66 * u, groundY - 30 * u], [x - 20 * u, groundY - 44 * u]], tint("#9fd0dc"));
    poly(ctx, [[x + 30 * u, groundY - 70 * u], [x + 66 * u, groundY - 30 * u], [x + 20 * u, groundY - 44 * u]], tint("#9fd0dc"));
    circle(ctx, x, groundY - 96 * u, 10 * u, PAL.pink);
    line(ctx, x, groundY - 40 * u, x, groundY - 8 * u, "#5a7d8a", 4 * u);
  } else if (art === "knight") {
    poly(ctx, [[x - 40 * u, groundY], [x - 34 * u, groundY - 110 * u], [x + 34 * u, groundY - 110 * u], [x + 42 * u, groundY]], tint("#6e4a3a"), "#332016", 3);
    poly(ctx, [[x - 46 * u, groundY - 104 * u], [x - 40 * u, groundY - 152 * u], [x + 40 * u, groundY - 152 * u], [x + 46 * u, groundY - 104 * u]], tint("#8a8fa3"), "#3d4050", 3);
    // Helm with plume.
    poly(ctx, [[x - 26 * u, groundY - 148 * u], [x - 24 * u, groundY - 196 * u], [x + 24 * u, groundY - 196 * u], [x + 26 * u, groundY - 148 * u]], tint("#a8adbf"), "#3d4050", 3);
    poly(ctx, [[x - 4 * u, groundY - 196 * u], [x + 44 * u, groundY - 222 * u], [x + 52 * u, groundY - 188 * u], [x + 10 * u, groundY - 192 * u]], PAL.red);
    ctx.fillStyle = "#1c1e28";
    ctx.fillRect(x - 18 * u, groundY - 176 * u, 36 * u, 8 * u);
    eyes(ctx, x, groundY - 172 * u, 9 * u, 3.4 * u, PAL.ember);
    line(ctx, x, groundY - 196 * u, x, groundY - 150 * u, "#3d4050", 4 * u);
    // Shield.
    poly(ctx, [[x - 78 * u, groundY - 140 * u], [x - 34 * u, groundY - 140 * u], [x - 34 * u, groundY - 70 * u], [x - 56 * u, groundY - 40 * u], [x - 78 * u, groundY - 70 * u]], tint("#7a3b2e"), PAL.gold, 3);
    circle(ctx, x - 56 * u, groundY - 104 * u, 12 * u, PAL.flame);
    // Sword arm.
    line(ctx, x + 42 * u, groundY - 138 * u, x + 74 * u, groundY - 112 * u, tint("#8a8fa3"), 13 * u);
    poly(ctx, [[x + 72 * u, groundY - 116 * u], [x + 116 * u, groundY - 176 * u], [x + 84 * u, groundY - 104 * u]], "#e8ecf4");
    line(ctx, x + 64 * u, groundY - 126 * u, x + 84 * u, groundY - 102 * u, PAL.gold, 6 * u);
    circle(ctx, x, groundY - 126 * u, 11 * u, PAL.ember);
  } else if (art === "choir") {
    poly(ctx, [[x - 62 * u, groundY], [x - 48 * u, groundY - 116 * u], [x + 48 * u, groundY - 116 * u], [x + 64 * u, groundY]], tint("#3a2c52"), "#1e1530", 3);
    for (const [dx, dy, r] of [[-38, -138, 24], [0, -162, 28], [38, -138, 24]]) {
      circle(ctx, x + dx * u, groundY + dy * u, r * u, tint("#e8dcc8"), "#8a7a5a", 3);
      eyes(ctx, x + dx * u, groundY + (dy - 4) * u, 8 * u, 3.6 * u, "#33241a");
      ellipse(ctx, x + dx * u, groundY + (dy + 12) * u, 6 * u, 9 * u, "#5a2c20");
    }
    for (let i = 0; i < 4; i++) {
      line(ctx, x - 40 * u, groundY - (88 - i * 16) * u, x + 40 * u, groundY - (88 - i * 16) * u, "rgba(255,209,102,0.5)", 3 * u);
    }
    circle(ctx, x, groundY - 52 * u, 13 * u, PAL.violet);
    line(ctx, x - 50 * u, groundY - 96 * u, x - 84 * u, groundY - 130 * u, tint("#3a2c52"), 12 * u);
    line(ctx, x + 50 * u, groundY - 96 * u, x + 84 * u, groundY - 130 * u, tint("#3a2c52"), 12 * u);
  } else if (art === "whelp") {
    ellipse(ctx, x, groundY - 52 * u, 48 * u, 36 * u, tint("#8a4a6e"), "#46243a", 3);
    circle(ctx, x - 44 * u, groundY - 88 * u, 27 * u, tint("#a85a84"), "#46243a", 3);
    poly(ctx, [[x - 62 * u, groundY - 106 * u], [x - 78 * u, groundY - 140 * u], [x - 44 * u, groundY - 116 * u]], tint("#6e3a58"));
    poly(ctx, [[x - 30 * u, groundY - 110 * u], [x - 26 * u, groundY - 146 * u], [x - 12 * u, groundY - 112 * u]], tint("#6e3a58"));
    eyes(ctx, x - 48 * u, groundY - 92 * u, 9 * u, 4.4 * u, PAL.flame);
    poly(ctx, [[x - 70 * u, groundY - 74 * u], [x - 60 * u, groundY - 62 * u], [x - 52 * u, groundY - 74 * u], [x - 44 * u, groundY - 62 * u], [x - 38 * u, groundY - 74 * u]], "#ffffff");
    poly(ctx, [[x + 6 * u, groundY - 82 * u], [x + 58 * u, groundY - 140 * u], [x + 52 * u, groundY - 76 * u], [x + 26 * u, groundY - 96 * u]], tint("#c47aa0"), "#46243a", 2);
    poly(ctx, [[x + 44 * u, groundY - 60 * u], [x + 92 * u, groundY - 44 * u], [x + 48 * u, groundY - 30 * u]], tint("#6e3a58"));
    poly(ctx, [[x + 88 * u, groundY - 46 * u], [x + 106 * u, groundY - 66 * u], [x + 98 * u, groundY - 34 * u]], PAL.ember);
    for (const dx of [-26, 22]) {
      ctx.fillStyle = tint("#6e3a58");
      ctx.fillRect(x + dx * u - 7 * u, groundY - 30 * u, 14 * u, 30 * u);
    }
    ellipse(ctx, x - 4 * u, groundY - 46 * u, 24 * u, 20 * u, "#e8b8cc");
  } else if (art === "sovereign") {
    // Vast cape, armoured torso, crowned helm, great ember sword.
    poly(ctx, [[x - 88 * u, groundY], [x - 62 * u, groundY - 170 * u], [x + 62 * u, groundY - 170 * u], [x + 92 * u, groundY]], tint("#4a1530"), "#260a18", 3);
    poly(ctx, [[x - 48 * u, groundY], [x - 42 * u, groundY - 128 * u], [x + 42 * u, groundY - 128 * u], [x + 50 * u, groundY]], tint("#5c2338"), "#260a18", 3);
    poly(ctx, [[x - 56 * u, groundY - 122 * u], [x - 48 * u, groundY - 178 * u], [x + 48 * u, groundY - 178 * u], [x + 56 * u, groundY - 122 * u]], tint("#7a7f96"), "#33364a", 3);
    poly(ctx, [[x - 56 * u, groundY - 170 * u], [x - 92 * u, groundY - 196 * u], [x - 66 * u, groundY - 132 * u]], tint("#9aa0b8"), "#33364a", 3);
    poly(ctx, [[x + 56 * u, groundY - 170 * u], [x + 92 * u, groundY - 196 * u], [x + 66 * u, groundY - 132 * u]], tint("#9aa0b8"), "#33364a", 3);
    circle(ctx, x, groundY - 150 * u, 17 * u, PAL.flame, "#8a5a00", 3);
    circle(ctx, x, groundY - 150 * u, 8 * u, "#fff3d6");
    // Crowned head.
    ellipse(ctx, x, groundY - 206 * u, 25 * u, 30 * u, tint("#d8c9a8"), "#6e5a33", 3);
    eyes(ctx, x, groundY - 210 * u, 10 * u, 4.4 * u, PAL.red);
    line(ctx, x - 10 * u, groundY - 190 * u, x + 10 * u, groundY - 190 * u, "#5a2c20", 4 * u);
    poly(ctx, [
      [x - 34 * u, groundY - 226 * u], [x - 34 * u, groundY - 262 * u], [x - 17 * u, groundY - 238 * u],
      [x, groundY - 272 * u], [x + 17 * u, groundY - 238 * u], [x + 34 * u, groundY - 262 * u], [x + 34 * u, groundY - 226 * u],
    ], PAL.gold, "#8a5a00", 3);
    circle(ctx, x, groundY - 240 * u, 7 * u, PAL.red);
    circle(ctx, x - 24 * u, groundY - 236 * u, 5 * u, PAL.teal);
    circle(ctx, x + 24 * u, groundY - 236 * u, 5 * u, PAL.teal);
    // Sword planted point-down, both hands on the pommel.
    line(ctx, x - 66 * u, groundY - 150 * u, x - 34 * u, groundY - 112 * u, tint("#7a7f96"), 15 * u);
    line(ctx, x + 66 * u, groundY - 150 * u, x + 34 * u, groundY - 112 * u, tint("#7a7f96"), 15 * u);
    poly(ctx, [[x - 9 * u, groundY - 118 * u], [x + 9 * u, groundY - 118 * u], [x + 5 * u, groundY - 18 * u], [x, groundY - 4 * u], [x - 5 * u, groundY - 18 * u]], "#f0e6d2", "#8a7a5a", 2);
    line(ctx, x - 30 * u, groundY - 118 * u, x + 30 * u, groundY - 118 * u, PAL.gold, 8 * u);
    circle(ctx, x, groundY - 128 * u, 9 * u, PAL.red, "#6e1020", 2);
  }
}
