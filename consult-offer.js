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
    box.innerHTML = '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:bold">10％OFFキャンペーンを見ました</label><small>2027年3月31日までのLINE相談申込が対象。他の割引・優待との併用不可。</small>';
    box.querySelector("label").prepend(check);
    form.querySelector(".arrivalSubmitWrap,button[type=submit]").before(box);
    return;
  }

  const { country, email } = script.dataset;
  const subject = "【Zoom相談】10％OFFコード申請｜" + country;
  const body = [country + "留学ラボ ご担当者様", "", "Zoom相談の10％割引コードを希望します。", "お名前：", "希望国：" + country, "希望する現役留学生：", "大学・専攻（任意）："].join("\n");
  const link = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  const panel = document.createElement("details");
  panel.style.cssText = "margin:16px auto;width:100%;box-sizing:border-box;border-radius:14px;background:#143f37;color:white;overflow:hidden;line-height:1.7";
  panel.innerHTML = `
    <summary style="cursor:pointer;padding:14px 20px;font-weight:700">LINE・Zoom個別相談 <strong style="color:#ffdc91;font-size:1.25em">10％OFF</strong>　<span style="font-size:14px">2027年3月31日まで ｜ 利用方法を見る</span></summary>
    <div style="background:#eef6f1;color:#143f37;padding:18px 20px;overflow-wrap:anywhere">
      <b>LINE相談</b><br>お申し込み時に「10％OFFキャンペーンを見ました」にチェックを入れてください。<br>
      <a style="color:#155b48;text-decoration:underline" href="arrival-support.html">LINE相談を申し込む</a><hr>
      <b>Zoom相談</b><br>ご予約前に、お名前と希望する現役留学生の名前を記入し、メールを送信してください。申請メールの受信から24時間以内に、運営が割引コードを発行し、予約URLとともに返信します。コードが届いてから予約ページで入力してください。<br>
      <a style="display:inline-block;background:#15493e;color:white;padding:10px 16px;margin:10px 0;border-radius:8px" href="${link}">${country}の運営に割引コードを申請する</a><br>
      メールが開かない場合は ${email} まで。<br>
      <small>日本時間2027年3月31日までのLINE相談のお申し込み・Zoom割引コードの申請が対象です。他の割引・クーポン・優待との併用、予約・決済後の適用はできません。</small>
    </div>`;
  script.before(panel);
})();