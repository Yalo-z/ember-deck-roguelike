// Everything between fights: rewards, relics, the pedlar's shop, hearth
// rests and omen events. The map screen hands control here and back.

import { CARD_DEFS, makeCard, rollRewardCards } from "./cards.js";
import { hasRelic } from "./combat-engine.js";
import { nodeById } from "./run-map.js";

export const RELICS = {
  sootPearl: { name: "Soot Pearl", text: "Start each fight with 1 Kindle.", icon: "pearl" },
  brassBellows: { name: "Brass Bellows", text: "+1 Energy on turn 1.", icon: "bellows" },
  ashenHourglass: { name: "Ashen Hourglass", text: "Draw 6 cards on turn 1.", icon: "hourglass" },
  kilnCrown: { name: "Kiln Crown", text: "+1 Strength in every fight.", icon: "crown" },
  ironwoodCharm: { name: "Ironwood Charm", text: "Start each fight with 6 Block.", icon: "charm" },
  mendingCoal: { name: "Mending Coal", text: "Heal 3 HP after each fight.", icon: "coal" },
  glassEye: { name: "Glass Eye", text: "Card rewards offer 4 choices.", icon: "eye" },
  phoenixFeather: { name: "Phoenix Feather", text: "Once, rise at 30% HP instead of dying.", icon: "feather" },
};

export function grantRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push({ id, ...RELICS[id] });
  return true;
}

function rollRelic(run) {
  const left = Object.keys(RELICS).filter((id) => !hasRelic(run, id));
  if (!left.length) return null;
  return left[Math.floor(run.rng() * left.length)];
}

// After a won fight: gold, a card choice, a relic for elites.
export function buildReward(run) {
  const c = run.combat;
  const gold = c.nodeType === "elite" ? 45 + Math.floor(run.rng() * 20)
    : c.nodeType === "boss" ? 0
    : 18 + Math.floor(run.rng() * 16);
  run.gold += gold;
  if (hasRelic(run, "mendingCoal")) run.hp = Math.min(run.maxHp, run.hp + 3);
  const choices = rollRewardCards(run.rng, hasRelic(run, "glassEye") ? 4 : 3);
  let relic = null;
  if (c.nodeType === "elite") {
    const id = rollRelic(run);
    if (id) { grantRelic(run, id); relic = run.relics[run.relics.length - 1]; }
  }
  run.reward = { gold, choices, relic, boss: c.nodeType === "boss" };
  run.screen = "reward";
  run.message = "Victory. Take a card for your deck, or skip to keep it lean.";
}

export function takeRewardCard(run, index) {
  if (index >= 0 && run.reward.choices[index]) {
    run.deck.push(makeCard(run.reward.choices[index]));
  }
  run.reward = null;
  run.combat = null;
  run.screen = "map";
}

export function enterNode(run, node) {
  node.visited = true;
  run.currentNodeId = node.id;
  if (node.type === "treasure") {
    const gold = 40 + Math.floor(run.rng() * 30);
    run.gold += gold;
    run.message = `A cache of old coin: +${gold} gold. Choose the road ahead.`;
    run.screen = "map";
  } else if (node.type === "rest") {
    run.screen = "rest";
    run.message = "A hearth in the stairwell. Rest, or hammer a card sharper.";
  } else if (node.type === "shop") {
    run.shop = buildShop(run);
    run.screen = "shop";
    run.message = "The pedlar fans out her wares. Gold is no use to the dead.";
  } else if (node.type === "event") {
    run.event = buildEvent(run);
    run.screen = "event";
  }
  // battle / elite / boss are started by the caller via startCombat.
}

export function buildShop(run) {
  const ids = rollRewardCards(run.rng, 4);
  const price = { Common: 45, Uncommon: 70, Rare: 120 };
  return {
    cards: ids.map((id) => ({ id, price: price[CARD_DEFS[id].rarity], sold: false })),
    healPrice: 40, healed: false,
    relicId: rollRelic(run), relicPrice: 150, relicSold: false,
  };
}

export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(makeCard(item.id));
  return true;
}

export function buyShopHeal(run) {
  if (run.shop.healed || run.gold < run.shop.healPrice) return false;
  run.gold -= run.shop.healPrice;
  run.shop.healed = true;
  run.hp = Math.min(run.maxHp, run.hp + 20);
  return true;
}

export function buyShopRelic(run) {
  if (!run.shop.relicId || run.shop.relicSold || run.gold < run.shop.relicPrice) return false;
  run.gold -= run.shop.relicPrice;
  run.shop.relicSold = true;
  grantRelic(run, run.shop.relicId);
  return true;
}

export function restHeal(run) {
  const healed = Math.min(Math.floor(run.maxHp * 0.3), run.maxHp - run.hp);
  run.hp += healed;
  run.screen = "map";
  run.message = `You rest by the hearth. +${healed} HP.`;
  return healed;
}

export function restUpgrade(run, deckIdx) {
  const inst = run.deck[deckIdx];
  if (!inst || inst.up) return false;
  inst.up = true;
  run.screen = "map";
  run.message = `${CARD_DEFS[inst.id].name} upgraded.`;
  return true;
}

const EVENTS = [
  {
    title: "The Weeping Flue",
    body: ["Warm water drips from a cracked flue.", "It smells of rain that fell a century ago."],
    choices: [
      { label: "Drink deep  (+12 HP)", apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 12); return "The water is sweet. +12 HP."; } },
      { label: "Bottle it for the pedlar  (+50 gold)", apply: (run) => { run.gold += 50; return "A rare vintage. +50 gold."; } },
    ],
  },
  {
    title: "A Gambler's Ashes",
    body: ["A skeleton still clutches three ember dice.", "The dice are warm. They want a throw."],
    choices: [
      { label: "Throw  (50%: +80 gold, else -8 HP)", apply: (run) => {
          if (run.rng() < 0.5) { run.gold += 80; return "Triple embers! +80 gold."; }
          run.hp = Math.max(1, run.hp - 8); return "The dice bite. -8 HP.";
        } },
      { label: "Leave the dead their game", apply: () => "You climb on, unbitten." },
    ],
  },
  {
    title: "The Shrine of Small Fires",
    body: ["A thousand candle stubs, one still lit.", "An offering bowl waits, patient as stone."],
    choices: [
      { label: "Offer 30 gold  (gain a relic)", apply: (run) => {
          if (run.gold < 30) return "Your purse is too light. The candle gutters.";
          run.gold -= 30;
          const id = rollRelic(run);
          if (id) { grantRelic(run, id); return `The flame leaps: ${RELICS[id].name} is yours.`; }
          run.gold += 30; return "You already carry every blessing here.";
        } },
      { label: "Offer blood  (-6 HP, upgrade a random card)", apply: (run) => {
          run.hp = Math.max(1, run.hp - 6);
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) {
            const card = plain[Math.floor(run.rng() * plain.length)];
            card.up = true;
            return `The fire takes its due. ${CARD_DEFS[card.id].name} upgraded.`;
          }
          return "The fire takes its due, and gives nothing new.";
        } },
      { label: "Walk past", apply: () => "The candle watches you go." },
    ],
  },
];

export function buildEvent(run) {
  return EVENTS[Math.floor(run.rng() * EVENTS.length)];
}

export function chooseEvent(run, index) {
  const choice = run.event.choices[index];
  if (!choice) return;
  run.message = choice.apply(run);
  run.event = null;
  run.screen = "map";
}

export function leaveToMap(run) {
  run.shop = null;
  run.event = null;
  run.screen = "map";
  const here = nodeById(run.map, run.currentNodeId);
  run.message = here && here.type === "boss" ? "" : "Choose the road ahead. Gold nodes are behind you; lit nodes are open.";
}
