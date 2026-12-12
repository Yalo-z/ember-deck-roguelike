// Enemy definitions: hit points, sprite kind and the intent cycle each
// enemy telegraphs. Intents repeat in order, so a fight can be planned.

export const ENEMY_DEFS = {
  sootImp: {
    name: "Soot Imp", hp: [24, 30], art: "imp",
    pattern: [
      { kind: "attack", dmg: 6, label: "Poke" },
      { kind: "attack", dmg: 4, hits: 2, label: "Double Poke" },
      { kind: "buff", str: 2, label: "Stoke" },
    ],
  },
  kilnHound: {
    name: "Kiln Hound", hp: [34, 42], art: "hound",
    pattern: [
      { kind: "attack", dmg: 8, label: "Bite" },
      { kind: "charge", label: "Crouch" },
      { kind: "attack", dmg: 14, label: "Lunge" },
    ],
  },
  bellowsBat: {
    name: "Bellows Bat", hp: [22, 28], art: "bat",
    pattern: [
      { kind: "attack", dmg: 5, label: "Swoop" },
      { kind: "debuff", weak: 1, label: "Screech" },
      { kind: "attack", dmg: 3, hits: 3, label: "Flurry" },
    ],
  },
  ashWraith: {
    name: "Ash Wraith", hp: [38, 46], art: "wraith",
    pattern: [
      { kind: "debuff", vuln: 1, label: "Unravel" },
      { kind: "attack", dmg: 9, label: "Cold Hand" },
      { kind: "block", amt: 10, label: "Veil" },
      { kind: "attack", dmg: 11, label: "Grave Chill" },
    ],
  },
  coalGolem: {
    name: "Coal Golem", hp: [52, 62], art: "golem",
    pattern: [
      { kind: "block", amt: 12, label: "Harden" },
      { kind: "attack", dmg: 12, label: "Slam" },
      { kind: "buff", str: 3, label: "Ignite" },
      { kind: "attack", dmg: 10, label: "Backhand" },
    ],
  },
  glassRevenant: {
    name: "Glass Revenant", hp: [44, 52], art: "revenant",
    pattern: [
      { kind: "attack", dmg: 7, hits: 2, label: "Shard Fan" },
      { kind: "debuff", weak: 2, label: "Dazzle" },
      { kind: "attack", dmg: 15, label: "Mirror Cut" },
    ],
  },
  furnaceKnight: {
    name: "Furnace Knight", hp: [78, 88], art: "knight", elite: true,
    pattern: [
      { kind: "attack", dmg: 11, label: "Ember Slash" },
      { kind: "block", amt: 14, label: "Raise Shield" },
      { kind: "attack", dmg: 6, hits: 3, label: "Tri-Flame" },
      { kind: "buff", str: 2, label: "Oath of Coals" },
    ],
  },
  cinderChoir: {
    name: "Choir of Cinders", hp: [70, 80], art: "choir", elite: true,
    pattern: [
      { kind: "debuff", vuln: 2, label: "Dirge" },
      { kind: "attack", dmg: 13, label: "Crescendo" },
      { kind: "attack", dmg: 5, hits: 3, label: "Harmony" },
      { kind: "block", amt: 16, label: "Hush" },
    ],
  },
  emberWhelp: {
    name: "Ember Whelp", hp: [30, 36], art: "whelp",
    pattern: [
      { kind: "attack", dmg: 7, label: "Snap" },
      { kind: "buff", str: 2, label: "Grow" },
      { kind: "attack", dmg: 9, label: "Tail Sweep" },
    ],
  },
  cinderSovereign: {
    name: "The Cinder Sovereign", hp: [150, 150], art: "sovereign", boss: true,
    pattern: [
      { kind: "attack", dmg: 14, label: "Decree of Ash" },
      { kind: "debuff", weak: 1, vuln: 1, label: "Cold Judgment" },
      { kind: "attack", dmg: 7, hits: 3, label: "Three Tolls" },
      { kind: "charge", label: "Gather the Pyre" },
      { kind: "attack", dmg: 26, label: "Pyre Fall" },
      { kind: "block", amt: 20, label: "Ashen Throne" },
    ],
  },
};

export function spawnEnemy(id, rng) {
  const def = ENEMY_DEFS[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, burn: 0, vuln: 0, weak: 0,
    intentIdx: Math.floor(rng() * def.pattern.length), flash: 0, dead: false,
  };
}

export function currentIntent(enemy) {
  return ENEMY_DEFS[enemy.id].pattern[enemy.intentIdx % ENEMY_DEFS[enemy.id].pattern.length];
}

export function intentDamage(enemy) {
  const intent = currentIntent(enemy);
  if (intent.kind !== "attack") return 0;
  let per = intent.dmg + enemy.strength;
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return per;
}

// Encounter tables by depth: [enemy ids] groups the map can draw from.
export const ENCOUNTERS = {
  early: [["sootImp"], ["sootImp", "bellowsBat"], ["kilnHound"], ["bellowsBat", "bellowsBat"]],
  mid: [["ashWraith"], ["coalGolem"], ["kilnHound", "sootImp"], ["glassRevenant"], ["ashWraith", "bellowsBat"]],
  late: [["coalGolem", "sootImp"], ["glassRevenant", "ashWraith"], ["kilnHound", "kilnHound"], ["coalGolem", "bellowsBat"]],
  elite: [["furnaceKnight"], ["cinderChoir"], ["furnaceKnight", "emberWhelp"]],
  boss: [["cinderSovereign", "emberWhelp"]],
};

export function rollEncounter(rng, nodeType, row) {
  let table;
  if (nodeType === "boss") table = ENCOUNTERS.boss;
  else if (nodeType === "elite") table = ENCOUNTERS.elite;
  else if (row <= 3) table = ENCOUNTERS.early;
  else if (row <= 7) table = ENCOUNTERS.mid;
  else table = ENCOUNTERS.late;
  return table[Math.floor(rng() * table.length)];
}
