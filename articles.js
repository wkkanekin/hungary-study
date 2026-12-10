(() => {
  'use strict';

  const guideList = document.getElementById('homeGuideList');
  const columnList = document.getElementById('homeColumnList');
  if (!guideList && !columnList) return;

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));

  async function loadArticles(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    const articles = await response.json();
    if (!Array.isArray(articles)) throw new Error(`${path}: invalid article data`);
    return articles;
  }

  function render(list, items, kind) {
    const unique = new Map();
    for (const item of items) {
      if (item.enabled !== true || item.comingSoon === true || !item.url || !item.title) continue;
      const url = new URL(item.url, document.baseURI);
      if (url.origin === location.origin) unique.set(url.pathname, item);
    }
    const latest = [...unique.values()]
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.url.localeCompare(b.url))
      .slice(0, 3);
    if (!latest.length) return;

    list.innerHTML = latest.map(item => {
      const image = item.thumbnail
        ? `<img class="dailyGuideImg" src="${escape(item.thumbnail)}" alt="" loading="lazy">`
        : '';
      const date = item.date
        ? `<time class="dailyGuideDate" datetime="${escape(item.date)}">${escape(item.date)}</time>`
        : '';
      const summary = escape((item.description || item.summary || '').slice(0, 96));
      return `<a class="dailyGuideCard articleLinkCard" href="${escape(item.url)}">${image}<div class="dailyGuideCardTop"><span class="dailyGuideCategory">${kind}</span>${date}</div><h3 class="dailyGuideCardTitle">${escape(item.title)}</h3><p class="dailyGuideCardDesc">${summary}</p><span class="btn dailyGuideBtn">記事を読む</span></a>`;
    }).join('');
  }

  Promise.allSettled([loadArticles('guides.json'), loadArticles('columns.json')]).then(([guides, columns]) => {
    if (guideList && guides.status === 'fulfilled') {
      render(guideList, guides.value.filter(item => item.category !== 'コラム'), '留学ガイド');
    }
    if (columnList && columns.status === 'fulfilled') {
      const essays = guides.status === 'fulfilled' ? guides.value.filter(item => item.category === 'コラム') : [];
      render(columnList, [...essays, ...columns.value], '現役生コラム');
    }
  });
})();
