(() => {
  const STATISTIC_API_URL = window.RELASIHUKUM_STATISTIC_API_URL || 'https://script.google.com/macros/s/AKfycbzRlUjcxPMbFzbuDAdo_mkJsT1fP4XnQOKnsr0mjGSiSUL6IS3Q9J83FfLIOZr88msW/exec';
  const USER_ID_KEY = 'relasihukum.analytics.user-id';
  const REFERRER_KEY = 'relasihukum.analytics.referrer';

  function makeId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    window.crypto?.getRandomValues?.(bytes);
    if (bytes.some((value) => value !== 0)) return [...bytes].map((value) => value.toString(16).padStart(2, '0')).join('');
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  }

  function getUserId() {
    try {
      let id = localStorage.getItem(USER_ID_KEY);
      if (!id) {
        id = makeId();
        localStorage.setItem(USER_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return makeId();
    }
  }

  function getReferrer() {
    try {
      let source = sessionStorage.getItem(REFERRER_KEY);
      if (!source) {
        source = document.referrer || 'Direct';
        sessionStorage.setItem(REFERRER_KEY, source);
      }
      return source;
    } catch (_) {
      return document.referrer || 'Direct';
    }
  }

  function getPlatform() {
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iOS';
    if (/Windows/i.test(ua)) return 'Windows';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'OSX';
    if (/Linux|X11/i.test(ua)) return 'Linux';
    return 'Unknown';
  }

  const userId = getUserId();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const referrer = getReferrer();

  function track(event, detail = '', documentId = '') {
    if (!STATISTIC_API_URL) return;
    const payload = {
      action: 'track',
      time: new Date().toISOString(),
      user_id: userId,
      timezone,
      platform: getPlatform(),
      referrer,
      event,
      detail: String(detail || '').slice(0, 500),
      document_id: String(documentId || '').slice(0, 200),
    };
    fetch(STATISTIC_API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }

  function slug(value) {
    return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const navLink = target.closest('.site-header .main-nav .nav-link');
    if (navLink) {
      const name = navLink.textContent.trim().replace(/\s+/g, ' ');
      track('navigation', `Mengklik navigasi: ${name}`);
      return;
    }

    const category = target.closest('.article-categories .category-button');
    if (category) {
      const name = category.dataset.category || category.textContent.trim();
      track('article_category', `Mengklik kategori artikel: ${name}`);
      return;
    }

    const articleTag = target.closest('[data-article-tag]');
    if (articleTag) {
      const name = articleTag.dataset.articleTag || articleTag.textContent.trim();
      track('article_category', `Mengklik kategori artikel: ${name}`);
      return;
    }

    const article = target.closest('[data-article-id]');
    if (article) {
      const id = article.dataset.articleId || slug(article.querySelector('h1,h2,h3')?.textContent || article.textContent);
      const name = article.querySelector('h1,h2,h3')?.textContent.trim() || article.getAttribute('aria-label') || article.textContent.trim();
      track('article_open', `Membuka artikel: ${name}`, `article:${id}`);
      return;
    }

    const staticArticle = target.closest('.article-results .article-list-card a');
    if (staticArticle) {
      const name = staticArticle.textContent.trim();
      track('article_open', `Membuka artikel: ${name}`, `article:${slug(name)}`);
      return;
    }

    const regulationTag = target.closest('[data-regulation-tag]');
    if (regulationTag) {
      const name = regulationTag.dataset.regulationTag || regulationTag.textContent.trim();
      track('regulation_tag', `Mengklik tag regulasi: ${name}`);
      return;
    }

    const regulation = target.closest('.regulation-document-open[data-regulation-id]');
    if (regulation) {
      const id = regulation.dataset.regulationId;
      const name = regulation.textContent.trim();
      track('regulation_open', `Membuka dokumen regulasi: ${name}`, `regulation:${id}`);
      return;
    }

    const draft = target.closest('[data-public-draft-id]');
    if (draft) {
      const id = draft.dataset.publicDraftId;
      const name = draft.textContent.trim();
      track('draft_open', `Membuka draft: ${name}`, `draft:${id}`);
      return;
    }

    const staticDraft = target.closest('.draft-catalog a');
    if (staticDraft) {
      const name = staticDraft.textContent.trim();
      track('draft_open', `Membuka draft: ${name}`, `draft:${slug(name)}`);
    }
  }, true);

  window.addEventListener('relasihukum:message-sent', (event) => {
    const name = String(event.detail?.nama || '').trim();
    const email = String(event.detail?.email || '').trim();
    if (name && email) track('message_sent', `${name} (${email}) berhasil mengirim pesan.`);
  });

  track('visit', 'Kunjungan website');
})();
