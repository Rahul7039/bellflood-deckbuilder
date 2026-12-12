// Rendering: every screen as HTML built from state. Buttons carry
// data-action attributes; main.js binds one delegated click handler.
import { TONES, cardText, RELICS } from './cards.js';
import { intentIcon, intentText, intentDamage } from './enemies.js';
import { NODE_TYPES } from './map.js';
import { keeperArt, enemyArt, towerBackdrop } from './art.js';
import { effectiveCost, livingEnemies } from './combat.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function topBar(state) {
  const hpPct = Math.max(0, (state.hp / state.maxHp) * 100);
  const relics = state.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return r ? `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</span>` : '';
  }).join('');
  return `<header id="topbar">
    <div class="brand">🔔 BELLFLOOD</div>
    <div class="stat hp-stat"><span class="stat-label">❤️ HP</span>
      <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      <b>${Math.max(0, state.hp)}/${state.maxHp}</b></div>
    <div class="stat">🪙 <b>${state.gold}</b> gold</div>
    <div class="stat">🏯 Floor <b>${state.floor + 1}/8</b></div>
    <div class="stat relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <button class="chip-btn" data-action="deck">🂠 Deck (${state.deck.length})</button>
    <button class="chip-btn" data-action="mute">${state.muted ? '🔇' : '🔊'}</button>
    <div class="stat dim">seed ${state.seed}</div>
  </header>`;
}

export function cardHtml(state, card, opts = {}) {
  const tone = TONES[card.tone];
  const cost = opts.inHand ? effectiveCost(state, card) : card.cost;
  const affordable = !opts.inHand || cost <= state.energy;
  const selected = opts.selected ? ' selected' : '';
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  const price = opts.price !== undefined ? `<div class="card-price">🪙 ${opts.price}</div>` : '';
  return `<button class="card tone-${card.tone}${affordable ? '' : ' unaffordable'}${selected}" ${action}
      style="--tone:${tone.color};${opts.style || ''}" title="${esc(card.name)}">
    <span class="card-cost">${cost}</span>
    <span class="card-name">${esc(card.name)}${card.upgraded ? '+' : ''}</span>
    <span class="card-icon">${card.icon}</span>
    <span class="card-kind">${tone.glyph} ${tone.label} · ${card.kind}</span>
    <span class="card-text">${esc(cardText(card))}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
    ${price}
  </button>`;
}

function floatersHtml(state, side, index) {
  const now = Date.now();
  return state.floaters
    .filter((f) => f.side === side && f.index === index && now - f.born < 1400)
    .map((f, i) => `<div class="floater ${f.cls}" style="--drift:${(i - 1) * 58}px;top:${12 + i * 9}%">${esc(f.text)}</div>`)
    .join('');
}

function statusPips(enemy) {
  const pips = [];
  if (enemy.block > 0) pips.push(`<span class="pip block-pip">🛡️ ${enemy.block}</span>`);
  if (enemy.strength > 0) pips.push(`<span class="pip str-pip">💪 +${enemy.strength}</span>`);
  if (enemy.soaked > 0) pips.push(`<span class="pip soaked-pip">💧 Soaked ${enemy.soaked}</span>`);
  if (enemy.cracked > 0) pips.push(`<span class="pip cracked-pip">💥 Cracked ${enemy.cracked}</span>`);
  if (enemy.weak > 0) pips.push(`<span class="pip weak-pip">🎵 Weak ${enemy.weak}</span>`);
  return pips.join('');
}

function enemyHtml(state, enemy, index) {
  if (enemy.hp <= 0) {
    return `<div class="enemy dead"><div class="dead-mark">💀</div><div class="enemy-name">${esc(enemy.name)}</div></div>`;
  }
  const pct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
  const targeted = state.targetIndex === index;
  const danger = intentDamage(enemy);
  const flash = Date.now() - enemy.flash < 350 ? ' hit-flash' : '';
  return `<div class="enemy${targeted ? ' targeted' : ''}${flash}" data-action="target" data-index="${index}" title="Click to target ${esc(enemy.name)}">
    <div class="intent ${danger >= 14 ? 'intent-danger' : ''}">
      <span class="intent-icon">${intentIcon(enemy.intent)}</span>
      <span class="intent-num">${intentText(enemy)}</span>
      <span class="intent-label">${esc(enemy.intent ? enemy.intent.label : '')}</span>
    </div>
    ${enemyArt(enemy)}
    <div class="enemy-name">${enemy.boss ? '👑 ' : enemy.elite ? '⭐ ' : ''}${esc(enemy.name)}</div>
    <div class="enemy-hp"><div class="enemy-hp-fill" style="width:${pct}%"></div>
      <span>${enemy.hp}/${enemy.maxHp}</span></div>
    <div class="pips">${statusPips(enemy)}</div>
    ${floatersHtml(state, 'enemy', index)}
    ${targeted ? '<div class="target-mark">🎯 TARGET</div>' : ''}
  </div>`;
}

export function combatScreen(state) {
  const incoming = livingEnemies(state).reduce((sum, e) => sum + intentDamage(e), 0);
  const pips = [0, 1, 2].map((i) =>
    `<span class="energy-pip${i < state.energy ? ' lit' : ''}"></span>`).join('');
  const extraPips = state.energy > 3
    ? `<span class="energy-extra">+${state.energy - 3}</span>` : '';
  const hand = state.hand.map((card, i) => {
    const mid = (state.hand.length - 1) / 2;
    const tilt = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(state, card, {
      inHand: true, action: 'play', index: i, key: i + 1 <= 9 ? String(i + 1) : '',
      style: `transform:rotate(${tilt}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const resonanceBars = [1, 2, 3, 4, 5].map((n) =>
    `<span class="res-bar${n <= state.resonance ? ' lit' : ''}" style="height:${8 + n * 5}px"></span>`).join('');
  const playerFlash = Date.now() - state.playerFlash < 350 ? ' hit-flash' : '';
  return `${towerBackdrop()}
  <main id="combat">
    <section id="arena">
      <div class="player-side${playerFlash}">
        <div class="player-name">🔔 The Bell-Keeper</div>
        ${keeperArt()}
        <div class="player-status">
          <span class="pip hp-pip">❤️ ${Math.max(0, state.hp)}/${state.maxHp}</span>
          ${state.block > 0 ? `<span class="pip block-pip">🛡️ Block ${state.block}</span>` : ''}
          ${state.weak > 0 ? `<span class="pip weak-pip">🎵 Weak ${state.weak}</span>` : ''}
          ${state.powers.includes('furnace') ? '<span class="pip str-pip">❤️‍🔥 Furnace Heart</span>' : ''}
          ${state.powers.includes('chorus') ? '<span class="pip block-pip">🎶 Iron Chorus</span>' : ''}
        </div>
        ${floatersHtml(state, 'player', 0)}
      </div>
      <div class="versus">
        <div class="turn-banner">TURN ${state.turn}</div>
        <div class="incoming ${incoming >= 15 ? 'incoming-danger' : ''}">⚔️ Incoming: <b>${incoming}</b></div>
        <div class="log">${state.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      </div>
      <div class="enemy-side">${state.enemies.map((e, i) => enemyHtml(state, e, i)).join('')}</div>
    </section>
    <section id="hand-row">
      <div class="pile draw-pile" title="Draw pile">
        <div class="pile-card">🂠</div><div class="pile-label">DECK<br><b>${state.drawPile.length}</b></div>
      </div>
      <div id="energy-orb" title="Energy">
        <div class="energy-num">${state.energy}<small>/${state.maxEnergy}</small></div>
        <div class="energy-pips">${pips}${extraPips}</div>
        <div class="energy-label">ENERGY</div>
      </div>
      <div id="hand">${hand || '<div class="empty-hand">No cards in hand — end your turn.</div>'}</div>
      <div class="turn-controls">
        <div id="resonance" title="Play cards of the same Tone in a row to build Resonance: attacks and Block gain +Resonance">
          <div class="res-bars">${resonanceBars}</div>
          <div class="res-label">RESONANCE <b>${state.resonance}</b>${state.lastTone ? ` · ${TONES[state.lastTone].glyph} ${TONES[state.lastTone].label}` : ''}</div>
        </div>
        <button id="end-turn" data-action="end-turn" ${state.busy ? 'disabled' : ''}>END TURN ⏭<small>Space</small></button>
        <div class="pile discard-pile" title="Discard pile">
          <div class="pile-label">DISCARD <b>${state.discardPile.length}</b>${state.exhaustPile.length ? ` · EXHAUST <b>${state.exhaustPile.length}</b>` : ''}</div>
        </div>
      </div>
    </section>
  </main>`;
}

export function mapScreen(state) {
  const { nodes, rows } = state.map;
  const available = new Set(state.availableNodes);
  const W = 880; const H = 492;
  const pos = (node) => ({ x: 70 + node.x * (W - 140), y: H - 44 - node.floor * ((H - 96) / 7) });
  let edges = '';
  for (const node of nodes) {
    for (const nextId of node.next) {
      const a = pos(node); const b = pos(nodes[nextId]);
      const lit = node.visited && nodes[nextId].visited;
      const reachable = node.id === state.currentNode && available.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${lit ? ' edge-lit' : ''}${reachable ? ' edge-reachable' : ''}"/>`;
    }
  }
  let circles = '';
  for (const node of nodes) {
    const p = pos(node);
    const type = NODE_TYPES[node.type];
    const isAvailable = available.has(node.id);
    const isCurrent = node.id === state.currentNode;
    const r = node.type === 'boss' ? 29 : 20;
    circles += `<g class="map-node${isAvailable ? ' available' : ''}${node.visited ? ' visited' : ''}${isCurrent ? ' current' : ''}"
        ${isAvailable ? `data-action="node" data-index="${node.id}"` : ''} transform="translate(${p.x},${p.y})">
      <circle r="${r}" fill="#10222e" stroke="${type.color}" stroke-width="${isAvailable ? 4 : 2.5}"/>
      <text class="map-icon" y="7">${type.icon}</text>
      <text class="map-label" y="${r + 14}">${type.label}</text>
      ${isCurrent ? '<text class="map-you" y="-27">▼ YOU</text>' : ''}
    </g>`;
  }
  const legend = Object.values(NODE_TYPES).map((t) =>
    `<span class="legend-item" style="color:${t.color}">${t.icon} ${t.label}</span>`).join('');
  return `${towerBackdrop()}
  <main id="map-screen" class="panel-screen">
    <h1 class="screen-title">🏯 The Flooded Bell-Tower</h1>
    <p class="screen-sub">Choose your next room. Every route climbs to <b>The Sunken Cantor</b> 🔔 on floor 8 —
      elites guard relics, rest heals or upgrades, and the water never stops rising.</p>
    <svg id="map-svg" viewBox="0 0 ${W} ${H}">${edges}${circles}</svg>
    <div class="legend">${legend}</div>
  </main>`;
}

export function rewardScreen(state) {
  const choices = state.rewardChoices.map((card, i) =>
    cardHtml(state, card, { action: 'reward-card', index: i })).join('');
  const relic = state.pendingRelic
    ? `<div class="relic-banner">${state.pendingRelic.icon} Relic claimed: <b>${esc(state.pendingRelic.name)}</b> — ${esc(state.pendingRelic.text)}</div>`
    : '';
  return `${towerBackdrop()}
  <main class="panel-screen" id="reward-screen">
    <h1 class="screen-title">🏆 Victory! <span class="gold">+${state.rewardGold} gold</span></h1>
    ${relic}
    <p class="screen-sub">The flood gives back one song. <b>Add a card to your deck</b> (${state.deck.length} cards now),
      or skip to keep it lean. Same-Tone chains build <b>Resonance</b>; Tide soaks, Ember burns.</p>
    <div class="choice-row">${choices}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
  </main>`;
}

export function restScreen(state) {
  const heal = Math.floor(state.maxHp * 0.3);
  return `${towerBackdrop()}
  <main class="panel-screen">
    <h1 class="screen-title">🕯️ Candle Rest</h1>
    <p class="screen-sub">A dry ledge, a stub of candle. The bells are quiet — for now.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        <span class="choice-icon">❤️</span><b>Rest</b>
        <span>Heal ${heal} HP (${state.hp} → ${Math.min(state.maxHp, state.hp + heal)})</span>
      </button>
      <button class="choice-card" data-action="rest-upgrade">
        <span class="choice-icon">🔨</span><b>Re-cast a card</b>
        <span>Upgrade one card in your deck, permanently</span>
      </button>
    </div>
  </main>`;
}

export function deckGridScreen(state, title, sub, action, filterFn) {
  const cards = state.deck
    .map((card, i) => [card, i])
    .filter(([card]) => !filterFn || filterFn(card))
    .map(([card, i]) => cardHtml(state, card, action ? { action, index: i } : {}))
    .join('');
  return `${towerBackdrop()}
  <main class="panel-screen">
    <h1 class="screen-title">${title}</h1>
    <p class="screen-sub">${sub}</p>
    <div class="deck-grid">${cards || '<p class="dim">Nothing here.</p>'}</div>
    ${action ? '' : '<button class="big-btn" data-action="close-deck">Close</button>'}
  </main>`;
}

export function shopScreen(state) {
  const wares = state.shopWares.map((ware, i) => ware.sold
    ? '<div class="sold-slot">SOLD</div>'
    : cardHtml(state, ware.card, { action: 'shop-buy', index: i, price: ware.price })).join('');
  return `${towerBackdrop()}
  <main class="panel-screen">
    <h1 class="screen-title">🪙 The Ferryman's Stall</h1>
    <p class="screen-sub">"Songs for gold, Keeper. The river takes the rest." You hold <b class="gold">${state.gold} gold</b>.</p>
    <div class="choice-row">${wares}</div>
    <div class="choice-row small-row">
      <button class="choice-card small" data-action="shop-remove" ${state.gold < 75 ? 'disabled' : ''}>
        <span class="choice-icon">✂️</span><b>Cut a card — 75 gold</b><span>Remove one card from your deck</span>
      </button>
      <button class="choice-card small" data-action="shop-heal" ${state.gold < 40 || state.hp >= state.maxHp ? 'disabled' : ''}>
        <span class="choice-icon">🍲</span><b>Hot broth — 40 gold</b><span>Heal 18 HP</span>
      </button>
      <button class="choice-card small" data-action="leave-shop">
        <span class="choice-icon">🚣</span><b>Leave</b><span>Back to the climb</span>
      </button>
    </div>
  </main>`;
}

export function eventScreen(state) {
  const ev = state.currentEvent;
  const options = ev.options.map((opt, i) =>
    `<button class="choice-card" data-action="event-choice" data-index="${i}">
       <span class="choice-icon">${opt.icon}</span><b>${esc(opt.label)}</b><span>${esc(opt.text)}</span>
     </button>`).join('');
  return `${towerBackdrop()}
  <main class="panel-screen">
    <h1 class="screen-title">${ev.icon} ${esc(ev.title)}</h1>
    <p class="screen-sub event-text">${esc(ev.text)}</p>
    <div class="choice-row">${options}</div>
  </main>`;
}

export function treasureScreen(state) {
  return `${towerBackdrop()}
  <main class="panel-screen">
    <h1 class="screen-title">🧰 A Waterlogged Chest</h1>
    ${state.pendingRelic
      ? `<div class="relic-banner big-relic">${state.pendingRelic.icon} <b>${esc(state.pendingRelic.name)}</b><br>${esc(state.pendingRelic.text)}</div>`
      : ''}
    <p class="screen-sub">Inside: <b class="gold">${state.rewardGold} gold</b> and something that hums.</p>
    <button class="big-btn" data-action="treasure-take">Take it and climb</button>
  </main>`;
}

export function titleScreen(state) {
  return `${towerBackdrop()}
  <main id="title-screen">
    <div class="title-bell">🔔</div>
    <h1 id="game-title">BELLFLOOD</h1>
    <p class="title-tag">A roguelike deckbuilder in a drowning bell-tower</p>
    <div class="title-keeper">${keeperArt()}</div>
    <p class="title-story">The river took the tower floor by floor. You are its last Bell-Keeper,
      armed with a deck of songs. Chain cards of one <b>Tone</b> to build <b>Resonance</b> —
      every point makes your attacks and Block ring harder. Soak foes with <b class="tide-word">Tide</b>,
      burn them with <b class="ember-word">Ember</b>, stand firm with <b class="stone-word">Stone</b>.
      Read each enemy's <b>intent</b>, choose your rooms, and silence <b>The Sunken Cantor</b>.</p>
    <div class="title-buttons">
      <button class="big-btn primary" data-action="start-run">▶ &nbsp;Begin the Climb</button>
      <button class="big-btn ghost" data-action="start-boss-rush">👑 &nbsp;Boss Rush</button>
    </div>
    <p class="title-help">🖱️ Click a card to play it · click an enemy to target it · keys <b>1–9</b> play cards · <b>Space</b> ends the turn · <b>D</b> views your deck</p>
  </main>`;
}

export function endScreen(state) {
  const won = state.screen === 'victory';
  const s = state.stats;
  const deckList = state.deck.map((c) =>
    `<span class="deck-chip tone-${c.tone}">${c.icon} ${esc(c.name)}${c.upgraded ? '+' : ''}</span>`).join('');
  return `${towerBackdrop()}
  <main class="panel-screen" id="end-screen">
    <div class="end-icon">${won ? '🔔' : '🌊'}</div>
    <h1 class="screen-title ${won ? 'victory-title' : 'defeat-title'}">${won ? 'THE BELLS RING CLEAR!' : 'THE FLOOD TAKES ANOTHER KEEPER'}</h1>
    <p class="screen-sub">${won
      ? 'The Sunken Cantor sinks, and for the first time in a century the tower sings in tune. The water, politely, begins to recede.'
      : `You reached floor ${state.floor + 1} of 8. The tower keeps your songs — shuffle up and climb again.`}</p>
    <div class="stats-grid">
      <div class="stat-box"><b>${s.fightsWon}</b><span>fights won</span></div>
      <div class="stat-box"><b>${s.kills}</b><span>foes felled</span></div>
      <div class="stat-box"><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div class="stat-box"><b>${s.damage}</b><span>damage dealt</span></div>
      <div class="stat-box"><b>${state.deck.length}</b><span>cards in deck</span></div>
      <div class="stat-box"><b>${state.gold}</b><span>gold held</span></div>
    </div>
    <div class="final-deck"><h3>Your final deck</h3><div class="deck-chips">${deckList}</div></div>
    <button class="big-btn primary" data-action="start-run">↻ &nbsp;New Run (new seed)</button>
  </main>`;
}

export function render(state) {
  let body = '';
  if (state.screen === 'title') body = titleScreen(state);
  else if (state.screen === 'map') body = mapScreen(state);
  else if (state.screen === 'combat') body = combatScreen(state);
  else if (state.screen === 'reward') body = rewardScreen(state);
  else if (state.screen === 'rest') body = restScreen(state);
  else if (state.screen === 'shop') body = shopScreen(state);
  else if (state.screen === 'event') body = eventScreen(state);
  else if (state.screen === 'treasure') body = treasureScreen(state);
  else if (state.screen === 'upgrade') body = deckGridScreen(state, '🔨 Re-cast a Card', 'Choose a card to upgrade permanently. Upgraded cards gain a + and stronger numbers.', 'upgrade-card', (c) => !c.upgraded);
  else if (state.screen === 'remove') body = deckGridScreen(state, '✂️ Cut a Card', 'Choose a card to remove from your deck for good.', 'remove-card', null);
  else if (state.screen === 'deck') body = deckGridScreen(state, `🂠 Your Deck (${state.deck.length} cards)`, 'Every song you carry up the tower. Ember ◆ burns, Tide ● soaks, Stone ▲ stands firm.', null, null);
  else if (state.screen === 'victory' || state.screen === 'defeat') body = endScreen(state);
  const toast = state.toast && Date.now() - state.toastBorn < 2600
    ? `<div id="toast">${esc(state.toast)}</div>` : '';
  return `${state.screen === 'title' ? '' : topBar(state)}${body}${toast}`;
}
