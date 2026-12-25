/**
 * Cinema Fox — "ماذا نشاهد اليوم؟"
 * Infinite Live-Server Auto-Spinning Wheel + Fun Upbeat Music & SFX + Full Poster/Rating/Arabic Story
 */

document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = 'https://cinemafox-api.vercel.app';

  // =========================================================================
  // 1. FUN UPBEAT ARCADE/CINEMA MUSIC & SFX ENGINE (Auto-Start, No Mute UI)
  // =========================================================================
  class FunCinemaAudio {
    constructor() {
      this.ctx = null;
      this.musicStarted = false;
      this.step = 0;
      this.timer = null;
      this.masterGain = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    startFunMusic() {
      const ctx = this.init();
      if (!ctx) return;
      if (this.musicStarted) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return;
      }
      this.musicStarted = true;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.9);
      this.masterGain.connect(ctx.destination);

      // Playful upbeat major-pentatonic game-show groove (C - Am - F - G)
      const melody = [
        523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
        440.0, 523.25, 659.25, 523.25, 783.99, 659.25, 523.25, 440.0,
        349.23, 440.0, 523.25, 659.25, 698.46, 659.25, 523.25, 440.0,
        392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33
      ];
      const bass = [
        130.81, 130.81, 196.0, 130.81, 110.0, 110.0, 164.81, 110.0,
        87.31, 87.31, 130.81, 87.31, 98.0, 98.0, 146.83, 196.0
      ];

      const playStep = () => {
        if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const i = this.step;

        // Bouncy marimba-like lead note
        const mFreq = melody[i % melody.length];
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(mFreq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.24);

        // Funky bass pulse on every 2nd step
        if (i % 2 === 0) {
          const bFreq = bass[Math.floor(i / 2) % bass.length];
          const bOsc = this.ctx.createOscillator();
          const bFilter = this.ctx.createBiquadFilter();
          const bGain = this.ctx.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(bFreq, now);
          bFilter.type = 'lowpass';
          bFilter.frequency.setValueAtTime(320, now);
          bGain.gain.setValueAtTime(0.001, now);
          bGain.gain.linearRampToValueAtTime(0.32, now + 0.02);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
          bOsc.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(this.masterGain);
          bOsc.start(now);
          bOsc.stop(now + 0.36);
        }

        // Light shaker/hi-hat pulse on off-beats
        if (i % 2 === 1) {
          const bufferSize = Math.floor(this.ctx.sampleRate * 0.03);
          const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = noiseBuf.getChannelData(0);
          for (let n = 0; n < bufferSize; n++) data[n] = (Math.random() * 2 - 1) * 0.35;
          const noise = this.ctx.createBufferSource();
          noise.buffer = noiseBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(6500, now);
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(0.06, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
          noise.connect(hp);
          hp.connect(ng);
          ng.connect(this.masterGain);
          noise.start(now);
        }

        this.step++;
      };

      this.timer = setInterval(playStep, 230);
    }

    playTick(speedRatio = 1) {
      const ctx = this.init();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650 + Math.min(1, speedRatio) * 380, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.03);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }

    playWinFanfare() {
      const ctx = this.init();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.15, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
    }
  }

  const audio = new FunCinemaAudio();

  // Attempt immediate autoplay + unlock automatically on first pointer/key interaction anywhere
  function unlockAudio() {
    audio.startFunMusic();
  }
  unlockAudio();
  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach(ev => {
    window.addEventListener(ev, unlockAudio, { once: true, passive: true });
  });

  // =========================================================================
  // 2. CONFETTI CELEBRATION
  // =========================================================================
  const confettiCanvas = document.getElementById('confettiCanvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiParticles = [];
  let confettiAnimId = null;

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti() {
    if (!confettiCtx) return;
    const colors = ['#E52B34', '#FFD166', '#FFFFFF', '#FF6B72', '#4CAF50', '#38BDF8'];
    confettiParticles = Array.from({ length: 110 }, () => ({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 320,
      y: window.innerHeight * 0.32 + (Math.random() - 0.5) * 120,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 12 - 3,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
      life: 1
    }));

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
    function step() {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = 0;
      confettiParticles.forEach(p => {
        if (p.life <= 0) return;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.life -= 0.011;
        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, p.life);
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        confettiCtx.restore();
      });
      if (alive > 0) {
        confettiAnimId = requestAnimationFrame(step);
      } else {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    step();
  }

  // =========================================================================
  // 3. INFINITE MOVIE/SERIES/ANIME POOL FROM CINEMA FOX LIVE SERVER
  // =========================================================================
  const DISCOVERY_KEYWORDS = [
    'action', 'love', 'dark', 'night', 'king', 'war', 'dead', 'last', 'world', 'blood',
    'shadow', 'time', 'space', 'fire', 'dragon', 'hero', 'spider', 'batman', 'star', 'ghost',
    'man', 'girl', 'boy', 'game', 'house', 'city', 'magic', 'secret', 'killer', 'detective',
    'monster', 'pirate', 'samurai', 'alien', 'future', 'dream', 'story', 'legend', 'hunter', 'wolf',
    'black', 'red', 'white', 'blue', 'gold', 'iron', 'storm', 'winter', 'summer', 'island',
    'escape', 'revenge', 'mission', 'agent', 'police', 'crime', 'prison', 'family', 'school', 'high',
    'super', 'power', 'soul', 'heart', 'mind', 'angel', 'demon', 'vampire', 'zombie', 'ninja',
    'knight', 'queen', 'prince', 'empire', 'kingdom', 'sword', 'gun', 'fast', 'speed', 'road',
    'ocean', 'earth', 'moon', 'sun', 'sky', 'light', 'lost', 'found', 'broken', 'wild',
    'crazy', 'funny', 'happy', 'life', 'death', 'hell', 'heaven', 'god', 'devil', 'curse',
    'tokyo', 'seoul', 'london', 'paris', 'new york', 'rome', 'american', 'korean', 'anime', 'cartoon',
    'marvel', 'disney', 'pixar', 'harry', 'lord', 'matrix', 'john', 'jack', 'tom', 'doctor',
    '2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2016', '2014', '2010',
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'v', 'w'
  ];

  const poolMap = new Map(); // subjectId or title -> item
  let poolArray = [];
  let usedKeywordIdx = new Set();
  const detailCache = new Map();
  const storyArCache = new Map();

  const poolCounterText = document.getElementById('poolCounterText');

  function addItemToPool(item) {
    if (!item || !item.title) return;
    const key = item.subjectId ? `sid:${item.subjectId}` : `t:${item.title.toLowerCase()}`;
    if (poolMap.has(key)) return;
    poolMap.set(key, item);
    poolArray.push(item);
  }

  function updatePoolCounter() {
    if (!poolCounterText) return;
    if (poolArray.length > 0) {
      poolCounterText.textContent = `أكثر من ${poolArray.length.toLocaleString('en-US')}+ عمل جاهز ويتجدد باستمرار من آلاف الأعمال على سيرفر سينما فوكس`;
    }
  }

  async function harvestHomeFeed() {
    try {
      const res = await fetch(`${API_BASE}/api/home`);
      if (!res.ok) return;
      const data = await res.json();
      (data.banners || []).forEach(addItemToPool);
      (data.shelves || []).forEach(shelf => {
        (shelf.items || []).forEach(addItemToPool);
      });
      updatePoolCounter();
    } catch (_) {}
  }

  async function harvestRandomKeywords(batchCount = 3) {
    const tasks = [];
    for (let i = 0; i < batchCount; i++) {
      if (usedKeywordIdx.size >= DISCOVERY_KEYWORDS.length) usedKeywordIdx.clear();
      let idx = Math.floor(Math.random() * DISCOVERY_KEYWORDS.length);
      while (usedKeywordIdx.has(idx)) {
        idx = (idx + 1) % DISCOVERY_KEYWORDS.length;
      }
      usedKeywordIdx.add(idx);
      const kw = DISCOVERY_KEYWORDS[idx];
      tasks.push(
        fetch(`${API_BASE}/api/search?q=${encodeURIComponent(kw)}`)
          .then(r => (r.ok ? r.json() : null))
          .then(d => {
            if (d && Array.isArray(d.results)) {
              d.results.forEach(addItemToPool);
            }
          })
          .catch(() => {})
      );
    }
    await Promise.all(tasks);
    updatePoolCounter();
  }

  async function harvestSimilar(subjectId) {
    if (!subjectId) return;
    try {
      const res = await fetch(`${API_BASE}/api/similar?subjectId=${encodeURIComponent(subjectId)}`);
      if (!res.ok) return;
      const d = await res.json();
      const list = d.results || d.items || d.data || [];
      if (Array.isArray(list)) {
        list.forEach(addItemToPool);
        updatePoolCounter();
      }
    } catch (_) {}
  }

  async function translateStoryToArabic(text) {
    if (!text) return '';
    // Already Arabic?
    if (/[\u0600-\u06FF]/.test(text)) return text;
    if (storyArCache.has(text)) return storyArCache.get(text);

    const clipped = text.length > 460 ? text.slice(0, 457) + '...' : text;
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?langpair=en|ar&q=${encodeURIComponent(clipped)}`
      );
      if (!res.ok) return clipped;
      const d = await res.json();
      const translated = d?.responseData?.translatedText;
      if (translated && !translated.toUpperCase().includes('MYMEMORY WARNING')) {
        storyArCache.set(text, translated);
        return translated;
      }
    } catch (_) {}
    return clipped;
  }

  async function fetchFullMovieDetails(item) {
    if (!item) return null;
    let sid = item.subjectId || '';
    let detailPath = item.detailPath || '';

    // If item came from fallback list without subjectId, resolve it via /api/search
    if (!sid && item.title) {
      try {
        const sRes = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(item.title)}`);
        if (sRes.ok) {
          const sData = await sRes.json();
          const match = (sData.results || []).find(r => r && r.subjectId);
          if (match) {
            sid = match.subjectId;
            detailPath = match.detailPath || '';
            item.subjectId = sid;
            item.poster = match.poster || item.poster;
            item.backdrop = match.backdrop || item.backdrop;
            item.rating = match.rating || item.rating;
            item.releaseYear = match.releaseYear || item.releaseYear;
            item.genre = match.genre || item.genre;
            item.isSeries = match.isSeries;
          }
        }
      } catch (_) {}
    }

    if (!sid) return item;
    if (detailCache.has(sid)) return detailCache.get(sid);

    try {
      const dRes = await fetch(
        `${API_BASE}/api/detail?subjectId=${encodeURIComponent(sid)}&detailPath=${encodeURIComponent(detailPath)}`
      );
      if (dRes.ok) {
        const dJson = await dRes.json();
        if (dJson && dJson.data) {
          const merged = {
            ...item,
            ...dJson.data,
            poster: dJson.data.poster || item.poster,
            backdrop: dJson.data.backdrop || item.backdrop || dJson.data.poster
          };
          detailCache.set(sid, merged);
          return merged;
        }
      }
    } catch (_) {}

    return item;
  }

  // =========================================================================
  // 4. GIANT 16-SLICE AUTO-SPINNING WHEEL
  // =========================================================================
  const wheelCanvas = document.getElementById('watchWheelCanvas');
  const wheelCtx = wheelCanvas ? wheelCanvas.getContext('2d') : null;
  const wheelPointer = document.getElementById('wheelPointer');
  const spinWheelBtn = document.getElementById('spinWheelBtn');
  const wheelCenterSpinBtn = document.getElementById('wheelCenterSpinBtn');

  const stageBackdrop = document.getElementById('stageBackdrop');
  const winnerCard = document.getElementById('wheelWinnerCard');
  const winnerPosterImg = document.getElementById('winnerPosterImg');
  const winnerRatingPill = document.getElementById('winnerRatingPill');
  const winnerStatusPill = document.getElementById('winnerStatusPill');
  const winnerYearPill = document.getElementById('winnerYearPill');
  const winnerTitle = document.getElementById('winnerTitle');
  const winnerMeta = document.getElementById('winnerMeta');
  const winnerStory = document.getElementById('winnerStory');
  const autoSpinProgress = document.getElementById('autoSpinProgress');

  const SLICE_COUNT = 16;
  const AUTO_SPIN_DELAY_MS = 11500;
  let wheelSegments = [];
  let currentAngle = 0;
  let isSpinning = false;
  let activeWinnerToken = 0;
  let autoSpinCountdownStart = 0;
  let autoSpinPausedByHover = false;
  let autoSpinRafId = null;

  const sliceColors = [
    '#D9232E', '#17171D', '#E52B34', '#22222A',
    '#B81A22', '#141419', '#F03640', '#262630',
    '#C41E26', '#181820', '#E52B34', '#202028',
    '#AD171F', '#15151B', '#DF2933', '#25252F'
  ];

  function pickFreshWheelSegments() {
    if (poolArray.length === 0) return;
    // Prefer items that have a real poster
    const withPosters = poolArray.filter(it => it.poster || it.cover);
    const source = withPosters.length >= SLICE_COUNT ? withPosters : poolArray;
    const picked = [];
    const used = new Set();
    let safety = 0;
    while (picked.length < SLICE_COUNT && picked.length < source.length && safety < 200) {
      safety++;
      const idx = Math.floor(Math.random() * source.length);
      if (!used.has(idx)) {
        used.add(idx);
        picked.push(source[idx]);
      }
    }
    wheelSegments = picked;
    drawWheel(currentAngle);
  }

  function truncateLabel(str, maxLen = 20) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  function drawWheel(angle) {
    if (!wheelCtx || !wheelCanvas || wheelSegments.length === 0) return;
    const w = wheelCanvas.width;
    const h = wheelCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w / 2 - 14;
    const arc = (Math.PI * 2) / wheelSegments.length;

    wheelCtx.clearRect(0, 0, w, h);

    // Metallic gold outer rim
    wheelCtx.save();
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, radius + 10, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#0F0F13';
    wheelCtx.fill();
    wheelCtx.lineWidth = 4.5;
    wheelCtx.strokeStyle = 'rgba(255, 209, 102, 0.7)';
    wheelCtx.stroke();
    wheelCtx.restore();

    wheelSegments.forEach((seg, i) => {
      const startAngle = angle + i * arc;
      const endAngle = startAngle + arc;

      wheelCtx.beginPath();
      wheelCtx.moveTo(cx, cy);
      wheelCtx.arc(cx, cy, radius, startAngle, endAngle);
      wheelCtx.closePath();
      wheelCtx.fillStyle = sliceColors[i % sliceColors.length];
      wheelCtx.fill();
      wheelCtx.lineWidth = 1.4;
      wheelCtx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      wheelCtx.stroke();

      // Golden peg on rim
      const pegX = cx + Math.cos(startAngle) * (radius - 7);
      const pegY = cy + Math.sin(startAngle) * (radius - 7);
      wheelCtx.beginPath();
      wheelCtx.arc(pegX, pegY, 4, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#FFD166';
      wheelCtx.fill();

      // Slice text
      wheelCtx.save();
      wheelCtx.translate(cx, cy);
      wheelCtx.rotate(startAngle + arc / 2);
      wheelCtx.textAlign = 'right';
      wheelCtx.textBaseline = 'middle';
      wheelCtx.fillStyle = '#FFFFFF';
      wheelCtx.font = 'bold 13.5px PingARLT, Segoe UI, sans-serif';
      wheelCtx.shadowColor = 'rgba(0, 0, 0, 0.88)';
      wheelCtx.shadowBlur = 4;
      wheelCtx.fillText(truncateLabel(seg.title, 20), radius - 22, 0);
      wheelCtx.restore();
    });
  }

  function getSelectedSegmentIndex(angle) {
    const count = wheelSegments.length;
    if (count === 0) return 0;
    const arc = (Math.PI * 2) / count;
    const pointerAngle = (Math.PI * 1.5 - (angle % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
    return Math.floor(pointerAngle / arc) % count;
  }

  function cancelAutoSpinTimer() {
    if (autoSpinRafId) {
      cancelAnimationFrame(autoSpinRafId);
      autoSpinRafId = null;
    }
    if (autoSpinProgress) autoSpinProgress.style.width = '0%';
  }

  function scheduleNextAutoSpin() {
    cancelAutoSpinTimer();
    let elapsedAccum = 0;
    let lastTs = performance.now();

    function tick(now) {
      const dt = now - lastTs;
      lastTs = now;
      if (!autoSpinPausedByHover && !isSpinning) {
        elapsedAccum += dt;
      }
      const pct = Math.min(100, (elapsedAccum / AUTO_SPIN_DELAY_MS) * 100);
      if (autoSpinProgress) autoSpinProgress.style.width = `${pct}%`;

      if (elapsedAccum >= AUTO_SPIN_DELAY_MS) {
        spinTheWheel(true);
      } else {
        autoSpinRafId = requestAnimationFrame(tick);
      }
    }
    autoSpinRafId = requestAnimationFrame(tick);
  }

  async function showWinnerDetails(rawItem) {
    const token = ++activeWinnerToken;
    if (!rawItem) return;

    const initialPoster = rawItem.poster || rawItem.cover || 'assets/images/logo.png';
    const typeAr = rawItem.isSeries ? 'مسلسل' : (rawItem.catAr || 'فيلم');
    const year = rawItem.releaseYear || rawItem.year || '2026';
    const ratingVal = Number(rawItem.rating);
    const ratingStr = !isNaN(ratingVal) && ratingVal > 0 ? ratingVal.toFixed(1) : '8.2';

    if (winnerStatusPill) winnerStatusPill.textContent = `اختيار السهرة • ${typeAr}`;
    if (winnerYearPill) winnerYearPill.textContent = year;
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${ratingStr}`;
    if (winnerTitle) winnerTitle.textContent = rawItem.title;
    if (winnerMeta) winnerMeta.textContent = `${typeAr} • ${rawItem.genre || 'دراما وتشويق'} • ${year}`;
    if (winnerPosterImg) {
      winnerPosterImg.src = initialPoster;
      winnerPosterImg.alt = rawItem.title;
    }
    if (stageBackdrop && initialPoster) {
      stageBackdrop.style.backgroundImage = `url('${initialPoster}')`;
    }
    if (winnerStory) {
      winnerStory.textContent = 'جاري جلب قصة العمل الكاملة وتفاصيله من سيرفر سينما فوكس...';
    }
    if (winnerCard) {
      winnerCard.classList.remove('winner-flash');
      void winnerCard.offsetWidth;
      winnerCard.classList.add('winner-flash');
    }

    // Fetch rich details + full synopsis from Cinema Fox server
    const details = await fetchFullMovieDetails(rawItem);
    if (token !== activeWinnerToken || !details) return;

    const finalPoster = details.poster || initialPoster;
    const finalBackdrop = details.backdrop || finalPoster;
    const finalRating = Number(details.rating);
    const finalRatingStr = !isNaN(finalRating) && finalRating > 0 ? finalRating.toFixed(1) : ratingStr;
    const finalYear = details.releaseYear || year;
    const finalType = details.isSeries ? 'مسلسل' : 'فيلم';
    const seasonsTxt = details.isSeries && details.totalSeasons > 0 ? ` • ${details.totalSeasons} مواسم` : '';

    if (winnerStatusPill) winnerStatusPill.textContent = `اختيار السهرة • ${finalType}`;
    if (winnerYearPill) winnerYearPill.textContent = finalYear;
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${finalRatingStr}`;
    if (winnerTitle) winnerTitle.textContent = details.title || rawItem.title;
    if (winnerMeta) winnerMeta.textContent = `${finalType}${seasonsTxt} • ${details.genre || rawItem.genre || 'سينما عالمية'} • ${finalYear}`;
    if (winnerPosterImg && finalPoster) {
      winnerPosterImg.src = finalPoster;
    }
    if (stageBackdrop && finalBackdrop) {
      stageBackdrop.style.backgroundImage = `url('${finalBackdrop}')`;
    }

    const rawSynopsis = (details.synopsis || '').trim();
    if (rawSynopsis) {
      const arStory = await translateStoryToArabic(rawSynopsis);
      if (token === activeWinnerToken && winnerStory) {
        winnerStory.textContent = arStory;
      }
    } else if (winnerStory) {
      winnerStory.textContent = details.note || `عمل ${finalType} مميز من تصنيف ${details.genre || 'السينما العالمية'} (${finalYear}) متوفر الآن للمشاهدة بجودة 1080p FHD وترجمة عربية كاملة على تطبيق سينما فوكس.`;
    }

    // Keep expanding infinite pool with similar titles + fresh keywords in background
    harvestSimilar(details.subjectId);
    harvestRandomKeywords(2);
  }

  function spinTheWheel(refreshSlices = true) {
    if (isSpinning || poolArray.length === 0) return;
    cancelAutoSpinTimer();
    isSpinning = true;

    if (refreshSlices || wheelSegments.length === 0) {
      pickFreshWheelSegments();
    }

    if (spinWheelBtn) spinWheelBtn.disabled = true;
    if (wheelCenterSpinBtn) wheelCenterSpinBtn.disabled = true;
    if (winnerStatusPill) winnerStatusPill.textContent = 'العجلة تدور الآن...';

    const startAngle = currentAngle;
    const extraSpins = (6 + Math.random() * 4) * Math.PI * 2;
    const randomOffset = Math.random() * Math.PI * 2;
    const targetDelta = extraSpins + randomOffset;
    const duration = 4800;
    const startTime = performance.now();
    let lastSliceIdx = getSelectedSegmentIndex(startAngle);

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - t, 4);
      currentAngle = startAngle + targetDelta * easeOut;

      drawWheel(currentAngle);

      const curIdx = getSelectedSegmentIndex(currentAngle);
      if (curIdx !== lastSliceIdx) {
        lastSliceIdx = curIdx;
        audio.playTick(1 - t);
        if (wheelPointer) {
          wheelPointer.classList.remove('tick-bump');
          void wheelPointer.offsetWidth;
          wheelPointer.classList.add('tick-bump');
        }
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        isSpinning = false;
        if (spinWheelBtn) spinWheelBtn.disabled = false;
        if (wheelCenterSpinBtn) wheelCenterSpinBtn.disabled = false;

        const winIdx = getSelectedSegmentIndex(currentAngle);
        const winner = wheelSegments[winIdx];
        audio.playWinFanfare();
        launchConfetti();
        showWinnerDetails(winner);
        scheduleNextAutoSpin();
      }
    }

    requestAnimationFrame(animate);
  }

  if (spinWheelBtn) {
    spinWheelBtn.addEventListener('click', () => {
      audio.startFunMusic();
      spinTheWheel(true);
    });
  }
  if (wheelCenterSpinBtn) {
    wheelCenterSpinBtn.addEventListener('click', () => {
      audio.startFunMusic();
      spinTheWheel(true);
    });
  }

  // Pause auto-spin countdown gently while user hovers over story card to read comfortably
  if (winnerCard) {
    winnerCard.addEventListener('mouseenter', () => { autoSpinPausedByHover = true; });
    winnerCard.addEventListener('mouseleave', () => { autoSpinPausedByHover = false; });
  }

  // Hide Windows button on mobile
  function applyMobileRules() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || (window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
    document.querySelectorAll('.btn-pc').forEach(btn => {
      btn.style.display = isMobile ? 'none' : '';
    });
  }
  applyMobileRules();
  window.addEventListener('resize', applyMobileRules);

  // =========================================================================
  // 5. BOOTSTRAP: SEED INSTANTLY, HARVEST THOUSANDS LIVE, & AUTO-SPIN!
  // =========================================================================
  async function initInfiniteWheel() {
    // 1. Seed fast from local titles_data.json + live /api/home in parallel
    await Promise.race([
      Promise.all([
        harvestHomeFeed(),
        harvestRandomKeywords(4)
      ]),
      fetch('titles_data.json')
        .then(r => (r.ok ? r.json() : []))
        .then(list => {
          if (Array.isArray(list)) {
            list.forEach(it => addItemToPool({
              title: it.titleEn || it.titleAr,
              poster: it.cover,
              rating: it.rating,
              releaseYear: it.year,
              genre: it.type,
              isSeries: it.cat === 'series'
            }));
          }
        })
        .catch(() => {})
    ]);

    // Also load local 800 list as extra backup pool in background
    fetch('recommendations_800.json')
      .then(r => (r.ok ? r.json() : []))
      .then(list => {
        if (Array.isArray(list)) {
          list.forEach(it => addItemToPool({
            title: it.title,
            catAr: it.catAr,
            rating: it.rating,
            releaseYear: String(it.year),
            genre: it.genre,
            note: it.note,
            isSeries: it.cat === 'series'
          }));
          updatePoolCounter();
        }
      })
      .catch(() => {});

    // Start spinning automatically right away!
    pickFreshWheelSegments();
    setTimeout(() => spinTheWheel(false), 350);

    // Keep harvesting more batches in background so pool grows into thousands
    setTimeout(() => harvestRandomKeywords(5), 2500);
    setTimeout(() => harvestRandomKeywords(5), 7000);
  }

  initInfiniteWheel();
});
