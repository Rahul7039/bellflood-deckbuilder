// Bellflood — a roguelike deckbuilder. You are the last Bell-Keeper of a
// flooded tower: draft a deck of songs, read enemy intents, chain Tones to
// build Resonance, and climb eight floors to silence The Sunken Cantor.
import { makeCard, upgradeCard, starterDeck, REWARD_POOL, RELICS } from './cards.js';
import { generateMap, encounterFor, seededRng, shuffle } from './map.js';
import { startCombat, beginPlayerTurn, playCard, endPlayerTurn, resolveEnemyTurn, livingEnemies, log } from './combat.js';
import { render } from './render.js';
import {
  setMuted, playBell, playCoinSound, playTurnSound, playWinSound, playLoseSound,
} from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get('seed') || '', 10);

const state = {
  screen: 'title',
  seed: Number.isFinite(seedParam) ? seedParam : Math.floor(Math.random() * 900000) + 1000,
  rng: null,
  hp: 70, maxHp: 70, gold: 60,
  deck: [], relics: [],
  map: null, currentNode: -1, availableNodes: [], floor: 0,
  enemies: [], hand: [], drawPile: [], discardPile: [], exhaustPile: [],
  energy: 3, maxEnergy: 3, block: 0, weak: 0, powers: [],
  resonance: 0, lastTone: null, turn: 0, targetIndex: 0,
  busy: false, emberDiscountUsed: false, combatNodeType: 'fight',
  rewardChoices: [], rewardGold: 0, pendingRelic: null,
  shopWares: [], currentEvent: null,
  log: [], floaters: [], floaterSeq: 1, playerFlash: 0,
  toast: '', toastBorn: 0, muted: false, returnScreen: 'map',
  stats: { fightsWon: 0, kills: 0, cardsPlayed: 0, damage: 0 },
};

function toast(text) {
  state.toast = text;
  state.toastBorn = Date.now();
  draw();
  setTimeout(draw, 2700);
}

function draw() {
  app.innerHTML = render(state);
}

function newRun(bossRush = false) {
  if (!bossRush && state.screen !== 'title' && !Number.isFinite(seedParam)) {
    state.seed = Math.floor(Math.random() * 900000) + 1000;
  }
  state.rng = seededRng(state.seed);
  state.hp = 70; state.maxHp = 70; state.gold = 60;
  state.deck = starterDeck();
  state.relics = [];
  state.stats = { fightsWon: 0, kills: 0, cardsPlayed: 0, damage: 0 };
  state.log = [];
  state.floaters = [];
  state.map = generateMap(state.rng);
  state.currentNode = -1;
  state.floor = 0;
  state.availableNodes = state.map.rows[0].map((n) => n.id);
  if (bossRush) {
    // A drafted deck and two relics, straight to the choir loft.
    const picks = shuffle(REWARD_POOL, state.rng).slice(0, 7);
    picks.forEach((def) => state.deck.push(makeCard(def.id, state.rng() < 0.4)));
    state.relics = ['tidekey', 'choirstone'];
    state.hp = 64; state.gold = 120; state.floor = 7;
    state.currentNode = state.map.rows[7][0].id;
    state.map.rows[7][0].visited = true;
    enterCombat('boss', ['cantor']);
    toast('👑 Boss Rush: silence The Sunken Cantor!');
    return;
  }
  state.screen = 'map';
  playBell(1);
  draw();
}

function enterCombat(nodeType, enemyIds) {
  state.screen = 'combat';
  state.log = [];
  startCombat(state, enemyIds, nodeType);
  const names = state.enemies.map((e) => e.name).join(' and ');
  log(state, `${names} block${state.enemies.length > 1 ? '' : 's'} the stair. Read the intent above each foe!`);
  draw();
}

function enterNode(nodeId) {
  const node = state.map.nodes[nodeId];
  node.visited = true;
  state.currentNode = nodeId;
  state.floor = node.floor;
  state.availableNodes = node.next;
  state.pendingRelic = null;
  playBell(0.9 + node.floor * 0.05);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    enterCombat(node.type, encounterFor(node, state.rng));
  } else if (node.type === 'rest') {
    state.screen = 'rest'; draw();
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'event') {
    state.currentEvent = rollEvent();
    state.screen = 'event'; draw();
  } else if (node.type === 'treasure') {
    state.rewardGold = 55 + Math.floor(state.rng() * 40);
    state.gold += state.rewardGold;
    state.pendingRelic = grantRelic();
    state.screen = 'treasure';
    playCoinSound();
    draw();
  }
}

function grantRelic() {
  const owned = new Set(state.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (pool.length === 0) return null;
  const relic = pool[Math.floor(state.rng() * pool.length)];
  state.relics.push(relic.id);
  if (relic.id === 'corkheart') { state.maxHp += 12; state.hp += 12; }
  return relic;
}

function openShop() {
  const pool = shuffle(REWARD_POOL, state.rng).slice(0, 3);
  state.shopWares = pool.map((def) => ({
    card: makeCard(def.id, state.rng() < 0.25),
    price: 45 + Math.floor(state.rng() * 45),
    sold: false,
  }));
  state.screen = 'shop';
  draw();
}

const EVENTS = [
  {
    icon: '🛎️', title: 'A Drowned Confessional',
    text: 'Behind a grille, something that was once a priest hums your name backwards. "A song for a song, Keeper?"',
    options: [
      { icon: '🩸', label: 'Sing until it hurts', text: 'Lose 8 HP. Gain a random upgraded card.', apply: (s) => { s.hp -= 8; const def = REWARD_POOL[Math.floor(s.rng() * REWARD_POOL.length)]; s.deck.push(makeCard(def.id, true)); return `The grille sighs. ${def.name}+ joins your deck.`; } },
      { icon: '🪙', label: 'Pay the toll', text: 'Pay 35 gold. Heal 14 HP.', apply: (s) => { if (s.gold < 35) return 'You cannot pay. The humming stops.'; s.gold -= 35; s.hp = Math.min(s.maxHp, s.hp + 14); return 'Warm hands, somehow. +14 HP.'; } },
      { icon: '🚶', label: 'Walk away', text: 'Nothing happens. Probably.', apply: () => 'The humming follows you for one floor. Then stops.' },
    ],
  },
  {
    icon: '🪜', title: 'A Shortcut of Ropes',
    text: 'A rope ladder sways over black water, tied to a gargoyle with excellent posture.',
    options: [
      { icon: '🧗', label: 'Climb it', text: '50%: gain 70 gold. 50%: fall for 10 damage.', apply: (s) => { if (s.rng() < 0.5) { s.gold += 70; return 'A smuggler cache! +70 gold.'; } s.hp -= 10; return 'The gargoyle smirks. -10 HP.'; } },
      { icon: '🕯️', label: 'Rest beneath it', text: 'Heal 10 HP.', apply: (s) => { s.hp = Math.min(s.maxHp, s.hp + 10); return 'Dry stone, deep breath. +10 HP.'; } },
    ],
  },
  {
    icon: '🎻', title: 'The Sunken Orchestra',
    text: 'Waterlogged instruments play themselves in an empty hall. One empty chair. One spare bow.',
    options: [
      { icon: '🎶', label: 'Join the piece', text: 'Gain a relic. Lose 6 HP to the cold.', apply: (s) => { s.hp -= 6; const r = grantRelic(); return r ? `You play beautifully. Relic: ${r.name}.` : 'The hall applauds with bubbles.'; } },
      { icon: '👂', label: 'Just listen', text: 'Upgrade a random card.', apply: (s) => { const plain = s.deck.map((c, i) => [c, i]).filter(([c]) => !c.upgraded); if (!plain.length) return 'You already know every note.'; const [card, i] = plain[Math.floor(s.rng() * plain.length)]; s.deck[i] = upgradeCard(card); return `${card.name} rings truer now (+).`; } },
    ],
  },
];

function rollEvent() {
  return EVENTS[Math.floor(state.rng() * EVENTS.length)];
}

function afterCombatVictory() {
  state.stats.fightsWon += 1;
  if (state.relics.includes('saltcandle')) state.hp = Math.min(state.maxHp, state.hp + 3);
  if (state.combatNodeType === 'boss') {
    state.screen = 'victory';
    playWinSound();
    draw();
    return;
  }
  const elite = state.combatNodeType === 'elite';
  state.rewardGold = (elite ? 55 : 22) + Math.floor(state.rng() * 18);
  state.gold += state.rewardGold;
  state.pendingRelic = elite ? grantRelic() : null;
  state.rewardChoices = shuffle(REWARD_POOL, state.rng).slice(0, 3).map((def) => makeCard(def.id));
  state.screen = 'reward';
  playCoinSound();
  draw();
}

function checkCombatEnd() {
  if (state.hp <= 0) {
    state.hp = 0;
    state.screen = 'defeat';
    playLoseSound();
    draw();
    return true;
  }
  if (livingEnemies(state).length === 0) {
    setTimeout(afterCombatVictory, 650);
    return true;
  }
  return false;
}

function doEndTurn() {
  if (state.screen !== 'combat' || state.busy) return;
  endPlayerTurn(state);
  playTurnSound();
  draw();
  setTimeout(() => {
    resolveEnemyTurn(state);
    draw();
    if (checkCombatEnd()) return;
    setTimeout(() => {
      beginPlayerTurn(state);
      draw();
    }, 450);
  }, 550);
}

function backToMap() {
  state.screen = 'map';
  draw();
}

const ACTIONS = {
  'start-run': () => newRun(false),
  'start-boss-rush': () => newRun(true),
  node: (el) => enterNode(parseInt(el.dataset.index, 10)),
  target: (el) => {
    const i = parseInt(el.dataset.index, 10);
    if (state.enemies[i] && state.enemies[i].hp > 0) { state.targetIndex = i; playBell(1.3); draw(); }
  },
  play: (el) => {
    const i = parseInt(el.dataset.index, 10);
    if (playCard(state, i)) {
      draw();
      setTimeout(draw, 1450);
      checkCombatEnd();
    } else {
      toast('⚡ Not enough Energy for that card.');
    }
  },
  'end-turn': () => doEndTurn(),
  'reward-card': (el) => {
    const card = state.rewardChoices[parseInt(el.dataset.index, 10)];
    state.deck.push(card);
    toast(`🂠 ${card.name} added to your deck (${state.deck.length} cards).`);
    backToMap();
  },
  'reward-skip': () => backToMap(),
  'rest-heal': () => {
    const heal = Math.floor(state.maxHp * 0.3);
    state.hp = Math.min(state.maxHp, state.hp + heal);
    toast(`❤️ You rest. +${heal} HP.`);
    backToMap();
  },
  'rest-upgrade': () => { state.screen = 'upgrade'; draw(); },
  'upgrade-card': (el) => {
    const i = parseInt(el.dataset.index, 10);
    state.deck[i] = upgradeCard(state.deck[i]);
    toast(`🔨 ${state.deck[i].name}+ re-cast!`);
    backToMap();
  },
  'shop-buy': (el) => {
    const ware = state.shopWares[parseInt(el.dataset.index, 10)];
    if (!ware || ware.sold) return;
    if (state.gold < ware.price) { toast('🪙 Not enough gold.'); return; }
    state.gold -= ware.price;
    ware.sold = true;
    state.deck.push(ware.card);
    playCoinSound();
    toast(`🂠 Bought ${ware.card.name} for ${ware.price} gold.`);
    draw();
  },
  'shop-remove': () => { if (state.gold >= 75) { state.screen = 'remove'; draw(); } },
  'remove-card': (el) => {
    const i = parseInt(el.dataset.index, 10);
    const [gone] = state.deck.splice(i, 1);
    state.gold -= 75;
    toast(`✂️ ${gone.name} cut from your deck.`);
    state.screen = 'shop';
    draw();
  },
  'shop-heal': () => {
    if (state.gold >= 40) {
      state.gold -= 40;
      state.hp = Math.min(state.maxHp, state.hp + 18);
      toast('🍲 Hot broth. +18 HP.');
      draw();
    }
  },
  'leave-shop': () => backToMap(),
  'event-choice': (el) => {
    const opt = state.currentEvent.options[parseInt(el.dataset.index, 10)];
    const result = opt.apply(state);
    if (state.hp <= 0) { state.hp = 0; state.screen = 'defeat'; playLoseSound(); draw(); return; }
    toast(result);
    backToMap();
  },
  'treasure-take': () => backToMap(),
  deck: () => {
    if (state.screen === 'deck') return;
    state.returnScreen = state.screen;
    state.screen = 'deck';
    draw();
  },
  'close-deck': () => { state.screen = state.returnScreen === 'deck' ? 'map' : state.returnScreen; draw(); },
  mute: () => { state.muted = !state.muted; setMuted(state.muted); draw(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = ACTIONS[el.dataset.action];
  if (handler) handler(el);
});

document.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    if (state.screen === 'combat') { event.preventDefault(); doEndTurn(); }
    else if (state.screen === 'title') newRun(false);
  } else if (/^[1-9]$/.test(event.key) && state.screen === 'combat') {
    const i = parseInt(event.key, 10) - 1;
    if (state.hand[i]) ACTIONS.play({ dataset: { index: String(i) } });
  } else if (event.key.toLowerCase() === 'd') {
    if (state.screen === 'deck') ACTIONS['close-deck']();
    else if (state.screen !== 'title') ACTIONS.deck();
  } else if (event.key === 'Tab' && state.screen === 'combat') {
    event.preventDefault();
    const alive = state.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0).map(([, i]) => i);
    const pos = alive.indexOf(state.targetIndex);
    state.targetIndex = alive[(pos + 1) % alive.length];
    draw();
  }
});

draw();
