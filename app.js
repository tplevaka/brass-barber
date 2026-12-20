const key = "brass-barber",
  shop = false,
  items = [];

const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  panel = $("#panel");
function show(title, body) {
  $("#title").textContent = title;
  panel.innerHTML = body;
  if (!modal.open) modal.showModal();
}
const money = (n) => n.toLocaleString("uk-UA") + " ₴";
let state = {};
try {
  state = JSON.parse(localStorage.getItem(key)) || {};
} catch {}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    alert("Не вдалося зберегти дані у браузері");
  }
}

const services = [
  ["Чоловіча стрижка", 60, 650],
  ["Моделювання бороди", 30, 400],
  ["Стрижка та борода", 90, 950],
  ["Стрижка машинкою", 30, 350],
];
$("#services").innerHTML = services
  .map(
    ([n, m, p], i) =>
      '<button class="row" onclick="book(' +
      i +
      ')"><span>' +
      n +
      "<br><small>" +
      m +
      " хв</small></span><b>" +
      money(p) +
      " ↗</b></button>",
  )
  .join("");
function day(offset) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const fmt = (m) => Math.floor(m / 60) + ":" + (m % 60 ? "30" : "00");
function book(i) {
  show(
    services[i][0],
    "<p>" +
      services[i][1] +
      " хв · " +
      money(services[i][2]) +
      '</p><label>Дата<input type="date" id="date" min="' +
      day(0) +
      '" max="' +
      day(30) +
      '" value="' +
      day(1) +
      '" onchange="slots(' +
      i +
      ')"></label><div id="times" class="tabs"></div><p>Демонстрація. Запис зберігається лише на цьому пристрої.</p>',
  );
  slots(i);
}
function available(i, d, t) {
  let end = t + services[i][1];
  return (
    d >= day(0) &&
    d <= day(30) &&
    new Date(d + "T00:00").getTime() + t * 60000 > Date.now() &&
    end <= 1200 &&
    !Object.values(state).some(
      (b) => b.d === d && b.t < end && b.t + services[b.i][1] > t,
    )
  );
}
function slots(i) {
  let d = $("#date").value,
    html = "";
  for (let t = 600; t < 1200; t += 30)
    if (available(i, d, t))
      html +=
        '<button onclick="confirmSlot(' +
        i +
        "," +
        t +
        ')">' +
        fmt(t) +
        "</button>";
  $("#times").innerHTML = html || "Виберіть іншу дату";
}
function confirmSlot(i, t) {
  let d = $("#date").value;
  if (!available(i, d, t)) return slots(i);
  show(
    "Перевірте запис",
    "<p>" +
      services[i][0] +
      " · " +
      money(services[i][2]) +
      "<br>" +
      d +
      " о " +
      fmt(t) +
      '</p><button class="cta" id="confirm">Зберегти демозапис</button>',
  );
  $("#confirm").onclick = () => {
    if (!available(i, d, t)) return book(i);
    state[Date.now()] = { i, d, t };
    persist();
    mine();
  };
}
function mine() {
  show(
    "Мої записи",
    Object.entries(state)
      .map(
        ([id, b]) =>
          '<div class="row line"><span>' +
          services[b.i][0] +
          "<br>" +
          b.d +
          " · " +
          fmt(b.t) +
          '</span><button onclick="cancelSlot(' +
          Number(id) +
          ')">Скасувати</button></div>',
      )
      .join("") || "<p>Записів поки немає.</p>",
  );
}
function cancelSlot(id) {
  delete state[id];
  persist();
  mine();
}
