/* Standalone feed: existing script.js and existing JSON files are not modified. */
(function () {
  'use strict';
  const DAY = 86400000;
  const JST = 9 * 3600000;
  const SOURCES = [
    { url: 'guides.json', type: 'ガイド' },
    { url: 'columns.json', type: 'コラム' },
    { url: 'youtube.json', type: 'YouTube' },
    { url: 'official-news.json', type: 'お知らせ', customType: true },
    { url: 'announcements.json', type: 'お知らせ', customType: true }
  ];
  const COUNTRY_SOURCES = [
    {url:'/germany/updates.json',type:'お知らせ',country:'ドイツ',base:'/germany/',regional:true},
    {url:'/germany/data/news.json',type:'お知らせ',country:'ドイツ',base:'/germany/',regional:true},
    {url:'/germany/columns.json',type:'コラム',country:'ドイツ',base:'/germany/',regional:true},
    {url:'/italy/data/site-updates.json',type:'お知らせ',country:'イタリア',base:'/italy/',regional:true},
    {url:'/italy/data/news.json',type:'お知らせ',country:'イタリア',base:'/italy/',regional:true},
    {url:'/poland/data/site-updates.json',type:'お知らせ',country:'ポーランド',base:'/poland/',regional:true},
    {url:'/poland/data/news.json',type:'お知らせ',country:'ポーランド',base:'/poland/',regional:true}
  ];
  const TYPES = new Set(['ガイド', 'コラム', 'YouTube', 'サービス', 'お知らせ']);
  const dayKey = time => Math.floor((time + JST) / DAY);

  // Date-only data means midnight in Japan, irrespective of visitor timezone.
  // Timestamps must include Z or a numeric timezone; ambiguous values are excluded.
  function parseDate(value) {
    if (typeof value !== 'string') return NaN;
    const s = value.trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.exec(s);
    if (!m) return NaN;
    const date = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== s.slice(0, 10)) return NaN;
    return Date.parse(s.length === 10 ? `${s}T00:00:00+09:00` : s);
  }

  function normalizeURL(value, base) {
    if (typeof value !== 'string' || !value.trim() || value.trim().startsWith('#')) return null;
    try {
      const url = new URL(value.trim(), base);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
      const internal = url.origin === new URL(base).origin || ['hungarystudy.org', 'www.hungarystudy.org'].includes(url.hostname);
      const key = new URL(url.href);
      key.hash = internal && /^#(?:student-|zoom-|service|students|youtube)/.test(url.hash) ? url.hash : '';
      for (const name of [...key.searchParams.keys()]) {
        if (/^utm_/i.test(name) || ['fbclid', 'gclid'].includes(name)) key.searchParams.delete(name);
      }
      key.searchParams.sort();
      let identity = internal ? key.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') + key.search + key.hash : key.href;
      const ytHost = /^(www\.|m\.)?youtube\.com$/.test(url.hostname) || url.hostname === 'youtu.be';
      if (ytHost) {
        const video = url.hostname === 'youtu.be' ? url.pathname.slice(1) :
          url.searchParams.get('v') || (/^\/(?:embed|shorts)\/([^/]+)/.exec(url.pathname) || [])[1];
        if (video) identity = `youtube:${video}`;
      }
      return { href: url.href, key: identity, external: !internal };
    } catch (_) { return null; }
  }

  const countryFlags = [['ハンガリー','🇭🇺','hu',/ハンガリー|hungary|stipendium|budapest|ペーチ|デブレツェン/i],['ドイツ','🇩🇪','de',/ドイツ|germany/i],['イタリア','🇮🇹','it',/イタリア|italy/i],['ポーランド','🇵🇱','pl',/ポーランド|poland/i],['チェコ','🇨🇿','cz',/チェコ|czech/i],['オーストリア','🇦🇹','at',/オーストリア|austria/i],['ルーマニア','🇷🇴','ro',/ルーマニア|romania/i],['フランス','🇫🇷','fr',/フランス|france|eiffel/i],['スペイン','🇪🇸','es',/スペイン|spain/i]];
  const flagImages={"fr":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1BAMAAAAkBnF3AAAAD1BMVEX///8AJlTOESbeYG5Wb42QNrxKAAAAJ0lEQVRIx2MQRAYODEiAWQkZMIwqHFU4qnBU4ajCUYWjCkcVUkEhAIQklyN0REMMAAAAAElFTkSuQmCC","pl":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAyAQMAAADx486/AAAABlBMVEXcFDz////vuDXSAAAAE0lEQVQoz2P4DwcMo0wIcxSgAwBb0PkHxoHwIwAAAABJRU5ErkJggg==","de":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAwAgMAAAD7ixVkAAAACVBMVEUAAADdAAD/zgDGIigcAAAAG0lEQVQoz2NgGAVUBaFYwKgg+YKrsIBRQbIFAbpUPtBQ8ZOVAAAAAElFTkSuQmCC","cz":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1CAMAAADh9px2AAAAP1BMVEXXFBpMc579/f7m6/G+GSYcToQaQnkRRX7////rio2LJkA+OWfZ4euOqMJMNl+pvNF5K0nVFBubsclPYoxfgqgnqyWVAAAA50lEQVRYw63OBxaCMBBF0TEQxoIV979Wgw3EkEz5bwH3PLo3W2jE8QwGmaGTIwidfILMmwYM4iY/IGxyAkGTMxAz+QOmyYAFAZNLkOMtYEHvZAb0TeZA12QedEyugGmyB4McjwELGidLoGmyCFomK6B+sgaqJ+ugclIAMg89GGSWTwpBHnbChODlStIk3KElAoKdYk8CqvbqoHKvCmr3KqB+rwwa9kqgaa8A2vZWwW5PhATNe3nQsZcFPXsZ0Lf3Dzr3lqB7bwGeWkKCiL05CNmbQNDeF0TtvUHc3gsE7o0gdC+F3SN6AJC2ULEpR+kgAAAAAElFTkSuQmCC","es":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1CAMAAADh9px2AAAA3lBMVEX6vQCtFRnnkwabMRKZPA30tQH4uwGXKhDuswC+OxmrqKnjqQOuAyOcSQZ6bh+2TQ6bXAjFlwrvrQTSpyHnnQWzpXigIBCqoY5EZHlqbkeKVBK6ZCKHLxKoggWrWl/Sr0qUFBe8jKamiSDTnhKfUzLjsh/OWwo8MHOrcA6sKxiRdAmyXUfSZauEf1KvjHjccwvLhg+1rZixCiCjFB9BWGODIA7Zggeynaf5vwtvf2zJfwarbly2GxyyiwSuREt5G02qMkCjgCmvl4dxRwB7XgClO0cQP5Wpdl68fpO9fp8nzyHlAAABfklEQVRYw+3Wx26DQBAG4MVb6RhMM8Vg494r7o5byvu/UC5RTrktUpSI/7aXTzPSzGqAUHBACZZgCf4PsFJwwF9OtVBtyyxNbm+L4nDLauFIlq2WXFC300BfXBUxmFZJIWBPWTiC03ccRS+maxktIUWUOmjPj5m6iIFsDAbGQDNmANT2JifY6+HKxkAhzXpXyyKzqMUHsijCupKslaEkTdwbO0W8A2nbRFfu92T4no5SlzXsNp9H5jbRk8djPcxHo9xlDYkT3JxfxL6iackwl0apKwh9EXMtyTF+24jrgZZ0L+lH6naCuN/hqlC8HTr6Mgy7q1Us5W5NlPgqBDhWpnVKw+7q1TFUVFs8+caGiOcJqUMIl90LRQiyRnyscYmduU3qEEIEVUNTEWtIAeYemy9QrSNkco+N3Gwyg0KIMlWAKsKnJuemjH2/aYYUoskTITizfM3nA33PGwM5yMa73SGrgKrnedyfLAEAYGYy/P36zRR+OZTnXAmWYAn+lE9C+ywNWkwjFAAAAABJRU5ErkJggg==","it":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1BAMAAAAkBnF3AAAAD1BMVEXOKzcAkkb///9VtoPecHj7ZEZ0AAAAJklEQVRIx2MQRAZGSkhAhQEFjCocVTiqcFThqMJRhaMKRxVSQSEA6aGUCJuKIGMAAAAASUVORK5CYII=","hu":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAoBAMAAACbTmAyAAAAD1BMVEVHcFDOKTn////zyc3R29PS+FOWAAAAI0lEQVQ4y2MUZCAOMDGMKhwpClmUiFX4fjQcRxPFKBgFhAAALW4BgB9qup8AAAAASUVORK5CYII=","at":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDkwIDYwIj48cGF0aCBmaWxsPSIjZWQyOTM5IiBkPSJNMCAwaDkwdjYwSDB6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMjBoOTB2MjBIMHoiLz48L3N2Zz4=","nl":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MCA2MCI+PHBhdGggZmlsbD0iI2FlMWMyOCIgZD0iTTAgMGg5MHYyMEgweiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDIwaDkwdjIwSDB6Ii8+PHBhdGggZmlsbD0iIzIxNDY4YiIgZD0iTTAgNDBoOTB2MjBIMHoiLz48L3N2Zz4=","ro":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MCA2MCI+PHBhdGggZmlsbD0iIzAwMmI3ZiIgZD0iTTAgMGgzMHY2MEgweiIvPjxwYXRoIGZpbGw9IiNmY2QxMTYiIGQ9Ik0zMCAwaDMwdjYwSDMweiIvPjxwYXRoIGZpbGw9IiNjZTExMjYiIGQ9Ik02MCAwaDMwdjYwSDYweiIvPjwvc3ZnPg=="};
  function relevantCountries(raw,group,title,link){
    const explicit=[group.country,raw.country,...(Array.isArray(raw.countries)?raw.countries:[])].filter(Boolean);
    const url=new URL(link.href);
    return countryFlags.filter(([name,flag,code,pattern])=>explicit.includes(name)||explicit.includes(code)||pattern.test(title)||pattern.test(url.pathname)||url.searchParams.get('country')===code||((group.type==='コラム'||group.type==='ガイド')&&!group.regional&&!/erasmus/i.test(url.pathname)&&code==='hu')).map(([name,flag,code])=>({name,flag,code}));
  }
  function buildItems(groups, now, base) {
    const items = [];
    for (const group of groups) {
      if (!Array.isArray(group.data)) continue;
      for (const raw of group.data) {
        if (!raw || (group.regional ? raw.enabled === false : raw.enabled !== true) || raw.draft === true || raw.published === false || raw.comingSoon === true) continue;
        if (raw.status != null && raw.status !== 'published') continue;
        // 動画の公開はdate、更新はupdatedAtに日付を記録すると新着情報に反映されます。
        const updatedTime = group.type === 'YouTube' ? parseDate(raw.updatedAt) : NaN;
        const isUpdate = Number.isFinite(updatedTime);
        const time = isUpdate ? updatedTime : parseDate(raw.publishedAt ?? raw.date);
        const groupBase = group.base ? new URL(group.base,base).href : base;
        const target = group.regional && typeof raw.url === 'string' && raw.url.startsWith('#') ? 'index.html'+raw.url : raw.url;
        const link = normalizeURL(target, groupBase);
        const title = typeof raw.title === 'string' ? raw.title.trim() : '';
        if (!Number.isFinite(time) || time > now || !link || !title) continue;
        const type = group.customType && TYPES.has(raw.type) ? raw.type : group.type;
        const date = new Date(time + JST).toISOString().slice(0, 10);
        const image = typeof raw.image === 'string' && (group.regional ? /^images\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i : /^images\/students\/[a-z0-9_-]+\.(?:jpe?g|png|webp|svg)$/i).test(raw.image) ? new URL(raw.image,groupBase).pathname : '';
        const deadlineText = typeof raw.deadlineText === 'string' && raw.deadlineText.trim() && title.includes(raw.deadlineText) ? raw.deadlineText : '';
        const highlightTexts = Array.isArray(raw.highlightTexts) ? raw.highlightTexts.filter(value => typeof value === 'string' && value.trim() && title.includes(value)) : [];
        items.push({ title, type, time, date, isUpdate, ...link, image, deadlineText, highlightTexts, country:group.country||'', countries:relevantCountries(raw,group,title,link),
          isPinned: group.customType === true && now < parseDate(raw.pinnedUntil),
          isNew: dayKey(now) - dayKey(time) >= 0 && dayKey(now) - dayKey(time) < 7 });
      }
    }
    // Stable tie order follows source order and then the original JSON order.
    items.sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.time - a.time);
    const seen = new Set(), seenTitles = new Set();
    return items.filter(item => {
      const titleKey=item.title.replace(/[。！!\s]/g,'');
      if (seen.has(item.key) || seenTitles.has(titleKey)) return false;
      seen.add(item.key); seenTitles.add(titleKey);
      return true;
    });
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { parseDate, normalizeURL, buildItems, SOURCES, COUNTRY_SOURCES };
  }
  if (typeof document === 'undefined') return;
  const list = document.getElementById('updates-list');
  const status = document.getElementById('updates-status');
  if (!list || !status) return;
  const europe = list.dataset.scope === 'europe';
  const more = document.getElementById('updates-more');
  const sources = europe ? [...SOURCES,...COUNTRY_SOURCES] : SOURCES.filter(s=>s.type !== 'YouTube');
  let visibleCount = europe ? 10 : 5, lastItems=[], lastFailures=0;
  if(more) more.addEventListener('click',()=>{visibleCount+=10; render(lastItems,lastFailures)});
  let running = false;
  let signature = '';

  function render(items, failures) {
    items=items.filter(item=>item.isPinned||item.isNew);
    lastItems=items; lastFailures=failures;
    const shown = items.slice(0, visibleCount);
    if(more) more.hidden=items.length<=visibleCount;
    const nextSignature = JSON.stringify(shown);
    // Do not replace links (and keyboard focus) during an unchanged refresh.
    if (signature !== nextSignature) {
      signature = nextSignature;
      const fragment = document.createDocumentFragment();
      shown.forEach(item => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'updatesLink';
        a.href = item.href;
        if (item.external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        const date = document.createElement('time');
        date.className = 'updatesDate'; date.dateTime = item.date; date.textContent = item.date.replace(/-/g, '/');
        const type = document.createElement('span');
        type.className = 'updatesType'; type.textContent = item.type; if(item.countries.length){const flags=document.createElement('span');flags.className='updatesCountryFlags';flags.style.cssText='display:inline-flex;gap:3px;margin-right:6px;font-size:16px;line-height:1.2';for(const c of item.countries){const img=document.createElement('img');img.src=flagImages[c.code];img.alt=c.name;img.width=24;img.height=16;img.style.cssText='display:inline-block!important;width:24px!important;height:16px!important;object-fit:cover;border:1px solid #cbd5e1;border-radius:2px;vertical-align:middle;flex:none';flags.append(img);}flags.setAttribute('aria-label',item.countries.map(c=>c.name).join('・'));type.prepend(flags);}
        const title = document.createElement('span');
        title.className = 'updatesTitle';
        const displayTitle = ['ガイド', 'コラム', 'YouTube'].includes(item.type) ? `「${item.title}」を${item.isUpdate ? '更新' : '公開'}しました` : item.title;
        const highlights = [...new Set([item.deadlineText, ...item.highlightTexts].filter(Boolean))]
          .map(value => ({ value, at: displayTitle.indexOf(value) }))
          .filter(match => match.at >= 0)
          .sort((a,b) => a.at - b.at || b.value.length - a.value.length);
        let cursor = 0;
        for (const match of highlights) {
          if (match.at < cursor) continue;
          title.append(document.createTextNode(displayTitle.slice(cursor, match.at)));
          const highlight = document.createElement('strong');
          highlight.className = 'updatesDeadline';
          highlight.textContent = match.value;
          title.append(highlight);
          cursor = match.at + match.value.length;
        }
        title.append(document.createTextNode(displayTitle.slice(cursor)));
        if (item.external) {
          const external = document.createElement('span');
          external.className = 'updatesExternal'; external.textContent = '↗';
          external.setAttribute('aria-label', '別タブで開きます'); title.append(external);
        }
        if (item.image) {
          const thumb = document.createElement('img');
          thumb.className = 'updatesThumbnail'; thumb.src = item.image; thumb.alt = '';
          thumb.width = 76; thumb.height = 76; thumb.loading = 'lazy'; thumb.decoding = 'async';
          thumb.addEventListener('error', () => thumb.remove(), { once: true });
          const titleText = document.createElement('span');
          titleText.append(...title.childNodes);
          title.classList.add('updatesTitleWithPhoto');
          title.append(thumb, titleText);
        }
        if(item.isPinned){const pin=document.createElement('span');pin.className='updatesPinned';pin.textContent='重要・固定';title.append(pin);}
        a.append(date, type, title);
        if (item.isNew) {
          const badge = document.createElement('span'); badge.className = 'updatesNew'; badge.textContent = 'NEW'; a.append(badge);
        }
        li.append(a); fragment.append(li);
      });
      list.replaceChildren(fragment);
    }
    status.hidden = !!shown.length && !failures;
    status.textContent = failures ? (shown.length ? '一部の更新情報を取得できませんでした。時間をおいて再取得します。' : '更新情報を取得できませんでした。時間をおいて再取得します。') : (shown.length ? '' : '掲載できる更新情報はまだありません。');
  }

  async function fetchSource(source) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const url = new URL(source.url, document.baseURI);
      url.searchParams.set('_updates', String(Date.now()));
      const response = await fetch(url.href, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const data = Array.isArray(payload) ? payload : payload?.items;
      if (!Array.isArray(data)) throw new Error('Expected a JSON array');
      return { ...source, data };
    } finally { clearTimeout(timeout); }
  }

  async function refresh() {
    if (running) return;
    running = true;
    try {
      const results = await Promise.allSettled(sources.map(fetchSource));
      const groups = results.filter(r => r.status === 'fulfilled').map(r => r.value);
      render(buildItems(groups, Date.now(), document.baseURI), results.length - groups.length);
    } catch (error) {
      // Confine unexpected failures to this component.
      console.warn('更新情報を表示できませんでした', error);
      status.hidden = false; status.textContent = '更新情報を取得できませんでした。時間をおいて再取得します。';
    } finally { running = false; }
  }
  refresh();
  setInterval(refresh, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
