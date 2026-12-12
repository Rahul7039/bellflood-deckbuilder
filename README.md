# 🔔 Bellflood — a roguelike deckbuilder in a drowning bell-tower

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=ggys4frk)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rahul7039/bellflood-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=ggys4frk)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rahul7039/bellflood-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=ggys4frk)

An entry for the [make.fun](https://make.fun?ref=ggys4frk) bounty
**[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=ggys4frk)**.

The river took the tower floor by floor. You are its last Bell-Keeper, armed with
a deck of songs. Climb eight floors of branching rooms — fights, elites, rests,
shops, mysteries and treasure — drafting a card after every victory, until you
face **The Sunken Cantor** in the choir loft.

## The twist: Resonance

Every card has a **Tone** — ◆ Ember, ● Tide, ▲ Stone. Play cards of the same
Tone in a row and your **Resonance** rises: every point makes your attacks and
Block ring harder. Break the chain and it fades. So the order you play a hand
matters as much as which cards you play:

- **Tide** cards *Soak* enemies; **Ember** cards burn Soaked foes for bonus
  damage, and *Backdraft* consumes Soaked for a burst.
- **Stone** cards hold the line and *Crack* armour so every later hit lands harder.
- Enemy **intents** hover above each foe — exact damage, blocks, buffs, curses —
  so every turn is a planning puzzle: kill it now, block the slam, or chain one
  more Tone and take the hit?

23 cards with synergies (multi-hit, AoE, exhaust, retain, powers, energy and
draw engines), 7 enemy types plus a boss with a summoning phase, 6 relics,
upgrades, card removal, events, a shop, seeded runs (`?seed=123`), a Boss Rush
mode, synthesized bell-and-splash sound, and full keyboard + mouse play.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome —
no build step, no network:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

- 🖱️ Click a card to play it · click an enemy to target it
- ⌨️ Keys **1–9** play cards · **Space** ends the turn · **Tab** cycles targets · **D** views your deck

## Layout

- `game/cards.js` — card and relic definitions, Tones, upgrades
- `game/enemies.js` — enemy definitions and intent patterns
- `game/map.js` — seeded RNG and the branching tower map
- `game/combat.js` — turns, energy, Resonance chains, statuses, intents resolving
- `game/render.js` — every screen as HTML from state
- `game/art.js` — inline SVG keeper and foes
- `game/audio.js` — WebAudio-synthesized bells, splashes and thuds
- `game/main.js` — run flow, screens, input
- `main.ts` — the make.fun hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see [LICENSE](LICENSE).
