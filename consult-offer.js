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
    ["イタリア・ポーランド","yuyuka","シエナ大学・ヤゲヴォ大学","公共外交・国際関係","YUYUKA10","unisi-40"],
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
  script.before(host);
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `
    <style>
      :host{display:block;margin:16px 0;min-width:0;color:#133f38;font:16px/1.65 system-ui,sans-serif}
      *{box-sizing:border-box}details{border-radius:16px;background:#f2f7f4;overflow:hidden;border:1px solid #d0dfd6}
      summary{cursor:pointer;background:#133f38;color:white;padding:14px 20px;font-weight:700}
      strong{color:#ffdb93;font-size:1.3em}small{display:block;font-size:13px}
      section{padding:16px 20px}section+section{border-top:1px solid #ceddd4}
      h3{margin:0 0 6px;font-size:18px}a{color:#116152;font-weight:700}
      select,input,button{font:inherit;border:1px solid #a6bfb6;border-radius:8px;background:white;color:inherit;padding:9px;width:100%;margin:5px 0}
      button{cursor:pointer;background:#164d42;color:white;font-weight:bold}
      article{padding:14px;background:white;border-radius:12px;margin:10px 0;overflow-wrap:anywhere}
      code{font:bold 22px monospace;user-select:all}p{margin:6px 0}
    </style>
    <details>
      <summary>LINE・Zoom 個別相談　<strong>10％OFF</strong>　割引の利用方法を見る
      <small>2027年3月31日まで ｜ 他の割引・クーポン・優待との併用不可</small></summary>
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
  country.value = script.dataset.country;
  function showStudent() {
    status.textContent = "";
    const selected = students.find(row => row[4] === student.value);
    card.hidden = !selected;
    if (!selected) return;
    const [region, name, university, major, coupon, event] = selected;
    card.querySelector("b").textContent = region + " ｜ " + name;
    card.querySelector("p").textContent = university + " ／ " + major;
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
})();
