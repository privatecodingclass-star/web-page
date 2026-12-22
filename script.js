const menuButton = document.querySelector('.menu-toggle');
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

function showPage(page, activeTarget) {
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
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHome(target = '#beranda') {
  viewPages.forEach((page) => { page.hidden = true; });
  homeSections.forEach((section) => { section.hidden = false; });
  setActiveNavigation(target === '#artikel' ? '#artikel-view' : target);
}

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

const ARTICLE_API_URL = 'https://script.google.com/macros/s/AKfycby8OKwdTQe9axjA_D6tdBFpL73KFlvq5B2eQlqQzCIzzi2b9c8Yf7e71OiTUxdSw4aZ/exec';
let publicArticles = [];
let activeArticleCategory = 'semua';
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

function articleExcerpt(html, limit = 190) {
  const node = document.createElement('div');
  node.innerHTML = html || '';
  const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
}

function articleDate(article) {
  if (!article.tanggalPublish) return '';
  const date = new Date(article.tanggalPublish);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function makeArticleCard(article, index, featured = false) {
  const card = document.createElement('article');
  card.className = featured ? 'article-card' : 'article-list-card';
  const tags = articleTags(article);
  if (featured) {
    const imageLink = document.createElement('a');
    imageLink.className = `article-image image-${['one', 'two', 'three'][index % 3]}`;
    imageLink.href = `#artikel-view?id=${encodeURIComponent(article.id)}`;
    imageLink.dataset.articleId = article.id;
    imageLink.setAttribute('aria-label', `Baca artikel ${article.judul || ''}`);
    if (article.gambar) imageLink.style.backgroundImage = `linear-gradient(120deg,rgba(2,28,90,.16),rgba(31,47,37,.08)),url(${JSON.stringify(article.gambar)})`;
    const number = document.createElement('span');
    number.className = 'image-index';
    number.textContent = String(index + 1).padStart(2, '0');
    imageLink.append(number);
    if (!article.gambar) {
      const symbol = document.createElement('span');
      symbol.className = 'image-symbol';
      symbol.textContent = '§';
      imageLink.append(symbol);
    }
    card.append(imageLink);
    const meta = document.createElement('div');
    meta.className = 'article-meta';
    const category = document.createElement('span');
    category.textContent = tags[0] || 'Artikel';
    const duration = document.createElement('span');
    duration.textContent = `· ${article.durasiBaca || '—'} MENIT BACA`;
    meta.append(category, duration);
    card.append(meta);
  } else {
    card.className = 'article-list-card';
    card.dataset.articleCategory = tags.map((tag) => tag.toLowerCase()).join('|');
    const label = document.createElement('span');
    label.className = 'article-list-category';
    label.textContent = tags.length ? tags.join(' · ') : 'Artikel';
    card.append(label);
  }
  const heading = document.createElement(featured ? 'h3' : 'h2');
  const link = document.createElement('a');
  link.href = `#artikel-view?id=${encodeURIComponent(article.id)}`;
  link.dataset.articleId = article.id;
  link.textContent = article.judul || '(Tanpa judul)';
  heading.append(link);
  card.append(heading);
  const excerpt = document.createElement('p');
  excerpt.textContent = articleExcerpt(article.isi) || 'Artikel hukum dari RelasiHukum.com.';
  card.append(excerpt);
  if (!featured) {
    const info = document.createElement('span');
    info.className = 'article-list-meta';
    info.textContent = [article.penulis, articleDate(article), article.durasiBaca ? `${article.durasiBaca} menit baca` : ''].filter(Boolean).join(' · ');
    card.append(info);
  }
  return card;
}

async function openPublicArticle(id) {
  const detail = document.querySelector('#public-article-detail');
  const browser = document.querySelector('#public-article-browser');
  const hero = articlePage.querySelector('.article-page-hero');
  if (!detail || !browser) return;
  showPage(articlePage, '#artikel-view');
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
    back.textContent = '← Kembali ke daftar artikel';
    back.addEventListener('click', () => {
      detail.hidden = true;
      browser.hidden = false;
      if (hero) hero.hidden = false;
      history.replaceState(null, '', '#artikel-view');
    });
    const heading = document.createElement('h1');
    heading.className = 'article-detail-title';
    heading.classList.add('article-detail-reveal');
    heading.textContent = article.judul || '(Tanpa judul)';
    const meta = document.createElement('div');
    meta.className = 'article-detail-meta';
    meta.textContent = [article.penulis, articleDate(article), article.durasiBaca ? `${article.durasiBaca} menit baca` : '', article.lokasi].filter(Boolean).join(' · ');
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
    const tags = articleTags(article);
    if (tags.length) {
      const tagLine = document.createElement('p');
      tagLine.className = 'article-detail-tags';
      tagLine.textContent = tags.join(' · ');
      detail.append(tagLine);
    }
    const body = document.createElement('div');
    body.className = 'article-detail-body';
    body.classList.add('article-detail-reveal');
    body.innerHTML = article.isi || '<p>Belum ada isi artikel.</p>';
    detail.append(body);
    observeArticleReveal(detail);
    if (article.referensi) {
      const reference = document.createElement('p');
      reference.className = 'article-detail-reference';
      reference.textContent = `Referensi: ${article.referensi}`;
      detail.append(reference);
    }
    history.replaceState(null, '', `#artikel-view?id=${encodeURIComponent(id)}`);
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
    back.textContent = '← Kembali ke daftar artikel';
    back.addEventListener('click', () => { detail.hidden = true; browser.hidden = false; if (hero) hero.hidden = false; history.replaceState(null, '', '#artikel-view'); });
    detail.append(back);
  }
}

document.querySelector('main')?.addEventListener('click', (event) => {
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
      button.textContent = tag === 'semua' ? 'Semua' : tag;
      categories.append(button);
    });
  }
  renderPublicArticleList();
}

function renderPublicArticleList() {
  const results = document.querySelector('.article-results');
  if (!results) return;
  results.replaceChildren();
  const shown = activeArticleCategory === 'semua' ? publicArticles : publicArticles.filter((article) => articleTags(article).some((tag) => tag.toLowerCase() === activeArticleCategory.toLowerCase()));
  if (!shown.length) {
    const empty = document.createElement('p');
    empty.className = 'article-empty';
    empty.textContent = publicArticles.length ? 'Belum ada artikel pada kategori ini.' : 'Belum ada artikel yang dipublikasikan.';
    results.append(empty);
    return;
  }
  shown.forEach((article, index) => results.append(makeArticleCard(article, index)));
  observeArticleReveal(results);
}

document.querySelector('.article-categories')?.addEventListener('click', (event) => {
  const button = event.target.closest('.category-button');
  if (!button) return;
  activeArticleCategory = button.dataset.category;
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

function openPublicRegulationsForTag(tagName) {
  const browser = document.querySelector('#public-regulation-browser');
  const results = document.querySelector('#public-regulation-results');
  const hero = regulationPage.querySelector('.article-page-hero');
  if (!browser || !results) return;
  showPage(regulationPage, '#regulasi-view');
  browser.hidden = true;
  if (hero) hero.hidden = true;
  results.hidden = false;
  results.replaceChildren();
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'regulation-back';
  back.textContent = '← Kembali ke Regulasi';
  back.addEventListener('click', () => { results.hidden = true; browser.hidden = false; if (hero) hero.hidden = false; });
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

function toDrivePreviewUrl(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(/\/file\/d\/([^/]+)/);
    const id = url.searchParams.get('id') || (match && match[1]);
    return id ? `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview` : value;
  } catch (_) { return value; }
}

document.querySelector('#public-regulation-results')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-pdf-url]');
  if (!button) return;
  const reader = document.querySelector('#public-regulation-reader');
  const results = document.querySelector('#public-regulation-results');
  const browser = document.querySelector('#public-regulation-browser');
  const hero = regulationPage.querySelector('.article-page-hero');
  const frame = document.querySelector('#public-regulation-frame');
  const lockedReader = document.querySelector('#public-regulation-locked-reader');
  document.querySelector('#public-regulation-title').textContent = button.textContent;
  results.hidden = true;
  browser.hidden = true;
  if (hero) hero.hidden = true;
  reader.hidden = false;
  if (button.dataset.lockPage3 === 'true') {
    frame.hidden = true;
    lockedReader.hidden = false;
    renderLockedPdf(button.dataset.regulationId, lockedReader);
  } else {
    lockedReader.hidden = true;
    lockedReader.replaceChildren();
    frame.hidden = false;
    frame.src = toDrivePreviewUrl(button.dataset.pdfUrl);
  }
  reader.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  document.querySelector('#public-regulation-fullscreen').textContent = 'Layar penuh';
});

let pdfJsModulePromise;
function loadPdfJs() {
  if (!pdfJsModulePromise) {
    pdfJsModulePromise = import('https://unpkg.com/pdfjs-dist@6.3.289/build/pdf.mjs').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@6.3.289/build/pdf.worker.mjs';
      return pdfjs;
    });
  }
  return pdfJsModulePromise;
}

async function renderLockedPdf(id, container) {
  container.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'pdf-reader-message';
  loading.textContent = 'Memuat halaman PDF...';
  container.append(loading);
  try {
    const response = await fetch(`${ARTICLE_API_URL}?action=regulation_pdf&id=${encodeURIComponent(id)}`);
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || 'PDF tidak dapat dimuat.');
    const pdfjs = await loadPdfJs();
    const binary = atob(result.data.base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    const pdf = await pdfjs.getDocument({ data: bytes }).promise;
    container.replaceChildren();
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min((container.clientWidth - 32) / baseViewport.width, 1.65);
      const viewport = page.getViewport({ scale });
      const pageFrame = document.createElement('div');
      pageFrame.className = pageNumber === 1 ? 'pdf-readable-page' : 'pdf-locked-page-frame';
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
      if (pageNumber > 1) {
        const veil = document.createElement('div');
        veil.className = 'pdf-page-locked-veil';
        veil.setAttribute('aria-label', `Halaman ${pageNumber} terkunci`);
        const lock = document.createElement('button');
        lock.type = 'button';
        lock.className = 'pdf-page-lock-icon';
        lock.textContent = '🔒';
        lock.setAttribute('aria-label', 'Buka informasi akses dokumen');
        lock.addEventListener('click', openLockPaymentDialog);
        veil.append(lock);
        pageFrame.append(veil);
      }
      container.append(pageFrame);
    }
  } catch (error) {
    container.replaceChildren();
    const message = document.createElement('p');
    message.className = 'pdf-reader-message';
    message.textContent = error.message || 'PDF terkunci tidak dapat ditampilkan.';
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
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !document.querySelector('#lock-payment-modal').hidden) closeLockPaymentDialog();
});

document.querySelector('#public-regulation-fullscreen')?.addEventListener('click', async () => {
  const panel = document.querySelector('#public-regulation-reader');
  const button = document.querySelector('#public-regulation-fullscreen');
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (panel.requestFullscreen) {
      await panel.requestFullscreen();
    } else {
      panel.classList.toggle('is-fullscreen');
    }
  } catch (_) {
    panel.classList.toggle('is-fullscreen');
  }
  button.textContent = document.fullscreenElement || panel.classList.contains('is-fullscreen') ? 'Keluar layar penuh' : 'Layar penuh';
});
document.addEventListener('fullscreenchange', () => {
  const button = document.querySelector('#public-regulation-fullscreen');
  const panel = document.querySelector('#public-regulation-reader');
  if (button && !panel.hidden) button.textContent = document.fullscreenElement || panel.classList.contains('is-fullscreen') ? 'Keluar layar penuh' : 'Layar penuh';
});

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

loadPublicRegulations();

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
