/**
 * Cinema Fox Official Site Script
 * Animations, Catalog Filtering & Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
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

  // 2. Dynamic Catalog Loading, Tabs & Search (from titles_data.json)
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogSearch = document.getElementById('catalogSearch');
  const tabs = document.querySelectorAll('.tab-link');
  const fallbackPosters = [
    'assets/images/poster_dexter_hd.jpg',
    'assets/images/poster_breaking_bad_hd.jpg',
    'assets/images/poster_got_hd.jpg',
    'assets/images/poster_oppenheimer_hd.jpg',
    'assets/images/poster_interstellar_hd.jpg',
    'assets/images/poster_aot_hd.jpg'
  ];

  let catalogItems = [];
  let activeCategory = 'all';
  let searchQuery = '';

  function renderCatalog() {
    if (!catalogGrid || catalogItems.length === 0) return;

    const filtered = catalogItems.filter(item => {
      const catMatch = activeCategory === 'all' || item.cat === activeCategory;
      if (!catMatch) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        (item.titleEn || '').toLowerCase().includes(q) ||
        (item.titleAr || '').toLowerCase().includes(q) ||
        (item.type || '').toLowerCase().includes(q)
      );
    });

    const visible = filtered.slice(0, 12);
    if (visible.length === 0) {
      catalogGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 36px; color: var(--text-muted);">
          لم يتم العثور على نتائج مطابقة — جرّب البحث باسم آخر داخل تطبيق سينما فوكس.
        </div>`;
      return;
    }

    catalogGrid.innerHTML = visible.map((item, idx) => {
      const fallback = fallbackPosters[idx % fallbackPosters.length];
      const title = item.titleEn || item.titleAr || 'Cinema Fox';
      const subTitle = item.titleAr && item.titleAr !== item.titleEn ? `${item.titleAr} • ` : '';
      return `
        <div class="poster-card">
          <div class="poster-image-wrap">
            <img src="${item.cover}" alt="${title}" class="poster-img" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';">
            <span class="poster-rating-badge">★ ${item.rating || '8.5'}</span>
          </div>
          <div class="poster-details">
            <h3 class="poster-title">${title}</h3>
            <span class="poster-meta">${subTitle}${item.type || 'عمل'} • ${item.year || '2025'}</span>
          </div>
        </div>`;
    }).join('');
  }

  fetch('titles_data.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        catalogItems = data;
        renderCatalog();
      }
    })
    .catch(() => {});

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.getAttribute('data-tab') || 'all';
      renderCatalog();
    });
  });

  if (catalogSearch) {
    catalogSearch.addEventListener('input', e => {
      searchQuery = (e.target.value || '').trim();
      renderCatalog();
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
