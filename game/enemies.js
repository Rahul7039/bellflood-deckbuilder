// Enemy definitions and their intent patterns. An intent is what the foe will
// do at the end of your turn, shown above its head so you can plan around it.
export const ENEMY_DEFS = {
  imp: {
    name: 'Puddle Imp', hp: [20, 25], hue: '#39c6d8', shape: 'imp',
    pattern: [
      { type: 'attack', amount: 6, label: 'Splash slap' },
      { type: 'attack', amount: 4, hits: 2, label: 'Double drip' },
      { type: 'buff', amount: 2, label: 'Swells up' },
    ],
  },
  crab: {
    name: 'Rust Crab', hp: [30, 36], hue: '#e0643c', shape: 'crab',
    pattern: [
      { type: 'block', amount: 9, label: 'Shell up' },
      { type: 'attack', amount: 9, label: 'Rusty pinch' },
      { type: 'attack', amount: 6, label: 'Side scuttle' },
    ],
  },
  husk: {
    name: 'Choir Husk', hp: [26, 32], hue: '#b8a6e8', shape: 'husk',
    pattern: [
      { type: 'debuff', amount: 1, label: 'Off-key hymn' },
      { type: 'attack', amount: 8, label: 'Hollow note' },
      { type: 'attack', amount: 5, hits: 2, label: 'Echo echo' },
    ],
  },
  eel: {
    name: 'Lantern Eel', hp: [28, 34], hue: '#ffd23c', shape: 'eel',
    pattern: [
      { type: 'charge', amount: 0, label: 'Charging…' },
      { type: 'attack', amount: 15, label: 'Arc discharge' },
      { type: 'attack', amount: 5, hits: 2, label: 'Spark bites' },
    ],
  },
  mason: {
    name: 'Drowned Mason', hp: [40, 47], hue: '#9db38a', shape: 'mason',
    pattern: [
      { type: 'buff', amount: 3, label: 'Lays a course' },
      { type: 'attack', amount: 12, label: 'Trowel slam' },
      { type: 'block', amount: 12, label: 'Mortar wall' },
    ],
  },
  wraith: {
    name: 'Bell Wraith', hp: [58, 66], hue: '#7fe8ff', shape: 'wraith', elite: true,
    pattern: [
      { type: 'curse', amount: 1, label: 'Waterlogs your deck' },
      { type: 'attack', amount: 14, label: 'Funeral toll' },
      { type: 'attack', amount: 7, hits: 2, label: 'Twin peals' },
      { type: 'block', amount: 14, label: 'Mist mantle' },
    ],
  },
  knight: {
    name: 'Cistern Knight', hp: [66, 74], hue: '#c8ccd8', shape: 'knight', elite: true,
    pattern: [
      { type: 'block', amount: 16, label: 'Floodgate stance' },
      { type: 'attack', amount: 16, label: 'Sluice lance' },
      { type: 'buff', amount: 2, label: 'Pressure builds' },
      { type: 'attack', amount: 8, hits: 2, label: 'Valve burst' },
    ],
  },
  cantor: {
    name: 'The Sunken Cantor', hp: [128, 138], hue: '#ffcf5c', shape: 'cantor', boss: true,
    pattern: [
      { type: 'attack', amount: 11, hits: 2, label: 'Drowning duet' },
      { type: 'debuff', amount: 1, label: 'Sour harmony' },
      { type: 'attack', amount: 20, label: 'Final crescendo' },
      { type: 'block', amount: 18, label: 'Choir of stone' },
      { type: 'summon', amount: 1, label: 'Calls a Puddle Imp' },
      { type: 'buff', amount: 2, label: 'Voice deepens' },
    ],
  },
};

export function makeEnemy(defId, rng, floorScale = 0) {
  const def = ENEMY_DEFS[defId];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1)) + floorScale;
  return {
    defId, name: def.name, hue: def.hue, shape: def.shape,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    soaked: 0, cracked: 0, weak: 0,
    turn: Math.floor(rng() * def.pattern.length),
    intent: null, flash: 0, summoned: false,
  };
}

export function chooseIntent(enemy) {
  const pattern = ENEMY_DEFS[enemy.defId].pattern;
  let intent = pattern[enemy.turn % pattern.length];
  if (intent.type === 'summon' && enemy.summoned) intent = pattern[0];
  enemy.intent = { ...intent };
  return enemy.intent;
}

export function intentDamage(enemy) {
  const i = enemy.intent;
  if (!i || i.type !== 'attack') return 0;
  let per = i.amount + enemy.strength;
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return per * (i.hits || 1);
}

export function intentIcon(intent) {
  if (!intent) return '?';
  if (intent.type === 'attack') return '⚔️';
  if (intent.type === 'block') return '🛡️';
  if (intent.type === 'buff') return '⬆️';
  if (intent.type === 'debuff') return '🎵';
  if (intent.type === 'curse') return '🧽';
  if (intent.type === 'summon') return '🫧';
  return '💤';
}

export function intentText(enemy) {
  const i = enemy.intent;
  if (!i) return '';
  if (i.type === 'attack') {
    let per = i.amount + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    return i.hits ? `${per}×${i.hits}` : `${per}`;
  }
  if (i.type === 'block') return `${i.amount}`;
  if (i.type === 'buff') return `+${i.amount} STR`;
  if (i.type === 'debuff') return 'WEAKEN';
  if (i.type === 'curse') return 'CURSE';
  if (i.type === 'summon') return 'SUMMON';
  return 'CHARGE';
}
