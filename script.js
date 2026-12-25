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

  // 5. Cinema Fox Blog & Long-Form Article Reader Modal
  const blogGrid = document.getElementById('blogGrid');
  const blogTabs = document.querySelectorAll('.blog-tab');
  const blogModal = document.getElementById('blogModal');
  const blogModalClose = document.getElementById('blogModalClose');
  let blogPosts = [];
  let activeBlogCat = 'all';

  function openBlogArticle(post) {
    if (!blogModal || !post) return;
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
      blogTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeBlogCat = tab.getAttribute('data-blog-cat') || 'all';
      renderBlogGrid();
    });
  });

  // 6. 800 Recommendations Encyclopedia
  const recsGrid = document.getElementById('recsGrid');
  const recsStatusBar = document.getElementById('recsStatusBar');
  const recsSearchInput = document.getElementById('recsSearchInput');
  const recsLoadMoreBtn = document.getElementById('recsLoadMoreBtn');
  const recsPills = document.querySelectorAll('.recs-pill');
  const randomPickBtn = document.getElementById('randomPickBtn');
  const randomPickBanner = document.getElementById('randomPickBanner');

  let allRecs = [];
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
      recsStatusBar.textContent = `عرض ${visible.length} من أصل ${filtered.length} عمل مرشح (المكتبة الكاملة: ${allRecs.length} عمل)`;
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
        renderRecs();
      }
    })
    .catch(() => {});

  recsPills.forEach(pill => {
    pill.addEventListener('click', () => {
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
      recDisplayLimit += 24;
      renderRecs();
    });
  }

  if (randomPickBtn && randomPickBanner) {
    randomPickBtn.addEventListener('click', () => {
      const pool = getFilteredRecs();
      const source = pool.length > 0 ? pool : allRecs;
      if (source.length === 0) return;
      const pick = source[Math.floor(Math.random() * source.length)];
      randomPickBanner.style.display = 'flex';
      randomPickBanner.innerHTML = `
        <div>
          <strong style="color:#FF6B72;">ترشيحنا العشوائي لك الآن:</strong>
          <span style="margin-right:8px; color:#FFF;">${pick.title} (${pick.year}) — ${pick.catAr} • ★ ${pick.rating}</span>
          <div style="font-size:13px; color:var(--text-muted); margin-top:4px;">${pick.note}</div>
        </div>
        <a href="#download" class="btn-primary-red" style="height:40px; padding:0 16px; font-size:13.5px;">شاهد على سينما فوكس</a>
      `;
    });
  }
});
