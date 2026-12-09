'use strict';

(() => {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const todayStamp = Date.parse(today);
  const dayMs = 86_400_000;

  for (const item of document.querySelectorAll('#news .newsItem')) {
    const date = item.querySelector('time[datetime]');
    if (!date) continue;

    const age = todayStamp - Date.parse(date.dateTime);
    if (age >= 0 && age < 7 * dayMs) {
      const badge = document.createElement('span');
      badge.className = 'newsNew';
      badge.textContent = 'NEW';
      item.append(badge);
    }
  }
})();
