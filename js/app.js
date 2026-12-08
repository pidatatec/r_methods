const pageBySlug = Object.fromEntries(pages.map(page => [page.slug, page]));
const categories = ['Statistics & Data Analysis', 'R Programming', 'Courses', 'Consulting', 'R-Methods'];
const consultingArticleSlugs = [
  'supply-chain-optimization-as-solution-to-pharmaceutical-industry',
  'healthcare-analytics-transforming-healthcare-with-data-consulting-for-hospitals'
];
const rootPath = document.body.dataset.root || '';
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[character]));

function localizeContentLinks(content) {
  return content.replace(/href=(["'])https?:\/\/(?:www\.)?rmethods\.com\/([^"'#?]*)\1/gi, (match, quote, path) => {
    const slug = path.replace(/\/+$/, '').split('/').pop();
    const topLevelPages = {
      training: 'training.html',
      consulting: 'consulting.html',
      'about-r-methods': 'about.html',
      'contact-us': 'contact.html'
    };
    if (topLevelPages[slug]) return `href=${quote}${rootPath}${topLevelPages[slug]}${quote}`;
    if (consultingArticleSlugs.includes(slug)) return `href=${quote}${rootPath}${slug}.html${quote}`;
    if (pageBySlug[slug]) return `href=${quote}#${encodeURIComponent(slug)}${quote}`;
    return match;
  });
}

function closeMenu() {
  document.getElementById('mainNav').classList.remove('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
}

function setActiveNav(route) {
  const activeNav = route === 'about-r-methods'
    ? 'about'
    : route === 'contact-us'
      ? 'contact'
      : route;
  document.querySelectorAll('.nav a[data-nav]').forEach(link => {
    link.classList.toggle('active', link.dataset.nav === activeNav);
  });
}

function clearPageHash() {
  if (location.hash) {
    history.replaceState(null, '', `${location.pathname}${location.search}`);
  }
}

function showHome() {
  document.getElementById('homeHero').hidden = false;
  document.querySelectorAll('.section, .band, .library').forEach(element => {
    element.hidden = false;
  });
  document.getElementById('insightsIndex').hidden = true;
  document.getElementById('reader').hidden = true;
  clearPageHash();
  setActiveNav('home');
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openPage(slug) {
  const page = pageBySlug[slug];
  if (!page) return false;

  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section, .band, .library, #insightsIndex').forEach(element => {
    element.hidden = true;
  });
  document.getElementById('reader').hidden = false;
  document.getElementById('sidebar').hidden = false;

  const content = page.content
    ? localizeContentLinks(page.content)
    : '<div class="empty-note">This page was listed in the supplied export, but no page content was included.</div>';
  document.getElementById('article').innerHTML = `<div class="article-top"><div class="crumb">${escapeHtml(page.category)}</div><h1>${escapeHtml(page.title)}</h1></div>${content}`;
  document.querySelectorAll('.side-link').forEach(link => {
    link.classList.toggle('active', link.dataset.slug === slug);
  });
  if (['training', 'consulting', 'about-r-methods', 'contact-us'].includes(slug)) {
    setActiveNav(slug);
  }

  if (document.body.dataset.page === 'home') {
    history.replaceState(null, '', `#${encodeURIComponent(slug)}`);
  }
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  return true;
}

function renderSide(filter = '') {
  const root = document.getElementById('sideGroups');
  root.innerHTML = '';
  categories.forEach(category => {
    const matches = pages.filter(page =>
      page.category === category &&
      `${page.title} ${page.slug}`.toLowerCase().includes(filter.toLowerCase())
    );
    if (!matches.length) return;
    const group = document.createElement('div');
    group.className = 'group';
    group.innerHTML = `<h4>${escapeHtml(category)}</h4>${matches.map(page =>
      `<a class="side-link" data-action="open-page" data-slug="${escapeHtml(page.slug)}" href="#${encodeURIComponent(page.slug)}">${escapeHtml(page.title)}</a>`
    ).join('')}`;
    root.appendChild(group);
  });
}

function renderLibrary() {
  const query = document.getElementById('librarySearch').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const matches = pages.filter(page =>
    (!category || page.category === category) &&
    `${page.title} ${page.slug} ${page.content.replace(/<[^>]*>/g, ' ')}`.toLowerCase().includes(query)
  );
  const visiblePages = matches.slice(0, 90);
  document.getElementById('libraryGrid').innerHTML = visiblePages.map(page =>
    `<a class="library-card" data-action="open-page" data-slug="${escapeHtml(page.slug)}" href="#${encodeURIComponent(page.slug)}"><span>${escapeHtml(page.title)}</span><small>${escapeHtml(page.category)} ↗</small></a>`
  ).join('');
  document.getElementById('resultCount').textContent = `Showing ${visiblePages.length} of ${matches.length} matching pages`;
}

function showLearning(targetId = 'learning') {
  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section').forEach(section => {
    section.hidden = section.id !== 'learning';
  });
  document.querySelectorAll('.band').forEach(section => {
    section.hidden = true;
  });
  document.querySelector('.library').hidden = false;
  document.getElementById('insightsIndex').hidden = true;
  document.getElementById('reader').hidden = true;
  clearPageHash();
  setActiveNav('learning');
  closeMenu();
  document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });
}

function renderInsightsIndex() {
  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section, .band, .library, #reader').forEach(element => {
    element.hidden = true;
  });
  document.getElementById('insightsIndex').hidden = false;
  clearPageHash();
  document.getElementById('insightsGrid').innerHTML = consultingArticleSlugs.map(slug => {
    const page = pageBySlug[slug];
    if (!page) return '';
    const description = page.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    const articlePath = `${encodeURIComponent(slug)}.html`;
    return `<article class="insight-card"><div class="kicker">${escapeHtml(page.category)}</div><h2><a href="${articlePath}">${escapeHtml(page.title)}</a></h2><p>${escapeHtml(description)}…</p><a class="read-more" href="${articlePath}">Read article →</a></article>`;
  }).join('');
}

function navigateToLink(link) {
  const target = new URL(link.href, location.href);
  if (target.origin !== location.origin) return false;

  const filename = target.pathname.split('/').pop();
  if (filename === 'index.html' || !filename) {
    showHome();
    return true;
  }
  if (filename === 'learning.html') {
    showLearning(target.hash === '#library' ? 'library' : 'learning');
    return true;
  }
  if (filename === 'insights.html') {
    renderInsightsIndex();
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }

  const pageSlug = filename === 'about.html'
    ? 'about-r-methods'
    : filename === 'contact.html'
      ? 'contact-us'
      : filename.replace(/\.html$/, '');
  if (pageBySlug[pageSlug]) return openPage(pageSlug);

  const hash = decodeURIComponent(target.hash.slice(1));
  if (hash === 'learning') {
    showLearning();
    return true;
  }
  if (hash === 'library') {
    showLearning('library');
    return true;
  }
  return pageBySlug[hash] ? openPage(hash) : false;
}

document.getElementById('librarySearch').addEventListener('input', renderLibrary);
document.getElementById('categoryFilter').addEventListener('change', renderLibrary);
document.getElementById('sideSearch').addEventListener('input', event => renderSide(event.target.value));
document.getElementById('menuToggle').addEventListener('click', event => {
  const isOpen = document.getElementById('mainNav').classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;

  if (link.dataset.action) {
    event.preventDefault();
    if (link.dataset.action === 'show-home') {
      showHome();
    } else if (link.dataset.action === 'show-learning') {
      showLearning();
    } else if (link.dataset.action === 'open-page') {
      openPage(link.dataset.slug);
    } else if (link.dataset.action === 'filter-library') {
      document.getElementById('categoryFilter').value = link.dataset.category;
      renderLibrary();
      document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }

  if (link.closest('.nav')) {
    event.preventDefault();
    if (link.dataset.nav === 'home') {
      showHome();
    } else if (link.dataset.nav === 'learning') {
      showLearning();
    } else {
      navigateToLink(link);
      closeMenu();
    }
    return;
  }

  if (navigateToLink(link)) {
    event.preventDefault();
    return;
  }

});
window.addEventListener('hashchange', () => {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (pageBySlug[slug]) openPage(slug);
});

document.getElementById('year').textContent = new Date().getFullYear();
renderSide();
renderLibrary();

const pageRoute = document.body.dataset.page;
setActiveNav(pageRoute);
if (pageRoute === 'insights') {
  renderInsightsIndex();
} else if (pageRoute === 'article') {
  openPage(document.body.dataset.articleSlug);
} else if (pageRoute === 'learning') {
  showLearning();
} else if (pageRoute && pageRoute !== 'home') {
  openPage(pageRoute);
} else {
  const initialSlug = decodeURIComponent(location.hash.slice(1));
  if (pageBySlug[initialSlug]) openPage(initialSlug);
}
