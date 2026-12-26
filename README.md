# Silly Speller 🤪🇬🇧

A playful, zero-dependency UK English spelling crossword game built for kids (~10 years old). One unified puzzle engine powers **5 swappable visual level styles** — including both classic square-grid boards and a true **hexagonal Honeycomb** board — complete with goofy mascots, synthesized cartoon sound effects, British voice reading, Breaking News Mad-Libs payoffs, collectible stickers, and custom weekly spelling lists.

## Features

- **5 Configurable Level Styles** (switch anytime):
  - 🧲 **Fridge Magnets** — Tilted rainbow magnets & *Sir Reginald*, a cool fridge pigeon
  - 👾 **Monster Snacks** — Squishy bubble cells & *Chompers*, a goofy snack monster
  - 🐝 **Honeycomb Chaos** — True hexagonal honeycomb grid (`→`, `↘`, `↙`) & *Barnaby*, a clumsy safety bee
  - 🍣 **Sushi Train** — Bento conveyor tiles & *Chef Mochi*, a dramatic sushi cat
  - 🧙 **Wizard Cauldron** — Glowing potion-gem runes & *Prof. Whiskers*, a confused wizard cat
- **131 UK English Words (Year 5 / Year 6 Friendly):** Authentic British spellings (`colour`, `favourite`, `neighbour`, `pyjamas`, `biscuit`, `aeroplane`, `queue`, `theatre`, `centre`, `doughnut`, `tyre`, `parliament`, etc.) with funny clues and rhymes.
- **Word Length & Difficulty Controls:** Choose Chill (4 words), Normal (5), or Brain-Melter (6), and filter by word length (`Any`, `4–5`, `6–7`, `8–9`, `10+`, or custom `Min–Max` / exact letter counts).
- **Custom Word List Mode (`📝 My Words`):** Paste weekly school spelling lists (plain words or `word: custom clue`), play your own words or mix them with the UK pack, saved automatically in `localStorage`.
- **Kid-Friendly Helpers:**
  - `🔊 Say It (UK)` — British English (`en-GB`) speech synthesis
  - `🤧 Sneeze Hint` — Mascot sneezes a missing letter onto the board
  - `🎤 Silly Rhyme` & `📐 Word Shape` (tall/hanging letter silhouettes)
- **Zero Dependencies & Offline-Ready:** Plain HTML, CSS, and JavaScript with built-in Web Audio API sound effects and custom SVG mascots.

## Play Online

Play directly in your browser (desktop, iPad/tablet, or mobile phone):
**https://mariannovotny.github.io/silly-speller/**

## Play Locally

Just open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — no build tools or server required.

## Run Tests

```bash
node tests/run-tests.js
```

## Licence

MIT — see [LICENSE](LICENSE). All code, SVG illustrations, clues, stories, and synthesized sounds are original.
