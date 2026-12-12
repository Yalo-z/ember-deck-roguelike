// Emberfall boot and state machine: wires the engine, renderer and
// input together, runs the animation loop, and handles ?shot= states.

import { cardDef } from "./cards.js";
import { createRun, endTurn, livingEnemies, playCard, startCombat } from "./combat-engine.js";
import { attachInput } from "./input-controls.js";
import { VIEW_H, VIEW_W, drawGame } from "./render-screens.js";
import {
  buildReward, buyShopCard, buyShopHeal, buyShopRelic, chooseEvent, enterNode,
  leaveToMap, restHeal, restUpgrade, takeRewardCard,
} from "./run-flow.js";
import { nodeById } from "./run-map.js";
import { buildShowcase } from "./showcase-states.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener("resize", fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get("seed"));
const shot = params.get("shot");

const app = {
  run: null,
  ui: { hoverId: null, selected: null, targetIdx: null, showDeck: false, showHelp: false, restMode: null, playerFlash: 0 },
  onAction,
};

function newRun(seed) {
  app.run = createRun(seed || Math.floor(Math.random() * 900000) + 1000);
  app.ui.selected = null;
  app.ui.restMode = null;
}

if (shot && ["combat", "map", "reward", "boss"].includes(shot)) {
  app.run = buildShowcase(shot, seedParam || 7);
  if (shot === "combat") app.ui.selected = 0;
} else {
  newRun(seedParam || 0);
}

function afterCombatCheck() {
  const run = app.run;
  const c = run.combat;
  if (!c || !c.over) return;
  app.ui.selected = null;
  if (!c.won) {
    run.screen = "defeat";
    sfx.lose();
  } else if (c.nodeType === "boss") {
    run.screen = "victory";
    sfx.win();
  } else {
    buildReward(run);
    sfx.win();
  }
}

function tryPlay(handIdx, targetIdx = -1) {
  const run = app.run;
  const def = cardDef(run.combat.hand[handIdx]);
  const hpBefore = run.hp;
  const result = playCard(run, handIdx, targetIdx);
  if (!result.ok) {
    run.message = result.reason;
    return;
  }
  app.ui.selected = null;
  if (def.type === "Attack") sfx.hit();
  else if (def.fx.block) sfx.block();
  else sfx.card();
  if (run.hp < hpBefore) app.ui.playerFlash = 1;
  afterCombatCheck();
}

function selectOrPlay(handIdx) {
  const run = app.run;
  const inst = run.combat.hand[handIdx];
  if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > run.combat.energy) {
    run.message = `${def.name} costs ${def.cost} Energy — you have ${run.combat.energy}.`;
    return;
  }
  if (def.target === "enemy") {
    app.ui.selected = app.ui.selected === handIdx ? null : handIdx;
    const living = livingEnemies(run);
    app.ui.targetIdx = living.length ? run.combat.enemies.indexOf(living[0]) : null;
    sfx.click();
  } else {
    tryPlay(handIdx);
  }
}

function doEndTurn() {
  const run = app.run;
  if (run.screen !== "combat" || !run.combat || run.combat.over) return;
  const hpBefore = run.hp;
  app.ui.selected = null;
  endTurn(run);
  if (run.hp < hpBefore) { app.ui.playerFlash = 1; sfx.hurt(); }
  afterCombatCheck();
}

function onAction(id, data) {
  const run = app.run;
  const ui = app.ui;
  if (id === "closeOverlay" || id === "escape") {
    if (ui.showDeck || ui.showHelp) { ui.showDeck = false; ui.showHelp = false; }
    else ui.selected = null;
    return;
  }
  if (id === "toggleDeck" || id === "deckBtn") { ui.showDeck = !ui.showDeck; ui.showHelp = false; return; }
  if (id === "toggleHelp" || id === "helpBtn" || id === "howTo") { ui.showHelp = !ui.showHelp; ui.showDeck = false; return; }
  if (ui.showDeck || ui.showHelp) return;

  if (id === "start") {
    run.screen = "map";
    run.message = "Choose your first room. Lit nodes are open; the Sovereign waits above.";
    sfx.card();
  } else if (id === "again") {
    newRun(0);
    app.run.screen = "map";
    app.run.message = "A new stair. Choose your first room.";
  } else if (id.startsWith("hand:")) {
    selectOrPlay(data);
  } else if (id.startsWith("enemy:")) {
    if (ui.selected !== null) tryPlay(ui.selected, data);
    else { ui.targetIdx = data; }
  } else if (id === "endTurn" || id === "endTurnKey") {
    doEndTurn();
  } else if (id === "numberKey") {
    if (run.screen === "combat") selectOrPlay(data);
    else if (run.screen === "reward" && run.reward.choices[data]) { takeRewardCard(run, data); sfx.card(); }
  } else if (id === "confirmKey") {
    if (run.screen === "title") onAction("start", null);
    else if (run.screen === "combat" && ui.selected !== null && ui.targetIdx !== null) tryPlay(ui.selected, ui.targetIdx);
    else if (run.screen === "combat") doEndTurn();
  } else if (id === "cycleTarget") {
    if (run.screen === "combat") {
      const living = livingEnemies(run).map((e) => run.combat.enemies.indexOf(e));
      if (living.length) {
        const at = living.indexOf(ui.targetIdx);
        ui.targetIdx = living[(at + data + living.length) % living.length];
      }
    }
  } else if (id.startsWith("node:")) {
    const node = nodeById(run.map, data);
    enterNode(run, node);
    if (["battle", "elite", "boss"].includes(node.type)) startCombat(run, node);
    sfx.click();
  } else if (id.startsWith("reward:")) {
    takeRewardCard(run, data);
    sfx.card();
  } else if (id === "rewardSkip") {
    takeRewardCard(run, -1);
    sfx.click();
  } else if (id === "restHeal") {
    restHeal(run);
    sfx.win();
  } else if (id === "restUpgrade") {
    ui.restMode = "upgrade";
  } else if (id === "restBack") {
    ui.restMode = null;
  } else if (id.startsWith("upgrade:")) {
    if (restUpgrade(run, data)) { ui.restMode = null; sfx.card(); }
  } else if (id.startsWith("shop:")) {
    if (buyShopCard(run, data)) { sfx.coin(); run.message = "Added to your deck."; }
    else run.message = "You cannot afford that, or it is sold.";
  } else if (id === "shopHeal") {
    if (buyShopHeal(run)) { sfx.win(); run.message = "Warm and filling. +20 HP."; }
  } else if (id === "shopRelic") {
    if (buyShopRelic(run)) { sfx.coin(); run.message = `Relic gained: ${run.relics[run.relics.length - 1].name}.`; }
  } else if (id === "leave") {
    leaveToMap(run);
  } else if (id.startsWith("event:")) {
    chooseEvent(run, data);
    sfx.click();
  } else if (id === "empty") {
    ui.selected = null;
  }
}

attachInput(canvas, app);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const run = app.run;
  for (const f of run.floaters) f.t += dt * 0.9;
  run.floaters = run.floaters.filter((f) => f.t < 1.25);
  if (run.combat) for (const e of run.combat.enemies) e.flash = Math.max(0, e.flash - dt * 3);
  app.ui.playerFlash = Math.max(0, app.ui.playerFlash - dt * 3);
  drawGame(ctx, run, app.ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
