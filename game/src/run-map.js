// Seeded randomness and the branching map of rooms that ends a run:
// twelve floors of choices, then the Sovereign's landing at the top.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const NODE_INFO = {
  battle: { label: "Battle", blurb: "Fight for gold and a card." },
  elite: { label: "Elite", blurb: "A hard fight. Win a relic." },
  rest: { label: "Hearth", blurb: "Heal, or upgrade a card." },
  shop: { label: "Pedlar", blurb: "Spend gold on cards." },
  event: { label: "Omen", blurb: "A strange choice." },
  treasure: { label: "Cache", blurb: "Free gold, no fight." },
  boss: { label: "THE SOVEREIGN", blurb: "End the run, one way or another." },
};

export const MAP_ROWS = 12; // rows 0..11, boss sits above row 11

function nodeTypeFor(rng, row, col) {
  if (row === 0) return "battle";
  if (row === MAP_ROWS - 1) return "rest";
  if (row === 5 && col === 0) return "treasure";
  const roll = rng();
  if (row >= 3 && roll < 0.16) return "elite";
  if (roll < 0.28) return "rest";
  if (roll < 0.40) return "shop";
  if (roll < 0.52) return "event";
  return "battle";
}

export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  let id = 0;
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3 or 4
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: id++, row, col,
        x: (col + 0.5) / count + (rng() - 0.5) * 0.05,
        type: nodeTypeFor(rng, row, col),
        edges: [], visited: false,
      };
      nodes.push(node);
      rowNodes.push(node);
    }
    rows.push(rowNodes);
  }
  const boss = { id: id++, row: MAP_ROWS, col: 0, x: 0.5, type: "boss", edges: [], visited: false };
  nodes.push(boss);
  rows.push([boss]);

  // Wire each node to the one or two nearest nodes on the floor above,
  // then repair any node above that nothing leads to.
  for (let row = 0; row < MAP_ROWS; row++) {
    const above = rows[row + 1];
    for (const node of rows[row]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55 && Math.abs(sorted[1].x - node.x) < 0.42) node.edges.push(sorted[1].id);
    }
    for (const target of above) {
      if (!rows[row].some((n) => n.edges.includes(target.id))) {
        const nearest = rows[row].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { nodes, rows, bossId: boss.id };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

export function reachableNodes(run) {
  if (run.currentNodeId === null) return run.map.rows[0];
  const here = nodeById(run.map, run.currentNodeId);
  return here.edges.map((id) => nodeById(run.map, id));
}
