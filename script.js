const X_HANDLE = 'SissyRin89044';
const X_PROFILE = 'https://x.com/SissyRin89044';

const nav = document.getElementById('nav');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
}

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll(
  '.about-card, .interest-card, .manual-card, .manual-cover, .journal-card, .tweet-card, .gallery-item, .connect-card'
).forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = `opacity 0.6s ease ${i * 0.05}s, transform 0.6s ease ${i * 0.05}s`;
  observer.observe(el);
});

function currentLang() {
  return document.documentElement.dataset.lang || 'zh';
}

function ui(key, fallback) {
  const lang = currentLang();
  const pack = window.RIN_I18N && window.RIN_I18N[lang];
  if (!pack || !pack[key]) return fallback;
  return pack[key];
}

let dictPromise = null;
function loadDict() {
  if (window.RIN_I18N) return Promise.resolve(window.RIN_I18N);
  if (!dictPromise) {
    dictPromise = Promise.resolve()
      .then(() => fetch('/i18n.json', { cache: 'no-cache' }))
      .then(res => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then(data => {
        window.RIN_I18N = data;
        return data;
      });
  }
  return dictPromise;
}

function ensureJaFont() {
  if (document.getElementById('font-ja')) return;
  const link = document.createElement('link');
  link.id = 'font-ja';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&display=swap';
  document.head.appendChild(link);
}

function applyLang(lang) {
  const safe = lang === 'ja' || lang === 'en' ? lang : 'zh';
  document.documentElement.lang = safe === 'zh' ? 'zh-CN' : safe;
  document.documentElement.dataset.lang = safe;
  if (safe === 'ja') ensureJaFont();

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const asHtml = el.hasAttribute('data-i18n-html');
    if (!el.hasAttribute('data-i18n-orig')) {
      el.setAttribute('data-i18n-orig', asHtml ? el.innerHTML : el.textContent);
    }
    const original = el.getAttribute('data-i18n-orig');
    const translated = safe === 'zh' ? null : (window.RIN_I18N && window.RIN_I18N[safe] && window.RIN_I18N[safe][key]);
    const value = translated || original;
    if (asHtml) el.innerHTML = value;
    else el.textContent = value;
  });

  document.querySelectorAll('[data-i18n-content]').forEach(el => {
    const key = el.getAttribute('data-i18n-content');
    if (!el.hasAttribute('data-i18n-content-orig')) {
      el.setAttribute('data-i18n-content-orig', el.getAttribute('content') || '');
    }
    const original = el.getAttribute('data-i18n-content-orig');
    const translated = safe === 'zh' ? null : (window.RIN_I18N && window.RIN_I18N[safe] && window.RIN_I18N[safe][key]);
    el.setAttribute('content', translated || original);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (!el.hasAttribute('data-i18n-aria-orig')) {
      el.setAttribute('data-i18n-aria-orig', el.getAttribute('aria-label') || '');
    }
    const original = el.getAttribute('data-i18n-aria-orig');
    const translated = safe === 'zh' ? null : (window.RIN_I18N && window.RIN_I18N[safe] && window.RIN_I18N[safe][key]);
    el.setAttribute('aria-label', translated || original);
  });

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    const on = btn.getAttribute('data-set-lang') === safe;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  if (tweetCache) renderTweetMounts(tweetCache);
}

function supportedLang(tag) {
  const base = String(tag || '').toLowerCase().split('-')[0];
  if (base === 'zh' || base === 'ja' || base === 'en') return base;
  return '';
}

function browserLang() {
  const list = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  for (const tag of list) {
    const lang = supportedLang(tag);
    if (lang) return lang;
  }
  return 'en';
}

function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  const fromQuery = supportedLang(q);
  if (fromQuery) return fromQuery;
  try {
    const saved = supportedLang(localStorage.getItem('rin-lang-choice'));
    if (saved) return saved;
  } catch (err) { /* private mode */ }
  return browserLang();
}

function rememberLang(lang) {
  try { localStorage.setItem('rin-lang-choice', lang); } catch (err) { /* private mode */ }
}

function initI18n() {
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = supportedLang(btn.getAttribute('data-set-lang'));
      if (!lang) return;
      rememberLang(lang);
      if (lang === 'zh') {
        applyLang('zh');
        return;
      }
      loadDict().then(() => applyLang(lang)).catch(() => applyLang(lang));
    });
  });

  const lang = initialLang();
  if (lang === 'zh') {
    applyLang('zh');
    return;
  }
  loadDict().then(() => applyLang(lang)).catch(() => applyLang(lang));
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatCount(n) {
  const num = Number(n) || 0;
  const lang = currentLang();
  if ((lang === 'zh' || lang === 'ja') && num >= 10000) {
    return (num / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  }
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(num);
}

function tweetText(tweet) {
  const lang = currentLang();
  if (lang === 'ja' && tweet.textJa) return tweet.textJa;
  if (lang === 'en' && tweet.textEn) return tweet.textEn;
  return tweet.text;
}

function localizedField(entry, field, key) {
  const lang = currentLang();
  const pack = lang !== 'zh' && window.RIN_I18N && window.RIN_I18N[lang];
  if (pack && key && pack[key]) return pack[key];
  return entry[field] || '';
}

function journalCardHTML(entry) {
  const title = localizedField(entry, 'title', entry.titleKey);
  const text = localizedField(entry, 'text', entry.textKey);
  const mood = localizedField(entry, 'mood', entry.moodKey);
  const dateLabel = entry.date.replace(/-/g, '.');
  return `
    <a href="${entry.href}" class="journal-card journal-card-link">
      <time datetime="${entry.date}">${dateLabel}</time>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
      <span class="journal-mood">${escapeHtml(mood)}</span>
      <span class="journal-read-more">${escapeHtml(ui('readmore', '阅读全文 →'))}</span>
    </a>
  `;
}

function tweetCardHTML(tweet) {
  const url = `${X_PROFILE}/status/${tweet.id}`;
  const isReply = tweet.type === 'reply';
  const media = Array.isArray(tweet.media) ? tweet.media : [];
  const mediaClass = media.length > 1 ? 'tweet-media tweet-media-2' : 'tweet-media';
  const alt = ui('tweet.alt', '推文配图');
  const mediaHTML = media.length
    ? `<div class="${mediaClass}">${media.map(src => {
        const href = src.startsWith('/') ? src : `/${src}`;
        return `<a href="${url}" target="_blank" rel="noopener"><img src="${href}" alt="${escapeHtml(alt)} ${tweet.date}" loading="lazy"></a>`;
      }).join('')}</div>`
    : '';
  const badges = [];
  if (isReply && tweet.conversationId) {
    badges.push(`<a class="tweet-badge" href="https://x.com/i/web/status/${tweet.conversationId}" target="_blank" rel="noopener">${escapeHtml(ui('tweet.reply', '回复'))}</a>`);
  }
  if (tweet.hasVideo) {
    badges.push(`<span class="tweet-badge">${escapeHtml(ui('tweet.video', '含视频 · 去 X 观看'))}</span>`);
  }
  const [y, m, d] = tweet.date.split('-');
  let timeLabel = `${y}.${m}.${d}`;
  if (tweet.createdAt) {
    const dt = new Date(tweet.createdAt);
    if (!Number.isNaN(dt.getTime())) {
      const hh = String(dt.getHours()).padStart(2, '0');
      const mm = String(dt.getMinutes()).padStart(2, '0');
      timeLabel = `${y}.${m}.${d} ${hh}:${mm}`;
    }
  }

  return `
    <article class="tweet-card${isReply ? ' tweet-card-reply' : ''}">
      <header class="tweet-meta">
        <img src="/public/avatar.jpg" alt="" class="tweet-avatar" width="40" height="40">
        <div class="tweet-meta-name">
          <strong>リン Rin</strong>
          <span>@${X_HANDLE}</span>
        </div>
        <time datetime="${tweet.createdAt || tweet.date}">${timeLabel}</time>
      </header>
      <p class="tweet-text">${escapeHtml(tweetText(tweet))}</p>
      ${mediaHTML}
      ${badges.join('')}
      <footer class="tweet-footer">
        <span>♥ ${formatCount(tweet.likes)}</span>
        <span>↻ ${formatCount(tweet.reposts)}</span>
        <span>👁 ${formatCount(tweet.views)}</span>
        <a href="${url}" target="_blank" rel="noopener">${escapeHtml(ui('tweet.view', '在 X 查看 →'))}</a>
      </footer>
    </article>
  `;
}

let tweetCache = null;

function renderTweetMounts(data) {
  const mounts = document.querySelectorAll('[data-tweets]');
  if (!mounts.length) return;
  const all = Array.isArray(data.tweets) ? data.tweets : [];

  mounts.forEach(el => {
    const originalsOnly = el.getAttribute('data-tweets-originals') === 'true';
    const withJournals = el.getAttribute('data-tweets-journals') !== 'false';
    const limit = Number(el.getAttribute('data-tweets-limit') || 0);
    let tweets = originalsOnly ? all.filter(t => t.type !== 'reply') : all;
    const journals = withJournals && Array.isArray(data.journals) ? data.journals : [];
    let items = [
      ...tweets.map(tweet => ({ kind: 'tweet', sort: tweet.createdAt || `${tweet.date}T00:00:00Z`, tweet })),
      ...journals.map(entry => ({ kind: 'journal', sort: `${entry.date}T00:00:00Z`, entry }))
    ];
    items.sort((a, b) => String(b.sort).localeCompare(String(a.sort)));
    if (limit > 0) items = items.slice(0, limit);
    if (!items.length) {
      el.innerHTML = `<p class="section-desc">${escapeHtml(ui('tweet.empty', '暂时没有可展示的原创推文。'))}</p>`;
      return;
    }
    el.innerHTML = items.map(item => item.kind === 'journal' ? journalCardHTML(item.entry) : tweetCardHTML(item.tweet)).join('');
    el.querySelectorAll('.tweet-card, .journal-card').forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(24px)';
      card.style.transition = `opacity 0.6s ease ${i * 0.05}s, transform 0.6s ease ${i * 0.05}s`;
      observer.observe(card);
    });
  });
}

async function renderTweets() {
  const mounts = document.querySelectorAll('[data-tweets]');
  if (!mounts.length) return;

  try {
    const res = await fetch('/tweets.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.statusText);
    tweetCache = await res.json();
    renderTweetMounts(tweetCache);
  } catch (err) {
    const fail = ui('tweet.fail', `推文同步失败，请直接去 <a href="${X_PROFILE}" target="_blank" rel="noopener">X @${X_HANDLE}</a> 查看。`);
    mounts.forEach(el => {
      el.innerHTML = `<p class="section-desc">${fail}</p>`;
    });
  }
}

initI18n();
renderTweets();
