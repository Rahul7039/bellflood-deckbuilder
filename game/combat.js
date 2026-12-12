// Combat engine: turns, energy, Resonance chains, statuses and enemy intents.
// State lives in main.js; these functions mutate it and report floating text.
import { makeCard } from './cards.js';
import { makeEnemy, chooseIntent } from './enemies.js';
import { shuffle } from './map.js';
import { playCardSound, playHitSound, playBlockSound, playHurtSound } from './audio.js';

export function startCombat(state, enemyIds, nodeType) {
  const scale = nodeType === 'boss' ? 0 : Math.max(0, state.floor - 2) * 2;
  state.enemies = enemyIds.map((id) => makeEnemy(id, state.rng, scale));
  state.enemies.forEach(chooseIntent);
  state.drawPile = shuffle(state.deck, state.rng);
  state.hand = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.block = 0;
  state.powers = [];
  state.weak = 0;
  state.resonance = state.relics.includes('tidekey') ? 1 : 0;
  state.lastTone = null;
  state.turn = 0;
  state.emberDiscountUsed = false;
  state.combatNodeType = nodeType;
  state.targetIndex = 0;
  beginPlayerTurn(state, true);
}

export function beginPlayerTurn(state, first = false) {
  state.turn += 1;
  state.energy = state.maxEnergy;
  state.lastTone = null;
  if (!first && state.powers.includes('chorus') && state.resonance > 0) {
    gainBlock(state, state.resonance, 'Iron Chorus');
  }
  if (first) state.block = 0;
  else if (!state.powers.includes('chorus')) state.block = 0;
  const extra = first && state.relics.includes('brassear') ? 1 : 0;
  drawCards(state, 5 + extra);
  log(state, `— Turn ${state.turn}: the water rises. Your move, Keeper. —`);
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 10) return;
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) return;
      state.drawPile = shuffle(state.discardPile, state.rng);
      state.discardPile = [];
      log(state, 'Discard shuffled back into the deck.');
    }
    state.hand.push(state.drawPile.pop());
  }
}

export function effectiveCost(state, card) {
  if (card.tone === 'ember' && state.relics.includes('emberwick') && !state.emberDiscountUsed) return 0;
  return card.cost;
}

export function canPlay(state, card) {
  return state.screen === 'combat' && !state.busy && effectiveCost(state, card) <= state.energy;
}

function floater(state, side, index, text, cls) {
  state.floaters.push({ id: state.floaterSeq++, side, index, text, cls, born: Date.now() });
}

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function gainBlock(state, amount, source) {
  const total = amount + (source === 'card' ? resonanceBonus(state) : 0);
  state.block += total;
  floater(state, 'player', 0, `🛡️ +${total}`, 'block-float');
  playBlockSound();
  return total;
}

export function resonanceBonus(state) {
  return state.resonance + (state.relics.includes('choirstone') && state.resonance > 0 ? 1 : 0);
}

function damageEnemy(state, enemy, index, base, card) {
  let amount = base;
  if (card && card.tone === 'ember') {
    if (state.powers.includes('furnace')) amount += 2;
    if (enemy.soaked > 0) amount += 2;
  }
  amount += resonanceBonus(state);
  amount += enemy.cracked;
  if (state.weak > 0) amount = Math.floor(amount * 0.75);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  state.stats.damage += dealt;
  floater(state, 'enemy', index, blocked > 0 && dealt === 0 ? 'BLOCKED' : `-${dealt}`, dealt >= 15 ? 'dmg-float big' : 'dmg-float');
  playHitSound(dealt >= 15);
  if (enemy.hp <= 0) {
    state.stats.kills += 1;
    log(state, `${enemy.name} sinks beneath the flood.`);
    floater(state, 'enemy', index, '💀 FELLED', 'dmg-float big');
  }
  return dealt;
}

export function livingEnemies(state) {
  return state.enemies.filter((e) => e.hp > 0);
}

export function playCard(state, handIndex) {
  const card = state.hand[handIndex];
  if (!card || !canPlay(state, card)) return false;
  const cost = effectiveCost(state, card);
  if (card.tone === 'ember' && state.relics.includes('emberwick')) state.emberDiscountUsed = true;
  state.energy -= cost;
  state.hand.splice(handIndex, 1);

  // Resonance: same Tone as the previous card this turn rings louder.
  if (state.lastTone === card.tone) state.resonance = Math.min(5, state.resonance + 1);
  else if (state.lastTone !== null) state.resonance = Math.max(0, state.resonance - 1);
  state.lastTone = card.tone;
  state.stats.cardsPlayed += 1;
  playCardSound(card.tone, state.resonance);
  log(state, `You play ${card.name}${card.upgraded ? '+' : ''} (${card.tone}, Resonance ${state.resonance}).`);

  const target = pickTarget(state);
  const targetIndex = state.enemies.indexOf(target);
  applyCardEffect(state, card, target, targetIndex);

  if (card.kind === 'Power') state.powers.push(card.power);
  else if (card.exhaust) state.exhaustPile.push(card);
  else state.discardPile.push(card);
  pruneDead(state);
  return true;
}

function pickTarget(state) {
  const chosen = state.enemies[state.targetIndex];
  if (chosen && chosen.hp > 0) return chosen;
  return livingEnemies(state)[0];
}

function applyCardEffect(state, card, target, targetIndex) {
  const all = state.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  switch (card.id) {
    case 'bucket': case 'granite': gainBlock(state, card.block, 'card'); break;
    case 'mistveil':
      gainBlock(state, card.block, 'card');
      all.forEach(([e]) => { e.weak += card.weak; });
      log(state, `Mist weakens every foe (${card.weak} Weak).`);
      break;
    case 'mason':
      gainBlock(state, card.block, 'card');
      if (state.resonance >= 1) { state.energy += 1; floater(state, 'player', 0, '⚡ +1', 'energy-float'); }
      break;
    case 'deepbreath': case 'secondverse':
      if (card.block) gainBlock(state, card.block, 'card');
      drawCards(state, card.draw);
      break;
    case 'kindle':
      state.energy += card.energy;
      floater(state, 'player', 0, `⚡ +${card.energy}`, 'energy-float');
      drawCards(state, card.draw);
      break;
    case 'encore': {
      const gain = Math.min(3, state.resonance);
      state.energy += gain;
      floater(state, 'player', 0, `⚡ +${gain}`, 'energy-float');
      break;
    }
    case 'furnace': case 'ironchorus':
      log(state, `${card.name} takes hold for this fight.`);
      break;
    case 'waterlogged':
      log(state, 'The Waterlogged card drips, uselessly.');
      break;
    case 'floodgate': case 'quake':
      all.forEach(([e, i]) => {
        damageEnemy(state, e, i, card.dmg, card);
        if (card.soaked) e.soaked += card.soaked;
        if (card.cracked) e.cracked += card.cracked;
      });
      break;
    default: {
      if (!target) break;
      const hits = card.hits || 1;
      let bonus = 0;
      if (card.id === 'backdraft') {
        bonus = card.perSoaked * target.soaked;
        target.soaked = 0;
      }
      const wasAlive = target.hp > 0;
      for (let h = 0; h < hits && target.hp > 0; h++) {
        damageEnemy(state, target, targetIndex, card.dmg + bonus, card);
      }
      if (card.soaked && target.hp > 0) target.soaked += card.soaked;
      if (card.cracked && target.hp > 0) target.cracked += card.cracked;
      if (card.id === 'undertow' && target.soaked > 0) drawCards(state, 1);
      if (card.id === 'riptide' && state.resonance >= 2) drawCards(state, 1);
      if (card.id === 'quickchime') drawCards(state, card.draw);
      if (card.id === 'anchor' && wasAlive && target.hp <= 0) gainBlock(state, 6, 'card');
    }
  }
}

function pruneDead(state) {
  if (state.enemies[state.targetIndex] && state.enemies[state.targetIndex].hp <= 0) {
    const next = state.enemies.findIndex((e) => e.hp > 0);
    if (next >= 0) state.targetIndex = next;
  }
}

export function endPlayerTurn(state) {
  if (state.busy) return;
  // Retain cards stay; the rest of the hand is discarded.
  const kept = state.hand.filter((c) => c.retain);
  state.discardPile.push(...state.hand.filter((c) => !c.retain));
  state.hand = kept;
  if (state.weak > 0) state.weak -= 1;
  state.busy = true;
}

export function resolveEnemyTurn(state) {
  for (let i = 0; i < state.enemies.length; i++) {
    const enemy = state.enemies[i];
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    const intent = enemy.intent;
    if (!intent) continue;
    if (intent.type === 'attack') {
      let per = intent.amount + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      if (state.weak > 0) per = Math.max(0, per - 0);
      for (let h = 0; h < (intent.hits || 1); h++) hurtPlayer(state, per, enemy);
    } else if (intent.type === 'block') {
      enemy.block += intent.amount;
      floater(state, 'enemy', i, `🛡️ +${intent.amount}`, 'block-float');
      log(state, `${enemy.name} gains ${intent.amount} Block.`);
    } else if (intent.type === 'buff') {
      enemy.strength += intent.amount;
      floater(state, 'enemy', i, `⬆️ +${intent.amount} STR`, 'buff-float');
      log(state, `${enemy.name} grows stronger (+${intent.amount} Strength).`);
    } else if (intent.type === 'debuff') {
      state.weak += intent.amount;
      floater(state, 'player', 0, '🎵 WEAKENED', 'buff-float');
      log(state, `${enemy.name} sings you off-key: your attacks deal 25% less next turn.`);
    } else if (intent.type === 'curse') {
      state.discardPile.push(makeCard('waterlogged'));
      floater(state, 'player', 0, '🧽 WATERLOGGED', 'buff-float');
      log(state, `${enemy.name} waterlogs a card into your discard pile.`);
    } else if (intent.type === 'summon') {
      enemy.summoned = true;
      const imp = makeEnemy('imp', state.rng, 4);
      chooseIntent(imp);
      state.enemies.push(imp);
      log(state, `${enemy.name} calls a Puddle Imp from the flood!`);
    } else {
      log(state, `${enemy.name} is charging something dreadful…`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    enemy.turn += 1;
    chooseIntent(enemy);
    if (state.hp <= 0) break;
  }
  state.busy = false;
}

function hurtPlayer(state, amount, enemy) {
  const blocked = Math.min(state.block, amount);
  state.block -= blocked;
  const dealt = amount - blocked;
  state.hp -= dealt;
  state.playerFlash = Date.now();
  floater(state, 'player', 0, dealt === 0 ? 'BLOCKED' : `-${dealt}`, 'hurt-float');
  if (dealt > 0) playHurtSound();
  log(state, `${enemy.name} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
}

// Player Weak: applied to attack damage through a wrapper used by playCard.
export function weakenDamage(state, amount) {
  return state.weak > 0 ? Math.floor(amount * 0.75) : amount;
}
