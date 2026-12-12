// Card definitions for Bellflood. Every card has a Tone (Ember, Tide or Stone);
// playing cards of one Tone in a row builds Resonance, which empowers attacks
// and guards. Tide cards soak enemies; Ember cards burn soaked foes harder.
export const TONES = {
  ember: { label: 'EMBER', glyph: '◆', color: '#ff7a3c' },
  tide: { label: 'TIDE', glyph: '●', color: '#39c6d8' },
  stone: { label: 'STONE', glyph: '▲', color: '#d8b25c' },
};

export const CARD_DEFS = [
  { id: 'toll', name: 'Tolling Blow', tone: 'ember', cost: 1, kind: 'Attack', icon: '🔔', dmg: 6, up: { dmg: 9 },
    text: (c) => `Deal ${c.dmg} damage.` },
  { id: 'bucket', name: 'Bucket Guard', tone: 'stone', cost: 1, kind: 'Skill', icon: '🪣', block: 6, up: { block: 9 },
    text: (c) => `Gain ${c.block} Block.` },
  { id: 'splash', name: 'Splash Dart', tone: 'tide', cost: 1, kind: 'Attack', icon: '💧', dmg: 4, soaked: 2, up: { dmg: 6, soaked: 3 },
    text: (c) => `Deal ${c.dmg} damage. Apply ${c.soaked} Soaked.` },
  { id: 'cinderfan', name: 'Cinder Fan', tone: 'ember', cost: 1, kind: 'Attack', icon: '🪭', dmg: 4, hits: 2, up: { dmg: 5 },
    text: (c) => `Deal ${c.dmg} damage ${c.hits} times.` },
  { id: 'bellfire', name: 'Bellfire', tone: 'ember', cost: 2, kind: 'Attack', icon: '🔥', dmg: 15, exhaust: true, up: { dmg: 20 },
    text: (c) => `Deal ${c.dmg} damage. Exhaust.` },
  { id: 'kindle', name: 'Kindle', tone: 'ember', cost: 0, kind: 'Skill', icon: '✨', energy: 1, draw: 1, exhaust: true, up: { energy: 2 },
    text: (c) => `Gain ${c.energy} Energy. Draw ${c.draw}. Exhaust.` },
  { id: 'scorch', name: 'Scorch Mark', tone: 'ember', cost: 1, kind: 'Attack', icon: '♨️', dmg: 5, cracked: 2, up: { dmg: 7, cracked: 3 },
    text: (c) => `Deal ${c.dmg} damage. Apply ${c.cracked} Cracked.` },
  { id: 'backdraft', name: 'Backdraft', tone: 'ember', cost: 1, kind: 'Attack', icon: '🌋', dmg: 4, perSoaked: 3, up: { dmg: 6, perSoaked: 4 },
    text: (c) => `Deal ${c.dmg} + ${c.perSoaked} per Soaked. Consume Soaked.` },
  { id: 'furnace', name: 'Furnace Heart', tone: 'ember', cost: 1, kind: 'Power', icon: '❤️‍🔥', power: 'furnace', up: { cost: 0 },
    text: () => 'Power: your Ember attacks deal +2 damage.' },
  { id: 'undertow', name: 'Undertow', tone: 'tide', cost: 1, kind: 'Attack', icon: '🌊', dmg: 7, up: { dmg: 10 },
    text: (c) => `Deal ${c.dmg} damage. If the target is Soaked, draw 1.` },
  { id: 'deepbreath', name: 'Deep Breath', tone: 'tide', cost: 1, kind: 'Skill', icon: '🫧', draw: 2, block: 3, up: { draw: 3 },
    text: (c) => `Draw ${c.draw} cards. Gain ${c.block} Block.` },
  { id: 'floodgate', name: 'Floodgate', tone: 'tide', cost: 2, kind: 'Attack', icon: '🚪', dmg: 8, soaked: 2, aoe: true, up: { dmg: 11 },
    text: (c) => `Deal ${c.dmg} damage to ALL enemies. Apply ${c.soaked} Soaked to all.` },
  { id: 'riptide', name: 'Riptide', tone: 'tide', cost: 0, kind: 'Attack', icon: '🌀', dmg: 3, up: { dmg: 5 },
    text: (c) => `Deal ${c.dmg} damage. At Resonance 2+, draw 1.` },
  { id: 'mistveil', name: 'Mist Veil', tone: 'tide', cost: 1, kind: 'Skill', icon: '🌫️', block: 8, weak: 1, aoe: true, up: { block: 11, weak: 2 },
    text: (c) => `Gain ${c.block} Block. Apply ${c.weak} Weak to ALL enemies.` },
  { id: 'granite', name: 'Granite Psalm', tone: 'stone', cost: 2, kind: 'Skill', icon: '🗿', block: 16, up: { block: 22 },
    text: (c) => `Gain ${c.block} Block.` },
  { id: 'quake', name: 'Quake Toll', tone: 'stone', cost: 2, kind: 'Attack', icon: '⛰️', dmg: 9, cracked: 1, aoe: true, up: { dmg: 12, cracked: 2 },
    text: (c) => `Deal ${c.dmg} damage to ALL enemies. Apply ${c.cracked} Cracked to all.` },
  { id: 'anchor', name: 'Anchor Swing', tone: 'stone', cost: 1, kind: 'Attack', icon: '⚓', dmg: 9, up: { dmg: 13 },
    text: (c) => `Deal ${c.dmg} damage. If it fells the foe, gain 6 Block.` },
  { id: 'mason', name: "Mason's Rhythm", tone: 'stone', cost: 1, kind: 'Skill', icon: '🧱', block: 5, up: { block: 8 },
    text: (c) => `Gain ${c.block} Block. At Resonance 1+, gain 1 Energy.` },
  { id: 'ironchorus', name: 'Iron Chorus', tone: 'stone', cost: 1, kind: 'Power', icon: '🎶', power: 'chorus', up: { cost: 0 },
    text: () => 'Power: at turn start, gain Block equal to your Resonance.' },
  { id: 'secondverse', name: 'Second Verse', tone: 'tide', cost: 1, kind: 'Skill', icon: '📜', draw: 2, retain: true, up: { draw: 3 },
    text: (c) => `Draw ${c.draw} cards. Retain.` },
  { id: 'encore', name: 'Encore', tone: 'ember', cost: 0, kind: 'Skill', icon: '👏', exhaust: true, up: { cost: 0 },
    text: () => 'Gain Energy equal to Resonance (max 3). Exhaust.' },
  { id: 'heavypeal', name: 'Heavy Peal', tone: 'stone', cost: 3, kind: 'Attack', icon: '🔱', dmg: 24, up: { dmg: 32 },
    text: (c) => `Deal ${c.dmg} damage.` },
  { id: 'quickchime', name: 'Quick Chime', tone: 'tide', cost: 0, kind: 'Attack', icon: '🎐', dmg: 3, draw: 1, up: { dmg: 4, draw: 2 },
    text: (c) => `Deal ${c.dmg} damage. Draw ${c.draw}.` },
  { id: 'waterlogged', name: 'Waterlogged', tone: 'stone', cost: 1, kind: 'Status', icon: '🧽', exhaust: true, up: {},
    text: () => 'Status. Exhaust. It only drips.' },
];

export const REWARD_POOL = CARD_DEFS.filter((c) => !['toll', 'bucket', 'splash', 'waterlogged'].includes(c.id));

export const RELICS = [
  { id: 'brassear', name: 'Brass Ear', icon: '👂', text: 'Draw 1 extra card on turn 1 of each fight.' },
  { id: 'saltcandle', name: 'Salt Candle', icon: '🕯️', text: 'Heal 3 HP after each fight.' },
  { id: 'tidekey', name: 'Tide Key', icon: '🗝️', text: 'Start each fight with 1 Resonance.' },
  { id: 'corkheart', name: 'Cork Heart', icon: '🛟', text: '+12 Max HP. Heal 12 now.' },
  { id: 'emberwick', name: 'Ember Wick', icon: '🧨', text: 'The first Ember card each fight costs 0.' },
  { id: 'choirstone', name: 'Choir Stone', icon: '🪨', text: 'Resonance empowers attacks by +1 extra.' },
];

let nextUid = 1;
export function makeCard(defId, upgraded = false) {
  const def = CARD_DEFS.find((c) => c.id === defId);
  const card = { ...def, uid: nextUid++, upgraded };
  if (upgraded && def.up) Object.assign(card, def.up);
  return card;
}

export function upgradeCard(card) {
  const fresh = makeCard(card.id, true);
  fresh.uid = card.uid;
  return fresh;
}

export function cardText(card) {
  return card.text(card);
}

export function starterDeck() {
  return [
    makeCard('toll'), makeCard('toll'), makeCard('toll'), makeCard('toll'),
    makeCard('bucket'), makeCard('bucket'), makeCard('bucket'), makeCard('bucket'),
    makeCard('splash'), makeCard('splash'),
  ];
}
