/**
 * Cinema Fox — "ماذا نشاهد اليوم؟"
 * Pure American Hollywood Movies from Official Global IMDb/Cinemeta Catalog (v3-cinemeta.strem.io)
 * Zero YouTube/Nollywood/Series • Instant 0ms Wheel • Auto-Spin • Fun Music & SFX • Arabic Story
 */

document.addEventListener('DOMContentLoaded', () => {
  const CINEMETA_BASE = 'https://v3-cinemeta.strem.io/catalog/movie';

  // =========================================================================
  // 1. FUN UPBEAT MUSIC & SFX ENGINE (Auto-Start, No Mute Controls)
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
  // 3. OFFICIAL GLOBAL IMDb / CINEMETA AMERICAN HOLLYWOOD MOVIES ENGINE
  // =========================================================================
  const GENRE_AR_MAP = {
    Action: 'أكشن',
    Adventure: 'مغامرات',
    Comedy: 'كوميديا',
    Crime: 'جريمة',
    Drama: 'دراما',
    Fantasy: 'فانتازيا',
    Horror: 'رعب',
    Mystery: 'غموض',
    Romance: 'رومانسي',
    'Sci-Fi': 'خيال علمي',
    Thriller: 'إثارة وتشويق',
    War: 'حرب',
    Western: 'ويسترن',
    Biography: 'سيرة ذاتية',
    History: 'تاريخي',
    Sport: 'رياضة',
    Family: 'عائلي'
  };

  const HOLLYWOOD_GENRES = [
    'Action', 'Adventure', 'Crime', 'Drama', 'Fantasy',
    'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller',
    'War', 'Western', 'Comedy', 'Biography', 'History'
  ];

  const BANNED_GENRES = new Set([
    'Animation', 'Anime', 'Documentary', 'Short', 'News',
    'Talk-Show', 'Reality-TV', 'Game-Show', 'Adult', 'Music', 'Musical'
  ]);
  const BANNED_TEXT_RE = /\b(stand-up|comedy special|live at|concert|youtube|subscribe|nollywood|bollywood|porn|xxx|erotic|nudity|stripper|making of|behind the scenes)\b/i;
  const NON_LATIN_RE = /[^\u0000-\u024F\u2000-\u206F]/;

  const poolMap = new Map();
  let poolArray = [];
  const usedPaths = new Set();
  const storyArCache = new Map();

  function translateGenres(genresArr) {
    if (!Array.isArray(genresArr) || genresArr.length === 0) return 'سينما هوليوود';
    return genresArr
      .slice(0, 3)
      .map(g => GENRE_AR_MAP[g] || g)
      .join(' • ');
  }

  function isOfficialUSMovie(meta) {
    if (!meta || !meta.imdb_id || !meta.name) return false;
    if (!String(meta.imdb_id).startsWith('tt')) return false;
    // STRICTLY PRIMARY US PRODUCTION ONLY (official IMDb country field)
    const country = String(meta.country || '').trim();
    if (!country.startsWith('United States') && country !== 'USA') return false;
    // Must have real IMDb description and poster
    const desc = String(meta.description || '').trim();
    if (desc.length < 25) return false;
    if (!meta.poster) return false;
    // Clean English title, no stand-up / adult / non-Hollywood junk
    if (NON_LATIN_RE.test(meta.name)) return false;
    if (BANNED_TEXT_RE.test(meta.name) || BANNED_TEXT_RE.test(desc)) return false;
    // Exclude animation, documentaries, shorts, concerts
    const genres = Array.isArray(meta.genres) ? meta.genres : [];
    if (genres.length === 0) return false;
    for (const g of genres) {
      if (BANNED_GENRES.has(g)) return false;
    }
    // Quality & modern/classic Hollywood filter
    const rt = parseFloat(meta.imdbRating || '0');
    if (isNaN(rt) || rt < 5.8) return false;
    const yr = parseInt(String(meta.releaseInfo || '').slice(0, 4), 10) || 0;
    if (yr > 0 && yr < 1975) return false;
    return true;
  }

  function addMetaToPool(meta) {
    if (!isOfficialUSMovie(meta)) return;
    if (poolMap.has(meta.imdb_id)) return;
    const id = meta.imdb_id;
    const movie = {
      imdbId: id,
      title: meta.name,
      year: String(meta.releaseInfo || '').slice(0, 4) || '2024',
      rating: parseFloat(meta.imdbRating).toFixed(1),
      genres: meta.genres,
      poster: `https://images.metahub.space/poster/medium/${id}/img`,
      backdrop: meta.background || `https://images.metahub.space/background/medium/${id}/img`,
      storyEn: String(meta.description || '').trim()
    };
    poolMap.set(id, movie);
    poolArray.push(movie);
  }

  function buildRandomCinemetaPath() {
    const mode = Math.random();
    if (mode < 0.30) {
      // Top Popular IMDb Movies (skip 0 .. 2400 in steps of 50)
      const skip = Math.floor(Math.random() * 48) * 50;
      return skip === 0 ? 'top.json' : `top/skip=${skip}.json`;
    }
    if (mode < 0.55) {
      // Top Rated IMDb Movies (skip 0 .. 5500 in steps of 50)
      const skip = Math.floor(Math.random() * 110) * 50;
      return skip === 0 ? 'imdbRating.json' : `imdbRating/skip=${skip}.json`;
    }
    if (mode < 0.80) {
      // By Hollywood Genre (skip 0 .. 1100 in steps of 50)
      const g = HOLLYWOOD_GENRES[Math.floor(Math.random() * HOLLYWOOD_GENRES.length)];
      const skip = Math.floor(Math.random() * 22) * 50;
      return skip === 0
        ? `top/genre=${encodeURIComponent(g)}.json`
        : `top/genre=${encodeURIComponent(g)}&skip=${skip}.json`;
    }
    // By Year (1985 .. 2025, skip 0 .. 300)
    const yr = 1985 + Math.floor(Math.random() * 41);
    const skip = Math.floor(Math.random() * 7) * 50;
    return skip === 0
      ? `year/genre=${yr}.json`
      : `year/genre=${yr}&skip=${skip}.json`;
  }

  async function harvestGlobalMovies(batchCount = 4) {
    const tasks = [];
    for (let i = 0; i < batchCount; i++) {
      let path = buildRandomCinemetaPath();
      let tries = 0;
      while (usedPaths.has(path) && tries < 10) {
        path = buildRandomCinemetaPath();
        tries++;
      }
      usedPaths.add(path);

      tasks.push(
        fetch(`${CINEMETA_BASE}/${path}`)
          .then(r => (r.ok ? r.json() : null))
          .then(data => {
            if (data && Array.isArray(data.metas)) {
              data.metas.forEach(addMetaToPool);
            }
          })
          .catch(() => {})
      );
    }
    await Promise.all(tasks);
  }

  async function translateStoryToArabic(text) {
    if (!text) return '';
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

  // =========================================================================
  // 4. GIANT 16-SLICE AUTO-SPINNING WHEEL (0ms Draw + Endless Diversity)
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
  let autoSpinPausedByHover = false;
  let autoSpinRafId = null;
  const shownHistory = new Set();

  const sliceColors = [
    '#D9232E', '#17171D', '#E52B34', '#22222A',
    '#B81A22', '#141419', '#F03640', '#262630',
    '#C41E26', '#181820', '#E52B34', '#202028',
    '#AD171F', '#15151B', '#DF2933', '#25252F'
  ];

  function pickFreshWheelSegments() {
    if (poolArray.length === 0) return;

    const prevIds = new Set(wheelSegments.map(s => s.imdbId || s.title));
    let candidates = poolArray.filter(m => !shownHistory.has(m.imdbId) && !prevIds.has(m.imdbId));
    if (candidates.length < SLICE_COUNT) {
      candidates = poolArray.filter(m => !shownHistory.has(m.imdbId));
    }
    if (candidates.length < SLICE_COUNT) {
      shownHistory.clear();
      candidates = poolArray;
    }

    const copy = [...candidates];
    const picked = [];
    for (let i = 0; i < SLICE_COUNT && copy.length > 0; i++) {
      const rIdx = Math.floor(Math.random() * copy.length);
      picked.push(copy.splice(rIdx, 1)[0]);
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

      const pegX = cx + Math.cos(startAngle) * (radius - 7);
      const pegY = cy + Math.sin(startAngle) * (radius - 7);
      wheelCtx.beginPath();
      wheelCtx.arc(pegX, pegY, 4, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#FFD166';
      wheelCtx.fill();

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

  async function showWinnerMovie(movie) {
    const token = ++activeWinnerToken;
    if (!movie) return;
    if (movie.imdbId) shownHistory.add(movie.imdbId);

    const poster = movie.poster || 'assets/images/mystery_fox_poster.jpg';
    const backdrop = movie.backdrop || poster;
    const genresAr = translateGenres(movie.genres);

    if (winnerStatusPill) winnerStatusPill.textContent = 'فيلم أمريكي';
    if (winnerYearPill) winnerYearPill.textContent = movie.year || '2024';
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${movie.rating || '7.8'}`;
    if (winnerTitle) winnerTitle.textContent = movie.title;
    if (winnerMeta) winnerMeta.textContent = `${genresAr} • ${movie.year || '2024'}`;
    if (winnerPosterImg) {
      winnerPosterImg.onerror = () => {
        winnerPosterImg.onerror = null;
        winnerPosterImg.src = 'assets/images/mystery_fox_poster.jpg';
      };
      winnerPosterImg.src = poster;
      winnerPosterImg.alt = movie.title;
    }
    if (stageBackdrop && backdrop) {
      stageBackdrop.style.backgroundImage = `url('${backdrop}')`;
    }
    if (winnerStory) {
      winnerStory.textContent = 'جاري تجهيز قصة الفيلم...';
    }
    if (winnerCard) {
      winnerCard.classList.remove('winner-flash');
      void winnerCard.offsetWidth;
      winnerCard.classList.add('winner-flash');
    }

    const arStory = await translateStoryToArabic(movie.storyEn || '');
    if (token === activeWinnerToken && winnerStory) {
      winnerStory.textContent = arStory || `فيلم أمريكي من تصنيف ${genresAr} (${movie.year}) — اختيار مميز لسهرة الليلة.`;
    }

    // Quietly fetch fresh IMDb/Cinemeta slices so catalog keeps expanding endlessly
    harvestGlobalMovies(3);
  }

  function spinTheWheel(refreshSlices = true) {
    if (isSpinning) return;
    if (wheelSegments.length === 0 && poolArray.length === 0) return;
    cancelAutoSpinTimer();
    isSpinning = true;

    if ((refreshSlices || wheelSegments.length === 0) && poolArray.length >= SLICE_COUNT) {
      pickFreshWheelSegments();
    }

    if (spinWheelBtn) spinWheelBtn.disabled = true;
    if (wheelCenterSpinBtn) wheelCenterSpinBtn.disabled = true;
    if (winnerStatusPill) winnerStatusPill.textContent = 'العجلة تدور...';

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
        showWinnerMovie(winner);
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

  if (winnerCard) {
    winnerCard.addEventListener('mouseenter', () => { autoSpinPausedByHover = true; });
    winnerCard.addEventListener('mouseleave', () => { autoSpinPausedByHover = false; });
  }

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
  // 5. STARTUP: DRAW WHEEL AT 0ms + LOAD OFFICIAL GLOBAL IMDb MOVIES
  // =========================================================================
  const INSTANT_SEED = [
    { imdbId: 'tt0468569', title: 'The Dark Knight', year: '2008', rating: '9.0', genres: ['Action', 'Crime', 'Drama'], poster: 'https://images.metahub.space/poster/medium/tt0468569/img', backdrop: 'https://images.metahub.space/background/medium/tt0468569/img', storyEn: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.' },
    { imdbId: 'tt1375666', title: 'Inception', year: '2010', rating: '8.8', genres: ['Action', 'Adventure', 'Sci-Fi'], poster: 'https://images.metahub.space/poster/medium/tt1375666/img', backdrop: 'https://images.metahub.space/background/medium/tt1375666/img', storyEn: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.' },
    { imdbId: 'tt0816692', title: 'Interstellar', year: '2014', rating: '8.7', genres: ['Adventure', 'Drama', 'Sci-Fi'], poster: 'https://images.metahub.space/poster/medium/tt0816692/img', backdrop: 'https://images.metahub.space/background/medium/tt0816692/img', storyEn: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft to find a new planet for humans.' },
    { imdbId: 'tt15398776', title: 'Oppenheimer', year: '2023', rating: '8.4', genres: ['Biography', 'Drama', 'History'], poster: 'https://images.metahub.space/poster/medium/tt15398776/img', backdrop: 'https://images.metahub.space/background/medium/tt15398776/img', storyEn: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.' },
    { imdbId: 'tt0172495', title: 'Gladiator', year: '2000', rating: '8.5', genres: ['Action', 'Adventure', 'Drama'], poster: 'https://images.metahub.space/poster/medium/tt0172495/img', backdrop: 'https://images.metahub.space/background/medium/tt0172495/img', storyEn: 'A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.' },
    { imdbId: 'tt1853728', title: 'Django Unchained', year: '2012', rating: '8.5', genres: ['Drama', 'Western'], poster: 'https://images.metahub.space/poster/medium/tt1853728/img', backdrop: 'https://images.metahub.space/background/medium/tt1853728/img', storyEn: 'With the help of a German bounty-hunter, a freed slave sets out to rescue his wife from a brutal plantation owner in Mississippi.' },
    { imdbId: 'tt1130884', title: 'Shutter Island', year: '2010', rating: '8.2', genres: ['Mystery', 'Thriller'], poster: 'https://images.metahub.space/poster/medium/tt1130884/img', backdrop: 'https://images.metahub.space/background/medium/tt1130884/img', storyEn: 'Teddy Daniels and Chuck Aule, two US marshals, are sent to an asylum on a remote island in order to investigate the disappearance of a patient.' },
    { imdbId: 'tt0407887', title: 'The Departed', year: '2006', rating: '8.5', genres: ['Crime', 'Drama', 'Thriller'], poster: 'https://images.metahub.space/poster/medium/tt0407887/img', backdrop: 'https://images.metahub.space/background/medium/tt0407887/img', storyEn: 'An undercover cop and a mole in the police attempt to identify each other while infiltrating an Irish gang in South Boston.' },
    { imdbId: 'tt0993846', title: 'The Wolf of Wall Street', year: '2013', rating: '8.2', genres: ['Biography', 'Comedy', 'Crime'], poster: 'https://images.metahub.space/poster/medium/tt0993846/img', backdrop: 'https://images.metahub.space/background/medium/tt0993846/img', storyEn: 'Based on the true story of Jordan Belfort, from his rise to a wealthy stock-broker living the high life to his fall involving crime and corruption.' },
    { imdbId: 'tt0137523', title: 'Fight Club', year: '1999', rating: '8.8', genres: ['Drama'], poster: 'https://images.metahub.space/poster/medium/tt0137523/img', backdrop: 'https://images.metahub.space/background/medium/tt0137523/img', storyEn: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.' },
    { imdbId: 'tt0114369', title: 'Se7en', year: '1995', rating: '8.6', genres: ['Crime', 'Drama', 'Mystery'], poster: 'https://images.metahub.space/poster/medium/tt0114369/img', backdrop: 'https://images.metahub.space/background/medium/tt0114369/img', storyEn: 'Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.' },
    { imdbId: 'tt0133093', title: 'The Matrix', year: '1999', rating: '8.7', genres: ['Action', 'Sci-Fi'], poster: 'https://images.metahub.space/poster/medium/tt0133093/img', backdrop: 'https://images.metahub.space/background/medium/tt0133093/img', storyEn: 'When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth about the life he knows.' },
    { imdbId: 'tt1392190', title: 'Mad Max: Fury Road', year: '2015', rating: '8.1', genres: ['Action', 'Adventure', 'Sci-Fi'], poster: 'https://images.metahub.space/poster/medium/tt1392190/img', backdrop: 'https://images.metahub.space/background/medium/tt1392190/img', storyEn: 'In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a drifter named Max.' },
    { imdbId: 'tt2911666', title: 'John Wick', year: '2014', rating: '7.4', genres: ['Action', 'Crime', 'Thriller'], poster: 'https://images.metahub.space/poster/medium/tt2911666/img', backdrop: 'https://images.metahub.space/background/medium/tt2911666/img', storyEn: 'An ex-hitman comes out of retirement to track down the gangsters who killed his dog and stole his car.' },
    { imdbId: 'tt1745960', title: 'Top Gun: Maverick', year: '2022', rating: '8.2', genres: ['Action', 'Drama'], poster: 'https://images.metahub.space/poster/medium/tt1745960/img', backdrop: 'https://images.metahub.space/background/medium/tt1745960/img', storyEn: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator, confronting ghosts of his past when leading TOP GUN graduates on a dangerous mission.' },
    { imdbId: 'tt1392214', title: 'Prisoners', year: '2013', rating: '8.2', genres: ['Crime', 'Drama', 'Mystery'], poster: 'https://images.metahub.space/poster/medium/tt1392214/img', backdrop: 'https://images.metahub.space/background/medium/tt1392214/img', storyEn: 'When Keller Dover’s daughter and her friend go missing, he takes matters into his own hands as the police pursue multiple leads.' }
  ];

  // Draw the full 16-slice wheel synchronously at 0ms
  wheelSegments = [...INSTANT_SEED];
  drawWheel(currentAngle);

  async function initGlobalWheel() {
    // Load 5 random official IMDb/Cinemeta slices (~150+ pure US Hollywood movies in <1s)
    await Promise.race([
      harvestGlobalMovies(5),
      new Promise(r => setTimeout(r, 1100))
    ]);

    if (poolArray.length >= SLICE_COUNT) {
      pickFreshWheelSegments();
    }
    spinTheWheel(false);

    // Keep harvesting more official IMDb US movie pages quietly in background
    setTimeout(() => harvestGlobalMovies(5), 2500);
    setTimeout(() => harvestGlobalMovies(5), 6500);
    setTimeout(() => harvestGlobalMovies(5), 12000);
  }

  initGlobalWheel();
});
