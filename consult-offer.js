(() => {
  const script = document.currentScript;
  const deadline = Date.parse("2027-04-01T00:00:00+09:00");
  const active = () => Date.now() < deadline;
  const check = document.createElement("input");
  check.type = "checkbox";
  check.name = "campaign10";
  check.style.cssText = "width:20px;height:20px;flex:none;accent-color:#165747";
  window.labOffer = {
    price(amount) {
      return active() && check.checked ? Math.round(amount * 0.9) : amount;
    },
    note() {
      return active() && check.checked ? ["10％OFFキャンペーンを見ました（割引適用）"] : [];
    }
  };
  function scheduleHelp(region, name = "") {
    const emails = {"ハンガリー":"info@hungarystudy.org","ドイツ":"germany.info@hungarystudy.org","イタリア":"italy.info@hungarystudy.org","ポーランド":"poland.info@hungarystudy.org"};
    const email = emails[region] || script.dataset.email;
    const box = document.createElement("aside");
    box.style.cssText = "margin:12px 0 18px;padding:12px 16px;background:#f1f6fb;border:1px solid #dce6ef;border-radius:8px;color:#15345a;line-height:1.65;font-size:14px;overflow-wrap:anywhere";
    box.innerHTML = `<strong>ご希望の相談日時が見つからない場合</strong>
      <p style="margin:4px 0">現役生の予約枠にご希望の日時がない場合は、運営事務局までお気軽にお問い合わせください。日程調整が可能か確認いたします。</p>
      <a style="display:inline-flex;align-items:center;padding:8px 14px;border:1px solid #b8cce0;border-radius:7px;background:#fff;font-weight:700;color:#15345a;text-decoration:none">運営に日程を相談する</a>`;
    const link = box.querySelector("a");
    link.title = email;
    link.href = "mailto:" + email + "?subject=" + encodeURIComponent("Zoom個別相談の日程調整のお願い") + "&body=" + encodeURIComponent(["留学ラボ運営ご担当者様","","以下の日程でZoom相談は可能でしょうか。","","希望する現役生：" + name,"候補日時（日本時間）","第1希望：","第2希望（任意）：","お名前：","","よろしくお願いいたします。"].join("\r\n"));
    return box;
  }
  function addScheduleHelp() {
    const section = document.querySelector("#students");
    if (!section) return;
    const header = section.querySelector(".studentListHeader");
    const bar = section.querySelector(".studentFilterBar");
    const reset = section.querySelector("#showAllStudents, #clearStudentFilter");
    const style = document.createElement("style");
    style.textContent = `
      #students #showAllStudents,#students #clearStudentFilter,
      #students .studentFilterBar:has(#clearStudentFilter[hidden]){display:none!important}
      #students .labCountRow{display:flex;justify-content:center;margin:12px auto 16px}
      #students .labCount{display:inline-flex;align-items:center;justify-content:center;background:#e9efff;border:1px solid #bbceff;color:#123fa1;font:700 16px/1.5 system-ui,sans-serif;padding:12px 16px;border-radius:999px;box-shadow:none}
      #students button.labCount{cursor:pointer}
      #students .labCount:hover{background:#dfe9ff}
    `;
    section.append(style);
    const old = section.querySelector("#hitCount");
    const badge = document.createElement(reset ? "button" : "span");
    badge.className = "labCount";
    if (reset) {
      badge.type = "button";
      badge.title = "現役生を全員表示";
      badge.addEventListener("click", () => reset.click());
    }
    if (old) {
      old.hidden = true;
      old.style.display = "none";
      old.before(badge);
      const sync = () => { badge.textContent = old.textContent.trim(); };
      new MutationObserver(sync).observe(old,{childList:true,subtree:true,characterData:true});
      sync();
    } else {
      const row = document.createElement("div");
      row.className = "labCountRow";
      row.append(badge);
      section.querySelector("h2").after(row);
      badge.textContent = "全学生：" + section.querySelectorAll(".memberGrid .studentCard").length + "名";
    }
    const list = section.querySelector("#studentList, .memberGrid");
    if (list) list.before(scheduleHelp(script.dataset.country));
    else (header || bar || badge.parentElement).after(scheduleHelp(script.dataset.country));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addScheduleHelp, {once:true});
  else addScheduleHelp();
  if (!active()) return;

  const form = document.getElementById("arrivalForm");
  if (form) {
    const box = document.createElement("div");
    box.style.cssText = "grid-column:1/-1;padding:16px;margin:16px 0;background:#edf6ef;color:#153d36;border-radius:12px";
    box.innerHTML = '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:bold">10％OFFキャンペーンを見ました</label><small>2027年3月31日まで、LINE相談の全担当者が対象。他の割引・優待との併用不可。</small>';
    box.querySelector("label").prepend(check);
    form.querySelector(".arrivalSubmitWrap,button[type=submit]").before(box);
    return;
  }


  const students = [
    ["ハンガリー","カネコ","ブダペスト商科大学 BUEB","観光経営","KANEKO10","kinya-40min"],
    ["ハンガリー","ユウゴ","デブレツェン大学","コンピュータ科学","YUGO10","yugo-40min"],
    ["ハンガリー","ユリ","ブダペスト工科経済大学 BME","物理工学","YURI10","yuri-40min"],
    ["ハンガリー","タマミ","ペーチ大学","社会福祉","TAMAMI10","tamami-40min"],
    ["ハンガリー","ナナ","セゲド大学","経営管理","NANA10","nana-40min"],
    ["ハンガリー","サクラコ","コルヴィヌス大学","ビジネスデータサイエンス","SAKURAKO10","sakurako-40min"],
    ["ハンガリー","ユキナ","エトヴェシュ・ロラーンド大学 ELTE","コンピュータ科学","YUKINA10","yukina-40min"],
    ["ハンガリー","コウタ","エトヴェシュ・ロラーンド大学 ELTE","国際関係","KOTA10","kota-40min"],
    ["ドイツ","山田恵","オスナブリュック大学","紛争研究・平和構築","MEGUMI10","osn-40"],
    ["ドイツ","あさひ","IU International University","社会福祉・社会教育","RIKO10","iu-40"],
    ["ドイツ","あいり","ハンブルク工科大学 TUHH","工学","AIRI10","tuhh-40"],
    ["ドイツ","Aina","バイロイト大学","食・栄養・健康","AINA10","bay-40"],
    ["ドイツ","Mizu","オストファリア応用科学大学","情報科学","MIZU10","ost-40"],
    ["ドイツ","大塩浩輝","フランクフルト・ゲーテ大学","経済・経営","HIROKI10","goe-40"],
    ["イタリア・ポーランド","Yuyuka","シエナ大学・ヤゲヴォ大学","公共外交・国際関係","YUYUKA10","unisi-40"],
    ["イタリア","Rio","食科学大学 UNISG","食と地球の健康","RIO10","unisg-40"],
    ["イタリア","saku","フィレンツェ大学","都市地理学","SAKU10","unifi-saku-40"],
    ["イタリア","Daisuke","フィレンツェ大学","歴史学","DAISUKE10","unifi-daisuke-40"],
    ["ポーランド","Riko","アダム・ミツキェヴィチ大学","グローバルコミュニケーション","RIKO_10","amu-40"],
    ["ポーランド","Akane","マリー・キュリー・スクウォドフスカ大学 UMCS","国際関係","AKANE10","umcs-40"],
    ["ポーランド","Sara","ヤゲヴォ大学","欧州研究","SARA10","uj-sara-40"],
    ["ポーランド","Nanako","ヤゲヴォ大学・シエナ大学","国際関係・公共外交","NANAKO10","uj-unisi-40"],
    ["ポーランド","Tomoki","SGHワルシャワ経済大学","国際ビジネス・金融","TOMOKI10","sgh-40"],
    ["ポーランド","Himari","ヤゲヴォ大学","東欧研究","HIMARI10","uj-hirami-40"]
  ];
  const host = document.createElement("div");
  const service = document.getElementById("service");
  const action = service?.querySelector(".sectionActions, .europe-price-action");
  if (action) action.before(host);
  else if (service) service.append(host);
  else script.before(host);
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `
    <style>
      :host{display:block;margin:16px 0;min-width:0;color:#133f38;font:16px/1.65 system-ui,sans-serif}
      *{box-sizing:border-box}details{border-radius:16px;background:#f2f7f4;overflow:hidden;border:1px solid #d0dfd6}
      :host{container-type:inline-size}
      summary{cursor:pointer;list-style:none;color:#fff;background:radial-gradient(ellipse at 85% 150%,#25538a,transparent 62%),#0b2350}
      summary::-webkit-details-marker{display:none}
      .offer{display:flex;align-items:center;justify-content:center;gap:clamp(12px,3cqw,36px);padding:16px 3%;line-height:1.4}
      .ticket{position:relative;background:#ffda80;color:#10264d;border-radius:12px;padding:12px 24px;font-weight:900;white-space:nowrap;line-height:1;font-size:clamp(20px,2cqw,28px);transform:rotate(-3deg)}
      .ticket:before,.ticket:after{content:"";position:absolute;top:50%;margin-top:-9px;width:18px;height:18px;border-radius:50%;background:#0b2350}
      .ticket:before{left:-9px}.ticket:after{right:-9px}
      .ticket strong{font-size:1.85em;letter-spacing:-.06em}
      .offer-title{display:flex;align-items:center;flex-wrap:wrap;gap:.15em .45em;font-weight:800;font-size:clamp(18px,2cqw,24px)}
      .until{color:#ffde94;font-weight:bold;font-size:16px}
      .offer small{display:block;color:#e2ebfa;font-size:13px;margin-top:5px}
      .action{display:flex;align-items:center;justify-content:center;gap:14px;border-radius:40px;background:white;color:#10264d;padding:10px 16px;font-weight:700;white-space:nowrap}
      .action:after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}
      .channels{display:inline-flex;align-items:center;white-space:nowrap}
      .channels svg{width:1.23em;height:1.23em;margin-right:.26em}
      summary:hover .action{background:#ffdf97}
      summary:focus-visible{outline:3px solid #ffc84c;outline-offset:-5px}
      details[open] .action:after{transform:translateY(2px) rotate(225deg)}
      details[open] .open-label,details:not([open]) .close-label{display:none}
      @container (max-width:850px){
        .offer{display:grid;grid-template-columns:auto 1fr;gap:18px 14px;padding:20px 16px}
        .ticket{font-size:18px;padding:12px 14px;text-align:center}
        .offer-title{font-size:18px;text-wrap:balance}
        .until{font-size:13px}.offer small{font-size:12px}
        .action{grid-column:1/-1;padding:11px;font-size:15px}
      }
      @container (max-width:410px){
        .offer-title{justify-content:center}
        .offer{grid-template-columns:1fr;text-align:center;gap:12px}
        .ticket{justify-self:center;font-size:22px}
      }
      section{padding:16px 20px}section+section{border-top:1px solid #ceddd4}
      h3{margin:0 0 6px;font-size:18px}a{color:#116152;font-weight:700}
      select,input,button{font:inherit;border:1px solid #a6bfb6;border-radius:8px;background:white;color:inherit;padding:9px;width:100%;margin:5px 0}
      button{cursor:pointer;background:#164d42;color:white;font-weight:bold}
      article{padding:14px;background:white;border-radius:12px;margin:10px 0;overflow-wrap:anywhere}
      code{font:bold 22px monospace;user-select:all}p{margin:6px 0}
    </style>
    <details>
      <summary>
        <span class="offer">
          <span class="ticket"><strong>10</strong>% OFF</span>
          <span>
            <span class="until">2027年3月31日まで</span>
            <span class="offer-title"><span class="channels"><svg aria-hidden="true" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#06c755"/><path fill="white" d="M28 14c0 5-6 10-13 14-1 .5 1-4 0-4.5C9 23 4 19 4 14a12 9.5 0 1 1 24 0Z"/><text x="16" y="16.7" text-anchor="middle" fill="#06b650" style="font:bold 8px Arial,sans-serif;letter-spacing:0">LINE</text></svg>LINE・<svg aria-hidden="true" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#287aff"/><path fill="white" d="M5 10h11q4 0 4 4v8H9q-4 0-4-4Zm17 4 5-4v12l-5-4Z"/></svg>Zoom</span> <span>個別相談</span></span>
            <small>他の割引・クーポン・優待との併用不可</small>
          </span>
          <span class="action"><span class="open-label">割引の利用方法を見る</span><span class="close-label">閉じる</span></span>
        </span>
      </summary>
      <section><h3>LINE相談 ｜ 全担当者が対象</h3>
      <p>お申し込み時に「10％OFFキャンペーンを見ました」にチェックを入れてください。</p>
      <a href="arrival-support.html">LINE相談を申し込む →</a></section>
      <section><h3>Zoom相談 ｜ 割引コードを探す</h3>
      <input type="search" aria-label="現役生を検索" placeholder="国・名前・大学・専攻で検索">
      <select aria-label="国"><option value="">すべての国</option><option>ハンガリー</option><option>ドイツ</option><option>イタリア</option><option>ポーランド</option></select>
      <select aria-label="現役留学生"></select>
      <article hidden><b></b><p></p><code></code><button type="button">コードをコピー</button>
      <div role="status"></div>
      <p>Calendlyの予約画面でコードを貼り付け、決済前に25米ドルが22.50米ドルになっていることをご確認ください。</p>
      <a target="_blank" rel="noopener">この現役生のZoom相談を予約する →</a></article>
      <small>予約・決済後の割引は適用できません。</small></section>
    </details>`;
  const [country, student] = root.querySelectorAll("select");
  const search = root.querySelector("input");
  const card = root.querySelector("article");
  const status = card.querySelector("div");
  const code = card.querySelector("code");
  country.value = script.dataset.country || '';
  function showStudent() {
    status.textContent = "";
    const selected = students.find(row => row[4] === student.value);
    card.hidden = !selected;
    if (!selected) return;
    const [region, name, university, major, coupon, event] = selected;
    card.querySelector("b").textContent = region + " ｜ " + name;
    card.querySelector("p").textContent = university + " ／ " + major;
    card.querySelector("aside")?.remove();
    card.append(scheduleHelp(region.includes("・") ? (country.value === "ポーランド" || (!country.value && script.dataset.country === "ポーランド") ? "ポーランド" : "イタリア") : region, name));
    code.textContent = coupon;
    card.querySelector("a").href = "https://calendly.com/hungarystudy-info/" + event;
  }
  function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0)+96));
  }
  function filter() {
    const words = normalize(search.value).trim().split(/\s+/);
    const matches = students.filter(row => row[0].includes(country.value) &&
      words.every(word => normalize(row.slice(0,5).join(" ")).includes(word)));
    student.replaceChildren(new Option(matches.length ? "現役生を選択（" + matches.length + "名）" : "該当なし。国や検索語を変更してください", ""));
    for (const [region, name, university, , coupon] of matches) {
      student.add(new Option(name + " ｜ " + university + "（" + region + "）", coupon));
    }
    if (matches.length === 1) student.selectedIndex = 1;
    showStudent();
  }
  search.oninput = filter;
  country.onchange = filter;
  student.onchange = showStudent;
  card.querySelector("button").onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "コピーしました";
    } catch {
      status.textContent = "コードを長押しまたは選択してコピーしてください。";
    }
  };
  filter();

  function announceOffer() {
    const pinned = document.querySelector("#updates .awardPinned, #news .awardPinned");
    if (!pinned || !active()) return;
    const notice = document.createElement("article");
    notice.className = "card";
    notice.style.cssText = "padding:16px 20px;margin:16px 0;border-left:5px solid #dda329;background:#fff9e9;color:#10264d;line-height:1.7";
    notice.innerHTML = `
      <time datetime="2026-12-13" style="font-size:14px">2026-12-13 / お知らせ</time>
      <strong style="display:block;font-size:1.15em;margin:4px 0">【期間限定】現役留学生とのLINE・Zoom個別相談が10％OFF</strong>
      <p style="margin:4px 0">2027年3月31日まで、全4か国が対象です。LINE相談はお申し込み時に「10％OFFキャンペーンを見ました」にチェックを入れてください。Zoom相談は現役生ごとの割引コードをコピーし、予約時に入力してください。</p>
      <small style="display:block;margin-bottom:6px">他の割引・クーポン・優待との併用はできません。</small>
      <button type="button" style="font:inherit;font-weight:bold;text-decoration:underline;color:#164d42;background:transparent;border:none;padding:4px 0;cursor:pointer">割引の利用方法とZoomの割引コードを見る ↑</button>`;
    if (Date.now() < Date.parse("2026-12-20T00:00:00+09:00")) {
      notice.querySelector("time").insertAdjacentHTML("afterend", ' <b style="color:#bc2020;font-size:14px">NEW</b>');
    }
    notice.querySelector("button").onclick = () => {
      root.querySelector("details").open = true;
      root.querySelector("summary").focus({preventScroll:true});
      host.scrollIntoView({block:"start"});
    };
    pinned.before(notice);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", announceOffer, {once:true});
  else announceOffer();
})();
