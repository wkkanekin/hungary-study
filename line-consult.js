"use strict";

const form = document.getElementById("arrivalForm");
const students = [...form.querySelectorAll('input[name="students"]')];
const plans = [...form.querySelectorAll('input[name="linePlan"]')];
const summary = document.getElementById("arrivalSelectedSummary");
const amount = document.getElementById("arrivalTotalAmount");
const status = document.getElementById("lineFormStatus");
const priceByPlan = { trial: [0, 5000, 9000, 12000], standard: [0, 15000, 27000, 36000] };
const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });
const chosen = new URLSearchParams(location.search).get("student");
const suggested = students.find(student => student.dataset.student === chosen);
if (suggested) suggested.checked = true;

function selection() {
  const selected = students.filter(student => student.checked);
  const plan = plans.find(option => option.checked);
  return { selected, plan, total: window.labOffer.price(priceByPlan[plan.dataset.plan][selected.length]) };
}

function update(event) {
  let details = selection();
  if (details.selected.length > 3) {
    event.target.checked = false;
    status.textContent = "現役生は最大3名まで選択できます。";
    details = selection();
  } else {
    status.textContent = "";
  }
  summary.textContent = details.selected.length
    ? `選択中：${details.plan.value} / ${details.selected.map(student => student.value).join("、")}`
    : "選択中：なし";
  amount.textContent = yen.format(details.total);
}

form.addEventListener("change", update);
form.addEventListener("submit", event => {
  event.preventDefault();
  const { selected, plan, total } = selection();
  if (!selected.length) {
    status.textContent = "相談したい現役生を1名以上選択してください。";
    students[0].focus();
    return;
  }

  const fields = new FormData(form);
  const value = name => String(fields.get(name) ?? "").trim();
  const subject = `【申込】${form.dataset.lab} 現役生LINE相談 ${value("name")}`;
  const body = [
    `【${form.dataset.lab} 現役生LINE相談のお申込み】`,
    "",
    `お名前：${value("name")}`,
    `メール：${value("email")}`,
    `LINE表示名：${value("lineName")}`,
    `LINE ID：${value("lineId")}`,
    `進学予定大学・志望大学：${value("university") || "未入力"}`,
    `志望学部・専攻・分野：${value("major") || "未入力"}`,
    "",
    "依頼したい現役生",
    ...selected.map(student => `・${student.value}`),
    "",
    `LINE相談プラン：${plan.value}`,
    ...window.labOffer.note(),
    `合計金額：${yen.format(total)}`,
    "",
    "相談したい内容",
    value("message"),
  ].join("\n");
  status.textContent = "メールアプリで内容を確認し、送信してください。";
  location.href = `mailto:${form.dataset.recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
window.addEventListener("pageshow", () => update());
update();
