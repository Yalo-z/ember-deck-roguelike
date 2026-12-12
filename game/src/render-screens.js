// Screen rendering and layout. The same layout functions feed the
// renderer and the input hitboxes, so what you see is what you click.

import { cardDef } from "./cards.js";
import { currentIntent, intentDamage } from "./enemies.js";
import { NODE_INFO, reachableNodes } from "./run-map.js";
import { PAL, circle, drawBackdrop, drawCard, drawCardBack, drawIcon, ellipse, line, poly, rr, text } from "./render-art.js";
import { drawEnemy, drawPlayer } from "./render-sprites.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;
const GROUND_Y = 502;

export function handCardRect(i, n) {
  const w = 144, h = 202;
  const spacing = n <= 1 ? 0 : Math.min(154, 700 / (n - 1));
  const total = spacing * (n - 1) + w;
  return { x: 640 - total / 2 + i * spacing, y: 590, w, h };
}

export function enemySlot(i, n, boss = false) {
  const xs = n === 1 ? [880] : n === 2 ? [745, 1035] : [640, 880, 1115];
  return { x: xs[i] ?? 880, groundY: GROUND_Y, scale: boss ? 1.12 : n === 3 ? 0.88 : 1 };
}

export function mapNodePos(node) {
  const y = node.type === "boss" ? 132 : 706 - node.row * 48;
  return { x: 250 + node.x * 590, y };
}

export function rewardCardRect(i, n) {
  const w = 202, h = 282, gap = 34;
  const total = n * w + (n - 1) * gap;
  return { x: 640 - total / 2 + i * (w + gap), y: 308, w, h };
}

const BTN = {
  endTurn: { x: 1064, y: 618, w: 192, h: 60 },
  start: { x: 490, y: 470, w: 300, h: 68 },
  howTo: { x: 530, y: 552, w: 220, h: 50 },
  rewardSkip: { x: 540, y: 646, w: 200, h: 54 },
  again: { x: 490, y: 560, w: 300, h: 64 },
  leave: { x: 1060, y: 716, w: 180, h: 54 },
};

function panel(ctx, x, y, w, h, fill = "rgba(28,18,44,0.92)") {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = PAL.line; ctx.lineWidth = 2; ctx.stroke();
}

function button(ctx, rect, label, opts = {}) {
  const hover = opts.hover;
  rr(ctx, rect.x + 3, rect.y + 4, rect.w, rect.h, 12);
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = opts.disabled ? "#4a3a58" : hover ? PAL.flame : opts.color || PAL.ember;
  ctx.fill();
  ctx.strokeStyle = opts.disabled ? PAL.line : "#7a2e0e";
  ctx.lineWidth = 3; ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, opts.size || 24, opts.disabled ? PAL.dim : "#2a1408");
  if (opts.sub) text(ctx, opts.sub, rect.x + rect.w / 2, rect.y + rect.h + 16, 15, PAL.dim);
}

function hpBar(ctx, x, y, w, hp, maxHp, h = 20) {
  rr(ctx, x, y, w, h, 6);
  ctx.fillStyle = "#2a1220"; ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(8, (w - 4) * frac), h - 4, 5);
    ctx.fillStyle = frac < 0.3 ? PAL.red : "#c94f6d"; ctx.fill();
  }
  ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1, h * 0.72, "#ffffff");
}

function chip(ctx, x, y, label, color) {
  const w = 26 + label.length * 9.5;
  rr(ctx, x, y, w, 28, 14);
  ctx.fillStyle = "rgba(23,16,31,0.88)"; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + 15, 16, color);
  return w + 8;
}

function drawTopBar(ctx, run, ui) {
  ctx.fillStyle = "rgba(18,11,30,0.94)";
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = PAL.line;
  ctx.fillRect(0, 56, VIEW_W, 2);
  drawIcon(ctx, "flame", 34, 28, 17, PAL.ember);
  text(ctx, "EMBERFALL", 58, 29, 24, PAL.gold, "left", true, true);
  // HP
  text(ctx, "HP", 238, 29, 17, PAL.pink, "left");
  hpBar(ctx, 272, 17, 168, run.hp, run.maxHp, 24);
  // Gold
  drawIcon(ctx, "coin", 478, 28, 15, PAL.gold);
  text(ctx, String(run.gold), 500, 29, 22, PAL.gold, "left");
  // Floor
  const floor = run.currentNodeId === null ? 0 : run.map.nodes[run.currentNodeId].row + 1;
  text(ctx, floor >= 13 ? "THE LANDING" : `FLOOR ${floor} / 13`, 580, 29, 19, PAL.dim, "left");
  // Relics
  run.relics.forEach((relic, i) => {
    const x = 800 + i * 44;
    circle(ctx, x, 28, 19, PAL.panel2, PAL.gold, 2);
    drawIcon(ctx, relic.icon, x, 28, 12, PAL.gold);
  });
  if (run.relics.length === 0) text(ctx, "no relics yet", 800, 29, 16, PAL.dim, "left", false);
  // Deck + help buttons
  const deckRect = { x: 1086, y: 10, w: 118, h: 36 };
  rr(ctx, deckRect.x, deckRect.y, deckRect.w, deckRect.h, 9);
  ctx.fillStyle = ui.hoverId === "deckBtn" ? PAL.panel2 : PAL.panel; ctx.fill();
  ctx.strokeStyle = PAL.line; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Deck ${run.deck.length}  [D]`, deckRect.x + deckRect.w / 2, 29, 17, PAL.text);
  circle(ctx, 1242, 28, 17, ui.hoverId === "helpBtn" ? PAL.panel2 : PAL.panel, PAL.line, 2);
  text(ctx, "?", 1242, 29, 20, PAL.gold);
}

function messageBanner(ctx, run, y = 88) {
  if (!run.message) return;
  const w = Math.min(940, 56 + run.message.length * 10.6);
  rr(ctx, 692 - w / 2, y - 21, w, 42, 21);
  ctx.fillStyle = "rgba(23,16,31,0.85)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, run.message, 692, y + 1, 19, PAL.text, "center", false);
}

function intentBubble(ctx, enemy, x, y) {
  const intent = currentIntent(enemy);
  const colors = { attack: PAL.red, block: "#4a90c4", buff: PAL.violet, debuff: PAL.pink, charge: PAL.ember };
  const icons = { attack: "sword", block: "shield", buff: "buff", debuff: "debuff", charge: "charge" };
  let main = "";
  if (intent.kind === "attack") main = intent.hits ? `${intentDamage(enemy)} x${intent.hits}` : `${intentDamage(enemy)}`;
  else if (intent.kind === "block") main = `${intent.amt}`;
  else if (intent.kind === "buff") main = `+${intent.str} STR`;
  else if (intent.kind === "debuff") main = [intent.weak ? `Weak ${intent.weak}` : "", intent.vuln ? `Vuln ${intent.vuln}` : ""].filter(Boolean).join("  ");
  else main = "CHARGING";
  const w = Math.max(132, 74 + main.length * 17);
  rr(ctx, x - w / 2 + 3, y - 30 + 4, w, 62, 16);
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
  rr(ctx, x - w / 2, y - 30, w, 62, 16);
  ctx.fillStyle = "#fff7e6"; ctx.fill();
  ctx.strokeStyle = colors[intent.kind]; ctx.lineWidth = 4; ctx.stroke();
  poly(ctx, [[x - 10, y + 30], [x + 10, y + 30], [x, y + 46]], "#fff7e6");
  drawIcon(ctx, icons[intent.kind], x - w / 2 + 30, y - 8, 17, colors[intent.kind]);
  text(ctx, main, x + 18, y - 8, 30, "#33241a");
  text(ctx, intent.label, x, y + 18, 15, "#7a5a44", "center", false);
}

function statusChips(ctx, x, y, items, maxX = 1240) {
  let cx = x, cy = y;
  for (const [label, color] of items) {
    const w = 26 + label.length * 9.5;
    if (cx > x && cx + w > maxX) { cx = x; cy += 32; }
    cx += chip(ctx, cx, cy, label, color);
  }
  return cx;
}

function drawCombat(ctx, run, ui, time) {
  const c = run.combat;
  drawBackdrop(ctx, VIEW_W, VIEW_H, GROUND_Y);
  drawTopBar(ctx, run, ui);
  text(ctx, `TURN ${c.turn}`, 92, 92, 26, PAL.gold, "left", true, true);
  text(ctx, c.nodeType === "boss" ? "BOSS FIGHT" : c.nodeType === "elite" ? "ELITE FIGHT" : `Floor ${c.row + 1} battle`, 92, 120, 17, PAL.dim, "left", false);
  messageBanner(ctx, run, 90);

  // Player.
  drawPlayer(ctx, 218, GROUND_Y, 1.04, ui.playerFlash || 0);
  text(ctx, "Cinder Warden", 218, GROUND_Y + 24, 21, PAL.text, "center", true, true);
  hpBar(ctx, 218 - 86, GROUND_Y + 36, 172, run.hp, run.maxHp, 20);
  const pChips = [];
  if (c.block > 0) pChips.push([`Block ${c.block}`, PAL.block]);
  if (c.strength > 0) pChips.push([`Strength ${c.strength}`, PAL.violet]);
  if (c.weak > 0) pChips.push([`Weak ${c.weak}`, PAL.pink]);
  if (c.vuln > 0) pChips.push([`Vulnerable ${c.vuln}`, PAL.red]);
  for (const p of c.powers) pChips.push([p.name, "#e0aaff"]);
  statusChips(ctx, 18, GROUND_Y + 60, pChips, 252);

  // Enemies.
  c.enemies.forEach((enemy, i) => {
    const slot = enemySlot(i, c.enemies.length, enemy.boss);
    if (enemy.dead) {
      ctx.globalAlpha = 0.35;
      ellipse(ctx, slot.x, GROUND_Y + 4, 64, 13, "#0d0817");
      text(ctx, "ash", slot.x, GROUND_Y - 16, 18, PAL.dim, "center", false, true);
      ctx.globalAlpha = 1;
      return;
    }
    if (ui.hoverId === `enemy:${i}` || ui.targetIdx === i) {
      ellipse(ctx, slot.x, GROUND_Y + 8, 86, 16, null, PAL.flame);
      ellipse(ctx, slot.x, GROUND_Y + 8, 70, 12, null, "rgba(255,183,3,0.55)");
    }
    const bob = Math.sin(time * 2 + i * 1.7) * 3;
    drawEnemy(ctx, enemy.art, slot.x, GROUND_Y + bob, slot.scale, enemy.flash);
    intentBubble(ctx, enemy, slot.x, (enemy.boss ? 152 : GROUND_Y - 262 * slot.scale) + bob);
    text(ctx, enemy.name, slot.x, GROUND_Y + 24, 21, PAL.text, "center", true, true);
    hpBar(ctx, slot.x - 86, GROUND_Y + 36, 172, Math.max(0, enemy.hp), enemy.maxHp, 20);
    const chips = [];
    if (enemy.block > 0) chips.push([`Block ${enemy.block}`, PAL.block]);
    if (enemy.burn > 0) chips.push([`Burn ${enemy.burn}`, PAL.ember]);
    if (enemy.vuln > 0) chips.push([`Vulnerable ${enemy.vuln}`, PAL.red]);
    if (enemy.weak > 0) chips.push([`Weak ${enemy.weak}`, PAL.pink]);
    if (enemy.strength > 0) chips.push([`Strength ${enemy.strength}`, PAL.violet]);
    statusChips(ctx, slot.x - chips.reduce((s, [l]) => s + 34 + l.length * 9.5, 0) / 2, GROUND_Y + 60, chips);
  });

  // Energy orbs + Kindle, bottom-left of the hand.
  text(ctx, `ENERGY  ${c.energy} / ${c.maxEnergy}`, 40, 638, 19, PAL.gold, "left");
  for (let i = 0; i < Math.max(c.maxEnergy, c.energy); i++) {
    const x = 62 + i * 47;
    const lit = i < c.energy;
    circle(ctx, x, 674, 22, lit ? PAL.ember : "#3a2c44", lit ? PAL.flame : PAL.line, 3);
    if (lit) circle(ctx, x - 7, 666, 6, "rgba(255,255,255,0.8)");
    drawIcon(ctx, "flame", x, 675, 12, lit ? "#ffffff" : "#6e5a7a");
  }
  drawIcon(ctx, "flame", 54, 722, 15, PAL.flame);
  text(ctx, `Kindle ${c.kindle}`, 78, 723, 22, PAL.flame, "left");
  text(ctx, "spend it on Detonate", 78, 748, 14, PAL.dim, "left", false);

  // Piles flank the battlefield.
  drawCardBack(ctx, 24, 398, 68, 95, c.drawPile.length, "DRAW");
  drawCardBack(ctx, 1188, 398, 68, 95, c.discardPile.length, "DISCARD");
  text(ctx, `Exhaust ${c.exhaustPile.length}`, 1222, 534, 16, PAL.dim);

  // Hand.
  c.hand.forEach((inst, i) => {
    const def = cardDef(inst);
    const rect = handCardRect(i, c.hand.length);
    const raised = ui.hoverId === `hand:${i}` || ui.selected === i;
    drawCard(ctx, rect.x, rect.y - (raised ? 30 : 0), rect.w, rect.h, def, inst.up, {
      dim: def.cost > c.energy && ui.selected !== i,
      glow: ui.selected === i,
      keyHint: String(i + 1),
    });
  });
  if (ui.selected !== null && c.hand[ui.selected]) {
    const def = cardDef(c.hand[ui.selected]);
    if (def.target === "enemy") {
      rr(ctx, 440, 140, 400, 44, 22);
      ctx.fillStyle = "rgba(150,62,18,0.95)"; ctx.fill();
      ctx.strokeStyle = PAL.flame; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, `${def.name}: click an enemy  (Esc cancels)`, 640, 163, 20, "#ffffff");
    }
  }

  button(ctx, BTN.endTurn, "END TURN", { hover: ui.hoverId === "endTurn", size: 27 });
  text(ctx, "[E] or [Space]", BTN.endTurn.x + BTN.endTurn.w / 2, BTN.endTurn.y + BTN.endTurn.h + 17, 15, PAL.dim);

  drawFloaters(ctx, run);
}

function drawFloaters(ctx, run) {
  for (const f of run.floaters) {
    let x = 218, y = 300;
    if (f.target.startsWith("enemy")) {
      const i = Number(f.target.slice(5));
      const slot = enemySlot(i, run.combat ? run.combat.enemies.length : 1);
      x = slot.x + 92; y = 306;
    }
    const rise = f.t * 56;
    ctx.globalAlpha = Math.max(0, 1 - f.t * 0.75);
    text(ctx, f.text, x + 2, y - rise + 2, 34, "rgba(0,0,0,0.65)");
    text(ctx, f.text, x, y - rise, 34, f.color);
    ctx.globalAlpha = 1;
  }
}

const NODE_COLOR = {
  battle: "#8a4a6e", elite: "#b02334", rest: "#2a6f77", shop: "#b8860b",
  event: "#6c3483", treasure: "#c99700", boss: "#7a1020",
};
const NODE_ICON = { battle: "battle", elite: "skull", rest: "camp", shop: "shop", event: "omen", treasure: "chest", boss: "crown" };

function drawMap(ctx, run, ui, time) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 800);
  drawTopBar(ctx, run, ui);
  text(ctx, "THE ASHEN STAIR", 545, 86, 32, PAL.gold, "center", true, true);
  const reachable = new Set(reachableNodes(run).map((n) => n.id));

  // Edges.
  for (const node of run.map.nodes) {
    const a = mapNodePos(node);
    for (const id of node.edges) {
      const b = mapNodePos(run.map.nodes[id]);
      const travelled = node.visited && run.map.nodes[id].visited;
      const open = run.currentNodeId === node.id && reachable.has(id);
      line(ctx, a.x, a.y, b.x, b.y, travelled ? PAL.gold : open ? "rgba(255,183,3,0.75)" : "rgba(201,184,163,0.34)", travelled || open ? 4 : 2.5);
    }
  }
  // Floor labels.
  for (let row = 0; row < 12; row++) {
    text(ctx, `F${row + 1}`, 196, 706 - row * 48 + 1, 16, PAL.dim);
  }
  text(ctx, "BOSS", 196, 133, 17, PAL.red);

  for (const node of run.map.nodes) {
    const pos = mapNodePos(node);
    const isBoss = node.type === "boss";
    const r = isBoss ? 34 : 23;
    const isReachable = reachable.has(node.id);
    const isCurrent = run.currentNodeId === node.id;
    if (isReachable) {
      const pulse = 1 + Math.sin(time * 4) * 0.09;
      circle(ctx, pos.x, pos.y, (r + 9) * pulse, null, PAL.flame, 3.5);
    }
    circle(ctx, pos.x, pos.y, r, NODE_COLOR[node.type], isCurrent ? "#ffffff" : ui.hoverId === `node:${node.id}` ? PAL.flame : "rgba(0,0,0,0.55)", isCurrent || ui.hoverId === `node:${node.id}` ? 4 : 2.5);
    drawIcon(ctx, NODE_ICON[node.type], pos.x, pos.y, r * 0.58, "#ffffff");
    if (node.visited && !isCurrent) {
      circle(ctx, pos.x + r * 0.72, pos.y - r * 0.72, 10, PAL.green, PAL.ink, 2);
      text(ctx, "✓", pos.x + r * 0.72, pos.y - r * 0.72 + 1, 14, PAL.ink);
    }
    if (isBoss) text(ctx, "THE CINDER SOVEREIGN", pos.x + 46, pos.y + 1, 19, PAL.red, "left", true, true);
    if (isCurrent) text(ctx, "YOU", pos.x - r - 10, pos.y + 1, 15, "#ffffff", "right");
  }

  // Legend / deck panel.
  panel(ctx, 932, 140, 318, 600);
  text(ctx, "THE ROAD AHEAD", 1091, 172, 22, PAL.gold, "center", true, true);
  Object.keys(NODE_INFO).forEach((type, i) => {
    const y = 212 + i * 47;
    circle(ctx, 968, y, 17, NODE_COLOR[type], "rgba(0,0,0,0.5)", 2);
    drawIcon(ctx, NODE_ICON[type], 968, y, 10, "#ffffff");
    text(ctx, NODE_INFO[type].label, 996, y - 8, 18, PAL.text, "left");
    text(ctx, NODE_INFO[type].blurb, 996, y + 13, 14.5, PAL.dim, "left", false);
  });
  line(ctx, 956, 548, 1226, 548, PAL.line, 2);
  const counts = { Attack: 0, Skill: 0, Power: 0 };
  for (const inst of run.deck) counts[cardDef(inst).type]++;
  text(ctx, `Your deck: ${run.deck.length} cards`, 1091, 576, 20, PAL.text);
  text(ctx, `${counts.Attack} Attacks   ${counts.Skill} Skills   ${counts.Power} Powers`, 1091, 604, 17, PAL.dim, "center", false);
  if (run.relics.length) {
    const names = run.relics.map((r) => r.name);
    text(ctx, `Relics: ${names.slice(0, 2).join(", ")}${names.length > 2 ? "," : ""}`, 1091, 630, 15.5, PAL.gold, "center", false);
    if (names.length > 2) text(ctx, names.slice(2).join(", "), 1091, 652, 15.5, PAL.gold, "center", false);
  } else {
    text(ctx, "Relics: none yet — beat an Elite.", 1091, 634, 15.5, PAL.gold, "center", false);
  }
  text(ctx, "Click a lit node to climb.", 1091, 688, 18, PAL.flame);
  text(ctx, "Press D to view your deck.", 1091, 712, 15, PAL.dim, "center", false);
  messageBanner(ctx, run, 766);
}

function drawReward(ctx, run, ui) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 560);
  drawTopBar(ctx, run, ui);
  text(ctx, "VICTORY", 640, 118, 64, PAL.gold, "center", true, true);
  const r = run.reward;
  const parts = [];
  if (r.gold) parts.push(`+${r.gold} gold`);
  if (r.relic) parts.push(`Relic: ${r.relic.name} — ${r.relic.text}`);
  text(ctx, parts.join("    ") || "The stair is quiet, for now.", 640, 166, 22, PAL.flame);
  text(ctx, "Choose a card to add to your deck", 640, 212, 28, PAL.text, "center", true, true);
  text(ctx, "A lean deck draws its best cards more often. Skipping is a real choice.", 640, 244, 17, PAL.dim, "center", false);
  r.choices.forEach((id, i) => {
    const rect = rewardCardRect(i, r.choices.length);
    const lift = ui.hoverId === `reward:${i}` ? 16 : 0;
    drawCard(ctx, rect.x, rect.y - lift, rect.w, rect.h, cardDef({ id, up: false }), false, { glow: lift > 0, keyHint: String(i + 1) });
  });
  button(ctx, BTN.rewardSkip, "SKIP", { hover: ui.hoverId === "rewardSkip", color: "#c9b8a3", size: 24 });
  text(ctx, `Deck: ${run.deck.length} cards`, 640, 738, 17, PAL.dim);
}

function drawTitle(ctx, run, ui, time) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 640);
  drawEnemy(ctx, "sovereign", 1085, 640, 1.06);
  drawEnemy(ctx, "imp", 130, 640, 0.92);
  drawPlayer(ctx, 300, 640, 1.0);
  text(ctx, "EMBERFALL", 640, 128, 96, PAL.gold, "center", true, true);
  text(ctx, "T H E   A S H E N   S T A I R", 640, 188, 27, PAL.ember, "center", true, true);
  text(ctx, "A roguelike deckbuilder. Climb twelve floors of branching rooms,", 640, 240, 21, PAL.text, "center", false);
  text(ctx, "build a deck of ember and ash, read every enemy's intent,", 640, 270, 21, PAL.text, "center", false);
  text(ctx, "and face the Cinder Sovereign at the landing.", 640, 300, 21, PAL.text, "center", false);

  panel(ctx, 392, 332, 496, 112);
  const bullets = [
    "3 Energy a turn  ·  draw 5  ·  Kindle fuels Detonate",
    "Intents are telegraphed: plan Block before the hit",
    "Elites drop relics  ·  hearths heal or upgrade  ·  death ends the run",
  ];
  bullets.forEach((b, i) => text(ctx, b, 640, 362 + i * 32, 17.5, PAL.dim, "center", false));

  button(ctx, BTN.start, "BEGIN THE CLIMB", { hover: ui.hoverId === "start", size: 29 });
  button(ctx, BTN.howTo, "HOW TO PLAY", { hover: ui.hoverId === "howTo", color: "#c9b8a3", size: 21 });
  text(ctx, `Run seed ${run.seed}  ·  keyboard + mouse  ·  no two climbs alike`, 640, 646, 16, PAL.dim, "center", false);

  // A fan of starter cards along the bottom.
  const fan = ["emberJab", "kindleSpark", "detonate", "ashGuard", "sovereignPyre"];
  fan.forEach((id, i) => {
    drawCard(ctx, 640 - 330 + i * 138, 668 - (i === 2 ? 22 : Math.abs(i - 2) * -6), 124, 174, cardDef({ id, up: false }), false, {});
  });
  if (ui.showHelp) drawHelp(ctx);
}

function drawRest(ctx, run, ui) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 620);
  drawTopBar(ctx, run, ui);
  drawIcon(ctx, "camp", 640, 218, 74, PAL.ember);
  text(ctx, "A HEARTH IN THE STAIRWELL", 640, 330, 38, PAL.gold, "center", true, true);
  if (ui.restMode === "upgrade") {
    text(ctx, "Choose a card to upgrade (gold + means stronger forever)", 640, 376, 21, PAL.text, "center", false);
    const plain = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up).slice(0, 14);
    plain.forEach(({ inst, i }, k) => {
      const x = 640 - (plain.length * 96) / 2 + k * 96;
      drawCard(ctx, x, 420, 88, 124, cardDef({ id: inst.id, up: true }), true, { glow: ui.hoverId === `upgrade:${i}` });
    });
    button(ctx, { x: 540, y: 606, w: 200, h: 52 }, "BACK", { hover: ui.hoverId === "restBack", color: "#c9b8a3", size: 22 });
  } else {
    text(ctx, "The fire is small and honest. Choose one:", 640, 376, 21, PAL.dim, "center", false);
    button(ctx, { x: 330, y: 430, w: 280, h: 76 }, `REST  +${Math.floor(run.maxHp * 0.3)} HP`, { hover: ui.hoverId === "restHeal", size: 26 });
    button(ctx, { x: 670, y: 430, w: 280, h: 76 }, "UPGRADE A CARD", { hover: ui.hoverId === "restUpgrade", color: PAL.gold, size: 26 });
    text(ctx, `Current HP ${run.hp} / ${run.maxHp}`, 640, 556, 20, PAL.text);
  }
  messageBanner(ctx, run, 726);
}

function drawShop(ctx, run, ui) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 620);
  drawTopBar(ctx, run, ui);
  text(ctx, "THE PEDLAR OF SMALL FIRES", 640, 108, 38, PAL.gold, "center", true, true);
  text(ctx, `"Gold is no use to the dead, warden."   You carry ${run.gold} gold.`, 640, 148, 19, PAL.dim, "center", false);
  run.shop.cards.forEach((item, i) => {
    const x = 150 + i * 196;
    drawCard(ctx, x, 196, 168, 235, cardDef({ id: item.id, up: false }), false, {
      dim: item.sold || run.gold < item.price, glow: ui.hoverId === `shop:${i}` && !item.sold,
    });
    if (item.sold) text(ctx, "SOLD", x + 84, 314, 34, PAL.red);
    else {
      drawIcon(ctx, "coin", x + 52, 462, 15, PAL.gold);
      text(ctx, `${item.price} gold`, x + 70, 463, 21, run.gold >= item.price ? PAL.gold : PAL.red, "left");
    }
  });
  // Heal + relic offers.
  panel(ctx, 150, 520, 360, 150);
  drawIcon(ctx, "camp", 206, 580, 30, PAL.ember);
  text(ctx, "Hot meal: heal 20 HP", 248, 566, 21, PAL.text, "left");
  button(ctx, { x: 248, y: 596, w: 170, h: 48 }, run.shop.healed ? "EATEN" : `${run.shop.healPrice} GOLD`, {
    hover: ui.hoverId === "shopHeal", disabled: run.shop.healed || run.gold < run.shop.healPrice, size: 20,
  });
  panel(ctx, 550, 520, 430, 150);
  if (run.shop.relicId) {
    const relic = { id: run.shop.relicId };
    drawIcon(ctx, "crown", 606, 580, 30, PAL.gold);
    text(ctx, "A relic, wrapped in ash-cloth", 648, 556, 21, PAL.text, "left");
    text(ctx, "Its name is revealed when bought.", 648, 584, 16, PAL.dim, "left", false);
    button(ctx, { x: 648, y: 606, w: 190, h: 48 }, run.shop.relicSold ? "SOLD" : `${run.shop.relicPrice} GOLD`, {
      hover: ui.hoverId === "shopRelic", disabled: run.shop.relicSold || run.gold < run.shop.relicPrice, size: 20,
    });
    void relic;
  }
  button(ctx, BTN.leave, "CLIMB ON", { hover: ui.hoverId === "leave", size: 23 });
  messageBanner(ctx, run, 766);
}

function drawEvent(ctx, run, ui) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 620);
  drawTopBar(ctx, run, ui);
  panel(ctx, 300, 150, 680, 470);
  drawIcon(ctx, "omen", 640, 228, 40, PAL.violet);
  text(ctx, run.event.title, 640, 302, 38, PAL.gold, "center", true, true);
  run.event.body.forEach((ln, i) => text(ctx, ln, 640, 352 + i * 30, 20, PAL.text, "center", false));
  run.event.choices.forEach((choice, i) => {
    const rect = { x: 400, y: 440 + i * 66, w: 480, h: 54 };
    button(ctx, rect, choice.label, { hover: ui.hoverId === `event:${i}`, color: "#c9b8a3", size: choice.label.length > 38 ? 17 : 20 });
  });
}

function drawEnd(ctx, run, ui, won) {
  drawBackdrop(ctx, VIEW_W, VIEW_H, 620);
  if (won) drawPlayer(ctx, 640, 520, 1.25);
  else drawEnemy(ctx, "sovereign", 640, 540, 1.1);
  text(ctx, won ? "THE STAIR IS YOURS" : "THE EMBER GOES OUT", 640, 140, 62, won ? PAL.gold : PAL.red, "center", true, true);
  text(ctx, won
    ? "The Cinder Sovereign kneels in its own ash. Dawn, at last, over the stair."
    : "Your deck scatters like sparks. The stair keeps climbing without you.",
    640, 196, 21, PAL.text, "center", false);
  panel(ctx, 440, 596 - 190, 400, 128);
  const floor = run.currentNodeId === null ? 0 : run.map.nodes[run.currentNodeId].row + 1;
  text(ctx, `Floors climbed: ${floor} / 13`, 640, 442, 21, PAL.text);
  text(ctx, `Battles fought: ${run.stats.battles}   Cards played: ${run.stats.cardsPlayed}`, 640, 476, 20, PAL.dim, "center", false);
  text(ctx, `Damage dealt: ${run.stats.damageDealt}   Deck: ${run.deck.length} cards   Relics: ${run.relics.length}`, 640, 508, 20, PAL.dim, "center", false);
  button(ctx, BTN.again, "CLIMB AGAIN", { hover: ui.hoverId === "again", size: 27 });
  text(ctx, "A new seed, a new stair, a new deck.", 640, 656, 16, PAL.dim, "center", false);
}

function drawDeckOverlay(ctx, run) {
  ctx.fillStyle = "rgba(10,6,18,0.88)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, `YOUR DECK — ${run.deck.length} CARDS`, 640, 62, 34, PAL.gold, "center", true, true);
  text(ctx, "Click anywhere or press D / Esc to close", 640, 96, 17, PAL.dim, "center", false);
  const sorted = run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  const perRow = 9;
  sorted.forEach((inst, i) => {
    const col = i % perRow, row = Math.floor(i / perRow);
    const x = 640 - (perRow * 128) / 2 + col * 128;
    const y = 124 + row * 176;
    if (y > 640) return;
    drawCard(ctx, x, y, 116, 162, cardDef(inst), inst.up, {});
  });
}

function drawHelp(ctx) {
  ctx.fillStyle = "rgba(10,6,18,0.9)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 250, 84, 780, 632);
  text(ctx, "HOW TO PLAY", 640, 132, 40, PAL.gold, "center", true, true);
  const lines = [
    ["Goal", "Climb 12 floors of branching rooms and defeat the Cinder Sovereign."],
    ["Combat", "You have 3 Energy each turn and draw 5 cards. Click a card, then"],
    ["", "click its target. Number keys 1-9 select cards; E ends the turn."],
    ["Intents", "The bubble over each enemy is exactly what it will do next turn."],
    ["", "Block absorbs damage and fades at the start of your turn."],
    ["Kindle", "Some cards gain Kindle. Detonate spends it all for huge damage."],
    ["Burn", "Burning enemies take damage equal to their Burn each turn."],
    ["Weak / Vuln", "Weak: deals 25% less. Vulnerable: takes 50% more."],
    ["Deck", "Win fights to add cards. Skipping keeps the deck lean and strong."],
    ["Rooms", "Elites drop relics. Hearths heal or upgrade. Death ends the run."],
  ];
  lines.forEach(([head, body], i) => {
    if (head) text(ctx, head, 320, 192 + i * 42, 20, PAL.flame, "left");
    text(ctx, body, 470, 192 + i * 42, 19, PAL.text, "left", false);
  });
  text(ctx, "Click anywhere or press Esc to close", 640, 668, 17, PAL.dim, "center", false);
}

export function drawGame(ctx, run, ui, time = 0) {
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (run.screen === "title") drawTitle(ctx, run, ui, time);
  else if (run.screen === "map") drawMap(ctx, run, ui, time);
  else if (run.screen === "combat") drawCombat(ctx, run, ui, time);
  else if (run.screen === "reward") drawReward(ctx, run, ui);
  else if (run.screen === "rest") drawRest(ctx, run, ui);
  else if (run.screen === "shop") drawShop(ctx, run, ui);
  else if (run.screen === "event") drawEvent(ctx, run, ui);
  else if (run.screen === "victory") drawEnd(ctx, run, ui, true);
  else if (run.screen === "defeat") drawEnd(ctx, run, ui, false);
  if (ui.showDeck && run.screen !== "title") drawDeckOverlay(ctx, run);
  if (ui.showHelp && run.screen !== "title") drawHelp(ctx);
}

// Clickable regions for the current screen, topmost last.
export function getHitboxes(run, ui) {
  const boxes = [];
  const add = (id, rect, data) => boxes.push({ id, ...rect, data });
  if (ui.showDeck || ui.showHelp) {
    add("closeOverlay", { x: 0, y: 0, w: VIEW_W, h: VIEW_H });
    return boxes;
  }
  if (run.screen === "title") {
    add("start", BTN.start);
    add("howTo", BTN.howTo);
  } else if (run.screen === "combat" && run.combat) {
    const c = run.combat;
    c.enemies.forEach((enemy, i) => {
      if (!enemy.dead) {
        const slot = enemySlot(i, c.enemies.length, enemy.boss);
        add(`enemy:${i}`, { x: slot.x - 100, y: 196, w: 200, h: 330 }, i);
      }
    });
    c.hand.forEach((inst, i) => add(`hand:${i}`, handCardRect(i, c.hand.length), i));
    add("endTurn", BTN.endTurn);
  } else if (run.screen === "map") {
    for (const node of reachableNodes(run)) {
      const pos = mapNodePos(node);
      const r = node.type === "boss" ? 40 : 30;
      add(`node:${node.id}`, { x: pos.x - r, y: pos.y - r, w: r * 2, h: r * 2 }, node.id);
    }
  } else if (run.screen === "reward" && run.reward) {
    run.reward.choices.forEach((id, i) => add(`reward:${i}`, rewardCardRect(i, run.reward.choices.length), i));
    add("rewardSkip", BTN.rewardSkip);
  } else if (run.screen === "rest") {
    if (ui.restMode === "upgrade") {
      const plain = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up).slice(0, 14);
      plain.forEach(({ i }, k) => {
        const x = 640 - (plain.length * 96) / 2 + k * 96;
        add(`upgrade:${i}`, { x, y: 420, w: 88, h: 124 }, i);
      });
      add("restBack", { x: 540, y: 606, w: 200, h: 52 });
    } else {
      add("restHeal", { x: 330, y: 430, w: 280, h: 76 });
      add("restUpgrade", { x: 670, y: 430, w: 280, h: 76 });
    }
  } else if (run.screen === "shop" && run.shop) {
    run.shop.cards.forEach((item, i) => add(`shop:${i}`, { x: 150 + i * 196, y: 196, w: 168, h: 235 }, i));
    add("shopHeal", { x: 248, y: 596, w: 170, h: 48 });
    add("shopRelic", { x: 648, y: 606, w: 190, h: 48 });
    add("leave", BTN.leave);
  } else if (run.screen === "event" && run.event) {
    run.event.choices.forEach((choice, i) => add(`event:${i}`, { x: 400, y: 440 + i * 66, w: 480, h: 54 }, i));
  } else if (run.screen === "victory" || run.screen === "defeat") {
    add("again", BTN.again);
  }
  if (run.screen !== "title") {
    add("deckBtn", { x: 1086, y: 10, w: 118, h: 36 });
    add("helpBtn", { x: 1225, y: 11, w: 34, h: 34 });
  }
  return boxes;
}
