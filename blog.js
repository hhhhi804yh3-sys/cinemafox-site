/**
 * Cinema Fox — "ماذا نشاهد اليوم؟"
 * American Hollywood Movies ONLY • Endless Live Diversity via cinemafox-api.vercel.app
 * Auto-Spinning XL Wheel + Fun Upbeat Music & SFX + Real Poster, Rating & Arabic Story
 */

document.addEventListener('DOMContentLoaded', () => {
  const CINEMAFOX_API = 'https://cinemafox-api.vercel.app';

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
  // 3. ENDLESS AMERICAN HOLLYWOOD MOVIES ENGINE (Via cinemafox-api.vercel.app)
  // =========================================================================
  const HOLLYWOOD_QUERIES = [
    // Major Hollywood Actors & Actresses (guaranteed US English filmographies)
    'Leonardo DiCaprio', 'Tom Cruise', 'Brad Pitt', 'Denzel Washington', 'Keanu Reeves',
    'Robert De Niro', 'Al Pacino', 'Johnny Depp', 'Will Smith', 'Matt Damon',
    'Christian Bale', 'Ryan Gosling', 'Jake Gyllenhaal', 'Scarlett Johansson', 'Tom Hanks',
    'Morgan Freeman', 'Samuel L Jackson', 'Robert Downey Jr', 'Chris Hemsworth', 'Chris Evans',
    'Hugh Jackman', 'Ryan Reynolds', 'Dwayne Johnson', 'Jason Statham', 'Vin Diesel',
    'Nicolas Cage', 'Liam Neeson', 'Harrison Ford', 'Arnold Schwarzenegger', 'Sylvester Stallone',
    'Bruce Willis', 'Mel Gibson', 'Russell Crowe', 'Joaquin Phoenix', 'Matthew McConaughey',
    'Ben Affleck', 'Mark Wahlberg', 'George Clooney', 'Edward Norton', 'Ethan Hawke',
    'Daniel Craig', 'Cillian Murphy', 'Timothee Chalamet', 'Margot Robbie', 'Emma Stone',
    'Jennifer Lawrence', 'Natalie Portman', 'Anne Hathaway', 'Angelina Jolie', 'Charlize Theron',
    'Emily Blunt', 'Florence Pugh', 'Meryl Streep', 'Sandra Bullock', 'Julia Roberts',
    'Nicole Kidman', 'Cate Blanchett', 'Adam Sandler', 'Jim Carrey', 'Steve Carell',
    'Ben Stiller', 'Owen Wilson', 'Will Ferrell', 'Jack Black', 'Eddie Murphy',
    'Kevin Hart', 'Seth Rogen', 'Jonah Hill', 'Bradley Cooper', 'Channing Tatum',
    'Chris Pratt', 'Tom Holland', 'Andrew Garfield', 'Robert Pattinson', 'Henry Cavill',
    'Pedro Pascal', 'Oscar Isaac', 'Adam Driver', 'Austin Butler', 'Glen Powell',
    'Michael B Jordan', 'Jamie Foxx', 'Idris Elba', 'Anthony Hopkins', 'Clint Eastwood',
    'Jack Nicholson', 'Robin Williams', 'Dustin Hoffman', 'Gene Hackman', 'Kevin Costner',
    'Kurt Russell', 'Jeff Bridges', 'Willem Dafoe', 'Gary Oldman', 'Colin Farrell',
    'Ewan McGregor', 'Jude Law', 'Benedict Cumberbatch', 'Tom Hardy', 'Jason Momoa',
    'Gerard Butler', 'Antonio Banderas', 'Javier Bardem', 'Benicio del Toro', 'Viggo Mortensen',
    'John Travolta', 'Sean Penn', 'Woody Harrelson', 'Josh Brolin', 'Paul Rudd',
    'Jeremy Renner', 'Mark Ruffalo', 'Bryan Cranston', 'Aaron Paul', 'Bob Odenkirk',
    'Giancarlo Esposito', 'Mahershala Ali', 'Daniel Kaluuya', 'LaKeith Stanfield', 'John David Washington',
    'Tim Robbins', 'Bill Murray', 'Chevy Chase', 'Gene Wilder', 'John Goodman',
    'Tommy Lee Jones', 'Kevin Bacon', 'Val Kilmer', 'Michael Keaton', 'Alec Baldwin',
    'Kirsten Dunst', 'Amy Adams', 'Jessica Chastain', 'Viola Davis', 'Octavia Spencer',
    'Reese Witherspoon', 'Rachel McAdams', 'Halle Berry', 'Salma Hayek', 'Cameron Diaz',
    'Drew Barrymore', 'Kate Winslet', 'Anya Taylor-Joy', 'Sydney Sweeney', 'Jenna Ortega',
    'Michelle Pfeiffer', 'Sigourney Weaver', 'Jamie Lee Curtis', 'Jodie Foster', 'Winona Ryder',

    // Major Hollywood Directors
    'Christopher Nolan', 'Quentin Tarantino', 'Martin Scorsese', 'Steven Spielberg', 'Ridley Scott',
    'James Cameron', 'Denis Villeneuve', 'David Fincher', 'Tim Burton', 'Guy Ritchie',
    'Zack Snyder', 'Michael Bay', 'Francis Ford Coppola', 'Stanley Kubrick', 'Alfred Hitchcock',
    'Wes Anderson', 'Jordan Peele', 'Ari Aster', 'Robert Eggers', 'Damien Chazelle',
    'James Wan', 'Sam Raimi', 'Peter Jackson', 'George Lucas', 'Matt Reeves',
    'Todd Phillips', 'Antoine Fuqua', 'Chad Stahelski', 'Matthew Vaughn', 'Edgar Wright',
    'Ron Howard', 'Robert Zemeckis', 'Brian De Palma', 'Oliver Stone', 'Tony Scott',
    'Michael Mann', 'Paul Thomas Anderson', 'Darren Aronofsky', 'spike lee', 'Clint Eastwood',
    'Guillermo del Toro', 'M Night Shyamalan', 'Joss Whedon', 'Russo Brothers', 'Shawn Levy',

    // Iconic US Franchises & Hollywood Themes
    'Batman', 'Mission Impossible', 'Fast and Furious', 'James Bond', 'Marvel',
    'Jurassic Park', 'Terminator', 'Alien', 'Predator', 'Rambo',
    'Rocky', 'Die Hard', 'Bourne', 'John Wick', 'Matrix',
    'Transformers', 'Star Wars', 'Indiana Jones', 'Pirates of the Caribbean', 'Lord of the Rings',
    'Harry Potter', 'Avengers', 'Spider-Man', 'X-Men', 'Deadpool',
    'Superman', 'Joker', 'Conjuring', 'Insidious', 'Scream',
    'Halloween', 'Saw', 'Final Destination', 'Quiet Place', 'Hunger Games',
    'Maze Runner', 'Oceans Eleven', 'Godfather', 'Scarface', 'Goodfellas',
    'American', 'Hollywood', 'New York', 'Los Angeles', 'Texas',
    'California', 'Chicago', 'Miami', 'Las Vegas', 'Wall Street',
    'FBI', 'CIA', 'SWAT', 'Navy SEAL', 'Sheriff',
    'Cowboy', 'Pentagon', 'White House', 'NASA', 'Apollo',
    'Sniper', 'Assassin', 'Hitman', 'Gangster', 'Mafia',
    'Cartel', 'Heist', 'Detective', 'Vengeance', 'Redemption',
    'Outlaw', 'Bounty Hunter', 'Vegas', 'Manhattan', 'Brooklyn',
    'Boston', 'Detroit', 'Atlanta', 'Seattle', 'Alaska',
    'Gladiator', 'Troy', 'Spartan', 'Braveheart', 'Patriot',
    'Top Gun', 'Creed', 'Equalizer', 'Taken', 'Sicario',
    'Dune', 'Blade Runner', 'Mad Max', 'Fury Road', 'Interstellar',
    'Oppenheimer', 'Inception', 'Shutter Island', 'Prisoners', 'Nightcrawler',
    'Zodiac', 'Gone Girl', 'Fight Club', 'Se7en', 'Prestige',
    'Memento', 'Tenet', 'Dunkirk', '1917', 'Hacksaw Ridge',
    'Saving Private Ryan', 'Fury', 'Inglourious Basterds', 'Django', 'Hateful Eight',
    'Pulp Fiction', 'Kill Bill', 'Reservoir Dogs', 'No Country for Old Men', 'There Will Be Blood',
    'Knives Out', 'Baby Driver', 'Drive', 'Heat', 'Collateral',
    'Casino', 'Irishman', 'Departed', 'Aviator', 'Wolf of Wall Street',
    'Forrest Gump', 'Shawshank', 'Green Mile', 'Cast Away', 'Truman Show',
    'Eternal Sunshine', 'Good Will Hunting', 'Dead Poets Society', 'Beautiful Mind', 'Whiplash',
    'La La Land', 'Social Network', 'Moneyball', 'Big Short', 'Ford v Ferrari',
    'Martian', 'Arrival', 'Gravity', 'Edge of Tomorrow', 'Ex Machina',
    'Get Out', 'Us', 'Nope', 'Hereditary', 'Midsommar',
    'It', 'Shining', 'Exorcist', 'Jaws', 'Thing'
  ];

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

  const BANNED_GENRES_RE = /\b(documentary|animation|anime|news|talk-show|reality-tv|short|adult|erotic|biography\s*short)\b/i;
  const BANNED_TITLE_RE = /\b(season|s0\d|episode|anime|bollywood|hindi|tamil|telugu|malayalam|punjabi|korean|kdrama|cdrama|turkish|arabic|dubbed|subbed|porn|xxx|erotic|nude|sexology|sex|shit|fuck|stripper|playboy|lust|lesbian|bhabhi|making of|behind the scenes|documentary|trailer|blooper|interview|featurette|tribute|special|live at|concert|stand-up|comedy special)\b/i;
  const NON_LATIN_RE = /[^\u0000-\u024F\u2000-\u206F]/;

  const poolMap = new Map();
  let poolArray = [];
  const usedQueryIdx = new Set();
  const detailCache = new Map();
  const storyArCache = new Map();

  function normalizeKey(title) {
    return String(title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function translateGenreString(genreStr) {
    if (!genreStr) return 'سينما هوليوود';
    const parts = String(genreStr)
      .split(/[,•|\/]+/)
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return 'سينما هوليوود';
    return parts
      .slice(0, 3)
      .map(g => GENRE_AR_MAP[g] || g)
      .join(' • ');
  }

  function isPureHollywoodMovie(item) {
    if (!item || !item.title) return false;
    // STRICTLY MOVIES ONLY — zero series!
    if (item.isSeries === true) return false;
    if (!item.poster) return false;
    if (NON_LATIN_RE.test(item.title)) return false;
    if (BANNED_TITLE_RE.test(item.title)) return false;
    if (BANNED_GENRES_RE.test(item.genre || '')) return false;
    const yr = parseInt(item.releaseYear || item.year || '0', 10);
    if (yr > 0 && yr < 1975) return false;
    const rt = Number(item.rating) || 0;
    if (rt > 0 && rt < 5.8) return false;
    return true;
  }

  function addMovieToPool(item) {
    if (!isPureHollywoodMovie(item)) return;
    const key = normalizeKey(item.title);
    if (!key || poolMap.has(key)) return;
    poolMap.set(key, item);
    poolArray.push(item);
  }

  async function harvestHollywoodQueries(batchSize = 5) {
    const tasks = [];
    for (let i = 0; i < batchSize; i++) {
      if (usedQueryIdx.size >= HOLLYWOOD_QUERIES.length) usedQueryIdx.clear();
      let idx = Math.floor(Math.random() * HOLLYWOOD_QUERIES.length);
      let guard = 0;
      while (usedQueryIdx.has(idx) && guard < 40) {
        idx = (idx + 1) % HOLLYWOOD_QUERIES.length;
        guard++;
      }
      usedQueryIdx.add(idx);
      const q = HOLLYWOOD_QUERIES[idx];

      tasks.push(
        fetch(`${CINEMAFOX_API}/api/search?q=${encodeURIComponent(q)}`)
          .then(r => (r.ok ? r.json() : null))
          .then(d => {
            if (d && Array.isArray(d.results)) {
              d.results.forEach(addMovieToPool);
            }
          })
          .catch(() => {})
      );
    }
    await Promise.all(tasks);
  }

  async function harvestSimilarMovies(subjectId) {
    if (!subjectId) return;
    try {
      const res = await fetch(`${CINEMAFOX_API}/api/similar?subjectId=${encodeURIComponent(subjectId)}`);
      if (!res.ok) return;
      const d = await res.json();
      const list = d.results || d.items || d.data || [];
      if (Array.isArray(list)) {
        list.forEach(addMovieToPool);
      }
    } catch (_) {}
  }

  async function fetchMovieDetail(movie) {
    if (!movie) return movie;
    let sid = movie.subjectId || '';
    let dPath = movie.detailPath || '';
    if (!sid && movie.title) {
      try {
        const sRes = await fetch(`${CINEMAFOX_API}/api/search?q=${encodeURIComponent(movie.title)}`);
        if (sRes.ok) {
          const sJson = await sRes.json();
          const match = (sJson.results || []).find(r => r && !r.isSeries && r.subjectId);
          if (match) {
            sid = match.subjectId;
            dPath = match.detailPath || '';
            movie.subjectId = sid;
            movie.poster = match.poster || movie.poster;
            movie.backdrop = match.backdrop || movie.backdrop;
            movie.releaseYear = match.releaseYear || movie.releaseYear;
            movie.rating = match.rating || movie.rating;
            movie.genre = match.genre || movie.genre;
          }
        }
      } catch (_) {}
    }
    if (!sid) return movie;
    if (detailCache.has(sid)) return detailCache.get(sid);
    try {
      const res = await fetch(
        `${CINEMAFOX_API}/api/detail?subjectId=${encodeURIComponent(sid)}&detailPath=${encodeURIComponent(dPath)}`
      );
      if (res.ok) {
        const j = await res.json();
        if (j && j.data) {
          const merged = {
            ...movie,
            ...j.data,
            poster: j.data.poster || movie.poster,
            backdrop: j.data.backdrop || movie.backdrop || j.data.poster
          };
          detailCache.set(sid, merged);
          return merged;
        }
      }
    } catch (_) {}
    return movie;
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
  // 4. GIANT 16-SLICE AUTO-SPINNING WHEEL (Zero Repetition Across Spins)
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

    // Exclude movies already placed on the previous wheel or won recently
    const prevTitles = new Set(wheelSegments.map(s => normalizeKey(s.title)));
    let candidates = poolArray.filter(m => {
      const k = normalizeKey(m.title);
      return !shownHistory.has(k) && !prevTitles.has(k);
    });
    if (candidates.length < SLICE_COUNT) {
      candidates = poolArray.filter(m => !shownHistory.has(normalizeKey(m.title)));
    }
    if (candidates.length < SLICE_COUNT) {
      shownHistory.clear();
      candidates = poolArray;
    }

    // Fisher-Yates shuffle sample of 16 completely fresh movies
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
    shownHistory.add(normalizeKey(movie.title));

    const poster = movie.poster || 'assets/images/poster_interstellar_hd.jpg';
    const backdrop = movie.backdrop || poster;
    const year = movie.releaseYear || movie.year || '2024';
    const ratingVal = Number(movie.rating);
    const ratingStr = !isNaN(ratingVal) && ratingVal > 0 ? ratingVal.toFixed(1) : '7.8';
    const genreAr = translateGenreString(movie.genre);

    if (winnerStatusPill) winnerStatusPill.textContent = 'فيلم أمريكي';
    if (winnerYearPill) winnerYearPill.textContent = year;
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${ratingStr}`;
    if (winnerTitle) winnerTitle.textContent = movie.title;
    if (winnerMeta) winnerMeta.textContent = `${genreAr} • ${year}`;
    if (winnerPosterImg) {
      winnerPosterImg.onerror = () => {
        winnerPosterImg.onerror = null;
        winnerPosterImg.src = 'assets/images/poster_interstellar_hd.jpg';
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

    const details = await fetchMovieDetail(movie);
    if (token !== activeWinnerToken || !details) return;

    const finalPoster = details.poster || poster;
    const finalBackdrop = details.backdrop || finalPoster;
    const finalYear = details.releaseYear || year;
    const finalRating = Number(details.rating);
    const finalRatingStr = !isNaN(finalRating) && finalRating > 0 ? finalRating.toFixed(1) : ratingStr;
    const finalGenreAr = translateGenreString(details.genre || movie.genre);

    if (winnerYearPill) winnerYearPill.textContent = finalYear;
    if (winnerRatingPill) winnerRatingPill.textContent = `★ ${finalRatingStr}`;
    if (winnerTitle) winnerTitle.textContent = details.title || movie.title;
    if (winnerMeta) winnerMeta.textContent = `${finalGenreAr} • ${finalYear}`;
    if (winnerPosterImg && finalPoster) winnerPosterImg.src = finalPoster;
    if (stageBackdrop && finalBackdrop) stageBackdrop.style.backgroundImage = `url('${finalBackdrop}')`;

    const rawSynopsis = (details.synopsis || '').trim();
    if (rawSynopsis) {
      const arStory = await translateStoryToArabic(rawSynopsis);
      if (token === activeWinnerToken && winnerStory) {
        winnerStory.textContent = arStory;
      }
    } else if (winnerStory) {
      winnerStory.textContent = `فيلم أمريكي من تصنيف ${finalGenreAr} (${finalYear}) — خيار رائع لسهرة الليلة على سينما فوكس.`;
    }

    // Continuously expand pool with fresh random Hollywood queries + similar US movies
    harvestSimilarMovies(details.subjectId);
    harvestHollywoodQueries(3);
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
  // 5. STARTUP: DRAW WHEEL AT 0ms INSTANTLY, THEN HARVEST HOLLYWOOD LIVE!
  // =========================================================================
  const INSTANT_SEED_TITLES = [
    'The Dark Knight', 'Inception', 'Interstellar', 'Oppenheimer',
    'Gladiator', 'Django Unchained', 'Shutter Island', 'The Departed',
    'The Wolf of Wall Street', 'Fight Club', 'Se7en', 'The Matrix',
    'Mad Max: Fury Road', 'John Wick', 'Top Gun: Maverick', 'Prisoners'
  ];

  // Draw the full 16-slice wheel synchronously at 0ms so it is NEVER blank!
  wheelSegments = INSTANT_SEED_TITLES.map(t => ({
    title: t,
    releaseYear: '2024',
    rating: 8.5,
    genre: 'Action,Drama',
    poster: 'assets/images/poster_interstellar_hd.jpg',
    isSeries: false
  }));
  drawWheel(currentAngle);

  async function initHollywoodWheel() {
    // Wait up to 900ms for the first live batch, then spin immediately with fresh movies
    await Promise.race([
      harvestHollywoodQueries(6),
      new Promise(r => setTimeout(r, 900))
    ]);

    if (poolArray.length >= SLICE_COUNT) {
      pickFreshWheelSegments();
    }
    spinTheWheel(false);

    // Keep harvesting more random Hollywood batches continuously in background
    harvestHollywoodQueries(6).then(() => {
      if (!isSpinning && poolArray.length >= SLICE_COUNT && shownHistory.size === 0) {
        pickFreshWheelSegments();
      }
    });
    setTimeout(() => harvestHollywoodQueries(6), 3000);
    setTimeout(() => harvestHollywoodQueries(6), 7000);
    setTimeout(() => harvestHollywoodQueries(6), 13000);
  }

  initHollywoodWheel();
});
