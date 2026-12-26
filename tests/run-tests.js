// Silly Speller — Automated Edge-Case & Geometry Test Suite
// Run with: node tests/run-tests.js (zero dependencies!)

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function loadScript(relPath, sandbox) {
  const src = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  vm.runInNewContext(src, sandbox, { filename: relPath });
}

const sandbox = { window: {} };
sandbox.globalThis = sandbox;
loadScript("data/vocab.js", sandbox);
loadScript("data/styles.js", sandbox);
const layout = require(path.join(ROOT, "engine/layout.js"));

const vocab = sandbox.window.SILLY_VOCAB;
const styles = sandbox.window.SILLY_STYLES;
const stories = sandbox.window.SILLY_STORIES;
const stickers = sandbox.window.SILLY_STICKERS;

const GRID_DIRS = {
  across: [0, 1],
  down: [1, 0]
};
const HEX_DIRS = {
  e: [1, 0],
  se: [0, 1],
  sw: [-1, 1]
};

function verifyPuzzleGeometry(puzzle, expectedWords) {
  assert.strictEqual(puzzle.words.length, expectedWords.length, `Expected ${expectedWords.length} words, got ${puzzle.words.length}`);

  const cellMap = puzzle.cells;
  const dirs = puzzle.boardType === "hex" ? HEX_DIRS : GRID_DIRS;
  const wordSet = new Set(puzzle.words.map((w) => w.word));
  for (const exp of expectedWords) {
    assert(wordSet.has(exp), `Missing expected word: ${exp}`);
  }

  for (const w of puzzle.words) {
    const [da, db] = dirs[w.dirId];
    assert(da !== undefined, `Unknown dirId ${w.dirId}`);
    assert.strictEqual(w.cellKeys.length, w.word.length, `Length mismatch for ${w.word}`);

    // Verify contiguous cells & letter agreement
    const first = cellMap[w.cellKeys[0]];
    assert(first, `Missing first cell for ${w.word}`);
    assert(first.startNum >= 1, `Missing startNum on ${w.word}`);

    // Cell before start and cell after end MUST be empty (no accidental word merging!)
    const beforeKey = `${first.a - da},${first.b - db}`;
    const afterKey = `${first.a + w.word.length * da},${first.b + w.word.length * db}`;
    assert(!cellMap[beforeKey], `Word ${w.word} touches occupied cell before start (${beforeKey}) in ${puzzle.boardType}`);
    assert(!cellMap[afterKey], `Word ${w.word} touches occupied cell after end (${afterKey}) in ${puzzle.boardType}`);

    for (let i = 0; i < w.word.length; i++) {
      const k = w.cellKeys[i];
      const cell = cellMap[k];
      assert(cell, `Missing cell ${k} for ${w.word}`);
      assert.strictEqual(cell.a, first.a + i * da, `Step a mismatch for ${w.word}[${i}]`);
      assert.strictEqual(cell.b, first.b + i * db, `Step b mismatch for ${w.word}[${i}]`);
      assert.strictEqual(cell.letter, w.word[i], `Letter conflict at ${k}: ${cell.letter} vs ${w.word[i]}`);
      assert(cell.wordIds.includes(w.id), `Cell ${k} missing wordId ${w.id}`);
      assert(Number.isFinite(cell.nx) && cell.nx >= -1e-6, `Invalid nx on ${k}: ${cell.nx}`);
      assert(Number.isFinite(cell.ny) && cell.ny >= -1e-6, `Invalid ny on ${k}: ${cell.ny}`);

      // For grid boards, non-intersection cells must have empty perpendicular neighbors
      if (puzzle.boardType === "grid" && cell.wordIds.length === 1) {
        const p1 = `${cell.a - db},${cell.b - da}`;
        const p2 = `${cell.a + db},${cell.b + da}`;
        assert(!cellMap[p1], `Grid parallel touch at ${k} <-> ${p1} (${w.word})`);
        assert(!cellMap[p2], `Grid parallel touch at ${k} <-> ${p2} (${w.word})`);
      }
    }
  }
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log("Running Silly Speller test suite...\n");

test("Vocabulary integrity, UK spelling uniqueness, no clue leaks, no trademarks", () => {
  assert(vocab.length >= 120, `Expected >=120 UK words, got ${vocab.length}`);
  const seen = new Set();
  const bannedBrands = ["GODZILLA", "MICHELIN", "DISNEY", "POKEMON", "HARRY POTTER", "NIKE"];
  for (const v of vocab) {
    assert(/^[A-Z]{2,14}$/.test(v.word), `Invalid word format: ${v.word}`);
    assert(!seen.has(v.word), `Duplicate word: ${v.word}`);
    seen.add(v.word);
    assert(v.clue && v.clue.length > 8, `Weak clue for ${v.word}`);
    assert(v.rhyme && v.rhyme.length > 6, `Weak rhyme for ${v.word}`);
    assert(!v.clue.toUpperCase().includes(v.word), `Clue leaks answer for ${v.word}`);
    for (const b of bannedBrands) {
      assert(!v.clue.toUpperCase().includes(b), `Trademark '${b}' found in clue for ${v.word}`);
      assert(!v.rhyme.toUpperCase().includes(b), `Trademark '${b}' found in rhyme for ${v.word}`);
    }
  }
});

test("Styles, mascots, stickers, and story templates integrity", () => {
  assert.strictEqual(styles.length, 5);
  const stickerIds = new Set(stickers.map((s) => s.id));
  for (const s of styles) {
    assert(stickerIds.has(s.stickerId), `Style ${s.id} points to missing sticker ${s.stickerId}`);
    assert(s.mascotSvg.includes("<svg"), `Style ${s.id} missing SVG mascot`);
    assert(s.quips.welcome.length > 0 && s.quips.wrong.length > 0 && s.quips.sneeze.length > 0);
    const allQuips = Object.values(s.quips).flat().join(" ").toUpperCase();
    assert(!allQuips.includes("MICHELIN"), `Trademark in ${s.id} quips`);
  }
  for (const st of stories) {
    for (const n of [1, 2, 3, 4, 5, 6, 8]) {
      const words = vocab.slice(0, n).map((v) => v.word);
      const html = st.build(words);
      assert(html && !html.includes("undefined") && !html.includes("NaN"), `Broken story for n=${n}`);
    }
  }
});

test("Word length coverage: every preset and exact length 4..11 has >=5 UK words", () => {
  const ranges = [
    [4, 5], [6, 7], [8, 9], [10, 14],
    [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10], [11, 11]
  ];
  for (const [min, max] of ranges) {
    const pool = vocab.filter((v) => v.word.length >= min && v.word.length <= max);
    assert(pool.length >= 5, `Range ${min}-${max} has only ${pool.length} words`);
    const sample = pool.slice(0, 5);
    verifyPuzzleGeometry(layout.generatePuzzle(sample, "grid"), sample.map((x) => x.word));
    verifyPuzzleGeometry(layout.generatePuzzle(sample, "hex"), sample.map((x) => x.word));
  }
});

test("100 random UK puzzles on grid and 100 on hex pass strict geometry checks", () => {
  for (let i = 0; i < 100; i++) {
    const count = 4 + (i % 3); // 4, 5, 6 words
    const sample = vocab.slice().sort(() => Math.random() - 0.5).slice(0, count);
    const expected = sample.map((s) => s.word);
    verifyPuzzleGeometry(layout.generatePuzzle(sample, "grid"), expected);
    verifyPuzzleGeometry(layout.generatePuzzle(sample, "hex"), expected);
  }
});

test("Edge cases: 1 word, 2 words, 8 words, 2-letter words, 14-letter words", () => {
  const cases = [
    [{ word: "QUEUE" }],
    [{ word: "AX" }, { word: "OX" }, { word: "UP" }],
    [{ word: "EXTRAORDINARILY".slice(0, 14) }, { word: "COMMUNICATIONS" }, { word: "RESPONSIBILITY" }],
    [
      { word: "COLOUR" }, { word: "FAVOURITE" }, { word: "NEIGHBOUR" }, { word: "PYJAMAS" },
      { word: "BISCUIT" }, { word: "AEROPLANE" }, { word: "THEATRE" }, { word: "DOUGHNUT" }
    ]
  ];
  for (const list of cases) {
    const exp = list.map((x) => layout.sanitizeWord(x.word));
    verifyPuzzleGeometry(layout.generatePuzzle(list, "grid"), exp);
    verifyPuzzleGeometry(layout.generatePuzzle(list, "hex"), exp);
  }
});

test("Edge case: completely disjoint words with zero shared letters (grid & hex)", () => {
  const disjoint = [{ word: "JAZZ" }, { word: "MUM" }, { word: "FIX" }, { word: "BOP" }];
  verifyPuzzleGeometry(layout.generatePuzzle(disjoint, "grid"), ["JAZZ", "MUM", "FIX", "BOP"]);
  verifyPuzzleGeometry(layout.generatePuzzle(disjoint, "hex"), ["JAZZ", "MUM", "FIX", "BOP"]);
});

test("Edge case: repeated-letter words & dirty/duplicate custom inputs", () => {
  const messy = [
    { word: "  banana! " },
    { word: "BANANA" }, // duplicate should deduplicate cleanly
    { word: "bumble-bee" },
    { word: "mississippi" },
    { word: "12345" }, // invalid, skipped
    { word: "a" }, // too short, skipped
    { word: "supercalifragilistic" } // >14 letters, skipped
  ];
  verifyPuzzleGeometry(layout.generatePuzzle(messy, "grid"), ["BANANA", "BUMBLEBEE", "MISSISSIPPI"]);
  verifyPuzzleGeometry(layout.generatePuzzle(messy, "hex"), ["BANANA", "BUMBLEBEE", "MISSISSIPPI"]);
});

test("Security & anti-hack check: safe DOM clues, whole-word check, sneeze cap", () => {
  const appSrc = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  assert(!appSrc.includes("${w.clue}"), "w.clue must not be interpolated into innerHTML!");
  assert(appSrc.includes("textDiv.textContent = w.clue"), "Clue text must use textContent");
  assert(appSrc.includes("function checkActiveWord()"), "Whole-word check must exist");
  assert(appSrc.includes("MAX_SNEEZES_PER_PUZZLE = 3"), "Sneeze hints must be capped");
  assert(appSrc.includes("HACKER_QUIPS"), "Hacker detector quips must exist");
});

console.log(`\nALL ${passed} TEST GROUPS PASSED!`);
