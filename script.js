const menuButton = document.querySelector('.menu-toggle');
const themeButton = document.querySelector('.theme-toggle');
const PUBLIC_THEME_KEY = 'relasihukum-public-theme';
function setPublicTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark);
  if (!themeButton) return;
  themeButton.setAttribute('aria-pressed', String(isDark));
  themeButton.setAttribute('aria-label', isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  themeButton.querySelector('.theme-toggle-label').textContent = isDark ? 'Mode terang' : 'Mode gelap';
  themeButton.querySelector('.theme-toggle > span:first-child').textContent = isDark ? 'L' : 'D';
}
let savedPublicTheme = 'light';
try { savedPublicTheme = localStorage.getItem(PUBLIC_THEME_KEY) || 'light'; } catch (_) {}
setPublicTheme(savedPublicTheme === 'dark');
themeButton?.addEventListener('click', () => {
  const isDark = !document.body.classList.contains('dark-mode');
  setPublicTheme(isDark);
  try { localStorage.setItem(PUBLIC_THEME_KEY, isDark ? 'dark' : 'light'); } catch (_) {}
});
const navigation = document.querySelector('.main-nav');
const mainContent = document.querySelector('main');
const articlePage = document.querySelector('#artikel-view');
const regulationPage = document.querySelector('#regulasi-view');
const draftPage = document.querySelector('#draft-view');
const aboutPage = document.querySelector('#tentang-view');
const heroPhoto = document.querySelector('.hero-art-photo');
if (heroPhoto) {
  const markHeroReady = () => heroPhoto.classList.add('is-loaded');
  if (heroPhoto.complete && heroPhoto.naturalWidth > 0) markHeroReady();
  else heroPhoto.addEventListener('load', markHeroReady, { once: true });
}
const viewPages = [articlePage, regulationPage, draftPage, aboutPage].filter(Boolean);
const homeSections = [...mainContent.querySelectorAll(':scope > section')].filter((section) => !viewPages.includes(section));

function dismissPublicDraftReader() {
  const reader = document.querySelector('#public-draft-reader');
  if (!reader) return;
  reader.hidden = true;
  reader.classList.remove('is-fullscreen');
  reader.classList.remove('is-open');
  document.body.classList.remove('public-draft-preview-open');
}

articlePage?.addEventListener('copy', (event) => event.preventDefault());
articlePage?.addEventListener('cut', (event) => event.preventDefault());
articlePage?.addEventListener('paste', (event) => event.preventDefault());
articlePage?.addEventListener('contextmenu', (event) => event.preventDefault());
articlePage?.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && ['c', 'x', 'v', 'a'].includes(event.key.toLowerCase())) event.preventDefault();
});

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Buka menu navigasi');
  navigation.classList.remove('open');
}

function setActiveNavigation(target) {
  navigation?.querySelectorAll('.nav-link').forEach((link) => {
    const active = link.getAttribute('href') === target;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function pageKeyFromTarget(target) {
  return ({ '#beranda': 'beranda', '#artikel-view': 'artikel', '#regulasi-view': 'regulasi', '#draft-view': 'draft', '#tentang-view': 'tentang' })[target] || 'beranda';
}

function syncPageUrl(target, replace = false) {
  const url = new URL(window.location.href);
  const pageKey = pageKeyFromTarget(target);
  if (pageKey === 'beranda') url.searchParams.delete('page');
  else url.searchParams.set('page', pageKey);
  url.searchParams.delete('id');
  url.searchParams.delete('slug');
  url.searchParams.delete('tag');
  url.hash = '';
  const method = replace ? 'replaceState' : 'pushState';
  window.history[method](null, '', `${url.pathname}${url.search}${url.hash}`);
}

function showPage(page, activeTarget, syncUrl = true) {
  dismissPublicDraftReader();
  if (document.body.classList.contains('public-regulation-fullscreen')) setPublicRegulationFullscreen(false);
  homeSections.forEach((section) => { section.hidden = true; });
  viewPages.forEach((item) => { item.hidden = item !== page; });
  if (page === articlePage) {
    const browser = document.querySelector('#public-article-browser');
    const detail = document.querySelector('#public-article-detail');
    const hero = articlePage.querySelector('.article-page-hero');
    if (browser) browser.hidden = false;
    if (detail) detail.hidden = true;
    if (hero) hero.hidden = false;
  }
  if (page === draftPage) loadPublicDraftSections();
  if (page === regulationPage) {
    const browser = document.querySelector('#public-regulation-browser');
    const results = document.querySelector('#public-regulation-results');
    const reader = document.querySelector('#public-regulation-reader');
    const hero = regulationPage.querySelector('.article-page-hero');
    if (browser) browser.hidden = false;
    if (results) results.hidden = true;
    if (reader) reader.hidden = true;
    if (hero) hero.hidden = false;
  }
  setActiveNavigation(activeTarget);
  if (syncUrl) syncPageUrl(activeTarget);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHome(target = '#beranda', syncUrl = true) {
  dismissPublicDraftReader();
  if (document.body.classList.contains('public-regulation-fullscreen')) setPublicRegulationFullscreen(false);
  viewPages.forEach((page) => { page.hidden = true; });
  homeSections.forEach((section) => { section.hidden = false; });
  setActiveNavigation(target === '#artikel' ? '#artikel-view' : target);
  if (syncUrl) syncPageUrl(target === '#artikel' ? '#artikel-view' : target);
}

function routeFromLocation() {
  dismissPublicDraftReader();
  const url = new URL(window.location.href);
  const queryPage = (url.searchParams.get('page') || (url.searchParams.has('tag') ? 'artikel' : '')).toLowerCase();
  const hashTarget = url.hash.split('?')[0];
  const routes = {
    beranda: ['#beranda', null],
    home: ['#beranda', null],
    artikel: ['#artikel-view', articlePage],
    'artikel-view': ['#artikel-view', articlePage],
    regulasi: ['#regulasi-view', regulationPage],
    'regulasi-view': ['#regulasi-view', regulationPage],
    draft: ['#draft-view', draftPage],
    'draft-view': ['#draft-view', draftPage],
    'draft-dokumen': ['#draft-view', draftPage],
    tentang: ['#tentang-view', aboutPage],
    'tentang-view': ['#tentang-view', aboutPage]
  };
  const route = routes[queryPage] || Object.values(routes).find(([target]) => target === hashTarget);
  activeArticleTag = route?.[1] === articlePage ? (url.searchParams.get('tag') || '') : '';
  if (!route || !route[1]) showHome('#beranda', false);
  else if (route[1] === articlePage && url.searchParams.has('id') && publicArticles.length) openPublicArticle(url.searchParams.get('id'), false);
  else {
    showPage(route[1], route[0], false);
    if (route[1] === articlePage && publicArticles.length) renderPublicArticleList();
  }
}

window.addEventListener('popstate', routeFromLocation);

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Buka menu navigasi' : 'Tutup menu navigasi');
    navigation.classList.toggle('open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = link.getAttribute('href');
      closeMenu();

      if (target === '#artikel-view') {
        event.preventDefault();
        showPage(articlePage, '#artikel-view');
        return;
      }

      if (target === '#regulasi-view') {
        event.preventDefault();
        showPage(regulationPage, '#regulasi-view');
        return;
      }

      if (target === '#draft-view') {
        event.preventDefault();
        showPage(draftPage, '#draft-view');
        return;
      }

      if (target === '#tentang-view') {
        event.preventDefault();
        showPage(aboutPage, '#tentang-view');
        return;
      }

      if (viewPages.some((page) => !page.hidden)) {
        event.preventDefault();
        showHome(target);
        if (target === '#beranda') window.scrollTo({ top: 0, behavior: 'smooth' });
        else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

document.querySelector('.site-header .brand')?.addEventListener('click', (event) => {
  event.preventDefault();
  closeMenu();
  showHome('#beranda');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.querySelector('.text-link[href="#artikel-view"]')?.addEventListener('click', (event) => {
  event.preventDefault();
  showPage(articlePage, '#artikel-view');
});

document.querySelectorAll('.hero-button[href="#tentang-view"], .service-button[href="#tentang-view"], .resource-button[href="#regulasi-view"], .resource-button[href="#draft-view"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = link.getAttribute('href');
    const page = target === '#tentang-view' ? aboutPage : target === '#regulasi-view' ? regulationPage : draftPage;
    showPage(page, target);
    if (target === '#tentang-view') {
      window.setTimeout(() => {
        const form = document.querySelector('.contact-form');
        const nameInput = document.querySelector('#contact-name');
        form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => nameInput?.focus({ preventScroll: true }), 350);
      }, 180);
    }
  });
});

const ARTICLE_API_URL = 'https://script.google.com/macros/s/AKfycbzU7O-a-mb4sAySwPdbDuVMwdit2YtQAVfQG1cjBJ0nuS_FBDx-ga5nZBPbDprVgyt-/exec';
const PUBLIC_SETTINGS_CACHE_KEY = 'relasihukum.public.settings.v1';
const PUBLIC_SETTINGS_KEYS = ['email', 'whatsapp', 'facebookUrl', 'facebookUsername', 'instagramUrl', 'instagramUsername', 'tiktokUrl', 'tiktokUsername', 'youtubeUrl', 'youtubeUsername', 'twitterUrl', 'twitterUsername'];

function normalizePublicSettings(value) {
  const settings = {};
  PUBLIC_SETTINGS_KEYS.forEach((key) => {
    settings[key] = String(value?.[key] || '').trim();
  });
  return settings;
}

function applyPublicFooterSettings(value) {
  const settings = normalizePublicSettings(value);
  const contact = document.querySelector('.footer-contact');
  const email = document.querySelector('[data-footer-email]');
  const whatsapp = document.querySelector('[data-footer-whatsapp]');
  const aboutEmail = document.querySelector('[data-about-email]');
  const aboutWhatsapp = document.querySelector('[data-about-whatsapp]');
  const aboutContact = document.querySelector('.contact-details');

  if (email) {
    email.hidden = !settings.email;
    if (settings.email) {
      email.href = `mailto:${settings.email}`;
      email.querySelector('span').textContent = settings.email;
    }
  }
  if (aboutEmail) {
    aboutEmail.hidden = !settings.email;
    if (settings.email) {
      aboutEmail.href = `mailto:${settings.email}`;
      aboutEmail.textContent = settings.email;
    }
  }

  const whatsappDigits = settings.whatsapp.replace(/\D/g, '');
  if (whatsapp) {
    whatsapp.hidden = !whatsappDigits;
    if (whatsappDigits) {
      whatsapp.href = `https://wa.me/${whatsappDigits}`;
      whatsapp.querySelector('span').textContent = settings.whatsapp;
      whatsapp.target = '_blank';
      whatsapp.rel = 'noopener noreferrer';
    }
  }
  if (aboutWhatsapp) {
    aboutWhatsapp.hidden = !whatsappDigits;
    if (whatsappDigits) {
      aboutWhatsapp.href = `https://wa.me/${whatsappDigits}`;
      aboutWhatsapp.textContent = settings.whatsapp;
    }
  }
  if (aboutContact) aboutContact.hidden = !settings.email && !whatsappDigits;
  if (contact) contact.hidden = !settings.email && !whatsappDigits;

  const social = document.querySelector('.footer-social');
  let visibleSocialCount = 0;
  ['facebook', 'instagram', 'tiktok', 'youtube', 'twitter'].forEach((network) => {
    const link = document.querySelector(`[data-social="${network}"]`);
    const url = settings[`${network}Url`];
    if (!link) return;
    const safeUrl = /^https?:\/\//i.test(url) ? url : '';
    link.hidden = !safeUrl;
    if (!safeUrl) return;
    const username = settings[`${network}Username`];
    link.href = safeUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = username ? `${network[0].toUpperCase()}${network.slice(1)}: ${username}` : network;
    const usernameLabel = link.querySelector('.social-username');
    if (usernameLabel) {
      usernameLabel.textContent = username;
      usernameLabel.hidden = !username;
    }
    link.setAttribute('aria-label', username ? `${network}: ${username}` : network);
    visibleSocialCount += 1;
  });
  if (social) social.hidden = visibleSocialCount === 0;
  return settings;
}

async function loadPublicFooterSettings() {
  let cachedSettings = null;
  try {
    const storedSettings = localStorage.getItem(PUBLIC_SETTINGS_CACHE_KEY);
    if (storedSettings !== null) {
      cachedSettings = normalizePublicSettings(JSON.parse(storedSettings));
      applyPublicFooterSettings(cachedSettings);
    }
  } catch (_) {
    cachedSettings = null;
  }

  try {
    const response = await fetch(`${ARTICLE_API_URL}?action=settings`, { cache: 'no-store' });
    const result = await response.json();
    if (!result.ok) return;
    const settings = normalizePublicSettings(result.data);
    if (JSON.stringify(settings) !== JSON.stringify(cachedSettings)) {
      applyPublicFooterSettings(settings);
      try { localStorage.setItem(PUBLIC_SETTINGS_CACHE_KEY, JSON.stringify(settings)); } catch (_) {}
    }
  } catch (_) {
    // Cached settings remain visible if the spreadsheet cannot be reached.
  }
}
loadPublicFooterSettings();
const CONTACT_VISITOR_ID_KEY = 'relasihukum.contact.visitor-id';
function containsContactMarkup(value) {
  return /<\s*\/?\s*[a-z][^>]*>|<!--|javascript\s*:|data\s*:\s*text\/html|\bon[a-z]+\s*=/i.test(String(value || ''));
}

function getContactVisitorId() {
  try {
    const existingId = localStorage.getItem(CONTACT_VISITOR_ID_KEY);
    if (existingId && /^[A-Za-z0-9-]{20,64}$/.test(existingId)) return existingId;
    const visitorId = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(CONTACT_VISITOR_ID_KEY, visitorId);
    return visitorId;
  } catch (_) {
    return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

document.querySelector('.contact-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('.contact-submit');
  const status = form.querySelector('#contact-form-status');
  status.textContent = '';
  status.classList.remove('is-error', 'is-success');
  const fields = ['#contact-name', '#contact-email', '#contact-message'];
  if (fields.some((selector) => containsContactMarkup(form.querySelector(selector).value))) {
    status.textContent = 'Gunakan teks biasa tanpa tag HTML atau kode.';
    status.classList.add('is-error');
    return;
  }
  button.disabled = true;
  button.textContent = 'Mengirim...';
  try {
    const response = await fetch(ARTICLE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'message_create',
        message: {
          visitorId: getContactVisitorId(),
          nama: form.querySelector('#contact-name').value.trim(),
          email: form.querySelector('#contact-email').value.trim(),
          pesan: form.querySelector('#contact-message').value.trim(),
        },
      }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || 'Pesan belum berhasil dikirim.');
    window.dispatchEvent(new CustomEvent('relasihukum:message-sent', { detail: {
      nama: form.querySelector('#contact-name').value.trim(),
      email: form.querySelector('#contact-email').value.trim(),
    } }));
    form.reset();
    status.textContent = '';
    openContactSuccessDialog();
  } catch (error) {
    status.textContent = error.message || 'Pesan belum berhasil dikirim. Silakan coba kembali.';
    status.classList.add('is-error');
  } finally {
    button.disabled = false;
    button.textContent = 'Kirim Pesan';
  }
});

let publicArticles = [];
let publicDraftCache = [];
let publicDraftCatalogLoaded = false;
let publicDraftCatalogLoadingPromise = null;
const PUBLIC_DRAFT_CATALOG_CACHE_KEY = 'relasihukum.public.draft-catalog.v1';
let activeArticleCategory = 'semua';
let articleSearchTerm = '';
let activeArticleTag = '';
const ARTICLE_BATCH_SIZE = 10;
let visibleArticleCount = ARTICLE_BATCH_SIZE;
let articleListLoadObserver = null;
routeFromLocation();
const articleRevealObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-revealed');
    observer.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }) : null;

function observeArticleReveal(root) {
  root.querySelectorAll('.article-card, .article-list-card, .article-detail-reveal').forEach((element, index) => {
    if (element.classList.contains('reveal-ready')) return;
    element.classList.add('reveal-ready');
    element.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 65}ms`);
    if (articleRevealObserver) articleRevealObserver.observe(element);
    else element.classList.add('is-revealed');
  });
}

function articleTags(article) {
  return (Array.isArray(article.tags) ? article.tags : String(article.tags || '').split(','))
    .map((tag) => String(tag).trim()).filter(Boolean);
}

function articleExcerpt(html, limit = 135) {
  const node = document.createElement('div');
  node.innerHTML = html || '';
  const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  const excerpt = text.slice(0, limit);
  const lastWordBoundary = excerpt.lastIndexOf(' ');
  return `${excerpt.slice(0, lastWordBoundary > limit * 0.7 ? lastWordBoundary : limit).trimEnd()}...`;
}

function articleDate(article) {
  if (!article.tanggalPublish) return '';
  const date = new Date(article.tanggalPublish);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function createArticleMetaItem(value, type) {
  const paths = {
    author: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z',
    date: 'M7 2h2v2h6V2h2v2h3v17H4V4h3V2Zm11 7H6v10h12V9Z',
    time: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5v4.4l3 1.8-1 1.7-4-2.4V7h2Z',
    location: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z'
  };
  const item = document.createElement('span');
  item.className = `article-meta-item article-meta-${type}`;
  const icon = document.createElement('svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElement('path');
  path.setAttribute('d', paths[type]);
  icon.append(path);
  const text = document.createElement('span');
  text.textContent = value;
  item.append(icon, text);
  return item;
}

function createArticleTagBadge(label) {
  const badge = document.createElement('button');
  badge.type = 'button';
  badge.className = 'article-tag-badge';
  badge.dataset.articleTag = label;
  badge.setAttribute('aria-label', `Lihat artikel dengan tag ${label}`);
  badge.setAttribute('aria-pressed', String(activeArticleTag.toLocaleLowerCase('id') === label.toLocaleLowerCase('id')));
  badge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.59 13.41 11 3.83V3H3v8l9.59 9.59a2 2 0 0 0 2.82 0l5.18-5.18a2 2 0 0 0 0-2.82ZM7.5 8A1.5 1.5 0 1 1 7.5 5a1.5 1.5 0 0 1 0 3Z"/></svg>';
  badge.append(document.createTextNode(label));
  return badge;
}

function articleSlug(id, title) {
  const toSlugPart = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return [toSlugPart(id), toSlugPart(title)].filter(Boolean).join('-') || 'artikel';
}

function articleUrl(article) {
  const params = new URLSearchParams({ page: 'artikel', id: article.id, slug: articleSlug(article.id, article.judul) });
  return `?${params.toString()}`;
}

function makeArticleCard(article, index, featured = false) {
  const card = document.createElement('article');
  card.className = featured ? 'article-card' : 'article-list-card';
  const tags = articleTags(article);
  if (featured) {
    const imageLink = document.createElement('a');
    imageLink.className = `article-image image-${['one', 'two', 'three'][index % 3]}`;
    imageLink.href = articleUrl(article);
    imageLink.dataset.articleId = article.id;
    imageLink.setAttribute('aria-label', `Baca artikel ${article.judul || ''}`);
    if (article.gambar) imageLink.style.backgroundImage = `linear-gradient(120deg,rgba(2,28,90,.16),rgba(31,47,37,.08)),url(${JSON.stringify(article.gambar)})`;
    if (!article.gambar) {
      const symbol = document.createElement('span');
      symbol.className = 'image-symbol';
      symbol.textContent = String.fromCharCode(0x00A7);
      imageLink.append(symbol);
    }
    card.append(imageLink);
  } else {
    card.className = 'article-list-card has-thumbnail';
    card.dataset.articleId = article.id;
    card.dataset.articleCategory = tags.map((tag) => tag.toLowerCase()).join('|');
    const overlayLink = document.createElement('a');
    overlayLink.className = 'article-card-overlay-link';
    overlayLink.href = articleUrl(article);
    overlayLink.dataset.articleId = article.id;
    overlayLink.tabIndex = -1;
    overlayLink.setAttribute('aria-hidden', 'true');
    card.append(overlayLink);
    const imageLink = document.createElement('a');
    imageLink.className = 'article-list-image';
    imageLink.href = articleUrl(article);
    imageLink.dataset.articleId = article.id;
    imageLink.setAttribute('aria-label', `Baca artikel ${article.judul || ''}`);
    const image = document.createElement('img');
    image.src = article.gambar || 'img/article.webp';
    image.alt = '';
    image.loading = 'lazy';
    image.onerror = () => { image.onerror = null; image.src = 'img/article.webp'; };
    imageLink.append(image);
    card.append(imageLink);
    const content = document.createElement('div');
    content.className = 'article-list-content';
    card.append(content);
    card.articleContent = content;
  }
  const heading = document.createElement(featured ? 'h3' : 'h2');
  const link = document.createElement('a');
  link.href = articleUrl(article);
  link.dataset.articleId = article.id;
  link.textContent = article.judul || '(Tanpa judul)';
  heading.append(link);
  (featured ? card : card.articleContent).append(heading);
  const excerpt = document.createElement('p');
  excerpt.textContent = articleExcerpt(article.isi) || 'Artikel hukum dari RelasiHukum.com.';
  (featured ? card : card.articleContent).append(excerpt);
  if (featured) {
    const meta = document.createElement('div');
    meta.className = 'article-meta';
    const primary = document.createElement('div');
    primary.className = 'article-meta-primary';
    const publishDate = articleDate(article);
    if (publishDate) primary.append(createArticleMetaItem(publishDate, 'date'));
    const tagRow = document.createElement('div');
    tagRow.className = 'article-meta-tag-row';
    (tags.length ? tags : ['Artikel']).forEach((tag) => tagRow.append(createArticleTagBadge(tag)));
    if (article.durasiBaca) {
      const duration = document.createElement('span');
      duration.className = 'article-read-time';
      duration.textContent = `${article.durasiBaca} menit baca`;
      tagRow.append(duration);
    }
    primary.append(tagRow);
    meta.append(primary);
    card.append(meta);
  } else {
    const byline = document.createElement('div');
    byline.className = 'article-list-byline';
    if (article.penulis) byline.append(createArticleMetaItem(article.penulis, 'author'));
    const date = articleDate(article);
    if (date) byline.append(createArticleMetaItem(date, 'date'));
    if (byline.childElementCount) card.articleContent.append(byline);
    const tagList = document.createElement('div');
    tagList.className = 'article-list-tags';
    (tags.length ? tags : ['Artikel']).forEach((tag) => tagList.append(createArticleTagBadge(tag)));
    if (article.durasiBaca) {
      const duration = document.createElement('span');
      duration.className = 'article-list-read-time';
      duration.textContent = `${article.durasiBaca} menit baca`;
      tagList.append(duration);
    }
    card.articleContent.append(tagList);
  }
  return card;
}

async function openPublicArticle(id, syncUrl = true) {
  const detail = document.querySelector('#public-article-detail');
  const browser = document.querySelector('#public-article-browser');
  const hero = articlePage.querySelector('.article-page-hero');
  if (!detail || !browser) return;
  showPage(articlePage, '#artikel-view', syncUrl);
  browser.hidden = true;
  detail.hidden = false;
  if (hero) hero.hidden = true;
  detail.replaceChildren();
  detail.setAttribute('aria-busy', 'true');
  detail.append(createDetailSkeleton());
  try {
    const response = await fetch(`${ARTICLE_API_URL}?action=get&id=${encodeURIComponent(id)}`, { method: 'GET' });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || 'Artikel tidak ditemukan.');
    const article = result.data;
    detail.replaceChildren();
    detail.removeAttribute('aria-busy');
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'article-detail-back';
    back.textContent = '< Kembali ke daftar artikel';
    back.addEventListener('click', () => {
      detail.hidden = true;
      browser.hidden = false;
      if (hero) hero.hidden = false;
      syncPageUrl('#artikel-view', true);
    });
    const heading = document.createElement('h1');
    heading.className = 'article-detail-title';
    heading.classList.add('article-detail-reveal');
    heading.textContent = article.judul || '(Tanpa judul)';
    const meta = document.createElement('div');
    meta.className = 'article-detail-meta';
    if (article.penulis) meta.append(createArticleMetaItem(article.penulis, 'author'));
    const publishDate = articleDate(article);
    if (publishDate) meta.append(createArticleMetaItem(publishDate, 'date'));
    if (article.durasiBaca) meta.append(createArticleMetaItem(`${article.durasiBaca} menit baca`, 'time'));
    if (article.lokasi) meta.append(createArticleMetaItem(article.lokasi, 'location'));
    detail.append(back, heading, meta);
    if (article.gambar) {
      const image = document.createElement('img');
      image.className = 'article-detail-image';
      image.classList.add('article-detail-reveal');
      image.src = article.gambar;
      image.alt = article.judul || '';
      image.loading = 'lazy';
      detail.append(image);
    }
    const body = document.createElement('div');
    body.className = 'article-detail-body';
    body.classList.add('article-detail-reveal');
    body.innerHTML = article.isi || '<p>Belum ada isi artikel.</p>';
    detail.append(body);
    if (article.referensi) {
      const reference = document.createElement('p');
      reference.className = 'article-detail-reference';
      reference.textContent = `Referensi: ${article.referensi}`;
      detail.append(reference);
    }
    const tags = articleTags(article);
    if (tags.length) {
      const tagLine = document.createElement('div');
      tagLine.className = 'article-detail-tags';
      tags.forEach((tag) => tagLine.append(createArticleTagBadge(tag)));
      detail.append(tagLine);
    }
    observeArticleReveal(detail);
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'artikel');
    url.searchParams.set('id', id);
    url.searchParams.set('slug', articleSlug(id, article.judul));
    url.hash = '';
    history.replaceState(null, '', `${url.pathname}${url.search}`);
  } catch (error) {
    detail.replaceChildren();
    detail.removeAttribute('aria-busy');
    const message = document.createElement('p');
    message.className = 'article-empty';
    message.textContent = error.message || 'Artikel belum dapat dimuat.';
    detail.append(message);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'article-detail-back';
    back.textContent = '< Kembali ke daftar artikel';
    back.addEventListener('click', () => { detail.hidden = true; browser.hidden = false; if (hero) hero.hidden = false; syncPageUrl('#artikel-view', true); });
    detail.append(back);
  }
}

document.querySelector('main')?.addEventListener('click', (event) => {
  const tagButton = event.target.closest('button[data-article-tag]');
  if (tagButton) {
    const selectedTag = tagButton.dataset.articleTag;
    activeArticleTag = selectedTag;
    activeArticleCategory = 'semua';
    articleSearchTerm = '';
    const searchInput = document.querySelector('#article-search-input');
    if (searchInput) searchInput.value = '';
    showPage(articlePage, '#artikel-view', false);
    document.querySelectorAll('.category-button').forEach((button) => {
      const active = button.dataset.category === 'semua';
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'artikel');
    url.searchParams.delete('id');
    if (activeArticleTag) url.searchParams.set('tag', activeArticleTag);
    else url.searchParams.delete('tag');
    url.hash = '';
    history.pushState(null, '', `${url.pathname}${url.search}`);
    renderPublicArticleList();
    return;
  }
  const articleCard = event.target.closest('.article-list-card[data-article-id]');
  if (articleCard && !event.target.closest('a,button,input')) {
    openPublicArticle(articleCard.dataset.articleId);
    return;
  }
  const articleLink = event.target.closest('a[data-article-id]');
  if (!articleLink) return;
  event.preventDefault();
  openPublicArticle(articleLink.dataset.articleId);
});

function renderPublicArticles() {
  const homeGrid = document.querySelector('.article-grid');
  const categories = document.querySelector('.article-categories');
  const results = document.querySelector('.article-results');
  if (homeGrid) { homeGrid.replaceChildren(); homeGrid.removeAttribute('aria-busy'); }
  if (categories) categories.querySelectorAll('.category-button,.skeleton-category').forEach((button) => button.remove());
  if (results) { results.replaceChildren(); results.removeAttribute('aria-busy'); }

  if (homeGrid) {
    const featured = publicArticles.slice(0, 3);
    if (!featured.length) {
      const empty = document.createElement('p');
      empty.className = 'article-empty';
      empty.textContent = 'Belum ada artikel yang dipublikasikan.';
      homeGrid.append(empty);
    } else featured.forEach((article, index) => homeGrid.append(makeArticleCard(article, index, true)));
    observeArticleReveal(homeGrid);
  }

  const allTags = [...new Set(publicArticles.flatMap(articleTags))].sort((a, b) => a.localeCompare(b, 'id'));
  if (categories) {
    ['semua', ...allTags].forEach((tag) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `category-button${tag === activeArticleCategory ? ' active' : ''}`;
      button.dataset.category = tag;
      button.setAttribute('aria-pressed', String(tag === activeArticleCategory));
      button.textContent = tag === 'semua' ? 'SEMUA' : tag;
      categories.append(button);
    });
  }
  renderPublicArticleList();
}

function renderPublicArticleList(appendMore = false) {
  const results = document.querySelector('.article-results');
  if (!results) return;
  if (articleListLoadObserver) articleListLoadObserver.disconnect();
  if (!appendMore) {
    visibleArticleCount = ARTICLE_BATCH_SIZE;
    results.replaceChildren();
  }
  const categoryMatches = (article) => activeArticleCategory === 'semua' || articleTags(article).some((tag) => tag.toLowerCase() === activeArticleCategory.toLowerCase());
  const searchMatches = (article) => {
    if (!articleSearchTerm) return true;
    const searchableText = [article.judul, article.isi, article.penulis, ...articleTags(article)].join(' ').toLowerCase();
    return searchableText.includes(articleSearchTerm);
  };
  const tagMatches = (article) => !activeArticleTag || articleTags(article).some((tag) => tag.toLocaleLowerCase('id') === activeArticleTag.toLocaleLowerCase('id'));
  const shown = publicArticles.filter((article) => categoryMatches(article) && searchMatches(article) && tagMatches(article));
  if (!shown.length) {
    const empty = document.createElement('p');
    empty.className = 'article-empty';
    empty.textContent = publicArticles.length ? 'Tidak ada artikel yang cocok dengan pencarian atau kategori ini.' : 'Belum ada artikel yang dipublikasikan.';
    results.append(empty);
    return;
  }
  const existingCount = appendMore ? results.querySelectorAll(':scope > .article-list-card').length : 0;
  shown.slice(existingCount, visibleArticleCount).forEach((article, index) => {
    results.append(makeArticleCard(article, existingCount + index));
  });
  results.querySelector('.article-list-load-sentinel')?.remove();
  if (shown.length > visibleArticleCount) {
    const sentinel = document.createElement('div');
    sentinel.className = 'article-list-load-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    results.append(sentinel);
    if ('IntersectionObserver' in window) {
      articleListLoadObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        visibleArticleCount += ARTICLE_BATCH_SIZE;
        renderPublicArticleList(true);
      }, { rootMargin: '320px 0px' });
      articleListLoadObserver.observe(sentinel);
    }
  }
  observeArticleReveal(results);
}

function submitArticleSearch() {
  const input = document.querySelector('#article-search-input');
  if (!input) return;
  articleSearchTerm = input.value.trim().toLocaleLowerCase('id');
  renderPublicArticleList();
}

document.querySelector('#article-search-button')?.addEventListener('click', submitArticleSearch);
document.querySelector('#article-search-input')?.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  submitArticleSearch();
});

document.querySelector('.article-categories')?.addEventListener('click', (event) => {
  const button = event.target.closest('.category-button');
  if (!button) return;
  activeArticleCategory = button.dataset.category;
  if (activeArticleTag) {
    activeArticleTag = '';
    const url = new URL(window.location.href);
    url.searchParams.delete('tag');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }
  document.querySelectorAll('.category-button').forEach((item) => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  renderPublicArticleList();
});

async function loadPublicArticles() {
  showPublicSkeletons();
  try {
    const response = await fetch(`${ARTICLE_API_URL}?action=list`);
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || 'Gagal memuat artikel.');
    publicArticles = (result.data || []).filter((article) => article.statusPublish === true || String(article.statusPublish).toLowerCase() === 'true')
      .sort((a, b) => String(b.tanggalPublish || '').localeCompare(String(a.tanggalPublish || '')));
    renderPublicArticles();
    const initialUrl = new URL(window.location.href);
    const initialPage = (initialUrl.searchParams.get('page') || '').toLowerCase();
    const initialArticleId = initialUrl.searchParams.get('id');
    if (initialPage === 'artikel' && initialArticleId) openPublicArticle(initialArticleId);
  } catch (_) {
    const homeGrid = document.querySelector('.article-grid');
    const results = document.querySelector('.article-results');
    [homeGrid, results].filter(Boolean).forEach((container) => {
      container.replaceChildren();
      container.removeAttribute('aria-busy');
      const message = document.createElement('p');
      message.className = 'article-empty';
      message.textContent = 'Artikel belum dapat dimuat. Silakan coba beberapa saat lagi.';
      container.append(message);
    });
    document.querySelectorAll('.skeleton-category').forEach((node) => node.remove());
  }
}

function createSkeletonLine(className = '') {
  const line = document.createElement('span');
  line.className = `skeleton-line ${className}`.trim();
  return line;
}

function createDetailSkeleton() {
  const wrapper = document.createElement('div');
  wrapper.className = 'detail-skeleton';
  wrapper.setAttribute('aria-label', 'Memuat artikel');
  wrapper.append(createSkeletonLine('skeleton-back'), createSkeletonLine('skeleton-title'), createSkeletonLine('skeleton-meta'), createSkeletonLine('skeleton-detail-image'));
  const body = document.createElement('div');
  body.className = 'skeleton-body';
  body.append(createSkeletonLine(), createSkeletonLine('medium'), createSkeletonLine(), createSkeletonLine('short'), createSkeletonLine(), createSkeletonLine('medium'), createSkeletonLine());
  wrapper.append(body);
  return wrapper;
}

function showPublicSkeletons() {
  const homeGrid = document.querySelector('.article-grid');
  const categories = document.querySelector('.article-categories');
  const results = document.querySelector('.article-results');
  if (homeGrid) {
    homeGrid.replaceChildren();
    homeGrid.setAttribute('aria-busy', 'true');
    for (let i = 0; i < 3; i += 1) {
      const card = document.createElement('div');
      card.className = 'article-skeleton-card';
      card.append(createSkeletonLine('skeleton-card-image'), createSkeletonLine('skeleton-card-meta'), createSkeletonLine('skeleton-card-title'), createSkeletonLine('skeleton-card-excerpt'), createSkeletonLine('skeleton-card-excerpt short'));
      homeGrid.append(card);
    }
  }
  if (categories) {
    categories.querySelectorAll('.category-button').forEach((button) => button.remove());
    for (let i = 0; i < 4; i += 1) categories.append(createSkeletonLine('skeleton-category'));
  }
  if (results) {
    results.replaceChildren();
    results.setAttribute('aria-busy', 'true');
    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'article-list-skeleton';
      row.append(createSkeletonLine('skeleton-list-tag'), createSkeletonLine('skeleton-list-title'), createSkeletonLine('skeleton-list-copy'), createSkeletonLine('skeleton-list-copy short'));
      results.append(row);
    }
  }
}

loadPublicArticles();

let publicRegulations = [];
let publicRegulationTags = [];

function regulationTags(item) {
  return String(item.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean);
}

function updateRegulationUrl({ tag = '', id = '', title = '' } = {}, replace = false) {
  const url = new URL(window.location.href);
  url.searchParams.set('page', 'regulasi');
  url.searchParams.delete('tag');
  url.searchParams.delete('id');
  url.searchParams.delete('slug');
  if (tag) url.searchParams.set('tag', tag);
  if (id) {
    url.searchParams.set('id', id);
    url.searchParams.set('slug', articleSlug(id, title));
  }
  url.hash = '';
  const method = replace ? 'replaceState' : 'pushState';
  history[method](null, '', `${url.pathname}${url.search}`);
}

function renderPublicRegulationTags() {
  const container = document.querySelector('#public-regulation-tags');
  if (!container) return;
  const available = new Set(publicRegulations.flatMap(regulationTags).map((tag) => tag.toLowerCase()));
  const tags = publicRegulationTags.filter((tag) => available.has(tag.nama.toLowerCase()));
  container.replaceChildren();
  if (!tags.length) {
    const empty = document.createElement('p');
    empty.className = 'regulation-empty';
    empty.textContent = 'Belum ada regulasi yang dipublikasikan.';
    container.append(empty);
    return;
  }
  const groups = new Map();
  tags.forEach((tag) => {
    const letter = tag.nama.trim().charAt(0).toLocaleUpperCase('id-ID') || '#';
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(tag);
  });
  [...groups.keys()].sort((a, b) => a.localeCompare(b, 'id')).forEach((letter) => {
    const group = document.createElement('section');
    group.className = 'regulation-tag-group';
    const heading = document.createElement('h2');
    heading.textContent = letter;
    group.append(heading);
    groups.get(letter).sort((a, b) => a.nama.localeCompare(b.nama, 'id')).forEach((tag) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'regulation-tag-button';
      button.dataset.regulationTag = tag.nama;
      button.textContent = tag.nama;
      group.append(button);
    });
    container.append(group);
  });
}

function openPublicRegulationsForTag(tagName, syncUrl = true) {
  const browser = document.querySelector('#public-regulation-browser');
  const results = document.querySelector('#public-regulation-results');
  const hero = regulationPage.querySelector('.article-page-hero');
  if (!browser || !results) return;
  showPage(regulationPage, '#regulasi-view', false);
  if (syncUrl) updateRegulationUrl({ tag: tagName });
  browser.hidden = true;
  if (hero) hero.hidden = true;
  results.hidden = false;
  results.replaceChildren();
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'regulation-back';
  back.textContent = '< Kembali ke Regulasi';
    back.addEventListener('click', () => {
      results.hidden = true;
      browser.hidden = false;
      if (hero) hero.hidden = false;
      updateRegulationUrl({}, true);
    });
  const heading = document.createElement('h2');
  heading.className = 'regulation-results-title';
  heading.textContent = tagName;
  results.append(back, heading);
  const matching = publicRegulations.filter((item) => regulationTags(item).some((tag) => tag.toLowerCase() === tagName.toLowerCase()));
  if (!matching.length) {
    const empty = document.createElement('p');
    empty.className = 'regulation-empty';
    empty.textContent = 'Belum ada regulasi pada tag ini.';
    results.append(empty);
    return;
  }
  const list = document.createElement('div');
  list.className = 'regulation-document-list';
  matching.forEach((item) => {
    const row = document.createElement('article');
    row.className = 'regulation-document';
    const title = document.createElement('h3');
    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'regulation-document-open';
    openButton.dataset.pdfUrl = item.filePdf;
    openButton.dataset.regulationId = item.id;
    openButton.dataset.lockPage3 = String(item.lockPage3);
    openButton.dataset.freePage = String(Math.max(0, Number(item.freePage) || 0));
    openButton.textContent = item.nama;
    title.append(openButton);
    const meta = document.createElement('p');
    const date = item.tanggalPublish ? new Date(item.tanggalPublish) : null;
    meta.textContent = date && !Number.isNaN(date.getTime()) ? `Dipublikasikan ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)}` : '';
    row.append(title, meta);
    list.append(row);
  });
  results.append(list);
}

document.querySelector('#public-regulation-tags')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-regulation-tag]');
  if (button) openPublicRegulationsForTag(button.dataset.regulationTag);
});

function openPublicRegulation(item, syncUrl = true) {
  const reader = document.querySelector('#public-regulation-reader');
  const results = document.querySelector('#public-regulation-results');
  const browser = document.querySelector('#public-regulation-browser');
  const hero = regulationPage.querySelector('.article-page-hero');
  const frame = document.querySelector('#public-regulation-frame');
  const lockedReader = document.querySelector('#public-regulation-locked-reader');
  reader.dataset.regulationId = item.id;
  reader.dataset.lockPage3 = String(item.lockPage3);
  reader.dataset.freePage = String(Math.max(0, Number(item.freePage) || 0));
  document.querySelector('#public-regulation-title').textContent = item.nama;
  results.hidden = true;
  browser.hidden = true;
  if (hero) hero.hidden = true;
  reader.hidden = false;
  frame.src = 'about:blank';
  frame.hidden = true;
  lockedReader.hidden = false;
  lockedReader.style.zoom = '1';
  regulationZoom = 1;
  regulationPinchStartDistance = 0;
  renderPublicPdf('regulation_pdf', item.id, lockedReader, item.lockPage3 === true || String(item.lockPage3).toLowerCase() === 'true', item.freePage).then(() => {
    applyRegulationZoom();
    showRegulationControls();
  });
  if (syncUrl) {
    const tag = new URL(window.location.href).searchParams.get('tag') || regulationTags(item)[0] || '';
    updateRegulationUrl({ tag, id: item.id, title: item.nama });
  }
  reader.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelector('#public-regulation-results')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-pdf-url]');
  if (!button) return;
  const item = publicRegulations.find((regulation) => String(regulation.id) === String(button.dataset.regulationId));
  if (item) openPublicRegulation(item);
});

document.querySelector('#public-regulation-back')?.addEventListener('click', () => {
  const reader = document.querySelector('#public-regulation-reader');
  const frame = document.querySelector('#public-regulation-frame');
  const lockedReader = document.querySelector('#public-regulation-locked-reader');
  reader.hidden = true;
  frame.src = 'about:blank';
  frame.hidden = false;
  lockedReader.hidden = true;
  lockedReader.replaceChildren();
  document.querySelector('#public-regulation-results').hidden = false;
  document.querySelector('#public-regulation-reader').classList.remove('is-fullscreen');
  const fullscreenButton = document.querySelector('#public-regulation-fullscreen');
  fullscreenButton.textContent = 'Layar penuh';
  fullscreenButton.setAttribute('aria-pressed', 'false');
  document.querySelector('#public-regulation-close-fullscreen').hidden = true;
  const currentUrl = new URL(window.location.href);
  updateRegulationUrl({ tag: currentUrl.searchParams.get('tag') || '' }, true);
});

let pdfJsModulePromise;
let publicDraftZoom = 1;
let publicDraftPinchStartDistance = 0;
let publicDraftPinchStartZoom = 1;
let publicDraftControlsTimer = null;
const publicPdfDocumentCache = new Map();
function loadPdfJs() {
  if (!pdfJsModulePromise) {
    pdfJsModulePromise = import('https://unpkg.com/pdfjs-dist@6.3.289/build/pdf.mjs').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@6.3.289/build/pdf.worker.mjs';
      return pdfjs;
    });
  }
  return pdfJsModulePromise;
}

async function loadPublicPdfDocument(action, id) {
  const cacheKey = `${action}:${id}`;
  if (!publicPdfDocumentCache.has(cacheKey)) {
    const documentPromise = (async () => {
      const response = await fetch(`${ARTICLE_API_URL}?action=${encodeURIComponent(action)}&id=${encodeURIComponent(id)}`);
      const result = await response.json();
      if (!result.ok) throw new Error(result.error || 'PDF tidak dapat dimuat.');
      const pdfjs = await loadPdfJs();
      const binary = atob(result.data.base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return pdfjs.getDocument({ data: bytes }).promise;
    })();
    publicPdfDocumentCache.set(cacheKey, documentPromise);
    documentPromise.catch(() => publicPdfDocumentCache.delete(cacheKey));
  }
  return publicPdfDocumentCache.get(cacheKey);
}

async function renderPublicPdf(action, id, container, lockAfterFirstPage = false, freePage = 1) {
  container.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'pdf-reader-message';
  loading.textContent = 'Memuat halaman PDF...';
  container.append(loading);
  try {
    const pdf = await loadPublicPdfDocument(action, id);
    const firstLockedPage = Math.max(0, Math.floor(Number(freePage) || 0)) + 1;
    container.replaceChildren();
    const pageStack = document.createElement('div');
    pageStack.className = 'public-draft-pages';
    pageStack.style.zoom = action === 'draft_pdf' ? String(publicDraftZoom) : '1';
    container.append(pageStack);
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min((container.clientWidth - 32) / baseViewport.width, 1.65);
      const viewport = page.getViewport({ scale });
      const pageFrame = document.createElement('div');
      pageFrame.className = lockAfterFirstPage && pageNumber >= firstLockedPage ? 'pdf-locked-page-frame' : 'pdf-readable-page';
      const canvas = document.createElement('canvas');
      canvas.className = 'locked-pdf-page';
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      const context = canvas.getContext('2d', { alpha: false });
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      await page.render({ canvasContext: context, viewport }).promise;
      pageFrame.append(canvas);
      if (lockAfterFirstPage && pageNumber >= firstLockedPage) {
        const veil = document.createElement('div');
        veil.className = 'pdf-page-locked-veil';
        veil.setAttribute('aria-label', `Halaman ${pageNumber} terkunci`);
        const lock = document.createElement('button');
        lock.type = 'button';
        lock.className = 'pdf-page-lock-icon';
        lock.textContent = String.fromCodePoint(0x1F512);
        lock.setAttribute('aria-label', 'Buka informasi akses dokumen');
        lock.addEventListener('click', openLockPaymentDialog);
        veil.append(lock);
        pageFrame.append(veil);
      }
      pageStack.append(pageFrame);
    }
  } catch (error) {
    container.replaceChildren();
    const message = document.createElement('p');
    message.className = 'pdf-reader-message';
    message.textContent = error.message || 'PDF tidak dapat ditampilkan.';
    container.append(message);
  }
}

function openLockPaymentDialog() {
  const modal = document.querySelector('#lock-payment-modal');
  modal.hidden = false;
  document.querySelector('#lock-payment-ok').focus();
}

function closeLockPaymentDialog() {
  document.querySelector('#lock-payment-modal').hidden = true;
}

document.querySelector('#lock-payment-ok')?.addEventListener('click', closeLockPaymentDialog);
function openContactSuccessDialog() {
  const modal = document.querySelector('#contact-success-modal');
  modal.hidden = false;
  document.querySelector('#contact-success-ok').focus();
}

function closeContactSuccessDialog() {
  document.querySelector('#contact-success-modal').hidden = true;
}

document.querySelector('#contact-success-ok')?.addEventListener('click', closeContactSuccessDialog);
document.querySelector('#contact-success-modal')?.addEventListener('click', (event) => {
  if (event.target.id === 'contact-success-modal') closeContactSuccessDialog();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !document.querySelector('#lock-payment-modal').hidden) closeLockPaymentDialog();
  else if (event.key === 'Escape' && !document.querySelector('#contact-success-modal').hidden) closeContactSuccessDialog();
});

function setPublicRegulationFullscreen(active) {
  const panel = document.querySelector('#public-regulation-reader');
  const button = document.querySelector('#public-regulation-fullscreen');
  const controls = document.querySelector('#public-regulation-float-controls');
  const closeButton = document.querySelector('#public-regulation-close-fullscreen');
  panel.classList.toggle('is-fullscreen', active);
  document.body.classList.toggle('public-regulation-fullscreen', active);
  button.textContent = active ? 'Keluar layar penuh' : 'Layar penuh';
  button.setAttribute('aria-pressed', String(active));
  controls.hidden = false;
  closeButton.hidden = !active;
  showRegulationControls();
}

document.querySelector('#public-regulation-fullscreen')?.addEventListener('click', async () => {
  const panel = document.querySelector('#public-regulation-reader');
  const enteringFullscreen = !panel.classList.contains('is-fullscreen');
  setPublicRegulationFullscreen(enteringFullscreen);
  const canvasReader = document.querySelector('#public-regulation-locked-reader');
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await renderPublicPdf('regulation_pdf', panel.dataset.regulationId, canvasReader, panel.dataset.lockPage3 === 'true', panel.dataset.freePage);
  applyRegulationZoom();
  showRegulationControls();
});
document.querySelector('#public-regulation-fullscreen')?.setAttribute('aria-pressed', 'false');
document.querySelector('#public-regulation-close-fullscreen')?.addEventListener('click', async () => {
  setPublicRegulationFullscreen(false);
  const panel = document.querySelector('#public-regulation-reader');
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await renderPublicPdf('regulation_pdf', panel.dataset.regulationId, document.querySelector('#public-regulation-locked-reader'), panel.dataset.lockPage3 === 'true', panel.dataset.freePage);
  applyRegulationZoom();
  showRegulationControls();
});

const regulationReader = document.querySelector('#public-regulation-reader');
const isRegulationFullscreen = () => regulationReader?.classList.contains('is-fullscreen');
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !isRegulationFullscreen()) return;
  setPublicRegulationFullscreen(false);
  requestAnimationFrame(async () => {
    await renderPublicPdf('regulation_pdf', regulationReader.dataset.regulationId, document.querySelector('#public-regulation-locked-reader'), regulationReader.dataset.lockPage3 === 'true', regulationReader.dataset.freePage);
    applyRegulationZoom();
    showRegulationControls();
  });
});
['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart'].forEach((eventName) => {
  regulationReader?.addEventListener(eventName, (event) => event.preventDefault(), true);
});
document.addEventListener('keydown', (event) => {
  if (!regulationReader?.contains(event.target)) return;
  const key = event.key.toLowerCase();
  const editingShortcut = (event.ctrlKey || event.metaKey) && ['c', 'x', 'v', 's'].includes(key);
  const inspectShortcut = event.key === 'F12' || ((event.ctrlKey || event.metaKey) && event.shiftKey && ['i', 'j', 'c'].includes(key));
  if (editingShortcut || inspectShortcut) event.preventDefault();
});

const regulationScrollArea = document.querySelector('#public-regulation-scroll');
const regulationCanvasArea = document.querySelector('#public-regulation-locked-reader');
let regulationPinchStartDistance = 0;
let regulationPinchStartZoom = 1;
let regulationZoom = 1;
let regulationControlsTimer = null;
const touchDistance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

function hideRegulationControls() {
  const controls = document.querySelector('#public-regulation-float-controls');
  if (!controls) return;
  controls.classList.add('is-hidden');
  controls.setAttribute('aria-hidden', 'true');
  controls.inert = true;
  controls.querySelectorAll('button').forEach((button) => { button.tabIndex = -1; });
}

function showRegulationControls() {
  const controls = document.querySelector('#public-regulation-float-controls');
  if (!controls) return;
  controls.hidden = false;
  controls.classList.remove('is-hidden');
  controls.setAttribute('aria-hidden', 'false');
  controls.inert = false;
  controls.querySelectorAll('button').forEach((button) => { button.tabIndex = button.hidden ? -1 : 0; });
  window.clearTimeout(regulationControlsTimer);
  regulationControlsTimer = window.setTimeout(hideRegulationControls, 2500);
}

['scroll', 'wheel', 'touchstart', 'touchmove', 'pointerdown', 'pointermove'].forEach((eventName) => {
  regulationScrollArea?.addEventListener(eventName, showRegulationControls, { passive: true });
});
document.querySelector('#public-regulation-float-controls')?.addEventListener('pointerdown', showRegulationControls);

function applyRegulationZoom() {
  const pages = regulationCanvasArea?.querySelector('.public-draft-pages');
  if (pages) pages.style.zoom = String(regulationZoom);
  document.querySelector('#public-regulation-zoom-level').textContent = `${Math.round(regulationZoom * 100)}%`;
  document.querySelector('#public-regulation-zoom-out').disabled = regulationZoom <= 0.5;
  document.querySelector('#public-regulation-zoom-in').disabled = regulationZoom >= 3;
}

document.querySelector('#public-regulation-zoom-in')?.addEventListener('click', () => {
  regulationZoom = Math.min(3, Math.round((regulationZoom + 0.1) * 10) / 10);
  applyRegulationZoom();
});
document.querySelector('#public-regulation-zoom-out')?.addEventListener('click', () => {
  regulationZoom = Math.max(0.5, Math.round((regulationZoom - 0.1) * 10) / 10);
  applyRegulationZoom();
});
document.querySelector('#public-regulation-zoom-reset')?.addEventListener('click', () => {
  regulationZoom = 1;
  applyRegulationZoom();
});

regulationScrollArea?.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 2) return;
  regulationPinchStartDistance = touchDistance(event.touches);
  regulationPinchStartZoom = regulationZoom;
}, { passive: true });
regulationScrollArea?.addEventListener('touchmove', (event) => {
  if (event.touches.length !== 2 || !regulationPinchStartDistance) return;
  event.preventDefault();
  regulationZoom = Math.min(3, Math.max(0.5, regulationPinchStartZoom * touchDistance(event.touches) / regulationPinchStartDistance));
  applyRegulationZoom();
}, { passive: false });
regulationScrollArea?.addEventListener('touchend', (event) => {
  if (event.touches.length === 2) {
    regulationPinchStartDistance = touchDistance(event.touches);
    regulationPinchStartZoom = regulationZoom;
  } else regulationPinchStartDistance = 0;
}, { passive: true });
regulationScrollArea?.addEventListener('wheel', (event) => {
  if (!event.ctrlKey || !regulationCanvasArea) return;
  event.preventDefault();
  regulationZoom = Math.min(3, Math.max(0.5, regulationZoom - event.deltaY * 0.01));
  applyRegulationZoom();
}, { passive: false });

async function loadPublicRegulations() {
  try {
    const [regulationResponse, tagResponse] = await Promise.all([
      fetch(`${ARTICLE_API_URL}?action=public_regulations`),
      fetch(`${ARTICLE_API_URL}?action=regulation_tags`),
    ]);
    const [regulationResult, tagResult] = await Promise.all([regulationResponse.json(), tagResponse.json()]);
    if (!regulationResult.ok) throw new Error(regulationResult.error || 'Gagal memuat regulasi.');
    if (!tagResult.ok) throw new Error(tagResult.error || 'Gagal memuat tag regulasi.');
    publicRegulations = regulationResult.data || [];
    publicRegulationTags = tagResult.data || [];
    renderPublicRegulationTags();
    restoreRegulationFromUrl();
  } catch (_) {
    const container = document.querySelector('#public-regulation-tags');
    if (container) {
      container.replaceChildren();
      const error = document.createElement('p');
      error.className = 'regulation-empty';
      error.textContent = 'Regulasi belum dapat dimuat. Silakan coba beberapa saat lagi.';
      container.append(error);
    }
  }
}

function restoreRegulationFromUrl() {
  const url = new URL(window.location.href);
  if ((url.searchParams.get('page') || '').toLowerCase() !== 'regulasi') return;
  const itemId = url.searchParams.get('id');
  const item = itemId ? publicRegulations.find((regulation) => String(regulation.id) === String(itemId)) : null;
  const tag = url.searchParams.get('tag') || (item ? regulationTags(item)[0] : '');
  if (tag) openPublicRegulationsForTag(tag, false);
  if (item) openPublicRegulation(item, false);
}

window.addEventListener('popstate', restoreRegulationFromUrl);

async function loadPublicDraftSections() {
  const catalog = document.querySelector('.draft-catalog');
  if (!catalog) return;
  if (publicDraftCatalogLoadingPromise) return publicDraftCatalogLoadingPromise;
  let cachedSnapshot = null;
  try {
    const storedSnapshot = localStorage.getItem(PUBLIC_DRAFT_CATALOG_CACHE_KEY);
    if (storedSnapshot !== null) {
      const parsed = JSON.parse(storedSnapshot);
      if (Array.isArray(parsed.sections) && Array.isArray(parsed.categories) && Array.isArray(parsed.drafts)) {
        cachedSnapshot = { sections: parsed.sections, categories: parsed.categories, drafts: parsed.drafts };
        renderPublicDraftCatalog(cachedSnapshot, catalog);
        publicDraftCatalogLoaded = true;
      }
    }
  } catch (_) {
    cachedSnapshot = null;
  }
  if (!cachedSnapshot && !publicDraftCatalogLoaded) showPublicDraftCatalogSkeletons(catalog);
  publicDraftCatalogLoadingPromise = (async () => {
    try {
      const response = await fetch(`${ARTICLE_API_URL}?action=public_drafts`, { cache: 'no-store' });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error || 'Gagal memuat section draft.');
      const snapshot = {
        sections: Array.isArray(result.data?.sections) ? result.data.sections : [],
        categories: Array.isArray(result.data?.categories) ? result.data.categories : [],
        drafts: Array.isArray(result.data?.drafts) ? result.data.drafts : [],
      };
      const changed = JSON.stringify(snapshot) !== JSON.stringify(cachedSnapshot);
      if (changed) {
        renderPublicDraftCatalog(snapshot, catalog, Boolean(cachedSnapshot));
        try { localStorage.setItem(PUBLIC_DRAFT_CATALOG_CACHE_KEY, JSON.stringify(snapshot)); } catch (_) {}
      }
      publicDraftCatalogLoaded = true;
    } catch (_) {
      if (cachedSnapshot || publicDraftCatalogLoaded) return;
      const message = document.createElement('p');
      message.className = 'draft-catalog-empty';
      message.textContent = 'Draft dokumen belum dapat dimuat. Buka tab ini lagi untuk mencoba kembali.';
      catalog.replaceChildren(message);
      catalog.setAttribute('aria-busy', 'false');
    } finally {
      publicDraftCatalogLoadingPromise = null;
    }
  })();
  return publicDraftCatalogLoadingPromise;
}

function showPublicDraftCatalogSkeletons(catalog) {
  catalog.replaceChildren();
  catalog.setAttribute('aria-busy', 'true');
  for (let sectionIndex = 0; sectionIndex < 2; sectionIndex += 1) {
    const column = document.createElement('section');
    column.className = 'draft-catalog-column draft-catalog-skeleton';
    const heading = document.createElement('div');
    heading.className = 'draft-skeleton-heading';
    heading.append(createSkeletonLine('draft-skeleton-title'), createSkeletonLine('draft-skeleton-sort'));
    column.append(heading);
    for (let rowIndex = 0; rowIndex < 5; rowIndex += 1) {
      const row = document.createElement('div');
      row.className = 'draft-skeleton-row';
      row.append(createSkeletonLine('draft-skeleton-category'));
      column.append(row);
    }
    catalog.append(column);
  }
}

function renderPublicDraftCatalog(data, catalog, useHandoff = false) {
    const sections = (data.sections || [])
      .filter((section) => section.statusShow !== false && String(section.statusShow).toLowerCase() !== 'false')
      .sort((a, b) => (Number(a.urutan) || 0) - (Number(b.urutan) || 0));
    publicDraftCache = (data.drafts || []).filter((draft) => draft.statusPublish === true || String(draft.statusPublish).toLowerCase() === 'true');
    const drafts = publicDraftCache;
    const categories = data.categories || [];
    const visibleCategoryIds = new Set(categories
      .filter((category) => category.statusShow !== false && String(category.statusShow).toLowerCase() !== 'false')
      .map((category) => String(category.id)));
    catalog.replaceChildren();
    catalog.setAttribute('aria-busy', 'false');
    sections.forEach((section) => {
      const column = document.createElement('section');
      column.className = `draft-catalog-column${useHandoff ? ' draft-catalog-enter' : ''}`;
      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'draft-catalog-heading';
      const heading = document.createElement('h2');
      heading.textContent = section.nama;
      sectionHeader.append(heading);
      column.append(sectionHeader);
      const sectionDrafts = drafts.filter((draft) => {
        if (String(draft.sectionId || (draft.sectionIds || [])[0] || '') !== String(section.id)) return false;
        const categoryId = String(draft.categoryId || '');
        return !categoryId || visibleCategoryIds.has(categoryId);
      });
      if (sectionDrafts.length) {
        const content = document.createElement('div');
        content.className = 'draft-section-items';
        const showAll = document.createElement('button');
        showAll.type = 'button';
        showAll.className = 'draft-show-all';
        showAll.textContent = 'Lihat semua...';
        let sortedDrafts = [];
        let renderedCount = 0;
        let expanded = false;
        let lazyObserver = null;
        const categoryGroups = new Map();
        const createDraftItem = (draft) => {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = '#preview-draft';
          link.dataset.publicDraftId = draft.id;
          link.textContent = draft.judul;
          item.append(link);
          return item;
        };
        const appendDraft = (draft) => {
          const categoryId = String(draft.categoryId || '__uncategorized__');
          let group = categoryGroups.get(categoryId);
          if (!group) {
            const category = categories.find((item) => String(item.id) === categoryId);
            const details = document.createElement('details');
            details.className = 'draft-public-category';
            details.open = false;
            const categoryHeading = document.createElement('summary');
            categoryHeading.textContent = category?.nama || 'Belum dikategorikan';
            const list = document.createElement('ul');
            details.append(categoryHeading, list);
            content.append(details);
            categoryGroups.set(categoryId, list);
            group = list;
          }
          group.append(createDraftItem(draft));
        };
        const appendBatch = () => {
          const oldSentinel = content.querySelector('.draft-lazy-sentinel');
          if (oldSentinel && lazyObserver) lazyObserver.unobserve(oldSentinel);
          oldSentinel?.remove();
          const nextCount = Math.min(renderedCount + 10, sortedDrafts.length);
          while (renderedCount < nextCount) appendDraft(sortedDrafts[renderedCount++]);
          if (!expanded || renderedCount >= sortedDrafts.length) {
            lazyObserver?.disconnect();
            lazyObserver = null;
            showAll.hidden = true;
            return;
          }
          if ('IntersectionObserver' in window) {
            const sentinel = document.createElement('div');
            sentinel.className = 'draft-lazy-sentinel';
            sentinel.setAttribute('aria-hidden', 'true');
            content.append(sentinel);
            lazyObserver ||= new IntersectionObserver((entries) => {
              if (entries.some((entry) => entry.isIntersecting)) appendBatch();
            }, { rootMargin: '220px 0px' });
            lazyObserver.observe(sentinel);
            showAll.hidden = true;
          } else {
            showAll.hidden = false;
            showAll.textContent = `Muat 10 lagi (${sortedDrafts.length - renderedCount} tersisa)`;
          }
        };
        const renderDrafts = () => {
          lazyObserver?.disconnect();
          lazyObserver = null;
          content.replaceChildren();
          categoryGroups.clear();
          const categoryName = (draft) => categories.find((category) => String(category.id) === String(draft.categoryId || ''))?.nama || 'Belum dikategorikan';
          sortedDrafts = [...sectionDrafts].sort((a, b) => categoryName(a).localeCompare(categoryName(b), 'id', { sensitivity: 'base' })
            || (new Date(b.tanggalUpload || 0).getTime() || 0) - (new Date(a.tanggalUpload || 0).getTime() || 0));
          renderedCount = 0;
          expanded = false;
          showAll.hidden = sortedDrafts.length <= 10;
          showAll.textContent = 'Lihat semua...';
          const nextCount = Math.min(10, sortedDrafts.length);
          while (renderedCount < nextCount) appendDraft(sortedDrafts[renderedCount++]);
        };
        showAll.addEventListener('click', () => {
          if (!expanded) {
            expanded = true;
            showAll.hidden = true;
          } else appendBatch();
          if (expanded && renderedCount < sortedDrafts.length) {
            if ('IntersectionObserver' in window) appendBatch();
            else {
              showAll.textContent = `Muat 10 lagi (${sortedDrafts.length - renderedCount} tersisa)`;
              showAll.hidden = false;
            }
          }
        });
        renderDrafts();
        column.append(content, showAll);
      } else {
        const empty = document.createElement('p');
        empty.className = 'draft-catalog-empty';
        empty.textContent = 'Belum ada draft pada section ini.';
        column.append(empty);
      }
      catalog.append(column);
    });
    if (!sections.length) {
      const empty = document.createElement('p');
      empty.className = 'draft-catalog-empty';
      empty.textContent = 'Belum ada section draft dokumen.';
      catalog.append(empty);
    }
    if (useHandoff) requestAnimationFrame(() => catalog.querySelectorAll('.draft-catalog-enter').forEach((column) => column.classList.add('is-ready')));
}

loadPublicRegulations();

document.querySelector('.draft-catalog')?.addEventListener('click', (event) => {
  const link = event.target.closest('[data-public-draft-id]');
  if (!link) return;
  event.preventDefault();
  const draft = publicDraftCache.find((item) => String(item.id) === String(link.dataset.publicDraftId));
  if (draft) openPublicDraftPreview(draft);
});

function openPublicDraftPreview(draft) {
  const reader = document.querySelector('#public-draft-reader');
  const scroll = document.querySelector('#public-draft-reader-scroll');
  const hasRenderedDocument = reader.dataset.draftId === String(draft.id) && scroll.querySelector('canvas');
  if (!hasRenderedDocument) publicDraftZoom = 1;
  document.querySelector('#public-draft-reader-title').textContent = draft.judul || 'Preview Draft';
  updatePublicDraftZoomControls();
  reader.hidden = false;
  reader.classList.remove('is-fullscreen');
  updatePublicDraftFullscreenState();
  reader.classList.add('is-open');
  reader.dataset.draftId = String(draft.id);
  document.body.classList.add('public-draft-preview-open');
  showPublicDraftControls();
  if (!hasRenderedDocument || reader.dataset.renderedFullscreen === 'true') {
    renderPublicPdf('draft_pdf', draft.id, scroll).then(() => {
      reader.dataset.renderedFullscreen = 'false';
      updatePublicDraftZoomControls();
      showPublicDraftControls();
    });
  }
}

function hidePublicDraftControls() {
  const controls = document.querySelector('#public-draft-float-controls');
  controls.classList.add('is-hidden');
  controls.setAttribute('aria-hidden', 'true');
  controls.inert = true;
  controls.querySelectorAll('button').forEach((button) => { button.tabIndex = -1; });
}

function showPublicDraftControls() {
  const controls = document.querySelector('#public-draft-float-controls');
  controls.classList.remove('is-hidden');
  controls.setAttribute('aria-hidden', 'false');
  controls.inert = false;
  controls.querySelectorAll('button').forEach((button) => { button.tabIndex = 0; });
  window.clearTimeout(publicDraftControlsTimer);
  publicDraftControlsTimer = window.setTimeout(hidePublicDraftControls, 2500);
}

['scroll', 'wheel', 'touchstart', 'touchmove', 'pointerdown'].forEach((eventName) => {
  document.querySelector('#public-draft-reader-scroll')?.addEventListener(eventName, showPublicDraftControls, { passive: true });
});
document.querySelector('#public-draft-float-controls')?.addEventListener('pointerdown', showPublicDraftControls);

const publicDraftScrollArea = document.querySelector('#public-draft-reader-scroll');
publicDraftScrollArea?.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 2) return;
  publicDraftPinchStartDistance = touchDistance(event.touches);
  publicDraftPinchStartZoom = publicDraftZoom;
}, { passive: true });
publicDraftScrollArea?.addEventListener('touchmove', (event) => {
  if (event.touches.length !== 2 || !publicDraftPinchStartDistance) return;
  event.preventDefault();
  publicDraftZoom = Math.min(3, Math.max(0.5, publicDraftPinchStartZoom * touchDistance(event.touches) / publicDraftPinchStartDistance));
  updatePublicDraftZoomControls();
  showPublicDraftControls();
}, { passive: false });
publicDraftScrollArea?.addEventListener('touchend', (event) => {
  if (event.touches.length === 2) {
    publicDraftPinchStartDistance = touchDistance(event.touches);
    publicDraftPinchStartZoom = publicDraftZoom;
  } else publicDraftPinchStartDistance = 0;
}, { passive: true });

function updatePublicDraftZoomControls() {
  const percent = Math.round(publicDraftZoom * 100);
  document.querySelector('#public-draft-zoom-level').textContent = `${percent}%`;
  document.querySelector('#public-draft-zoom-out').disabled = publicDraftZoom <= 0.5;
  document.querySelector('#public-draft-zoom-in').disabled = publicDraftZoom >= 3;
  const pages = document.querySelector('#public-draft-reader-scroll .public-draft-pages');
  if (pages) pages.style.zoom = String(publicDraftZoom);
}

document.querySelector('#public-draft-zoom-in')?.addEventListener('click', () => {
  showPublicDraftControls();
  publicDraftZoom = Math.min(3, Math.round((publicDraftZoom + 0.1) * 10) / 10);
  updatePublicDraftZoomControls();
});
document.querySelector('#public-draft-zoom-out')?.addEventListener('click', () => {
  showPublicDraftControls();
  publicDraftZoom = Math.max(0.5, Math.round((publicDraftZoom - 0.1) * 10) / 10);
  updatePublicDraftZoomControls();
});
document.querySelector('#public-draft-zoom-fit')?.addEventListener('click', () => {
  showPublicDraftControls();
  publicDraftZoom = 1;
  updatePublicDraftZoomControls();
});

function updatePublicDraftFullscreenState() {
  const reader = document.querySelector('#public-draft-reader');
  const active = reader.classList.contains('is-fullscreen');
  document.querySelector('#public-draft-close-fullscreen').hidden = !active;
  document.querySelector('#public-draft-fullscreen').hidden = active;
  document.querySelector('#public-draft-close-fullscreen').tabIndex = active ? 0 : -1;
}

async function setPublicDraftFullscreen(active) {
  const reader = document.querySelector('#public-draft-reader');
  reader.classList.toggle('is-fullscreen', active);
  updatePublicDraftFullscreenState();
  showPublicDraftControls();
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await renderPublicPdf('draft_pdf', reader.dataset.draftId, document.querySelector('#public-draft-reader-scroll'));
  reader.dataset.renderedFullscreen = String(active);
  updatePublicDraftZoomControls();
  showPublicDraftControls();
}

document.querySelector('#public-draft-fullscreen')?.addEventListener('click', () => setPublicDraftFullscreen(true));

document.querySelector('#public-draft-close-fullscreen')?.addEventListener('click', () => setPublicDraftFullscreen(false));

function closePublicDraftPreview() {
  const reader = document.querySelector('#public-draft-reader');
  window.clearTimeout(publicDraftControlsTimer);
  hidePublicDraftControls();
  reader.classList.remove('is-fullscreen');
  updatePublicDraftFullscreenState();
  reader.classList.remove('is-open');
  reader.hidden = true;
  document.body.classList.remove('public-draft-preview-open');
}

window.addEventListener('pageshow', dismissPublicDraftReader);

document.querySelector('#public-draft-close')?.addEventListener('click', closePublicDraftPreview);
document.addEventListener('keydown', (event) => {
  const reader = document.querySelector('#public-draft-reader');
  if (event.key !== 'Escape' || reader.hidden) return;
  if (reader.classList.contains('is-fullscreen')) {
    setPublicDraftFullscreen(false);
  } else closePublicDraftPreview();
});
['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart'].forEach((eventName) => {
  document.querySelector('#public-draft-reader')?.addEventListener(eventName, (event) => event.preventDefault());
});

document.querySelectorAll('.regulation-letter').forEach((button) => {
  button.addEventListener('click', () => {
    const letter = button.dataset.letter;
    document.querySelectorAll('.regulation-letter').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    let visibleCount = 0;
    document.querySelectorAll('.regulation-tag-group').forEach((group) => {
      group.hidden = group.dataset.tagLetter !== letter;
      if (!group.hidden) visibleCount += 1;
    });
    const emptyState = document.querySelector('.regulation-empty');
    if (emptyState) emptyState.hidden = visibleCount > 0;
  });
});
