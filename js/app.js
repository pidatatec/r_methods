const pageBySlug = Object.fromEntries(pages.map(page => [page.slug, page]));
const categories = ['Statistics & Data Analysis', 'R Programming', 'Courses', 'Consulting', 'R-Methods'];
const blogSlugs = [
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
    if (blogSlugs.includes(slug)) return `href=${quote}${rootPath}blogs/${slug}.html${quote}`;
    if (pageBySlug[slug]) return `href=${quote}#${encodeURIComponent(slug)}${quote}`;
    return match;
  });
}

function closeMenu() {
  document.getElementById('mainNav').classList.remove('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
}

function openPage(slug) {
  const page = pageBySlug[slug];
  if (!page) return false;

  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section, .band, .library, #blogIndex').forEach(element => {
    element.hidden = true;
  });
  document.getElementById('reader').hidden = false;
  document.getElementById('sidebar').hidden = document.body.dataset.page === 'blog-post';

  const content = page.content
    ? localizeContentLinks(page.content)
    : '<div class="empty-note">This page was listed in the supplied export, but no page content was included.</div>';
  const backLink = document.body.dataset.page === 'blog-post'
    ? '<a class="back-link" href="index.html">← Back to insights</a>'
    : '';
  document.getElementById('article').innerHTML = `${backLink}<div class="article-top"><div class="crumb">${escapeHtml(page.category)}</div><h1>${escapeHtml(page.title)}</h1></div>${content}`;
  document.querySelectorAll('.side-link').forEach(link => {
    link.classList.toggle('active', link.dataset.slug === slug);
  });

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
    group.innerHTML = `<h2>${escapeHtml(category)}</h2>${matches.map(page =>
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
  document.getElementById('libraryGrid').innerHTML = matches.map(page =>
    `<a class="library-card" data-action="open-page" data-slug="${escapeHtml(page.slug)}" href="#${encodeURIComponent(page.slug)}"><span>${escapeHtml(page.title)}</span><small>${escapeHtml(page.category)} ↗</small></a>`
  ).join('');
  document.getElementById('resultCount').textContent = `Showing ${matches.length} matching pages`;
}

function showLearning() {
  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section').forEach(section => {
    section.hidden = section.id !== 'learning';
  });
  document.querySelectorAll('.band').forEach(section => {
    section.hidden = true;
  });
  document.querySelector('.library').hidden = false;
  document.getElementById('blogIndex').hidden = true;
  document.getElementById('reader').hidden = true;
}

function renderBlogIndex() {
  document.getElementById('homeHero').hidden = true;
  document.querySelectorAll('.section, .band, .library').forEach(element => {
    element.hidden = true;
  });
  document.getElementById('reader').hidden = true;
  document.getElementById('blogIndex').hidden = false;
  document.getElementById('blogGrid').innerHTML = blogSlugs.map(slug => {
    const page = pageBySlug[slug];
    if (!page) return '';
    const description = page.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    const articlePath = document.body.dataset.page === 'blogs'
      ? `${encodeURIComponent(slug)}.html`
      : `${rootPath}blogs/${encodeURIComponent(slug)}.html`;
    return `<article class="blog-card"><div class="kicker">${escapeHtml(page.category)}</div><h2><a href="${articlePath}">${escapeHtml(page.title)}</a></h2><p>${escapeHtml(description)}…</p><a class="read-more" href="${articlePath}">Read article →</a></article>`;
  }).join('');
}

document.getElementById('librarySearch').addEventListener('input', renderLibrary);
document.getElementById('categoryFilter').addEventListener('change', renderLibrary);
document.getElementById('sideSearch').addEventListener('input', event => renderSide(event.target.value));
document.getElementById('menuToggle').addEventListener('click', event => {
  const isOpen = document.getElementById('mainNav').classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-action]');
  if (link) {
    if (link.dataset.action === 'open-page') {
      event.preventDefault();
      openPage(link.dataset.slug);
    } else if (link.dataset.action === 'filter-library') {
      event.preventDefault();
      document.getElementById('categoryFilter').value = link.dataset.category;
      renderLibrary();
      document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }
  if (event.target.closest('.nav a')) closeMenu();
});
window.addEventListener('hashchange', () => {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (pageBySlug[slug]) openPage(slug);
});

document.getElementById('year').textContent = new Date().getFullYear();
renderSide();
renderLibrary();

const pageRoute = document.body.dataset.page;
const activeNav = pageRoute === 'about-r-methods'
  ? 'about'
  : pageRoute === 'contact-us'
    ? 'contact'
    : pageRoute;
document.querySelectorAll('.nav a[data-nav]').forEach(link => {
  link.classList.toggle('active', link.dataset.nav === activeNav);
});
if (pageRoute === 'blogs') {
  renderBlogIndex();
} else if (pageRoute === 'blog-post') {
  openPage(document.body.dataset.blogSlug);
} else if (pageRoute === 'learning') {
  showLearning();
} else if (pageRoute && pageRoute !== 'home') {
  openPage(pageRoute);
} else {
  const initialSlug = decodeURIComponent(location.hash.slice(1));
  if (pageBySlug[initialSlug]) openPage(initialSlug);
}
