(() => {
  "use strict";

  const UNIVERSITY_ID = String(window.UNIVERSITY_PAGE_ID || "").trim();
  const UNIVERSITY_NAME_MATCH = String(window.UNIVERSITY_NAME_MATCH || "").trim();

  const URLS = {
    students: "students.json"
  };

  const els = {
    studentCountChip: document.getElementById("studentCountChip"),
    summaryStudents: document.getElementById("summaryStudents"),
    studentGrid: document.getElementById("studentGrid")
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeText(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  async function fetchJson(url) {
    const response = await fetch(`${url}?v=${Date.now()}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`${url} の読み込みに失敗しました: ${response.status}`);
    }

    return await response.json();
  }

  async function loadStudents() {
    try {
      const data = await fetchJson(URLS.students);
      const students = Array.isArray(data) ? data : [];

      const targetName = normalizeText(UNIVERSITY_NAME_MATCH);

      const matched = students.filter((student) => {
        if (!student?.enabled) return false;
        return normalizeText(student?.university) === targetName;
      });

      const countText = matched.length ? `${matched.length}名` : "準備中";
      setText(els.studentCountChip, countText);
      setText(els.summaryStudents, countText);

      renderStudents(matched);
    } catch (error) {
      console.error(error);

      setText(els.studentCountChip, "取得失敗");
      setText(els.summaryStudents, "取得失敗");

      if (els.studentGrid) {
        els.studentGrid.innerHTML = `
          <div class="emptyBox">現役生データの読み込みに失敗しました。</div>
        `;
      }
    }
  }

  function renderStudents(students) {
    if (!els.studentGrid) return;

    if (!students.length) {
      els.studentGrid.innerHTML = `
        <div class="emptyBox">
          この大学の現役生は現在準備中です。
        </div>
      `;
      return;
    }

    els.studentGrid.innerHTML = students.map((student) => {
      const name = escapeHtml(student.name || "名前未設定");
      const major = escapeHtml(student.major || "専攻未設定");
      const year = escapeHtml(student.year || "学年未設定");
      const avatar = escapeHtml(student.avatar || "");
      const bookingUrl = escapeHtml(student.bookingUrl || "");
      const profileUrl = `index.html#students`;

      const bookingButton = bookingUrl
        ? `<a class="btn primary small" href="${bookingUrl}" target="_blank" rel="noopener">相談する</a>`
        : `<a class="btn primary small" href="index.html#contact">問い合わせる</a>`;

      return `
        <article class="studentCard">
          ${avatar ? `<img class="studentAvatar" src="${avatar}" alt="${name}">` : `<span class="studentAvatar" aria-label="プロフィール写真準備中" style="display:grid;place-items:center;background:#edf2f7;color:#64748b;font-size:12px">写真準備中</span>`}
          <div>
            <h3 class="studentName">${name}</h3>
            <div class="studentMeta">${major}</div>
            <div class="studentMeta">${year}</div>
            <div class="studentActions">
              ${bookingButton}
              <a class="btn small" href="${profileUrl}">現役生一覧を見る</a>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  async function init() {
    await Promise.allSettled([
      loadStudents()
    ]);
  }

  init();
})();
