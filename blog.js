/**
 * Cinema Fox — "ماذا نشاهد اليوم؟"
 * American Movies ONLY • Endless Hollywood Catalog • Auto-Spinning Wheel • Fun Upbeat Music & SFX
 */

document.addEventListener('DOMContentLoaded', () => {
  const CINEMAFOX_API = 'https://cinemafox-api.vercel.app';
  const YTS_API = 'https://yts.lt/api/v2/list_movies.json';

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
  // 3. ENDLESS AMERICAN MOVIES ONLY ENGINE (79,000+ YTS EN Movies + Hollywood Filter)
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
    Family: 'عائلي',
    Music: 'موسيقي',
    Musical: 'موسيقي'
  };

  const BANNED_GENRES = new Set(['Animation', 'Anime', 'Documentary', 'Short', 'Talk-Show', 'Reality-TV', 'News', 'Adult', 'Erotic']);
  const BANNED_TITLE_RE = /\b(season|s0\d|episode|anime|bollywood|hindi|tamil|telugu|malayalam|punjabi|korean|kdrama|cdrama|turkish|arabic|dubbed|subbed|porn|xxx|erotic|nude|sex|shit|fuck|stripper|playboy|lust|lesbian|gay|bhabhi)\b/i;
  const NON_LATIN_RE = /[^\u0000-\u024F\u2000-\u206F]/;

  const HOLLYWOOD_SEED = [
    {
      title: 'Interstellar',
      year: '2014',
      rating: '8.7',
      genres: ['Sci-Fi', 'Drama', 'Adventure'],
      poster: 'assets/images/poster_interstellar_hd.jpg',
      storyEn: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.'
    },
    {
      title: 'Oppenheimer',
      year: '2023',
      rating: '8.4',
      genres: ['Biography', 'Drama', 'History'],
      poster: 'assets/images/poster_oppenheimer_hd.jpg',
      storyEn: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.'
    }
  ];

  const poolMap = new Map();
  let poolArray = [];
  const usedPages = new Set();
  const storyArCache = new Map();
  const SORT_MODES = ['download_count', 'like_count', 'rating', 'year', 'date_added', 'title'];
  const GENRE_FILTERS = ['', 'action', 'thriller', 'sci-fi', 'crime', 'drama', 'horror', 'adventure', 'comedy', 'mystery'];

  function translateGenres(genresArr) {
    if (!Array.isArray(genresArr) || genresArr.length === 0) return 'سينما هوليوود';
    return genresArr
      .slice(0, 3)
      .map(g => GENRE_AR_MAP[g] || g)
      .join(' • ');
  }

  function isPureAmericanMovie(m) {
    if (!m || !m.title) return false;
    // Must be English language only
    if (m.language && String(m.language).toLowerCase() !== 'en') return false;
    // Must use clean Latin/English title (no non-English scripts)
    if (NON_LATIN_RE.test(m.title)) return false;
    if (BANNED_TITLE_RE.test(m.title)) return false;
    // Must have real poster and story
    const cover = m.large_cover_image || m.medium_cover_image || m.poster || '';
    if (!cover) return false;
    // Exclude animation, anime, documentaries
    const genres = Array.isArray(m.genres) ? m.genres : [];
    for (const g of genres) {
      if (BANNED_GENRES.has(g)) return false;
    }
    // Modern & classic Hollywood quality floor
    const yr = Number(m.year) || 0;
    if (yr > 0 && yr < 1980) return false;
    const rt = Number(m.rating) || 0;
    if (rt > 0 && rt < 6.0) return false;
    const desc = (m.description_full || m.summary || m.synopsis || '');
    if (/\b(erotic|porn|xxx|nudity|stripper)\b/i.test(desc)) return false;
    return true;
  }

  function addMovieToPool(movie) {
    if (!movie || !movie.title) return;
    const key = `${movie.title.toLowerCase()}_${movie.year || ''}`;
    if (poolMap.has(key)) return;
    poolMap.set(key, movie);
    poolArray.push(movie);
  }

  async function fetchYtsAmericanBatch(batchCount = 3, wideRange = false) {
    const tasks = [];
    for (let i = 0; i < batchCount; i++) {
      const sortBy = wideRange
        ? SORT_MODES[Math.floor(Math.random() * SORT_MODES.length)]
        : (i % 2 === 0 ? 'download_count' : 'like_count');
      const genreParam = GENRE_FILTERS[Math.floor(Math.random() * GENRE_FILTERS.length)];
      const maxPage = wideRange ? (genreParam ? 220 : 650) : (genreParam ? 45 : 140);
      let page = 1 + Math.floor(Math.random() * maxPage);
      const pageKey = `${sortBy}:${genreParam}:${page}`;
      if (usedPages.has(pageKey)) page = 1 + Math.floor(Math.random() * maxPage);
      usedPages.add(pageKey);

      const url = `${YTS_API}?limit=50&page=${page}&sort_by=${sortBy}&minimum_rating=6${genreParam ? `&genre=${genreParam}` : ''}`;
      tasks.push(
        fetch(url)
          .then(r => (r.ok ? r.json() : null))
          .then(json => {
            const movies = json?.data?.movies || [];
            movies.forEach(m => {
              if (!isPureAmericanMovie(m)) return;
              const desc = (m.description_full || m.summary || m.synopsis || '').trim();
              addMovieToPool({
                title: m.title_english || m.title,
                year: String(m.year || '2024'),
                rating: Number(m.rating) > 0 ? Number(m.rating).toFixed(1) : '7.5',
                genres: Array.isArray(m.genres) ? m.genres : [],
                poster: m.large_cover_image || m.medium_cover_image,
                backdrop: m.background_image_original || m.background_image || m.large_cover_image,
                storyEn: desc
              });
            });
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

  // Fallback poster/story enrichment from Cinema Fox API if a movie lacks story or image fails
  async function enrichMovieIfNeeded(movie) {
    if (!movie) return movie;
    if (movie.storyEn && movie.storyEn.length >= 30 && movie.poster) return movie;
    try {
      const sRes = await fetch(`${CINEMAFOX_API}/api/search?q=${encodeURIComponent(movie.title)}`);
      if (!sRes.ok) return movie;
      const sJson = await sRes.json();
      const match = (sJson.results || []).find(r => r && !r.isSeries && r.subjectId);
      if (!match) return movie;

      if (!movie.poster && match.poster) movie.poster = match.poster;
      const dRes = await fetch(`${CINEMAFOX_API}/api/detail?subjectId=${encodeURIComponent(match.subjectId)}`);
      if (dRes.ok) {
        const dJson = await dRes.json();
        if (dJson?.data?.synopsis && (!movie.storyEn || movie.storyEn.length < 30)) {
          movie.storyEn = dJson.data.synopsis;
        }
        if (dJson?.data?.poster && !movie.poster) {
          movie.poster = dJson.data.poster;
        }
      }
    } catch (_) {}
    return movie;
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
  let autoSpinPausedByHover = false;
  let autoSpinRafId = null;
  let recentShown = new Set();

  const sliceColors = [
    '#D9232E', '#17171D', '#E52B34', '#22222A',
    '#B81A22', '#141419', '#F03640', '#262630',
    '#C41E26', '#181820', '#E52B34', '#202028',
    '#AD171F', '#15151B', '#DF2933', '#25252F'
  ];

  function pickFreshWheelSegments() {
    if (poolArray.length === 0) return;
    // Prioritize unshown movies so spins stay fresh endlessly
    let candidates = poolArray.filter(m => !recentShown.has(m.title));
    if (candidates.length < SLICE_COUNT) {
      recentShown.clear();
      candidates = poolArray;
    }
    const picked = [];
    const used = new Set();
    let safety = 0;
    while (picked.length < SLICE_COUNT && picked.length < candidates.length && safety < 250) {
      safety++;
      const idx = Math.floor(Math.random() * candidates.length);
      if (!used.has(idx)) {
        used.add(idx);
        picked.push(candidates[idx]);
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
    recentShown.add(movie.title);

    const poster = movie.poster || 'assets/images/poster_interstellar_hd.jpg';
    const backdrop = movie.backdrop || poster;
    const genresAr = translateGenres(movie.genres);

    if (winnerStatusPill) winnerStatusPill.textContent = 'فيلم أمريكي';
    if (winnerYearPill) winnerYearPill.textContent = movie.year || '2024';
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${movie.rating || '7.5'}`;
    if (winnerTitle) winnerTitle.textContent = movie.title;
    if (winnerMeta) winnerMeta.textContent = `${genresAr} • ${movie.year || '2024'}`;
    if (winnerPosterImg) {
      winnerPosterImg.onerror = async () => {
        winnerPosterImg.onerror = null;
        // Fallback to Cinema Fox poster if image CDN fails
        try {
          const r = await fetch(`${CINEMAFOX_API}/api/search?q=${encodeURIComponent(movie.title)}`);
          const d = await r.json();
          const m = (d.results || []).find(x => x && !x.isSeries && x.poster);
          winnerPosterImg.src = m ? m.poster : 'assets/images/poster_interstellar_hd.jpg';
        } catch (_) {
          winnerPosterImg.src = 'assets/images/poster_interstellar_hd.jpg';
        }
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

    const enriched = await enrichMovieIfNeeded(movie);
    if (token !== activeWinnerToken) return;

    const storyText = (enriched.storyEn || '').trim();
    if (storyText) {
      const arStory = await translateStoryToArabic(storyText);
      if (token === activeWinnerToken && winnerStory) {
        winnerStory.textContent = arStory;
      }
    } else if (winnerStory) {
      winnerStory.textContent = `فيلم أمريكي مميز من تصنيف ${genresAr} صدر عام ${movie.year || '2024'} — اختيار مثالي لسهرة الليلة على سينما فوكس.`;
    }

    // Quietly fetch fresh random pages of US movies so choices never run out
    fetchYtsAmericanBatch(2, true);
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
  // 5. STARTUP: LOAD MASSIVE AMERICAN MOVIES POOL & AUTO-SPIN IMMEDIATELY
  // =========================================================================
  async function initAmericanMoviesWheel() {
    HOLLYWOOD_SEED.forEach(addMovieToPool);

    // Pull multiple random batches across the entire 79,000+ movie database right away
    await fetchYtsAmericanBatch(4);

    // If YTS is temporarily slow, also pull US movies from titles_data.json (movies only)
    if (poolArray.length < SLICE_COUNT) {
      try {
        const res = await fetch('titles_data.json');
        const list = await res.json();
        if (Array.isArray(list)) {
          list.filter(x => x.cat === 'movies').forEach(m => {
            addMovieToPool({
              title: m.titleEn || m.titleAr,
              year: String(m.year || '2023'),
              rating: String(m.rating || '8.2'),
              genres: ['Drama', 'Thriller'],
              poster: m.cover,
              storyEn: ''
            });
          });
        }
      } catch (_) {}
    }

    pickFreshWheelSegments();
    setTimeout(() => spinTheWheel(false), 300);

    // Keep loading more random pages quietly in background across the massive catalog
    setTimeout(() => fetchYtsAmericanBatch(4, true), 3000);
    setTimeout(() => fetchYtsAmericanBatch(4, true), 8000);
  }

  initAmericanMoviesWheel();
});
