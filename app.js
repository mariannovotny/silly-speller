// Silly Speller — Main Interactive Game Controller
(function () {
  const STORAGE_KEY = "silly_speller_uk_v1";
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const MAGNET_COLORS = ["#dc2626", "#2563eb", "#059669", "#9333ea", "#ea580c", "#db2777", "#0891b2"];
  const TALL_LETTERS = new Set(["B", "D", "F", "H", "K", "L", "T"]);
  const TAIL_LETTERS = new Set(["G", "J", "P", "Q", "Y"]);

  // Persistent Player Profile
  let profile = loadProfile();

  // Live Round State
  let currentStyle = window.SILLY_STYLES.find((s) => s.id === profile.styleId) || window.SILLY_STYLES[0];
  let puzzle = null;
  let filled = {}; // cellKey -> letter
  let solvedWords = new Set(); // wordIds completely spelled
  let dirtyWords = new Set(); // wordIds that had at least 1 mistake or sneeze hint
  let activeWordId = 0;
  let cursorKey = null;
  let trayTiles = []; // { id, letter, used }
  let showRhyme = false;
  let showShape = false;
  let streak = 0;
  let cleanCountThisRound = 0;
  let wrongBounceLock = false;
  let sneezePending = false;
  let lastWordPoolUsed = [];

  // DOM Cache
  const els = {
    styleStrip: document.getElementById("styleStrip"),
    difficultySelect: document.getElementById("difficultySelect"),
    lengthPresetSelect: document.getElementById("lengthPresetSelect"),
    lengthRangeBox: document.getElementById("lengthRangeBox"),
    minLenInput: document.getElementById("minLenInput"),
    maxLenInput: document.getElementById("maxLenInput"),
    lengthMatchCount: document.getElementById("lengthMatchCount"),
    newPuzzleBtn: document.getElementById("newPuzzleBtn"),
    customWordsBtn: document.getElementById("customWordsBtn"),
    stickersBtn: document.getElementById("stickersBtn"),
    stickerCount: document.getElementById("stickerCount"),
    muteBtn: document.getElementById("muteBtn"),
    activeClueBadge: document.getElementById("activeClueBadge"),
    activeClueLen: document.getElementById("activeClueLen"),
    activeClueText: document.getElementById("activeClueText"),
    speakBtn: document.getElementById("speakBtn"),
    sneezeBtn: document.getElementById("sneezeBtn"),
    rhymeBtn: document.getElementById("rhymeBtn"),
    shapeBtn: document.getElementById("shapeBtn"),
    rhymeBox: document.getElementById("rhymeBox"),
    shapeBox: document.getElementById("shapeBox"),
    boardViewport: document.getElementById("boardViewport"),
    boardCanvas: document.getElementById("boardCanvas"),
    letterBank: document.getElementById("letterBank"),
    trayLabel: document.getElementById("trayLabel"),
    shuffleTrayBtn: document.getElementById("shuffleTrayBtn"),
    mascotAvatar: document.getElementById("mascotAvatar"),
    mascotName: document.getElementById("mascotName"),
    mascotRole: document.getElementById("mascotRole"),
    mascotBubble: document.getElementById("mascotBubble"),
    mobileMascotAvatar: document.getElementById("mobileMascotAvatar"),
    mobileMascotBubble: document.getElementById("mobileMascotBubble"),
    mobileStatsPill: document.getElementById("mobileStatsPill"),
    statWords: document.getElementById("statWords"),
    statStreak: document.getElementById("statStreak"),
    statStars: document.getElementById("statStars"),
    sourceBanner: document.getElementById("sourceBanner"),
    sourceBannerText: document.getElementById("sourceBannerText"),
    switchBuiltInBtn: document.getElementById("switchBuiltInBtn"),
    clueList: document.getElementById("clueList"),
    confettiLayer: document.getElementById("confettiLayer"),
    // Modals
    victoryModal: document.getElementById("victoryModal"),
    victorySummary: document.getElementById("victorySummary"),
    newsPaperName: document.getElementById("newsPaperName"),
    newsKicker: document.getElementById("newsKicker"),
    newsStory: document.getElementById("newsStory"),
    newlyUnlockedWrap: document.getElementById("newlyUnlockedWrap"),
    replaySameStyleBtn: document.getElementById("replaySameStyleBtn"),
    nextStyleBtn: document.getElementById("nextStyleBtn"),
    customModal: document.getElementById("customModal"),
    customWordsInput: document.getElementById("customWordsInput"),
    customError: document.getElementById("customError"),
    loadSampleCustomBtn: document.getElementById("loadSampleCustomBtn"),
    clearCustomBtn: document.getElementById("clearCustomBtn"),
    saveCustomBtn: document.getElementById("saveCustomBtn"),
    stickersModal: document.getElementById("stickersModal"),
    stickersSubtitle: document.getElementById("stickersSubtitle"),
    stickerGrid: document.getElementById("stickerGrid")
  };

  // =========================================================
  // PERSISTENCE
  // =========================================================

  function loadProfile() {
    const defaults = {
      styleId: "fridge",
      difficulty: "normal",
      lengthPreset: "any", // "any" | "4-5" | "6-7" | "8-9" | "10-14" | "custom"
      minWordLen: 5,
      maxWordLen: 7,
      wordSourceMode: "builtin", // "builtin" | "custom" | "mix"
      customRawText: "",
      stickers: [],
      puzzlesCompleted: 0,
      cleanWordsTotal: 0,
      bonksTotal: 0,
      muted: false
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return saved ? { ...defaults, ...saved } : defaults;
    } catch {
      return defaults;
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  function unlockSticker(id) {
    if (!id) return null;
    if (profile.stickers.includes(id)) return null;
    const def = window.SILLY_STICKERS.find((s) => s.id === id);
    if (!def) return null;
    profile.stickers.push(id);
    saveProfile();
    updateStickerCount();
    return def;
  }

  function updateStickerCount() {
    els.stickerCount.textContent = `${profile.stickers.length}/${window.SILLY_STICKERS.length}`;
  }

  // =========================================================
  // HELPERS
  // =========================================================

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function parseCustomWords(rawText) {
    const lines = String(rawText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const entries = [];
    const seen = new Set();

    for (const line of lines) {
      // Support "word: clue" on one line, OR comma-separated words without clues
      if (line.includes(":")) {
        const idx = line.indexOf(":");
        const rawWord = line.slice(0, idx).trim();
        const rawClue = line.slice(idx + 1).trim();
        const word = window.SillyLayout.sanitizeWord(rawWord);
        if (word.length >= 2 && word.length <= 14 && !seen.has(word)) {
          seen.add(word);
          entries.push({
            word,
            clue: rawClue || `Your custom word (${word.length} letters) — tap 'Say It (UK)' to hear it!`,
            rhyme: `Starts with '${word[0]}', ends with '${word[word.length - 1]}', ${word.length} letters total!`,
            pos: "noun",
            custom: true
          });
        }
      } else {
        const tokens = line.split(/[,;]+/).map((t) => t.trim()).filter(Boolean);
        for (const tok of tokens) {
          const word = window.SillyLayout.sanitizeWord(tok);
          if (word.length >= 2 && word.length <= 14 && !seen.has(word)) {
            seen.add(word);
            // If this custom word happens to exist in our funny UK vocab, borrow its funny clue!
            const match = window.SILLY_VOCAB.find((v) => v.word === word);
            entries.push({
              word,
              clue: match
                ? match.clue
                : `Your custom spelling word (${word.length} letters) — tap 'Say It (UK)' to hear it!`,
              rhyme: match
                ? match.rhyme
                : `Starts with '${word[0]}', ends with '${word[word.length - 1]}', ${word.length} letters!`,
              pos: match ? match.pos : "noun",
              custom: true
            });
          }
        }
      }
    }
    return entries;
  }

  function getTargetWordCount() {
    if (profile.difficulty === "chill") return 4;
    if (profile.difficulty === "tricky") return 6;
    return 5;
  }

  function getDecoyCount() {
    if (profile.difficulty === "chill") return 0;
    if (profile.difficulty === "tricky") return 3;
    return 2;
  }

  function getActiveLengthBounds() {
    const p = profile.lengthPreset || "any";
    if (p === "4-5") return { min: 4, max: 5, isFiltered: true };
    if (p === "6-7") return { min: 6, max: 7, isFiltered: true };
    if (p === "8-9") return { min: 8, max: 9, isFiltered: true };
    if (p === "10-14") return { min: 10, max: 14, isFiltered: true };
    if (p === "custom") {
      const a = Math.max(2, Math.min(14, parseInt(profile.minWordLen, 10) || 4));
      const b = Math.max(2, Math.min(14, parseInt(profile.maxWordLen, 10) || 8));
      return { min: Math.min(a, b), max: Math.max(a, b), isFiltered: true };
    }
    return { min: 2, max: 14, isFiltered: false };
  }

  function updateLengthUi() {
    els.lengthPresetSelect.value = profile.lengthPreset || "any";
    els.minLenInput.value = profile.minWordLen;
    els.maxLenInput.value = profile.maxWordLen;
    const isCustom = profile.lengthPreset === "custom";
    els.lengthRangeBox.classList.toggle("visible", isCustom);
    if (isCustom) {
      const { min, max } = getActiveLengthBounds();
      const count = window.SILLY_VOCAB.filter((v) => v.word.length >= min && v.word.length <= max).length;
      els.lengthMatchCount.textContent = `(${count} UK)`;
    }
  }

  function selectWordsForRound() {
    const targetCount = getTargetWordCount();
    const customList = parseCustomWords(profile.customRawText);
    const { min, max, isFiltered } = getActiveLengthBounds();
    let lengthNote = null;

    // Filter built-in UK vocab by word length first, then gently by difficulty
    let lengthPool = window.SILLY_VOCAB.filter((v) => v.word.length >= min && v.word.length <= max);
    if (lengthPool.length === 0) {
      lengthPool = window.SILLY_VOCAB.slice();
      if (isFiltered) {
        lengthNote = `No built-in words are ${min}–${max} letters, so I grabbed a surprise mix!`;
      }
    }

    const maxLvl = profile.difficulty === "chill" ? 2 : 3;
    const minLvl = profile.difficulty === "tricky" ? 2 : 1;
    let pool = lengthPool.filter((v) => v.level >= minLvl && v.level <= maxLvl);
    if (pool.length < targetCount) pool = lengthPool.slice();

    // Avoid repeating the exact words from the previous puzzle when possible
    const freshPool = pool.filter((v) => !lastWordPoolUsed.includes(v.word));
    const usableBuiltIn = freshPool.length >= Math.min(targetCount, pool.length) ? freshPool : pool;

    if (profile.wordSourceMode === "custom" && customList.length > 0) {
      let usableCustom = isFiltered
        ? customList.filter((w) => w.word.length >= min && w.word.length <= max)
        : customList;
      if (usableCustom.length === 0) {
        usableCustom = customList;
        lengthNote = `None of your custom words were ${min}–${max} letters, so I kept all your custom words!`;
      }
      const chosen = shuffle(usableCustom).slice(0, Math.min(7, Math.max(targetCount, usableCustom.length)));
      return { entries: chosen, sourceUsed: "custom", lengthNote };
    }

    if (profile.wordSourceMode === "mix" && customList.length > 0) {
      let usableCustom = isFiltered
        ? customList.filter((w) => w.word.length >= min && w.word.length <= max)
        : customList;
      if (usableCustom.length === 0) usableCustom = customList;
      const customTake = shuffle(usableCustom).slice(0, Math.min(usableCustom.length, Math.ceil(targetCount / 2) + 1));
      const usedWords = new Set(customTake.map((e) => e.word));
      const extras = shuffle(usableBuiltIn.filter((v) => !usedWords.has(v.word))).slice(
        0,
        Math.max(0, targetCount - customTake.length)
      );
      return { entries: [...customTake, ...extras], sourceUsed: "mix", lengthNote };
    }

    const chosen = shuffle(usableBuiltIn).slice(0, Math.min(targetCount, usableBuiltIn.length));
    return { entries: chosen, sourceUsed: "builtin", lengthNote };
  }

  // =========================================================
  // STYLE & MASCOT PRESENTATION
  // =========================================================

  function renderStyleStrip() {
    els.styleStrip.innerHTML = "";
    for (const style of window.SILLY_STYLES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "style-pill" + (style.id === currentStyle.id ? " active" : "");
      btn.innerHTML = `
        <span class="pill-emoji">${style.badge}</span>
        <div>
          <div class="pill-name">${style.name}</div>
          <div class="pill-sub">${style.subtitle}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        window.SillySound.playClick();
        switchStyle(style.id);
      });
      els.styleStrip.appendChild(btn);
    }
  }

  function applyStyleTheme() {
    document.body.dataset.style = currentStyle.id;
    els.mascotAvatar.innerHTML = currentStyle.mascotSvg;
    els.mascotName.textContent = currentStyle.mascotName;
    els.mascotRole.textContent = currentStyle.mascotRole;
    if (els.mobileMascotAvatar) els.mobileMascotAvatar.innerHTML = currentStyle.mascotSvg;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const themeColors = {
        fridge: "#e6f4f9",
        monster: "#f4e8ff",
        honeycomb: "#fff8dc",
        sushi: "#fff3eb",
        wizard: "#1e1136"
      };
      themeMeta.setAttribute("content", themeColors[currentStyle.id] || "#e6f4f9");
    }
    renderStyleStrip();
  }

  function sayQuip(kind, customText) {
    const text = customText || pickRandom(currentStyle.quips[kind] || currentStyle.quips.welcome);
    els.mascotBubble.textContent = text;
    if (els.mobileMascotBubble) els.mobileMascotBubble.textContent = text;

    const animClass = kind === "wrong" ? "anim-bonk" : kind === "sneeze" ? "anim-sneeze" : "anim-happy";
    [els.mascotAvatar, els.mobileMascotAvatar].forEach((avatar) => {
      if (!avatar) return;
      avatar.classList.remove("anim-happy", "anim-bonk", "anim-sneeze");
      void avatar.offsetWidth;
      avatar.classList.add(animClass);
    });
  }

  function switchStyle(styleId) {
    const next = window.SILLY_STYLES.find((s) => s.id === styleId);
    if (!next) return;
    currentStyle = next;
    profile.styleId = next.id;
    saveProfile();
    applyStyleTheme();
    startNewPuzzle();
  }

  // =========================================================
  // PUZZLE LIFECYCLE
  // =========================================================

  function startNewPuzzle() {
    const { entries, sourceUsed, lengthNote } = selectWordsForRound();
    lastWordPoolUsed = entries.map((e) => e.word);
    puzzle = window.SillyLayout.generatePuzzle(entries, currentStyle.boardType);

    filled = {};
    solvedWords = new Set();
    dirtyWords = new Set();
    activeWordId = puzzle.words[0] ? puzzle.words[0].id : 0;
    cursorKey = puzzle.words[0] ? puzzle.words[0].cellKeys[0] : null;
    showRhyme = false;
    showShape = false;
    streak = 0;
    cleanCountThisRound = 0;
    wrongBounceLock = false;
    sneezePending = false;

    // Show source banner if using custom words
    if (sourceUsed === "custom") {
      els.sourceBannerText.textContent = `📝 Playing My Custom Words (${puzzle.words.length})`;
      els.sourceBanner.classList.add("visible");
    } else if (sourceUsed === "mix") {
      els.sourceBannerText.textContent = `📝 Mixed: Custom + UK Words`;
      els.sourceBanner.classList.add("visible");
    } else {
      els.sourceBanner.classList.remove("visible");
    }

    renderBoard();
    selectWord(activeWordId, false);
    updateStats();
    sayQuip("welcome", lengthNote || undefined);
  }

  function getActiveWord() {
    return puzzle.words.find((w) => w.id === activeWordId) || puzzle.words[0];
  }

  function findFirstEmptyInWord(word) {
    for (const k of word.cellKeys) {
      if (!filled[k]) return k;
    }
    return word.cellKeys[0];
  }

  function selectWord(wordId, playTap = true) {
    const word = puzzle.words.find((w) => w.id === wordId);
    if (!word) return;
    if (playTap) window.SillySound.playClick();

    activeWordId = word.id;
    // Keep cursorKey if it's already an empty cell in this word, else jump to first empty
    if (!word.cellKeys.includes(cursorKey) || filled[cursorKey]) {
      cursorKey = findFirstEmptyInWord(word);
    }

    showRhyme = false;
    showShape = false;
    buildTrayForActiveWord();
    updateClueBanner();
    updateBoardHighlights();
    renderClueList();
  }

  // =========================================================
  // BOARD RENDERER (Supports BOTH Grid & True Hex Geometry!)
  // =========================================================

  function renderBoard() {
    els.boardCanvas.innerHTML = "";
    const isHex = puzzle.boardType === "hex";
    const isGem = currentStyle.cellShape === "gem";
    const isPhone = window.innerWidth <= 600;
    const padAllowance = isPhone ? 24 : 40;
    const viewportW = Math.max(260, els.boardViewport.clientWidth - padAllowance);
    const maxBoardH = isPhone ? 350 : 470;

    let cellSize;
    let boardW;
    let boardH;

    if (isHex) {
      // Hex normalized units: width = spanX + sqrt(3), height = spanY + 2 (for unit radius R=1)
      const SQRT3 = Math.sqrt(3);
      const unitsW = puzzle.bounds.spanX + SQRT3;
      const unitsH = puzzle.bounds.spanY + 2;
      const maxRByW = viewportW / unitsW;
      const maxRByH = maxBoardH / unitsH;
      const R = Math.max(24, Math.min(37, maxRByW, maxRByH));
      const hexW = R * SQRT3;
      const hexH = R * 2;
      cellSize = hexW;
      boardW = Math.ceil(unitsW * R);
      boardH = Math.ceil(unitsH * R);
      els.boardCanvas.style.width = `${boardW}px`;
      els.boardCanvas.style.height = `${boardH}px`;
      els.boardCanvas.style.setProperty("--cell-size", `${Math.round(hexW)}px`);

      for (const cell of Object.values(puzzle.cells)) {
        const left = cell.nx * R;
        const top = cell.ny * R;
        const wrap = createCellElement(cell, left, top, hexW, hexH, true, false);
        els.boardCanvas.appendChild(wrap);
      }
    } else {
      const gap = currentStyle.cellShape === "bubble" ? 6 : 5;
      const cols = Math.round(puzzle.bounds.spanX) + 1;
      const rows = Math.round(puzzle.bounds.spanY) + 1;
      const maxByW = Math.floor((viewportW - gap * (cols - 1)) / cols);
      const maxByH = Math.floor((maxBoardH - gap * (rows - 1)) / rows);
      cellSize = Math.max(34, Math.min(58, maxByW, maxByH));

      boardW = cols * cellSize + (cols - 1) * gap;
      boardH = rows * cellSize + (rows - 1) * gap;
      els.boardCanvas.style.width = `${boardW}px`;
      els.boardCanvas.style.height = `${boardH}px`;
      els.boardCanvas.style.setProperty("--cell-size", `${cellSize}px`);

      for (const cell of Object.values(puzzle.cells)) {
        const left = cell.nx * (cellSize + gap);
        const top = cell.ny * (cellSize + gap);
        const wrap = createCellElement(cell, left, top, cellSize, cellSize, false, isGem);
        els.boardCanvas.appendChild(wrap);
      }
    }
  }

  function createCellElement(cell, left, top, width, height, isHex, isGem) {
    const wrap = document.createElement("div");
    wrap.className = "cell-wrap";
    wrap.dataset.key = cell.key;
    wrap.style.left = `${left}px`;
    wrap.style.top = `${top}px`;
    wrap.style.width = `${width}px`;
    wrap.style.height = `${height}px`;

    const h = hashStr(cell.key + cell.letter);
    const tilt = ((h % 9) - 4) * 0.9; // -3.6deg to +3.6deg for fridge magnets
    const magColor = MAGNET_COLORS[h % MAGNET_COLORS.length];
    wrap.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    wrap.style.setProperty("--mag-color", magColor);

    const body = document.createElement("div");
    body.className = "cell-body";

    if (isHex) {
      body.innerHTML = `
        <svg class="hex-svg" viewBox="0 0 100 115" preserveAspectRatio="none" aria-hidden="true">
          <polygon class="hex-poly" points="50,3 96,29 96,86 50,112 4,86 4,29" />
        </svg>
      `;
    } else if (isGem) {
      body.innerHTML = `
        <svg class="gem-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon class="gem-poly" points="24,4 76,4 96,24 96,76 76,96 24,96 4,76 4,24" />
        </svg>
      `;
    }

    if (cell.startNum) {
      const numEl = document.createElement("span");
      numEl.className = "cell-num";
      numEl.textContent = cell.startNum;
      body.appendChild(numEl);
    }

    if (cell.startArrows && cell.startArrows.length > 0) {
      const arrEl = document.createElement("span");
      arrEl.className = "cell-arrow";
      arrEl.textContent = cell.startArrows.join("");
      body.appendChild(arrEl);
    }

    const letterEl = document.createElement("span");
    letterEl.className = "cell-letter";
    letterEl.textContent = filled[cell.key] || "";
    body.appendChild(letterEl);

    wrap.appendChild(body);
    wrap.addEventListener("click", () => handleCellClick(cell.key));
    return wrap;
  }

  function handleCellClick(key) {
    const cell = puzzle.cells[key];
    if (!cell) return;

    // If clicking the exact current cursor cell at an intersection, toggle to the crossing word!
    if (key === cursorKey && cell.wordIds.length > 1) {
      const curIdx = cell.wordIds.indexOf(activeWordId);
      const nextWordId = cell.wordIds[(curIdx + 1) % cell.wordIds.length];
      selectWord(nextWordId, true);
      cursorKey = key;
      updateBoardHighlights();
      return;
    }

    // If clicking a cell outside the active word, switch to one of its words (prefer unsolved)
    if (!cell.wordIds.includes(activeWordId)) {
      const unsolvedId = cell.wordIds.find((id) => !solvedWords.has(id));
      const targetWordId = unsolvedId !== undefined ? unsolvedId : cell.wordIds[0];
      activeWordId = targetWordId;
      cursorKey = key;
      showRhyme = false;
      showShape = false;
      window.SillySound.playClick();
      buildTrayForActiveWord();
      updateClueBanner();
      renderClueList();
      updateBoardHighlights();
      return;
    }

    // Otherwise move cursor directly to clicked cell within active word
    window.SillySound.playClick();
    cursorKey = key;
    updateBoardHighlights();
  }

  function updateBoardHighlights() {
    const activeWord = getActiveWord();
    const activeKeys = new Set(activeWord ? activeWord.cellKeys : []);

    const wraps = els.boardCanvas.querySelectorAll(".cell-wrap");
    wraps.forEach((wrap) => {
      const k = wrap.dataset.key;
      const cell = puzzle.cells[k];
      const letter = filled[k] || "";
      const letterEl = wrap.querySelector(".cell-letter");
      if (letterEl) letterEl.textContent = letter;

      const isAnySolved = cell.wordIds.some((wid) => solvedWords.has(wid));
      wrap.classList.toggle("is-active-word", activeKeys.has(k));
      wrap.classList.toggle("is-cursor", k === cursorKey && !solvedWords.has(activeWordId));
      wrap.classList.toggle("is-filled", Boolean(letter));
      wrap.classList.toggle("is-word-solved", isAnySolved);
    });
  }

  // =========================================================
  // CLUE BANNER, HINTS & CLUE LIST
  // =========================================================

  function updateClueBanner() {
    const word = getActiveWord();
    if (!word) return;

    const solvedTag = solvedWords.has(word.id) ? " ✓ SOLVED!" : "";
    els.activeClueBadge.textContent = `#${word.num} ${word.arrow} ${word.dirLabel}${solvedTag}`;
    els.activeClueLen.textContent = `${word.word.length} letters`;
    els.activeClueText.textContent = word.clue;

    els.rhymeBtn.classList.toggle("active", showRhyme);
    els.shapeBtn.classList.toggle("active", showShape);

    if (showRhyme) {
      els.rhymeBox.textContent = `🎤 Terrible Rhyme Hint: ${word.rhyme}`;
      els.rhymeBox.classList.add("visible");
    } else {
      els.rhymeBox.classList.remove("visible");
    }

    if (showShape) {
      renderWordShapeHint(word);
      els.shapeBox.classList.add("visible");
    } else {
      els.shapeBox.classList.remove("visible");
    }
  }

  function renderWordShapeHint(word) {
    const boxes = word.cellKeys
      .map((k, idx) => {
        const ch = word.word[idx];
        const shapeClass = TALL_LETTERS.has(ch) ? "tall" : TAIL_LETTERS.has(ch) ? "tail" : "normal";
        const filledClass = filled[k] ? "filled" : "";
        return `<span class="shape-box ${shapeClass} ${filledClass}" title="Letter ${idx + 1}"></span>`;
      })
      .join("");
    els.shapeBox.innerHTML = `
      <div style="font-size:0.78rem; margin-bottom:2px;">📐 Word Shape (tall letters like t,d,l,h vs hanging letters like g,p,y):</div>
      <div class="shape-row">${boxes}</div>
    `;
  }

  function renderClueList() {
    els.clueList.innerHTML = "";
    for (const w of puzzle.words) {
      const isSolved = solvedWords.has(w.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "clue-item" + (w.id === activeWordId ? " active" : "") + (isSolved ? " solved" : "");

      const head = document.createElement("div");
      head.className = "clue-item-head";
      const labelSpan = document.createElement("span");
      labelSpan.textContent = `#${w.num} ${w.arrow} ${w.dirLabel} (${w.word.length})`;
      const wordSpan = document.createElement("span");
      wordSpan.className = "clue-item-word";
      wordSpan.textContent = isSolved ? `✓ ${w.word}` : "";
      head.appendChild(labelSpan);
      head.appendChild(wordSpan);

      const textDiv = document.createElement("div");
      textDiv.className = "clue-item-text";
      textDiv.textContent = w.clue;

      item.appendChild(head);
      item.appendChild(textDiv);
      item.addEventListener("click", () => selectWord(w.id, true));
      els.clueList.appendChild(item);
    }
  }

  // =========================================================
  // LETTER BANK TRAY
  // =========================================================

  function buildTrayForActiveWord() {
    const word = getActiveWord();
    if (!word) return;

    if (solvedWords.has(word.id)) {
      trayTiles = [];
      els.trayLabel.textContent = "🎉 Word complete! Click another clue to keep spelling!";
      renderLetterBank();
      return;
    }

    // Gather only the remaining empty cells' letters for this word
    const needed = [];
    for (const k of word.cellKeys) {
      if (!filled[k]) needed.push(puzzle.cells[k].letter);
    }

    // Add playful decoy letters based on difficulty
    const decoyCount = Math.min(getDecoyCount(), Math.max(0, 12 - needed.length));
    const decoys = [];
    const wordLetterSet = new Set(word.word.split(""));
    const candidateDecoys = shuffle(ALPHABET.split("").filter((ch) => !wordLetterSet.has(ch)));
    for (let i = 0; i < decoyCount && i < candidateDecoys.length; i++) {
      decoys.push(candidateDecoys[i]);
    }

    const combined = shuffle([...needed, ...decoys]);
    trayTiles = combined.map((letter, idx) => ({
      id: `${word.id}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      letter,
      used: false
    }));

    els.trayLabel.textContent =
      decoyCount > 0
        ? `Pick a letter tile (watch out for ${decoyCount} sneaky decoy${decoyCount > 1 ? "s" : ""}!)`
        : "Pick the letters in the right order (or type on your keyboard!)";

    renderLetterBank();
  }

  function renderLetterBank() {
    els.letterBank.innerHTML = "";
    for (const tile of trayTiles) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "letter-tile" + (tile.used ? " used" : "");
      btn.textContent = tile.letter;
      btn.disabled = tile.used;
      btn.dataset.tileId = tile.id;
      btn.addEventListener("click", () => tryPlaceLetter(tile.letter, tile.id));
      els.letterBank.appendChild(btn);
    }
  }

  // =========================================================
  // CORE SPELLING INTERACTION (WITH COMEDY!)
  // =========================================================

  function tryPlaceLetter(letter, tileId = null) {
    if (wrongBounceLock) return;
    const word = getActiveWord();
    if (!word || solvedWords.has(word.id)) return;

    // Ensure cursor points to an empty cell in the active word
    if (!cursorKey || !word.cellKeys.includes(cursorKey) || filled[cursorKey]) {
      cursorKey = findFirstEmptyInWord(word);
    }
    if (!cursorKey || filled[cursorKey]) return;

    const targetCell = puzzle.cells[cursorKey];
    const upper = letter.toUpperCase();

    if (upper === targetCell.letter) {
      // RIGHT LETTER!
      filled[cursorKey] = upper;
      streak++;

      // Mark one matching unused tile in tray as used
      let chosenTile = tileId
        ? trayTiles.find((t) => t.id === tileId && !t.used)
        : trayTiles.find((t) => t.letter === upper && !t.used);
      if (chosenTile) chosenTile.used = true;

      // Animate placed cell
      const wrap = els.boardCanvas.querySelector(`.cell-wrap[data-key="${cursorKey}"]`);
      if (wrap) {
        wrap.classList.remove("anim-pop");
        void wrap.offsetWidth;
        wrap.classList.add("anim-pop");
      }

      // Check if ANY word containing this cell just finished!
      const newlySolved = [];
      for (const wid of targetCell.wordIds) {
        if (solvedWords.has(wid)) continue;
        const w = puzzle.words.find((item) => item.id === wid);
        if (w && w.cellKeys.every((k) => Boolean(filled[k]))) {
          solvedWords.add(wid);
          newlySolved.push(w);
          if (!dirtyWords.has(wid)) {
            cleanCountThisRound++;
            profile.cleanWordsTotal++;
            saveProfile();
            if (profile.cleanWordsTotal >= 5) {
              unlockSticker("broccoli-king");
            }
          }
        }
      }

      if (newlySolved.length > 0) {
        window.SillySound.playWordDone();
        spawnConfetti(14);
        sayQuip("wordDone");
      } else {
        window.SillySound.playRight(currentStyle.soundTheme, streak);
        if (streak === 1 || streak % 3 === 0) {
          sayQuip("right");
        }
      }

      updateStats();
      updateBoardHighlights();
      renderLetterBank();
      renderClueList();
      updateClueBanner();

      // Check full puzzle victory!
      const finishedPuzzle = puzzle;
      if (solvedWords.size === puzzle.words.length) {
        setTimeout(() => {
          if (puzzle === finishedPuzzle) handleVictory();
        }, 420);
        return;
      }

      // Advance cursor to next empty cell in this word, or auto-jump to next unsolved word!
      if (solvedWords.has(word.id)) {
        const nextUnsolved = puzzle.words.find((w) => !solvedWords.has(w.id));
        if (nextUnsolved) {
          const prevWordId = word.id;
          setTimeout(() => {
            if (puzzle === finishedPuzzle && activeWordId === prevWordId) {
              selectWord(nextUnsolved.id, false);
            }
          }, 420);
        }
      } else {
        const curIdx = word.cellKeys.indexOf(cursorKey);
        let nextKey = null;
        for (let offset = 1; offset <= word.cellKeys.length; offset++) {
          const cand = word.cellKeys[(curIdx + offset) % word.cellKeys.length];
          if (!filled[cand]) {
            nextKey = cand;
            break;
          }
        }
        cursorKey = nextKey;
        updateBoardHighlights();
      }
    } else {
      // WRONG LETTER — COMEDY BONK MOMENT!
      wrongBounceLock = true;
      streak = 0;
      dirtyWords.add(word.id);
      profile.bonksTotal++;
      saveProfile();
      if (profile.bonksTotal >= 10) {
        unlockSticker("rubber-chicken");
      }

      window.SillySound.playWrong(currentStyle.soundTheme);
      sayQuip("wrong");
      updateStats();

      // Shake cell & pop silly icon (rubber chicken / fart cloud / frog / chilli)
      const wrap = els.boardCanvas.querySelector(`.cell-wrap[data-key="${cursorKey}"]`);
      if (wrap) {
        wrap.classList.remove("anim-wrong");
        void wrap.offsetWidth;
        wrap.classList.add("anim-wrong");

        const burst = document.createElement("div");
        burst.className = "wrong-burst";
        burst.textContent = currentStyle.wrongIcon;
        wrap.appendChild(burst);
        setTimeout(() => burst.remove(), 680);
      }

      // Flash tile if clicked
      if (tileId) {
        const tileBtn = els.letterBank.querySelector(`[data-tile-id="${tileId}"]`);
        if (tileBtn) {
          tileBtn.classList.add("wrong-flash");
          setTimeout(() => tileBtn.classList.remove("wrong-flash"), 360);
        }
      }

      setTimeout(() => {
        wrongBounceLock = false;
      }, 300);
    }
  }

  function triggerSneezeHint() {
    if (wrongBounceLock || sneezePending) return;
    const word = getActiveWord();
    if (!word || solvedWords.has(word.id)) return;

    if (!cursorKey || !word.cellKeys.includes(cursorKey) || filled[cursorKey]) {
      cursorKey = findFirstEmptyInWord(word);
    }
    if (!cursorKey || filled[cursorKey]) return;

    sneezePending = true;
    const curPuzzle = puzzle;
    const targetKey = cursorKey;
    const targetWordId = word.id;

    dirtyWords.add(word.id);
    window.SillySound.playSneeze();
    sayQuip("sneeze");
    unlockSticker("sneeze-fan");

    const rightLetter = puzzle.cells[targetKey].letter;
    setTimeout(() => {
      sneezePending = false;
      if (puzzle !== curPuzzle || filled[targetKey]) return;
      activeWordId = targetWordId;
      cursorKey = targetKey;
      tryPlaceLetter(rightLetter, null);
    }, 280);
  }

  // =========================================================
  // VICTORY & SILLY BREAKING NEWS PAYOFF
  // =========================================================

  function handleVictory() {
    window.SillySound.playVictory();
    spawnConfetti(48);
    sayQuip("win");

    profile.puzzlesCompleted++;
    saveProfile();

    const newlyUnlocked = [];
    const s1 = unlockSticker(currentStyle.stickerId);
    if (s1) newlyUnlocked.push(s1);
    if (profile.puzzlesCompleted >= 3) {
      const s2 = unlockSticker("biscuit-pro");
      if (s2) newlyUnlocked.push(s2);
    }
    if (puzzle.words.some((w) => w.custom)) {
      const s3 = unlockSticker("custom-star");
      if (s3) newlyUnlocked.push(s3);
    }

    // Build hilarious Breaking News story from the exact words she just spelled!
    const template = pickRandom(window.SILLY_STORIES);
    const wordsList = shuffle(puzzle.words.map((w) => w.word));
    els.newsPaperName.textContent = template.paper;
    els.newsKicker.textContent = template.kicker;
    els.newsStory.innerHTML = template.build(wordsList);

    els.victorySummary.textContent = `You spelled all ${puzzle.words.length} words in ${currentStyle.name}! (${cleanCountThisRound} clean zero-mistake word${cleanCountThisRound === 1 ? "" : "s"}!)`;

    if (newlyUnlocked.length > 0) {
      els.newlyUnlockedWrap.innerHTML = newlyUnlocked
        .map(
          (st) => `
          <div class="unlocked-box">
            <div class="unlocked-emoji">${st.emoji}</div>
            <div>
              <div style="font-size:0.75rem; font-weight:900; text-transform:uppercase; color:var(--good);">New Sticker Unlocked!</div>
              <div style="font-family:var(--font-display); font-weight:900; font-size:1.05rem;">${st.title}</div>
              <div style="font-size:0.82rem; opacity:0.85;">${st.desc}</div>
            </div>
          </div>
        `
        )
        .join("");
    } else {
      els.newlyUnlockedWrap.innerHTML = "";
    }

    openModal("victoryModal");
  }

  function spawnConfetti(count = 24) {
    const emojis = currentStyle.confetti || ["🎉", "⭐", "✨"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${Math.random() * 96 + 2}vw`;
      el.style.setProperty("--dur", `${(1.5 + Math.random() * 1.4).toFixed(2)}s`);
      el.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 180)}px`);
      el.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 720)}deg`);
      el.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
      els.confettiLayer.appendChild(el);
      setTimeout(() => el.remove(), 3300);
    }
  }

  function updateStats() {
    const total = puzzle ? puzzle.words.length : 0;
    els.statWords.textContent = `${solvedWords.size}/${total}`;
    els.statStreak.textContent = `🔥 ${streak}`;
    els.statStars.textContent = `⭐ ${cleanCountThisRound}`;
    if (els.mobileStatsPill) {
      els.mobileStatsPill.textContent = `${solvedWords.size}/${total} • 🔥${streak}`;
    }
  }

  // =========================================================
  // MODALS: CUSTOM WORDS & STICKER WALL
  // =========================================================

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  function openCustomModal() {
    els.customWordsInput.value = profile.customRawText || "";
    els.customError.textContent = "";
    const radios = document.querySelectorAll('input[name="wordSourceMode"]');
    radios.forEach((r) => {
      r.checked = r.value === profile.wordSourceMode;
    });
    openModal("customModal");
  }

  function renderStickerWall() {
    els.stickersSubtitle.textContent = `You've collected ${profile.stickers.length} of ${window.SILLY_STICKERS.length} goofy stickers!`;
    els.stickerGrid.innerHTML = window.SILLY_STICKERS.map((st) => {
      const has = profile.stickers.includes(st.id);
      return `
        <div class="sticker-card ${has ? "unlocked" : "locked"}">
          <div class="sticker-emoji">${has ? st.emoji : "❓"}</div>
          <div class="sticker-title">${has ? st.title : "Mystery Sticker"}</div>
          <div class="sticker-desc">${st.desc}</div>
        </div>
      `;
    }).join("");
  }

  // =========================================================
  // EVENT BINDINGS & KEYBOARD SUPPORT
  // =========================================================

  function bindEvents() {
    els.difficultySelect.value = profile.difficulty;
    els.difficultySelect.addEventListener("change", () => {
      profile.difficulty = els.difficultySelect.value;
      saveProfile();
      startNewPuzzle();
    });

    updateLengthUi();
    els.lengthPresetSelect.addEventListener("change", () => {
      profile.lengthPreset = els.lengthPresetSelect.value;
      saveProfile();
      updateLengthUi();
      startNewPuzzle();
    });

    const handleCustomRangeChange = () => {
      const a = Math.max(2, Math.min(14, parseInt(els.minLenInput.value, 10) || 4));
      const b = Math.max(2, Math.min(14, parseInt(els.maxLenInput.value, 10) || 8));
      profile.minWordLen = Math.min(a, b);
      profile.maxWordLen = Math.max(a, b);
      saveProfile();
      updateLengthUi();
      startNewPuzzle();
    };
    els.minLenInput.addEventListener("change", handleCustomRangeChange);
    els.maxLenInput.addEventListener("change", handleCustomRangeChange);

    els.newPuzzleBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      startNewPuzzle();
    });

    els.customWordsBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      openCustomModal();
    });

    els.stickersBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      renderStickerWall();
      openModal("stickersModal");
    });

    els.muteBtn.addEventListener("click", () => {
      profile.muted = !profile.muted;
      window.SillySound.setMuted(profile.muted);
      saveProfile();
      updateMuteBtn();
    });

    els.speakBtn.addEventListener("click", () => {
      const w = getActiveWord();
      if (!w) return;
      const ok = window.SillySound.speakWord(w.word);
      if (!ok) {
        sayQuip("welcome", "Oops — your browser doesn't have a built-in speaker voice! Try Silly Rhyme!");
      } else {
        sayQuip("welcome", `Listen carefully! I'm reading word #${w.num} in my poshest British voice!`);
      }
    });

    els.sneezeBtn.addEventListener("click", triggerSneezeHint);

    els.rhymeBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      showRhyme = !showRhyme;
      updateClueBanner();
    });

    els.shapeBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      showShape = !showShape;
      updateClueBanner();
    });

    els.shuffleTrayBtn.addEventListener("click", () => {
      window.SillySound.playClick();
      trayTiles = shuffle(trayTiles);
      renderLetterBank();
    });

    els.mascotAvatar.addEventListener("click", () => {
      window.SillySound.playClick();
      sayQuip("welcome");
    });

    if (els.mobileMascotAvatar) {
      els.mobileMascotAvatar.addEventListener("click", () => {
        window.SillySound.playClick();
        sayQuip("welcome");
      });
    }

    els.switchBuiltInBtn.addEventListener("click", () => {
      profile.wordSourceMode = "builtin";
      saveProfile();
      startNewPuzzle();
    });

    // Victory Modal buttons
    els.replaySameStyleBtn.addEventListener("click", () => {
      closeModal("victoryModal");
      startNewPuzzle();
    });

    els.nextStyleBtn.addEventListener("click", () => {
      closeModal("victoryModal");
      const idx = window.SILLY_STYLES.findIndex((s) => s.id === currentStyle.id);
      const next = window.SILLY_STYLES[(idx + 1) % window.SILLY_STYLES.length];
      switchStyle(next.id);
    });

    // Custom Words Modal buttons
    els.loadSampleCustomBtn.addEventListener("click", () => {
      els.customWordsInput.value = [
        "favourite: The one chocolate biscuit you refuse to share (UK spelling!)",
        "mischievous: Cheeky like a cat knocking over a teacup",
        "definitely: 100% for sure — zero letter 'A's allowed!",
        "neighbour: The person next door whose garden keeps stealing your ball",
        "pyjamas: Official weekend loungewear",
        "rhythm: A groovy musical beat with zero normal vowels!"
      ].join("\n");
      const customRadio = document.querySelector('input[name="wordSourceMode"][value="custom"]');
      if (customRadio) customRadio.checked = true;
      els.customError.textContent = "";
    });

    els.clearCustomBtn.addEventListener("click", () => {
      els.customWordsInput.value = "";
      els.customError.textContent = "";
    });

    els.saveCustomBtn.addEventListener("click", () => {
      const selectedMode =
        document.querySelector('input[name="wordSourceMode"]:checked')?.value || "builtin";
      const raw = els.customWordsInput.value;
      const parsed = parseCustomWords(raw);

      if ((selectedMode === "custom" || selectedMode === "mix") && parsed.length < 2) {
        els.customError.textContent =
          "Please add at least 2 valid words (2–14 letters each), or choose 'Built-in UK Pack Only'.";
        return;
      }

      profile.customRawText = raw;
      profile.wordSourceMode = selectedMode;
      saveProfile();
      closeModal("customModal");
      startNewPuzzle();
    });

    // Close modals via X buttons or clicking backdrop
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) bd.classList.remove("open");
      });
    });

    // Keyboard controls!
    document.addEventListener("keydown", (e) => {
      // Don't hijack typing while a modal or textarea is open
      if (document.querySelector(".modal-backdrop.open")) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

      if (e.key === "Tab") {
        e.preventDefault();
        if (!puzzle || puzzle.words.length === 0) return;
        const curIdx = puzzle.words.findIndex((w) => w.id === activeWordId);
        for (let step = 1; step <= puzzle.words.length; step++) {
          const cand = puzzle.words[(curIdx + step) % puzzle.words.length];
          if (!solvedWords.has(cand.id)) {
            selectWord(cand.id, true);
            return;
          }
        }
        return;
      }

      if (e.key === " ") {
        e.preventDefault();
        const w = getActiveWord();
        if (w) window.SillySound.speakWord(w.word);
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        tryPlaceLetter(e.key.toUpperCase(), null);
      }
    });

    // Responsive re-layout on window resize
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (puzzle) {
          renderBoard();
          updateBoardHighlights();
        }
      }, 150);
    });
  }

  function updateMuteBtn() {
    els.muteBtn.textContent = profile.muted ? "🔇 Muted" : "🔊 Sound On";
  }

  // =========================================================
  // BOOT
  // =========================================================

  function init() {
    window.SillySound.setMuted(profile.muted);
    updateMuteBtn();
    updateStickerCount();
    applyStyleTheme();
    bindEvents();
    startNewPuzzle();
  }

  init();
})();
