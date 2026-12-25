/**
 * Cinema Fox — "ماذا نشاهد اليوم؟"
 * Spinning Wheel + Web Audio API Music & SFX + Confetti + Long-Form Blog + 800 Recommendations
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. WEB AUDIO API ENGINE (Background Cinema Music + Wheel Tick + Win Fanfare)
  // =========================================================================
  class CinemaSoundEngine {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.musicEnabled = false;
      this.musicTimer = null;
      this.musicMaster = null;
      this.stepIndex = 0;
    }

    ensureContext() {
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

    // Crisp mechanical wooden/plastic wheel peg tick
    playTick(speedRatio = 1) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      const baseFreq = 620 + Math.min(1, speedRatio) * 320;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.032);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.Q.setValueAtTime(1.8, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.045);
    }

    // UI button pop click
    playClick() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.05);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    // Cinematic celebratory arpeggio chord when wheel stops
    playWinFanfare() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
      notes.forEach((freq, i) => {
        const start = now + i * 0.075;
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc2.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc2.frequency.setValueAtTime(freq * 0.5, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72);

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc2.start(start);
        osc.stop(start + 0.76);
        osc2.stop(start + 0.76);
      });
    }

    // Warm ambient cinema synth soundtrack loop
    startMusic() {
      const ctx = this.ensureContext();
      if (!ctx || this.musicEnabled) return;
      this.musicEnabled = true;

      this.musicMaster = ctx.createGain();
      this.musicMaster.gain.setValueAtTime(0.001, ctx.currentTime);
      this.musicMaster.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 1.2);
      this.musicMaster.connect(ctx.destination);

      // Cinematic minor progression: Am - F - C - G
      const chords = [
        [220.0, 261.63, 329.63, 440.0],
        [174.61, 220.0, 261.63, 349.23],
        [130.81, 196.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0]
      ];
      const arpNotes = [
        440, 523.25, 659.25, 523.25,
        349.23, 440, 523.25, 440,
        329.63, 392, 523.25, 392,
        392, 493.88, 587.33, 493.88
      ];

      const triggerBar = () => {
        if (!this.musicEnabled || !this.ctx || !this.musicMaster) return;
        const now = this.ctx.currentTime;
        const chordIdx = Math.floor(this.stepIndex / 4) % chords.length;

        // Soft pad chord on beat 0 of each bar
        if (this.stepIndex % 4 === 0) {
          chords[chordIdx].forEach(freq => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq * 0.5, now);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(420, now);

            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.18, now + 0.6);
            g.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

            osc.connect(filter);
            filter.connect(g);
            g.connect(this.musicMaster);
            osc.start(now);
            osc.stop(now + 2.35);
          });
        }

        // Gentle cinematic bell/arp note
        const arpFreq = arpNotes[this.stepIndex % arpNotes.length];
        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();
        arpOsc.type = 'sine';
        arpOsc.frequency.setValueAtTime(arpFreq, now);
        arpGain.gain.setValueAtTime(0.001, now);
        arpGain.gain.linearRampToValueAtTime(0.16, now + 0.03);
        arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        arpOsc.connect(arpGain);
        arpGain.connect(this.musicMaster);
        arpOsc.start(now);
        arpOsc.stop(now + 0.55);

        this.stepIndex++;
      };

      triggerBar();
      this.musicTimer = setInterval(triggerBar, 550);
    }

    stopMusic() {
      this.musicEnabled = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      if (this.musicMaster && this.ctx) {
        const now = this.ctx.currentTime;
        this.musicMaster.gain.cancelScheduledValues(now);
        this.musicMaster.gain.linearRampToValueAtTime(0.0001, now + 0.3);
        setTimeout(() => {
          if (this.musicMaster) {
            try { this.musicMaster.disconnect(); } catch (_) {}
            this.musicMaster = null;
          }
        }, 350);
      }
    }

    toggleMusic() {
      if (this.musicEnabled) {
        this.stopMusic();
      } else {
        this.startMusic();
      }
      return this.musicEnabled;
    }

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      if (this.sfxEnabled) this.playClick();
      return this.sfxEnabled;
    }
  }

  const sound = new CinemaSoundEngine();

  // Sync audio UI buttons
  const bgMusicToggle = document.getElementById('bgMusicToggle');
  const bgMusicLabel = document.getElementById('bgMusicLabel');
  const musicCardBtn = document.getElementById('musicCardBtn');
  const audioVisualizer = document.getElementById('audioVisualizer');
  const sfxToggle = document.getElementById('sfxToggle');
  const sfxLabel = document.getElementById('sfxLabel');

  function updateMusicUI(on) {
    if (bgMusicToggle) bgMusicToggle.classList.toggle('active', on);
    if (bgMusicLabel) bgMusicLabel.textContent = on ? 'موسيقى: قيد التشغيل' : 'موسيقى: متوقفة';
    if (musicCardBtn) musicCardBtn.innerHTML = on ? '<span>إيقاف الموسيقى ❚❚</span>' : '<span>تشغيل الموسيقى ♫</span>';
    if (audioVisualizer) audioVisualizer.classList.toggle('playing', on);
  }

  function handleMusicToggle() {
    const isOn = sound.toggleMusic();
    updateMusicUI(isOn);
  }

  if (bgMusicToggle) bgMusicToggle.addEventListener('click', handleMusicToggle);
  if (musicCardBtn) musicCardBtn.addEventListener('click', handleMusicToggle);

  if (sfxToggle) {
    sfxToggle.addEventListener('click', () => {
      const on = sound.toggleSfx();
      sfxToggle.classList.toggle('active', on);
      if (sfxLabel) sfxLabel.textContent = on ? 'الصوت: مفعل' : 'الصوت: صامت';
    });
  }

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
    const colors = ['#E52B34', '#FFD166', '#FFFFFF', '#FF6B72', '#4CAF50'];
    confettiParticles = Array.from({ length: 95 }, () => ({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 260,
      y: window.innerHeight * 0.35 + (Math.random() - 0.5) * 120,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 11 - 3,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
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
  // 3. SPINNING WHEEL ("ماذا نشاهد اليوم؟")
  // =========================================================================
  const wheelCanvas = document.getElementById('watchWheelCanvas');
  const wheelCtx = wheelCanvas ? wheelCanvas.getContext('2d') : null;
  const wheelPointer = document.getElementById('wheelPointer');
  const spinWheelBtn = document.getElementById('spinWheelBtn');
  const wheelCenterSpinBtn = document.getElementById('wheelCenterSpinBtn');
  const shuffleWheelBtn = document.getElementById('shuffleWheelBtn');
  const wheelCatBtns = document.querySelectorAll('.wheel-cat-btn');

  const winnerCard = document.getElementById('wheelWinnerCard');
  const winnerPosterBox = document.getElementById('winnerPosterBox');
  const winnerPosterImg = document.getElementById('winnerPosterImg');
  const winnerStatusPill = document.getElementById('winnerStatusPill');
  const winnerRatingPill = document.getElementById('winnerRatingPill');
  const winnerTitle = document.getElementById('winnerTitle');
  const winnerMeta = document.getElementById('winnerMeta');
  const winnerNote = document.getElementById('winnerNote');
  const historyChips = document.getElementById('historyChips');
  const historyCount = document.getElementById('historyCount');
  const API_BASE = 'https://cinemafox-api.vercel.app';
  const posterCache = new Map();

  async function fetchLivePosterForWinner(title) {
    if (!title || !winnerPosterBox || !winnerPosterImg) return;
    if (posterCache.has(title)) {
      const cached = posterCache.get(title);
      if (cached) {
        winnerPosterImg.src = cached;
        winnerPosterImg.alt = title;
        winnerPosterBox.style.display = 'block';
      }
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(title)}`);
      if (!res.ok) return;
      const data = await res.json();
      const first = (data.results || []).find(r => r && r.poster);
      if (first && first.poster) {
        posterCache.set(title, first.poster);
        if (winnerTitle && winnerTitle.textContent === title) {
          winnerPosterImg.src = first.poster;
          winnerPosterImg.alt = title;
          winnerPosterBox.style.display = 'block';
        }
      }
    } catch (_) {}
  }

  let allRecs = [];
  let wheelCategory = 'all';
  let wheelSegments = [];
  let currentAngle = 0;
  let isSpinning = false;
  let spinHistory = [];
  const SLICE_COUNT = 12;

  const sliceColors = [
    '#C41E26', '#18181D', '#E52B34', '#222229',
    '#9E161D', '#151519', '#D62831', '#26262E',
    '#B51B22', '#1B1B21', '#E52B34', '#202026'
  ];

  function pickWheelSegments() {
    const pool = allRecs.filter(item => wheelCategory === 'all' || item.cat === wheelCategory);
    if (pool.length === 0) return;
    const copy = [...pool];
    const picked = [];
    for (let i = 0; i < SLICE_COUNT && copy.length > 0; i++) {
      const rIdx = Math.floor(Math.random() * copy.length);
      picked.push(copy.splice(rIdx, 1)[0]);
    }
    wheelSegments = picked;
    drawWheel(currentAngle);
  }

  function truncateLabel(str, maxLen = 19) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  function drawWheel(angle) {
    if (!wheelCtx || !wheelCanvas || wheelSegments.length === 0) return;
    const w = wheelCanvas.width;
    const h = wheelCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w / 2 - 12;
    const arc = (Math.PI * 2) / wheelSegments.length;

    wheelCtx.clearRect(0, 0, w, h);

    // Outer decorative metallic rim
    wheelCtx.save();
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#111114';
    wheelCtx.fill();
    wheelCtx.lineWidth = 4;
    wheelCtx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    wheelCtx.stroke();
    wheelCtx.restore();

    wheelSegments.forEach((seg, i) => {
      const startAngle = angle + i * arc;
      const endAngle = startAngle + arc;

      // Slice fill
      wheelCtx.beginPath();
      wheelCtx.moveTo(cx, cy);
      wheelCtx.arc(cx, cy, radius, startAngle, endAngle);
      wheelCtx.closePath();
      wheelCtx.fillStyle = sliceColors[i % sliceColors.length];
      wheelCtx.fill();
      wheelCtx.lineWidth = 1.5;
      wheelCtx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      wheelCtx.stroke();

      // Rim peg dot
      const pegX = cx + Math.cos(startAngle) * (radius - 6);
      const pegY = cy + Math.sin(startAngle) * (radius - 6);
      wheelCtx.beginPath();
      wheelCtx.arc(pegX, pegY, 3.5, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#FFD166';
      wheelCtx.fill();

      // Label
      wheelCtx.save();
      wheelCtx.translate(cx, cy);
      wheelCtx.rotate(startAngle + arc / 2);
      wheelCtx.textAlign = 'right';
      wheelCtx.textBaseline = 'middle';
      wheelCtx.fillStyle = '#FFFFFF';
      wheelCtx.font = 'bold 12.5px PingARLT, Segoe UI, sans-serif';
      wheelCtx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      wheelCtx.shadowBlur = 4;
      wheelCtx.fillText(truncateLabel(seg.title, 18), radius - 18, 0);
      wheelCtx.restore();
    });
  }

  function getSelectedSegmentIndex(angle) {
    const count = wheelSegments.length;
    if (count === 0) return 0;
    const arc = (Math.PI * 2) / count;
    // Top pointer sits at -Math.PI / 2 (or 1.5 * PI)
    const pointerAngle = (Math.PI * 1.5 - (angle % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
    return Math.floor(pointerAngle / arc) % count;
  }

  function spinTheWheel() {
    if (isSpinning || wheelSegments.length === 0) return;
    isSpinning = true;
    sound.ensureContext();

    if (spinWheelBtn) spinWheelBtn.disabled = true;
    if (wheelCenterSpinBtn) wheelCenterSpinBtn.disabled = true;
    if (winnerStatusPill) winnerStatusPill.textContent = 'العجلة تدور الآن...';
    if (winnerCard) winnerCard.classList.remove('winner-flash');

    const startAngle = currentAngle;
    const extraSpins = (6 + Math.random() * 4) * Math.PI * 2;
    const randomOffset = Math.random() * Math.PI * 2;
    const targetDelta = extraSpins + randomOffset;
    const duration = 5200;
    const startTime = performance.now();
    let lastSliceIdx = getSelectedSegmentIndex(startAngle);

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic/quintic ease-out for dramatic slowdown
      const easeOut = 1 - Math.pow(1 - t, 4);
      currentAngle = startAngle + targetDelta * easeOut;

      drawWheel(currentAngle);

      const curIdx = getSelectedSegmentIndex(currentAngle);
      if (curIdx !== lastSliceIdx) {
        lastSliceIdx = curIdx;
        const speedRatio = 1 - t;
        sound.playTick(speedRatio);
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
        displayWinner(winner);
        sound.playWinFanfare();
        launchConfetti();
      }
    }

    requestAnimationFrame(animate);
  }

  function displayWinner(item) {
    if (!item) return;
    if (winnerStatusPill) winnerStatusPill.textContent = `اختيار سهرة اليوم • ${item.catAr}`;
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${item.rating}`;
    if (winnerTitle) winnerTitle.textContent = item.title;
    if (winnerMeta) winnerMeta.textContent = `${item.catAr} • ${item.genre} • ${item.year} • #${item.id}`;
    if (winnerNote) winnerNote.textContent = item.note;
    if (winnerPosterBox) winnerPosterBox.style.display = 'none';
    fetchLivePosterForWinner(item.title);
    if (winnerCard) {
      winnerCard.classList.remove('winner-flash');
      void winnerCard.offsetWidth;
      winnerCard.classList.add('winner-flash');
    }

    // Add to history (max 8)
    spinHistory = [item, ...spinHistory.filter(h => h.id !== item.id)].slice(0, 8);
    if (historyCount) historyCount.textContent = `${spinHistory.length} ترشيح`;
    if (historyChips) {
      historyChips.innerHTML = spinHistory.map(h => `
        <span class="history-chip">${h.title} <small>(${h.catAr})</small></span>
      `).join('');
    }
  }

  if (spinWheelBtn) spinWheelBtn.addEventListener('click', spinTheWheel);
  if (wheelCenterSpinBtn) wheelCenterSpinBtn.addEventListener('click', spinTheWheel);
  if (shuffleWheelBtn) {
    shuffleWheelBtn.addEventListener('click', () => {
      if (isSpinning) return;
      sound.playClick();
      pickWheelSegments();
    });
  }

  wheelCatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (isSpinning) return;
      sound.playClick();
      wheelCatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      wheelCategory = btn.getAttribute('data-wheel-cat') || 'all';
      pickWheelSegments();
    });
  });

  // =========================================================================
  // 4. LONG-FORM BLOG ARTICLES & READER MODAL
  // =========================================================================
  const blogGrid = document.getElementById('blogGrid');
  const blogTabs = document.querySelectorAll('.blog-tab');
  const blogModal = document.getElementById('blogModal');
  const blogModalClose = document.getElementById('blogModalClose');
  let blogPosts = [];
  let activeBlogCat = 'all';

  function openBlogArticle(post) {
    if (!blogModal || !post) return;
    sound.playClick();
    document.getElementById('blogModalCover').src = post.cover;
    document.getElementById('blogModalCover').alt = post.title;
    document.getElementById('blogModalCat').textContent = post.categoryLabel || '';
    document.getElementById('blogModalReadTime').textContent = post.readTime || '';
    document.getElementById('blogModalRating').textContent = `★ ${post.rating || '8.5'} • ${post.year || ''}`;
    document.getElementById('blogModalTitle').textContent = post.title;
    document.getElementById('blogModalExcerpt').textContent = post.excerpt;

    const contentEl = document.getElementById('blogModalContent');
    contentEl.innerHTML = (post.sections || []).map(sec => `
      <h3>${sec.heading}</h3>
      ${(sec.paragraphs || []).map(p => `<p>${p}</p>`).join('')}
    `).join('');

    const picksEl = document.getElementById('blogModalPicks');
    if (Array.isArray(post.quickPicks) && post.quickPicks.length > 0) {
      picksEl.style.display = 'block';
      picksEl.innerHTML = `<strong>أعمال مشابهة نرشحها لك أيضاً:</strong> ${post.quickPicks.join(' • ')}`;
    } else {
      picksEl.style.display = 'none';
    }

    blogModal.classList.add('open');
    blogModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeBlogModal() {
    if (!blogModal) return;
    blogModal.classList.remove('open');
    blogModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (blogModalClose) blogModalClose.addEventListener('click', closeBlogModal);
  if (blogModal) {
    blogModal.addEventListener('click', e => {
      if (e.target === blogModal) closeBlogModal();
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && blogModal && blogModal.classList.contains('open')) {
      closeBlogModal();
    }
  });

  function renderBlogGrid() {
    if (!blogGrid) return;
    const list = blogPosts.filter(p => activeBlogCat === 'all' || p.category === activeBlogCat);
    blogGrid.innerHTML = list.map(post => `
      <article class="blog-card">
        <div class="blog-card-media">
          <img src="${post.cover}" alt="${post.title}" loading="lazy">
          <span class="blog-card-cat">${post.categoryLabel}</span>
        </div>
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span>${post.readTime}</span>
            <span>★ ${post.rating}</span>
          </div>
          <h3 class="blog-card-title">${post.title}</h3>
          <p class="blog-card-excerpt">${post.excerpt}</p>
          <button type="button" class="blog-read-btn" data-post-id="${post.id}">اقرأ المقال كاملاً ←</button>
        </div>
      </article>
    `).join('');

    blogGrid.querySelectorAll('.blog-read-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = blogPosts.find(p => p.id === btn.getAttribute('data-post-id'));
        if (found) openBlogArticle(found);
      });
    });
  }

  fetch('blog_data.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      if (Array.isArray(data)) {
        blogPosts = data;
        renderBlogGrid();
      }
    })
    .catch(() => {});

  blogTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sound.playClick();
      blogTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeBlogCat = tab.getAttribute('data-blog-cat') || 'all';
      renderBlogGrid();
    });
  });

  // =========================================================================
  // 5. 800 RECOMMENDATIONS ENCYCLOPEDIA
  // =========================================================================
  const recsGrid = document.getElementById('recsGrid');
  const recsStatusBar = document.getElementById('recsStatusBar');
  const recsSearchInput = document.getElementById('recsSearchInput');
  const recsLoadMoreBtn = document.getElementById('recsLoadMoreBtn');
  const recsPills = document.querySelectorAll('.recs-pill');

  let activeRecCat = 'all';
  let recSearchQuery = '';
  let recDisplayLimit = 24;

  function getFilteredRecs() {
    return allRecs.filter(item => {
      const catOk = activeRecCat === 'all' || item.cat === activeRecCat;
      if (!catOk) return false;
      if (!recSearchQuery) return true;
      const q = recSearchQuery.toLowerCase();
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.genre || '').toLowerCase().includes(q) ||
        String(item.year || '').includes(q)
      );
    });
  }

  function renderRecs() {
    if (!recsGrid) return;
    const filtered = getFilteredRecs();
    const visible = filtered.slice(0, recDisplayLimit);

    if (recsStatusBar) {
      recsStatusBar.textContent = `عرض ${visible.length} من أصل ${filtered.length} عمل مرشح (الموسوعة الكاملة: ${allRecs.length} عمل)`;
    }

    if (visible.length === 0) {
      recsGrid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding:32px; color:var(--text-muted);">لا توجد نتائج مطابقة لهذا البحث.</div>`;
    } else {
      recsGrid.innerHTML = visible.map(item => `
        <div class="rec-item-card">
          <div class="rec-item-top">
            <span class="rec-cat-tag">#${item.id} • ${item.catAr}</span>
            <span class="rec-rating-tag">★ ${item.rating}</span>
          </div>
          <h3 class="rec-item-title">${item.title}</h3>
          <p class="rec-item-note">${item.note}</p>
        </div>
      `).join('');
    }

    if (recsLoadMoreBtn) {
      recsLoadMoreBtn.style.display = visible.length < filtered.length ? 'inline-flex' : 'none';
    }
  }

  fetch('recommendations_800.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      if (Array.isArray(data)) {
        allRecs = data;
        pickWheelSegments();
        renderRecs();
      }
    })
    .catch(() => {});

  recsPills.forEach(pill => {
    pill.addEventListener('click', () => {
      sound.playClick();
      recsPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeRecCat = pill.getAttribute('data-recs-cat') || 'all';
      recDisplayLimit = 24;
      renderRecs();
    });
  });

  if (recsSearchInput) {
    recsSearchInput.addEventListener('input', e => {
      recSearchQuery = (e.target.value || '').trim();
      recDisplayLimit = 24;
      renderRecs();
    });
  }

  if (recsLoadMoreBtn) {
    recsLoadMoreBtn.addEventListener('click', () => {
      sound.playClick();
      recDisplayLimit += 24;
      renderRecs();
    });
  }

  // Mobile rule: hide Windows PC buttons on phones
  function applyMobileRules() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || (window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
    document.querySelectorAll('.btn-pc').forEach(btn => {
      btn.style.display = isMobile ? 'none' : '';
    });
  }
  applyMobileRules();
  window.addEventListener('resize', applyMobileRules);
});
