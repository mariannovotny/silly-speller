// Silly Speller — Synthesized Funny Sound Effects (Web Audio API) + UK English Speech
// Zero external audio files required — works 100% offline!

(function (global) {
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.18, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq = 1200, gainPeak = 0.16, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.4, now);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function playRight(theme = "boing", streak = 1) {
    const boost = Math.min(streak, 10) * 28;
    if (theme === "squish") {
      tone(280 + boost, 620 + boost, 0.13, "triangle", 0.2);
      tone(520 + boost, 760 + boost, 0.09, "sine", 0.12, 0.06);
    } else if (theme === "buzz") {
      tone(350 + boost, 520 + boost, 0.12, "sawtooth", 0.08);
      tone(520 + boost, 780 + boost, 0.11, "triangle", 0.15, 0.05);
    } else if (theme === "magic") {
      tone(540 + boost, 920 + boost, 0.14, "sine", 0.15);
      tone(820 + boost, 1280 + boost, 0.16, "triangle", 0.11, 0.05);
    } else if (theme === "pop") {
      tone(340 + boost, 740 + boost, 0.09, "sine", 0.22);
    } else {
      // Fridge magnet snappy clack + happy ping
      tone(420 + boost, 680 + boost, 0.11, "triangle", 0.19);
      tone(680 + boost, 880 + boost, 0.09, "sine", 0.12, 0.04);
    }
  }

  function playWrong(theme = "boing") {
    const c = getCtx();
    if (!c) return;
    if (theme === "squish") {
      // Silly cartoon monster burp / raspberry wobble!
      const now = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.34);
      lfo.frequency.setValueAtTime(26, now);
      lfoGain.gain.setValueAtTime(28, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.38);
      lfo.stop(now + 0.38);
    } else if (theme === "buzz") {
      // Clumsy bee bonk!
      tone(290, 140, 0.18, "sawtooth", 0.1);
      tone(160, 95, 0.16, "triangle", 0.18, 0.14);
    } else if (theme === "magic") {
      // Frog ribbit-fizzle!
      tone(220, 440, 0.08, "sawtooth", 0.1);
      tone(440, 150, 0.16, "sawtooth", 0.1, 0.08);
      noiseBurst(0.14, 900, 0.1, 0.12);
    } else if (theme === "pop") {
      // Dramatic slide-whistle down
      tone(660, 210, 0.28, "sine", 0.18);
    } else {
      // Wobbly rubber-chicken / spring boing
      const now = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const g = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.32);
      lfo.frequency.setValueAtTime(19, now);
      lfoGain.gain.setValueAtTime(45, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.36);
      lfo.stop(now + 0.36);
    }
  }

  function playWordDone() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      tone(n, n * 1.01, 0.18, "triangle", 0.18, i * 0.075);
    });
  }

  function playSneeze() {
    // "Ah... ah... CHOOO!"
    tone(380, 460, 0.09, "sine", 0.12, 0.0);
    tone(460, 560, 0.09, "sine", 0.13, 0.14);
    noiseBurst(0.24, 2100, 0.24, 0.28);
    tone(680, 280, 0.2, "triangle", 0.14, 0.28);
  }

  function playVictory() {
    // Silly joyful British fanfare!
    const melody = [
      [523.25, 0.0, 0.14],
      [659.25, 0.12, 0.14],
      [783.99, 0.24, 0.14],
      [1046.5, 0.38, 0.24],
      [880.0, 0.62, 0.13],
      [1046.5, 0.76, 0.42]
    ];
    melody.forEach(([freq, delay, dur]) => {
      tone(freq, freq, dur, "triangle", 0.19, delay);
      tone(freq * 0.5, freq * 0.5, dur, "sine", 0.09, delay);
    });
  }

  function playClick() {
    tone(520, 420, 0.04, "sine", 0.08);
  }

  // UK English Speech Synthesis ("Say It!" button)
  let cachedUkVoice = null;
  function pickUkVoice() {
    if (!("speechSynthesis" in global)) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return null;
    cachedUkVoice =
      voices.find((v) => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|martha|kate|google uk english/i.test(v.name)) ||
      voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;
    return cachedUkVoice;
  }

  if ("speechSynthesis" in global) {
    global.speechSynthesis.onvoiceschanged = () => {
      pickUkVoice();
    };
  }

  function speakWord(word) {
    if (!("speechSynthesis" in global)) return false;
    try {
      global.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word.toLowerCase());
      utter.lang = "en-GB";
      const v = cachedUkVoice || pickUkVoice();
      if (v) utter.voice = v;
      utter.rate = 0.88;
      utter.pitch = 1.05;
      global.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }

  global.SillySound = {
    isMuted: () => muted,
    setMuted: (m) => {
      muted = Boolean(m);
    },
    playRight,
    playWrong,
    playWordDone,
    playSneeze,
    playVictory,
    playClick,
    speakWord
  };
})(typeof window !== "undefined" ? window : globalThis);
