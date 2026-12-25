/**
 * Cinema Fox Official Site Script
 * Live Server Search (cinemafox-api.vercel.app), Catalog Filtering & Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = 'https://cinemafox-api.vercel.app';

  // 0. Sticky Glass Header on Scroll
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const onScroll = () => {
      siteHeader.classList.toggle('scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 1. FAQ Accordion Toggle
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const toggleIcon = item.querySelector('.faq-toggle-icon');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        const icon = otherItem.querySelector('.faq-toggle-icon');
        if (icon) icon.textContent = '+';
      });
      if (!isActive) {
        item.classList.add('active');
        if (toggleIcon) toggleIcon.textContent = '−';
      }
    });
  });

  // 2. Dynamic Catalog + Live Server Search (cinemafox-api.vercel.app/api/search)
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogSearch = document.getElementById('catalogSearch');
  const liveSearchStatus = document.getElementById('liveSearchStatus');
  const tabs = document.querySelectorAll('.tab-link');

  let catalogItems = [];
  let activeCategory = 'all';
  let searchQuery = '';
  let searchDebounceTimer = null;
  let activeAbortController = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setStatus(html, visible = true) {
    if (!liveSearchStatus) return;
    liveSearchStatus.style.display = visible ? 'flex' : 'none';
    liveSearchStatus.innerHTML = html;
  }

  function renderCards(items, isLive = false) {
    if (!catalogGrid) return;

    if (!items || items.length === 0) {
      catalogGrid.innerHTML = `
        <div class="catalog-empty-state">
          لم يتم العثور على نتائج مطابقة — جرّب كتابة الاسم بالإنجليزية أو العربية (مثلاً: Batman، Dexter، Naruto).
        </div>`;
      return;
    }

    catalogGrid.innerHTML = items.map(item => {
      const title = escapeHtml(item.title || item.titleEn || item.titleAr || 'Cinema Fox');
      const arSub = item.titleAr && item.titleAr !== title ? `${escapeHtml(item.titleAr)} • ` : '';
      const typeLabel = item.type || (item.isSeries ? 'مسلسل' : 'فيلم');
      const year = escapeHtml(item.releaseYear || item.year || '2026');
      const ratingNum = Number(item.rating);
      const rating = !isNaN(ratingNum) && ratingNum > 0 ? ratingNum.toFixed(1) : '8.0';
      const poster = item.poster || item.cover || 'assets/images/logo.png';
      const liveTag = isLive ? '<span class="poster-live-pill">متوفر بالتطبيق</span>' : '';

      return `
        <a href="#download" class="poster-card poster-card-link" title="شاهد ${title} داخل تطبيق سينما فوكس">
          <div class="poster-image-wrap">
            <img src="${poster}" alt="${title}" class="poster-img" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='assets/images/logo.png';">
            <span class="poster-rating-badge">★ ${rating}</span>
            ${liveTag}
          </div>
          <div class="poster-details">
            <h3 class="poster-title">${title}</h3>
            <span class="poster-meta">${arSub}${escapeHtml(typeLabel)} • ${year}</span>
          </div>
        </a>`;
    }).join('');
  }

  function renderLocalCatalog() {
    if (catalogItems.length === 0) return;
    setStatus('', false);
    const filtered = catalogItems.filter(item => activeCategory === 'all' || item.cat === activeCategory);
    renderCards(filtered.slice(0, 12), false);
  }

  async function runLiveServerSearch(query) {
    if (!query || query.length < 2) {
      renderLocalCatalog();
      return;
    }

    if (activeAbortController) {
      activeAbortController.abort();
    }
    activeAbortController = new AbortController();

    setStatus(`<span class="search-spinner"></span> جاري البحث المباشر في سيرفر سينما فوكس عن «<strong>${escapeHtml(query)}</strong>»...`, true);

    try {
      const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`, {
        signal: activeAbortController.signal
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const results = Array.isArray(data.results) ? data.results.filter(r => r && r.poster) : [];

      if (results.length > 0) {
        setStatus(
          `<span class="live-badge-ok">● بحث مباشر من سيرفرنا</span> <span>تم العثور على <strong>${results.length}</strong> عمل لـ «${escapeHtml(query)}» — اضغط على أي عمل لتحميل التطبيق ومشاهدته</span>`,
          true
        );
        renderCards(results.slice(0, 18), true);
      } else {
        // Fallback to local filter if API returned 0
        const qLower = query.toLowerCase();
        const localFallback = catalogItems.filter(item =>
          (item.titleEn || '').toLowerCase().includes(qLower) ||
          (item.titleAr || '').toLowerCase().includes(qLower)
        );
        setStatus(`نتائج البحث عن «${escapeHtml(query)}» (${localFallback.length})`, true);
        renderCards(localFallback.slice(0, 12), false);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      // Seamless local fallback if user is offline
      const qLower = query.toLowerCase();
      const localFallback = catalogItems.filter(item =>
        (item.titleEn || '').toLowerCase().includes(qLower) ||
        (item.titleAr || '').toLowerCase().includes(qLower)
      );
      setStatus(`تعذر الاتصال بالسيرفر حالياً — عرض النتائج المحلية (${localFallback.length})`, true);
      renderCards(localFallback.slice(0, 12), false);
    }
  }

  fetch('titles_data.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        catalogItems = data;
        if (!searchQuery) renderLocalCatalog();
      }
    })
    .catch(() => {});

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.getAttribute('data-tab') || 'all';
      if (catalogSearch && catalogSearch.value.trim()) {
        catalogSearch.value = '';
        searchQuery = '';
      }
      renderLocalCatalog();
    });
  });

  if (catalogSearch) {
    catalogSearch.addEventListener('input', e => {
      searchQuery = (e.target.value || '').trim();
      clearTimeout(searchDebounceTimer);
      if (!searchQuery) {
        if (activeAbortController) activeAbortController.abort();
        renderLocalCatalog();
        return;
      }
      searchDebounceTimer = setTimeout(() => {
        runLiveServerSearch(searchQuery);
      }, 340);
    });

    catalogSearch.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(searchDebounceTimer);
        searchQuery = (catalogSearch.value || '').trim();
        runLiveServerSearch(searchQuery);
      }
    });
  }

  // 3. Smooth Cinematic Scroll Reveal for Sections
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('section-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  const sectionsToReveal = document.querySelectorAll('section:not(.hero-section):not(.update-notice-section), .final-cta-section');
  sectionsToReveal.forEach(sec => {
    sec.style.opacity = '0';
    sec.style.transform = 'translateY(28px)';
    sec.style.transition = 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
    revealObserver.observe(sec);
  });

  // 4. Dynamic Mobile Optimization (Hide Windows PC buttons on mobile)
  function applyMobileRules() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || (window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0));

    document.querySelectorAll('.btn-pc, .btn-pc-download').forEach(btn => {
      btn.style.display = isMobile ? 'none' : '';
    });
  }
  applyMobileRules();
  window.addEventListener('resize', applyMobileRules);
});
