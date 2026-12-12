// The flooded bell-tower map: eight floors of branching rooms, ending at the
// Sunken Cantor's choir loft. Edges only run one floor up, so every route is
// a real choice between fights, rest, gold and danger.
export const NODE_TYPES = {
  fight: { icon: '⚔️', label: 'Fight', color: '#ff7a3c' },
  elite: { icon: '👑', label: 'Elite', color: '#ffd23c' },
  rest: { icon: '🕯️', label: 'Rest', color: '#7fe8a8' },
  shop: { icon: '🪙', label: 'Shop', color: '#f2c14e' },
  event: { icon: '❓', label: 'Mystery', color: '#b8a6e8' },
  treasure: { icon: '🧰', label: 'Treasure', color: '#39c6d8' },
  boss: { icon: '🔔', label: 'THE CANTOR', color: '#ffcf5c' },
};

export function seededRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickWeighted(rng, table) {
  let roll = rng();
  for (const [type, weight] of table) {
    if (roll < weight) return type;
    roll -= weight;
  }
  return table[table.length - 1][0];
}

export function generateMap(rng) {
  const floors = 8;
  const nodes = [];
  const rows = [];
  for (let floor = 0; floor < floors; floor++) {
    const row = [];
    if (floor === floors - 1) {
      row.push(makeNode(nodes.length, floor, 0.5, 'boss'));
    } else {
      const count = floor === 0 ? 3 : 2 + Math.floor(rng() * 3);
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng() - 0.5) * 0.05;
        row.push(makeNode(nodes.length + row.length, floor, x, typeForFloor(floor, rng)));
      }
    }
    nodes.push(...row);
    rows.push(row);
  }
  // Guarantee one rest and one shop before the boss so every run can recover.
  rows[5][0].type = 'rest';
  rows[4][rows[4].length - 1].type = 'shop';
  for (let floor = 0; floor < floors - 1; floor++) {
    for (const node of rows[floor]) {
      const next = rows[floor + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0].id];
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // Every room above must be reachable from somewhere below.
    for (const above of rows[floor + 1]) {
      if (!rows[floor].some((n) => n.next.includes(above.id))) {
        const nearest = [...rows[floor]].sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
        nearest.next.push(above.id);
      }
    }
  }
  return { nodes, rows, floors };
}

function makeNode(id, floor, x, type) {
  return { id, floor, x, type, next: [], visited: false };
}

function typeForFloor(floor, rng) {
  if (floor === 0) return 'fight';
  if (floor === 6) return pickWeighted(rng, [['rest', 0.45], ['shop', 0.3], ['elite', 0.25]]);
  if (floor === 1) return pickWeighted(rng, [['fight', 0.7], ['event', 0.3]]);
  return pickWeighted(rng, [
    ['fight', 0.46], ['elite', 0.16], ['event', 0.14],
    ['rest', 0.1], ['shop', 0.08], ['treasure', 0.06],
  ]);
}

export function encounterFor(node, rng) {
  const floor = node.floor;
  if (node.type === 'boss') return ['cantor'];
  if (node.type === 'elite') return [rng() < 0.5 ? 'wraith' : 'knight'];
  const pool = floor <= 1
    ? [['imp'], ['imp', 'imp'], ['crab'], ['husk']]
    : floor <= 3
      ? [['imp', 'crab'], ['eel'], ['husk', 'imp'], ['crab', 'husk'], ['mason']]
      : [['eel', 'husk'], ['mason', 'imp'], ['crab', 'eel'], ['mason'], ['husk', 'husk', 'imp']];
  return pool[Math.floor(rng() * pool.length)];
}
