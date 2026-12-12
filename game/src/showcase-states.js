// Deterministic showcase states for screenshots: ?shot=combat|map|
// reward|boss&seed=N renders a rich, honest mid-run moment of the game
// itself, built through the same engine functions real play uses.

import { makeCard } from "./cards.js";
import { createRun, startCombat } from "./combat-engine.js";
import { spawnEnemy } from "./enemies.js";
import { buildReward, grantRelic } from "./run-flow.js";
import { nodeById, reachableNodes } from "./run-map.js";

function grownDeck() {
  return [
    makeCard("emberJab"), makeCard("emberJab", true), makeCard("ashGuard"), makeCard("ashGuard", true),
    makeCard("kindleSpark"), makeCard("cinderSweep"), makeCard("coalToss"), makeCard("stokeHeart"),
    makeCard("detonate"), makeCard("chainSparks"), makeCard("smokeVeil"), makeCard("brandWicked"),
    makeCard("emberAegis"), makeCard("furnaceHymn"), makeCard("heavyBellows"), makeCard("glassShard"),
  ];
}

function climbTo(run, floors) {
  for (let i = 0; i < floors; i++) {
    const options = reachableNodes(run);
    const node = options[Math.floor(options.length / 2)];
    node.visited = true;
    run.currentNodeId = node.id;
  }
}

export function buildShowcase(kind, seed) {
  const run = createRun(seed);
  run.deck = grownDeck();
  run.gold = 137;
  grantRelic(run, "sootPearl");
  grantRelic(run, "brassBellows");
  grantRelic(run, "mendingCoal");

  if (kind === "map") {
    climbTo(run, 5);
    run.hp = 54;
    run.screen = "map";
    run.message = "Choose the road ahead. Lit nodes are open; the Sovereign waits above.";
    return run;
  }

  if (kind === "reward") {
    climbTo(run, 4);
    const node = nodeById(run.map, run.currentNodeId);
    node.type = "elite";
    startCombat(run, node);
    run.combat.enemies.forEach((e) => { e.dead = true; e.hp = 0; });
    run.hp = 49;
    buildReward(run);
    // The elite dropped the Glass Eye, so four choices are on offer.
    run.reward.choices = ["detonate", "sovereignPyre", "emberAegis", "grandDetonation"];
    return run;
  }

  // combat and boss: a mid-fight turn with intents, statuses and Kindle.
  climbTo(run, kind === "boss" ? 12 : 6);
  const node = nodeById(run.map, run.currentNodeId);
  if (kind === "boss") {
    const boss = nodeById(run.map, run.map.bossId);
    boss.visited = true;
    run.currentNodeId = boss.id;
    startCombat(run, boss);
  } else {
    node.type = "battle";
    startCombat(run, node);
    // A two-enemy fight for the cover shot: a slamming golem, a flurrying bat.
    run.combat.enemies = [spawnEnemy("coalGolem", run.rng), spawnEnemy("bellowsBat", run.rng)];
    run.combat.enemies[0].intentIdx = 1; // Slam 12
    run.combat.enemies[1].intentIdx = 2; // Flurry 3 x3
  }
  const c = run.combat;
  c.turn = kind === "boss" ? 4 : 3;
  c.energy = 2;
  c.kindle = 3;
  c.block = 9;
  c.strength = 1;
  c.powers = [{ id: "hymn", amt: 1, name: "Furnace Hymn" }];
  c.hand = [
    makeCard("detonate"), makeCard("emberJab", true), makeCard("smokeVeil"),
    makeCard("kindleSpark"), makeCard("chainSparks"),
  ];
  c.drawPile = c.drawPile.slice(0, 7);
  c.discardPile = [makeCard("ashGuard"), makeCard("coalToss"), makeCard("stokeHeart"), makeCard("cinderSweep")];
  c.exhaustPile = [makeCard("quickStoke")];
  run.hp = kind === "boss" ? 41 : 54;
  c.enemies.forEach((enemy, i) => {
    enemy.hp = Math.floor(enemy.maxHp * (i === 0 ? 0.62 : 0.8));
    if (kind === "boss") enemy.intentIdx = 0;
  });
  if (c.enemies[0]) { c.enemies[0].burn = 3; c.enemies[0].vuln = 1; }
  if (c.enemies[1]) { c.enemies[1].block = 6; c.enemies[1].weak = 1; }
  run.message = kind === "boss"
    ? "Turn 4 — the Sovereign telegraphs 14. Kindle 3 makes Detonate deal 18."
    : "Turn 3 — Golem slams for 12, Weak Bat flurries 2 x3. Block 9 up; Kindle 3 loaded.";
  run.floaters = [
    { text: "-12", target: "enemy0", color: "#ffd166", t: 0.25 },
    { text: "+9 Block", target: "player", color: "#9fd8e8", t: 0.45 },
  ];
  run.screen = "combat";
  return run;
}
