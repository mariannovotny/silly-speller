// Silly Speller — Unified Crossword & Hexagonal Honeycomb Layout Generator
// Supports:
//  - boardType: "grid" (Across →, Down ↓)
//  - boardType: "hex"  (East →, South-East ↘, South-West ↙ on axial hex coordinates)

(function (global) {
  const GRID_DIRS = [
    { id: "across", label: "Across", arrow: "→", da: 0, db: 1 },
    { id: "down", label: "Down", arrow: "↓", da: 1, db: 0 }
  ];

  const HEX_DIRS = [
    { id: "e", label: "Across", arrow: "→", da: 1, db: 0 },
    { id: "se", label: "Down-Right", arrow: "↘", da: 0, db: 1 },
    { id: "sw", label: "Down-Left", arrow: "↙", da: -1, db: 1 }
  ];

  const HEX_NEIGHBORS = [
    [1, 0],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [0, -1],
    [1, -1]
  ];

  function cellKey(a, b) {
    return `${a},${b}`;
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function sanitizeWord(raw) {
    return String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z]/g, "");
  }

  function isHexAdjacent(a1, b1, a2, b2) {
    const da = a2 - a1;
    const db = b2 - b1;
    return HEX_NEIGHBORS.some(([na, nb]) => na === da && nb === db);
  }

  function canPlaceGrid(board, blockedCaps, word, startA, startB, dir) {
    const len = word.length;
    const beforeKey = cellKey(startA - dir.da, startB - dir.db);
    const afterKey = cellKey(startA + len * dir.da, startB + len * dir.db);
    if (board.has(beforeKey) || board.has(afterKey)) return null;

    let intersections = 0;
    for (let i = 0; i < len; i++) {
      const a = startA + i * dir.da;
      const b = startB + i * dir.db;
      const k = cellKey(a, b);
      if (blockedCaps.has(k)) return null;
      const existing = board.get(k);

      if (existing) {
        if (existing.letter !== word[i]) return null;
        if (existing.dirs.has(dir.id)) return null;
        intersections++;
      } else {
        // Perpendicular neighbors must be empty to prevent accidental letter adjacency
        const p1 = cellKey(a - dir.db, b - dir.da);
        const p2 = cellKey(a + dir.db, b + dir.da);
        if (board.has(p1) || board.has(p2)) return null;
      }
    }
    return { intersections };
  }

  function canPlaceHex(board, blockedCaps, word, startA, startB, dir) {
    const len = word.length;
    const beforeKey = cellKey(startA - dir.da, startB - dir.db);
    const afterKey = cellKey(startA + len * dir.da, startB + len * dir.db);
    if (board.has(beforeKey) || board.has(afterKey)) return null;

    const coords = [];
    const intersectMap = new Map(); // index -> existing cell

    for (let i = 0; i < len; i++) {
      const a = startA + i * dir.da;
      const b = startB + i * dir.db;
      const k = cellKey(a, b);
      if (blockedCaps.has(k)) return null;
      coords.push({ a, b, k });
      const existing = board.get(k);
      if (existing) {
        if (existing.letter !== word[i]) return null;
        if (existing.dirs.has(dir.id)) return null;
        intersectMap.set(i, existing);
      }
    }

    // Check hex spacing rules on newly placed (non-intersection) cells
    for (let i = 0; i < len; i++) {
      if (intersectMap.has(i)) continue;
      const { a, b } = coords[i];

      for (const [na, nb] of HEX_NEIGHBORS) {
        const qa = a + na;
        const qb = b + nb;
        // Skip our own previous/next cells along the word
        if (i > 0 && qa === coords[i - 1].a && qb === coords[i - 1].b) continue;
        if (i < len - 1 && qa === coords[i + 1].a && qb === coords[i + 1].b) continue;

        const neighbor = board.get(cellKey(qa, qb));
        if (!neighbor) continue;

        // Parallel word neighbor is forbidden
        if (neighbor.dirs.has(dir.id)) return null;

        // Allowed ONLY if this neighbor is the natural 60-degree wedge neighbor of an
        // adjacent intersection cell AND shares a wordId with that intersection cell!
        let validWedge = false;
        for (const adjIdx of [i - 1, i + 1]) {
          const interCell = intersectMap.get(adjIdx);
          if (!interCell) continue;
          const interCoord = coords[adjIdx];
          if (!isHexAdjacent(qa, qb, interCoord.a, interCoord.b)) continue;
          for (const wid of neighbor.wordIds) {
            if (interCell.wordIds.has(wid)) {
              validWedge = true;
              break;
            }
          }
          if (validWedge) break;
        }
        if (!validWedge) return null;
      }
    }

    return { intersections: intersectMap.size };
  }

  function placeOnBoard(board, blockedCaps, entry, wordId, startA, startB, dir) {
    const word = entry.word;
    const cellKeys = [];
    for (let i = 0; i < word.length; i++) {
      const a = startA + i * dir.da;
      const b = startB + i * dir.db;
      const k = cellKey(a, b);
      let cell = board.get(k);
      if (!cell) {
        cell = {
          key: k,
          a,
          b,
          letter: word[i],
          wordIds: new Set(),
          dirs: new Set()
        };
        board.set(k, cell);
      }
      cell.wordIds.add(wordId);
      cell.dirs.add(dir.id);
      cellKeys.push(k);
    }
    if (blockedCaps) {
      blockedCaps.add(cellKey(startA - dir.da, startB - dir.db));
      blockedCaps.add(cellKey(startA + word.length * dir.da, startB + word.length * dir.db));
    }
    return {
      id: wordId,
      entry,
      word,
      startA,
      startB,
      dir,
      cellKeys
    };
  }

  function computeVisualBounds(board, boardType) {
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    const SQRT3 = Math.sqrt(3);
    for (const cell of board.values()) {
      let x, y;
      if (boardType === "hex") {
        // Pointy-top hex coordinates (normalized unit radius = 1)
        x = SQRT3 * (cell.a + cell.b / 2);
        y = 1.5 * cell.b;
      } else {
        x = cell.b;
        y = cell.a;
      }
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    return { minX, maxX, minY, maxY, w, h, area: w * h };
  }

  function runSingleAttempt(entries, boardType) {
    const dirs = boardType === "hex" ? HEX_DIRS : GRID_DIRS;
    const canPlace = boardType === "hex" ? canPlaceHex : canPlaceGrid;
    const board = new Map();
    const blockedCaps = new Set();
    const placed = [];

    if (entries.length === 0) return { board, blockedCaps, placed, unplaced: [], score: 0 };

    // Place first word at (0, 0) along primary horizontal direction
    const firstDir = dirs[0];
    placed.push(placeOnBoard(board, blockedCaps, entries[0], 0, 0, 0, firstDir));

    const remaining = entries.slice(1);
    let progress = true;
    const unplaced = [];

    // Multi-pass greedy placement so later words can intersect words placed in pass 1
    let queue = remaining;
    while (progress && queue.length > 0) {
      progress = false;
      const nextQueue = [];

      for (const entry of queue) {
        const word = entry.word;
        let bestCandidate = null;

        // Collect all candidate anchors from existing board cells matching any letter of word
        for (const cell of board.values()) {
          for (let idx = 0; idx < word.length; idx++) {
            if (word[idx] !== cell.letter) continue;

            for (const dir of dirs) {
              if (cell.dirs.has(dir.id)) continue;
              const startA = cell.a - idx * dir.da;
              const startB = cell.b - idx * dir.db;
              const res = canPlace(board, blockedCaps, word, startA, startB, dir);
              if (!res || res.intersections < 1) continue;

              // Estimate compactness with this placement
              const endA = startA + (word.length - 1) * dir.da;
              const endB = startB + (word.length - 1) * dir.db;
              const spread = Math.abs(startA) + Math.abs(startB) + Math.abs(endA) + Math.abs(endB);
              const dirBonus =
                boardType === "hex"
                  ? dir.id === "e"
                    ? 4
                    : 6 // Encourage lively diagonal hexes
                  : 0;
              const candScore =
                res.intersections * 55 + dirBonus - spread * 0.7 + Math.random() * 4;

              if (!bestCandidate || candScore > bestCandidate.score) {
                bestCandidate = { startA, startB, dir, intersections: res.intersections, score: candScore };
              }
            }
          }
        }

        if (bestCandidate) {
          const wordId = placed.length;
          placed.push(
            placeOnBoard(board, blockedCaps, entry, wordId, bestCandidate.startA, bestCandidate.startB, bestCandidate.dir)
          );
          progress = true;
        } else {
          nextQueue.push(entry);
        }
      }
      queue = nextQueue;
    }

    for (const item of queue) unplaced.push(item);

    const bounds = computeVisualBounds(board, boardType);
    let totalIntersections = 0;
    for (const cell of board.values()) {
      if (cell.wordIds.size > 1) totalIntersections += cell.wordIds.size - 1;
    }

    const aspect = Math.max(bounds.w, bounds.h) / Math.max(1, Math.min(bounds.w, bounds.h));
    const score =
      placed.length * 1000 +
      totalIntersections * 80 -
      bounds.area * (boardType === "hex" ? 1.2 : 2.5) -
      aspect * 18;

    return { board, blockedCaps, placed, unplaced, score, totalIntersections };
  }

  function generatePuzzle(rawEntries, boardType = "grid") {
    // Clean and deduplicate words
    const seen = new Set();
    const cleaned = [];
    for (const item of rawEntries) {
      const w = sanitizeWord(item.word);
      if (w.length < 2 || w.length > 14 || seen.has(w)) continue;
      seen.add(w);
      cleaned.push({
        word: w,
        clue: item.clue || `A sneaky ${w.length}-letter mystery word — press 'Say It' to hear it!`,
        rhyme: item.rhyme || `Starts with '${w[0]}' and ends with '${w[w.length - 1]}' (${w.length} letters)!`,
        pos: item.pos || "noun",
        custom: Boolean(item.custom)
      });
    }

    if (cleaned.length === 0) {
      throw new Error("No valid words provided to layout generator.");
    }

    // Try multiple orderings and keep the best intersecting layout
    let best = null;
    const sortedByLen = cleaned.slice().sort((a, b) => b.word.length - a.word.length);

    const ATTEMPTS = 36;
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      let order;
      if (attempt === 0) {
        order = sortedByLen;
      } else if (attempt < 14) {
        // Longest word first, rest shuffled
        order = [sortedByLen[0], ...shuffle(sortedByLen.slice(1))];
      } else {
        order = shuffle(cleaned);
      }
      const res = runSingleAttempt(order, boardType);
      if (!best || res.score > best.score) {
        best = res;
      }
    }

    // Guarantee NO word is ever silently dropped (especially important for custom school lists!):
    // Place any completely un-intersectable words cleanly below the puzzle with breathing room.
    if (best.unplaced.length > 0) {
      const dirs = boardType === "hex" ? HEX_DIRS : GRID_DIRS;
      const primaryDir = dirs[0];
      let maxRow = -Infinity;
      let minCol = Infinity;
      for (const cell of best.board.values()) {
        if (boardType === "hex") {
          if (cell.b > maxRow) maxRow = cell.b;
          if (cell.a < minCol) minCol = cell.a;
        } else {
          if (cell.a > maxRow) maxRow = cell.a;
          if (cell.b < minCol) minCol = cell.b;
        }
      }
      let nextRow = (Number.isFinite(maxRow) ? maxRow : 0) + 2;
      const startCol = Number.isFinite(minCol) ? minCol : 0;

      for (const entry of best.unplaced) {
        const wordId = best.placed.length;
        if (boardType === "hex") {
          best.placed.push(placeOnBoard(best.board, best.blockedCaps, entry, wordId, startCol, nextRow, primaryDir));
        } else {
          best.placed.push(placeOnBoard(best.board, best.blockedCaps, entry, wordId, nextRow, startCol, primaryDir));
        }
        nextRow += 2;
      }
    }

    // Compute normalized visual coordinates & sort words top-to-bottom, left-to-right
    const SQRT3 = Math.sqrt(3);
    const visualCoords = new Map();
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;

    for (const [k, cell] of best.board.entries()) {
      let vx, vy;
      if (boardType === "hex") {
        vx = SQRT3 * (cell.a + cell.b / 2);
        vy = 1.5 * cell.b;
      } else {
        vx = cell.b;
        vy = cell.a;
      }
      visualCoords.set(k, { vx, vy });
      if (vx < minX) minX = vx;
      if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy;
      if (vy > maxY) maxY = vy;
    }

    // Sort placed words by visual start position (top-to-bottom, then left-to-right)
    const sortedWords = best.placed.slice().sort((w1, w2) => {
      const c1 = visualCoords.get(w1.cellKeys[0]);
      const c2 = visualCoords.get(w2.cellKeys[0]);
      if (Math.abs(c1.vy - c2.vy) > 0.05) return c1.vy - c2.vy;
      if (Math.abs(c1.vx - c2.vx) > 0.05) return c1.vx - c2.vx;
      return w1.dir.id.localeCompare(w2.dir.id);
    });

    // Assign classic crossword clue numbers (words starting on the same cell share a number!)
    const startCellToNum = new Map();
    let nextNum = 1;
    const finalWords = [];
    const oldToNewId = new Map();

    sortedWords.forEach((w, newIdx) => {
      const startKey = w.cellKeys[0];
      let num = startCellToNum.get(startKey);
      if (!num) {
        num = nextNum++;
        startCellToNum.set(startKey, num);
      }
      oldToNewId.set(w.id, newIdx);
      finalWords.push({
        id: newIdx,
        num,
        word: w.word,
        clue: w.entry.clue,
        rhyme: w.entry.rhyme,
        pos: w.entry.pos,
        custom: w.entry.custom,
        dirId: w.dir.id,
        dirLabel: w.dir.label,
        arrow: w.dir.arrow,
        cellKeys: w.cellKeys
      });
    });

    // Build serialized cells object with normalized coordinates
    const finalCells = {};
    for (const [k, cell] of best.board.entries()) {
      const { vx, vy } = visualCoords.get(k);
      const wordIds = Array.from(cell.wordIds)
        .map((oldId) => oldToNewId.get(oldId))
        .sort((a, b) => a - b);

      // Find arrows of any words that start at this cell
      const startArrows = finalWords
        .filter((w) => w.cellKeys[0] === k)
        .map((w) => w.arrow);

      finalCells[k] = {
        key: k,
        a: cell.a,
        b: cell.b,
        letter: cell.letter,
        nx: vx - minX,
        ny: vy - minY,
        wordIds,
        startNum: startCellToNum.get(k) || null,
        startArrows
      };
    }

    return {
      boardType,
      cells: finalCells,
      words: finalWords,
      intersections: best.totalIntersections,
      bounds: {
        spanX: maxX - minX,
        spanY: maxY - minY
      }
    };
  }

  // Export for both browser and Node verification scripts
  global.SillyLayout = {
    generatePuzzle,
    sanitizeWord
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.SillyLayout;
  }
})(typeof window !== "undefined" ? window : globalThis);
