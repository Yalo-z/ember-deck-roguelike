// Combat engine: turns, energy, Kindle, Block, Burn, Weak, Vulnerable,
// enemy intents. Pure logic, no drawing, so it can be tested headlessly.

import { cardDef, starterDeck } from "./cards.js";
import { currentIntent, rollEncounter, spawnEnemy } from "./enemies.js";
import { generateMap, makeRng, nodeById, shuffle } from "./run-map.js";

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: "title",
    map: generateMap(rng),
    currentNodeId: null,
    deck: starterDeck(),
    hp: 72, maxHp: 72, gold: 60,
    relics: [],
    combat: null, reward: null, shop: null, event: null,
    message: "", log: [], floaters: [],
    stats: { battles: 0, cardsPlayed: 0, damageDealt: 0 },
  };
}

export function hasRelic(run, id) {
  return run.relics.some((r) => r.id === id);
}

function floater(run, text, target, color) {
  run.floaters.push({ text, target, color, t: 0 });
}

export function startCombat(run, node) {
  const ids = rollEncounter(run.rng, node.type, node.row);
  const combat = {
    nodeType: node.type, row: node.row,
    enemies: ids.map((id) => spawnEnemy(id, run.rng)),
    drawPile: shuffle(run.rng, run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, kindle: 0, strength: 0, block: 0,
    weak: 0, vuln: 0, powers: [], turn: 1, over: false, won: false,
  };
  if (hasRelic(run, "sootPearl")) combat.kindle += 1;
  if (hasRelic(run, "brassBellows")) combat.energy += 1;
  if (hasRelic(run, "kilnCrown")) combat.strength += 1;
  if (hasRelic(run, "ironwoodCharm")) combat.block += 6;
  run.combat = combat;
  run.screen = "combat";
  run.stats.battles++;
  drawCards(run, hasRelic(run, "ashenHourglass") ? 6 : 5);
  run.message = node.type === "boss"
    ? "The Cinder Sovereign rises from the throne of ash."
    : "Turn 1 — read the intents above each enemy, then play your hand.";
  return combat;
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = shuffle(run.rng, c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, raw) {
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  run.stats.damageDealt += dealt;
  const idx = run.combat.enemies.indexOf(enemy);
  floater(run, dealt > 0 ? `-${dealt}` : "Blocked", `enemy${idx}`, dealt > 0 ? "#ffd166" : "#9fd8e8");
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    floater(run, "Slain!", `enemy${idx}`, "#ff8c42");
  }
  return dealt;
}

function damagePlayer(run, raw, ignoreBlock = false) {
  const c = run.combat;
  let amount = raw;
  if (c.vuln > 0 && !ignoreBlock) amount = Math.floor(amount * 1.5);
  if (!ignoreBlock) {
    const blocked = Math.min(c.block, amount);
    c.block -= blocked;
    amount -= blocked;
  }
  run.hp -= amount;
  floater(run, amount > 0 ? `-${amount}` : "Blocked", "player", amount > 0 ? "#ff6b6b" : "#9fd8e8");
  if (run.hp <= 0) {
    if (hasRelic(run, "phoenixFeather") && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.floor(run.maxHp * 0.3);
      floater(run, "Phoenix Feather!", "player", "#ffb703");
      run.message = "The Phoenix Feather burns away — you rise at 30% HP.";
    } else {
      run.hp = 0;
      c.over = true;
      c.won = false;
    }
  }
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => !e.dead);
}

function checkWin(run) {
  const c = run.combat;
  if (!c.over && livingEnemies(run).length === 0) {
    c.over = true;
    c.won = true;
  }
  return c.over && c.won;
}

// Play hand[handIdx]; targetIdx is an index into combat.enemies for
// single-target cards. Returns { ok, reason }.
export function playCard(run, handIdx, targetIdx = -1) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, reason: "No fight." };
  const inst = c.hand[handIdx];
  if (!inst) return { ok: false, reason: "No card there." };
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, reason: "Not enough Energy." };
  let targets = [];
  if (def.target === "enemy") {
    const t = c.enemies[targetIdx];
    if (!t || t.dead) return { ok: false, reason: "Choose a living enemy." };
    targets = [t];
  } else if (def.target === "all") {
    targets = livingEnemies(run);
  }

  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  run.stats.cardsPlayed++;
  const fx = def.fx;
  const kindleSpent = fx.spendKindle ? c.kindle : 0;
  if (fx.spendKindle) c.kindle = 0;

  if (fx.exhaustRandom && c.hand.length) {
    const i = Math.floor(run.rng() * c.hand.length);
    const [gone] = c.hand.splice(i, 1);
    c.exhaustPile.push(gone);
    floater(run, `Exhausted ${cardDef(gone).name}`, "player", "#c9b8a3");
  }
  if (fx.strength) c.strength += fx.strength;
  if (fx.kindle) c.kindle += fx.kindle;
  if (fx.energy) c.energy += fx.energy;
  if (fx.block || fx.blockPerKindle) {
    const gained = (fx.block || 0) + (fx.blockPerKindle || 0) * c.kindle;
    c.block += gained;
    floater(run, `+${gained} Block`, "player", "#9fd8e8");
  }
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    floater(run, `+${healed} HP`, "player", "#8be08b");
  }
  if (fx.power) {
    c.powers.push({ id: fx.power, amt: fx.powerAmt || (fx.power === "mantle" ? 4 : 1), name: def.name });
    floater(run, def.name, "player", "#e0aaff");
  }
  for (const enemy of targets) {
    if (fx.burn) { enemy.burn += fx.burn; floater(run, `Burn ${enemy.burn}`, `enemy${c.enemies.indexOf(enemy)}`, "#ff8c42"); }
    if (fx.vuln) enemy.vuln += fx.vuln;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.dmg) {
      let per = fx.dmg + c.strength + (fx.dmgPerKindle || 0) * kindleSpent;
      if (fx.bonusVsBurn && enemy.burn > 0) per += fx.bonusVsBurn;
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) damageEnemy(run, enemy, per);
    }
  }
  if (fx.weakAll) for (const enemy of livingEnemies(run)) enemy.weak += fx.weakAll;
  if (fx.draw) drawCards(run, fx.draw);

  if (def.type === "Power" || def.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);

  run.message = `${def.name} played.`;
  checkWin(run);
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return { ok: false };
  // Discard the hand, keeping Retain cards.
  const kept = [];
  for (const inst of c.hand) {
    if (cardDef(inst).retain) kept.push(inst);
    else c.discardPile.push(inst);
  }
  c.hand = kept;

  // Enemies act on the intents they telegraphed.
  for (const enemy of c.enemies) {
    if (enemy.dead || c.over) continue;
    if (enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      floater(run, `Burn -${enemy.burn}`, `enemy${c.enemies.indexOf(enemy)}`, "#ff8c42");
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) { enemy.dead = true; floater(run, "Burned away!", `enemy${c.enemies.indexOf(enemy)}`, "#ff8c42"); continue; }
    }
    enemy.block = 0;
    const intent = currentIntent(enemy);
    if (intent.kind === "attack") {
      let per = intent.dmg + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (intent.hits || 1) && !c.over; h++) damagePlayer(run, per);
    } else if (intent.kind === "block") {
      enemy.block += intent.amt;
      floater(run, `+${intent.amt} Block`, `enemy${c.enemies.indexOf(enemy)}`, "#9fd8e8");
    } else if (intent.kind === "buff") {
      enemy.strength += intent.str;
      floater(run, `+${intent.str} Strength`, `enemy${c.enemies.indexOf(enemy)}`, "#e0aaff");
    } else if (intent.kind === "debuff") {
      if (intent.weak) c.weak += intent.weak;
      if (intent.vuln) c.vuln += intent.vuln;
      floater(run, intent.label, "player", "#c9b8a3");
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    enemy.intentIdx++;
  }
  if (checkWin(run) || c.over) return { ok: true };

  // New player turn.
  c.turn++;
  c.block = 0;
  c.energy = c.maxEnergy;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  for (const power of c.powers) {
    if (power.id === "hymn") c.kindle += power.amt;
    if (power.id === "mantle") c.block += power.amt;
  }
  drawCards(run, 5);
  run.message = `Turn ${c.turn} — Energy refilled. Kindle: ${c.kindle}.`;
  return { ok: true };
}

export function currentFloor(run) {
  if (run.currentNodeId === null) return 0;
  return nodeById(run.map, run.currentNodeId).row + 1;
}
