// ===================== ТАЧКИ: машины игрока, номера на тачках, коллекция и выдача из контейнеров =====================
// Подключается после game.js и пользуется его функциями: S, fmt, toast, fx, openModal, plateHTML…
// Фото машин — Wikimedia Commons (свободные лицензии), авторы — в CREDITS ниже и в окне «Авторы фото» внизу вкладки.
// Звёздный контейнер — покупка за голоса ВК или звёзды Telegram (товар box_star).
// Смысл: тачка без номера не зарабатывает. Вешаешь на неё свой номер из гаража — тачка приносит доход,
// чем круче номер, тем больше. Редкость номера = редкость тачки → «идеальная пара» ×1.5.
"use strict";
(() => {
const RC = [
  { n: "Обычная", tag: "ОБЫЧНАЯ", c: "#9aa5b8" }, { n: "Редкая", tag: "РЕДКАЯ", c: "#4fc3f7" }, { n: "Эпическая", tag: "ЭПИЧЕСКАЯ", c: "#b388ff" },
  { n: "Легендарная", tag: "ЛЕГЕНДАРНАЯ", c: "#ffb300" }, { n: "Мифическая", tag: "МИФИЧЕСКАЯ", c: "#ff3d71" }, { n: "Суперлегенда", tag: "СУПЕРЛЕГЕНДА", c: "#5ef2ff" },
];
// v5: цены тачек, контейнеров и мест — в 3 раза ниже (вместе с ними и доход тачек)
const PM = [1, 1.2, 1.4, 1.75, 2.5, 4], PAIR = 1.5, INC_SEC = 5400, SELL = 0.5;   // множитель от номера, пара, окупаемость тачки в секундах, продажа за половину
// q — место номера на фото в % ширины/высоты картинки: верх-лево, верх-право, низ-право, низ-лево
const CARS = [
  ["granta", "Lada Granta", 0, 6700, [5.1, 69.3, 17.7, 69.1, 17.7, 75.8, 5.1, 76.1]],
  ["logan", "Dacia Logan", 0, 7300, [8.5, 61, 22, 62.5, 22, 70, 8.5, 68.5]],
  ["solaris", "Hyundai Accent", 0, 8000, [6.5, 63.5, 17.5, 64, 17.5, 70.8, 6.5, 70.3]],
  ["rio", "Kia Rio", 0, 8700, [84, 69.5, 95, 67.5, 95, 75, 84, 77]],
  ["polo", "Volkswagen Polo", 0, 9000, [6.5, 65.5, 19.5, 67, 19.5, 75.5, 6.5, 74]],
  ["vesta", "Lada Vesta", 0, 9300, [7.5, 66, 23.5, 67, 23.5, 75, 7.5, 74]],
  ["octavia", "Škoda Octavia", 1, 23000, [7, 66, 17, 67, 17, 74.5, 7, 73]],
  ["passat", "Volkswagen Passat", 1, 26000, [6, 63, 17.5, 64, 17.5, 72, 6, 71]],
  ["mazda6", "Mazda 6", 1, 28000, [84, 72, 95, 71, 95, 79, 84, 80]],
  ["tiguan", "Volkswagen Tiguan", 1, 32000, [7, 68.5, 19, 70, 19, 77.5, 7, 76]],
  ["camry", "Toyota Camry", 1, 37000, [83.5, 67.5, 94, 67.3, 94, 74.3, 83.5, 74.5]],
  ["a6", "Audi A6", 2, 67000, [3.3, 64, 11.7, 65.2, 11.7, 72.6, 3.3, 70.6]],
  ["bmw5", "BMW 5 Series", 2, 77000, [10.4, 71, 21.8, 73.4, 21.8, 80.4, 10.4, 77.6]],
  ["eclass", "Mercedes-Benz E-Class", 2, 83000, [7.3, 72.1, 17.9, 75, 17.9, 81.7, 7.3, 78.8]],
  ["cayenne", "Porsche Cayenne", 2, 93000, [83.9, 68.4, 92.9, 65.8, 92.9, 72.4, 83.9, 75.5]],
  ["lc", "Toyota Land Cruiser", 2, 100000, [8.5, 70, 19.5, 70, 19.5, 77.5, 8.5, 77.5]],
  ["lc300", "Lexus LX", 2, 110000, [7.3, 58.5, 17.5, 58.8, 17.5, 65.3, 7.3, 65]],
  ["m5", "BMW M5", 3, 200000, [0.8, 73.5, 16.8, 76, 16.8, 83.5, 0.8, 81]],
  ["rr", "Range Rover", 3, 250000, [86, 61, 96, 59.5, 96, 67, 86, 68.5]],
  ["gclass", "Mercedes-Benz G-Class", 3, 300000, [83, 60, 91.5, 59.5, 91.5, 66, 83, 66.5]],
  ["p911", "Porsche 911", 3, 330000, [89, 68, 98, 66, 98, 72, 89, 74]],
  ["urus", "Lamborghini Urus", 3, 400000, [11, 73, 25, 74, 25, 81.5, 11, 80.5]],
  ["mcl720", "McLaren 720S", 4, 830000, [85.5, 71, 94, 73.5, 94, 80.5, 85.5, 78]],
  ["aventador", "Lamborghini Aventador", 4, 1000000, [81, 71, 91, 73.5, 91, 80, 81, 78]],
  ["sf90", "Ferrari SF90", 4, 1200000, [84, 72, 94, 70, 94, 77, 84, 79]],
  ["cullinan", "Rolls-Royce Cullinan", 4, 1700000, [12, 67.5, 29, 68.5, 29, 77, 12, 76]],
  ["phantom", "Rolls-Royce Phantom", 5, 4000000, [5.5, 70.5, 18.5, 71.5, 18.5, 80, 5.5, 79]],
  ["aurus", "Aurus Senat", 5, 5000000, [93.4, 65.6, 98.9, 65, 98.9, 71.1, 93.4, 71.5]],
  ["huayra", "Pagani Huayra", 5, 8300000, [80, 80, 90, 81, 90, 86.5, 80, 85.5]],
  ["jesko", "Koenigsegg Agera RS", 5, 10000000, [3, 64, 13, 67, 13, 73, 3, 70]],   // ключ jesko остаётся ради сохранений; на фото — Agera RS
  ["chiron", "Bugatti Chiron", 5, 13000000, [81, 79.5, 91, 80, 91, 85.5, 81, 85]],
].map(([k, n, r, p, q]) => ({ k, n, r, p, q, base: p / INC_SEC }));
for (const [k,n,r,p] of window.GARAGE_EXTRA_CARS || []) CARS.push({ k,n,r,p,q:null,base:p / INC_SEC });
// новогодние тачки (ny.js): выдуманные, без марок — одинаковые на всех площадках. В обычных контейнерах их нет:
// только «Подарочный контейнер» (за 🍊), «Праздничный контейнер» (донат) и «Сани» (донат). Всегда в зимней ливрее (+25% к доходу).
// Фото: cars/<ключ>.webp и cars-clean/<ключ>.webp; пока фото нет — рисунок-заглушка (NY_PHOTO — ключи, у которых фото уже есть)
const NY_CARS = [["mandarin", "Мандаринка", 1, 25000, "🍊"], ["elka", "Ёлочка", 2, 90000, "🎄"], ["morozko", "Морозко", 3, 350000, "❄️"],
  ["sneg", "Снегурочка", 4, 1500000, "👸"], ["kuranty", "Куранты", 4, 1800000, "🕛"], ["sani", "Сани Деда Мороза", 5, 12000000, "🛷"]];
const NY_PHOTO = new Set(["mandarin", "elka", "morozko", "sneg", "kuranty", "sani"]);
NY_CARS.forEach(([k, n, r, p, ico]) => CARS.push(Lprops({ k, n, r, p, q: null, base: p / INC_SEC, ny: 1, ico }, "n")));
const CK =Object.fromEntries(CARS.map(c => [c.k, c]));
// build.ps1: window.CARS_CLEAN (ВК и Яндекс) — фото из cars-clean с затёртыми логотипами; window.CARS_NOBRAND (только ВК) — прозвища вместо марок
const NOBRAND = !!window.CARS_NOBRAND, CLEAN = !!window.CARS_CLEAN;
if (NOBRAND) {
  CARS.forEach(c => { if (!c.ny) { c.n = window.VK_CAR_NAMES?.[c.k] || "Машина"; Lprops(c, "n"); } });
}
const IMGV = 11;                                            // поменяли фото — увеличь, чтобы Telegram не показывал старые из кэша
const clubArt = c => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><defs><radialGradient id="cg" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#ffd23f" stop-opacity=".45"/><stop offset="1" stop-color="#1a1204" stop-opacity="0"/></radialGradient></defs><rect width="640" height="300" rx="22" fill="#120e07"/><ellipse cx="320" cy="165" rx="290" ry="125" fill="url(#cg)"/><text x="320" y="138" font-size="72" text-anchor="middle">👑</text><text x="320" y="192" font-family="Arial,sans-serif" font-weight="800" font-size="24" fill="#ffe89c" text-anchor="middle">${c.n}</text><text x="320" y="226" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#ffd23f" letter-spacing="3" text-anchor="middle">CORTEGE CLUB · EXCLUSIVE</text></svg>`);
const nyArt = c => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><defs><radialGradient id="g" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${RC[c.r].c}" stop-opacity=".55"/><stop offset="1" stop-color="${RC[c.r].c}" stop-opacity="0"/></radialGradient></defs><ellipse cx="320" cy="160" rx="300" ry="140" fill="url(#g)"/><text x="320" y="210" font-size="170" text-anchor="middle">${c.ico}</text><text x="190" y="90" font-size="44" text-anchor="middle" fill="#fff" opacity=".8">❄</text><text x="470" y="120" font-size="32" text-anchor="middle" fill="#fff" opacity=".6">❄</text></svg>`);
const CLUB_CARS = new Set(["aurus_komendant_club"]);
const demoExtra = new Set(TUNING_DEMO ? (window.GARAGE_EXTRA_CARS || []).map(([key]) => key) : []);
const img = k => k === "aurus_komendant_club" && !CLEAN ? `cars/komendant-stock.webp?v=${IMGV}` :
  demoExtra.has(k) ? `Фото новых машин/${k}.webp?v=${IMGV}` :
  k === "maybach_pullman_club" ? `cars/maybach_pullman_club.webp?v=${IMGV}` : CLUB_CARS.has(k) ? clubArt(CK[k]) : CK[k] && CK[k].ny && !NY_PHOTO.has(k) ? nyArt(CK[k]) : `cars/${k}.webp?v=${IMGV}${CLEAN ? "c" : ""}`;   // у фото без логотипов своя метка — кэш не подсунет старые с логотипами
const tuning = !CLEAN && !NOBRAND ? window.CarTuning : null;
const tuningKit = c => c && tuning?.options(c.k)[0];
const activeKit = (c, x) => x?.tune && tuningKit(c) ? tuning.installed(c.k, x.tune) : null;
const tuningPhoto = (c, kit) => kit ? `tuning-art/${kit.art}.webp?v=${IMGV}` : img(c.k);
// авторы фото (Wikimedia Commons): ключ — [автор, лицензия]
const CREDITS = { granta: ["Ilya Plekhanov", "CC BY-SA 4.0"], logan: ["Mihnea Lazăr", "CC BY-SA 4.0"], solaris: ["Kevauto", "CC BY-SA 4.0"], rio: ["Vauxford", "CC BY-SA 4.0"],
  polo: ["M 93", "CC BY-SA 3.0 DE"], vesta: ["Throwawayacc222", "CC0"], octavia: ["Mike-fiesta", "CC BY-SA 4.0"], passat: ["M 93", "CC BY-SA 3.0 DE"], mazda6: ["Vauxford", "CC BY-SA 4.0"],
  tiguan: ["Alexander-93", "CC BY-SA 4.0"], camry: ["EurovisionNim", "CC BY-SA 4.0"], a6: ["Alexander-93", "CC BY-SA 4.0"], bmw5: ["Alexander-93", "CC BY-SA 4.0"], eclass: ["Alexander-93", "CC BY-SA 4.0"],
  cayenne: ["M 93", "CC BY-SA 3.0 DE"], lc: ["Autosdeprimera", "CC BY 3.0"], lc300: ["Kevauto", "CC BY-SA 4.0"], m5: ["Alexander Migl", "CC BY-SA 4.0"], rr: ["Vauxford", "CC BY-SA 4.0"],
  gclass: ["Julian Herzog", "CC BY 4.0"], p911: ["Matti Blume", "CC BY-SA 4.0"], urus: ["Alexander Migl", "CC BY-SA 4.0"], mcl720: ["Vauxford", "CC BY-SA 4.0"], aventador: ["Calreyn88", "CC BY-SA 4.0"],
  sf90: ["Alexandre Prevot", "CC BY-SA 2.0"], cullinan: ["Vauxford", "CC BY-SA 4.0"], phantom: ["Vauxford", "CC BY-SA 4.0"], aurus: ["DIM68", "CC BY 4.0"], huayra: ["Matti Blume", "CC BY-SA 4.0"],
  jesko: ["Matti Blume", "CC BY-SA 4.0"], chiron: ["Calreyn88", "CC BY-SA 4.0"] };
// шансы по редкостям тачек, %: [обычн, редк, эпик, леген, миф, суперлегенда]
const BOXES = [
  { id: "star", n: "Звёздный контейнер", sn: "Звёздный", r: 5, stars: 49, odds: [0, 0, 0, 0, 85, 15], star: 1, note: "Мифическая или суперлегенда — всегда" },
  { id: "common", n: "Обычный контейнер", sn: "Обычный", r: 0, price: 50000, odds: [75, 20, 4.5, .5, 0, 0], note: "Доступный способ увеличить доход гаража" },
  { id: "rare", n: "Редкий контейнер", sn: "Редкий", r: 1, price: 170000, odds: [20, 55, 20, 5, 0, 0], free: 1, note: "В основном редкие тачки" },
  { id: "epic", n: "Эпический контейнер", sn: "Эпический", r: 2, price: 500000, odds: [0, 30, 55, 14, 1, 0], free: 1, note: "Обычных тачек внутри нет" },
  { id: "leg", n: "Легендарный контейнер", sn: "Легендарный", r: 3, price: 1700000, odds: [0, 0, 50, 44, 5.9, .1], note: "Почти половина — легендарные" },
  { id: "elite", n: "Элитный контейнер", sn: "Элитный", r: 3, price: 4000000, odds: [0, 0, 0, 75, 24, 1], elite: 1, note: "Гарантированно легендарная машина или выше" },
];
RC.forEach(r => Lprops(r, "n", "tag")); BOXES.forEach(b => Lprops(b, "n", "sn", "note"));   // переводятся при чтении (английский — в i18n.js)
const STAR_BOX = BOXES[0];
const hidBox = b => !!(b && b.star && !sells(STAR_BOX_ITEM, STAR_BOX_ST));
const starPrice = () => priceOf(STAR_BOX_ITEM, STAR_BOX_ST);
const starUnlocked = d => Platform.name === "vk" || d.eliteOpened;
const vkStarBox = b => b.star && Platform.name === "vk";
const FREE_AFTER = { rare: 1, epic: 2 };
const FREE_GOAL = {
  rare: "Получи первую выплату с машины, чтобы открыть редкий контейнер бесплатно.",
  epic: "Получи выплату сразу с двух машин, чтобы открыть эпический контейнер бесплатно."
};
const freeReady = (d, b) => !!(b.free && d.free[b.id] && (d.legacyRewards || d.payoutCars >= FREE_AFTER[b.id]));
const starterProtected = (d, x) => x.id === d.starter && !d.payoutCars;
// обычный контейнер бесплатно за рекламу — раз в AD_BOX_GAP
const AD_BOX = "common", AD_BOX_GAP = 15 * 60000;
const boxCol = b => b.nyb ? "#ffd23f" : b.elite ? "#ffd23f" : b.star ? "#5ef2ff" : RC[b.r].c;

// ---------- состояние (хранится в сохранении игры) ----------
function D() {
  if (!S.dc) S.dc = { cars: [], nid: 1, seen: [], sub: "my", filt: -1 };
  if (S.dc.sub !== "my" && S.dc.sub !== "coll") S.dc.sub = "my";
  if (!S.dc.v2) { S.dc.v2 = 1; S.dc.free = { rare: 1, epic: 1 }; }
  if (!S.dc.v3) { S.dc.v3 = 1; S.dc.slots = Math.min(SLOT_COST.length, Math.max(0, S.dc.cars.length - SLOT0)); }   // у кого тачек уже больше 3 — места под них даём сразу
  if (!S.dc.v4) {
    const d = S.dc;
    d.v4 = 1; d.payoutCars = 0;
    d.legacyRewards = !!(d.cars.length || d.seen.length || !d.free.rare || !d.free.epic);
  }
  return S.dc;
}
// ---------- места в гараже: сначала 3, расширение за монеты по одному месту до 15 ----------
const isTgOrLocal = () => Platform.name === "tg" || (Platform.name !== "vk" && Platform.name !== "ya" && (location.hostname === "127.0.0.1" || location.hostname === "localhost" || location.protocol === "file:"));
const clubActive = () => isTgOrLocal() && ((S.paid?.clubUntil || 0) > Date.now() || ((location.hostname === "127.0.0.1" || location.hostname === "localhost") && new URLSearchParams(location.search).get("demoClub") === "1"));
const clubDaysLeft = () => Math.max(1, Math.ceil(((S.paid?.clubUntil || 0) - Date.now()) / 86400000));
const SLOT0 = 3, SLOT_COST = [13000, 27000, 50000, 83000, 130000, 220000, 330000, 530000, 830000, 1300000, 2000000, 3300000];
const cap = () => SLOT0 + (D().slots || 0) + (clubActive() ? 2 : 0), SLOT_MAX = SLOT0 + SLOT_COST.length;
const carFreeSlots = () => Math.max(0, cap() - D().cars.length);
const isFull = () => carFreeSlots() === 0;
function reserveCarSlot() {
  const d = D();
  if (isFull()) d.slots = d.cars.length + 1 - SLOT0;
}
const slotCost = () => SLOT_COST[D().slots || 0];   // undefined — уже максимум
const slotBtn = () => TUNING_DEMO ? "" : slotCost() != null ? `<button class="btn sm" data-act="dcSlot" data-cost="${slotCost()}">${L("🅿️ +1 место — {0} 💰", fmt(slotCost()))}</button>` : `<small class="dc-slmax">${L("Максимум — {0} мест", SLOT_MAX)}</small>`;
function garageBar() {
  const n = D().cars.length, c = cap();
  const cells = Array.from({ length: Math.max(SLOT_MAX, c) }, (_, i) => `<i class="${i < Math.min(n, c) ? "car" : i < c ? "free" : "lk"}"></i>`).join("");
  const dailyReady = clubActive() && Date.now() - (S.paid?.clubDailyAt || 0) >= 86400000;
  const dailyBtn = clubActive() ? (dailyReady
    ? `<button class="btn sm green" style="margin-top:6px" data-act="dcClubDaily">${L("👑 Забрать ежедневный элитный бланк")}</button>`
    : `<small class="dc-slmax" style="display:block;margin-top:4px">${L("👑 Дневной элитный бланк получен · следующий через {0} ч", Math.max(1, Math.ceil((86400000 - (Date.now() - (S.paid?.clubDailyAt || 0))) / 3600000)))}</small>`) : "";
  return `<div class="card dc-slots${n >= c ? " full" : ""}"><div class="dc-slt">${L("🅿️ Места в гараже:")} <b>${n}/${c}</b>${n >= c ? `<span>${L("гараж полон")}</span>` : ""}${clubActive() ? ` <span class="dc-super-badge">${L("👑 Кортеж-клуб · +2 слота · +15% ({0} дн.)", clubDaysLeft())}</span>` : ""}</div>
    <div class="dc-slbar">${cells}</div>${slotBtn()}${dailyBtn}${D().pendingCars?.length ? `<button type="button" class="btn sm" data-act="dcPendingCar">${L("Забрать ожидающую машину · {0}",D().pendingCars.length)}</button>` : ""}</div>${isTgOrLocal() && !clubActive() ? `<div class="dc-club-hero" data-act="dcCase" data-v="pack:convoy_club" role="button" tabindex="0">
      <div class="dc-club-copy">
        <span class="dc-super-badge">${L("👑 ТОЛЬКО В TELEGRAM · ЭКСКЛЮЗИВ")}</span>
        <h3>${L("Закрытый Кортеж-клуб")}</h3>
        <p>${L("Пульман и Комендант навсегда · +2 слота · +15% дохода · элитный бланк каждый день")}</p>
        <div class="dc-club-buyrow"><span class="dc-club-cta">${L("Открыть клуб ·")} <del>500</del> 249 ⭐</span><span class="dc-club-sale">${L("50% скидка")}</span></div>
      </div>
      <div class="dc-club-art" aria-hidden="true">
        <div class="dc-club-pass"><span>CORTEGE</span><b>VIP CLUB</b></div>
        <div class="dc-club-cars">
          <img class="dc-club-car" src="cars/maybach_pullman_club.webp?v=${IMGV}" alt="">
          <img class="dc-club-car2" src="cars/auruslimo.webp?v=${IMGV}" alt="">
        </div>
      </div>
    </div>` : ""}`;
}
function clubFullHint() {
  if (!isTgOrLocal() || clubActive()) return "";
  return `<div class="dc-club-promo-box">
    <div class="dc-club-promo-h">${L("👑 Мест не хватает? В Кортеж-клубе сразу +2 слота")}</div>
    <div class="dc-club-mini-cars">
      <div class="dc-club-mini-car"><img src="cars/maybach_pullman_club.webp?v=${IMGV}" alt=""><span>Maybach Pullman</span></div>
      <div class="dc-club-mini-car"><img src="cars/auruslimo.webp?v=${IMGV}" alt=""><span>AURUS</span></div>
    </div>
    <p>${L("Плюс +15% к доходу, −15% на кейсы и рамка «Кортеж». Пробный 3 дня — всего 39 ⭐ (или 30 дн. со скидкой 50% за 249 ⭐).")}</p>
    <button type="button" class="btn sm dc-club-btn-shine" data-act="dcCase" data-v="pack:convoy_club">${L("👑 Расширить через клуб")}</button>
  </div>`;
}
function showClubPromoModal(force = false) {
  if (!isTgOrLocal() || clubActive()) return false;
  if (!force && (S.tut >= 0 || (S.paid?.clubPromo || 0) >= 1)) return false;
  if (!force && $("modal") && !$("modal").classList.contains("hidden")) return false;
  S.paid.clubPromo = Math.max(S.paid.clubPromo || 0, 1);
  S.paid.clubPromoAt = Date.now();
  save();
  openModal(`<div class="dc-club-modal-promo">
    <span class="dc-super-badge">${L("👑 НОВИНКА В TELEGRAM · СКИДКА 50%")}</span>
    <h2>${L("Дядя Валера: открылся Закрытый Кортеж-клуб!")}</h2>
    <div class="dc-club-promo-cars">
      <div class="dc-club-showcase"><img src="cars/maybach_pullman_club.webp?v=${IMGV}" alt=""><b>Maybach S 680 Pullman</b><small>${L("Суперлегенда · Навсегда")}</small></div>
      <div class="dc-club-showcase"><img src="cars/auruslimo.webp?v=${IMGV}" alt=""><b>AURUS Komendant</b><small>${L("Суперлегенда · Навсегда")}</small></div>
    </div>
    <p>${L("«Племяш, в клубе сразу дают обе машины навсегда, +2 места в гараже, +15% к доходу, −15% на кейсы и золотую рамку профиля. Сейчас вход за 249 ⭐ вместо 500 — или попробуй 3 дня за 39 ⭐!»")}</p>
    <button type="button" class="btn dc-club-btn-shine" data-act="dcCase" data-v="pack:convoy_club">${L("👑 Посмотреть клуб · 50% скидка")}</button>
    <button type="button" class="btn alt" data-act="closeModal">${L("Позже")}</button>
  </div>`);
  return true;
}
function fullModal(needed = 1) {
  if (isTgOrLocal() && !clubActive() && (S.paid?.clubPromo || 0) < 2 && Date.now() - (S.paid?.clubPromoAt || 0) >= 1800000) {
    S.paid.clubPromo = 2;
    save();
  }
  openModal(`<h2>${L("🅿️ Не хватает места в гараже")}</h2><p>${L("Свободно мест: {0}. Для открытия нужно: {1}.", carFreeSlots(), needed)} ${L("Купи дополнительное место или продай старую машину в гараже.")}</p>
    ${clubFullHint()}${slotBtn()}<button class="btn alt" data-act="dcGoMy">${L("🚘 К моим тачкам")}</button><button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
  refreshDisabled();
}
function buySlot() {
  const c = slotCost(); if (c == null) return;
  if (S.coins < c) { toast(L("Не хватает монет: нужно {0} 💰", fmt(c))); shake($("coinsBox")); return; }
  S.coins -= c; D().slots = (D().slots || 0) + 1; Snd.level(); vignette("#ffd23f"); buzz(30);
  toast(L("🅿️ Гараж расширен: теперь мест — {0}", cap())); Platform.track("dc_slot_" + cap());
  if (!$("modal").classList.contains("hidden")) closeModal();
  renderHeader(); renderCars(); save();
}
const plateById = id => S.plates.find(p => p.id === id);
const WINTER = 1.25, NY_PAIR = 2;                         // зимняя ливрея: +25% к доходу; новогодний номер на зимней тачке — пара ×2
const isWinter = (c, x) => !!(c.ny || (x && x.w));
const pairK = (c, x, p) => p && p.ny && isWinter(c, x) ? NY_PAIR : p && p.tier === c.r ? PAIR : 1;
const carMult = (c, x, p) => PM[p.tier] * pairK(c, x, p) * (isWinter(c, x) ? WINTER : 1) * (clubActive() ? 1.15 : 1);
function carInc(x) {
  const c = CK[x.k], p = x.pl != null && plateById(x.pl);
  if (!c || !p) return 0;
  return c.base * carMult(c, x, p);
}
const carsInc = () => D().cars.reduce((a, x) => a + carInc(x), 0);
onGaragePayout = function () {
  const d = D();
  if (d.legacyRewards || d.payoutCars >= 2) return;
  const count = d.cars.filter(x => carInc(x) > 0).length;
  if (count <= d.payoutCars) return;
  d.payoutCars = Math.min(2, count);
  if (count === 1 && d.free.rare) toast(L("🎁 Редкий контейнер открыт для бесплатного получения!"));
  if (count >= 2 && d.free.epic) toast(L("🎁 Эпический контейнер открыт для бесплатного получения!"));
  Platform.track(count === 1 ? "dc_income_one" : "dc_income_two");
  save();
  if (tab === "cars" && !opening && !adBoxPending && $("modal").classList.contains("hidden")) renderCars();
};
function cleanup() {   // номер продали/слили в игре — снимаем его с тачки
  for (const x of D().cars) if (x.pl != null && !plateById(x.pl)) x.pl = null;
}

// ---------- встраиваемся в игру ----------
const _income = income;
income = function () { return _income() + carsInc() * (adBoostOn() ? 2 : 1); };   // тачки с номерами дают доход в общую копилку игры
const _priceIncome = priceIncome;                          // цена бланков и награды заданий считаются от дохода — тачки тоже в нём,
priceIncome = function () { return _priceIncome() + carsInc(); };   // иначе богач с тачками покупает бланки по цене новичка
const _renderTab = renderTab;
renderTab = function () { if (tab === "cars") { renderCars(); refreshDisabled(); return; } _renderTab(); };
const _doPrestige = doPrestige;
doPrestige = function () {                                 // тачки (в т.ч. купленные за звёзды) переезд не обнуляет; номера с них снимутся сами
  const dc = S.dc; _doPrestige(); if (dc && S !== undefined) { S.dc = dc; for (const x of dc.cars) x.pl = null; dc.show = null; save(); }
};
const _shopGrant = shopGrant;
shopGrant = function (item, why) {                         // оплатили звёздный контейнер — открываем его
  if (/^uncar_/.test(item)) { if (takeCar(item.slice(6))) save(); return; }          // админ забрал тачку
  if (/^car_/.test(item)) { if (giveCar(item.slice(4))) { Platform.track("gift_car"); save(); } return; }   // тачка из админки
  if (item !== STAR_BOX_ITEM) return _shopGrant(item, why);
  if (vkStarBox(STAR_BOX)) ensureStarter(D());
  const won = carOfR(pick6(STAR_BOX.odds));
  const car = isFull() ? queuePaidCar(won, false) : awardCar(won);
  if (!why) S.paid.buys = (S.paid.buys || 0) + 1;
  Platform.track("paid_box"); Platform.happytime();
  save();
  if (car) setTimeout(() => showPaidBox(STAR_BOX, car), 300);
};

// ---------- выдача тачки из админки (подарок car_КЛЮЧ или читы): гараж полон — место добавляется само ----------
function giveCar(k, quiet) {
  const c = CK[k]; if (!c) return false;
  reserveCarSlot();
  awardCar(c);
  if (quiet) return true;
  toast(L("🎁 Тачка {0} ({1}) — в гараже!", c.n, RC[c.r].n)); fx.confetti(c.r >= 3 ? 120 : 60); if (c.r >= 3) vignette(RC[c.r].c);
  if (tab === "cars") renderCars();
  return true;
}
function awardCar(c, w) {
  const d = D(), x = { id: d.nid++, k: c.k, pl: null }, isNew = !d.seen.includes(c.k);
  if (w && !c.ny) x.w = 1;                                 // зимняя ливрея
  d.cars.push(x);
  if (isNew) d.seen.push(c.k);
  return { x, isNew };
}
// забрать тачку (одну штуку по ключу) или все ("all"); номер с неё возвращается в гараж сам — pl просто обнуляется
function takeCar(k) {
  const d = D(), free = x => { const p = x.pl != null && plateById(x.pl); if (p && p.dcLock) { p.lock = false; delete p.dcLock; } };
  if (k === "all") { const had = d.cars.length; d.cars.forEach(free); d.cars = []; d.show = null; if (tab === "cars") renderCars(); return had > 0; }
  let i = -1; d.cars.forEach((x, j) => { if (x.k === k && (i < 0 || (d.cars[i].id === d.show))) i = j; });   // показанную в профиле — в последнюю очередь
  if (i < 0) return false;
  const [x] = d.cars.splice(i, 1); free(x); if (d.show === x.id) d.show = null;
  if (tab === "cars") renderCars();
  return true;
}
// ---------- новогодние контейнеры (вызывает ny.js) ----------
// Главное правило: новогодние тачки — за донат. Бесплатно (за 🍊) они почти не выпадают.
// gift — «Подарочный контейнер» за 🍊: обычные тачки в зимней ливрее; новогодняя — лишь 1 из 100 (ny: 0.01)
// paid — «Праздничный контейнер» (донат box_ny, 79 ⭐ — дороже звёздного за 49): все новогодние тачки + обычные мифические,
//   шансы по тачкам (pool, сумма 100); "*4" — любая обычная мифическая. Всё в зимней ливрее. sani — «Сани Деда Мороза» (донат ny_sani)
const NY_BOX = {
  gift: { id: "nygift", n: "Подарочный контейнер", sn: "Подарочный", r: 3, odds: [0, 0, 64, 35, 1, 0], ny: 0.01, nyb: 1, once: 1, note: "Тачки в зимней ливрее (+25% к доходу). Новогодние здесь — большая редкость" },
  paid: { id: "nypaid", n: "Праздничный контейнер", sn: "Праздничный", r: 4, odds: [0, 3, 10, 12, 72, 3], nyb: 1, once: 1, note: "Все новогодние тачки: Куранты и Снегурочка — 30%, есть шанс на Сани Деда Мороза",
    pool: [["kuranty", 15], ["sneg", 15], ["morozko", 12], ["elka", 10], ["mandarin", 3], ["sani", 3], ["*4", 42]] },
  sani: { id: "nysani", n: "Подарок Деда Мороза", sn: "Сани", r: 5, odds: [0, 0, 0, 0, 0, 100], nyb: 1, once: 1, note: "" }
};
Object.values(NY_BOX).forEach(b => Lprops(b, "n", "sn", "note"));
function poolCar(b) {                                       // донатный: розыгрыш по конкретным тачкам
  let x = Math.random() * 100;
  for (const [k, w] of b.pool) if ((x -= w) < 0) return k === "*4" ? carOfR(4) : CK[k];
  return carOfR(4);
}
const nyCarFor = b => { if (b.pool) return poolCar(b); const r = pick6(b.odds); return (Math.random() < (b.ny || 0) && nyCarOfR(r)) || carOfR(r); };
const nyPick = b => awardCar(nyCarFor(b), true);
function queuePaidCar(c, winter) {
  (D().pendingCars ||= []).push({ k: c.k, w: winter });
  toast(L("Машина ждёт выдачи. Освободи место в гараже."));
  return null;
}
function nyOpen(kind, paid = false) {
  const b = NY_BOX[kind]; if (!b) return false;
  if (!paid && isFull()) { fullModal(); return false; }
  const c = kind === "sani" ? CK.sani : nyCarFor(b);
  const car = isFull() ? queuePaidCar(c, true) : awardCar(c, true);
  Platform.track("ny_box_" + kind + "_" + c.k); save();
  if (car) setTimeout(() => showPaidBox(b, car), 300);
  return true;
}
window.DC_NY = { open: nyOpen, photo: img, full: isFull, showFull: fullModal, busy: () => !!(opening || adBoxPending) };
const storeBox = id => BOXES.find(b => b.id === (id === 'legend' ? 'leg' : id) && Number.isInteger(b.price));
const storeBoxPrice = (d,b) => freeReady(d,b) ? 0 : clubActive() ? Math.round(b.price * 0.85 / 100) * 100 : b.price;
window.DC_STORE = {
  coins(id) {
    const b = storeBox(id);
    return b ? storeBoxPrice(D(),b) : null;
  },
  slots: carFreeSlots,
  showFull: fullModal,
  take(id, quotedPrice, count = 1) {
    const d = D(), b = storeBox(id);
    if (!b || ![1, 2, 5, 10].includes(count)) return { error:'price' };
    const unit = storeBoxPrice(d,b);
    if (quotedPrice !== unit * count || (unit === 0 && count !== 1)) return { error:'price' };
    if (opening || adBoxPending || shopBusy) return { error:'busy' };
    if (carFreeSlots() < count) return { error:'full' };
    if (S.coins < quotedPrice) return { error:'coins' };
    if (freeReady(d,b)) {
      d.free[b.id] = 0;
      Platform.track('box_free_' + b.id);
    } else {
      S.coins -= quotedPrice;
      Platform.track('box_' + b.id);
    }
    const wins = Array.from({ length:count }, () => takeBoxCar(d,b,false));
    save();
    return stageBatchResult(b.n, wins, id);
  },
  adAt() { return Platform.adsOK ? D().adBox || 0 : null; },
  async takeAd() {
    const d = D();
    if (!Platform.adsOK || Date.now() < (d.adBox || 0)) return { error:'ad' };
    if (opening || adBoxPending) return { error:'busy' };
    if (isFull()) return { error:'full' };
    adBoxPending = true;
    try {
      if (!await Platform.rewarded().catch(() => false)) return { error:'ad' };
      if (D() !== d || isFull()) return { error:'full' };
      d.adBox = Date.now() + AD_BOX_GAP;
      Platform.track('box_ad');
      const b = storeBox(AD_BOX);
      return stageBatchResult(b.n, [takeBoxCar(d,b)], "common");
    } finally { adBoxPending = false; }
  },
  receiveReceiptCar(key) {
    if (CK[key] && !isFull()) return awardCar(CK[key]);
  },
  stageReceiptCase(title, paidCars, repeat) {
    if (opening || adBoxPending || !paidCars.length || paidCars.some(car => !car)) return;
    return stageBatchResult(title, paidCars, repeat).presentation;
  },
  finishBatch(presentation) {
    if (opening?.presentation === presentation) opening?.finishBatch?.();
  },
  starLocked() { return !starUnlocked(D()) && !hidBox(STAR_BOX); },
  star() { return starUnlocked(D()) && !hidBox(STAR_BOX) ? starPrice() : null; }
};
window.DC_ADMIN = { list: () => CARS.map(c => [c.k, c.n, c.r, RC[c.r].n]), give: giveCar, take: takeCar, mine: () => D().cars.map(x => x.k),
  clear: () => takeCar("all") };

// ---------- тачка в профиле ----------
// В снимке гаража car: [ключ тачки, номер или null, идентификатор тюнинга при наличии].
const shownCar = () => { const d = D(), x = d.show != null && d.cars.find(v => v.id === d.show); if (!x) { d.show = null; return null; } return x; };
const _garageSnap = garageSnap;
function profileCarSnap(x, look) {
  const plate = x.pl != null && plateById(x.pl);
  const car = [x.k, plate ? packSnapPlate(plate) : null];
  if (tuning?.installed(x.k, look)) car.push(look);
  return car;
}
garageSnap = function () {
  const g = _garageSnap(), x = shownCar();
  if (x) g.car = profileCarSnap(x, x.tune);
  g.cs = D().cars.slice(0, 40).map(v => v.k);              // все тачки игрока — для админки (список «Тачки игрока»)
  return g;
};
const _cleanSnap = cleanSnap;
cleanSnap = function (g) {                                 // чужой снимок: тачку берём только из известного списка
  const r = _cleanSnap(g);
  if (r && g && Array.isArray(g.car) && Object.hasOwn(CK, g.car[0])) {
    const [key, plate, tune] = g.car;
    r.car = [key, Array.isArray(plate) ? plate : null];
    if (tuning?.installed(key, tune)) r.car.push(tune);
  }
  return r;
};
function profCarHTML(car) {
  const c = CK[car[0]], R = RC[c.r], p = car[1] ? snapPlate(car[1]) : null;
  const kit = tuning?.installed(c.k, car[2]);
  return `<div class="pcar" style="--rc:${R.c}"><div class="pcar-h"><span>${L("🚘 Тачка")}</span><b>${R.tag}</b></div>
    <img src="${tuningPhoto(c, kit)}" alt=""><div class="pcar-n">${escapeHTML(c.n)}</div>${kit ? `<small class="dc-tuned-label">${escapeHTML(kit.title)}</small>` : ""}
    ${p ? `<div class="dc-frame${p.tier === c.r ? " pair" : ""}" style="--pc:${TIERS[p.tier].color}"><span class="dc-fr">${plateHTML(p)}</span></div>` : ""}</div>`;
}
const _profCardHTML = profCardHTML;
profCardHTML = function (o, small) {
  const html = _profCardHTML(o, small), g = o.mine ? o.g : cleanSnap(o.g);
  if (!g || !g.car || small) return html;
  return html.replace(/<\/div>\s*$/, profCarHTML(g.car) + "</div>");
};
const _openProfile = openProfile;
openProfile = function () {                                // в редакторе профиля — выбор тачки для показа
  _openProfile();
  const ed = document.querySelector("#mbox .pfedit"); if (!ed) return;
  const d = D(), list = d.cars.map(x => ({ x, c: CK[x.k] })).sort((a, b) => b.c.r - a.c.r || b.c.p - a.c.p).slice(0, 30);
  ed.insertAdjacentHTML("beforeend", `<label>${L("🚘 Тачка в профиле — одна, её видят все")}</label>
    <div class="pfcars">${list.length ? list.map(({ x, c }) => `<button class="${d.show === x.id ? "on" : ""}" style="--rc:${RC[c.r].c}" data-act="dcShow" data-id="${x.id}"><img src="${tuningPhoto(c, activeKit(c, x))}" alt=""><span>${escapeHTML(c.n)}</span></button>`).join("") : `<p class="hint">${L("Тачек пока нет — открой контейнер в магазине.")}</p>`}</div>`);
};

// ---------- звук ----------
let AC = null;
function ac2() { if (!S.set.sfx) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, d, type = "sine", v = .12, at = 0, f2) {
  const a = ac2(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
function noise(d, f = 2000, v = .15, at = 0, q = 1, f2) {
  const a = ac2(); if (!a) return; const t = a.currentTime + at, n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = "bandpass"; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(a.destination); s.start(t);
}
const Sx = {
  whoosh(dir) { noise(.32, dir > 0 ? 600 : 2600, .14, 0, .9, dir > 0 ? 3200 : 500); },
  thud(i) { tone(90 + i * 20, .25, "sine", .3, 0, 40); noise(.15, 600 + i * 300, .2); },
  boom() { noise(.8, 300, .4, 0, .5, 3000); tone(60, .6, "sine", .35, 0, 30); },
  tick() { tone(1800, .03, "square", .035); },
  stop() { tone(700, .08, "triangle", .1); },
  screw() { noise(.05, 4200, .22, 0, 2); tone(2600, .03, "square", .03); },
  win(r) {
    const base = [[523, 659, 784], [523, 659, 784, 1047], [587, 740, 880, 1175], [523, 659, 784, 1047, 1319, 1568], [440, 554, 659, 880, 1109, 1319, 1760], [392, 494, 587, 784, 988, 1175, 1568, 1976]][r];
    base.forEach((f, i) => { tone(f, .5, "triangle", .1, i * .09); if (r >= 3) tone(f * 2, .4, "sine", .03, i * .09 + .02); });
    if (r >= 3) { noise(1.2, 8000, .06, .3, .5); tone(base[base.length - 1], 1.2, "sine", .07, base.length * .09); }
    if (r === 5) { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 1.6, "sawtooth", .025, 1 + i * .02)); tone(98, 1.5, "sine", .3, 0, 49); }
  },
};
const wait = ms => new Promise(r => setTimeout(r, ms));
function flash() { let f = $("dcFlash"); if (!f) { f = document.createElement("div"); f.id = "dcFlash"; f.className = "dc-flash"; document.body.appendChild(f); } f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }

// ---------- контейнер (SVG) ----------
function crate(b) {
  const c = RC[b.r].c, id = "k" + Math.random().toString(36).slice(2, 7), gold = b.elite, st = b.star;
  const metal = b.nyb ? ["#8a1a2a", "#5a0f1c", "#3a0a12"] : gold ? ["#5a4a2a", "#3b301c", "#2a2214"] : st ? ["#2a3c52", "#1b2a3c", "#121d2a"] : ["#4a5263", "#2d333f", "#20252f"];
  const acc = boxCol(b);
  return `<svg viewBox="0 0 120 120" class="cr"><defs>
    <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset="1" stop-color="${metal[1]}"/></linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${metal[1]}"/><stop offset="1" stop-color="${metal[2]}"/></linearGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${metal[2]}"/><stop offset="1" stop-color="#101318"/></linearGradient>
    <filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
    <polygon points="60,16 104,37 60,58 16,37" fill="url(#${id}t)"/>
    <polygon points="16,37 60,58 60,106 16,85" fill="url(#${id}l)"/>
    <polygon points="60,58 104,37 104,85 60,106" fill="url(#${id}r)"/>
    ${[0, 1, 2].map(i => `<line x1="${22 + i * 12}" y1="${46 + i * 6}" x2="${22 + i * 12}" y2="${82 + i * 6}" stroke="#000" stroke-opacity=".35" stroke-width="2"/><line x1="${66 + i * 12}" y1="${61 - i * 6}" x2="${66 + i * 12}" y2="${97 - i * 6}" stroke="#000" stroke-opacity=".35" stroke-width="2"/>`).join("")}
    <polygon points="16,37 24,41 24,89 16,85" fill="#0008"/><polygon points="96,41 104,37 104,85 96,89" fill="#0008"/>
    <polygon points="56,56 64,56 64,106 56,104" fill="#0006"/>
    <path d="M16,37 L60,58 L104,37" fill="none" stroke="${acc}" stroke-width="2.2" filter="url(#${id}g)"/>
    <path d="M16,37 L60,58 L104,37" fill="none" stroke="${acc}" stroke-width="1.1"/>
    <path d="M38,26.5 L82,47.5" stroke="${acc}" stroke-width="1.6" opacity=".9"/><path d="M38,26.5 L82,47.5" stroke="${acc}" stroke-width="4" opacity=".5" filter="url(#${id}g)"/>
    <path d="M16,85 L60,106 L104,85" fill="none" stroke="${acc}" stroke-width="1" opacity=".5"/>
    <path d="M60,58 V106" stroke="${acc}" stroke-width="1" opacity=".55"/>
    ${[[16, 37], [104, 37], [16, 85], [104, 85], [60, 16], [60, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#15181f" stroke="${acc}" stroke-width=".8"/>`).join("")}
    ${st ? `<path d="M0,-10 l3.2,6.5 7.1,1 -5.2,5 1.3,7 -6.4,-3.4 -6.4,3.4 1.3,-7 -5.2,-5 7.1,-1 z" fill="#ffd76a" transform="translate(60,37) scale(1.2,.6) rotate(45)"/>` : ""}
    <rect x="34" y="66" width="12" height="8" rx="1.5" fill="${acc}" opacity=".85" transform="skewY(25)" transform-origin="40 70"/>
  </svg>`;
}

// ---------- номер поверх фото: перспектива по 4 углам ----------
function solve(A, B) {
  const n = B.length;
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
  }
  const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = B[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
function quadMatrix(w, h, d) {   // прямоугольник w×h → четырёхугольник d (TL, TR, BR, BL)
  const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], u = d[i * 2], v = d[i * 2 + 1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); }
  const [a, b, c, dd, e, f, g, hh] = solve(A, B);
  return `matrix3d(${a},${dd},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}
const blank = () => `<div class="plate p0 dc-blank"><div class="m"><span class="c">&nbsp;</span></div><div class="r"><b class="c">&nbsp;</b><i>RUS<em class="flag"></em></i></div></div>`;
// Номер не клеим на фото: чужие номера со снимков стёрты (заливка фоном бампера), а свой показываем в рамке под машиной
function carView(c, x, fly) {
  const p = x && x.pl != null ? plateById(x.pl) : null;
  const pair = pairK(c, x, p) > 1;
  const frame = `<div class="dc-frame${p ? "" : " empty"}${pair ? " pair" : ""}" style="--pc:${p ? TIERS[p.tier].color : "#8d99b3"}" ${x && x.id ? `data-act="dcPick" data-id="${x.id}"` : ""}>
    <span class="dc-fr">${p ? `<span class="dc-fly${fly ? " go" : ""}">${plateHTML(p)}</span>` : `<span class="dc-add">${L("＋ Повесить номер")}</span>`}</span>
    ${p ? `<span class="dc-fl" style="color:${TIERS[p.tier].color}">${TIERS[p.tier].name}${pair ? " · " + (pairK(c, x, p) === NY_PAIR ? L("🎄 праздничная пара ×2") : L("💎 пара")) : ""}</span>` : ""}</div>`;
  return `<div class="dc-car${isWinter(c, x) ? " dc-winter" : ""}" data-k="${c.k}"><img src="${tuningPhoto(c, activeKit(c, x))}" alt=""></div>${frame}`;
}
function fitPlates() {}
addEventListener("resize", () => fitPlates());

// ===================== ВКЛАДКА =====================
function carGoal(d) {
  if (d.legacyRewards) return "";
  const reward = BOXES.find(b => freeReady(d, b));
  if (reward) return `<div class="card"><button class="btn green" data-act="dcCase" data-v="${reward.id}">${L("🎁 Забрать в магазине: {0}", reward.n)}</button></div>`;
  const next = Object.keys(FREE_AFTER).find(id => d.free[id] && d.payoutCars < FREE_AFTER[id]);
  if (!next) return "";
  const starter = d.cars.find(x => x.id === d.starter);
  const hint = starter && starter.pl == null && !d.payoutCars ? L("Дядя Валера оставил тебе {0}. Поставь свой номер во вкладке «Мои тачки».", CK[starter.k].n) : L(FREE_GOAL[next]);
  return `<div class="card"><b>${hint}</b></div>`;
}
function ensureStarter(d) {
  if (d.starter || d.legacyRewards || d.seen.length) return false;
  d.starter = awardCar(CK.granta).x.id; d.sub = "my";
  Platform.track("dc_starter");
  return true;
}
function renderCars() {
  cleanup(); preload();
  const d = D();
  if (ensureStarter(d)) save();
  if (S.tut === 3 && d.cars.length) d.sub = "my";
  const el = $("tab-cars"), inc = carsInc(), idle = d.cars.filter(x => !carInc(x)).length;
  el.innerHTML = `<div class="card dc-head">
      <div class="dc-inc">${L("🏎️ Тачки приносят")} <b>${L("+{0}/30 сек", fmt(inc * PAY_SEC))}</b></div>
      <p style="margin:0">${L("Тачка без номера стоит на приколе. Повесь на неё свой номер из гаража — и она начнёт зарабатывать. Чем круче номер, тем больше доход, а")} <b style="color:var(--gold)">${L("номер той же редкости, что и тачка")}</b> ${L("— ещё ×1.5.")}</p>
      ${idle ? `<p style="margin:0;color:#ff8a98">${L("🚫 Без номера стоят: {0}", idle)}</p>` : ""}
    </div>${carGoal(d)}
    <div class="dc-seg">${[["my", L("🚘 Мои тачки · {0}", d.cars.length + "/" + cap())], ["coll", L("🏆 Коллекция")]].map(([k, t]) => `<button class="${d.sub === k ? "on" : ""}" data-act="dcSub" data-v="${k}">${t}</button>`).join("")}</div>
    ${tuning ? '<button type="button" class="btn alt dc-tuning-catalog-link" data-act="dcTuningCatalog"><span><b>Ателье</b><small>Тюнинг для машин в гараже</small></span><img src="tuning-art/cullinan-onyx.webp" alt=""><i>›</i></button>' : ''}
    <div id="dcBody"></div>`;
  if (d.sub === "my") renderMy(); else renderColl();
}

// ---------- открытие ----------
let opening = null;
let adBoxPending = false;
const pick6 = odds => { let x = Math.random() * 100; for (let r = 0; r < odds.length; r++) if ((x -= odds[r]) < 0) return r; return odds.findLastIndex(v => v > 0); };
const carOfR = r => { const l = CARS.filter(c => c.r === r && !c.ny); return l[rnd(l.length)]; };
const nyCarOfR = r => { const l = CARS.filter(c => c.r === r && c.ny && c.k !== "sani"); return l.length ? l[rnd(l.length)] : null; };
const nyWinter = () => !!(window.NY && NY.on() && Math.random() < 0.1);   // в праздники 10% тачек из контейнеров — в зимней ливрее
function ov() { let o = $("dcOv"); if (!o) { o = document.createElement("div"); o.id = "dcOv"; document.body.appendChild(o); } return o; }
function takeBoxCar(d,b,write = true) {
  const car = b.nyb ? nyPick(b) : awardCar(carOfR(pick6(b.odds)), nyWinter());
  if (b.elite && !starUnlocked(d)) {
    d.eliteOpened = true;
    if (!hidBox(STAR_BOX)) toast(L("⭐ Звёздный контейнер теперь доступен!"));
    Platform.track("dc_star_unlock");
  }
  if (write) save();
  return car;
}
function showPaidBox(b, car) {
  if (opening || adBoxPending) return setTimeout(() => showPaidBox(b, car), 1500);
  if (vkStarBox(b) && !$("menu").classList.contains("hidden")) {
    animateBox(b, car);
    hideMenu();
    return;
  }
  if (tab !== "cars" && tab !== "shop" && !(vkStarBox(b) && S.tut >= 0)) openTab("cars");
  animateBox(b, car);
}
async function animateBox(b, { x, isNew }) {
  const win = CK[x.k], c = boxCol(b), o = ov();
  opening = { id: x.id, b, isNew, skip: false }; renderHeader();
  $("fx").style.zIndex = 75;
  o.style.setProperty("--rc", c); o.classList.add("on");
  o.innerHTML = `<div class="dco"><div class="dco-t">${b.n}</div>${crate(b)}<div class="dco-m">${L("Вскрываем…")}</div></div>`;
  const cr = o.querySelector(".cr");
  for (let k = 1; k <= 3; k++) { await wait(k === 1 ? 500 : 420); cr.classList.remove("s1", "s2", "s3"); void cr.getBBox(); cr.classList.add("s" + k); Sx.thud(k); buzz(30 * k); }
  await wait(520); cr.classList.add("boom"); Sx.boom(); flash(); buzz(90);
  const r = cr.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, 60, [c, "#fff"], { speed: 420, g: 120 });
  await wait(380);
  await roulette(b, win);
  if (opening?.id === x.id) showBatchResult(b.n, [{ x, isNew }], b.star && DC_STORE.star() ? "star" : "");
}
async function roulette(b, win) {
  const o = ov(), N = 56, W = 4, step = 128;
  const items = Array.from({ length: N }, (_, i) => {
    if (i === N - W) return win;
    if (b.nyb) return nyCarFor(b);
    let r = pick6(b.odds);
    if ((i === N - W - 1 || i === N - W + 1) && Math.random() < .55) r = Math.max(r, b.odds.findLastIndex(v => v > 0) - (Math.random() < .5 ? 0 : 1));   // «почти!»
    return carOfR(r);
  });
  o.innerHTML = `<button class="dco-skip" data-act="dcSkip">${L("Пропустить ⏩")}</button><div class="dco"><div class="dco-t">${b.n}</div>
    <div class="dco-rl"><div class="dco-mark"></div><div class="dco-strip" id="dcStrip">${items.map((c, i) => `<div class="dco-ri" style="--rc:${RC[c.r].c}" ${i === N - W ? 'id="dcWin"' : ""}><img src="${img(c.k)}"><b>${c.n}</b></div>`).join("")}</div></div>
    <div class="dco-m">${L("Крутим…")}</div></div>`;
  const strip = $("dcStrip"), vw = o.querySelector(".dco-rl").clientWidth;
  const target = -((N - W) * step + 60) + vw / 2 + (Math.random() - .5) * 90;
  const an = strip.animate([{ transform: "translateX(0)" }, { transform: `translateX(${target}px)` }], { duration: win.r === 5 ? 7200 : 5600, easing: "cubic-bezier(.08,.72,.12,1)", fill: "forwards" });
  let last = -1;
  const tk = () => { if (!opening || an.playState === "finished") return; const x = new DOMMatrix(getComputedStyle(strip).transform).m41, idx = Math.floor((-x + vw / 2) / step); if (idx !== last) { last = idx; Sx.tick(); } requestAnimationFrame(tk); };
  requestAnimationFrame(tk); opening.an = an;
  await an.finished.catch(() => {});
  Sx.stop(); const w = $("dcWin"); if (w) w.classList.add("win"); buzz(40);
  await wait(opening && opening.skip ? 50 : 750);
}
function batchSaleWarning(w) { return w.isNew || CK[w.x.k].r >= 3; }
const bestBatchCar = wins => wins.reduce((best, win) => CK[win.x.k].r > CK[best.x.k].r ? win : best);
let batchPresentation = 0;
function stageBatchResult(title, wins, repeat) {
  for (const key of new Set(wins.map(win => win.x.k))) {
    const preview = new Image();
    preview.src = img(key);
  }
  const pending = {
    presentation: ++batchPresentation,
    finishBatch() {
      if (opening !== pending) return;
      clearTimeout(timeout);
      showBatchResult(title, wins, repeat);
    }
  };
  opening = pending;
  const timeout = setTimeout(pending.finishBatch, 6000);
  return { results:true, ids:wins.map(win => win.x.k), presentation:pending.presentation };
}
function showBatchResult(title, wins, repeat = "") {
  const best = bestBatchCar(wins);
  const many = wins.length > 1, rank = CK[best.x.k].r;
  const batch = opening = { title, repeat, wins: wins.map(w => ({ ...w, status: "" })) };
  const o = ov(); o.classList.remove("quake"); o.classList.add("on");
  o.style.setProperty("--rc", RC[rank].c);
  if (many) renderBatchGrid(batch);
  else renderSingleCarResult(true);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    if (opening !== batch) return;
    Sx.win(rank); buzz(rank >= 3 ? 150 : 45);
  }, many || reduced ? 0 : 510);
  renderHeader();
}
function batchResultContent(batch, body) {
  const many = batch.wins.length > 1;
  return `<div class="dco-batch-header"><div><h2 id="dcBatchTitle" tabindex="-1">${L("Что выпало · {0}", batch.wins.length)}</h2><p>${escapeHTML(batch.title)}</p></div>
    <button type="button" class="dco-batch-close" data-act="dcClose" aria-label="${L("Закрыть")}">✕</button></div>
    ${body}
    <footer class="dco-batch-footer">
      ${batch.repeat ? `<button type="button" class="btn dco-batch-again" data-act="dcBatchAgain">${L("Ещё контейнер")} ↻</button>` : ""}
      <button type="button" class="btn alt dco-batch-done" data-act="dcClose">${L(many ? "Готово · остальные в гараж" : "Готово")}</button>
    </footer>`;
}
function batchSellButton(x, price) {
  if (starterProtected(D(), x)) return `<span class="dco-batch-kept">${L("Продажа после первой выплаты")}</span>`;
  return `<button type="button" class="btn alt dco-batch-sell" data-act="dcBatchSell" data-id="${x.id}">${L("Продать за {0} 💰", fmt(price * SELL))}</button>`;
}
function renderBatchGrid(batch) {
  const cards = batch.wins.map(({ x, isNew }, index) => {
    const c = CK[x.k], r = RC[c.r], winter = isWinter(c, x);
    return `<article class="dco-drop" style="--drop-color:${r.c};--drop-delay:${index * 24}ms" aria-labelledby="dcDropName${x.id}">
      <div class="dco-drop-flag"><span>${r.n}${winter ? " ❄️" : ""}</span>${isNew ? `<b>${L("НОВАЯ!")}</b>` : ""}</div>
      <img class="dco-drop-photo${winter ? " dc-winter" : ""}" src="${tuningPhoto(c, activeKit(c, x))}" alt="">
      <h3 id="dcDropName${x.id}">${escapeHTML(c.n)}</h3>
      ${batchSellButton(x, c.p)}
    </article>`;
  }).join("");
  const grid = `<div class="dco-drop-grid" role="group" aria-label="${L("Выпавшие машины")}">${cards}</div>`;
  const o = ov();
  o.innerHTML = `<section class="dco-batch dco-batch-multiple" style="--drop-columns:${Math.min(5, batch.wins.length)}" role="dialog" aria-modal="true" aria-labelledby="dcBatchTitle">${batchResultContent(batch, grid)}</section>`;
  $("dcBatchTitle").focus({ preventScroll: true });
}
function renderSingleCarResult(animate = false, focus = "") {
  if (opening?.wins?.length !== 1) return;
  const batch = opening, o = ov(), oldDialog = o.querySelector(".dco-batch");
  const oldScroll = oldDialog?.scrollTop || 0;
  const { x, status, isNew } = batch.wins[0], c = CK[x.k], r = RC[c.r];
  const p = x.pl == null ? null : plateById(x.pl), sold = status === "sold";
  const inProfile = D().show === x.id;
  const incomeHint = !p ? L("от +{0}/30 сек", fmt(c.base * (isWinter(c, x) ? WINTER : 1) * PAY_SEC))
    : L("+{0}/30 сек", fmt(carInc(x) * PAY_SEC));
  const hero = `<div class="dco-batch-stage${animate ? " dco-batch-reveal" : ""}${sold ? " sold" : ""}">
    <div class="dco-batch-beams" aria-hidden="true"></div>
    <div class="dco-batch-floor" aria-hidden="true"></div>
    <div class="dco-batch-flag"><span>${r.tag}</span>${isNew ? `<b>${L("НОВАЯ!")}</b>` : ""}${isWinter(c, x) ? '<span aria-hidden="true">❄️</span>' : ""}</div>
    <img class="dco-batch-car${isWinter(c, x) ? " dc-winter" : ""}" src="${tuningPhoto(c, activeKit(c, x))}" alt="${escapeHTML(c.n)}" fetchpriority="high">
    ${animate ? '<i class="dco-batch-door left" aria-hidden="true"></i><i class="dco-batch-door right" aria-hidden="true"></i><i class="dco-batch-sweep" aria-hidden="true"></i>' : ""}
    <h3 aria-live="polite">${escapeHTML(c.n)}</h3>
  </div>`;
  const actions = sold ? `<p class="dco-batch-status" role="status">${L("Продано: +{0} 💰", fmt(c.p * SELL))}</p>` : `<div class="dco-batch-meta">
    <div><small>${L("Стоимость")}</small><b>${fmt(c.p)} 💰</b></div>
    <div><small>${L("Доход с номером")}</small><b class="income">${incomeHint}</b></div>
    ${p ? `<div class="dco-batch-mounted">${plateHTML(p, "mini")}${pairK(c,x,p) > 1 ? `<small>${L("💎 пара")} ×${pairK(c,x,p)}</small>` : ""}</div>` : ""}
  </div>
  <div class="dco-batch-actions">
    <button type="button" class="btn dco-batch-plate" data-act="dcPick" data-id="${x.id}">${p ? L("Сменить номер") : L("🔢 Повесить номер")}</button>
    ${status ? `<span class="dco-batch-kept" role="status">✓ ${L("В гараже")}</span>` : `<button type="button" class="btn alt" data-act="dcBatchKeep" data-id="${x.id}">${L("В гараж")}</button>`}
    ${status ? "" : batchSellButton(x, c.p)}
    <button type="button" class="btn alt dco-batch-profile" data-act="dcShow" data-id="${x.id}" aria-pressed="${inProfile}">${inProfile ? L("✓ Стоит в профиле") : L("👤 В профиль")}</button>
  </div>`;
  const html = batchResultContent(batch, hero + actions);
  if (oldDialog) oldDialog.innerHTML = html;
  else o.innerHTML = `<section class="dco-batch" role="dialog" aria-modal="true" aria-labelledby="dcBatchTitle">${html}</section>`;
  const dialog = o.querySelector(".dco-batch");
  dialog.scrollTop = oldScroll;
  if (focus === "profile") dialog.querySelector(".dco-batch-profile")?.focus({ preventScroll: true });
  if (focus === "plate") dialog.querySelector(".dco-batch-plate")?.focus({ preventScroll: true });
  if (!oldDialog || focus === "done") dialog.querySelector(".dco-batch-done").focus({ preventScroll: true });
}
function repeatBatchCar() {
  const key = opening?.repeat;
  if (!key) return;
  closeOv();
  ACTS.dcCase({ v: key });
}
function batchDecision(id, sell, el) {
  const w = opening?.wins?.find(v => v.x.id === id);
  if (!w || w.status) return;
  if (sell && batchSaleWarning(w) && !el.dataset.sure) {
    el.dataset.sure = "1"; const label = el.textContent;
    el.textContent = L("Точно? Жми ещё раз");
    setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = label; } }, 3000);
    return;
  }
  if (sell && !sellCar(id)) return;
  w.status = sell ? "sold" : "kept";
  renderHeader();
  const card = sell && el.closest(".dco-drop");
  if (card) {
    const result = document.createElement("span");
    result.className = "dco-drop-sold";
    result.setAttribute("role", "status");
    result.tabIndex = -1;
    result.textContent = L("Продано: +{0} 💰", fmt(CK[w.x.k].p * SELL));
    const focused = document.activeElement === el;
    card.classList.add("sold");
    el.replaceWith(result);
    if (focused) result.focus({ preventScroll: true });
  } else renderSingleCarResult(false, sell ? "done" : "plate");
}
function closeOv() { const o = ov(); o.classList.remove("on", "quake"); o.innerHTML = ""; $("fx").style.zIndex = ""; opening = null; renderCars(); showVkWelcome(); }

// ---------- мои тачки ----------
function renderMy(flyId) {
  const d = D(), own = d.cars.map(x => ({ x, c: CK[x.k], inc: carInc(x) })).filter(o => o.c);
  const list = own.filter(o => d.filt < 0 || o.c.r === d.filt).sort((a, b) => b.inc - a.inc || b.c.p - a.c.p);
  $("dcBody").innerHTML = garageBar() + (own.length ? `<div class="dc-filters"><button class="${d.filt < 0 ? "on" : ""}" data-act="dcFilt" data-r="-1">${L("Все · {0}", own.length)}</button>${RC.map((r, i) => { const n = own.filter(o => o.c.r === i).length; return n ? `<button class="${d.filt === i ? "on" : ""}" style="--c:${r.c}" data-act="dcFilt" data-r="${i}"><i></i>${r.n} · ${n}</button>` : ""; }).join("")}</div>` +
    list.map(({ x, c, inc }) => {
      const p = x.pl != null ? plateById(x.pl) : null, pk = pairK(c, x, p), pair = pk > 1;
      const needPair = !pair && c.r >= 2;
      return `<div class="dc-card${inc ? "" : " idle"}" style="--rc:${RC[c.r].c}" id="dcc${x.id}"><span class="dc-tag">${RC[c.r].tag}</span>${carView(c, x, flyId === x.id)}
        <div class="dc-crow"><div class="t"><b>${c.n}</b>${p ? `<small>${L("+{0}/30 сек", fmt(inc * PAY_SEC))}${pair ? " · ×" + pk : ""}${isWinter(c, x) ? " · " + L("❄️ +25%") : ""}</small>` : `<small class="no">${L("🚫 без номера — не зарабатывает")}</small>`}${needPair ? `<button type="button" class="dc-need-pair" data-act="dcPick" data-id="${x.id}">${L("✨ Подобрать пару ×1.5")}</button>` : ""}</div>
        <button class="btn sm${p ? " alt" : " green"}" data-act="dcPick" data-id="${x.id}">🔢 ${p ? L("Сменить") : L("Номер")}</button></div>
        ${tuningKit(c) ? `<button type="button" class="dc-act dc-tuning-card" data-act="dcTune" data-id="${x.id}"><b>Ателье</b><span>Примерить · ${escapeHTML(activeKit(c, x)?.title || "Заводской вид")}</span></button>` : ""}
        <div class="dc-acts"><button class="dc-act${d.show === x.id ? " on" : ""}" data-act="dcShow" data-id="${x.id}">${d.show === x.id ? L("✓ Стоит в профиле") : L("👤 В профиль")}</button>${starterProtected(d, x) ? `<small>${L("Продажа после первой выплаты")}</small>` : `<button class="dc-act sell" data-act="dcSell" data-id="${x.id}">${L("Продать за {0} 💰", fmt(c.p * SELL))}</button>`}</div></div>`;
    }).join("") : `<div class="dc-empty">${L("Тачек пока нет — открой контейнер в магазине.")}</div>`);
  fitPlates($("dcBody")); refreshDisabled();
  showClubPromoModal(false);
}

// Покупка открывает комплект для всех экземпляров модели, установка — для одной машины.
function kitOwned(kit) {
  return !TUNING_DEMO && (kit.id === 1 ? S.paid.tuningCoins : S.paid.tuningStars)?.includes(kit.item);
}
function kitPrice(c, kit) {
  if (!kit || kitOwned(kit)) return null;
  if (kit.id === 1) {
    const coins = tuning.coins(c.r);
    return { currency: "coins", coins, label: "💰 " + coins.toLocaleString("ru-RU") };
  }
  return { currency: "stars", label: "★ " + tuning.product(kit.item).stars };
}
function kitTag(c, kit) {
  const price = kitPrice(c, kit);
  return price ? `<small class="dc-${price.currency}">${price.label}</small>` : '<small>Куплено</small>';
}
let pendingTune = null;
if (tuning && !TUNING_DEMO) {
  window.syncTuning = items => {
    const owned = [...new Set(items.filter(item => tuning.product(item)))].sort();
    if (JSON.stringify(owned) === JSON.stringify(S.paid.tuningStars || [])) return;
    S.paid.tuningStars = owned;
    for (const x of D().cars) {
      const kit = tuning.installed(x.k, x.tune);
      if (kit && kit.id !== 1 && !kitOwned(kit)) delete x.tune;
    }
    save();
    const panel = $("dcTuning");
    if (panel && !$("modal").classList.contains("hidden")) openTuning(+panel.dataset.id, false, +panel.dataset.look);
    if (tab === "cars" && D().sub === "my") renderMy();
  };
  window.grantTuning = item => {
    const product = tuning.product(item);
    if (!product || !S.paid.tuningStars?.includes(item)) return false;
    const x = pendingTune?.item === item && D().cars.find(car => car.id === pendingTune.id && car.k === product.key);
    if (x && (x.tune || 0) === pendingTune.previous) {
      x.tune = product.id;
      if (D().show === x.id) sendState();
    }
    if (pendingTune?.item === item) pendingTune = null;
    S.paid.buys = (S.paid.buys || 0) + 1;
    toast("Куплено · " + product.title);
    return true;
  };
}
async function buyTune(x, kit) {
  if (shopBusy) return;
  if (Platform.name !== "tg" || !Platform.canPay) return toast("Для оплаты открой игру в Telegram");
  shopBusy = true;
  pendingTune = { item: kit.item, id: x.id, previous: x.tune || 0 };
  try {
    const status = await Platform.buy(kit.item);
    if (status === "paid" || status === "pending") {
      closeModal();
      if (status === "pending") toast("Ждём подтверждения Telegram");
      claimPaid(15, true);
    } else {
      pendingTune = null;
      if (status !== "cancelled") {
        toast("Оплата недоступна. Проверь подключение и попробуй позже");
        claimPaid(1);
      }
    }
  } catch {
    pendingTune = null;
    toast("Не удалось открыть оплату");
  } finally { shopBusy = false; }
}

function openTuning(id, applied = false, requested) {
  const d = D(), x = d.cars.find(car => car.id === id), c = x && CK[x.k];
  const kit = tuningKit(c);
  if (!kit) return;
  const installed = activeKit(c, x)?.id || 0;
  const p = plateById(x.pl);
  const samples = d.cars.filter(car => tuningKit(CK[car.k]));
  const at = samples.indexOf(x);
  const step = delta => samples[(at + delta + samples.length) % samples.length].id;
  openModal(`<section id="dcTuning" class="dc-tuning" style="--rc:${RC[c.r].c}" data-id="${id}">
    <div class="dc-tuning-head"><div><span>Ателье${TUNING_DEMO ? " · Демо" : ""}</span><h2>${escapeHTML(c.n)}</h2></div>
      <button type="button" class="btn alt sm" data-act="closeModal" aria-label="Закрыть">✕</button></div>
    <div class="dc-tuning-scene">
      <div class="dc-runway"><div class="dc-lights"></div>
      <img id="dcTuningPhoto" src="${img(c.k)}" alt="${escapeHTML(c.n)}"></div>
      ${p ? `<div class="dc-frame${p.tier === c.r ? " pair" : ""}" style="--pc:${TIERS[p.tier].color}"><span class="dc-fr">${plateHTML(p)}</span></div>` : ""}
    </div>
    <div class="dc-tuning-view" role="group" aria-label="Вид машины">
      ${[{ id: 0, title: "Заводской" }, ...tuning.options(c.k)].map(option =>
        `<button type="button" data-act="dcTunePreview" data-v="${option.id}"><strong>${option.id === installed ? "✓ " : ""}${escapeHTML(option.title)}</strong>${option.id ? kitTag(c, option) : "<small>Оригинал</small>"}</button>`).join("")}
    </div>
    <div class="dc-tuning-spec" aria-live="polite"></div>
    <button type="button" id="dcTuningApply" class="btn green" data-act="dcTuneApply"></button>
    <div class="row dc-tuning-actions"><button type="button" class="btn alt sm" data-act="dcTuneProfile" data-id="${id}"></button>
      <button type="button" class="btn alt sm" data-act="dcTuningCatalog">Весь каталог</button></div>
    ${samples.length > 1 ? `<div class="dc-tuning-switch">
      <button class="dc-act" data-act="dcTune" data-id="${step(-1)}" aria-label="Предыдущая машина">‹</button>
      <select id="dcTuneSelect" aria-label="Выбрать машину">${samples.map((car, i) =>
        `<option value="${car.id}" ${car === x ? "selected" : ""}>${i+1}. ${escapeHTML(CK[car.k].n)}${samples.some(other => other !== car && other.k === car.k) ? " №" + car.id : ""}</option>`).join("")}</select>
      <button class="dc-act" data-act="dcTune" data-id="${step(1)}" aria-label="Следующая машина">›</button>
    </div>` : ""}
  </section>`);
  $("mbox").scrollTop = 0;
  if ($("dcTuneSelect")) $("dcTuneSelect").onchange = e => openTuning(+e.target.value);
  const showNew = TUNING_DEMO && tuning.featuredKeys.includes(c.k) && x.demoFeaturedSeen !== d.tuningDemoSeed;
  const defaultLook = TUNING_DEMO && !applied && (showNew || (!installed && !x.demoStock)) ? kit.id : installed;
  previewTuning(requested === 0 || tuning.installed(c.k, requested) ? requested : defaultLook);
}

function previewTuning(look) {
  const panel = $("dcTuning");
  const x = panel && D().cars.find(car => car.id === +panel.dataset.id), c = x && CK[x.k];
  if (!tuningKit(c)) return;
  const kit = tuning.installed(c.k, look);
  if (look !== 0 && !kit) return;
  panel.querySelector(".dc-tuning-spec").innerHTML = kit
    ? `<p><b>Кузов</b> ${escapeHTML(kit.body)}</p><p><b>Диски</b> ${escapeHTML(kit.wheels)}</p>`
    : "<p>Заводской кузов и штатные диски. Заводской вид можно вернуть бесплатно.</p>";
  panel.dataset.look = look;
  const photo = $("dcTuningPhoto");
  photo.src = tuningPhoto(c, look ? kit : null);
  photo.alt = `${c.n}, ${look ? kit.title : "заводской вид"}`;
  for (const btn of panel.querySelectorAll("[data-act=dcTunePreview]")) {
    const selected = +btn.dataset.v === look;
    btn.setAttribute("aria-pressed", String(selected));
    btn.classList.toggle("on", selected);
  }
  const apply = $("dcTuningApply");
  apply.disabled = look === (activeKit(c, x)?.id || 0);
  panel.querySelector('[data-act="dcTuneProfile"]').textContent = !apply.disabled
    ? "Примерить в профиле" : D().show === x.id ? "Открыть профиль" : "Показать в профиле";
  const price = kitPrice(c, kit);
  apply.classList.toggle("dc-paid", price?.currency === "stars");
  apply.classList.toggle("dc-coin-pay", price?.currency === "coins");
  apply.textContent = price && !apply.disabled ? `${TUNING_DEMO ? "Установить" : "Купить и установить"} за ${price.label}${TUNING_DEMO ? " · Демо" : ""}` : apply.disabled ? "Установлено" : look ? "Установить комплект" : "Вернуть заводской вид";
}

function openTuningCatalog() {
  if (!tuning) return;
  const owned = D().cars.filter(x => tuningKit(CK[x.k]));
  const ownedKeys = new Set(owned.map(x => x.k));
  const models = CARS.filter(c => ownedKeys.has(c.k)).sort((a,b) => b.r - a.r);
  let openedFirst = false;
  openModal(`<section class="dc-tuning-catalog"><div class="dc-tuning-head"><div><span>Ателье${TUNING_DEMO ? " · Демо" : ""}</span><h2>Доступный тюнинг</h2></div>
    <button type="button" class="btn alt sm" data-act="closeModal" aria-label="Закрыть">✕</button></div>
    <p>${TUNING_DEMO ? "Цены тестовые. Монеты и звёзды не списываются." : "Показаны машины из твоего гаража и доступные для них обвесы. Купленный комплект подходит всем машинам этой модели."} Доход и зимний бонус сохраняются.</p>
    ${models.length ? [5,4,3,2,1,0].map(r => {
      const group = models.filter(c => c.r === r);
      if (!group.length) return "";
      const isOpen = !openedFirst;
      openedFirst = true;
      return `<details ${isOpen ? "open" : ""}><summary style="--rc:${RC[r].c}">${RC[r].n} · ${group.length}</summary>
      ${group.map(c => {
      const cars = owned.filter(x => x.k === c.k);
      return `<article style="--rc:${RC[c.r].c}"><h3>${escapeHTML(c.n)}</h3>
        <div class="dc-kit-grid">${tuning.options(c.k).map(kit =>
          `<button type="button" data-act="dcTune" data-id="${cars[0].id}" data-look="${kit.id}"><img loading="lazy" src="${tuningPhoto(c, kit)}" alt="">${escapeHTML(kit.title)}${kitTag(c,kit)}</button>`).join("")}</div>
        ${cars.map(x => `<button type="button" class="btn alt sm" data-act="dcTune" data-id="${x.id}">Примерить${cars.length > 1 ? " · №" + x.id : ""} · ${escapeHTML(activeKit(c,x)?.title || "Заводской вид")}</button>`).join("")}</article>`;
      }).join("")}</details>`;
    }).join("") : `<div class="dc-empty">В гараже пока нет машин с доступным тюнингом.</div>`}</section>`);
  $("mbox").scrollTop = 0;
}

function pickPlate(id) {
  const x = D().cars.find(v => v.id === id);
  if (!x) return;
  const c = CK[x.k], fromDrop = opening?.wins?.some(w => w.x.id === id);
  const on = new Map(D().cars.filter(v => v.pl != null).map(v => [v.pl, v]));
  const occupied = p => on.has(p.id) && on.get(p.id).id !== id;
  const list = S.plates.slice().sort((a, b) => fromDrop
    ? Number(occupied(a)) - Number(occupied(b)) || carMult(c, x, b) - carMult(c, x, a) || b.val - a.val
    : b.tier - a.tier || b.val - a.val).slice(0, 60);
  const curP = x.pl != null ? plateById(x.pl) : null;
  const hasPairNow = curP && pairK(c, x, curP) > 1;
  const hasMatchingInGarage = list.some(p => p.tier === c.r);
  const hasShop = !!document.querySelector('nav button[data-tab="shop"]');
  const showUpsell = !fromDrop && !hasPairNow && (Platform.canPay || hasShop);
  const stdKey = c.r >= 4 ? "sevens" : "platepick";
  const stdTitle = c.r >= 4 ? L("Три семёрки (Легенда)") : L("Номер на выбор (А 777 АА 77)");
  const stdPrice = (c.r >= 4 ? priceOf("garage_case_sevens", 29) : priceOf("garage_plate_0", 25)) || (c.r >= 4 ? "29 ⭐" : "25 ⭐");
  const superPrice = priceOf("garage_case_gov97", 69) || "69 ⭐";
  const upsellHTML = showUpsell ? `<div class="dc-pair-upsell">
    <div class="dc-upsell-h">${hasMatchingInGarage ? L("⚡ Хочешь максимум дохода с этой тачки?") : L("⚡ В гараже нет парного номера к {0}", c.n)}</div>
    <button type="button" class="dc-pick-super" data-act="dcCase" data-v="gov97">
      <span class="dc-super-badge">${L("👑 СУПЕРЛЕГЕНДА · МАКСИМУМ ×4")}</span>
      <strong>${L("А 001 / 007 / 777 / 999 МР 97")}</strong>
      <small>${L("Самый статусный суперблатной номер — бустит любую машину")}</small>
      <em>${superPrice}</em>
    </button>
    <button type="button" class="dc-pick-opt" data-act="dcCase" data-v="${stdKey}">
      <span>${stdTitle}</span>
      <b>${stdPrice}</b>
    </button>
  </div>` : "";
  openModal(`<h2>${L("🔢 Номер на {0}", c.n)}</h2><p style="font-size:12px;color:var(--dim);margin:0">${L("Идеально подходит {0} номер — доход ×1.5", `<b style="color:${RC[c.r].c}">${TIERS[c.r].name}</b>`)}</p>
    ${upsellHTML}
    <div class="dc-pick">${list.length ? list.map(p => { const m = carMult(c, x, p), pk = pairK(c, x, p), other = on.get(p.id);
      return `<div class="item${x.pl === p.id ? " cur" : ""}" data-act="dcHang" data-id="${id}" data-p="${p.id}">${plateHTML(p)}<div class="info"><b style="color:${TIERS[p.tier].color}">${TIERS[p.tier].name}</b><br>${other && other.id !== id ? L("сейчас на {0}", CK[other.k].n) : x.pl === p.id ? L("висит сейчас") : ""}</div>
        <div class="dc-mult">${L("+{0}/30 сек", fmt(c.base * m * PAY_SEC))}${pk > 1 ? `<small>${pk === NY_PAIR ? L("🎄 ×2") : L("💎 пара")}</small>` : ""}</div></div>`; }).join("") : `<div class="dc-empty">${L("В гараже нет номеров — купи бланки на вкладке «Номера»")}</div>`}</div>
    ${x.pl != null ? `<button class="btn alt" data-act="dcUnhang" data-id="${id}">${L("Снять номер")}</button>` : ""}
    ${fromDrop && !list.length ? `<button class="btn green" data-act="dcBatchBuyPlate">${L("К бланкам номеров")}</button>` : ""}
    <button class="btn alt" data-act="closeModal">${L(fromDrop ? "Назад к машинам" : "Закрыть")}</button>`);
}
async function hang(id, pid) {
  const d = D(), x = d.cars.find(v => v.id === id), p = plateById(pid);
  if (!x || !p) return;
  const c = CK[x.k], drop = opening?.wins?.find(w => w.x.id === id);
  for (const v of d.cars) if (v.pl === pid) v.pl = null;   // номер переезжает с другой тачки
  const old = x.pl != null && plateById(x.pl); if (old && old.dcLock) { old.lock = false; delete old.dcLock; }
  if (!p.lock) { p.lock = true; p.dcLock = true; }       // номер на тачке защищён от продажи и слияния
  x.pl = pid; closeModal();
  if (drop) {
    renderSingleCarResult(false, "plate");
  } else if (opening) closeOv();
  if (!d.firstPlate) { d.firstPlate = true; Platform.track("dc_first_plate"); }
  save();
  let card = null;
  if (!drop) {
    d.sub = "my"; d.filt = -1;
    if (tab !== "cars") openTab("cars");
    renderCars(); renderMy(id);
    card = $("dcc" + id);
    if (card) card.scrollIntoView({ block: "center" });
  }
  Sx.whoosh(1); await wait(560);
  const pl = card && card.querySelector(".dc-fr .plate");
  if (pl) { const r = pl.getBoundingClientRect(); for (const sx of [r.left + 4, r.right - 4]) { Sx.screw(); fx.burst(sx, r.top + r.height / 2, 8, ["#fff", "#ffd23f"], { speed: 140, life: .4 }); buzz(12); await wait(120); } }
  if (card) card.classList.add("pop");
  const pair = p.tier === c.r;
  if (pair) { vignette(RC[c.r].c); Sx.win(Math.min(c.r, 4)); toast(L("💎 Идеальная пара! {0} номер на {1} тачке — ×1.5", TIERS[p.tier].name, RC[c.r].n.toLowerCase())); }
  else { tone(880, .12, "triangle", .1); tone(1320, .2, "triangle", .08, .08); toast(L("{0} поехала: +{1}/30 сек", c.n, fmt(carInc(x) * PAY_SEC))); }
  renderHeader(); save();
}

// ---------- коллекция ----------
function renderColl() {
  const seen = D().seen, base = CARS.filter(c => !c.ny), got = base.filter(c => seen.includes(c.k)).length, nyl = CARS.filter(c => c.ny);
  const nyShelf = nyl.some(c => seen.includes(c.k)) || (window.NY && NY.on()) ? `<div class="dc-rh ny" style="--rc:#9be7ff">${L("🎄 Новогодние")} <small>${nyl.filter(c => seen.includes(c.k)).length}/${nyl.length} · ${L("бывают только в праздники")}</small></div>
    <div class="dc-grid">${nyl.map(c => { const lk = !seen.includes(c.k); return `<div class="dc-cc ny${lk ? " lk" : ""}" style="--rc:${RC[c.r].c}"><img src="${img(c.k)}" loading="lazy"><b>${lk ? "???" : c.n}</b><small>${RC[c.r].n}</small></div>`; }).join("")}</div>` : "";
  $("dcBody").innerHTML = `<div class="card" style="margin-bottom:4px"><b>${L("Собрано {0} из {1}", got, base.length)}</b><div class="dc-prog"><i style="width:${got / base.length * 100}%"></i></div></div>` + nyShelf +
    RC.map((r, ri) => { const l = base.filter(c => c.r === ri), g = l.filter(c => seen.includes(c.k)).length;
      return `<div class="dc-rh" style="--rc:${r.c}">${r.n} <small>${g}/${l.length}${ri < 5 ? " · " + L("весь набор: +{0}% к доходу тачек", (ri + 1) * 5) : " · " + L("самые редкие тачки")}</small></div>
        <div class="dc-grid">${l.map(c => { const lk = !seen.includes(c.k); return `<div class="dc-cc${lk ? " lk" : ""}${ri === 5 && !lk ? " sl" : ""}" style="--rc:${r.c}"><img src="${img(c.k)}" loading="lazy"><b>${lk ? "???" : c.n}</b><small>${lk ? r.n : fmt(c.p) + " 💰"}</small></div>`; }).join("")}</div>`; }).join("");
}

// ---------- кнопки ----------
function sellCar(id) {
  const d = D(), x = d.cars.find(v => v.id === id); if (!x) return; const c = CK[x.k], p = x.pl != null && plateById(x.pl);
  if (starterProtected(d, x)) return;
  if (p && p.dcLock) { p.lock = false; delete p.dcLock; }
  if (d.show === id) d.show = null;
  d.cars = d.cars.filter(v => v.id !== id); gain(c.p * SELL); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 10); toast(L("Продано: +{0} 💰", fmt(c.p * SELL))); save();
  return true;
}
Object.assign(ACTS, {
  dcBatchAgain: repeatBatchCar,
  dcBatchBuyPlate: () => { closeModal(); closeOv(); openTab("buy"); },
  dcTune: d => openTuning(+d.id, false, +d.look),
  dcTunePreview: d => previewTuning(+d.v),
  dcTuneApply: () => {
    const panel = $("dcTuning");
    const x = panel && D().cars.find(car => car.id === +panel.dataset.id), c = x && CK[x.k];
    if (!tuningKit(c)) return;
    const look = +panel.dataset.look;
    const kit = tuning.installed(c.k, look);
    if (kit) {
      const price = kitPrice(c, kit);
      if (!TUNING_DEMO && price) {
        if (noSave || (Platform.name === "tg" && !tgProgressReady)) return toast("Дождись загрузки сохранения");
        if (price.currency === "stars") return buyTune(x, kit);
        if (!(S.coins >= price.coins)) return toast("Не хватает монет · Нужно " + price.label);
        S.coins -= price.coins;
        (S.paid.tuningCoins ??= []).push(kit.item);
        renderHeader();
      }
      x.tune = look;
    }
    else if (look === 0) delete x.tune;
    else return;
    if (TUNING_DEMO) {
      D().tuningDemoCar = x.id;
      x.demoStock = look === 0;
      x.demoFeaturedSeen = D().tuningDemoSeed;
    }
    save();
    if (!TUNING_DEMO) cloudFlush(true);
    openTuning(x.id, true);
    if (kitPrice(c, tuning.installed(c.k, look))) toast("Демо · Без списания");
    if (D().show === x.id) sendState();
    if (tab === "cars" && D().sub === "my") renderMy();
  },
  dcTuneProfile: d => {
    const x = D().cars.find(car => car.id === +d.id);
    if (!x || !tuningKit(CK[x.k])) return;
    const panel = $("dcTuning");
    if (!panel || +panel.dataset.id !== x.id) return;
    const look = +panel.dataset.look;
    if (look !== 0 && !tuning.installed(x.k, look)) return;
    const preview = look !== (activeKit(CK[x.k], x)?.id || 0);
    let card;
    if (preview) {
      // Примерка видна только владельцу и не меняет публичный профиль.
      card = myCard(false, { ...garageSnap(), car: profileCarSnap(x, look) });
    } else {
      D().show = x.id;
      save(); sendState();
      if (tab === "cars" && D().sub === "my") renderMy();
      card = myCard(false);
    }
    openModal(`${preview ? '<div class="dc-tuning-head"><span>Примерка в профиле</span></div>' : ""}${card}
      ${preview ? '<p class="dc-preview-note">Чтобы сохранить этот вид, установи его в ателье.</p>' : ""}
      <div class="row"><button type="button" class="btn alt" data-act="dcTune" data-id="${x.id}" data-look="${look}">В ателье</button><button type="button" class="btn alt" data-act="closeModal">Закрыть</button></div>`);
    $("mbox").scrollTop = 0;
  },
  dcTuningCatalog: () => openTuningCatalog(),
  dcSub: d => { D().sub = d.v === "coll" ? "coll" : "my"; renderCars(); },
  dcCase: () => ACTS.shop(),
  dcFull: () => { if (opening) closeOv(); fullModal(); },
  dcBatchKeep: d => batchDecision(+d.id,false),
  dcBatchSell: (d,e,el) => batchDecision(+d.id,true,el),
  dcPendingCar: () => {
    if (opening || adBoxPending) return;
    const queue = D().pendingCars; if (!queue?.length) return;
    if (isFull()) { fullModal(); return; }
    const reward = queue[0], c = CK[reward.k]; if (!c) return;
    const w = awardCar(c,reward.w); queue.shift(); save();
    showBatchResult(L("Ожидающая машина"),[w]);
  },
  dcSlot: () => buySlot(),
  dcGoMy: () => { closeModal(); if (opening) closeOv(); D().sub = "my"; if (tab === "cars") renderCars(); else openTab("cars"); },
  dcSkip: () => { if (opening && opening.an) { opening.skip = true; opening.an.finish(); } },
  dcClose: () => { if (opening && opening.an && opening.an.playState !== "finished") return; closeOv(); },
  dcShow: d => {                                       // одна тачка в профиле — её видят друзья и рейтинг
    const id = +d.id, dd = D(); dd.show = dd.show === id ? null : id; save(); try { sendState(); } catch (e) {}
    toast(dd.show ? L("👤 Тачка теперь в профиле — её видят друзья и рейтинг") : L("Тачка убрана из профиля"));
    if (opening?.wins) renderSingleCarResult(false, "profile");
    else if (!$("modal").classList.contains("hidden") && $("pfNick")) { pfSync(); openProfile(); }
    else if (tab === "cars") renderCars();
  },
  dcPick: d => pickPlate(+d.id),
  dcHang: d => hang(+d.id, +d.p),
  dcUnhang: d => { const x = D().cars.find(v => v.id === +d.id), p = x && plateById(x.pl); if (p && p.dcLock) { p.lock = false; delete p.dcLock; } if (x) x.pl = null; closeModal(); if (opening?.wins) renderSingleCarResult(false, "plate"); else renderCars(); save(); },
  dcSell: (d, e, el) => {                              // продажа в два нажатия, чтобы не продать тачку случайно
    if (!el.dataset.sure) {
      el.dataset.sure = 1; const was = el.textContent; el.textContent = L("Точно? Жми ещё раз"); el.classList.add("sure");
      setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = was; el.classList.remove("sure"); } }, 3000);
      return;
    }
    sellCar(+d.id); renderCars();
  },
  dcFilt: d => { D().filt = +d.r; renderMy(); },
  dcClubDaily: () => {
    if (!clubActive() || Date.now() - (S.paid?.clubDailyAt || 0) < 86400000) return;
    S.paid.clubDailyAt = Date.now();
    save();
    openTab("buy");
    buy("elite", true);
  },
  dcCredits: () => openModal(`<h2>📷 Авторы фото</h2><p>Фото машин — с Wikimedia Commons, по свободным лицензиям. Фон убран, номера на фото стёрты. Марки и модели принадлежат их владельцам, игра с ними не связана.</p>
    <div class="dc-cred">${CARS.filter(c => CREDITS[c.k]).map(c => `<div><b>${escapeHTML(c.n)}</b> — ${escapeHTML(CREDITS[c.k][0])}, ${CREDITS[c.k][1]}</div>`).join("")}</div>
    <button class="btn alt" data-act="closeModal">Закрыть</button>`),
});
// Колёсико мыши прокручивает фильтры редкости по горизонтали.
document.addEventListener("wheel", e => {
  const el = e.target.closest && e.target.closest(".dc-filters");
  if (!el || el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const max = el.scrollWidth - el.clientWidth;
  if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;   // на краю — крутим страницу дальше
  e.preventDefault(); el.scrollBy({ left: e.deltaY * 1.2, behavior: "smooth" });
}, { passive: false });
let preloaded = false;                                     // фото грузим при первом заходе во вкладку, чтобы рулетка не была пустой (не нагружаем старт игры)
function preload() { if (preloaded) return; preloaded = true; CARS.forEach(c => { const i = new Image(); i.src = img(c.k); }); }
if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
  const dp = new URLSearchParams(location.search).get("demoPromo");
  if (dp === "1") setTimeout(() => showClubPromoModal(true), 250);
  if (dp === "2") setTimeout(() => fullModal(), 250);
}
window.onModalClosedClubPromo = () => showClubPromoModal(false);
if (TUNING_DEMO && tuning) {
  const d = D();
  S.daily.last = todayStr();
  S.paid.clubPromo = 1;
  if (d.tuningDemoSeed !== 6) {
    const samples = [["cullinan", "М777ММ77"], ["gclass", "А063АА77"], ["phantom", "Р888РР77"], ["eclass", "Е063ЕЕ77"]];
    if (!d.tuningDemoSeed) {
      d.legacyRewards = true;
      S.tut = -1;
      S.set.music = false;
      S.set.sfx = false;
      S.prof.nick = "Гараж № 97";
      samples.push(["chiron", "А777МР97"], ["p911", "О911ОО77"], ["bmw5", "В555МВ77"], ["granta", "К384АР38"], ["elka", "М222ММ38"]);
    }
    for (const [key, number] of samples) {
      if (d.cars.some(car => car.k === key && !car.w)) continue;
      const c = CK[key], p = customPlate(parsePlate(number), c.r);
      p.lock = true; p.dcLock = true;
      S.plates.push(p);
      awardCar(c).x.pl = p.id;
    }
    delete d.tuningDemoCar;
    const lead = [...tuning.featuredKeys, "gclass", "amgg63w465", "phantom", "aurus", "maybach_pullman_club", "auruslimo", "aurus_komendant_club"];
    for (const c of CARS) {
      if (tuningKit(c) && !d.cars.some(car => car.k === c.k)) awardCar(c);
    }
    const rank = k => lead.includes(k) ? lead.indexOf(k) : lead.length + 5 - CK[k].r;
    d.cars.sort((a,b) => rank(a.k) - rank(b.k));
    d.tuningDemoSeed = 6;
    d.slots = Math.max(d.slots || 0, d.cars.length - SLOT0);
    save();
  }
  window.addEventListener("load", () => {
    d.sub = "my"; d.filt = -1;
    renderAll(); openTab("cars");
    const model = new URLSearchParams(location.search).get("model");
    const x = d.cars.find(car => car.k === model && tuningKit(CK[car.k]))
      || d.cars.find(car => car.id === d.tuningDemoCar && tuningKit(CK[car.k]))
      || d.cars.find(car => car.k === tuning.featuredKeys[0] && tuningKit(CK[car.k]))
      || d.cars.find(car => tuningKit(CK[car.k]));
    if (x) openTuning(x.id);
  });
} else setTimeout(() => showClubPromoModal(false), 1800);
})();
