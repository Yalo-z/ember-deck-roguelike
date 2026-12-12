// Card definitions for Emberfall. Every card is data: the combat engine
// reads `fx`, the renderer reads `lines` and `art`. Upgrades override
// cost / fx / lines through `up`.

export const CARD_DEFS = {
  emberJab: {
    name: "Ember Jab", cost: 1, type: "Attack", rarity: "Starter", target: "enemy", art: "jab",
    lines: ["Deal 6 damage."], fx: { dmg: 6 },
    up: { lines: ["Deal 9 damage."], fx: { dmg: 9 } },
  },
  ashGuard: {
    name: "Ashen Guard", cost: 1, type: "Skill", rarity: "Starter", target: "self", art: "guard",
    lines: ["Gain 5 Block."], fx: { block: 5 },
    up: { lines: ["Gain 8 Block."], fx: { block: 8 } },
  },
  kindleSpark: {
    name: "Kindle Spark", cost: 0, type: "Attack", rarity: "Starter", target: "enemy", art: "spark",
    lines: ["Deal 3 damage.", "Gain 1 Kindle."], fx: { dmg: 3, kindle: 1 },
    up: { lines: ["Deal 5 damage.", "Gain 1 Kindle."], fx: { dmg: 5, kindle: 1 } },
  },
  cinderSweep: {
    name: "Cinder Sweep", cost: 1, type: "Attack", rarity: "Common", target: "all", art: "sweep",
    lines: ["Deal 4 damage to", "ALL enemies."], fx: { dmg: 4 },
    up: { lines: ["Deal 6 damage to", "ALL enemies."], fx: { dmg: 6 } },
  },
  coalToss: {
    name: "Coal Toss", cost: 1, type: "Attack", rarity: "Common", target: "enemy", art: "coal",
    lines: ["Deal 8 damage."], fx: { dmg: 8 },
    up: { lines: ["Deal 11 damage."], fx: { dmg: 11 } },
  },
  sootScreen: {
    name: "Soot Screen", cost: 1, type: "Skill", rarity: "Common", target: "self", art: "screen",
    lines: ["Gain 7 Block."], fx: { block: 7 },
    up: { lines: ["Gain 10 Block."], fx: { block: 10 } },
  },
  quickStoke: {
    name: "Quick Stoke", cost: 0, type: "Skill", rarity: "Common", target: "self", art: "stoke", exhaust: true,
    lines: ["Gain 1 Kindle.", "Draw 1 card.", "Exhaust."], fx: { kindle: 1, draw: 1 },
    up: { lines: ["Gain 2 Kindle.", "Draw 1 card.", "Exhaust."], fx: { kindle: 2, draw: 1 } },
  },
  stokeHeart: {
    name: "Stoke the Heart", cost: 1, type: "Skill", rarity: "Common", target: "self", art: "heart",
    lines: ["Gain 2 Kindle."], fx: { kindle: 2 },
    up: { lines: ["Gain 3 Kindle."], fx: { kindle: 3 } },
  },
  heavyBellows: {
    name: "Heavy Bellows", cost: 2, type: "Attack", rarity: "Common", target: "enemy", art: "bellows",
    lines: ["Deal 13 damage."], fx: { dmg: 13 },
    up: { lines: ["Deal 17 damage."], fx: { dmg: 17 } },
  },
  braceFlue: {
    name: "Brace the Flue", cost: 2, type: "Skill", rarity: "Common", target: "self", art: "brace",
    lines: ["Gain 11 Block.", "Draw 1 card."], fx: { block: 11, draw: 1 },
    up: { lines: ["Gain 14 Block.", "Draw 1 card."], fx: { block: 14, draw: 1 } },
  },
  tripKiln: {
    name: "Trip the Kiln", cost: 1, type: "Attack", rarity: "Common", target: "enemy", art: "trip",
    lines: ["Deal 5 damage.", "Apply 1 Weak."], fx: { dmg: 5, weak: 1 },
    up: { lines: ["Deal 7 damage.", "Apply 2 Weak."], fx: { dmg: 7, weak: 2 } },
  },
  glassShard: {
    name: "Glass Shard", cost: 1, type: "Attack", rarity: "Common", target: "enemy", art: "shard",
    lines: ["Deal 4 damage.", "Apply 1 Vulnerable."], fx: { dmg: 4, vuln: 1 },
    up: { lines: ["Deal 6 damage.", "Apply 2 Vulnerable."], fx: { dmg: 6, vuln: 2 } },
  },
  patchCloak: {
    name: "Patchwork Cloak", cost: 1, type: "Skill", rarity: "Common", target: "self", art: "cloak", exhaust: true,
    lines: ["Gain 6 Block.", "Heal 2 HP.", "Exhaust."], fx: { block: 6, heal: 2 },
    up: { lines: ["Gain 8 Block.", "Heal 4 HP.", "Exhaust."], fx: { block: 8, heal: 4 } },
  },
  ashDart: {
    name: "Ash Dart", cost: 0, type: "Attack", rarity: "Common", target: "enemy", art: "dart",
    lines: ["Deal 2 damage.", "Draw 1 card."], fx: { dmg: 2, draw: 1 },
    up: { lines: ["Deal 4 damage.", "Draw 1 card."], fx: { dmg: 4, draw: 1 } },
  },
  detonate: {
    name: "Detonate", cost: 2, type: "Attack", rarity: "Uncommon", target: "enemy", art: "detonate",
    lines: ["Spend ALL Kindle", "Deal 5 + 4 per", "Kindle damage."], fx: { dmg: 5, dmgPerKindle: 4, spendKindle: true },
    up: { lines: ["Spend ALL Kindle", "Deal 7 + 5 per", "Kindle damage."], fx: { dmg: 7, dmgPerKindle: 5, spendKindle: true } },
  },
  emberAegis: {
    name: "Ember Aegis", cost: 2, type: "Skill", rarity: "Uncommon", target: "self", art: "aegis",
    lines: ["Gain 6 Block,", "+2 per Kindle.", "Keep your Kindle."], fx: { block: 6, blockPerKindle: 2 },
    up: { lines: ["Gain 8 Block,", "+3 per Kindle.", "Keep your Kindle."], fx: { block: 8, blockPerKindle: 3 } },
  },
  chainSparks: {
    name: "Chain of Sparks", cost: 1, type: "Attack", rarity: "Uncommon", target: "enemy", art: "chain",
    lines: ["Deal 3 damage", "3 times."], fx: { dmg: 3, hits: 3 },
    up: { lines: ["Deal 4 damage", "3 times."], fx: { dmg: 4, hits: 3 } },
  },
  brandWicked: {
    name: "Brand the Wicked", cost: 1, type: "Skill", rarity: "Uncommon", target: "enemy", art: "brand",
    lines: ["Apply 3 Burn.", "Apply 1 Vulnerable."], fx: { burn: 3, vuln: 1 },
    up: { lines: ["Apply 4 Burn.", "Apply 2 Vulnerable."], fx: { burn: 4, vuln: 2 } },
  },
  smokeVeil: {
    name: "Smoke Veil", cost: 1, type: "Skill", rarity: "Uncommon", target: "self", art: "veil",
    lines: ["Gain 8 Block.", "Apply 1 Weak to", "ALL enemies."], fx: { block: 8, weakAll: 1 },
    up: { lines: ["Gain 11 Block.", "Apply 1 Weak to", "ALL enemies."], fx: { block: 11, weakAll: 1 } },
  },
  doubleBellows: {
    name: "Double Bellows", cost: 1, type: "Skill", rarity: "Uncommon", target: "self", art: "double", exhaust: true,
    lines: ["Gain 2 Energy.", "Draw 1 card.", "Exhaust."], fx: { energy: 2, draw: 1 },
    up: { cost: 0, lines: ["Gain 2 Energy.", "Draw 1 card.", "Exhaust."], fx: { energy: 2, draw: 1 } },
  },
  furnaceHymn: {
    name: "Furnace Hymn", cost: 1, type: "Power", rarity: "Uncommon", target: "self", art: "hymn",
    lines: ["POWER", "At turn start,", "gain 1 Kindle."], fx: { power: "hymn" },
    up: { cost: 0, lines: ["POWER", "At turn start,", "gain 1 Kindle."], fx: { power: "hymn" } },
  },
  ashenMantle: {
    name: "Ashen Mantle", cost: 2, type: "Power", rarity: "Uncommon", target: "self", art: "mantle",
    lines: ["POWER", "At turn start,", "gain 4 Block."], fx: { power: "mantle" },
    up: { lines: ["POWER", "At turn start,", "gain 6 Block."], fx: { power: "mantle", powerAmt: 6 } },
  },
  recycleAsh: {
    name: "Recycle the Ash", cost: 1, type: "Skill", rarity: "Uncommon", target: "self", art: "recycle",
    lines: ["Exhaust a random", "card in hand.", "Gain 1 Energy.", "Draw 2 cards."], fx: { exhaustRandom: 1, energy: 1, draw: 2 },
    up: { lines: ["Exhaust a random", "card in hand.", "Gain 1 Energy.", "Draw 3 cards."], fx: { exhaustRandom: 1, energy: 1, draw: 3 } },
  },
  kilnHeart: {
    name: "Heart of the Kiln", cost: 2, type: "Power", rarity: "Rare", target: "self", art: "kilnheart",
    lines: ["POWER", "Gain 2 Strength.", "Gain 2 Kindle."], fx: { power: "kilnheart", strength: 2, kindle: 2 },
    up: { lines: ["POWER", "Gain 3 Strength.", "Gain 2 Kindle."], fx: { power: "kilnheart", strength: 3, kindle: 2 } },
  },
  sovereignPyre: {
    name: "Sovereign's Pyre", cost: 3, type: "Attack", rarity: "Rare", target: "all", art: "pyre", exhaust: true,
    lines: ["Deal 16 damage", "to ALL enemies.", "Apply 2 Burn.", "Exhaust."], fx: { dmg: 16, burn: 2 },
    up: { lines: ["Deal 20 damage", "to ALL enemies.", "Apply 3 Burn.", "Exhaust."], fx: { dmg: 20, burn: 3 } },
  },
  grandDetonation: {
    name: "Grand Detonation", cost: 2, type: "Attack", rarity: "Rare", target: "all", art: "grand",
    lines: ["Spend ALL Kindle", "Deal 4 + 3 per", "Kindle to ALL."], fx: { dmg: 4, dmgPerKindle: 3, spendKindle: true },
    up: { lines: ["Spend ALL Kindle", "Deal 6 + 4 per", "Kindle to ALL."], fx: { dmg: 6, dmgPerKindle: 4, spendKindle: true } },
  },
  phoenixLiturgy: {
    name: "Phoenix Liturgy", cost: 2, type: "Skill", rarity: "Rare", target: "self", art: "phoenix", exhaust: true,
    lines: ["Heal 12 HP.", "Gain 3 Kindle.", "Exhaust."], fx: { heal: 12, kindle: 3 },
    up: { lines: ["Heal 16 HP.", "Gain 3 Kindle.", "Exhaust."], fx: { heal: 16, kindle: 3 } },
  },
  perfectBellows: {
    name: "Perfect Bellows", cost: 0, type: "Skill", rarity: "Rare", target: "self", art: "perfect", exhaust: true,
    lines: ["Draw 3 cards.", "Exhaust."], fx: { draw: 3 },
    up: { lines: ["Draw 4 cards.", "Exhaust."], fx: { draw: 4 } },
  },
  lastEmber: {
    name: "The Last Ember", cost: 1, type: "Attack", rarity: "Rare", target: "enemy", art: "last", retain: true,
    lines: ["RETAIN", "Deal 7 damage,", "+7 if the enemy", "is Burning."], fx: { dmg: 7, bonusVsBurn: 7 },
    up: { lines: ["RETAIN", "Deal 10 damage,", "+10 if Burning."], fx: { dmg: 10, bonusVsBurn: 10 } },
  },
};

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, up: upgraded };
}

export function cardDef(inst) {
  const base = CARD_DEFS[inst.id];
  if (!inst.up || !base.up) return base;
  return { ...base, ...base.up, fx: { ...base.fx, ...(base.up.fx || {}) } };
}

export function starterDeck() {
  return [
    makeCard("emberJab"), makeCard("emberJab"), makeCard("emberJab"), makeCard("emberJab"),
    makeCard("ashGuard"), makeCard("ashGuard"), makeCard("ashGuard"), makeCard("ashGuard"),
    makeCard("kindleSpark"), makeCard("cinderSweep"),
  ];
}

export function rewardPool() {
  return Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity !== "Starter");
}

export function rollRewardCards(rng, count) {
  const pool = rewardPool();
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const want = roll < 0.55 ? "Common" : roll < 0.88 ? "Uncommon" : "Rare";
    const tier = pool.filter((id) => CARD_DEFS[id].rarity === want && !picks.includes(id));
    if (tier.length) picks.push(tier[Math.floor(rng() * tier.length)]);
  }
  return picks;
}
