"use strict";
// =====================================================================
//  БЛАТНОЙ НОМЕР — кликер про покупку автомобильных номеров
// =====================================================================

// ===================== ДАННЫЕ =====================
const LETTERS = [..."АВЕКМНОРСТУХ"];
const ELITE_REG = ["77", "97", "99", "177", "197", "199", "777", "799"];
const NORMAL_REG = ["02","16","50","52","63","66","74","78","86","90","102","116","123","161","163","174","178","196","750","93","95","54","24"];
const SPECIAL_DIGITS = ["777", "007", "001", "999", "888", "555", "666", "100"];
const LEGEND_SER = ["АМР", "ЕКХ"];
// спецсерия «АМР» 97 региона: любой такой номер — легенда, а с цифрами SUPER_DIGITS — суперлегенда
const GOV_SER = "АМР", GOV_REG = "97";
const SUPER_DIGITS = ["001", "002", "003", "004", "005", "006", "007", "008", "009", "100",   // первые номера серии и «сотня»
  "111", "222", "333", "444", "555", "666", "777", "888", "999"];                          // тройные цифры
const BLAT_SER = ["ООО", "МОС", "ВОС", "ААА", "ММР"];
const SERIES_INFO = {
  "АМР": "Легендарная серия — по слухам, для «самых важных» водителей",
  "ЕКХ": "Серия-легенда автофорумов, о ней ходит больше всего слухов",
  "ООО": "Тройная «О» — серия солидных деловых людей",
  "МОС": "«Столичная» по звучанию серия больших кабинетов",
  "ВОС": "Серия «с характером», её уважают в автоклубах",
  "ААА": "Три первые буквы алфавита — VIP-серия",
  "ММР": "Загадочная серия «больших людей»"
};
const TIERS = [
  { name: "Обычный",  val: 10,    color: "#9aa5b8" },
  { name: "Красивый", val: 40,    color: "#4fc3f7" },
  { name: "Редкий",   val: 150,   color: "#b388ff" },
  { name: "Блатной",  val: 1000,  color: "#ffb300" },
  { name: "Легенда",  val: 7000,  color: "#ff3d71" },
  { name: "Суперлегенда", val: 70000, color: "#5ef2ff" }
];
// экономика v5 (09.11.2026): номера дешевле в 2–3 раза, доход ниже в ~6 раз, выплата раз в 30 с; темп проверен симулятором
// (активный игрок: легенда ~1 ч, переезд ~10 ч, чёрный бланк и суперлегенда ~15 ч чистой игры)
const ECO_OLD_VAL = [12, 80, 400, 2500, 20000, 250000];   // цены до v5 — для пересчёта старых сохранений
const PACKS = {
  basic: { name: "Обычный бланк",  icon: "📄", price: 100,   w: [71.5, 20, 7.4, 1.08, 0.02, 0.002], lvl: 1,  xp: 2 },
  prem:  { name: "Премиум-бланк",  icon: "💼", price: 1500,  w: [0, 60, 35.3, 4.5, 0.2, 0.01],      lvl: 4,  xp: 8 },
  elite: { name: "Элитный бланк",  icon: "👑", price: 4000,  w: [0, 0, 64, 34, 1.8, 0.08],          lvl: 12, xp: 30 },
  black: { name: "Чёрный бланк",   icon: "🖤", price: 25000, w: [0, 0, 0, 75, 23.5, 1.5],           lvl: 15, xp: 80 }
};
const PAY_SEC = 30;                         // гараж платит раз в 30 секунд
const TOP = TIERS.length - 1;               // самая высокая редкость
const UPS = [
  { id: "luck",  name: "🍀 Удача",            base: 800,   mul: 2.0, max: 40, desc: "Шанс на красивые, редкие и блатные ×1.12 за уровень (легенды — слабее, они «прям редкие»)" },
  { id: "disc",  name: "🏷 Скидка на бланки",  base: 700,   mul: 2.4, max: 8,  desc: "Все бланки дешевле на 7% за уровень" },
  { id: "taxi",  name: "🚕 Таксопарк",         base: 200,   mul: 1.8, max: 60, desc: "+3 к заработку за тап «Таксовать»" },
  { id: "crit",  name: "💥 Чаевые",            base: 1500,  mul: 2.2, max: 10, desc: "+5% шанс, что тап в такси даст ×10" },
  { id: "slots", name: "🏠 Парковочные места", base: 500,   mul: 1.9, max: 30, desc: "+2 места в гараже" },
  { id: "park",  name: "📈 Сдача в аренду",    base: 600,   mul: 2.1, max: 40, desc: "+15% дохода с гаража за уровень" },
  { id: "bot",   name: "🤖 Помощник",         base: 15000, mul: 2.6, max: 15, desc: "Сам покупает обычные бланки: раз в 25с÷(1+0.5×ур.)" },
  { id: "forge", name: "🔨 Золотые руки мастера", base: 2000, mul: 2.3, max: 10, desc: "+5% к шансу успеха в мастерской за уровень (от текущего шанса)" },
  { id: "pity",  name: "🎯 Гарантия",          base: 50000, mul: 3.2, max: 5,  desc: "Гарантированный блатной номер на 10 покупок раньше" }
];
// названия переводятся при каждом обращении: язык может смениться уже после первой отрисовки (его сообщает площадка)
Lprops(SERIES_INFO, ...Object.keys(SERIES_INFO));
TIERS.forEach(t => Lprops(t, "name")); Object.values(PACKS).forEach(p => Lprops(p, "name")); UPS.forEach(u => Lprops(u, "name", "desc"));
const PITY_BASE = 120;
const INC_DIV = 1000;                     // доход номера в сек = цена / INC_DIV × INC_K[редкость]
// Баланс (симуляция активного игрока): слияние наверху больше не множит деньги «из воздуха» — легенда приносит ×0.75, суперлегенда ×0.58
// от прежнего. Вместе с ценой бланков от дохода (PACK_SEC) это убирает миллиарды за пару часов: ~1.4 млн за час, ~76 млн за 6 часов.
const INC_K = [1, 1, 1, 1, 0.75, 0.576];
// цена бланка ≈ столько секунд дохода гаража (в степени 0.8 — рост дохода всё равно ускоряет покупки), но не меньше базовой
const PACK_SEC = { basic: 5, prem: 40, elite: 90, black: 400 };
const PARK = 0.15;                         // «Сдача в аренду»: +15% дохода за уровень (было 25%)
// слияние: сколько номеров редкости t нужно на один номер редкости t+1. Чем выше, тем больше нужно — иначе цепочка слияний
// умножает деньги быстрее, чем игрок успевает их тратить (из 81 обычного за 8 тыс. выходила легенда за 20 тыс.)
const MERGE_NEED = [3, 5, 8, 12, 15];      // v5: слияние наверху «с потерей» (12 блатных дороже легенды) — легенды и суперлегенды снова редкость
const TUNING_DEMO = !window.TG_BUILD && !!window.CarTuning && (location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname))
  && new URLSearchParams(location.search).get("demoTuning") === "1";
const SAVE_KEY = TUNING_DEMO ? "blatnoy_tuning_demo_v1" : "blatnoy_nomer_v3";
const DAILY = [200, 400, 700, 1200, 2000, 3500, "prem"];
const BUYER_MIN = 70, BUYER_MAX = 160;
const START_COINS = 500;
const AD_GAP = 180000;                     // бонус за рекламу — не чаще раза в 3 минуты (требование площадок)

// ===================== УТИЛИТЫ =====================
const $ = id => document.getElementById(id);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString(I18N.loc);
  const u = I18N.lang === "ru" ? [[1e15, " квдр"], [1e12, " трлн"], [1e9, " млрд"], [1e6, " млн"], [1e3, " тыс"]] : [[1e15, "Qa"], [1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
  for (const [d, s] of u) if (n >= d) return (n / d).toFixed(n / d >= 100 ? 0 : n / d >= 10 ? 1 : 2) + s;
  return String(n);
}
const pctStr = pc => pc.toFixed(pc >= 10 ? 0 : pc >= 1 ? 1 : pc >= 0.01 ? 2 : 3);   // проценты: у суперлегенды 0.002%
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), p = n => String(n).padStart(2, "0");   // 4:05 · 3:04:05 · 2 д 7 ч
  return s >= 86400 ? L("{0} д {1} ч", Math.floor(s / 86400), Math.floor(s % 86400 / 3600)) : s >= 3600 ? Math.floor(s / 3600) + ":" + p(Math.floor(s % 3600 / 60)) + ":" + p(s % 60) : Math.floor(s / 60) + ":" + p(s % 60); };
const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const yesterdayStr = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

// ===================== СОСТОЯНИЕ =====================
const fresh = () => ({
  v: 5, sets: {}, merges: 0, mergeBest: 0, story: { ch: 0, intro: false, ev: {} }, tut: 0, carTutorial: 1, title: "", achClaim: {}, coins: START_COINS, drawn: 0, goal: 0, forge: { sel: [], coins: 0, target: null, lots: [], lotsAt: 0, boost: false, tries: 0, wins: 0, legend: 0 }, forgePend: null, earned: 0, earnedRun: 0, plates: [], found: {}, up: {}, bought: 0, sold: 0,
  tc: [0, 0, 0, 0, 0, 0], pity: 0, xp: 0, lvl: 1, pts: 0, prest: 0, orders: [], ordAt: 0, ach: {},
  daily: { last: "", streak: 0 }, mini: { best: 0, next: 0, plays: 0 },
  set: { music: true, sfx: true, vib: true, auto: -1, city: true, plateCountry: "ru" }, market: null, t: Date.now(), nid: 1,
  playSec: 0, payAcc: 0, payT: 0, ordersDone: 0, buffUntil: 0, buyers: 0, taxis: 0, botAcc: 0, adNext: 0, refPromptAt: 0,
  subs: { at: 0, n: 0 },                               // бонусы за подписку (только Telegram): tg/vk — получено, at/n — когда и сколько раз звали
  paid: { x2: 0, got: [], starter: 0, starterUntil: 0 }, // покупки за звёзды (Telegram): x2 — доход ×2 навсегда, got — id уже выданных платежей, набор новичка
  vkPostRewards: [], // выдачи за задания ВКонтакте, уже применённые к сохранению
  quests: { day: "", list: [], chest: 0 },              // задания дня: list — [{ k, n, base, got, nt }], chest — сундук за все три забран
  album: { got: {}, rw: {}, foreign: { plates: {} } },
  soc: { resp: 0 },                                     // сколько респектов гаражу игрок уже видел (Telegram)
  bot: { on: true, pack: "basic", sell: -2, merge: -1, reserve: 0, wish: [], log: [], n: 0, found: 0 },   // помощник: вкл, бланк, что продавать (-2 — как авто-продажа), автослияние до редкости (-1 — нет), запас денег, «ищу номер», журнал
  cos: { own: [], hold: "", fx: "", gar: "" },          // оформление за монеты: купленное (own: "hold:gold"), что надето
  prof: { nick: "", ava: "😎", frame: "base", bio: "", pins: [] },   // профиль: ник, аватар, рамка, статус, закреплённые номера (id, до 3)
  promos: [], promoQueue: [], promoUid: ""
});
let S = fresh();
let tonAds = null, tonAdsBusy = false, tonAdsNextCheck = 0, tonAdsReturnNotice = false;
let tgOffline = null, tgProgressReady = false;
const adBoostOn = () => Date.now() < (tonAds?.activeUntil || 0);
const garageBuffUntil = () => Math.max(S.buffUntil, tonAds?.activeUntil || 0);
function normalize(r) {                              // сохранение (локальное или облачное) → полное состояние игры
  const s = Object.assign(fresh(), r); s.set = Object.assign(fresh().set, r.set); s.mini = Object.assign(fresh().mini, r.mini); s.daily = Object.assign(fresh().daily, r.daily);
  if (!["ru", "ua", "by"].includes(s.set.plateCountry)) s.set.plateCountry = "ru";
  s.forge = Object.assign(fresh().forge, r.forge);                        // мастерская: старые сейвы с другим форматом
  s.subs = Object.assign(fresh().subs, r.subs);
  s.paid = Object.assign(fresh().paid, r.paid); if (!Array.isArray(s.paid.got)) s.paid.got = [];
  if (!Array.isArray(s.vkPostRewards)) s.vkPostRewards = [];
  s.quests = Object.assign(fresh().quests, r.quests); if (!Array.isArray(s.quests.list)) s.quests.list = [];
  s.album = Object.assign(fresh().album, r.album); s.album.got = Object.assign({}, s.album.got); s.album.rw = Object.assign({}, s.album.rw);
  s.album.foreign = { plates: Object.assign({}, r.album?.foreign?.plates) };
  s.soc = Object.assign(fresh().soc, r.soc);
  s.bot = Object.assign(fresh().bot, r.bot); if (!Array.isArray(s.bot.wish)) s.bot.wish = []; if (!Array.isArray(s.bot.log)) s.bot.log = [];
  s.cos = Object.assign(fresh().cos, r.cos); if (!Array.isArray(s.cos.own)) s.cos.own = [];
  s.prof = Object.assign(fresh().prof, r.prof); if (!Array.isArray(s.prof.pins)) s.prof.pins = [];
  if (!Array.isArray(s.promos)) s.promos = [];
  if (!Array.isArray(s.promoQueue)) s.promoQueue = [];
  if (typeof s.promoUid !== "string" || s.promoUid.length < 4) s.promoUid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  s.story = Object.assign(fresh().story, r.story); s.story.ev = Object.assign({}, s.story.ev);
  if (!r.story) s.tut = r.drawn > 0 ? -1 : 0;                              // сейв до сюжета: опытным игрокам обучение не показываем
  if (!r.carTutorial && s.tut >= 3) s.tut += 2;                            // в обучение добавились два шага после первого номера
  s.carTutorial = 1;
  if (!Array.isArray(s.forge.sel)) s.forge.sel = [];
  if (!Array.isArray(s.forge.lots)) s.forge.lots = [];
  if (s.forgePend && !s.forgePend.v2) s.forgePend = null;
  if (!Array.isArray(s.tc)) s.tc = [];
  while (s.tc.length < TIERS.length) s.tc.push(0);                       // старые сейвы: счётчик без суперлегенд
  if (!(r.v >= 4)) {                                                      // до слияния обычные продавались сами — теперь они нужны для слияния
    if (s.set.auto === 0) s.set.auto = -1;
    for (const p of s.plates) s.found["t:" + p.tier] = true;
    for (let t = 0; t < TIERS.length; t++) if (s.tc[t]) s.found["t:" + t] = true;
    s.v = 4;
  }
  if (!(r.v >= 5)) {                                                      // экономика v5: цены номеров по новой таблице, деньги — в той же пропорции
    const rescale = p => { if (p && TIERS[p.tier]) p.val = Math.max(1, Math.round(p.val * TIERS[p.tier].val / ECO_OLD_VAL[p.tier])); };
    s.plates.forEach(rescale); rescale(s.pend);
    s.coins = Math.round((s.coins || 0) * 0.3); s.earnedRun = Math.round((s.earnedRun || 0) * 0.3);
    s.orders = (s.orders || []).map(o => Object.assign(o, { reward: Math.round(o.reward * 0.4) }));
    s.forge.lots = []; s.forge.lotsAt = 0;                               // лоты мастерской создадутся заново по новым ценам
    if (r.v) s.ecoNote = 1;                                              // старому игроку — одно сообщение об обновлении
    s.v = 5;
  }
  return s;
}
const RESET = /[?&]reset\b/.test(location.search);   // ссылка вида ...?reset — сброс прогресса
let hadLocal = false;
(function load() {
  try {
    if (RESET) localStorage.removeItem(SAVE_KEY);
    const r = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (r) { S = normalize(r); hadLocal = true; }
  } catch (e) {}
})();
const localSaveTime = hadLocal ? Number(S.t) || 0 : 0;
const up = id => S.up[id] || 0;
let noSave = false, cloudOK = false, cloudDirty = false, cloudWriting = false, cloudUrgent = false;
let tgCloudReceipts = [];
const save = () => {
  if (noSave) return; cloudDirty = true; try { S.t = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  if (Platform.primary) cloudFlush(false);           // хранилище площадки — главное (CrazyGames): пишем сразу, SDK сам копит изменения
};

let pending = null, rolling = false, skipReel = false, tab = "buy", dispCoins = S.coins, hidden = false;

// ===================== ЗВУК =====================
const A = { ctx: null, sfx: null, mus: null, out: null };
let muted = false;                                   // площадка просит выключить звук (CrazyGames: muteAudio) — это главнее настроек игры
function setMuted(m) { muted = !!m; if (A.out) A.out.gain.value = muted ? 0 : 1; }
function ac() {
  if (!A.ctx) {
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.out = A.ctx.createGain(); A.out.gain.value = muted ? 0 : 1; A.out.connect(A.ctx.destination);
      const comp = A.ctx.createDynamicsCompressor(); comp.connect(A.out);
      A.sfx = A.ctx.createGain(); A.sfx.gain.value = 0.9; A.sfx.connect(comp);
      A.mus = A.ctx.createGain(); A.mus.gain.value = 0.35; A.mus.connect(comp);
    } catch (e) { return null; }
  }
  if (A.ctx.state === "suspended" && !hidden) A.ctx.resume();
  return A.ctx;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(f, d, type = "sine", v = 0.15, delay = 0, slide = 0, bus = "sfx") {
  if (bus === "sfx" && !S.set.sfx) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(A[bus]); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v, delay = 0, f0 = 2000, f1 = 2000, bus = "sfx") {
  if (bus === "sfx" && !S.set.sfx) return;
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
  fl.type = "bandpass"; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(A[bus]); s.start(t);
}
const Snd = {
  click() { tone(520, 0.05, "square", 0.05); },
  tick(i = 0) { tone(260 + (i % 3) * 25, 0.035, "square", 0.045); },
  thunk(i = 0) { tone(150 + i * 38, 0.16, "sine", 0.3, 0, -70); noise(0.06, 0.12, 0, 1800, 600); tone(660 + i * 90, 0.07, "triangle", 0.08); },
  drum() { tone(90, 0.12, "sine", 0.35, 0, -40); },
  rise(d) { tone(70, d, "sawtooth", 0.07, 0, 380); tone(140, d, "triangle", 0.05, 0, 760); noise(d, 0.05, 0, 400, 6000); },
  boom() { tone(60, 0.9, "sine", 0.5, 0, -30); noise(0.7, 0.25, 0, 3000, 200); },
  coin() { tone(1175, 0.07, "square", 0.05); tone(1568, 0.16, "square", 0.05, 0.06); },
  sell() { tone(880, 0.07, "triangle", 0.12); tone(1320, 0.12, "triangle", 0.12, 0.07); noise(0.1, 0.08, 0.05, 6000, 3000); },
  keep() { tone(420, 0.08, "triangle", 0.12); tone(630, 0.1, "triangle", 0.12, 0.07); },
  err() { tone(160, 0.25, "sawtooth", 0.12, 0, -70); },
  whoosh() { noise(0.45, 0.14, 0, 300, 4000); },
  taxi(p = 0) { tone(700 + p * 45, 0.05, "square", 0.06); tone(1050 + p * 45, 0.07, "square", 0.05, 0.04); },
  crit() { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.15, "triangle", 0.12, i * 0.05)); },
  level() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, "triangle", 0.14, i * 0.08)); },
  win(t) {
    const seqs = [[392], [440, 554], [523, 659, 784], [523, 659, 784, 1046, 1318], [392, 523, 659, 784, 1046, 1318, 1568, 2093]];
    seqs[t].forEach((f, i) => { tone(f, 0.28, "triangle", 0.14, i * 0.085); if (t >= 3) tone(f / 2, 0.3, "sawtooth", 0.04, i * 0.085); });
    if (t >= 2) noise(0.5, 0.1, 0, 800, 7000);
    if (t >= 4) { [523, 659, 784].forEach(f => tone(f, 1.4, "sawtooth", 0.05, 0.75)); noise(1.2, 0.12, 0.7, 500, 9000); }
  }
};

// фоновая музыка: простая генеративная лупа в ля миноре
const Mus = {
  timer: null, next: 0, step: 0,
  prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  pent: [69, 72, 74, 76, 79, 81],
  start() { if (this.timer || !S.set.music) return; const c = ac(); if (!c) return; this.next = c.currentTime + 0.1; this.timer = setInterval(() => this.sched(), 200); },
  stop() { clearInterval(this.timer); this.timer = null; },
  sched() {
    if (!A.ctx || !S.set.music || hidden) return;
    while (this.next < A.ctx.currentTime + 0.5) { this.play(this.step++, this.next - A.ctx.currentTime); this.next += 0.28; }
  },
  play(step, d) {
    const ch = this.prog[(step >> 3) & 3], s = step & 7;
    if (s % 4 === 0) tone(mtof(ch[0] - 12), 0.6, "sine", 0.3, d, 0, "mus");
    if (s === 0) ch.forEach(n => tone(mtof(n), 2.0, "sawtooth", 0.018, d, 0, "mus"));
    if (s % 2 === 0 || s === 5) tone(mtof(ch[s % 3] + 12), 0.28, "triangle", 0.09, d, 0, "mus");
    if (Math.random() < 0.2) tone(mtof(pick(this.pent)), 0.45, "sine", 0.07, d, 0, "mus");
    if (s % 2 === 1) noise(0.04, 0.03, d, 7000, 7000, "mus");
  }
};

// ===================== ЭФФЕКТЫ (canvas) =====================
const fx = {
  cv: $("fx"), ps: [], w: 0, h: 0, dpr: 1, arrived: 0,
  init() { this.c = this.cv.getContext("2d"); this.resize(); addEventListener("resize", () => this.resize()); requestAnimationFrame(t => this.loop(t)); },
  resize() { this.dpr = Math.min(devicePixelRatio || 1, 2); this.w = innerWidth; this.h = innerHeight; this.cv.width = this.w * this.dpr; this.cv.height = this.h * this.dpr; this.c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); },
  add(p) { if (this.ps.length < 700) this.ps.push(p); },
  burst(x, y, n, colors, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = (o.speed || 220) * (0.3 + Math.random());
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 60), g: o.g == null ? 420 : o.g, life: 0, max: o.life || 0.9 + Math.random() * 0.5, size: 3 + Math.random() * 4, color: pick(colors), type: o.type || "spark", rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
    }
  },
  confetti(n = 80, colors = ["#ffd23f", "#ff3d71", "#4fc3f7", "#7dff8a", "#b388ff"]) {
    for (let i = 0; i < n; i++) this.add({ x: Math.random() * this.w, y: -20 - Math.random() * 100, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 220, g: 120, life: 0, max: 3 + Math.random() * 1.5, size: 6 + Math.random() * 5, color: pick(colors), type: "conf", rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
  },
  coinRain(n = 40) {
    for (let i = 0; i < n; i++) this.add({ x: Math.random() * this.w, y: -30 - Math.random() * 400, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 200, g: 500, life: 0, max: 3, size: 8 + Math.random() * 4, color: "#ffd23f", type: "coin", rot: 0, vr: 6 });
  },
  firework(x, y) {
    const cols = [["#ff3d71", "#ffd23f"], ["#4fc3f7", "#fff"], ["#7dff8a", "#ffd23f"], ["#b388ff", "#ff3d71"]][rnd(4)];
    this.burst(x, y, 60, cols, { speed: 330, g: 160, life: 1.4, up: 0 });
    Snd.coin();
    noise(0.25, 0.1, 0, 3000, 400);
  },
  fireworks(n = 7) { for (let i = 0; i < n; i++) setTimeout(() => this.firework(this.w * (0.15 + Math.random() * 0.7), this.h * (0.15 + Math.random() * 0.4)), i * 260); },
  // монетки летят к счётчику
  fly(x, y, n = 8) {
    const r = $("coinsBox").getBoundingClientRect(), tx = r.left + 18, ty = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = 120 + Math.random() * 200;
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0, life: -Math.random() * 0.25, max: 3, size: 7, color: "#ffd23f", type: "fly", tx, ty, rot: 0, vr: 8 });
    }
  },
  loop(now) {
    const dt = Math.min((now - (this.last || now)) / 1000, 0.05); this.last = now;
    const c = this.c; c.clearRect(0, 0, this.w, this.h);
    for (const p of this.ps) {
      p.life += dt; if (p.life < 0) continue;
      if (p.type === "fly") {
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), k = 3200 * dt;
        p.vx += dx / d * k; p.vy += dy / d * k; p.vx *= 0.93; p.vy *= 0.93;
        if (d < 22) { p.life = 99; if (performance.now() - this.arrived > 70) { this.arrived = performance.now(); Snd.coin(); const b = $("coinsBox"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }
      } else p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = clamp(1 - (p.life / p.max), 0, 1);
      c.globalAlpha = p.type === "fly" ? 1 : Math.min(1, a * 2.2);
      c.fillStyle = p.color;
      if (p.type === "conf") { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
      else if (p.type === "coin" || p.type === "fly") {
        c.save(); c.translate(p.x, p.y); c.scale(Math.abs(Math.cos(p.rot)) * 0.8 + 0.2, 1);
        c.beginPath(); c.arc(0, 0, p.size, 0, 6.283); c.fill(); c.strokeStyle = "#b8860b"; c.lineWidth = 2; c.stroke(); c.restore();
      } else { c.beginPath(); c.arc(p.x, p.y, p.size * a + 0.5, 0, 6.283); c.fill(); }
    }
    c.globalAlpha = 1;
    this.ps = this.ps.filter(p => p.life < p.max && p.y < this.h + 60);
    requestAnimationFrame(t => this.loop(t));
  }
};
fx.init();

function vignette(color) { const v = $("vignette"); v.style.setProperty("--vc", color); v.classList.remove("on"); void v.offsetWidth; v.classList.add("on"); }
function bigText(text, color) { const b = $("big"); b.textContent = text; b.style.color = color; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); }
function shake(el, long) { el.classList.remove("shake", "shake2"); void el.offsetWidth; el.classList.add(long ? "shake2" : "shake"); }
function buzz(ms) { if (S.set.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
function toast(t) {
  const el = document.createElement("div"); el.className = "toast"; el.textContent = t; $("toasts").appendChild(el);
  while ($("toasts").children.length > 2) $("toasts").firstChild.remove();
  setTimeout(() => el.remove(), 2700);
}
function floatText(x, y, text, color) {
  const el = document.createElement("div"); el.className = "float"; el.textContent = text;
  el.style.left = x + "px"; el.style.top = y + "px"; if (color) el.style.color = color; document.body.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

// ===================== НОМЕРА =====================
function mk(l1, d, l2, l3, reg) { return { l1, d, l23: l2 + l3, reg }; }
function randPlate(reg) { return mk(pick(LETTERS), String(100 + rnd(900)), pick(LETTERS), pick(LETTERS), reg || pick(NORMAL_REG)); }
const seriesOf = p => p.l1 + p.l23;
// цифры совпадают с регионом: 077 при 77, 199 при 199, 002 при 02 — «зеркало региона»
const isCombo = p => !p.country && p.d === p.reg.padStart(3, "0");
function classify(p) {
  if (p.sk) return 4;                                     // особые номера — всегда легенда
  const ser = seriesOf(p), elite = ELITE_REG.includes(p.reg);
  if (ser === GOV_SER && p.reg === GOV_REG) return SUPER_DIGITS.includes(p.d) ? 5 : 4;   // спецсерия: всегда легенда
  if (LEGEND_SER.includes(ser)) return elite ? 4 : 3;
  if (BLAT_SER.includes(ser)) return elite ? 3 : 2;
  if (SPECIAL_DIGITS.includes(p.d) || elite || isCombo(p)) return 2;
  const d = p.d;
  if (d[0] === d[1] && d[1] === d[2]) return 1;
  if (d.endsWith("00") || ["123", "321", "234", "456"].includes(d) || d[0] === d[2]) return 1;
  if (p.l1 === p.l23[0] && p.l23[0] === p.l23[1]) return 1;
  return 0;
}
function build(tier) {
  let p;
  if (tier === 5) p = mk(GOV_SER[0], pick(SUPER_DIGITS), GOV_SER[1], GOV_SER[2], GOV_REG);
  else if (tier === 4) { const s = pick(LEGEND_SER); p = mk(s[0], String(100 + rnd(900)), s[1], s[2], pick(ELITE_REG)); }
  else if (tier === 3) { const s = pick(BLAT_SER); p = mk(s[0], String(100 + rnd(900)), s[1], s[2], pick(ELITE_REG)); }
  else if (tier === 2) { p = randPlate(); const k = Math.random(); if (k < 0.4) p.d = pick(SPECIAL_DIGITS); else if (k < 0.8) p.reg = pick(ELITE_REG); else p.d = p.reg.padStart(3, "0"); }
  else if (tier === 1) {
    p = randPlate(); const k = rnd(4);
    if (k === 0) { const x = String(1 + rnd(9)); p.d = x + x + x; }
    else if (k === 1) p.d = String(1 + rnd(9)) + "00";
    else if (k === 2) p.d = pick(["123", "321", "234", "456"]);
    else { const x = pick(LETTERS); p.l1 = x; p.l23 = x + x; }
  } else p = randPlate();
  return p;
}
// ----- один номер — один экземпляр у игрока: генерация обходит то, что уже есть (гараж, номер «на столе», пачка из 10)
const plateKey = p => p.country ? [p.country, p.d, p.l23, p.reg].join(":")
  : (p.sk ? p.sk + ":" + p.x + ":" : "") + p.l1 + p.d + p.l23 + p.reg;
let drawBatch = [];
function heldKeys(except) {
  const s = new Set();
  for (const q of S.plates) if (q !== except) s.add(plateKey(q));
  if (pending && pending !== except) s.add(plateKey(pending));
  for (const q of drawBatch) if (q !== except) s.add(plateKey(q));
  return s;
}
// номер нужной редкости, которого у игрока ещё нет; если редкость исчерпана (почти невозможно) — на ступень ниже
function buildFree(tier, held) {
  let last = null;
  for (let t = tier; t >= 0; t--) for (let i = 0; i < 400; i++) {
    const p = build(t), c = classify(p); if (!last) last = [p, c];
    if (c === t && !held.has(plateKey(p))) return [p, c];
  }
  return last;
}
function respecDigits(p) { p.x = p.sk === "diplo" ? String(1 + rnd(999)).padStart(3, "0") : String(rnd(10)); p.d = p.sk === "diplo" ? String(1 + rnd(150)).padStart(3, "0") : String(100 + rnd(900)); }
// перевыдать дубль: та же редкость, замок/история остаются, меняются только символы
function reissue(p, held) {
  const old = p.sk ? specStr(p) : plateStr(p);
  if (p.country) {
    Object.assign(p, foreignCombination(p.country, p.tier, held));
    delete p.wc;
    return old;
  }
  if (p.sk) { for (let i = 0; i < 400 && held.has(plateKey(p)); i++) respecDigits(p); }
  else { const [q, c] = buildFree(p.tier, held); p.l1 = q.l1; p.d = q.d; p.l23 = q.l23; p.reg = q.reg; p.tier = c; }
  p.val = plateValue(p, p.tier); delete p.wc;
  return old;
}
// старые сейвы: если в гараже два одинаковых номера — один остаётся (купленный в МРЭО / под замком / полученный раньше), остальные перевыдаются
function restorePend() {
  const p = S.pend; S.pend = null; if (!p || !(p.l1 || p.country)) return;
  if (!S.plates.some(x => x.id === p.id)) { keepPlate(p); setTimeout(() => toast(L("🚘 Номер {0} ждал тебя — он в гараже", p.sk ? specStr(p) : plateStr(p))), 1800); }
  save();
}
function fixDupes() {
  const order = S.plates.slice().sort((a, b) => (b.bought ? 1 : 0) - (a.bought ? 1 : 0) || (b.lock ? 1 : 0) - (a.lock ? 1 : 0) || (a.got || 0) - (b.got || 0));
  const seen = new Set(), dup = [];
  for (const p of order) { const k = plateKey(p); if (seen.has(k)) dup.push(p); else seen.add(k); }
  if (!dup.length) return 0;
  const held = new Set(S.plates.map(plateKey)), msg = [];
  for (const p of dup) { const was = reissue(p, held); held.add(plateKey(p)); msg.push(was + " → " + (p.sk ? specStr(p) : plateStr(p))); }
  setTimeout(() => toast(L("Одинаковые номера в гараже перевыданы: {0}", msg.slice(0, 3).join(", "))), 1500);
  try { save(); } catch (e) {}
  return dup.length;
}
const luckMult = () => Math.min(40, Math.pow(1.12, up("luck")) * Math.pow(1.03, S.pts)) * evMult("luck");
// событие из админки для всех игроков (Telegram): { inc, luck, until (сек), text }
let EV = null;
const evOn = () => !!(EV && Date.now() < EV.until * 1000);
const evMult = k => evOn() ? Math.max(1, +EV[k] || 1) : 1;
function pityMax() { return PITY_BASE - 10 * up("pity"); }
// веса редкостей бланка: удача усиливает всё выше самой низкой редкости, легенды и суперлегенды — только корнем из удачи (они «прям редкие»)
function packWeights(packId, lk = luckMult()) {
  const ws = PACKS[packId].w.slice(), first = ws.findIndex(x => x > 0);
  for (let i = first + 1; i <= TOP; i++) ws[i] *= i >= 4 ? Math.sqrt(lk) : lk;
  return ws;
}
function rollTier(packId) {
  const ws = packWeights(packId), first = ws.findIndex(x => x > 0);
  const sum = ws.reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (let i = 0; i <= TOP; i++) { r -= ws[i]; if (r <= 0) return i; }
  return first;
}
function drawPlate(packId, minTier = 0, country = "ru") {
  let want = Math.max(rollTier(packId), minTier), gift = false;
  S.drawn++;
  // подарки новичку: 1-й номер — редкий, 2–4-й — обычные (сразу собираются в первое слияние), 7-й — блатной
  if (S.drawn === 1 && want < 2) { want = 2; gift = true; }
  if (S.drawn >= 2 && S.drawn <= 4 && want <= 2) want = 0;
  if (S.drawn === 7 && want < 3) { want = 3; gift = true; }
  S.pity++;
  if (S.pity >= pityMax() && want < 3) want = Math.random() < 0.02 ? 4 : 3;
  if (want >= 3) S.pity = 0;
  let p, tier;
  [p, tier] = buildFree(want, heldKeys());
  if (S.drawn > 10 && Math.random() < specChance(packId)) {
    const special = makeSpecial(packId); S.pity = 0;
    return localizePlate(special, country);
  }
  return localizePlate({ id: S.nid++, ...p, tier, val: plateValue(p, tier), got: Date.now(), gift, pack: packId }, country);
}
function plateHTML(p, cls = "") {
  if (p.country) return foreignPlateHTML(p, cls);
  if (p.sk) {
    const cs = specChars(p).map(([c, k]) => k === 2 ? `<span class="gap"></span>` : `<span class="c${k ? " L" : ""}">${c}</span>`).join("");
    return `<div class="plate p${p.tier} sp sp-${p.sk} ${cls}"><div class="m">${cs}</div><div class="r"><b class="c">${p.reg}</b><i>RUS<em class="flag"></em></i></div></div>`;
  }
  const cs = [p.l1, ...p.d, p.l23[0], p.l23[1]].map((c, i) => `<span class="c${i === 0 || i > 3 ? " L" : ""}">${c}</span>`).join("");
  return `<div class="plate p${p.tier} ${cls}"><div class="m">${cs}</div><div class="r"><b class="c">${p.reg}</b><i>RUS<em class="flag"></em></i></div></div>`;
}
function plateNote(p) {
  if (p.country) return L("Серия {0} · {1}", p.l23, L(FOREIGN_ALBUM[p.country].regions[p.reg]));
  if (p.sk) return L("{0} Особый номер «{1}» — выпадает очень редко", SPECIAL[p.sk].ico, SPECIAL[p.sk].n);
  const ser = seriesOf(p);
  if (p.tier === 5) return L("Спецсерия «АМР» 97 региона с цифрами «{0}» — таких номеров единицы", p.d);
  if (ser === GOV_SER && p.reg === GOV_REG) return L("Спецсерия «АМР» 97 региона — всегда легенда");
  if (SERIES_INFO[ser]) return L("Серия «{0}»: {1}", ser, SERIES_INFO[ser]);
  if (SPECIAL_DIGITS.includes(p.d)) return L("Красивая комбинация цифр «{0}»", p.d);
  if (isCombo(p)) return L("Цифры совпадают с регионом {0} — «зеркало региона»", p.reg);
  if (ELITE_REG.includes(p.reg)) return L("Престижный регион {0}", p.reg);
  if (p.tier === 1) return L("Красивый номер — повторы или «зеркало»");
  return L("Обычный номер. Повезёт в следующий раз!");
}
function markFound(p) {
  if (p.sk) { S.found["t:4"] = true; albumAdd(p); wishCheck(p); return; }
  const ser = seriesOf(p), keys = ["t:" + p.tier];
  if (!p.country) {
    if (SERIES_INFO[ser]) keys.push("s:" + ser);
    if (SPECIAL_DIGITS.includes(p.d)) keys.push("d:" + p.d);
    if (ELITE_REG.includes(p.reg)) keys.push("r:" + p.reg);
  }
  for (const k of keys) if (!S.found[k]) { S.found[k] = true; setProgress(k); }
  albumAdd(p); wishCheck(p);
}

// ===================== ЭКОНОМИКА =====================
function gain(n) { S.coins += n; S.earned += n; S.earnedRun += n; }
const slots = () => 12 + 2 * up("slots");
function rentMultiplier() { return 1 + PARK * up("park"); }
let tgSubActive = false, subRecheckAt = 0;
function incMult() { return 0.9 * (tgSubActive ? 1.1 : 1) * rentMultiplier() * (1 + 0.1 * S.pts) * (1 + 0.02 * (S.lvl - 1)) * (1 + setBonus() + albumBonus()) * (Date.now() < garageBuffUntil() ? 2 : 1) * (S.paid.x2 ? 2 : 1) * evMult("inc"); }
const incOf = p => p.val / INC_DIV * (INC_K[p.tier] || 1);
function income() { let s = 0; for (const p of S.plates) s += incOf(p); return s * incMult(); }
const plateInc = p => incOf(p) * incMult();
const incStr = v => v < 10 ? v.toFixed(2) : v < 1000 ? v.toFixed(1) : fmt(Math.round(v));   // доход в секунду: копейки у дешёвых, «1.51 млн» у дорогих
// доход для цены бланков — без временных и купленных множителей (×2 навсегда, ажиотаж, события): они должны давать больше бланков, а не дороже
function priceIncome() { let s = 0; for (const p of S.plates) s += incOf(p); return s * rentMultiplier() * (1 + 0.1 * S.pts) * (1 + 0.02 * (S.lvl - 1)) * (1 + setBonus() + albumBonus()); }
const nice = v => { const k = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / k) * k; };   // 2 значащие цифры — цена не скачет каждую секунду
function blankMultiplier() { return Math.pow(0.93, up("disc")); }
function packPrice(id) {
  const discount = blankMultiplier();
  const base = Math.max(60, Math.round(PACKS[id].price * discount));
  const byInc = PACK_SEC[id] * Math.pow(Math.max(1, priceIncome()), 0.8) * Math.pow(100, 0.2) * discount;
  return byInc > base ? nice(byInc) : base;
}
const upCost = u => Math.round(u.base * Math.pow(u.mul, up(u.id)));
function taxiTap() { return (5 + 3 * up("taxi")) * (1 + 0.02 * (S.lvl - 1)); }
function taxiCriticalChance() { return 0.05 * up("crit"); }
function taxiCriticalMultiplier() { return 10; }
const xpNeed = l => Math.round(60 * Math.pow(l, 1.7));
const adReward = () => Math.max(200, Math.round(income() * 150));
const XP_TIER = [1, 2, 6, 25, 150, 1000];

// рынок: «в тренде» повышает цену продажи
function marketMult(p) {
  const m = S.market; if (!m || Date.now() > m.until) return 1;
  if (m.kind === "tier" && p.tier === m.key) return m.mult;
  if (m.kind === "series" && seriesOf(p) === m.key) return m.mult;
  return 1;
}
const sellVal = p => Math.round(p.val * marketMult(p));
function refreshMarket() {
  if (S.market && Date.now() < S.market.until) return;
  if (S.lvl < 3) { S.market = null; return; }           // «тренды» — с 3 уровня, новичку и так есть на что смотреть
  const m = Math.random() < 0.5 ? { kind: "tier", key: 1 + rnd(3), mult: 1.5 } : { kind: "series", key: pick([...LEGEND_SER, ...BLAT_SER]), mult: 2 };
  m.until = Date.now() + 150000; S.market = m; renderPills();
}

function addXp(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl); S.lvl++;
    if ([2, 3, 5, 7, 10, 15, 20, 30].includes(S.lvl)) Platform.track("lvl_" + S.lvl);   // воронка в Метрике (только Telegram)
    const r = 60 * S.lvl; gain(r);
    const ut = unlockText(S.lvl);
    if (ut) {                                        // уровни, которые что-то открывают, — полноэкранная сцена (покажется, когда игрок не занят)
      enqueueCinema({ color: "#4fc3f7", bg: "#0d2238", icon: "⭐", top: L("Новый уровень"), title: L("УРОВЕНЬ {0}", S.lvl), value: r, valueLabel: L("НАГРАДА"), valueIcon: "💰", sub: ut || L("Так держать!"), coinRain: false, confetti: 70 });
    } else { Snd.level(); vignette("#4fc3f7"); fx.confetti(40); toast(L("⭐ Уровень {0}! +{1} 💰", S.lvl, fmt(r))); }
    renderPacks(); syncNav(); if (tab === "orders") renderOrders();
  }
}
function unlockText(l) { const t = { 2: "Открыты заказы!", 4: "Премиум-бланк и мини-игра!", 10: "Престиж!", 12: "Элитный бланк!", 15: "Чёрный бланк — легенды и суперлегенды!" }[l]; return t ? L(t) : ""; }

// ===================== ПОКУПКА =====================
function setStage(html, tier, tierText, note, glow) {
  $("stage").className = "stage" + (glow ? " g" + glow : "");
  const t = $("tier"); t.className = "tier t" + tier + " in"; t.textContent = tierText;
  $("plateBox").innerHTML = html; $("note").textContent = note;
}
function updatePity() {
  const max = pityMax();
  $("pitybar").style.width = clamp(S.pity / max * 100, 0, 100) + "%";
  $("pitytxt").textContent = L("До гарантированного блатного номера: {0}", Math.max(0, max - S.pity));
}
const freePlateSlots = () => Math.max(0, slots() - S.plates.length - (pending ? 1 : 0));
function hasRoomForPlates(count) {
  const free = freePlateSlots();
  if (free >= count) return true;
  Snd.err();
  toast(L("Свободно мест: {0}. Для открытия нужно: {1}.", free, count));
  return false;
}
function buy(id, free = false) {
  if (rolling) return;
  const P = PACKS[id];
  if (!free && S.lvl < P.lvl) return toast(L("Откроется на уровне {0}", P.lvl));
  if (!free && !hasRoomForPlates(1)) return;
  const c = free ? 0 : packPrice(id);
  if (!free && S.coins < c) { Snd.err(); return toast(Platform.adsOK ? L("Не хватает денег — таксуй или посмотри рекламу") : L("Не хватает денег — таксуй")); }
  ac(); Mus.start();
  if (pending) resolvePending(false);
  S.coins -= c; S.bought++; addXp(P.xp);
  if (S.bought === 1 || S.bought === 10 || S.bought === 100) Platform.track("buy_" + S.bought);
  const r = drawPlate(id, 0, S.set.plateCountry);
  rolling = true; skipReel = false;
  renderPlateCountry();
  if (tab === "buy") $("plateConsole")?.scrollIntoView({ block: "start" });
  Snd.whoosh();
  $("resolveRow").style.display = "none";
  rarityRoll(r, () => {                             // сначала рулетка редкостей, потом печать самого номера
    setStage(plateHTML({ ...r, tier: 0 }, "rolling"), r.tier, TIERS[r.tier].name, L("Печатаем номер…"), r.tier >= 1 ? r.tier : 0);
    $("stage").classList.add("rolling");
    playReel(r, () => reveal(r));
  });
  renderPacks(); updatePity();
}
// Рулетка редкостей при каждой покупке. Время и звук одинаковые при любом исходе, а рядом с выпавшей
// карточкой часто стоят «почти» блатной/легенда — по рулетке нельзя заранее понять, что выпадет.
const ROLL_MS = 1600, RCARD = 112, RFIN = 30;
function rarityRoll(r, done) {
  const cards = [];
  for (let i = 0; i < RFIN + 6; i++) { const k = Math.random(); cards.push(k < 0.4 ? 0 : k < 0.65 ? 1 : k < 0.84 ? 2 : k < 0.95 ? 3 : k < 0.99 ? 4 : 5); }
  cards[RFIN] = r.tier;
  for (const j of [RFIN - 1, RFIN + 1]) if (Math.random() < 0.55) cards[j] = pick([2, 3, 3, 4, 4, 5]);
  setStage(`<div class="jp-strip-wrap roll" id="rollWrap"><div class="jp-mark"></div><div class="jp-strip" id="rollStrip">${cards.map(c => `<div class="jp-card" style="--cc:${TIERS[c].color}">${TIERS[c].name}</div>`).join("")}</div></div>`,
    0, L("Что же выпадет?"), L("(тапни по табло, чтобы пропустить)"), 0);
  const wrap = $("rollWrap"), strip = $("rollStrip");
  const startX = wrap.offsetWidth / 2 - RCARD / 2, finalX = startX - (RFIN * RCARD + (Math.random() - 0.5) * 70);
  strip.style.transform = `translateX(${startX}px)`; void strip.offsetWidth;
  strip.style.transition = `transform ${ROLL_MS}ms cubic-bezier(.1,.6,.08,1)`; strip.style.transform = `translateX(${finalX}px)`;
  const t0 = performance.now(); let last = -1, ended = false;
  const finish = () => {
    if (ended) return; ended = true;
    strip.style.transition = "none"; strip.style.transform = `translateX(${finalX}px)`;
    strip.children[RFIN].classList.add("win"); Snd.thunk(0);
    setTimeout(done, skipReel ? 120 : 380);
  };
  (function tick() {
    if (ended || !rolling) return;
    if (skipReel || performance.now() - t0 >= ROLL_MS) return finish();
    const x = new DOMMatrix(getComputedStyle(strip).transform).m41, idx = Math.floor((startX - x + RCARD / 2) / RCARD);
    if (idx !== last) { last = idx; Snd.tick(idx); }   // щелчок на каждую карточку под маркером
    requestAnimationFrame(tick);
  })();
}
function playReel(r, done) {
  const cells = [...$("plateBox").querySelectorAll(".c")];
  const finals = r.country ? cells.map(cell => cell.textContent) : [r.l1, r.d[0], r.d[1], r.d[2], r.l23[0], r.l23[1], r.reg];
  const isDigit = i => i >= 1 && i <= 3;
  const stops = cells.map((_, i) => 300 + i * 160 + (r.tier >= 3 && i >= 4 ? (i - 3) * 300 : 0) + (r.tier >= 4 && i === 6 ? 500 : 0));
  const t0 = performance.now(); let stopped = 0, n = 0;
  (function frame() {
    if (!rolling) return;
    const t = performance.now() - t0; n++;
    cells.forEach((c, i) => {
      if (c.dataset.s) return;
      if (skipReel || t >= stops[i]) { c.textContent = finals[i]; c.dataset.s = 1; c.classList.add("stop"); Snd.thunk(stopped++); }
      else if (r.country) c.textContent = c.dataset.reel === "region" ? pick(foreignRegions(r.country))
        : c.dataset.reel === "digit" ? String(rnd(10)) : pick(FOREIGN_LETTERS);
      else c.textContent = i === 6 ? pick([...NORMAL_REG, ...ELITE_REG]) : isDigit(i) ? String(rnd(10)) : pick(LETTERS);
    });
    if (stopped < cells.length) {
      if (n % 2 === 0) Snd.tick(n);
      if (r.tier >= 3 && stopped >= 3 && n % 3 === 0) Snd.drum();
      setTimeout(frame, 50);
    } else setTimeout(done, r.tier >= 3 ? 450 : 220);
  })();
}
$("stage").addEventListener("click", () => { if (rolling) skipReel = true; });
$("plateBox").addEventListener("click", () => { if (!rolling && lastRevealed) showInfo(lastRevealed.id); });

function reveal(r) {
  rolling = false; markFound(r); S.tc[r.tier]++; lastRevealed = r;
  const st = $("stage"); st.classList.remove("rolling");
  setStage(plateHTML(r, "pop"), r.tier, TIERS[r.tier].name, plateNote(r), r.tier >= 1 ? r.tier : 0);
  const rect = $("plateBox").getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  const col = TIERS[r.tier].color;
  if (r.tier < 3) Snd.win(r.tier);
  if (r.tier === 1) { fx.burst(cx, cy, 24, [col, "#fff"]); vignette(col); }
  if (r.tier === 2) { fx.burst(cx, cy, 45, [col, "#fff", "#e0c8ff"], { speed: 280 }); vignette(col); shake($("app")); buzz(60); }
  if (r.tier >= 3) jackpot(r);                      // блатной и легенда — отдельная кинематографичная сцена
  S.pity = r.tier >= 3 ? 0 : S.pity;
  addXp(XP_TIER[r.tier]);
  updatePity();
  if (r.gift) { $("note").textContent = L("🎁 Подарок новичку! {0}", plateNote(r)); toast(L("🎁 Подарок новичку — повезло!")); }
  if (r.tier <= S.set.auto && !isLocked(r)) {       // авто-продажа по порогу (номер из «Ищу» — никогда)
    const v = sellVal(r); gain(v); S.sold++;
    $("note").textContent = L("{0} — продан за {1}", plateNote(r), fmt(v));
    fx.fly(cx, cy, 4); Snd.sell();
  } else {
    pending = r; S.pend = r; save();                  // номер «на столе» сохраняется: закрыли игру / ушли в чат — он не пропадёт
    $("btnSell").textContent = L("Продать (+{0})", fmt(sellVal(r)));
    $("resolveRow").style.display = "flex";
  }
  checkAch(); renderPacks(); save();
}
function keepPlate(p) {   // кладём в гараж; если полон — сначала сливаем тройку, иначе вытесняем самый дешёвый
  { const held = heldKeys(p); if (held.has(plateKey(p))) reissue(p, held); }
  if (S.plates.length >= slots()) { const t = mergeTiers()[0]; if (t != null) { const m = mergeTake(t); toast(L("Гараж полон: слито {2} × «{0}» → «{1}»", TIERS[t].name, TIERS[m.tier].name, MERGE_NEED[t])); } }
  if (S.plates.length < slots()) { S.plates.push(p); return "kept"; }
  const free = S.plates.filter(x => !isLocked(x)), worst = free.length ? free.reduce((a, b) => a.val <= b.val ? a : b) : null;
  if (isLocked(p) && !worst) { S.plates.push(p); toast(L("🔒 Гараж переполнен запертыми номерами — купи места в улучшениях")); return "kept"; }
  if (worst && (worst.val < p.val || isLocked(p))) { S.plates = S.plates.filter(x => x.id !== worst.id); gain(sellVal(worst)); S.sold++; S.plates.push(p); toast(L("Гараж полон: продан самый дешёвый номер")); return "swapped"; }
  gain(sellVal(p)); S.sold++; toast(L("Гараж полон: номер продан. Купи места в улучшениях!")); return "sold";
}
function resolvePending(sell) {
  if (!pending) return;
  const p = pending; pending = null; S.pend = null; $("resolveRow").style.display = "none";
  const rect = $("plateBox").getBoundingClientRect();
  if (sell) { gain(sellVal(p)); S.sold++; fx.fly(rect.left + rect.width / 2, rect.top + 30, 6); Snd.sell(); }
  else { keepPlate(p); Snd.keep(); }
  renderPacks(); checkAch(); save();
}

// ===================== СЛИЯНИЕ: несколько номеров одной редкости → 1 номер редкостью выше =====================
// Так любой выпавший номер — шаг вперёд: три обычных дают красивый, три красивых — редкий и т.д. до суперлегенды.
// 🔒 запертые номера (и закреплённые в профиле) не сливаются, не продаются пачкой, не отдаются в заказы и тюнинг
const isLocked = p => !!(p && (p.lock || (S.prof && S.prof.pins.includes(p.id))));
const freeOf = t => S.plates.filter(p => p.tier === t && !isLocked(p));
const tierCount = t => freeOf(t).length + (pending && pending.tier === t && !isLocked(pending) ? 1 : 0);
const mergeTiers = () => { const r = []; for (let t = 0; t < TOP; t++) if (freeOf(t).length >= MERGE_NEED[t]) r.push(t); return r; };
function mergeTake(t) {                                 // без анимации: убрать три номера, положить новый
  const src = freeOf(t).sort((a, b) => a.id - b.id).slice(0, MERGE_NEED[t]), ids = src.map(p => p.id);
  S.plates = S.plates.filter(p => !ids.includes(p.id));
  const same = src[0].country || "ru";
  const country = src.every(p => (p.country || "ru") === same) ? same : S.set.plateCountry;
  const r = makePlate(t + 1, country); r.merged = true;
  S.plates.push(r); markFound(r); S.merges++; S.mergeBest = Math.max(S.mergeBest, r.tier); addXp(XP_TIER[r.tier]);
  if (S.merges === 1) Platform.track("merge_first");
  return { r, src, tier: r.tier };
}
function doMerge(t) {
  if (rolling || forging) return;
  if (pending) resolvePending(false);
  if (freeOf(t).length < MERGE_NEED[t]) { Snd.err(); return toast(L("Не хватает номеров без замка 🔒")); }
  const { r, src } = mergeTake(t), col = TIERS[r.tier].color;
  Snd.rise(0.9); buzz(30);
  openModal(`<h2 style="color:${col}">${L("⚡ Слияние!")}</h2>
    <div class="merge-anim">${src.map((p, i) => `<div class="mg mg${i}">${plateHTML(p, "small")}</div>`).join("")}<div class="mg-flash" style="--mc:${col}"></div>
    <div class="mg-res">${plateHTML(r, "")}</div></div>
    <p class="mg-txt" style="color:${col}"><b>${TIERS[r.tier].name}</b> · ${L("стоимость {0} 💰 (было {1})", fmt(r.val), fmt(TIERS[t].val * MERGE_NEED[t]))}<br><small>${plateNote(r)}</small></p>
    <button class="btn green" data-act="closeModal">${L("Класс!")}</button>`, true);
  setTimeout(() => {
    modalLocked = false; Snd.boom(); Snd.win(Math.min(r.tier, 4)); vignette(col); shake($("mbox"));
    fx.burst(innerWidth / 2, innerHeight / 2, 30 + r.tier * 15, [col, "#fff"], { speed: 300 });
    if (r.tier >= 3) { closeModal(); jackpot(r); }
  }, 900);
  renderPacks(); if (tab === "garage") renderGarage(); renderHeader(); checkAch(); save();
}
function renderMergeBar() {                             // под табло: прогресс слияния и кнопка «Слить»
  const el = $("mergeBar"); if (!el) return;
  const ready = []; for (let t = 0; t < TOP; t++) if (tierCount(t) >= MERGE_NEED[t]) ready.push(t);   // с учётом номера на табло
  let h = "";
  if (ready.length) {
    const t = ready[0];
    h = `<button class="btn mergebtn ready" data-act="merge" data-t="${t}">${L("⚡ Слить {2} × «{0}» → «{1}»", TIERS[t].name, TIERS[t + 1].name, MERGE_NEED[t])}</button>`;
  } else if (S.drawn) {
    const t = pending ? Math.min(pending.tier, TOP - 1) : 0, need = MERGE_NEED[t], n = Math.min(tierCount(t), need);
    const dots = Array.from({ length: need }, (_, i) => `<i class="${i < n ? "on" : ""}" style="--mc:${TIERS[t].color}"></i>`).join("");
    h = `<div class="mergeinfo"><span class="mdots">${dots}</span><span>${L("Собери {2} × «{0}» в гараже → получишь «{1}»", TIERS[t].name, TIERS[t + 1].name, need)}</span></div>`;
  }
  el.style.display = h ? "" : "none";
  if (el._h !== h) { el._h = h; el.innerHTML = h; }    // без лишней перерисовки, чтобы не терять нажатия
}
const PLATE_BATCH_COUNTS = [2, 5, 10];
const batchPackPrice = (id, count, unit = packPrice(id)) => Math.round(unit * (id === "basic" && count === 10 ? 9.5 : count));
let skipPlateBatch = null, plateBatchState = null;
function buyMany(id, count) {
  const pack = PACKS[id];
  if (rolling || !pack || !PLATE_BATCH_COUNTS.includes(count)) return;
  if (S.lvl < pack.lvl) return toast(L("Откроется на уровне {0}", pack.lvl));
  if (!hasRoomForPlates(count)) return;
  const c = batchPackPrice(id, count);
  if (S.coins < c) { Snd.err(); return toast(L("Нужно {0}", fmt(c))); }
  ac(); Mus.start();
  if (pending) resolvePending(false);
  rolling = true;
  S.coins -= c; S.bought += count; addXp(pack.xp * count);
  const country = S.set.plateCountry;
  const res = [];
  drawBatch = res;
  try {
    for (let i = 0; i < count; i++) {
      const guaranteed = id === "basic" && count === 10 && i === count - 1 && res.every(r => r.tier === 0);
      res.push(drawPlate(id, guaranteed ? 1 : 0, country));
    }
  } finally { drawBatch = []; }
  const batch = { name: pack.name, entries: [], soldSum: 0, ready: false };
  let best = 0;
  for (const r of res) {
    markFound(r); S.tc[r.tier]++; best = Math.max(best, r.tier); addXp(XP_TIER[r.tier]);
    let status = "", soldFor = 0;
    if (r.tier <= S.set.auto && !isLocked(r)) {
      soldFor = sellVal(r); gain(soldFor); S.sold++; batch.soldSum += soldFor; status = "sold";
    } else keepPlate(r);
    batch.entries.push({ plate: r, status, soldFor });
  }
  if (best >= 3) S.pity = 0;
  plateBatchState = batch;
  updatePity(); renderPacks(); checkAch(); save();
  spinPlateBatch(res, pack.name, () => {
    if (plateBatchState !== batch) return;
    batch.ready = true;
    celebrateLegend(best);
    Snd.win(best);
    if (best >= 2) { fx.confetti(60 + best * 20); vignette(TIERS[best].color); }
    showPlateBatch(batch.name, L("Номера выпали · {0}", count),
      batch.entries.map((entry, i) => plateBatchTile(entry.plate, plateBatchActions(entry), i)).join(""),
      `<p class="plate-batch-summary" id="plateBatchSummary" role="status">${plateBatchSummary(batch)}</p>
        <button type="button" class="btn green" data-act="closeModal">${L("Готово · остальные в гараж")}</button>`);
  });
}
function plateBatchSummary(batch) {
  const sold = batch.entries.filter(entry => entry.status === "sold").length;
  return L("Продано: {0} шт. (+{1}) · В гараж: {2}", sold, fmt(batch.soldSum), batch.entries.length - sold);
}
function plateBatchActions({plate, status, soldFor}) {
  if (status) {
    const sold = status === "sold";
    return `<span class="plate-batch-status ${status}"><i aria-hidden="true">${sold ? "↑" : "✓"}</i>${L(sold ? "Продано" : "В гараже")}${sold ? ` <b>+${fmt(soldFor)} 💰</b>` : ""}</span>`;
  }
  const quote = sellVal(plate);
  return `<button type="button" class="btn green sm" data-act="plateBatchKeep" data-id="${plate.id}">${L("В гараж")}</button>
    <button type="button" class="btn alt sm plate-batch-sell" data-act="plateBatchSell" data-id="${plate.id}" data-quote="${quote}">${L("Продать за {0}", fmt(quote))}</button>`;
}
function decidePlateBatch(id, button, sell) {
  const batch = plateBatchState;
  const entry = batch?.ready && batch.entries.find(item => item.plate.id === id);
  if (!entry || entry.status) return;
  const actions = button.closest(".plate-batch-actions");
  if (sell) {
    const plate = S.plates.find(p => p.id === id);
    if (!plate) return;
    const price = sellVal(plate);
    if (price !== +button.dataset.quote) {
      button.dataset.quote = price;
      button.textContent = L("Продать за {0}", fmt(price));
      toast(L("Цена изменилась"));
      return;
    }
    S.plates = S.plates.filter(p => p.id !== id);
    gain(price); S.sold++; batch.soldSum += price; Snd.sell();
    entry.status = "sold";
    entry.soldFor = price;
    save(); renderHeader();
  } else {
    entry.status = "kept";
    Snd.keep();
  }
  if (actions) {
    actions.innerHTML = plateBatchActions(entry);
    actions.closest(".plate-batch-tile").classList.add("plate-batch-decided");
  }
  $("plateBatchSummary").textContent = plateBatchSummary(batch);
  $("mbox").querySelector("footer button")?.focus({ preventScroll: true });
}
function plateBatchTile(plate, actions = "", index = 0) {
  const tier = TIERS[plate.tier];
  const reveal = actions ? `;--batch-enter:${index * 24}ms` : "";
  return `<div class="plate-batch-tile${actions && plate.tier >= 3 ? " plate-batch-prize" : ""}" style="--batch-color:${tier.color}${reveal}">
    ${plateHTML({ ...plate, tier: 0 }, "mini")}<small>${tier.name}</small>${actions ? `<div class="plate-batch-actions">${actions}</div>` : ""}</div>`;
}
function showPlateBatch(name, title, cards, footer, spinning = false) {
  const box = $("mbox");
  const live = !spinning && !$("modal").classList.contains("hidden") && box.querySelector(".plate-batch-spinning");
  if (live) {
    live.classList.replace("plate-batch-spinning", "plate-batch-results");
    live.querySelector("h2").textContent = title;
    live.querySelector(".plate-batch-grid").innerHTML = cards;
    live.querySelector("footer").innerHTML = footer;
  } else {
    openModal(`<section class="plate-batch ${spinning ? "plate-batch-spinning" : "plate-batch-results"}" aria-labelledby="plateBatchTitle">
      <header><h2 id="plateBatchTitle">${title}</h2><small>${name}</small></header>
      <div class="plate-batch-grid">${cards}</div><footer>${footer}</footer>
    </section>`, true);
    box.scrollTop = 0;
  }
  box.querySelector(".plate-batch footer button").focus({ preventScroll: true });
}
function spinPlateBatch(plates, name, done) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) {
    done();
    return;
  }
  const winIndex = 12, lead = 160, duration = 2580, landing = .85;
  const landAt = lead + duration * landing;
  const reels = plates.map((win, index) => {
    const tiles = Array.from({ length: 16 }, (_, i) => {
      if (i === winIndex) return plateBatchTile(win);
      const tier = pick([0, 0, 0, 1, 1, 2, 2, 3, 4, 5]);
      const preview = win.country ? foreignCombination(win.country, tier) : build(tier);
      return plateBatchTile({ ...preview, tier });
    });
    return `<div class="plate-batch-reel" aria-hidden="true" style="--batch-enter:${index * 12}ms;--batch-land:${landAt}ms;--batch-color:${TIERS[win.tier].color}">
      <div class="plate-batch-strip">${tiles.join("")}</div><i class="plate-batch-light"></i></div>`;
  });
  showPlateBatch(name, L("Открываем {0} бланков", plates.length), reels.join(""),
    `<button type="button" class="btn alt" data-act="skipPlateBatch">${L("Пропустить ⏩")}</button>`, true);
  Snd.whoosh();
  const scene = $("mbox").querySelector(".plate-batch-spinning");
  scene.style.setProperty("--batch-duration", `${lead + duration}ms`);
  const strips = [...scene.querySelectorAll(".plate-batch-strip")];
  const stops = strips.map(strip => {
    const tile = strip.children[winIndex];
    return strip.parentElement.clientWidth / 2 - tile.offsetLeft - tile.offsetWidth / 2;
  });
  const animations = strips.map((strip, i) => {
    const target = stops[i], stop = `translateX(${target}px)`;
    return strip.animate([
      { transform: "translateX(0)", easing: "cubic-bezier(.1,.64,.14,1)" },
      { transform: `translateX(${target - 5}px)`, offset: landing, easing: "ease-out" },
      { transform: stop, offset: .93 }, { transform: stop }
    ], { duration, delay: lead, fill: "both" });
  });
  const skip = () => animations.forEach(animation => animation.finish());
  skipPlateBatch = skip;
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (skipPlateBatch === skip) skipPlateBatch = null;
    done();
  });
}

// ===================== КИНО-СЦЕНЫ: джекпот, переезд, уровень, достижения =====================
// рулетка (для номеров) → удар → заголовок → иконка/номер переворачивается → барабан цифр останавливается → «Забрать»
let jpState = null;
const cinemaQueue = [];
function tierChanceText(r) {
  if (!r.pack || !PACKS[r.pack]) return "";
  const pc = plateDropOdds(r.pack, !!r.country).tiers[r.tier];
  return pc > 0 ? L("Шанс выпадения: {0}% — в среднем 1 из {1}", pctStr(pc), fmt(Math.round(100 / pc))) : "";
}
function jackpot(r, opts = {}) {                         // выпал блатной, легенда или суперлегенда: праздничная сцена (рулетка уже была при покупке)
  const t = r.tier, legend = t >= 4, sup = t === 5;
  celebrateLegend(t);
  cinema({
    color: TIERS[t].color, big: legend, bg: sup ? "#06243a" : undefined, cls: sup ? "super" : "",
    top: r.sk ? L("Особый номер…") : sup ? L("Такого не бывает…") : legend ? L("Что-то невероятное…") : L("Что же там внутри…"),
    title: r.sk ? L("{0}!", SPECIAL[r.sk].n.toUpperCase()) : sup ? L("СУПЕРЛЕГЕНДА!") : legend ? L("ЛЕГЕНДА!") : L("БЛАТНОЙ!"),
    plate: plateHTML(r, ""), value: r.val, valueLabel: L("СТОИМОСТЬ"), valueIcon: "💰",
    x: L("в {0} раз дороже обычного номера", fmt(Math.round(r.val / TIERS[0].val))), sub: r.sk ? L("{0} Особые номера выпадают примерно 1 раз из {1} бланков", SPECIAL[r.sk].ico, fmt(Math.round(1 / Math.max(1e-6, specChance(r.pack || "basic"))))) : tierChanceText(r), then: opts.then,
    share: Platform.canShare ? r : null                  // Telegram: «похвастаться» прямо с праздничного экрана
  });
}
function celebrateLegend(tier) {
  if (tier < 4) return;
  Platform.happytime();
  Platform.track(tier === 5 ? "superlegend" : "legend");
  if (window.BgCity) BgCity.event("legend");
}
function enqueueCinema(cfg) { cinemaQueue.push(cfg); }   // сцена покажется, когда игрок не занят (нет анимаций, окон, мини-игры)
setInterval(() => {
  if (!cinemaQueue.length || jpState || rolling || forging || miniRun || !$("modal").classList.contains("hidden")) return;
  cinema(cinemaQueue.shift());
}, 600);
function cinema(cfg) {
  if (jpState) jpState.close(true);
  const col = cfg.color, big = !!cfg.big, el = $("jp");
  const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let finished = false, fw = null;
  el.className = (big ? "legend " : "") + (cfg.cls || ""); el.style.setProperty("--jc", col); el.style.setProperty("--jbg", cfg.bg || (big ? "#4a0f2a" : "#2a1740"));
  // рулетка редкостей: на финальной позиции — наш тир, «почти выигрыш» срабатывает ~через раз, чтобы не казался шаблоном
  const FIN = 38, WCARD = 112, cards = []; let stripHTML = "";
  if (cfg.roulette != null) {
    const t = cfg.roulette;
    for (let i = 0; i < 46; i++) { const k = Math.random(); cards.push(k < 0.45 ? 0 : k < 0.72 ? 1 : k < 0.9 ? 2 : k < 0.98 ? 3 : 4); }
    cards[FIN] = t;
    if (Math.random() < 0.45) {
      const side = Math.random() < 0.5 ? FIN + 1 : FIN - 1;
      cards[side] = t >= 4 ? 3 : 4;
    }
    stripHTML = `<div class="jp-strip-wrap" id="jpWrap"><div class="jp-mark"></div><div class="jp-strip" id="jpStrip">${cards.map(c => `<div class="jp-card" style="--cc:${TIERS[c].color}">${TIERS[c].name}</div>`).join("")}</div></div>`;
  }
  let li = 0;                                          // буквы влетают по одной; слова не рвутся, длинное название переносится по словам
  const title = String(cfg.title).split(" ").map(w => `<b class="jw">${w.split("").map(c => `<span style="animation-delay:${li++ * 0.07}s">${c}</span>`).join("")}</b>`).join(" ");
  let odoHTML = "";
  if (cfg.value) {
    const s = String(Math.floor(cfg.value));
    [...s].forEach((d, i) => { odoHTML += `<div class="odo-col"><div class="odo-strip" data-d="${d}" data-i="${i}"></div></div>`; if ((s.length - i - 1) % 3 === 0 && i < s.length - 1) odoHTML += `<div class="odo-sep"></div>`; });
  }
  el.innerHTML = `<div class="jp-rays"></div><div class="jp-flash" id="jpFlash"></div>
    <div class="jp-top" id="jpTop">${cfg.top || ""}</div>${stripHTML}
    <div class="jp-title" id="jpTitle">${title}</div>
    <div class="jp-plate" id="jpPlate">${cfg.plate || `<div class="jp-icon">${cfg.icon || "⭐"}</div>`}</div>
    <div class="jp-pricebox" id="jpPrice">${cfg.value ? `<div class="jp-lbl">${cfg.valueLabel || ""}</div><div class="odo" id="odo">${odoHTML}<span class="odo-c">${cfg.valueIcon || "💰"}</span></div>` : ""}<div class="jp-x" id="jpX"></div></div>
    <div class="jp-sub" id="jpSub">${cfg.sub || ""}</div>
    <button class="btn" id="jpBtn">${L("Забрать")}</button>${cfg.share ? `<button class="btn alt" id="jpShare">${L("📤 Похвастаться другу")}</button>` : ""}`;
  el.classList.remove("hidden"); void el.offsetWidth; el.classList.add("on");

  const wrap = $("jpWrap"), strip = $("jpStrip");
  const stripT = wrap ? (big ? 4800 : 3400) : 0, T1 = (wrap ? stripT + 450 : 1000);
  if (wrap) {
    const startX = wrap.offsetWidth / 2 - WCARD / 2;
    strip.style.transform = `translateX(${startX}px)`;
    const finalX = startX - (FIN * WCARD + (Math.random() - 0.5) * 40);
    later(() => { strip.style.transition = `transform ${stripT}ms cubic-bezier(.08,.6,.05,1)`; strip.style.transform = `translateX(${finalX}px)`; }, 120);
    const N = big ? 46 : 36;
    for (let i = 1; i <= N; i++) later(() => Snd.tick(i), 120 + stripT * (1 - Math.pow(1 - i / (N + 3), 0.5)));
    if (big) for (let i = 0; i < 7; i++) later(() => Snd.drum(), 1500 + i * 520);
  } else for (let i = 0; i < 5; i++) later(() => Snd.drum(), 100 + i * 170);
  Snd.rise(T1 / 1000);

  later(() => {                                                    // удар
    $("jpFlash").classList.add("go"); Snd.boom(); shake($("app"), big); vignette(col); buzz(big ? [120, 60, 240] : [120]);
    if (wrap) wrap.classList.add("gone"); $("jpTop").style.opacity = 0;
    $("jpTitle").classList.add("on"); Snd.win(big ? 4 : 3);
    fx.confetti(cfg.confetti || (big ? 170 : 90)); fx.burst(innerWidth / 2, innerHeight * 0.3, 70, [col, "#fff", "#ffe08a"], { speed: 380 });
    if (cfg.coinRain !== false) fx.coinRain(big ? 80 : 35);
    if (big) { fx.fireworks(8); fw = setInterval(() => fx.firework(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.12 + Math.random() * 0.35)), 1100); }
  }, T1);
  later(() => { $("jpPlate").classList.add("on"); Snd.whoosh(); }, T1 + 800);
  later(() => runOdo(), T1 + 1700);

  const cols = () => [...el.querySelectorAll(".odo-strip")];
  function prepOdo() {                                              // лента 0-9 повторяется несколько кругов, останов на нужной цифре
    cols().forEach((s, i) => {
      const fin = +s.dataset.d, cyc = 3 + i, n = cyc * 10 + fin + 1; let h = "";
      for (let k = 0; k < n; k++) h += `<span>${k % 10}</span>`;
      s.innerHTML = h; s.dataset.idx = n - 1; s.style.transition = "none"; s.style.transform = "translateY(0)";
    });
  }
  prepOdo();
  function runOdo() {
    $("jpPrice").classList.add("on"); void el.offsetWidth;
    const cs = cols();
    cs.forEach((s, i) => {
      const dur = 1500 + i * 450;
      s.style.transition = `transform ${dur}ms cubic-bezier(.12,.7,.08,1)`; s.style.transform = `translateY(calc(${-s.dataset.idx} * 1.1em))`;
      later(() => Snd.thunk(i), dur);
      for (let k = 1; k <= 10; k++) later(() => Snd.tick(k + i), dur * k / 11);
    });
    later(() => revealRest(), cs.length ? 1500 + (cs.length - 1) * 450 + 200 : 400);
  }
  function revealRest() {
    if (finished) return; finished = true;
    $("jpPrice").classList.add("on");
    if (cfg.x) $("jpX").textContent = cfg.x;
    $("jpSub").classList.add("on"); $("jpBtn").classList.add("on"); if ($("jpShare")) $("jpShare").classList.add("on");
    fx.fly(innerWidth / 2, innerHeight * 0.55, big ? 24 : 12); Snd.level();
  }
  function skip() {                                                  // тап: сразу финальная картинка
    timers.forEach(clearTimeout); timers.length = 0; if (finished) return;
    if (wrap) { wrap.classList.add("gone"); strip.style.transition = "none"; } $("jpTop").style.opacity = 0;
    $("jpTitle").classList.add("on", "instant"); $("jpPlate").classList.add("on", "instant"); $("jpPrice").classList.add("on");
    cols().forEach(s => { s.style.transition = "none"; s.style.transform = `translateY(calc(${-s.dataset.idx} * 1.1em))`; });
    revealRest();
  }
  function close(silent) {
    timers.forEach(clearTimeout); if (fw) clearInterval(fw);
    el.classList.remove("on"); el.classList.add("hidden"); el.innerHTML = ""; jpState = null;
    if (!silent && cfg.then) cfg.then();
  }
  jpState = { close };
  el.onclick = e => { if (e.target.id === "jpShare") brag(cfg.share); else if (e.target.id === "jpBtn" || (finished && e.target === el)) close(); else skip(); };
}

// ===================== ВЕРХНЯЯ ПАНЕЛЬ =====================
function renderPills() {
  let h = "";
  if (tgSubActive) h += `<span class="pill ev">✈️ ${L("ТГК +10% к доходу")}</span>`;
  if (evOn()) h += `<span class="pill ev">🎉 ${escapeHTML(EV.text || L("Событие"))}: ${evText()} · ${mmss(EV.until * 1000 - Date.now())}</span>`;
  const buffLeft = garageBuffUntil() - Date.now();
  if (buffLeft > 0) h += `<span class="pill buff">${adBoostOn() ? L("🔥 Доход ×2 · {0}", mmss(buffLeft)) : L("🔥 Ажиотаж ×2 · {0}", mmss(buffLeft))}</span>`;
  const m = S.market;
  if (m && Date.now() < m.until) {
    const nm = m.kind === "tier" ? L("{0} номера", TIERS[m.key].name) : L("серия «{0}»", m.key);
    h += `<span class="pill mkt">${L("📈 В тренде: {0} ×{1} · {2}", nm, m.mult, mmss(m.until - Date.now()))}</span>`;
  }
  $("pills").innerHTML = h;
}
function renderHeader() {
  $("lvlnum").textContent = L("Ур. {0}", S.lvl);
  $("xpbar").style.width = (S.xp / xpNeed(S.lvl) * 100) + "%";
  $("ptsLabel").textContent = (S.title ? "🏷 " + L(S.title) + " " : "") + (S.pts ? "⭐ " + S.pts : "");
  $("inc").textContent = L("+{0}/30 сек", fmt(income() * PAY_SEC));
  const bb = $("btnBuff"), left = S.buffUntil - Date.now();
  if (bb) { bb.disabled = left > 0; bb.textContent = left > 0 ? L("🔥 Доход ×2 · {0}", mmss(left)) : L("🔥 Доход ×2 на 5 мин (📺 реклама)"); }
  const ab = $("btnAd"), aleft = S.adNext - Date.now();     // бонус за рекламу — не чаще раза в AD_GAP
  if (ab) { ab.disabled = aleft > 0; ab.textContent = aleft > 0 ? L("🎁 Бонус · {0}", mmss(aleft)) : L("🎁 +{0} (📺 реклама)", fmt(adReward())); }
}

// ===================== ВКЛАДКА «НОМЕРА»: паки, шансы =====================
function plateDropOdds(packId, foreign) {
  const weights = packWeights(packId), total = weights.reduce((sum, weight) => sum + weight, 0);
  const special = S.drawn >= 10 ? specChance(packId) : 0;
  return {
    tiers: weights.map((weight, tier) => 100 * (weight / total * (1 - special) + (foreign && tier === 4 ? special : 0))),
    special: foreign ? 0 : special * 100
  };
}
function plateOddsChart({tiers, special}) {
  const rows = TIERS.map(({name, color}, i) => ({name, color, chance: tiers[i]}));
  if (special) rows.push({name: L("Особые"), color: "#f5a4d6", chance: special});
  return `<div class="plate-odds-chart">
    <div class="plate-odds-scale" aria-hidden="true">${[0, 25, 50, 75, 100].map(n => `<span>${n}%</span>`).join("")}</div>
    <ul class="plate-odds-rows">${rows.map(({name, color, chance}) =>
      `<li style="--odds-color:${color};--odds-width:${chance}%">
        <span class="plate-odds-name">${name}</span><div class="plate-odds-track" aria-hidden="true"><i></i></div>
        <strong>${chance.toLocaleString(I18N.loc, { maximumFractionDigits: chance >= 1 ? 1 : 3 })}%</strong>
      </li>`
    ).join("")}</ul>
  </div>`;
}
function renderPacks() {
  renderPlateCountry();
  const primary = $("primaryPack");
  const foreign = S.set.plateCountry !== "ru";
  const currentOdds = plateDropOdds("basic", foreign);
  let h = "", primaryHTML = "";
  for (const id in PACKS) {
    const P = PACKS[id], locked = S.lvl < P.lvl, c = packPrice(id);
    const odds = id === "basic" ? currentOdds : plateDropOdds(id, foreign);
    const blat = odds.tiers.slice(3).reduce((sum, chance) => sum + chance, odds.special);
    const options = locked ? "" : `<div class="plate-pack-options">${PLATE_BATCH_COUNTS.map(count => {
      const cost = batchPackPrice(id, count, c);
      return `<button type="button" class="btn sm alt" data-act="buyBatch" data-pack="${id}" data-plate-count="${count}" data-cost="${cost}"><b>×${count}</b><small>${fmt(cost)} 💰</small></button>`;
    }).join("")}</div><small class="plate-space-note" data-plate-space hidden></small>`;
    const card = `<div class="pack plate-pack pack-${id} ${locked ? "locked" : ""}">
      <div class="plate-pack-head"><div class="pi" aria-hidden="true">${id === "ny" ? P.icon : '<span class="pack-plate-icon"></span>'}</div>
        <div class="pt"><b>${P.name}</b><small>${locked ? L("🔒 Откроется на уровне {0}", P.lvl) : L("Шанс блатного+: {0}%", blat.toFixed(blat < 10 ? 1 : 0))}${!locked && c > Math.round(P.price * blankMultiplier()) ? " · " + L("📈 цена растёт с доходом") : ""}</small></div>
        <div class="btns"><button type="button" class="btn sm ${id === "basic" && S.drawn === 0 ? "ready" : ""}" data-act="buy" data-pack="${id}" data-plate-count="1" data-cost="${c}" ${locked ? "disabled" : ""}>${fmt(c)} 💰</button></div>
      </div>${options}</div>`;
    if (id === "basic" && primary) primaryHTML = card;
    else h += card;
  }
  if (!$("plateChances")) h += `<button class="btn sm alt catbtn" data-act="catalog">${L("📊 Каталог шансов — какие номера и как часто")}</button>`;
  if (primary) primary.innerHTML = primaryHTML;
  $("packs").innerHTML = h; refreshDisabled();
  const chart = plateOddsChart(currentOdds);
  if ($("odds")._html !== chart) { $("odds").innerHTML = chart; $("odds")._html = chart; }
  $("btnTaxi").textContent = L("🚕 Таксовать +{0}", fmt(taxiTap()));
  syncAdButtons(); renderMergeBar();
}
// кнопки рекламы прячем, если площадка её не даёт (блокировщик, пробный запуск) — пустых кнопок быть не должно
function syncAdButtons() {
  const ad = $("btnAd"), buff = $("btnBuff");
  if (ad) ad.style.display = Platform.adsOK ? "" : "none";
  const shopReady = Platform.canPay && S.tut === -1;
  $("btnFeaturedShop").hidden = !shopReady || !hasFeaturedShop();
  $("btnShop").style.display = shopReady && !hasFeaturedShop() ? "" : "none";
  $("btnShop").textContent = shopIco() + " " + L("Магазин");
  renderStarterOffer();
  if (buff) buff.style.display = Platform.adsOK && S.lvl >= 3 && S.plates.length ? "" : "none";   // доход ×2 имеет смысл, когда гараж уже приносит деньги
}
// вкладки открываются по мере роста, чтобы новичок не тонул в кнопках
function syncNav() { const b = document.querySelector('nav button[data-tab="orders"]'); if (b) b.classList.toggle("hidden", !ordersOpen()); }
function refreshDisabled() {
  const free = freePlateSlots();
  document.querySelectorAll("[data-cost]").forEach(button => {
    const pack = button.dataset.pack && PACKS[button.dataset.pack], count = Number(button.dataset.plateCount);
    const locked = pack && S.lvl < pack.lvl, noRoom = !locked && count > free;
    button.disabled = !!(locked || noRoom || S.coins < +button.dataset.cost);
    if (count) {
      button.classList.toggle("no-plate-space", noRoom);
      button.title = noRoom ? L("Свободно мест: {0}. Для открытия нужно: {1}.", free, count) : "";
    }
  });
  document.querySelectorAll("[data-plate-space]").forEach(note => {
    note.hidden = free >= PLATE_BATCH_COUNTS.at(-1);
    const text = L("Свободно мест: {0}", free);
    if (note.textContent !== text) note.textContent = text;
  });
}

// ===================== ТАКСИ =====================
let taxiCombo = 0, taxiLast = 0;
function taxi(e) {
  ac(); Mus.start();
  const now = performance.now(); taxiCombo = now - taxiLast < 500 ? Math.min(taxiCombo + 1, 12) : 0; taxiLast = now;
  let v = taxiTap(), crit = Math.random() < taxiCriticalChance(); if (crit) v *= taxiCriticalMultiplier();
  v = Math.round(v); gain(v); S.taxis++;
  const x = e && e.clientX ? e.clientX : innerWidth / 2, y = e && e.clientY ? e.clientY : innerHeight - 160;
  floatText(x - 10, y - 20, (crit ? "💥 " : "+") + fmt(v), crit ? "#ff3d71" : "#ffd23f");
  fx.burst(x, y, crit ? 24 : 4, ["#ffd23f", "#fff"], { speed: crit ? 260 : 120, life: 0.5, type: "coin" });
  crit ? (Snd.crit(), vignette("#ffd23f"), buzz(40)) : Snd.taxi(taxiCombo);
}

// ===================== ГАРАЖ =====================
// поиск/фильтр/сортировка гаража и выбор нескольких номеров (состояние не сохраняется — это просто вид)
let gQ = "", gTier = "all", gSort = "val", gSel = null;
const normQ = s => String(s || "").toUpperCase().replace(/\s/g, "").replace(/RUS$/, "").replace(/[ABEKMHOPCTYX]/g, c => LAT2CYR[c]);
function garageFiltered() {
  const q = normQ(gQ), mask = /[*?]/.test(q) ? parseMask(q) : null;
  const search = q.replace(/-/g, "");
  const ok = p => (gTier === "all" || (gTier === "lock" ? isLocked(p) : gTier === "combo" ? isCombo(p) : gTier === "spec" ? !!p.sk : gTier === p.country || p.tier === +gTier))
    && (!search || (mask ? !p.country && maskMatch(mask, p) : normQ(plateStr(p)).replace(/-/g, "").includes(search)));
  const sorts = { val: (a, b) => b.val - a.val || b.id - a.id, cheap: (a, b) => a.val - b.val || a.id - b.id, new: (a, b) => b.id - a.id, old: (a, b) => a.id - b.id, reg: (a, b) => +a.reg - +b.reg || b.val - a.val };
  return S.plates.filter(ok).sort(sorts[gSort] || sorts.val);
}
function renderGarageList() {
  const el = $("glist"); if (!el) return;
  const list = garageFiltered(), cnt = $("gcount"); if (cnt) cnt.textContent = list.length === S.plates.length ? "" : L("найдено: {0}", list.length);
  let h = "";
  if (!S.plates.length) h = `<div class="hint">${L("Гараж пуст. Купи номер и нажми «В гараж» — номера приносят доход, даже когда тебя нет.")}</div>`;
  else if (!list.length) h = `<div class="hint">${L("Ничего не нашлось. Попробуй «777», «77», «АМР» или маску «А***АА» (звёздочка — любой символ)")}</div>`;
  list.slice(0, 150).forEach(p => {
    const mm = marketMult(p), sel = gSel && gSel.has(p.id);
    if (gSel) { h += `<div class="item pick ${sel ? "on" : ""}" data-act="gPick" data-id="${p.id}"><span class="gchk">${sel ? "✓" : ""}</span>${plateHTML(p, "small")}<div class="info"><b style="color:${TIERS[p.tier].color}">${TIERS[p.tier].name}</b>${isLocked(p) ? " 🔒" : ""}<br><small>${fmt(sellVal(p))} 💰</small></div></div>`; return; }
    h += `<div class="item"><span data-act="plateInfo" data-id="${p.id}" style="cursor:pointer">${plateHTML(p, "small")}</span><div class="info" data-act="plateInfo" data-id="${p.id}" style="cursor:pointer"><b style="color:${TIERS[p.tier].color}">${TIERS[p.tier].name}</b>${mm > 1 ? " 📈" : ""}${isCombo(p) ? " 🎯" : ""}${p.bought ? " 🏷" : ""} ℹ<br>${L("+{0}/30 сек", incStr(plateInc(p) * PAY_SEC))}<br><small>${L("нажми — история номера")}</small></div>
      <button class="lockbtn ${isLocked(p) ? "on" : ""}" data-act="lockPlate" data-id="${p.id}" title="${L("Замок: не сливать и не продавать")}">${isLocked(p) ? "🔒" : "🔓"}</button>
      ${isLocked(p) ? `<button class="sold-lock" disabled>${L("Под замком")}</button>` : `<button data-act="sellPlate" data-id="${p.id}">${L("Продать {0}", fmt(sellVal(p)))}</button>`}</div>`;
  });
  if (list.length > 150) h += `<div class="hint">${L("Показаны первые 150 — уточни поиск")}</div>`;
  el.innerHTML = h; renderGarageSelBar();
}
function renderGarageSelBar() {
  const el = $("gselbar"); if (!el) return;
  if (!gSel) { el.innerHTML = ""; el.style.display = "none"; return; }
  const ps = S.plates.filter(p => gSel.has(p.id)), sum = ps.filter(p => !isLocked(p)).reduce((a, p) => a + sellVal(p), 0);
  el.style.display = "";
  el.innerHTML = `<div class="gselinfo"><b>${L("Выбрано: {0}", ps.length)}</b>${sum ? ` · ${fmt(sum)} 💰` : ""}</div>
    <div class="gselbtns"><button class="btn sm alt" data-act="gSelAll">${L("Все найденные")}</button><button class="btn sm alt" data-act="gSelDo" data-do="lock" ${ps.length ? "" : "disabled"}>🔒</button><button class="btn sm alt" data-act="gSelDo" data-do="unlock" ${ps.length ? "" : "disabled"}>🔓</button>
    <button class="btn sm green" data-act="gSelDo" data-do="sell" ${sum ? "" : "disabled"}>${L("💰 Продать")}</button><button class="btn sm alt" data-act="gSelMode">✖</button></div>`;
}
function gSelDo(what) {
  if (!gSel) return; const ps = S.plates.filter(p => gSel.has(p.id));
  if (what === "lock") { ps.forEach(p => p.lock = true); toast(L("🔒 Под замком: {0}", ps.length)); }
  else if (what === "unlock") { const pinned = ps.filter(p => S.prof.pins.includes(p.id)).length; ps.forEach(p => { p.lock = false; delete p.wish; }); toast(L("🔓 Замок снят: {0}", ps.length) + (pinned ? " · " + L("закреплённые в профиле остаются защищены") : "")); }
  else if (what === "sell") {
    const sell = ps.filter(p => !isLocked(p)), sum = sell.reduce((a, p) => a + sellVal(p), 0), ids = new Set(sell.map(p => p.id));
    if (!sell.length) return toast(L("Все выбранные — под замком"));
    S.plates = S.plates.filter(p => !ids.has(p.id)); gain(sum); S.sold += sell.length; Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 12);
    toast(L("Продано {0} шт. на {1}", sell.length, fmt(sum)) + (ps.length > sell.length ? " · " + L("запертые не трогал") : "")); renderHeader();
  }
  gSel = null; save(); renderGarage(); renderMergeBar();
}
function renderGarage() {
  let h = `<h2>${L("🏠 Гараж")} <small>${L("{0}/{1} мест · доход {2}/30 сек", S.plates.length, slots(), fmt(income() * PAY_SEC))}</small></h2>
    <div class="chips"><small style="align-self:center">${L("Продать всё ниже:")}</small>
    ${[0, 1, 2].map(t => `<button class="chip" data-act="sellTier" data-t="${t}" style="color:${TIERS[t].color}">≤ ${TIERS[t].name}</button>`).join("")}</div>`;
  const locked = S.plates.filter(isLocked).length;
  h += referralPromptHTML();
  h += `<div class="row botrow"><button class="btn alt" data-act="botOpen">${L("🤖 Помощник")}${up("bot") ? ` <small>${S.bot.on ? L("работает") : L("выключен")}</small>` : ""}</button><button class="btn alt" data-act="botOpen" data-sec="wish">${L("🎯 Ищу номер")}${S.bot.wish.length ? ` <small>${S.bot.wish.length}</small>` : ""}</button></div>
    <div class="row"><button class="btn mreobtn" data-act="ordOpen">${L("🏛 МРЭО")} <small>${L("номер на заказ")}</small></button><button class="btn mreobtn cosbtn" data-act="cos">${L("🎨 Оформление")} <small>${L("рамки, эффекты, гараж")}</small></button></div>`;
  if (S.plates.length && neonPreviewPrice()) h += `<button class="btn sm shop-preview-link" type="button" data-act="neonPreview">Примерить неоновую рамку</button>`;
  h += `<div class="mergegrid">${TIERS.slice(0, TOP).map((tr, t) => { const n = freeOf(t).length, lk = S.plates.filter(p => p.tier === t && isLocked(p)).length, ok = n >= MERGE_NEED[t];
    return `<button class="mcell ${ok ? "ready" : ""}" data-act="merge" data-t="${t}" ${ok ? "" : "disabled"} style="--mc:${tr.color}"><b>${tr.name}</b><small>${Math.min(n, 99)}/${MERGE_NEED[t]} → ${TIERS[t + 1].name}${lk ? " · 🔒" + lk : ""}</small></button>`; }).join("")}</div>`;
  if (locked) h += `<p class="hint" style="margin:4px 0">${L("🔒 Под замком: {0} — они не сливаются и не продаются. Замок — кнопка у номера.", locked)}</p>`;
  const ar = albumReady();
  h += `<button class="btn ${ar ? "green ready" : "alt"} albumbtn" data-act="album">${L("📒 Альбом номеров · {0}/{1}", albumCount(), ALBUM_TOTAL)}${ar ? " 🎁" : ""}${albumBonus() ? ` <small>+${Math.round(albumBonus() * 100)}%</small>` : ""}</button>`;
  h += setsHTML();
  // панель поиска: текст/маска, сортировка, фильтр по редкости, выбор нескольких
  const cntT = t => S.plates.filter(p => p.tier === t).length, combos = S.plates.filter(isCombo).length;
  const chip = (v, label, c, col) => c || v === "all" || gTier === v ? `<button class="chip ${gTier === v ? "on" : ""}" data-act="gTier" data-v="${v}" ${col ? `style="--cc:${col}"` : ""}>${label} <i>${c}</i></button>` : "";
  h += `<div class="gtools" id="gtools"><h3>${L("🚘 Мои номера")} <small id="gcount"></small></h3>
    <div class="gsearch"><input id="gQ" value="${escapeHTML(gQ)}" placeholder="${L("🔍 777, 77, АМР или А***АА")}" autocomplete="off"><select id="gSort">${[["val", "Дороже"], ["cheap", "Дешевле"], ["new", "Новые"], ["old", "Старые"], ["reg", "По региону"]].map(([v, n]) => `<option value="${v}" ${gSort === v ? "selected" : ""}>${L(n)}</option>`).join("")}</select></div>
    <div class="chips gchips">${chip("all", L("Все"), S.plates.length)}${TIERS.map((tr, i) => chip(String(i), tr.name, cntT(i), tr.color)).join("")}${Object.entries(FOREIGN_ALBUM).map(([id, country]) => chip(id, L(country.name), S.plates.filter(p => p.country === id).length)).join("")}${chip("lock", "🔒", locked)}${chip("combo", L("🎯 Цифры = регион"), combos)}${chip("spec", L("✨ Особые"), S.plates.filter(p => p.sk).length)}</div>
    ${gSel ? "" : `<button class="btn sm alt gselbtn" data-act="gSelMode">${L("☑ Выбрать несколько")}</button>`}</div>
    <div id="gselbar" class="gselbar" style="display:none"></div><div id="glist"></div>`;
  $("tab-garage").innerHTML = h;
  renderGarageList();
  const qi = $("gQ"); if (qi) qi.oninput = () => { gQ = qi.value; renderGarageList(); };
  const si = $("gSort"); if (si) si.onchange = () => { gSort = si.value; renderGarageList(); };
}
function sellPlate(id) {
  const p = S.plates.find(x => x.id === id); if (!p) return;
  if (isLocked(p)) return toast(L("🔒 Номер под замком — сначала сними замок"));
  S.plates = S.plates.filter(x => x.id !== id); gain(sellVal(p)); S.sold++; Snd.sell();
  fx.fly(innerWidth / 2, innerHeight / 2, 4); renderGarage(); renderHeader(); save();
}
function sellTier(t) {
  let sum = 0, n = 0; const keep = [];
  S.plates.forEach(p => { if (p.tier <= t && !isLocked(p)) { sum += sellVal(p); n++; } else keep.push(p); });
  if (!n) return toast(L("Нечего продавать"));
  S.plates = keep; gain(sum); S.sold += n; Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 10);
  toast(L("Продано {0} шт. на {1}", n, fmt(sum))); renderGarage(); renderHeader(); save();
}

// ===================== ЗАКАЗЫ =====================
function genOrder() {
  const L = S.lvl, r = Math.random(); let o;
  if (L >= 10 && r < 0.1) o = { k: "tier", t: 3 };
  else if (r < 0.45 || L < 3) o = { k: "tier", t: 1 };
  else if (r < 0.7) o = { k: "tier", t: 2 };
  else if (r < 0.85 && L >= 4) o = { k: "digits", d: pick(SPECIAL_DIGITS) };
  else if (L >= 6) o = { k: "series", s: pick(BLAT_SER) };
  else o = { k: "tier", t: 1 };
  const base = o.k === "tier" ? TIERS[o.t].val * 1.8 : o.k === "digits" ? 300 : 2000;
  o.reward = Math.round(base * (1 + 0.06 * L)); o.id = S.nid++; o.who = pick(Object.keys(CLIENT_LINE)); return o;
}
function orderMatch(o, p) { return o.k === "tier" ? p.tier >= o.t : o.k === "digits" ? p.d === o.d : seriesOf(p) === o.s; }
function orderText(o) { return o.k === "tier" ? L("Номер не ниже «{0}»", TIERS[o.t].name) : o.k === "digits" ? L("Номер с цифрами «{0}»", o.d) : L("Номер серии «{0}»", o.s); }
function orderPlate(o) { return S.plates.filter(p => orderMatch(o, p) && !isLocked(p)).sort((a, b) => a.val - b.val)[0]; }
const ordersOpen = () => S.lvl >= 2 || S.story.ch >= 1;   // заказы открывает 2 уровень или глава «Первые клиенты»
function ensureOrders() { if (!ordersOpen()) return; while (S.orders.length < 3) S.orders.push(genOrder()); }
function renderOrders() {
  if (!ordersOpen()) { $("tab-orders").innerHTML = `<h2>${L("📋 Заказы")}</h2><div class="hint">${L("Откроются на уровне 2")}</div>`; return; }
  ensureOrders();
  let h = `<h2>${L("📋 Заказы клиентов")}</h2><p style="font-size:12px;color:#8d99b3;margin-top:-4px">${L("Отдай подходящий номер из гаража — получишь больше, чем при продаже.")}</p>`;
  S.orders.forEach(o => {
    const p = orderPlate(o);
    const who = CHARS[o.who] || CHARS.tamara;
    h += `<div class="card ${p ? "done" : ""}"><div class="client"><span>${who.i}</span><b style="color:${who.c}">${who.n}</b><i>«${L(CLIENT_LINE[o.who] || CLIENT_LINE.tamara)}»</i></div><h3>${orderText(o)}</h3><p>${L("Награда:")} <b style="color:#ffd23f">${fmt(o.reward)} 💰</b> · ${L("+15 опыта")}</p>
      ${p ? plateHTML(p, "small") : ""}
      <button class="btn ${p ? "green ready" : "alt"}" data-act="orderDo" data-id="${o.id}" ${p ? "" : "disabled"}>${p ? L("Отдать номер") : L("Нет подходящего номера")}</button></div>`;
  });
  const wait = S.ordAt - Date.now();
  h += `<button class="btn alt" data-act="orderReroll" ${wait > 0 ? "disabled" : ""}>${L("🔄 Обновить заказы")} ${wait > 0 ? '<span class="timer" data-until="' + S.ordAt + '"></span>' : L("(бесплатно)")}</button>`;
  if (wait > 0 && Platform.adsOK) h += `<button class="btn" data-act="orderRerollAd">${L("📺 Обновить сейчас (реклама)")}</button>`;
  $("tab-orders").innerHTML = h;
}
function orderDo(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return; const p = orderPlate(o); if (!p) return;
  S.plates = S.plates.filter(x => x.id !== p.id); gain(o.reward); S.ordersDone++; addXp(15);
  S.orders = S.orders.filter(x => x.id !== id); S.orders.push(genOrder());
  Snd.win(2); fx.fly(innerWidth / 2, innerHeight / 2, 14); vignette("#43c76b"); toast(L("Заказ выполнен! +{0}", fmt(o.reward)));
  renderOrders(); renderHeader(); checkAch(); save();
}
function orderReroll() {
  if (Date.now() < S.ordAt) return; S.orders = []; ensureOrders(); S.ordAt = Date.now() + 600000; Snd.whoosh(); renderOrders(); save();
}
function updateOrderDot() { $("orderDot").classList.toggle("on", ordersOpen() &&S.orders.some(o => orderPlate(o))); }

// ===================== УЛУЧШЕНИЯ =====================
function renderUps() {
  let h = `<h2>${L("⚙ Улучшения")}</h2>`;
  UPS.forEach(u => {
    const lvl = up(u.id), maxed = lvl >= u.max, cost = upCost(u);
    h += `<div class="card"><h3>${u.name} <small>${L("ур. {0}", lvl)}${maxed ? L(" (макс.)") : "/" + u.max}</small></h3><p>${u.desc}</p>
      <button class="btn" data-act="buyUp" data-id="${u.id}" data-cost="${maxed ? 1e300 : cost}" ${maxed ? "disabled" : ""}>${maxed ? L("МАКСИМУМ") : L("Улучшить — {0} 💰", fmt(cost))}</button>${u.id === "bot" && lvl ? `<button class="btn alt" data-act="botOpen">${L("⚙ Настроить помощника")}</button>` : ""}</div>`;
  });
  $("tab-up").innerHTML = h; refreshDisabled();
}
function buyUp(id) {
  const u = UPS.find(x => x.id === id), c = upCost(u);
  if (up(id) >= u.max || S.coins < c) return Snd.err();
  S.coins -= c; S.up[id] = up(id) + 1; Snd.level(); vignette("#ffd23f"); fx.burst(innerWidth / 2, 200, 20, ["#ffd23f", "#fff"]);
  renderUps(); renderPacks(); updatePity(); renderHeader(); save();
}

// ===================== ЕЩЁ: мини-игра, престиж, серии, достижения, статистика, настройки =====================
// ===================== СТАРТОВОЕ МЕНЮ И «КАК ИГРАТЬ» =====================
let vkProgressReady = false;
const STAR_BOX_ITEM = "box_star", STAR_BOX_ST = 49;
function showMenu() {
  const starPrice = vkProgressReady && Platform.name === "vk" && priceOf(STAR_BOX_ITEM, STAR_BOX_ST);
  $("menu").innerHTML = `<div class="mlogo">🚘</div><h1>${I18N.TITLE[I18N.lang] || I18N.TITLE.ru}</h1>
    <div class="msub">${L("Выбивай блатные номера и собирай гараж с доходом")}</div>
    <button class="btn green" data-act="menuPlay">${L("▶ Играть")}</button>
    ${starPrice ? `<button class="btn star shopbtn" data-act="shopBuy" data-k="${STAR_BOX_ITEM}"><span>⭐ Звёздный контейнер<small>Мифическая машина 70% · суперлегенда 30%</small></span><b>${starPrice}</b></button>` : ""}
    <button class="btn alt" data-act="menuHow">${L("📖 Как играть")}</button>
    <button class="btn alt" data-act="menuSettings">${L("🔧 Настройки")}</button>
    <div class="mfoot">${L("Игра вымышленная: номера генерируются случайно, монеты нельзя обменять на реальные деньги.")}</div>`;
  $("menu").classList.remove("hidden");
}
function hideMenu() { $("menu").classList.add("hidden"); Mus.start(); showVkWelcome(); }
function showHowTo() {
  const P = [
    "🚘 Покупай бланки номеров. Табло крутится — и выпадает номер одной из 6 редкостей: обычный, красивый, редкий, блатной, легенда или суперлегенда.",
    "🏠 Ставь номера в гараж — там они приносят доход каждую секунду, даже когда ты не в игре.",
    "⚡ Главное — слияние: несколько номеров одной редкости превращаются в 1 номер редкостью выше (обычные и красивые — по 3, редкие — по 4, блатные — по 5, легенды — по 8).",
    "📚 Собирай наборы коллекции (во вкладке «Гараж»): за каждый собранный набор — награда и вечный бонус к доходу.",
    "🚕 Не хватает денег — жми «Таксовать».",
    "📋 Со 2-го уровня открываются заказы: отдай подходящий номер и получи больше, чем при продаже.",
    "🔨 В «Тюнинге» можно рискнуть: поставь номера и выбери цель подороже — стрелка решит, получишь ли ты её или потеряешь ставку.",
    "⚙ Апгрейды повышают шанс редких номеров, дают скидки на бланки и места в гараже.",
    "🎣 С 4-го уровня — мини-игра «Поймай номер», с 10-го — «Переезд в Москву»: начни заново с вечным бонусом.",
    "📖 Шансы выпадения смотри под бланками, достижения — во вкладке «Ещё»."
  ];
  openModal(`<h2>${L("📖 Как играть")}</h2><div class="howto">${P.map(p => `<p>${L(p)}</p>`).join("")}</div>
    <div class="row"><button class="btn alt" data-act="menuBack">${L("← В меню")}</button><button class="btn green" data-act="closeModal">${L("Играть")}</button></div>`);
}
function openTab(t) { const b = document.querySelector(`nav button[data-tab="${t}"]`); if (b) b.click(); }

function renderMore() {
  const miniWait = S.mini.next - Date.now(), canMini = S.lvl >= 4 && miniWait <= 0;
  let h = `<h2>${L("☰ Ещё")}</h2>
  <div class="row"><button class="btn alt" data-act="menuOpen">${L("☰ Главное меню")}</button><button class="btn alt" data-act="menuHow">${L("📖 Как играть")}</button></div>
  <div class="profbox" data-act="profile">${myCard(true)}</div>
  <div class="row"><button class="btn alt" data-act="profile">${L("✏️ Мой профиль")}</button>${Platform.canShare ? `<button class="btn ${reqsN ? "green ready" : "alt"}" data-act="friends">${L("👥 Друзья")}${reqsN ? ` <b class="badge">${reqsN}</b>` : ""}</button>` : ""}</div>
  ${isAdmin ? `<button class="btn red" data-act="admin">🛠 Админка</button>` : ""}
  ${Platform.canPay ? `<button class="btn star" data-act="shop">${shopIco()} ${L("Магазин — деньги, номера, ×2 навсегда")}</button>` : ""}
  ${Platform.name === "vk" && S.tut === -1 && vkPostTasks.length ? `<button class="btn alt" type="button" data-act="vkPostTasks">🎯 Задания ВКонтакте</button>` : ""}
  <div class="card"><h3>${L("🎟 Промокод")}</h3>
    <p>${L("Введи промокод из наших соцсетей или к празднику и получи бонус.")}</p>
    <div class="promorow"><input id="promoIn" maxlength="32" placeholder="${L("Например: BLAT777")}" autocomplete="off"><button class="btn green sm" id="promoBtn" data-act="promoRedeem">${L("Применить")}</button></div>
    ${S.promoQueue.length ? `<div class="promoq"><small>${L("Ждут места в гараже: {0}", S.promoQueue.length)}</small><button class="btn sm star" data-act="promoClaimQueue">${L("Забрать")}</button></div>` : ""}
  </div>
  ${questsHTML()}
  ${Platform.canShare ? `<div class="card"><h3>${L("🤝 Пригласи друга")}</h3><p>Блатной номер, машины и «Гараж мечты» за приглашённых друзей.</p>
    ${refs.n ? `<p style="font-size:13px;color:#8d99b3">${L("Пришли по твоей ссылке: {0} · втянулись: {1}", refs.n, refs.done)}</p>` : ""}
    ${refs.respect ? `<p style="font-size:13px;color:#8d99b3">${L("👍 Респектов твоему гаражу: {0}", refs.respect)}</p>` : ""}
    <button class="btn green" data-act="invite">${L("📤 Пригласить друга")}</button>
    <button class="btn alt" data-act="friends">Награды за друзей</button></div>
    <button class="btn alt" data-act="top">${L("🏆 Рейтинг недели — призы каждый понедельник")}</button>` : ""}
  ${subsLeft().length ? `<div class="card subcard"><h3>${L("🎁 Бонус за подписку")}</h3>${subsHTML("green")}</div>` : ""}
  ${achWaiting() ? `<div class="card achbox"><h3>${L("🏆 Награды за достижения")}</h3><p>${L("Готово к получению: {0}", achWaiting())}</p>
    <button class="btn green ready" data-act="achClaimAll">${L("Забрать всё (+{0} 💰)", fmt(Object.keys(S.achClaim).reduce((s, id) => s + achReward(ACH.find(a => a.id === id) || { r: 0 }), 0)))}</button></div>` : ""}
  <div class="card"><h3>${L("🎣 Поймай номер")}</h3><p>${L("Мини-игра на 25 секунд: лови падающие номера тапом — блатные дороже! Но не трогай 🚔.")} ${L("Рекорд:")} <b>${fmt(S.mini.best)}</b></p>
    <button class="btn ${canMini ? "green ready" : "alt"}" data-act="miniStart" ${canMini ? "" : "disabled"}>${S.lvl < 4 ? L("🔒 Откроется на уровне {0}", 4) : miniWait > 0 ? L("Перезарядка") + ' <span class="timer" data-until="' + S.mini.next + '"></span>' : L("ИГРАТЬ")}</button>
    ${S.lvl >= 4 && miniWait > 0 && Platform.adsOK ? `<button class="btn alt" data-act="miniAd">${L("🎁 Сбросить перезарядку (📺 реклама)")}</button>` : ""}</div>`;
  const gain_ = prestigeGain();
  h += `<div class="card"><h3>${L("🏛 Переезд в Москву")} <small>${L("(престиж)")}</small></h3><p>${L("Сбрось деньги, гараж и апгрейды — и получи ⭐ «Связи»: каждая даёт навсегда +10% дохода и +3% к удаче.")} ${L("Сейчас ⭐ {0}. За этот забег:", S.pts)} <b style="color:#ffb300">+${gain_} ⭐</b></p>
    <button class="btn ${gain_ > 0 ? "red" : "alt"}" data-act="prestige" ${S.lvl >= 10 && gain_ > 0 ? "" : "disabled"}>${S.lvl < 10 ? L("🔒 Откроется на уровне {0}", 10) : gain_ > 0 ? L("Переехать (+{0} ⭐)", gain_) : L("Нужно заработать ещё (от {0} за забег)", fmt(PREST_DIV))}</button></div>`;
  h += `<div class="card"><h3>${L("📖 История")} <small>${Math.min(S.story.ch, STORY.length)}/${STORY.length}</small></h3>` +
    STORY.map((c, i) => { const st = i < S.story.ch ? "✅" : i === S.story.ch ? "▶" : "🔒";
      return `<div class="ach ${i > S.story.ch ? "lock" : ""}"><div class="ai">${st}</div><div><b>${L("Глава {0} · {1}", i + 1, i > S.story.ch ? "???" : L(c.t))}</b><small>${i <= S.story.ch && c.title ? L("титул «{0}»", L(c.title)) : ""}</small></div><div></div></div>`; }).join("") + `</div>`;
  h += `<div class="card"><h3>${L("🏆 Достижения")} <small>${Object.keys(S.ach).length}/${ACH.length}</small></h3>`;
  ACH.forEach(a => { const ok = S.ach[a.id], wait = S.achClaim[a.id]; h += `<div class="ach ${ok ? "" : "lock"}"><div class="ai">${a.i}</div><div><b>${a.n}</b><small>${a.d}</small></div><div>${wait ? `<button class="btn sm green ready" data-act="achClaim" data-id="${a.id}">${L("Забрать +{0}", fmt(achReward(a)))}</button>` : ok ? "✅" : "+" + fmt(achReward(a))}</div></div>`; });
  h += `</div><div class="card"><h3>${L("📊 Статистика")}</h3>
    ${[["Куплено номеров", S.bought], ["Продано", S.sold], ["Всего заработано", fmt(S.earned)], ["Выпало: обычных", S.tc[0]], ["Выпало: красивых", S.tc[1]], ["Выпало: редких", S.tc[2]], ["Выпало: блатных", S.tc[3]], ["Выпало: легенд", S.tc[4]], ["Выпало: суперлегенд", S.tc[5]], ["Слияний", S.merges], ["Наборов собрано", setsDone() + "/" + SETS.length], ["Альбом номеров", albumCount() + "/" + ALBUM_TOTAL],["Заказов выполнено", S.ordersDone], ["Попыток в мастерской", S.forge.tries], ["Удачных улучшений", S.forge.wins], ["Переездов", S.prest], ["Время в игре", L("{0} мин", Math.floor(S.playSec / 60))]]
      .map(r => `<div class="stat"><span>${L(r[0])}</span><b>${r[1]}</b></div>`).join("")}</div>
  <div class="card"><h3>${L("🔧 Настройки")}</h3>
    <div class="setrow"><span>${L("🎵 Музыка")}</span><button class="tog ${S.set.music ? "on" : ""}" data-act="toggle" data-k="music"></button></div>
    <div class="setrow"><span>${L("🔊 Звуки")}</span><button class="tog ${S.set.sfx ? "on" : ""}" data-act="toggle" data-k="sfx"></button></div>
    <div class="setrow"><span>${L("📳 Вибрация")}</span><button class="tog ${S.set.vib ? "on" : ""}" data-act="toggle" data-k="vib"></button></div>
    <div class="setrow"><span>${L("🌃 Живой фон (город)")}</span><button class="tog ${S.set.city ? "on" : ""}" data-act="toggle" data-k="city"></button></div>
    <div class="setrow"><span>${L("Авто-продажа")}</span><select id="autoSel">${["Выкл", "Обычные", "До красивых", "До редких"].map((n, i) => `<option value="${i - 1}" ${S.set.auto === i - 1 ? "selected" : ""}>${L(n)}</option>`).join("")}</select></div>
    <button class="btn alt" data-act="resetSave" id="btnReset">${L("Сбросить прогресс")}</button></div>
  <div class="hint">${L("Игра вымышленная: все истории, владельцы и слухи придуманы, любые совпадения случайны. «Блатными» в народе называют номера, которые считают статусными. Внутриигровые монеты нельзя обменять на реальные деньги и призы.")}</div>`;
  $("tab-more").innerHTML = h;
  const sel = $("autoSel"); if (sel) sel.onchange = () => { S.set.auto = +sel.value; save(); };
  const pi = $("promoIn"); if (pi) pi.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); redeemPromoCode(); } };
}
const PREST_DIV = 3000000;                              // v5: «связи» за переезд — от заработанного за забег
const prestigeGain = () => Math.floor(Math.sqrt(S.earnedRun / PREST_DIV));
function doPrestige() {
  const g = prestigeGain(); if (g < 1) return;
  const keep = { drawn: S.drawn, goal: S.goal, achClaim: S.achClaim, story: S.story, tut: S.tut, title: S.title, sets: S.sets, merges: S.merges, mergeBest: S.mergeBest, forge: Object.assign({}, S.forge, { sel: [], coins: 0, target: null, lots: [], boost: false }), found: S.found, ach: S.ach, lvl: S.lvl, xp: S.xp, set: S.set, mini: S.mini, daily: S.daily, tc: S.tc, bought: S.bought, sold: S.sold, earned: S.earned, ordersDone: S.ordersDone, playSec: S.playSec, taxis: S.taxis, buyers: S.buyers, subs: S.subs, paid: S.paid, quests: S.quests, album: S.album, soc: S.soc, cos: S.cos, bot: Object.assign({}, S.bot, { log: [] }), prof: Object.assign({}, S.prof, { pins: [] }) };   // покупки и бонусы за подписку переезд не обнуляет
  const n = fresh(); Object.assign(n, keep); n.pts = S.pts + g; n.prest = S.prest + 1; n.nid = S.nid; n.coins = START_COINS + 200 * n.pts;
  n.refPromptAt = S.refPromptAt;
  n.vkPostRewards = S.vkPostRewards;
  n.promos = S.promos;
  n.promoQueue = S.promoQueue;
  n.promoUid = S.promoUid;
  S = n; pending = null; closeModal(); cinemaQueue.length = 0;
  enqueueCinema({ color: "#ffb300", bg: "#3a2a05", big: true, icon: "🏛", top: L("Переезд в Москву"), title: L("НОВАЯ ЖИЗНЬ"), value: g, valueLabel: L("СВЯЗИ ПОЛУЧЕНО"), valueIcon: "⭐",
    x: L("Всего ⭐ {0}: +{1}% к доходу и ×{2} к удаче", n.pts, n.pts * 10, Math.pow(1.03, n.pts).toFixed(2)), sub: L("Деньги, гараж и апгрейды обнулены — зато теперь всё идёт быстрее") });
  renderAll(); checkAch(); save();
}

// ===================== МИНИ-ИГРА «ПОЙМАЙ НОМЕР» =====================
let miniRun = null;
function startMini() {
  if (S.lvl < 4 || Date.now() < S.mini.next) return;
  ac(); Mus.start();
  openModal(`<h2>${L("🎣 Поймай номер!")}</h2><small>${L("Тапай номера · 🚔 = −3 сек")}</small>
    <div class="timer" id="miniHud" style="margin-top:6px;font-size:16px"></div>
    <canvas id="mini" width="340" height="440"></canvas>`, true);
  const cv = $("mini"), c = cv.getContext("2d");
  const m = { items: [], pops: [], t: 25, score: 0, combo: 0, spawn: 0.3, last: performance.now(), run: true };
  miniRun = m;
  const W = 340, H = 440;
  cv.onpointerdown = e => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    for (let i = m.items.length - 1; i >= 0; i--) {
      const it = m.items[i];
      if (x > it.x - 10 && x < it.x + it.w + 10 && y > it.y - 10 && y < it.y + it.h + 10) {
        m.items.splice(i, 1);
        if (it.cop) { m.t -= 3; m.combo = 0; Snd.err(); m.pops.push({ x: it.x, y: it.y, t: 0, txt: L("−3 сек"), col: "#ff3d71" }); }
        else {
          m.combo++; const v = Math.round([2, 10, 50, 300, 2000][it.tier] * (1 + Math.min(m.combo, 20) * 0.05)); m.score += v;
          Snd.coin(); if (it.tier >= 2) Snd.win(it.tier - 1);
          m.pops.push({ x: it.x, y: it.y, t: 0, txt: "+" + fmt(v), col: TIERS[it.tier].color });
        }
        return;
      }
    }
  };
  function draw() {
    c.fillStyle = "#10182a"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#1b2440"; for (let i = 0; i < 4; i++) c.fillRect(W / 4 * i + W / 8 - 1, 0, 2, H);
    for (const it of m.items) {
      if (it.cop) { c.font = "34px Arial"; c.textBaseline = "top"; c.fillText("🚔", it.x, it.y - 2); continue; }
      c.fillStyle = "#fff"; c.strokeStyle = TIERS[it.tier].color; c.lineWidth = 3;
      c.beginPath(); c.roundRect ? c.roundRect(it.x, it.y, it.w, it.h, 5) : c.rect(it.x, it.y, it.w, it.h); c.fill(); c.stroke();
      c.fillStyle = "#111"; c.font = "bold 13px Arial"; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(it.txt, it.x + it.w / 2, it.y + it.h / 2 + 1); c.textAlign = "left";
    }
    for (const p of m.pops) { c.globalAlpha = 1 - p.t; c.fillStyle = p.col; c.font = "bold 17px Arial"; c.fillText(p.txt, p.x, p.y - p.t * 40); }
    c.globalAlpha = 1;
  }
  (function loop(now) {
    if (!m.run) return;
    const dt = Math.min((now - m.last) / 1000, 0.05); m.last = now;
    m.t -= dt; m.spawn -= dt;
    if (m.spawn <= 0) {
      m.spawn = Math.max(0.25, 0.62 - (25 - m.t) * 0.014);
      const w = 74, lane = rnd(4);
      if (Math.random() < 0.14) m.items.push({ cop: true, x: W / 4 * lane + 20, y: -30, w: 34, h: 34, vy: 150 });
      else {
        const r = Math.random() * 100, tier = r < 58 ? 0 : r < 84 ? 1 : r < 94 ? 2 : r < 99 ? 3 : 4;
        const p = build(tier); m.items.push({ tier, txt: p.l1 + p.d + p.l23 + " " + p.reg, x: clamp(W / 4 * lane + rnd(10), 2, W - w - 2), y: -30, w, h: 26, vy: 130 + (25 - m.t) * 7 });
      }
    }
    m.items.forEach(it => it.y += it.vy * dt); m.items = m.items.filter(it => it.y < H + 30);
    m.pops.forEach(p => p.t += dt * 1.4); m.pops = m.pops.filter(p => p.t < 1);
    $("miniHud") && ($("miniHud").textContent = "⏱ " + Math.max(0, m.t).toFixed(1) + " · 💰 " + fmt(m.score) + (m.combo > 2 ? " · 🔥 x" + m.combo : ""));
    draw();
    if (m.t <= 0) endMini(m); else requestAnimationFrame(loop);
  })(performance.now());
}
function endMini(m) {
  m.run = false; miniRun = null;
  const pay = Math.round(m.score * (1 + 0.08 * S.lvl));
  gain(pay); S.mini.plays++; S.mini.best = Math.max(S.mini.best, m.score); S.mini.next = Date.now() + 240000;
  Snd.win(pay > 8000 ? 4 : pay > 1500 ? 3 : 2); fx.confetti(60); fx.fly(innerWidth / 2, innerHeight / 2, 12);
  openModal(`<h2>${L("Время вышло!")}</h2><div style="font-size:34px;font-weight:bold;color:#ffd23f;margin:8px 0">+${fmt(pay)} 💰</div>
    <p style="font-size:13px;color:#8d99b3">${L("Очки: {0} × бонус уровня. Рекорд: {1}", fmt(m.score), fmt(S.mini.best))}</p><button class="btn" data-act="closeModal">${L("Отлично")}</button>`);
  checkAch(); save(); if (tab === "more") renderMore();
  interstitial();
}

// ===================== ПОКУПАТЕЛЬ (золотая машина) =====================
let buyerTimer = null;
function scheduleBuyer() { clearTimeout(buyerTimer); buyerTimer = setTimeout(spawnBuyer, (BUYER_MIN + Math.random() * (BUYER_MAX - BUYER_MIN)) * 1000); }
function spawnBuyer() {
  if (hidden || S.lvl < 1) return scheduleBuyer();
  const b = $("buyer"); b.classList.remove("hidden"); b.style.animation = "none"; void b.offsetWidth;
  b.style.top = (22 + Math.random() * 40) + "%"; b.style.animation = ""; Snd.whoosh();
  setTimeout(() => b.classList.add("hidden"), 7100); scheduleBuyer();
}
$("buyer").addEventListener("pointerdown", e => {
  const b = $("buyer"); if (b.classList.contains("hidden")) return;
  b.classList.add("hidden"); S.buyers++;
  if (Math.random() < 0.5) { const v = Math.round(40 + income() * 45); gain(v); toast(L("🚘 Богатый покупатель дал {0}!", fmt(v))); fx.fly(e.clientX, e.clientY, 14); Snd.sell(); }
  else { S.buffUntil = Math.max(S.buffUntil, Date.now()) + 20000; toast(L("🔥 Ажиотаж! Доход ×2 на 20 секунд")); fx.burst(e.clientX, e.clientY, 30, ["#ffd23f", "#ff9a3c"]); Snd.level(); renderPills(); }
  vignette("#ffd23f");
});

// ===================== ЕЖЕДНЕВНЫЙ БОНУС =====================
function checkDaily() {
  if (S.daily.last === todayStr()) return;
  S.daily.streak = S.daily.last === yesterdayStr() ? (S.daily.streak % 7) + 1 : 1;
  const d = S.daily.streak;
  const days = DAILY.map((r, i) => `<div class="day ${i + 1 === d ? "cur" : i + 1 < d ? "got" : ""}">${L("День {0}", i + 1)}<b>${r === "prem" ? "💼" : fmt(r)}</b></div>`).join("");
  openModal(`<h2>${L("🎁 Ежедневный бонус")}</h2><p style="font-size:13px;color:#8d99b3">${L("Заходи каждый день — на 7-й день ждёт номер из премиум-бланка!")}</p><div class="days">${days}</div>
    ${DAILY[d - 1] !== "prem" && Platform.adsOK ? `<button class="btn star" data-act="claimDaily2">${L("📺 Забрать ×2 (+{0})", fmt(dailyCash(d) * 2))}</button>` : ""}
    <button class="btn green" data-act="claimDaily">${L("Забрать")}</button>`, true);
}
const dailyCash = d => Math.round(DAILY[d - 1] * (1 + 0.05 * S.lvl));
function claimDaily(mult = 1) {
  const r = DAILY[S.daily.streak - 1]; S.daily.last = todayStr(); closeModal(); Snd.win(2);
  if (r === "prem") {
    const p = drawPlate("prem"); markFound(p); S.tc[p.tier]++; keepPlate(p); if (p.tier >= 3) jackpot(p); else { fx.confetti(100); bigText(TIERS[p.tier].name + "!", TIERS[p.tier].color); }
    toast(L("💼 Номер в гараже: {0}", p.l1 + p.d + p.l23 + " " + p.reg)); Snd.win(p.tier);
  } else { const v = dailyCash(S.daily.streak) * mult; gain(v); if (mult > 1) fx.confetti(60); fx.fly(innerWidth / 2, innerHeight / 2, 14); toast("+" + fmt(v) + " 💰"); }
  renderAll(); save();
}

// ===================== ДОСТИЖЕНИЯ =====================
const found = pre => Object.keys(S.found).filter(k => k.startsWith(pre)).length;
const ACH = [
  { id: "b1", i: "🛒", n: "Первый номер", d: "Купи номер", c: () => S.bought >= 1, r: 20 },
  { id: "b2", i: "🧾", n: "Постоянный клиент", d: "Купи 50 номеров", c: () => S.bought >= 50, r: 240 },
  { id: "b3", i: "🏭", n: "Оптовик", d: "Купи 500 номеров", c: () => S.bought >= 500, r: 3200 },
  { id: "t2", i: "💜", n: "Редкая находка", d: "Выбей редкий номер", c: () => S.tc[2] + S.tc[3] + S.tc[4] + S.tc[5] >= 1, r: 60 },
  { id: "t3", i: "⭐", n: "Блатной!", d: "Выбей блатной номер", c: () => S.tc[3] + S.tc[4] + S.tc[5] >= 1, r: 400 },
  { id: "t4", i: "🔥", n: "Легенда", d: "Выбей легендарный номер", c: () => S.tc[4] + S.tc[5] >= 1, r: 2400 },
  { id: "t5", i: "🦅", n: "Спецсерия", d: "Выбей суперлегендарный номер", c: () => S.tc[5] >= 1, r: 24000 },
  { id: "s4", i: "📖", n: "Коллекционер", d: "Найди 4 блатные серии", c: () => found("s:") >= 4, r: 1200 },
  { id: "s7", i: "📚", n: "Все серии", d: "Найди все 7 серий", c: () => found("s:") >= 7, r: 10000 },
  { id: "g1", i: "🏠", n: "Полный гараж", d: "Заполни все места в гараже", c: () => S.plates.length >= slots(), r: 200 },
  { id: "e1", i: "💵", n: "Миллионер", d: "Заработай 1 млн за всё время", c: () => S.earned >= 1e6, r: 4000 },
  { id: "e2", i: "💎", n: "Миллиардер", d: "Заработай 1 млрд за всё время", c: () => S.earned >= 1e9, r: 400000 },
  { id: "o1", i: "📋", n: "Исполнитель", d: "Выполни 10 заказов", c: () => S.ordersDone >= 10, r: 600 },
  { id: "m1", i: "🎣", n: "Ловец номеров", d: "Набери 800 очков в мини-игре", c: () => S.mini.best >= 800, r: 400 },
  { id: "l1", i: "🎖", n: "Опытный", d: "Достигни 10 уровня", c: () => S.lvl >= 10, r: 1200 },
  { id: "p1", i: "🏛", n: "Новая жизнь", d: "Переедь в Москву", c: () => S.prest >= 1, r: 2000 },
  { id: "x1", i: "🚕", n: "Таксист", d: "Тапни «Таксовать» 500 раз", c: () => S.taxis >= 500, r: 200 },
  { id: "f1", i: "🔨", n: "Мастер тюнинга", d: "Удачно улучши номер в мастерской", c: () => S.forge.wins >= 1, r: 120 },
  { id: "f2", i: "🎲", n: "Рискованный", d: "Сделай легенду в мастерской", c: () => S.forge.legend >= 1, r: 2000 },
  { id: "f3", i: "🧯", n: "Упорство", d: "Сделай 20 попыток в мастерской", c: () => S.forge.tries >= 20, r: 400 },
  { id: "y1", i: "🚘", n: "Лови покупателя", d: "Поймай 5 богатых покупателей", c: () => S.buyers >= 5, r: 200 }
];
ACH.forEach(a => Lprops(a, "n", "d"));
const achReward = a => a.r;                  // награды — не больше стоимости самого достижения, чтобы не ломать экономику
// достижения не всплывают на экране: награда копится, на вкладке «Ещё» горит точка, игрок забирает её сам
const achWaiting = () => Object.keys(S.achClaim).length;
function updateMoreDot() { $("moreDot").classList.toggle("on", achWaiting() > 0 || questsReady() > 0 || reqsN > 0); }
function checkAch() {
  checkSets(); renderGoal(); storyEvents();
  ACH.forEach(a => {
    if (!S.ach[a.id] && a.c()) {
      if (!achWaiting()) toast(L("🏆 Новое достижение — награда ждёт во вкладке «Ещё»"));   // одна подсказка на пачку, дальше хватает точки
      S.ach[a.id] = true; S.achClaim[a.id] = 1; Snd.coin(); updateMoreDot();
      if (tab === "more") renderMore(); }
  });
}
function claimAch(ids) {
  let sum = 0; ids.forEach(id => { const a = ACH.find(x => x.id === id); if (a && S.achClaim[id]) { sum += achReward(a); delete S.achClaim[id]; } });
  if (!sum) return;
  gain(sum); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, Math.min(20, 6 + ids.length * 2)); fx.confetti(30); toast("🏆 +" + fmt(sum) + " 💰");
  updateMoreDot(); renderMore(); renderHeader(); save();
}

// ===================== МАСТЕРСКАЯ ТЮНИНГА («апгрейдер») =====================
// Выбираешь номера (и можешь добавить монеты), выбираешь цель. Шанс = стоимость входа / стоимость цели × 0.9.
// Чем дороже цель относительно входа — тем ниже шанс и выше награда. Стрелка падает в дугу — успех, иначе входные номера сгорают.
const FORGE_EDGE = 0.8, FORGE_CAP = 0.85, FORGE_MIN = 0.01, GAUGE_C = 703.72;
let forging = false, forgeView = "mine", needleAng = 0;
const selPlates = () => S.forge.sel.map(id => S.plates.find(p => p.id === id)).filter(Boolean);
const curLot = () => S.forge.lots.find(l => l.id === S.forge.target) || null;
const plateSum = () => selPlates().reduce((a, p) => a + p.val, 0);
const forgeFactor = () => FORGE_EDGE * (1 + 0.05 * up("forge")) * (S.forge.boost ? 1.25 : 1);
const forgeChanceFor = (inV, lot) => (!lot || inV <= 0) ? 0 : Math.min(FORGE_CAP, forgeFactor() * inV / lot.val);
// Монеты только докидываются к своим номерам и не больше их стоимости: иначе тюнинг превращается в магазин легенд за монеты
// (цели стоят фиксированно, а бланки дорожают с доходом). За каждую попытку — взнос мастеру 10% цены цели, он в шанс не идёт.
const FORGE_FEE = 0.1, FORGE_COIN_SHARE = 1;
const forgeFee = lot => !lot || S.forge.tries === 0 ? 0 : Math.round(lot.val * FORGE_FEE);   // первая попытка (обучение) — без взноса
const forgeMaxCoins = () => { const l = curLot(), ps = plateSum(); return l && ps > 0 ? Math.max(0, Math.min(Math.floor(S.coins - forgeFee(l)), Math.ceil(l.val * FORGE_CAP / forgeFactor()) - ps, Math.floor(ps * FORGE_COIN_SHARE))) : 0; };
function chanceLabel(ch) {
  const p = ch * 100;
  const r = p < 5 ? ["очень низкий", "#ff3d3d"] : p < 20 ? ["низкий", "#ff8a3c"] : p < 45 ? ["средний", "#ffd23f"] : p < 70 ? ["высокий", "#9be34a"] : ["очень высокий", "#43e07a"];
  return [L(r[0]), r[1]];
}
function makePlate(tier, country = "ru") {
  const [p, c] = buildFree(tier, heldKeys());
  return localizePlate({ id: S.nid++, ...p, tier: c, val: plateValue(p, c), got: Date.now() }, country);
}
function genLots() {                                     // цели для улучшения: 11 номеров разной цены
  const lots = [];
  // дорогие цели открываются с уровнем: блатные — с 4-го, легенды — с 10-го (иначе тюнинг сразу даёт легенду);
  // но если в гараже уже есть номер нужной редкости, цель на ступень выше доступна сразу — иначе его некуда улучшать
  const has = t => S.plates.some(p => p.tier >= t);
  [[1, S.lvl >= 4 ? 3 : 5], [2, S.lvl >= 4 ? 3 : 5], [3, S.lvl >= 4 || has(2) ? 3 : 0], [4, S.lvl >= 10 || has(3) ? 2 : 0]].forEach(([tier, n]) => {
    for (let i = 0; i < n; i++) { const p = makePlate(tier, S.set.plateCountry); p.val = Math.round(TIERS[tier].val * (0.8 + Math.random() * 0.6)); lots.push({ id: S.nid++, plate: p, val: p.val }); }
  });
  S.forge.lots = lots.sort((a, b) => a.val - b.val); S.forge.lotsAt = Date.now() + 300000;
  if (!curLot()) S.forge.target = null;
}
function gaugeSVG() {
  let ticks = ""; for (let i = 0; i < 72; i++) { const big = i % 6 === 0; ticks += `<line x1="150" y1="${big ? 6 : 9}" x2="150" y2="15" stroke="${big ? "#6b7390" : "#323850"}" stroke-width="${big ? 2 : 1.2}" transform="rotate(${i * 5} 150 150)"/>`; }
  return `<svg viewBox="0 0 300 300"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff1f3d"/></linearGradient>
    <radialGradient id="gbg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#171a26"/><stop offset="1" stop-color="#0a0c12"/></radialGradient></defs>
    <circle cx="150" cy="150" r="146" fill="url(#gbg)" stroke="#2a2f44" stroke-width="2"/>${ticks}
    <text x="150" y="34" fill="#7a829c" font-size="11" text-anchor="middle" font-weight="bold">100</text>
    <text x="27" y="154" fill="#7a829c" font-size="11" text-anchor="middle" font-weight="bold">50</text><text x="273" y="154" fill="#7a829c" font-size="11" text-anchor="middle" font-weight="bold">50</text>
    <circle cx="150" cy="150" r="112" fill="none" stroke="#161a26" stroke-width="24"/>
    <circle id="garc" cx="150" cy="150" r="112" fill="none" stroke="url(#gg)" stroke-width="24" stroke-dasharray="0 ${GAUGE_C}" transform="rotate(90 150 150)"/>
    <circle cx="150" cy="150" r="96" fill="#0d0f17" stroke="#222737" stroke-width="2"/>
    <path d="M150 62 L196 112 L150 98 L104 112 Z" fill="#14171f" opacity=".9"/>
    <g id="needle" style="transform-origin:150px 150px;transform:rotate(${needleAng}deg)"><path d="M150 40 L162 70 L150 63 L138 70 Z" fill="#ffd23f" stroke="#7a5200" stroke-width="1"/></g></svg>`;
}
function forgeCardsHTML() {
  const inV = plateSum() + S.forge.coins;
  if (forgeView === "mine") {
    const list = S.plates.filter(p => p.tier <= 3).sort((a, b) => b.val - a.val).slice(0, 60);
    if (!list.length) return `<div class="hint" style="grid-column:1/3">${L("Нет подходящих номеров. Оставляй номера в гараже, чтобы улучшать их здесь.")}</div>`;
    return list.map(p => { const on = S.forge.sel.includes(p.id);
      return `<div class="fcard t${p.tier}b ${on ? "on" : ""}" data-act="forgeToggle" data-id="${p.id}"><div class="fv">${fmt(p.val)} <i>●</i></div>${plateHTML(p, "mini")}<div class="fn">${TIERS[p.tier].name}</div><div class="fchk">✓</div></div>`; }).join("");
  }
  const lock = !S.forge.lots.some(l => l.plate.tier >= 4)   // почему нет легенд — иначе кажется, что улучшать дальше некуда
    ? `<div class="hint" style="grid-column:1/3">${L("🔒 Легенды появятся в целях, когда в гараже будет блатной номер (или с {0} уровня)", 10)}</div>` : "";
  return S.forge.lots.map(l => { const on = S.forge.target === l.id;
    return `<div class="fcard t${l.plate.tier}b ${on ? "on" : ""}" data-act="forgeTarget" data-id="${l.id}"><div class="fv">${fmt(l.val)} <i>●</i></div>${plateHTML(l.plate, "mini")}<div class="fn">${TIERS[l.plate.tier].name}</div><div class="fb" data-lotv="${l.val}">0%</div><div class="fchk">✓</div></div>`; }).join("") + lock;
}
function renderForge() {
  if (forging) return;
  if (!S.drawn) { $("tab-forge").innerHTML = `<h2>${L("🔨 Мастерская тюнинга")}</h2><div class="hint">${L("Купи первый номер — и рискни улучшить его здесь")}</div>`; return; }
  const legendsDue = !S.forge.lots.some(l => l.plate.tier >= 4) && (S.lvl >= 10 || S.plates.some(p => p.tier >= 3));   // появился блатной — легенды в целях сразу, а не через 5 минут
  if (!S.forge.lots.length || Date.now() > S.forge.lotsAt || legendsDue) genLots();
  S.forge.sel = S.forge.sel.filter(id => S.plates.some(p => p.id === id));
  const lot = curLot(), ps = selPlates();
  const inHTML = ps.length ? ps.slice(0, 4).map(p => plateHTML(p, "mini")).join("") + (ps.length > 4 ? `<div class="fmore">${L("+{0} ещё", ps.length - 4)}</div>` : "") : `<div class="fempty">${L("Выбери номера<br>из гаража ⬇")}</div>`;
  const rwHTML = lot ? `<div class="rtier t${lot.plate.tier}">${TIERS[lot.plate.tier].name}</div>${plateHTML(lot.plate, "mid")}<div class="rmult" id="fmult"></div>` : `<div class="fempty">${L("Выбери цель ⬇")}</div><div class="rmult" id="fmult"></div>`;
  $("tab-forge").innerHTML = `
    <div class="ug">
      <div class="ug-row">
        <div class="ug-card"><div class="ug-t">${L("Вход")}</div><div class="ug-body">${inHTML}</div><div class="ug-sum"><b id="fin">0</b> <i>●</i></div></div>
        <div class="ug-card rw ${lot ? "rt" + lot.plate.tier : ""}"><div class="ug-t">${L("Награда")}</div><div class="ug-body">${rwHTML}</div><div class="ug-sum">${lot ? `<b>${fmt(lot.val)}</b> <i>●</i>` : "—"}</div></div>
      </div>
      <div class="gauge" id="gauge">${gaugeSVG()}<div class="ghub"><div class="gnum" id="gnum">0</div><div class="glab" id="glab"></div></div></div>
      <div class="ug-slider"><div class="ug-sl-top"><span>${L("Добавить монет")} <small style="color:#8d99b3">${L("(не больше, чем стоят номера)")}</small></span><b id="fcoinTxt">0</b></div><input type="range" id="fslider" min="0" max="1000" value="0"></div>
      <div class="ug-presets">
        <button data-act="forgeMult" data-m="2">×2</button><button data-act="forgeMult" data-m="4">×4</button><button data-act="forgeMult" data-m="10">×10</button><button data-act="forgeMult" data-m="25">×25</button>
        <button class="pc" data-act="forgePct" data-p="5">5%</button><button class="pc" data-act="forgePct" data-p="25">25%</button><button class="pc" data-act="forgePct" data-p="50">50%</button><button class="pc" data-act="forgePct" data-p="75">75%</button>
      </div>
      <button class="ug-go" id="btnSpin" data-act="forgeSpin"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 19l7-7 7 7" fill="none" stroke="#2a2000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span id="spinTxt">${L("Прокачать")}</span></button>
      ${S.forge.boost || Platform.adsOK ? `<button class="btn alt" data-act="forgeBoost" ${S.forge.boost ? "disabled" : ""} style="font-size:13px;padding:10px">${S.forge.boost ? L("✅ Мастер позван: шанс ×1.25") : L("🎁 Позвать мастера: шанс ×1.25 (📺 реклама)")}</button>` : ""}
      <div class="ug-seg"><button class="${forgeView === "mine" ? "on" : ""}" data-act="forgeView" data-v="mine">${L("🏠 Мои номера")}</button><button class="${forgeView === "targets" ? "on" : ""}" data-act="forgeView" data-v="targets">${L("🎯 Выбери цель")}</button>${forgeView === "targets" ? `<button data-act="forgeLots" style="flex:0 0 46px">🔄</button>` : ""}</div>
      <div class="ug-grid" id="fgrid">${forgeCardsHTML()}</div>
    </div>`;
  forgeCalc();
}
function forgeCalc(fromSlider) {
  const lot = curLot(), ps = plateSum(), max = lot ? forgeMaxCoins() : 0;
  S.forge.coins = clamp(S.forge.coins, 0, max);
  const inV = ps + S.forge.coins, ch = forgeChanceFor(inV, lot), lab = chanceLabel(ch);
  const set = (id, fn) => { const el = $(id); if (el) fn(el); };
  set("gnum", e => { e.textContent = ch > 0 ? (ch * 100).toFixed(2) : "0"; e.style.color = ch > 0 ? lab[1] : "#6b7390"; });
  set("glab", e => { e.textContent = ch > 0 ? lab[0] : lot ? L("добавь номера") : L("выбери цель"); e.style.color = lab[1]; });
  set("garc", e => { e.setAttribute("stroke-dasharray", (ch * GAUGE_C).toFixed(1) + " " + GAUGE_C); e.setAttribute("transform", `rotate(${(90 - ch * 180).toFixed(2)} 150 150)`); });
  set("fin", e => e.textContent = fmt(inV));
  set("fmult", e => e.textContent = lot && inV > 0 ? "×" + (lot.val / inV).toFixed(2) : "");
  set("fcoinTxt", e => e.textContent = fmt(S.forge.coins) + " / " + fmt(max));
  if (!fromSlider) set("fslider", e => { e.disabled = max <= 0; e.value = max > 0 ? Math.round(1000 * Math.sqrt(S.forge.coins / max)) : 0; });
  set("btnSpin", e => {
    const fee = forgeFee(lot), ok = lot && ps > 0 && ch >= FORGE_MIN && S.coins >= S.forge.coins + fee && !forging;
    e.disabled = !ok; e.classList.toggle("ready", !!ok);
    $("spinTxt").textContent = !lot ? L("Выбери цель") : ps <= 0 ? L("Выбери номера") : ch < FORGE_MIN ? L("Шанс меньше 1%") : S.coins < S.forge.coins + fee ? L("Нужно {0} 💰 на взнос", fmt(fee))
      : fee ? L("Прокачать · {0}% · взнос {1} 💰", (ch * 100).toFixed(1), fmt(fee)) : L("Прокачать · {0}%", (ch * 100).toFixed(1));
  });
  document.querySelectorAll("[data-lotv]").forEach(b => { const c = forgeChanceFor(inV, { val: +b.dataset.lotv }); b.textContent = c > 0 ? (c * 100).toFixed(c < 0.1 ? 1 : 0) + "%" : "—"; b.style.color = chanceLabel(c)[1]; });
}
document.addEventListener("input", e => {
  if (e.target.id !== "fslider") return;
  const max = forgeMaxCoins(), v = +e.target.value / 1000;
  S.forge.coins = Math.round(max * v * v); forgeCalc(true);
});
function forgeSpin() {
  if (forging) return;
  const lot = curLot(), ps = selPlates(), pSum = plateSum(), inV = pSum + S.forge.coins;
  if (!lot || inV <= 0) return;
  if (pSum <= 0) return toast(L("Сначала выбери номера для входа"));
  if (S.forge.coins > pSum * FORGE_COIN_SHARE) { S.forge.coins = Math.floor(pSum * FORGE_COIN_SHARE); forgeCalc(); return; }
  const ch = forgeChanceFor(inV, lot); if (ch < FORGE_MIN) return toast(L("Шанс меньше 1% — добавь номеров или монет"));
  const fee = forgeFee(lot);
  if (S.coins < S.forge.coins + fee) { toast(L("Нужно {0} 💰 на взнос", fmt(fee))); return Snd.err(); }
  ac(); Mus.start();
  const win = (S.forge.tries === 0 && lot.plate.tier <= 2) || Math.random() < ch;   // первая попытка (обучение) удачная, но только до редкого
  S.coins -= S.forge.coins + fee; S.plates = S.plates.filter(x => !S.forge.sel.includes(x.id)); S.forge.tries++;
  const pend = { v2: true, win, chance: ch, inV, lot: win ? lot : null, refund: win ? 0 : Math.round(pSum * 0.1) };
  if (win) { S.forge.wins++; if (lot.plate.tier === 4) S.forge.legend++; S.forge.lots = S.forge.lots.filter(l => l.id !== lot.id); }
  S.forgePend = pend; S.forge.sel = []; S.forge.coins = 0; S.forge.boost = false; S.forge.target = null; save();   // итог записан заранее
  forging = true;
  document.querySelectorAll("#tab-forge button, #tab-forge input").forEach(b => b.disabled = true);
  // стрелка: дуга шанса центрирована снизу (180°). Угол стрелки — по часовой от верха
  const half = ch * 180, rest = 360 - ch * 360, k = Math.random();
  let a;
  if (win) a = 180 + (Math.random() * 2 - 1) * half * 0.9;
  else if (k < 0.45) a = Math.random() < 0.5 ? 180 + half + rest * (0.015 + 0.05 * Math.random()) : 180 - half - rest * (0.015 + 0.05 * Math.random());   // «почти попал»
  else a = 180 + half + rest * (0.08 + 0.84 * Math.random());
  a = ((a % 360) + 360) % 360;
  const T = 6200, cur = needleAng % 360, target = needleAng + 360 * 6 + (((a - cur) % 360) + 360) % 360;
  const nd = $("needle"); nd.style.transition = `transform ${T}ms cubic-bezier(.08,.7,.06,1)`; nd.style.transform = `rotate(${target}deg)`; needleAng = target;
  $("gauge").classList.add("spinning"); Snd.whoosh();
  const N = 52; for (let i = 1; i <= N; i++) setTimeout(() => { Snd.tick(i); if (i > N - 7) Snd.drum(); }, T * (1 - Math.pow(1 - i / (N + 2), 0.5)));
  setTimeout(() => {
    const g = $("gauge"); g.classList.remove("spinning"); g.classList.add(win ? "gwin" : "glose");
    if (win) { Snd.win(2); fx.burst(innerWidth / 2, g.getBoundingClientRect().top + g.offsetHeight / 2, 40, ["#43e07a", "#ffd23f", "#fff"], { speed: 300 }); }
    else { Snd.err(); vignette("#ff3d3d"); shake($("app")); }
    setTimeout(() => applyForge(false), win ? 1100 : 1000);
  }, T + 150);
}
function applyForge(silent) {
  const pd = S.forgePend; forging = false; if (!pd) return; S.forgePend = null;
  if (pd.win && pd.lot) {
    const p = pd.lot.plate, col = TIERS[p.tier].color; p.got = Date.now();
    markFound(p); lastRevealed = p; keepPlate(p); addXp(XP_TIER[p.tier] * 2);   // в «Выпало» не считаем: достижения за выпадение — только за бланки
    const modal = () => openModal(`<h2 style="color:#43c76b">${L("✅ Прокачка удалась!")}</h2><p style="font-size:13px;color:#8d99b3">${L("Вложено {0} → награда {1} · шанс был {2}%", fmt(pd.inV), fmt(p.val), (pd.chance * 100).toFixed(1))}</p>
      <div style="margin:14px 0">${plateHTML(p, "pop")}</div>
      <button class="btn" data-act="plateInfo" data-id="${p.id}">${L("📖 История номера")}</button><button class="btn alt" data-act="closeModal">${L("Отлично")}</button>`);
    if (!silent && p.tier >= 3) jackpot(p, { then: modal });       // блатной/легенда — полная сцена джекпота
    else {
      if (!silent) { Snd.win(p.tier); vignette(col); fx.confetti(60 + p.tier * 30); shake($("app")); buzz(120); bigText(L("УСПЕХ!"), col); }
      modal();
    }
  } else {
    gain(pd.refund);
    if (!silent) { buzz(200); fx.burst(innerWidth / 2, innerHeight / 2, 40, ["#ff9a3c", "#ff3d71", "#555"], { speed: 260 }); }
    openModal(`<h2 style="color:#ff5e5e">${L("🔥 Не повезло")}</h2><p style="font-size:13px;color:#cfd6e6">${L("Шанс был {0}% — стрелка упала мимо дуги. Вложенное сгорело.", (pd.chance * 100).toFixed(1))}${pd.refund ? "<br>" + L("Мастер вернул {0} за труды.", "<b style=\"color:#ffd23f\">" + fmt(pd.refund) + " 💰</b>") : ""}</p>
      <button class="btn" data-act="closeModal">${L("Ещё раз")}</button>`);
  }
  checkAch(); if (tab === "forge") renderForge(); renderHeader(); save();
}

// ===================== КОЛЛЕКЦИЯ: наборы номеров с вечным бонусом к доходу =====================
// k: ключи из S.found (t: редкость, d: цифры, r: регион, s: серия); b: +% к доходу навсегда; r: разовая награда
const SETS = [
  { id: "start", n: "Первая коллекция",  k: ["t:0", "t:1", "t:2"],          b: 3,  r: 60 },
  { id: "lucky", n: "Счастливые цифры",  k: ["d:777", "d:007", "d:001"],    b: 6, r: 280 },
  { id: "even",  n: "Ровный счёт",       k: ["d:999", "d:888", "d:555"],    b: 6, r: 280 },
  { id: "round", n: "Круглые и дерзкие", k: ["d:100", "d:666"],             b: 5,  r: 200 },
  { id: "msk",   n: "Москва",            k: ["r:77", "r:97", "r:99"],       b: 6, r: 400 },
  { id: "msk2",  n: "Новая Москва",      k: ["r:177", "r:197", "r:199"],    b: 7, r: 600 },
  { id: "msk3",  n: "Трёхзначная столица", k: ["r:777", "r:799"],           b: 7, r: 600 },
  { id: "biz",   n: "Деловые серии",     k: ["s:ООО", "s:МОС", "s:ВОС"],    b: 9, r: 1600 },
  { id: "vip",   n: "VIP-серии",         k: ["s:ААА", "s:ММР"],             b: 9, r: 1600 },
  { id: "top",   n: "Вершина",           k: ["t:3", "t:4", "t:5"],          b: 15, r: 6000 },
  { id: "leg",   n: "Легенды",           k: ["s:АМР", "s:ЕКХ"],             b: 18, r: 16000 }
];
SETS.forEach(s => Lprops(s, "n"));
const setBonus = () => SETS.reduce((a, s) => a + (S.sets[s.id] ? s.b : 0), 0) / 100;
const setsDone = () => SETS.filter(s => S.sets[s.id]).length;
const setHave = s => s.k.filter(k => S.found[k]).length;
function keyLabel(k) {
  const [t, v] = [k.slice(0, 1), k.slice(2)];
  return t === "t" ? TIERS[+v].name : t === "d" ? v : t === "r" ? L("рег. {0}", v) : v;
}
function setProgress(k) {                               // новый элемент коллекции: показываем, сколько осталось до набора
  const s = SETS.find(x => !S.sets[x.id] && x.k.includes(k)); if (!s) return;
  const have = setHave(s);
  if (s.k.length - have === 1) toast(L("📚 Набору «{0}» не хватает одного номера!", s.n));   // о каждом новом номере не сообщаем — только когда набор почти собран
}
function checkSets() {
  for (const s of SETS) {
    if (S.sets[s.id] || setHave(s) < s.k.length) continue;
    S.sets[s.id] = true; gain(s.r);
    enqueueCinema({ color: "#7dff8a", bg: "#0c2a18", icon: "📚", cls: "long", top: L("Набор коллекции собран"), title: s.n.toUpperCase(), value: s.r, valueLabel: L("НАГРАДА"), valueIcon: "💰", sub: L("+{0}% к доходу гаража навсегда", s.b), confetti: 80 });
  }
}
function setsHTML() {
  let h = `<div class="card sets"><h3>${L("📚 Коллекция")} <small>${L("{0}/{1} наборов · +{2}% к доходу", setsDone(), SETS.length, Math.round(setBonus() * 100))}</small></h3>
    <p class="sets-hint">${L("Собери все номера набора — получишь награду и вечный бонус к доходу. Новые номера дают покупки и слияния.")}</p>`;
  SETS.forEach(s => {
    const done = S.sets[s.id];
    h += `<div class="set ${done ? "done" : ""}"><div class="set-h"><b>${s.n}</b><small>${done ? "✅ +" + s.b + "%" : "+" + s.b + "% · " + fmt(s.r) + " 💰"}</small></div>
      <div class="set-k">${s.k.map(k => `<span class="${S.found[k] ? "on" : ""}">${S.found[k] ? keyLabel(k) : "?"}</span>`).join("")}</div></div>`;
  });
  return h + "</div>";
}

// ===================== АЛЬБОМ НОМЕРОВ =====================
// Большая коллекция на все площадки: каждая клетка — номер с нужным регионом, цифрами, буквами или серией.
// За половину страницы — деньги, за всю страницу — номер и вечный бонус к доходу.
const ALL_REG = [...ELITE_REG, ...NORMAL_REG];
const NICE_DIG = [...new Set([...SPECIAL_DIGITS, ..."123456789".split("").map(x => x + x + x), ..."123456789".split("").map(x => x + "00"), "123", "321", "234", "456"])];
const ALBUM = [
  { id: "reg", n: "Регионы России", ico: "🗺", k: ALL_REG.map(r => "r:" + r), b: 6, plate: 3, hint: "Любой номер с этим регионом" },
  { id: "dig", n: "Красивые цифры", ico: "🔢", k: NICE_DIG.map(d => "d:" + d), b: 6, plate: 3, hint: "Номер с такими цифрами" },
  { id: "let", n: "Три одинаковые буквы", ico: "🔤", k: LETTERS.map(x => "l:" + x), b: 3, plate: 3, hint: "Номер вида А…АА" },
  { id: "combo", n: "Цифры = регион", ico: "🎯", k: ALL_REG.map(r => "c:" + r), b: 6, plate: 3, hint: "Номер, где цифры совпадают с регионом: 077 и 77" },
  { id: "ser", n: "Блатные серии", ico: "🚘", k: [...BLAT_SER, ...LEGEND_SER].map(s => "s:" + s), b: 9, plate: 4, hint: "Номер этой серии" },
  { id: "spec", n: "Особые номера", ico: "🚓", k: ["x:taxi", "x:police", "x:army", "x:diplo"], b: 12, plate: 4, hint: "Такси, полиция, военный и дипломатический — выпадают очень редко" },
  { id: "gov", n: "АМР 97 — суперлегенды", ico: "💎", k: SUPER_DIGITS.map(d => "g:" + d), b: 30, plate: 5, hint: "Суперлегенда с этими цифрами" }
];
ALBUM.forEach(a => Lprops(a, "n", "hint"));
const ALBUM_TOTAL = ALBUM.reduce((a, pg) => a + pg.k.length, 0);
const albumHave = pg => pg.k.filter(k => S.album.got[k]).length;
const albumCount = () => ALBUM.reduce((a, pg) => a + albumHave(pg), 0);
const albumBonus = () => ALBUM.reduce((a, pg) => a + (S.album.rw[pg.id + "2"] ? pg.b : 0), 0) / 100;
const albumHalfCash = () => Math.max(600, Math.round(income() * 1800 / 10) * 10);   // ~30 минут дохода
// награды страницы: 1 — половина собрана, 2 — вся
const albumCan = (pg, st) => !S.album.rw[pg.id + st] && albumHave(pg) >= (st === 1 ? Math.ceil(pg.k.length / 2) : pg.k.length);
const albumReady = () => ALBUM.reduce((a, pg) => a + (albumCan(pg, 1) ? 1 : 0) + (albumCan(pg, 2) ? 1 : 0), 0);
function albumKeys(p) {
  if (p.sk) return ["x:" + p.sk];
  const k = ["r:" + p.reg], ser = seriesOf(p);
  if (NICE_DIG.includes(p.d)) k.push("d:" + p.d);
  if (p.l1 === p.l23[0] && p.l1 === p.l23[1]) k.push("l:" + p.l1);
  if (BLAT_SER.includes(ser) || LEGEND_SER.includes(ser)) k.push("s:" + ser);
  if (ser === GOV_SER && p.reg === GOV_REG && SUPER_DIGITS.includes(p.d)) k.push("g:" + p.d);
  if (isCombo(p)) k.push("c:" + p.reg);
  return k;
}
function albumLabel(k) {
  const [t, v] = [k[0], k.slice(2)];
  if (t === "x") return SPECIAL[v] ? SPECIAL[v].ico : v;
  return t === "l" ? v + "…" + v + v : t === "g" ? "А" + v + "МР" : t === "c" ? v.padStart(3, "0") + "·" + v : v;
}
function albumAdd(p, silent) {
  if (p.country) {
    const key = foreignPlateKey(p.country, p.reg);
    if (!foreignPlate(p.country, p.reg)) S.album.foreign.plates[key] = p.d + " " + p.l23;
    return;
  }
  const before = albumReady();
  for (const k of albumKeys(p)) {
    const pg = ALBUM.find(x => x.k.includes(k));
    if (!pg || S.album.got[k]) continue;
    S.album.got[k] = 1;
    if (!silent) toast(L("📒 В альбом: {0} ({1}/{2})", (k[0] === "r" ? L("регион") + " " : "") + albumLabel(k), albumHave(pg), pg.k.length));
  }
  if (!silent && albumReady() > before) setTimeout(() => toast(L("📒 Награда в альбоме ждёт — загляни в гараж")), 1200);
}
let albumPage = "reg";
function openAlbum(pgId) {
  if (pgId) albumPage = pgId;
  const pg = ALBUM.find(x => x.id === albumPage) || ALBUM[0], have = albumHave(pg), half = Math.ceil(pg.k.length / 2);
  const cell = k => {
    const on = S.album.got[k], t = k[0], v = k.slice(2);
    const sub = t === "r" ? (REGION_NAME[v] || "") : t === "s" ? L("серия") : t === "g" ? "97 RUS" : t === "x" && SPECIAL[v] ? SPECIAL[v].n : "";
    return `<div class="acell ${on ? "on" : ""} t-${t}"><b>${albumLabel(k)}</b>${sub ? `<small>${L(sub)}</small>` : ""}</div>`;
  };
  const rw = (st, need, what) => {
    const got = S.album.rw[pg.id + st], can = albumCan(pg, st);
    return `<div class="qrow"><div><b>${st === 1 ? L("½ страницы") : L("Вся страница")}</b><small>${what}</small></div>
      ${got ? "✅" : `<button class="btn sm ${can ? "green ready" : "alt"}" data-act="albumClaim" data-p="${pg.id}" data-s="${st}" ${can ? "" : "disabled"}>${can ? L("Забрать") : have + "/" + need}</button>`}</div>`;
  };
  openModal(`<h2>${L("📒 Альбом номеров")} <small>${albumCount()}/${ALBUM_TOTAL}</small></h2>
    ${albumCountryTabs("ru")}
    <div class="atabs">${ALBUM.map(x => { const r = albumCan(x, 1) || albumCan(x, 2);
      return `<button class="btn sm ${x.id === pg.id ? "green" : "alt"} ${r ? "ready" : ""}" data-act="album" data-p="${x.id}">${x.ico} ${albumHave(x)}/${x.k.length}</button>`; }).join("")}</div>
    <h3 style="margin:8px 0 2px">${pg.ico} ${pg.n}</h3><p class="hint" style="margin:0 0 8px">${pg.hint}. ${L("Новые номера дают покупки, слияния и тюнинг.")}</p>
    <div class="bar"><i style="width:${have / pg.k.length * 100}%"></i></div>
    <div class="agrid">${pg.k.map(cell).join("")}</div>
    <div class="card quests">${rw(1, half, L("+{0} 💰", fmt(albumHalfCash())))}${rw(2, pg.k.length, L("{0} в гараж и +{1}% к доходу навсегда", TIERS[pg.plate].name, pg.b))}</div>
    <p class="hint">${L("Бонус альбома сейчас: +{0}% к доходу", Math.round(albumBonus() * 100))}</p>
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
}
function albumClaim(id, st) {
  const pg = ALBUM.find(x => x.id === id); if (!pg || !albumCan(pg, st)) return;
  S.album.rw[pg.id + st] = 1; Platform.track("album_" + pg.id + st);
  if (st === 1) { const v = albumHalfCash(); gain(v); toast(L("📒 Альбом: +{0} 💰", fmt(v))); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 16); openAlbum(); }
  else {
    closeModal(); const p = makePlate(pg.plate); markFound(p); keepPlate(p); jackpot(p);
    enqueueCinema({ color: "#7dff8a", bg: "#0c2a18", icon: "📒", cls: "long", top: L("Страница альбома собрана"), title: pg.n.toUpperCase(), value: pg.b, valueLabel: L("% К ДОХОДУ НАВСЕГДА"), valueIcon: "📈", sub: L("+{0}% к доходу гаража навсегда", pg.b), confetti: 100 });
  }
  save(); renderHeader(); if (tab === "garage") renderGarage();
}
// старые сейвы: заполнить альбом тем, что уже есть в гараже и в коллекции
function albumBackfill() {
  for (const p of S.plates) if (!p.bought) albumAdd(p, true);   // номера из МРЭО в альбом не идут
  for (const k of Object.keys(S.found)) if (/^[sdr]:/.test(k) && ALBUM.some(pg => pg.k.includes(k))) S.album.got[k] = 1;
}

// Региональные серии для иностранных бланков и страниц альбома.
const FOREIGN_ALBUM = {
  ua: {
    name: "Украина", example: "AA", regions: {
      AA: "Киев", AI: "Киевская область", AE: "Днепропетровская область", AX: "Харьковская область",
      BH: "Одесская область", BC: "Львовская область", BO: "Тернопольская область", BK: "Ровненская область"
    }
  },
  by: {
    name: "Беларусь", example: "7", regions: {
      1: "Брестская область", 2: "Витебская область", 3: "Гомельская область", 4: "Гродненская область",
      5: "Минская область", 6: "Могилёвская область", 7: "Минск", 8: "Минск"
    }
  }
};
const FOREIGN_LETTERS = [..."ABCEHIKMOPTX"];
const foreignPlateKey = (country, code) => country + ":" + code;
const foreignRegions = country => Object.keys(FOREIGN_ALBUM[country].regions);
function foreignDigits(tier) {
  const a = String(1 + rnd(9)), b = pick([..."0123456789"].filter(d => d !== a));
  if (tier === 5) return pick(["000" + a, a.repeat(4)]);
  if (tier === 4) return a + "000";
  if (tier === 3) return a + b + b + a;
  if (tier === 2) return pick([a + a + b + b, a + b + a + b]);
  const c = pick([..."0123456789"].filter(d => d !== a && d !== b));
  if (tier === 1) return pick([a + a + b + c, b + a + a + c, b + c + a + a]);
  return a + b + c + pick([..."0123456789"].filter(d => d !== a && d !== b && d !== c));
}
const foreignSeries = () => pick(FOREIGN_LETTERS) + pick(FOREIGN_LETTERS);
function foreignCombination(country, tier, held) {
  const regions = foreignRegions(country);
  let plate;
  do {
    plate = { country, l1: "", d: foreignDigits(tier), l23: foreignSeries(), reg: pick(regions) };
  } while (held?.has(plateKey(plate)));
  return plate;
}
function localizePlate(plate, country) {
  if (!Object.hasOwn(FOREIGN_ALBUM, country)) return plate;
  Object.assign(plate, foreignCombination(country, plate.tier, heldKeys()));
  delete plate.sk;
  delete plate.x;
  return plate;
}
function foreignPlate(country, code) {
  const value = S.album.foreign.plates[foreignPlateKey(country, code)];
  return typeof value === "string" && /^[0-9]{4} [ABCEHIKMOPTX]{2}$/.test(value) ? value : "";
}
function renderPlateCountry() {
  const select = $("plateCountry");
  if (!select) return;
  select.value = S.set.plateCountry;
  select.disabled = rolling;
  if ($("plateConsole")) $("plateConsole").dataset.country = S.set.plateCountry;
  if ($("plateChances")) $("plateChances").disabled = rolling;
  select.setAttribute("aria-label", L("Страна номеров"));
}
$("plateCountry")?.addEventListener("change", event => {
  const country = event.target.value;
  if (rolling || (country !== "ru" && !Object.hasOwn(FOREIGN_ALBUM, country))) {
    renderPlateCountry();
    return;
  }
  if (pending) resolvePending(false);
  S.set.plateCountry = country;
  lastRevealed = null;
  startStage();
  renderPacks();
  save();
});
function albumCountryTabs(active) {
  return `<div class="album-countries" role="group" aria-label="${L("Страны альбома")}">
    ${[["ru", "Россия"], ["ua", FOREIGN_ALBUM.ua.name], ["by", FOREIGN_ALBUM.by.name]].map(([id, name]) =>
      `<button type="button" class="btn sm ${active === id ? "green" : "alt"}" aria-pressed="${active === id}" ${id === "ru" ? 'data-act="album"' : `data-act="foreignAlbum" data-country="${id}"`}>${L(name)}</button>`
    ).join("")}
  </div>`;
}
function foreignPlateHTML(p, cls) {
  const cell = (value, type) => `<span class="c${type === "digit" ? "" : " L"}" data-reel="${type}">${escapeHTML(value)}</span>`;
  const digits = [...p.d].map(d => cell(d, "digit")).join("");
  const series = [...p.l23].map(letter => cell(letter, "letter")).join("");
  const region = cell(p.reg, "region");
  const body = p.country === "ua" ? `${region}<span class="country-gap"></span>${digits}<span class="country-gap"></span>${series}`
    : `${digits}<span class="country-gap"></span>${series}<span aria-hidden="true">-</span>${region}`;
  return `<div class="plate country-plate country-${p.country} p${p.tier} ${cls}"><span class="country-mark" aria-hidden="true"><i></i><b>${p.country.toUpperCase()}</b></span><div class="m">${body}</div></div>`;
}
function openForeignAlbum(country) {
  if (!Object.hasOwn(FOREIGN_ALBUM, country)) return;
  const info = FOREIGN_ALBUM[country], regions = Object.entries(info.regions);
  let count = 0;
  const entries = regions.map(([code, name]) => {
    const value = foreignPlate(country, code);
    const [d, l23] = value.split(" ");
    if (value) count++;
    return `<li class="foreign-slot${value ? " collected" : ""}">
      ${value ? plateHTML({ country, reg: code, d, l23, tier: 0 }, "mini") : `<b class="foreign-code">${code}</b>`}
      <small>${L(name)}</small>
    </li>`;
  }).join("");
  openModal(`<div class="foreign-heading">
    <h2>${L("📒 Альбом номеров")}</h2>
    <button type="button" class="btn sm alt" data-act="closeModal" aria-label="${L("Закрыть")}">✕</button>
  </div>
    ${albumCountryTabs(country)}
    <section class="foreign-page">
      <h3>${L(info.name)} <small>${count}/${regions.length}</small></h3>
      <ul class="foreign-grid">${entries}</ul>
    </section>`);
  const box = $("mbox");
  box.scrollTop = 0;
  box.querySelector('.album-countries [aria-pressed="true"]')?.focus({ preventScroll: true });
}

// ===================== ПОМОЩНИК И «ИЩУ НОМЕР» =====================
// Помощник (апгрейд «🤖 Помощник») сам покупает бланки. Настройки: какой бланк, что сразу продавать, автослияние до нужной
// редкости, запас денег, который он не тратит. «Ищу номер» — список желаемого (регион, цифры, серия, три буквы): такой номер
// при любой покупке (своей или помощника), слиянии и подарке сразу запирается 🔒 — его не продаст и не сольёт никто.
const plateStr = p => p.country === "ua" ? `${p.reg} ${p.d} ${p.l23}`
  : p.country === "by" ? `${p.d} ${p.l23}-${p.reg}` : p.l1 + p.d + p.l23 + " " + p.reg;
const WISH_KINDS = [["sp", "Особый номер (такси, полиция…)", ""], ["mask", "Маска — любой номер", "А***АА 77"], ["reg", "Регион", "77"], ["dig", "Цифры", "777"], ["ser", "Серия — 3 буквы", "АМР"], ["let", "Три одинаковые буквы", "А"], ["combo", "Цифры = регион (077 и 77)", ""]];
// маска: 6 знаков номера (* — любой) и, по желанию, регион: «А***АА», «*777**», «Х***ХХ 77», «******199»
function parseMask(s) {
  s = normQ(s).replace(/\?/g, "*");
  const m = /^([АВЕКМНОРСТУХ*])([0-9*]{3})([АВЕКМНОРСТУХ*]{2})([0-9*]{2,3})?$/.exec(s);
  return m ? { num: m[1] + m[2] + m[3], reg: m[4] || "" } : null;
}
const maskStr = m => m.num + (m.reg ? " " + m.reg : "");
function maskMatch(m, p) {
  const s = p.l1 + p.d + p.l23;
  for (let i = 0; i < 6; i++) if (m.num[i] !== "*" && m.num[i] !== s[i]) return false;
  if (m.reg && m.reg !== "*".repeat(m.reg.length)) { if (m.reg.length !== p.reg.length) return false; for (let i = 0; i < m.reg.length; i++) if (m.reg[i] !== "*" && m.reg[i] !== p.reg[i]) return false; }
  return true;
}
const wishLabel = w => w.k === "sp" ? L("особый номер") : w.k === "mask" ? L("маска {0}", w.v) : w.k === "combo" ? L("цифры = регион") : w.k === "reg" ? L("регион {0}", w.v) + (REGION_NAME[w.v] ? " · " + L(REGION_NAME[w.v]) : "") : w.k === "dig" ? L("цифры {0}", w.v) : w.k === "ser" ? L("серия {0}", w.v) : L("буквы {0}", w.v + "…" + w.v + w.v);
const wishMatch = (w, p) => !p.country && (w.k === "sp" ? !!p.sk : p.sk ? false : w.k === "mask" ? maskMatch(parseMask(w.v) || { num: "******", reg: "x" }, p) : w.k === "combo" ? isCombo(p) : w.k === "reg" ? p.reg === w.v : w.k === "dig" ? p.d === w.v : w.k === "ser" ? seriesOf(p) === w.v : p.l1 === w.v && p.l23 === w.v + w.v);
function wishCheck(p) {
  if (!S.bot.wish.length || p.wc) return;
  const w = S.bot.wish.find(x => wishMatch(x, p)); if (!w) return;
  p.wc = 1; p.lock = true; p.wish = 1; w.got = (w.got || 0) + 1; S.bot.found++;
  setTimeout(() => { toast(L("🎯 Выбит номер из «Ищу»: {0} — он под замком 🔒", plateStr(p))); vignette("#43c76b"); fx.confetti(60); }, 400);
  Platform.track("wish_found");
  if (w.once) S.bot.wish = S.bot.wish.filter(x => x !== w);
}
const botEvery = () => 25 / (1 + 0.5 * up("bot"));
const botPack = () => PACKS[S.bot.pack] && S.lvl >= PACKS[S.bot.pack].lvl ? S.bot.pack : "basic";
function botLog(p, a) { S.bot.log.unshift({ p: packSnapPlate(p), a }); S.bot.log = S.bot.log.slice(0, 12); }
function botBuy() {
  const pk = botPack(), c = packPrice(pk);
  if (S.coins - c < Math.max(c * 2, S.bot.reserve)) return;                 // запас денег не трогает
  S.coins -= c; S.bought++; S.bot.n++;
  const r = drawPlate(pk); markFound(r); S.tc[r.tier]++; addXp(PACKS[pk].xp);
  const sellT = S.bot.sell === -2 ? S.set.auto : S.bot.sell;
  if (r.tier <= sellT && !isLocked(r)) { gain(sellVal(r)); S.sold++; botLog(r, "sold"); }
  else {
    keepPlate(r); botLog(r, r.wish ? "wish" : "kept");
    if (r.tier >= 1 && !r.wish) toast(L("🤖 Помощник купил: {0} ({1})", plateStr(r), TIERS[r.tier].name));
  }
  let merged = 0;                                                            // автослияние — только незапертых и не выше выбранной редкости
  if (S.bot.merge >= 1) for (let i = 0; i < 8; i++) { const t = mergeTiers().find(x => x + 1 <= S.bot.merge); if (t == null) break; botLog(mergeTake(t).r, "merge"); merged++; }
  if (merged) toast(L("🤖 Помощник сделал слияний: {0}", merged));
  updatePity(); renderPacks();
}
function openBot(sec) {
  const b = S.bot, lv = up("bot");
  const opt = (k, list) => `<select data-bot="${k}">${list.map(([v, n]) => `<option value="${v}" ${b[k] === v ? "selected" : ""}>${L(n)}</option>`).join("")}</select>`;
  const packs = Object.keys(PACKS).map(k => { const P = PACKS[k], ok = S.lvl >= P.lvl;
    return `<button class="btn sm ${botPack() === k ? "green" : "alt"}" data-act="botSet" data-k="pack" data-v="${k}" ${ok ? "" : "disabled"}>${P.icon} ${P.name.split(/[ -]/)[0]}<small>${ok ? fmt(packPrice(k)) + " 💰" : L("🔒 ур. {0}", P.lvl)}</small></button>`; }).join("");
  const ico = { sold: "💰", kept: "🏠", wish: "🎯", merge: "⚡" };
  openModal(`<h2>${L("🤖 Помощник")}</h2>
    ${lv ? `<div class="card botcard"><div class="setrow"><span><b>${b.on ? L("Работает") : L("Выключен")}</b><small>${L("Ур. {0} · покупает раз в {1} с · куплено {2}", lv, botEvery().toFixed(1), b.n)}</small></span><button class="tog ${b.on ? "on" : ""}" data-act="botSet" data-k="on"></button></div></div>
    <h3>${L("Какой бланк покупать")}</h3><div class="botpacks">${packs}</div>
    <h3>${L("Что сразу продавать")}</h3>${opt("sell", [[-2, "Как «Авто-продажа» в настройках"], [-1, "Ничего — всё в гараж"], [0, "Обычные"], [1, "Обычные и красивые"], [2, "Всё до редких включительно"]])}
    <h3>${L("Автослияние")}</h3>${opt("merge", [[-1, "Выключено — сливаю сам"], [1, "До красивых"], [2, "До редких"], [3, "До блатных"], [4, "До легенд"], [5, "До суперлегенд"]])}
    <h3>${L("Не тратить ниже")}</h3>${opt("reserve", [[0, "Тратить всё"], [1e4, "10 тыс"], [1e5, "100 тыс"], [1e6, "1 млн"], [1e7, "10 млн"], [1e8, "100 млн"], [1e9, "1 млрд"]])}
    <p class="hint">${L("Номера под замком 🔒 помощник не продаёт и не сливает.")}</p>`
    : `<div class="card"><p>${L("Помощника ещё нет — его можно купить во вкладке «⚙ Улучшения» → «🤖 Помощник». Он сам покупает бланки, продаёт ненужное и сливает номера.")}</p><p class="hint">${L("«Ищу номер» работает уже сейчас — и для твоих покупок.")}</p></div>`}
    <h3 id="wishSec">${L("🎯 Ищу номер")} <small>${L("найдено: {0}", b.found)}</small></h3>
    <p class="hint" style="margin-top:0">${L("Номер из списка сразу ставится под замок 🔒 — его не продаст ни помощник, ни авто-продажа, и он не сольётся.")}</p>
    ${b.wish.length ? `<div class="card toplist">${b.wish.map((w, i) => `<div class="toprow"><span>🎯</span><b>${escapeHTML(wishLabel(w))}<small>${w.once ? " · " + L("один раз") : ""}${w.got ? " · " + L("выбито: {0}", w.got) : ""}</small></b><button class="btn sm alt" data-act="wishDel" data-i="${i}">✖</button></div>`).join("")}</div>` : ""}
    <div class="wishadd"><select id="wK">${WISH_KINDS.map(([k, n]) => `<option value="${k}">${L(n)}</option>`).join("")}</select><input id="wV" maxlength="12" placeholder="${L("А***АА 77 · 777 · АМР")}"><button class="btn sm green" data-act="wishAdd">➕</button></div>
    <label class="chk wishonce"><input type="checkbox" id="wOnce" checked> ${L("убрать из списка, когда выбьется")}</label>
    ${lv && b.log.length ? `<h3>${L("Последние покупки помощника")}</h3><div class="botlog">${b.log.map(x => `<div><i>${ico[x.a] || ""}</i>${plateHTML(snapPlate(x.p), "mini")}</div>`).join("")}</div><p class="hint">${L("💰 продал · 🏠 в гараж · 🎯 нашёл из списка · ⚡ слил")}</p>` : ""}
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
  document.querySelectorAll("#mbox [data-bot]").forEach(s => s.onchange = () => { S.bot[s.dataset.bot] = +s.value; save(); toast(L("🤖 Сохранено")); });
  if (sec === "wish") setTimeout(() => { const e = $("wishSec"); if (e) e.scrollIntoView({ block: "start" }); }, 30);
}
function wishAdd() {
  const k = ($("wK") || {}).value; let v = ((($("wV") || {}).value) || "").trim().toUpperCase().replace(/[ABEKMHOPCTYX]/g, c => LAT2CYR[c]); if (k !== "mask") v = v.replace(/\s/g, "");
  if (k === "mask") { const m = parseMask(v); if (!m) return toast(L("Маска — 6 знаков номера и регион, * — любой знак. Например: А***АА, *777**, Х***ХХ 77")); if (!/[^*]/.test(m.num + m.reg)) return toast(L("Укажи хоть один знак, кроме звёздочек")); v = maskStr(m); }
  else if (k === "combo") v = "=";
  else if (k === "sp") v = "*";
  else if (k === "reg") { if (!ALL_REG.includes(v)) return toast(L("Такого региона в игре нет. Есть: {0}", ALL_REG.join(", "))); }
  else if (k === "dig") { if (!/^\d{3}$/.test(v)) return toast(L("Цифры — ровно три, например 777")); }
  else if (k === "ser") { if (!/^[АВЕКМНОРСТУХ]{3}$/.test(v)) return toast(L("Серия — три буквы из: {0}", LETTERS.join(" "))); }
  else { v = v.slice(0, 1); if (!LETTERS.includes(v)) return toast(L("Буква — одна из: {0}", LETTERS.join(" "))); }
  if (S.bot.wish.some(w => w.k === k && w.v === v)) return toast(L("Уже в списке"));
  if (S.bot.wish.length >= 10) return toast(L("Не больше 10 номеров в списке"));
  const w = { k, v, once: !!($("wOnce") || {}).checked, got: 0 };
  const have = S.plates.filter(p => wishMatch(w, p));
  have.forEach(p => { p.lock = true; p.wish = 1; });
  if (have.length && w.once) toast(L("Такой уже есть в гараже ({0} шт.) — поставил замок 🔒", have.length));
  else { S.bot.wish.push(w); toast(have.length ? L("🎯 Добавлено. В гараже уже есть {0} шт. — они под замком 🔒", have.length) : L("🎯 Добавлено — ищем!")); }
  Platform.track("wish_add_" + k); save(); openBot("wish");
}

// ===================== МРЭО: НОМЕР НА ЗАКАЗ =====================
// Игрок собирает номер по символам и видит, как растёт цена. Обычный номер (как в жизни) стоит ~1 млн, а за блатные сочетания
// цена перемножается до триллионов. Купленный номер — под замком, помечен 🏷 и НЕ идёт в альбом, коллекции и «Ищу номер»:
// их по-прежнему надо выбивать.
const ORDER_BASE = 1e6;
const ORDER_SLOTS = ["L", "D", "D", "D", "L", "L", "R", "R", "R"];        // 9-й знак — третья цифра региона (может не быть)
const ORDER_TOP_SUPER = ["001", "002", "003", "004", "005", "006", "007", "008", "009"];
let ord = null;                                                           // { c: [9 знаков, "" — пусто], i: активный слот, sure }
function orderParts(c) {
  const parts = [];
  const l = [c[0], c[4], c[5]], d = c.slice(1, 4).join(""), reg = c[6] + c[7] + (c[8] || "");
  const ser = l.join(""), serOk = l.every(Boolean), dOk = c.slice(1, 4).every(Boolean), rOk = !!(c[6] && c[7]);
  let lf = 1, df = 1, rf = 1;
  if (serOk) {
    if (ser === GOV_SER) { lf = 500; parts.push([L("Серия «АМР» — для «самых важных»"), lf]); }
    else if (LEGEND_SER.includes(ser)) { lf = 120; parts.push([L("Легендарная серия «{0}»", ser), lf]); }
    else if (BLAT_SER.includes(ser)) { lf = 40; parts.push([L("Блатная серия «{0}»", ser), lf]); }
    else if (l[0] === l[1] && l[1] === l[2]) { lf = 15; parts.push([L("Три одинаковые буквы"), lf]); }
    else if (l[0] === l[1] || l[1] === l[2] || l[0] === l[2]) { lf = 2; parts.push([L("Две одинаковые буквы"), lf]); }
  }
  if (dOk) {
    const tri = d[0] === d[1] && d[1] === d[2];
    if (ORDER_TOP_SUPER.includes(d)) df = 60, parts.push([L("Первая десятка «{0}»", d), df]);
    else if (SPECIAL_DIGITS.includes(d)) df = 40, parts.push([L("Счастливые цифры «{0}»", d), df]);
    else if (tri) df = 25, parts.push([L("Три одинаковые цифры"), df]);
    else if (d.endsWith("00")) df = 8, parts.push([L("Круглые цифры"), df]);
    else if (["123", "321", "234", "456", "345", "567", "678", "789"].includes(d)) df = 5, parts.push([L("Лесенка «{0}»", d), df]);
    else if (d[0] === d[2]) df = 2, parts.push([L("Зеркальные цифры"), df]);
    else if (d[0] === d[1] || d[1] === d[2]) df = 1.5, parts.push([L("Две одинаковые цифры"), df]);
  }
  if (rOk) {
    if (ELITE_REG.includes(reg)) { rf = 5; parts.push([L("Столичный регион {0}", reg), rf]); }
    if (dOk && d === reg.padStart(3, "0")) parts.push([L("Цифры = регион"), 3]);
  }
  if (lf >= 40 && df >= 40 && rf >= 5) parts.push([L("ПОЛНЫЙ БЛАТ"), 2]);
  const total = Math.round(parts.reduce((a, p) => a * p[1], ORDER_BASE));
  return { parts, total, done: serOk && dOk && rOk && reg !== "00" && reg !== "000" };
}
const ordPlateObj = c => ({ l1: c[0] || "_", d: [1, 2, 3].map(i => c[i] || "_").join(""), l23: (c[4] || "_") + (c[5] || "_"), reg: (c[6] || "_") + (c[7] || "_") + (c[8] || ""), tier: 0 });
function openOrder() {
  if (!ord) ord = { c: ["", "", "", "", "", "", "", "", ""], i: 0, sure: 0 };
  const c = ord.c, op = orderParts(c), kind = ORDER_SLOTS[ord.i];
  const p = ordPlateObj(c), tierNow = op.done ? classify({ l1: c[0], d: c.slice(1, 4).join(""), l23: c[4] + c[5], reg: c[6] + c[7] + (c[8] || "") }) : 0;
  const cells = c.map((x, i) => `<button class="oslot ${i === ord.i ? "on" : ""} ${ORDER_SLOTS[i] === "R" ? "r" : ""} ${i === 8 ? "opt" : ""}" data-act="ordSlot" data-i="${i}">${x || (i === 8 ? "·" : "_")}</button>`).join("");
  const keys = kind === "L" ? LETTERS : kind === "D" || kind === "R" ? "0123456789".split("") : [];
  const pad = keys.map(k => `<button class="okey" data-act="ordKey" data-k="${k}">${k}</button>`).join("") + (ord.i === 8 ? `<button class="okey wide" data-act="ordKey" data-k="">${L("без 3-й цифры")}</button>` : "");
  const can = op.done && S.coins >= op.total;
  openModal(`<h2>${L("🏛 МРЭО: номер на заказ")}</h2>
    <p class="hint" style="margin-top:-4px">${L("Собери свой номер — хоть как у тебя в жизни. Простой стоит недорого, а за каждое блатное сочетание цена умножается.")}</p>
    <div class="oplate">${plateHTML(Object.assign(p, { tier: tierNow }), "")}</div>
    <div class="oslots">${cells}</div>
    <div class="opad ${kind === "L" ? "letters" : ""}">${pad}</div>
    <div class="row"><button class="btn sm alt" data-act="ordRandom">${L("🎲 Случайный")}</button><button class="btn sm alt" data-act="ordClear">${L("🧹 Сначала")}</button></div>
    <div class="card oprice">
      <div class="orow2"><span>${L("Базовая цена")}</span><b>${fmt(ORDER_BASE)}</b></div>
      ${op.parts.map(([n, m]) => `<div class="orow2 up"><span>${n}</span><b>×${fmt(m)}</b></div>`).join("")}
      <div class="ototal"><small>${L("Итого")}</small><b id="ordTotal">${fmt(op.total)} 💰</b></div>
      ${op.done ? `<small class="ohave">${S.coins >= op.total ? L("У тебя {0} — хватает", fmt(S.coins)) : L("У тебя {0} — не хватает {1}", fmt(S.coins), fmt(op.total - S.coins))}</small>` : `<small class="ohave">${L("Заполни все знаки номера и регион")}</small>`}
    </div>
    <button class="btn ${can ? (ord.sure ? "red" : "green") : "alt"}" data-act="ordBuy" ${can ? "" : "disabled"}>${ord.sure ? L("Точно купить за {0}? Нажми ещё раз", fmt(op.total)) : L("🏛 Оформить номер")}</button>
    <p class="hint">${L("Купленный номер сразу под замком 🔒 и помечен 🏷. Он не засчитывается в альбом, коллекции и «Ищу номер» — их нужно выбивать.")}</p>
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
  const tot = $("ordTotal"); if (tot && ord.prev != null && ord.prev !== op.total) { tot.classList.remove("bump"); void tot.offsetWidth; tot.classList.add(op.total > ord.prev ? "bump" : "drop"); if (op.total > ord.prev * 5) { Snd.rise(0.6); buzz(20); } }
  ord.prev = op.total;
}
function ordKey(k) {
  ord.sure = 0; ord.c[ord.i] = k;
  if (ord.i === 7 && !k) ord.c[8] = "";
  ord.i = Math.min(8, ord.i + 1);
  if (ord.i === 8 && !ord.c[6]) ord.i = 6;
  openOrder();
}
function ordBuy() {
  const op = orderParts(ord.c); if (!op.done || S.coins < op.total) return;
  const c = ord.c, want = { l1: c[0], d: c.slice(1, 4).join(""), l23: c[4] + c[5], reg: c[6] + c[7] + (c[8] || "") };
  if (heldKeys().has(plateKey(want))) { Snd.err(); return toast(L("Номер {0} уже стоит у тебя в гараже", plateStr(want))); }
  if (!ord.sure) { ord.sure = 1; return openOrder(); }
  const p = customPlate(want);
  p.lock = true; p.bought = 1; p.paid = op.total;
  S.coins -= op.total; keepPlate(p); Platform.track("mreo_buy_" + p.tier);
  ord = null; closeModal(); save(); renderHeader();
  if (p.tier >= 3) jackpot(p); else { fx.confetti(80); Snd.win(2); toast(L("🏛 Номер {0} оформлен и стоит в гараже 🔒", plateStr(p))); }
  if (tab === "garage") renderGarage();
}

// ===================== ОХОТА: ЦЕНА ПО РИСУНКУ, ОСОБЫЕ НОМЕРА, ПЕРЕБИВКА, КАТАЛОГ =====================
// Цена номера внутри редкости зависит от рисунка и региона (те же правила, что в МРЭО, но мягко: ×0.7…×3 к базовой цене редкости).
const PAT_BASE = [1, 1.5, 5, 200, 600, 300000];       // «обычный» множитель МРЭО для каждой редкости — относительно него и считаем
function patParts(p) { return orderParts([p.l1, ...p.d, p.l23[0], p.l23[1], ...p.reg.padEnd(3, " ").split("").map(x => x.trim())]); }
function patMult(p, tier) {
  if (p.sk) return SPECIAL[p.sk].m;
  const M = patParts(p).total / ORDER_BASE;
  return clamp(1 + 0.4 * Math.log10(M / PAT_BASE[tier]), 0.7, 3);
}
const plateValue = (p, tier) => nice(TIERS[tier].val * patMult(p, tier));
// особые номера: очень редко выпадают из бланков, всегда «легенда» по редкости, у каждого свой цвет и вид, сразу под замком
const SPECIAL = {
  taxi:   { n: "Такси", ico: "🚕", w: 40, m: 1 },
  police: { n: "Полиция", ico: "🚓", w: 30, m: 1.3 },
  army:   { n: "Военный", ico: "🪖", w: 20, m: 1.6 },
  diplo:  { n: "Дипломатический", s: "Дипломат", ico: "🎌", w: 10, m: 2.4 }
};
Object.values(SPECIAL).forEach(s => Lprops(s, ...(s.s ? ["n", "s"] : ["n"])));
const SPEC_P = { basic: 0.0008, prem: 0.003, elite: 0.006, black: 0.02 };   // шанс особого номера за бланк (удача усиливает корнем)
const specChance = id => Math.min(0.1, (SPEC_P[id] || 0) * Math.sqrt(luckMult()));
function makeSpecial(packId) {
  const tot = Object.values(SPECIAL).reduce((a, s) => a + s.w, 0); let r = Math.random() * tot, sk = "taxi";
  for (const k in SPECIAL) { r -= SPECIAL[k].w; if (r <= 0) { sk = k; break; } }
  const p = randPlate(pick(ALL_REG)), x = sk === "diplo" ? String(1 + rnd(999)).padStart(3, "0") : String(rnd(10));
  if (sk === "diplo") p.d = String(1 + rnd(150)).padStart(3, "0");
  const pl = { id: S.nid++, l1: p.l1, d: p.d, l23: p.l23, reg: p.reg, sk, x, tier: 4, got: Date.now(), pack: packId, lock: true };
  const held = heldKeys(); for (let i = 0; i < 400 && held.has(plateKey(pl)); i++) respecDigits(pl);
  pl.val = plateValue(pl, 4); return pl;
}
const specChars = p => p.sk === "taxi" ? [[p.l1, 1], [p.l23[0], 1], [" ", 2], ...[...p.d].map(c => [c, 0])]
  : p.sk === "police" ? [[p.l1, 1], [" ", 2], ...[...(p.d + p.x)].map(c => [c, 0])]
  : p.sk === "army" ? [...[...(p.d + p.x)].map(c => [c, 0]), [" ", 2], [p.l23[0], 1], [p.l23[1], 1]]
  : [...[...p.d].map(c => [c, 0]), [" ", 2], ["CD", 1], [" ", 2], ...[...p.x].map(c => [c, 0])];
const specStr = p => specChars(p).map(c => c[0]).join("").replace(/\s+/g, " ").trim() + " " + p.reg;

// ----- перебить регион или буквы: рулетка за деньги (номер всё равно нужно «выбить»)
const rerollCost = (p, what) => packPrice("elite") * (what === "reg" ? 3 : 5) * Math.max(1, p.tier);
function rerollPlate(id, what) {
  const p = S.plates.find(x => x.id === id); if (!p || p.bought || p.sk) return;
  const cost = rerollCost(p, what); if (S.coins < cost) return toast(L("Нужно {0} 💰", fmt(cost)));
  S.coins -= cost; Platform.track("reroll_" + what);
  const old = Object.assign({}, p), oldTier = p.tier;
  const held = heldKeys(p);
  const regions = p.country ? foreignRegions(p.country) : ALL_REG;
  for (let i = 0; i < 200; i++) {
    if (what === "reg") { let r; do { r = pick(regions); } while (r === old.reg && regions.length > 1); p.reg = r; }
    else if (p.country) p.l23 = foreignSeries();
    else { p.l1 = pick(LETTERS); p.l23 = pick(LETTERS) + pick(LETTERS); }
    if (!held.has(plateKey(p))) break;
  }
  if (!p.country) { p.tier = classify(p); p.val = plateValue(p, p.tier); }
  delete p.wc; markFound(p);
  const up_ = p.tier > oldTier, down = p.tier < oldTier, col = TIERS[p.tier].color;
  openModal(`<h2>${what === "reg" ? L("🎲 Перебить регион") : L("🎲 Перебить буквы")}</h2>
    <div class="reroll"><div class="rr-old">${plateHTML(old, "small")}<small>${TIERS[oldTier].name} · ${fmt(old.val)}</small></div><div class="rr-arrow">➜</div>
    <div class="rr-new rolling" id="rrNew">${plateHTML(old, "")}</div></div><p id="rrTxt" class="hint">${L("Крутим…")}</p>
    <div class="row" id="rrBtns" style="visibility:hidden"><button class="btn alt" data-act="rerollAgain" data-id="${p.id}" data-w="${what}">${L("🎲 Ещё раз · {0}", fmt(rerollCost(p, what)))}</button><button class="btn green" data-act="closeModal">${L("Готово")}</button></div>`, true);
  Snd.rise(0.8);
  let n = 0; const tick = setInterval(() => {
    const el = $("rrNew"); if (!el) return clearInterval(tick);
    const fields = what === "reg" ? { reg: pick(regions) } : p.country ? { l23: foreignSeries() } : { l1: pick(LETTERS), l23: pick(LETTERS) + pick(LETTERS) };
    const fake = { ...p, ...fields, tier: 0 };
    el.innerHTML = plateHTML(fake, ""); if (++n > 12) {
      clearInterval(tick); el.classList.remove("rolling"); el.innerHTML = plateHTML(p, "pop");
      $("rrTxt").innerHTML = `<b style="color:${col}">${TIERS[p.tier].name}</b> · ${fmt(p.val)} 💰 ${up_ ? "· " + L("редкость выросла!") : down ? "· " + L("редкость упала") : ""}`;
      $("rrBtns").style.visibility = ""; modalLocked = false;
      if (up_) { Snd.win(Math.min(p.tier, 4)); fx.confetti(60 + p.tier * 20); vignette(col); } else Snd.keep();
      if (up_ && p.tier >= 3) setTimeout(() => { closeModal(); jackpot(p); }, 900);
      save(); renderHeader(); if (tab === "garage") renderGarage();
    }
  }, 80);
}

// ----- каталог шансов: по каждому бланку — пример номера, шанс и цена каждой редкости и особых номеров
const CAT_EX = [["К", "245", "УХ", "52"], ["В", "100", "ВВ", "116"], ["М", "777", "ОС", "50"], ["О", "555", "ОО", "199"], ["Е", "001", "КХ", "77"], ["А", "007", "МР", "97"]];
const FOREIGN_EX = ["2458", "4911", "3388", "7007", "7000", "7777"];
let catPack = "basic";
function openCatalog(id) {
  if (id) catPack = id;
  const P = PACKS[catPack];
  const country = S.set.plateCountry, foreign = FOREIGN_ALBUM[country];
  const odds = plateDropOdds(catPack, !!foreign);
  const tabs = Object.keys(PACKS).map(k => `<button class="btn sm ${k === catPack ? "green" : "alt"}" data-act="catalog" data-p="${k}" aria-pressed="${k === catPack}">${PACKS[k].name.split(/[ -]/)[0]}</button>`).join("");
  const rows = TIERS.map((t, i) => { const pc = odds.tiers[i]; if (pc <= 0) return "";
    const e = CAT_EX[i], ex = foreign ? { country, d: FOREIGN_EX[i], l23: "AB", reg: foreign.example, tier: i }
      : { l1: e[0], d: e[1], l23: e[2], reg: e[3], tier: i };
    return `<div class="catrow" style="--cc:${t.color}">${plateHTML(ex, "small")}<div><b style="color:${t.color}">${t.name}</b><small>${L("цена {0}–{1} 💰", fmt(nice(t.val * 0.7)), fmt(nice(t.val * 3)))}</small></div><div class="catpc"><b>${pctStr(pc)}%</b><small>${L("1 из {0}", fmt(Math.max(1, Math.round(100 / pc))))}</small></div></div>`; }).join("");
  const specRows = !odds.special ? "" : Object.keys(SPECIAL).map(k => { const s = SPECIAL[k], tot = Object.values(SPECIAL).reduce((a, x) => a + x.w, 0), pc = odds.special * s.w / tot;
    const ex = { l1: "А", d: "123", l23: "ВС", reg: "77", sk: k, x: k === "diplo" ? "045" : "4", tier: 4 };
    return `<div class="catrow sp">${plateHTML(ex, "small")}<div><b>${s.ico} ${s.s || s.n}</b><small>${L("особый номер · ×{0} к цене легенды", s.m)}</small></div><div class="catpc"><b>${pctStr(pc)}%</b><small>${L("1 из {0}", fmt(Math.round(100 / pc)))}</small></div></div>`; }).join("");
  openModal(`<div class="plate-catalog">
    <h2>${L("Шансы выпадения")}</h2><div class="plate-catalog-tabs">${tabs}</div>
    <div class="plate-catalog-pack"><strong>${P.name}</strong><span>${fmt(packPrice(catPack))} 💰</span></div>
    ${S.lvl < P.lvl ? `<p class="hint">${L("🔒 с {0} уровня", P.lvl)}</p>` : ""}
    ${plateOddsChart(odds)}
    <p class="hint">${L("Шансы с учётом удачи. Подарки и гарантированные номера идут отдельно.")}</p>
    <details class="odds"><summary>${L("Примеры номеров и цены")}</summary><div class="catlist">${rows}</div>
      ${specRows ? `<h3>${L("✨ Особые номера")}</h3><div class="catlist">${specRows}</div>` : ""}
    </details>
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button></div>`);
}

// ===================== ОФОРМЛЕНИЕ: РАМКИ НОМЕРА, ЭФФЕКТЫ, ИНТЕРЬЕР ГАРАЖА =====================
// Покупается навсегда, видно в своём гараже, в профиле и тем, кто смотрит твой гараж.
// p — за монеты (простое, без анимаций), st — за звёзды Telegram (анимированное; цены дублируются в server/src/worker.js, ITEMS: cos_<вид>_<id>),
// vip — входит в пакет «Хозяин района» (cos_vip, 99 ⭐): рамка, эффект, интерьер и золотое имя с короной в рейтинге, у друзей и в профиле.
const COS = {
  hold: [{ id: "chrome", n: "Хромовая рамка", p: 2e6 }, { id: "carbon", n: "Карбон", p: 2e7 }, { id: "red", n: "Красный клуб", p: 1e8 }, { id: "gold", n: "Золотая рамка", p: 1e9 },
    { id: "neon", n: "Неоновая подсветка", st: 25 }, { id: "diamond", n: "Бриллиантовая рамка", st: 49 }, { id: "royal", n: "Королевская рамка", vip: 1 }],
  fx: [{ id: "gloss", n: "Глянец", p: 5e6 }, { id: "shadow", n: "Тень", p: 1e8 },
    { id: "shine", n: "Блеск", st: 25 }, { id: "neon", n: "Неон", st: 35 }, { id: "spark", n: "Искры", st: 39 }, { id: "fire", n: "Огонь", st: 49 }, { id: "crown", n: "Корона", vip: 1 }],
  gar: [{ id: "brick", n: "Кирпичный бокс", p: 1e7 }, { id: "under", n: "Подземный паркинг", p: 3e8 },
    { id: "show", n: "Шоурум", st: 35 }, { id: "elite", n: "Элитный паркинг", st: 49 }, { id: "palace", n: "Дворец", vip: 1 }]
};
Object.values(COS).forEach(a => a.forEach(x => Lprops(x, "n")));
const NEON_FRAME_ITEM = "cos_hold_neon";
const NEON_FRAME = COS.hold.find(x => x.id === "neon");
function neonPreviewPrice() {
  return hasFeaturedShop() && S.tut === -1 && !S.cos.own.includes("hold:neon") ? priceOf(NEON_FRAME_ITEM, NEON_FRAME.st) : null;
}
function openNeonPreview(back) {
  const price = neonPreviewPrice();
  if (!price) return;
  const own = S.plates[0];
  const plate = own || { l1: "А", d: "777", l23: "АА", reg: "77", tier: 3 };
  const backAction = back === "shop" ? 'data-act="shop"' : back === "cos" ? 'data-act="cos" data-t="hold"' : 'data-act="closeModal"';
  openModal(`<h2>${NEON_FRAME.n}</h2>
    <div class="shop-neon-preview oh-neon"><small>${own ? "На твоём номере" : "На примере номера"}</small>${plateHTML(plate, "mid other")}</div>
    <p>Рамка включится сразу и останется на всех твоих номерах навсегда.</p>
    <button class="btn star shopbtn" type="button" data-act="shopBuy" data-k="${NEON_FRAME_ITEM}"><span>Купить рамку</span><b>${price}</b></button>
    <button class="btn alt" type="button" ${backAction}>${back === "shop" || back === "cos" ? "Назад" : "Закрыть"}</button>`);
}
const VIP_ST = 99;
const isVip = () => !!S.cos.vip;
// покупка за звёзды пришла (или подарок из админки): cos_hold_neon … / cos_vip
const COS_PAID = () => Object.keys(COS).flatMap(k => COS[k].filter(x => x.st || x.vip).map(x => [k, x]));   // всё, что за звёзды и из пакета
function cosRevoke(vipOnly) {
  const drop = COS_PAID().filter(([, x]) => !vipOnly || x.vip).map(([k, x]) => k + ":" + x.id);
  S.cos.own = S.cos.own.filter(o => !drop.includes(o));
  for (const k of Object.keys(COS)) if (S.cos[k] && !S.cos.own.includes(k + ":" + S.cos[k]) && !COS[k].find(x => x.id === S.cos[k] && x.p)) S.cos[k] = "";
  S.cos.vip = 0; applyCos(); sendState();
}
function cosGrant(item) {
  if (item === "uncos_vip" || item === "uncos_all") { cosRevoke(item === "uncos_vip"); toast(item === "uncos_vip" ? L("👑 «Хозяин района» снят") : L("🎨 Платное оформление снято")); return true; }
  if (item === "cos_all") {
    for (const [k, x] of COS_PAID()) if (!S.cos.own.includes(k + ":" + x.id)) S.cos.own.push(k + ":" + x.id);
    item = "cos_vip";                                     // и сразу надеть королевский пакет
  }
  if (item === "cos_vip") {
    S.cos.vip = 1; for (const [k, id] of [["hold", "royal"], ["fx", "crown"], ["gar", "palace"]]) { if (!S.cos.own.includes(k + ":" + id)) S.cos.own.push(k + ":" + id); S.cos[k] = id; }
    applyCos(); sendState();
    enqueueCinema({ color: "#ffd23f", bg: "#2a1f05", icon: "👑", top: L("Пакет оформления"), title: L("ХОЗЯИН РАЙОНА"), sub: L("Королевская рамка, корона и дворец — а твоё имя теперь золотое с короной в рейтинге, у друзей и в профиле. Все видят!"), confetti: 160 });
    return true;
  }
  const m = /^cos_(hold|fx|gar)_(\w+)$/.exec(item), x = m && COS[m[1]].find(y => y.id === m[2]); if (!x) return false;
  if (!S.cos.own.includes(m[1] + ":" + x.id)) S.cos.own.push(m[1] + ":" + x.id); S.cos[m[1]] = x.id;
  applyCos(); sendState(); fx.confetti(90); Snd.win(3); toast(L("🎨 «{0}» — твоё навсегда!", x.n));
  return true;
}
const COS_TABS = [["hold", "🖼 Рамки номера"], ["fx", "✨ Эффекты"], ["gar", "🏠 Гараж"]];
let cosTab = "hold";
function applyCos() {
  document.body.className = document.body.className.replace(/\bhold-\w+/g, "").trim() + (S.cos.hold ? " hold-" + S.cos.hold : "");
  const g = $("tab-garage"); if (g) g.className = g.className.replace(/\bgar-\w+/g, "").trim() + (S.cos.gar ? " gar-" + S.cos.gar : "");
}
function openCos(t) {
  if (t) cosTab = t;
  const ex = { l1: "А", d: "777", l23: "АА", reg: "77", tier: 3 };
  const list = COS[cosTab].filter(x => S.cos.own.includes(cosTab + ":" + x.id) || x.p || (x.st && sells("cos_" + cosTab + "_" + x.id, x.st))).map(x => {   // платное — только там, где его продают
    const own = S.cos.own.includes(cosTab + ":" + x.id), on = S.cos[cosTab] === x.id;
    const prev = cosTab === "hold" ? `<div class="oh-${x.id}">${plateHTML(ex, "small other")}</div>` : cosTab === "fx" ? `<div class="ppins pfx-${x.id}">${plateHTML(ex, "small")}</div>` : `<div class="garswatch gar-${x.id}">🚘</div>`;
    const btn = on ? `<button class="btn sm alt" data-act="cosSet" data-k="${cosTab}" data-v="">${L("✓ Снять")}</button>`
      : own ? `<button class="btn sm green" data-act="cosSet" data-k="${cosTab}" data-v="${x.id}">${L("Надеть")}</button>`
      : cosTab === "hold" && x === NEON_FRAME && neonPreviewPrice() ? `<button class="btn sm alt" data-act="neonPreview" data-back="cos">Примерить</button>`
      : x.vip ? (sells("cos_vip", VIP_ST) ? `<button class="btn sm star" data-act="shopBuy" data-k="cos_vip">👑 ${priceOf("cos_vip", VIP_ST)}</button>` : "")
      : x.st ? `<button class="btn sm star" data-act="shopBuy" data-k="cos_${cosTab}_${x.id}">${priceOf("cos_" + cosTab + "_" + x.id, x.st)}</button>`
      : `<button class="btn sm ${S.coins >= x.p ? "green" : "alt"}" data-act="cosBuy" data-k="${cosTab}" data-v="${x.id}" ${S.coins >= x.p ? "" : "disabled"}>${fmt(x.p)} 💰</button>`;
    const tag = x.vip ? `<small class="cvip">${L("👑 из пакета «Хозяин района»")}</small>` : x.st ? `<small class="cst">${L("✨ с анимацией")}</small>` : "";
    return `<div class="cosrow ${on ? "on" : ""} ${x.vip ? "vip" : x.st ? "st" : ""}"><div class="cosprev">${prev}</div><div class="cosn"><b>${x.n}</b>${own ? `<small>${L("куплено")}</small>` : tag}</div>${btn}</div>`;
  }).join("");
  const vipBox = isVip() ? `<div class="vipbox own"><b>👑 ${L("Ты — Хозяин района")}</b><small>${L("Золотое имя с короной видят все: в рейтинге, у друзей и в профиле")}</small></div>`
    : sells("cos_vip", VIP_ST) ? `<div class="vipbox"><div class="vipb-h">👑 ${L("Хозяин района")}</div>
      <div class="vipb-prev oh-royal pfx-crown">${plateHTML({ l1: "А", d: "001", l23: "МР", reg: "97", tier: 5 }, "mid other")}</div>
      <ul><li>${L("Королевская рамка на всех номерах")}</li><li>${L("Эффект «Корона» у закреплённых номеров")}</li><li>${L("Интерьер «Дворец» в гараже")}</li><li><b>${L("Золотое имя с 👑 в рейтинге, у друзей и в профиле — видят все")}</b></li></ul>
      <button class="btn star" data-act="shopBuy" data-k="cos_vip">${L("Стать Хозяином района")} · ${priceOf("cos_vip", VIP_ST)}</button></div>` : "";
  openModal(`<h2>${L("🎨 Оформление")}</h2><div class="atabs">${COS_TABS.map(([k, n]) => `<button class="btn sm ${k === cosTab ? "green" : "alt"}" data-act="cos" data-t="${k}">${L(n)}</button>`).join("")}</div>
    <p class="hint">${cosTab === "hold" ? L("Рамка на всех твоих номерах — в гараже, профиле и рейтинге.") : cosTab === "fx" ? L("Эффект у номеров, закреплённых в профиле.") : L("Интерьер твоего гаража — его видят все, кто к тебе заходит.")} ${L("Покупается навсегда.")}</p>
    ${vipBox}<div class="card coslist">${list}</div><button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
}
function cosBuy(k, id) {
  const x = COS[k].find(y => y.id === id); if (!x || !x.p || S.cos.own.includes(k + ":" + id)) return;   // за монеты — только простое
  if (S.coins < x.p) return toast(L("Нужно {0} 💰", fmt(x.p)));
  S.coins -= x.p; S.cos.own.push(k + ":" + id); S.cos[k] = id; Platform.track("cos_" + k + "_" + id);
  applyCos(); fx.confetti(70); Snd.win(2); toast(L("🎨 «{0}» — твоё навсегда!", x.n)); save(); sendState(); renderHeader(); openCos();
}

// ===================== СЮЖЕТ: персонажи, диалоги, обучение, главы =====================
// Все персонажи вымышленные. Реплики — массивы [кто, текст]; текст переводится при показе.
const upSum = () => UPS.reduce((a, u) => a + up(u.id), 0);
const garageVal = () => S.plates.reduce((a, p) => a + p.val, 0);
const hasBlat = () => S.tc[3] + S.tc[4] + S.tc[5] >= 1 || S.mergeBest >= 3;
const hasLegend = () => S.tc[4] + S.tc[5] >= 1 || S.mergeBest >= 4;
const CHARS = {
  valera: { n: "Дядя Валера",      i: "👴", c: "#ffd23f" },
  artur:  { n: "Артур «Номерной»", i: "😎", c: "#ff3d71" },
  tamara: { n: "Тамара",           i: "👩‍🦰", c: "#4fc3f7" },
  gosha:  { n: "Гоша-блогер",      i: "🤳", c: "#b388ff" },
  sanych: { n: "Сан Саныч",        i: "🧔", c: "#7dff8a" },
  liza:   { n: "Лиза",             i: "👩‍💼", c: "#ff9a3c" }
};
Object.values(CHARS).forEach(c => Lprops(c, "n"));
const CLIENT_LINE = { tamara: "Чтобы как у людей!", gosha: "Для ролика, бро!", sanych: "На дачу ездить солидно", liza: "Клиенту в подарок" };
const DUEL = 15000;                                     // стоимость гаража Артура в главе «Дуэль»
// задание: c — условие, либо v/n — счётчик с прогресс-баром
const STORY = [
  { t: "Гараж на окраине", r: 200,
    intro: [],
    tasks: [{ t: "Пройди обучение у дяди Валеры", c: () => S.tut < 0 }],
    outro: [["valera", "Ну всё, гараж твой. Держи на развитие — и не подведи старика!"]] },
  { t: "Первые клиенты", r: 400,
    intro: [["tamara", "Здравствуйте! Мне сказали, тут номера продают… Нужен красивый, чтобы как у людей!"],
            ["valera", "Видал? Клиенты пошли. Заказы теперь во вкладке «Заказы» — платят больше, чем скупщики."]],
    tasks: [{ t: "Выполни 2 заказа", v: () => S.ordersDone, n: 2 }, { t: "Сделай 3 слияния", v: () => S.merges, n: 3 }],
    outro: [["tamara", "Ой, какая красота! Всем подругам расскажу!"], ["valera", "Сарафанное радио — лучшая реклама. Молодец!"]] },
  { t: "Соперник", r: 800, title: "Коллекционер",
    intro: [["artur", "Это что, гараж? Я думал, сарай. И номера у тебя — как у курьера."],
            ["valera", "Не слушай его, это Артур «Номерной», главный коллекционер района. Собери пару наборов и добудь блатной — пусть знает."]],
    tasks: [{ t: "Собери 2 набора коллекции", v: setsDone, n: 2 }, { t: "Выбей или слей блатной номер", c: hasBlat }],
    outro: [["artur", "Ладно, признаю: для новичка неплохо. Но до меня тебе далеко."]] },
  { t: "Большая ставка", r: 1500, title: "Рисковый",
    intro: [["artur", "Настоящие коллекционеры номера не копят — тюнингуют. Слабо рискнуть по-крупному?"],
            ["valera", "Возьми его на слабо. Только с головой: ставь то, что не жалко."]],
    tasks: [{ t: "Удачные улучшения в «Тюнинге»", v: () => S.forge.wins, n: 3 }, { t: "Купи улучшения", v: upSum, n: 5 }],
    outro: [["artur", "…Хм, рука у тебя лёгкая. Но это ещё ничего не значит."]] },
  { t: "Дуэль", r: 3000, title: "Гроза Артура",
    intro: [["artur", "Давай по-честному: чей гараж дороже — тот и король района. Мой стоит 15 000."],
            ["valera", "Номера в гараже считаются по стоимости. Сливай, тюнингуй — и обгони его!"]],
    tasks: [{ t: "Гараж дороже, чем у Артура", v: garageVal, n: DUEL }, { t: "Достигни 8 уровня", v: () => S.lvl, n: 8 }],
    outro: [["artur", "Не может быть… Ладно. Район твой. Но в Москве тебя съедят."], ["valera", "Слышал? Москва зовёт. Готовься к переезду."]] },
  { t: "Переезд в Москву", r: 5000, title: "Столичный",
    intro: [["valera", "В Москве номера дороже, а связи важнее денег. Переедешь — начнёшь с нуля, но со связями ⭐."],
            ["valera", "Переезд — во вкладке «Ещё», с 10 уровня. А гараж я за тобой придержу."]],
    tasks: [{ t: "Достигни 10 уровня", v: () => S.lvl, n: 10 }, { t: "Переезжай в Москву (престиж)", c: () => S.prest >= 1 }],
    outro: [["valera", "Ну как столица? Говорят, там уже про тебя спрашивают."], ["artur", "Ты и тут? Ну, посмотрим, кто кого."]] },
  { t: "Охота за АМР", r: 20000, title: "Король номеров",
    intro: [["gosha", "Бро, ходит слух: где-то есть «АМР» 97-го с красивыми цифрами. Найдёшь — сниму про тебя ролик!"],
            ["artur", "Я ищу его пять лет. Удачи, новичок."]],
    tasks: [{ t: "Выбей или слей легенду", c: hasLegend }, { t: "Собери наборы коллекции", v: setsDone, n: 8 }, { t: "Добудь суперлегенду", c: () => S.tc[5] >= 1 || S.mergeBest >= 5 }],
    outro: [["gosha", "Миллион просмотров за ночь! Ты теперь легенда, бро!"], ["artur", "…Снимаю шляпу. Король номеров — ты."], ["valera", "Я всегда знал. Горжусь, племяш!"]] }
];
const taskDone = t => t.c ? !!t.c() : t.v() >= t.n;
function renderGoal() {                                 // блок над бланками: текущая глава и её задания
  const el = $("goal"), C = STORY[S.story.ch]; let h;
  if (!C) h = `<span>👑</span><div class="gbody"><b>${L("История пройдена!")}</b><br><small>${L("Ты — король номеров. Охоться за суперлегендами и собирай коллекцию дальше.")}</small></div>`;
  else h = `<span>📖</span><div class="gbody"><small class="gch">${L("Глава {0} · {1}", S.story.ch + 1, L(C.t))}</small>` +
    C.tasks.map(t => { const d = taskDone(t), v = t.v ? Math.min(t.v(), t.n) : 0;
      return `<div class="gt ${d ? "ok" : ""}">${d ? "✅" : "▫️"} ${L(t.t)}${t.v && !d ? ` <small>(${fmt(v)}/${fmt(t.n)})</small>` : ""}</div>` +
        (t.v && !d ? `<div class="gbar"><i style="width:${v / t.n * 100}%"></i></div>` : ""); }).join("") +
    `<small>${L("Награда:")} ${fmt(C.r)} 💰${C.title ? " · " + L("титул «{0}»", L(C.title)) : ""}</small></div>`;
  el.style.display = "flex"; el.dataset.act = "storyReplay";
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function checkStory() {                                 // вступление главы → задания → финал с наградой
  const C = STORY[S.story.ch]; if (!C) return;
  if (!S.story.intro) { S.story.intro = true; save(); renderGoal(); if (C.intro.length) say(C.intro); return; }
  if (!C.tasks.every(taskDone)) return;
  const n = S.story.ch + 1;
  S.story.ch++; S.story.intro = false; gain(C.r); if (C.title) S.title = C.title;   // награда записана сразу, сцены — следом
  Platform.track("chapter_" + S.story.ch);
  save(); renderGoal(); renderHeader(); syncNav();
  say(C.outro, () => enqueueCinema({ color: "#ffd23f", bg: "#2a2005", icon: "📖", cls: "long", top: L("Глава {0} пройдена", n), title: L(C.t).toUpperCase(),
    value: C.r, valueLabel: L("НАГРАДА"), valueIcon: "💰", sub: C.title ? L("Новый титул: «{0}»", L(C.title)) : "", confetti: 90 }));
}
function sayOnce(id, lines) { if (S.story.ev[id]) return; S.story.ev[id] = 1; say(lines); }
function storyEvents() {                                // короткие реплики на яркие моменты
  if (S.tut >= 0) return;
  if (hasBlat()) sayOnce("blat", [["valera", "Вот это да, блатной! Я такой первый раз увидел через год таксования."]]);
  if (hasLegend()) sayOnce("leg", [["valera", "Племяш… это легенда. Я такую видел один раз в жизни — и то издалека."], ["artur", "Откуда?! Ладно, не задавайся."]]);
  if (S.forge.tries > S.forge.wins) sayOnce("ffail", [["valera", "Мастер дал — мастер взял. Не вешай нос, в следующий раз повезёт."]]);
  if (S.ordersDone >= 5) sayOnce("ord5", [["gosha", "Бро, я про твой гараж пост запилил. Жди клиентов!"]]);
  if (S.plates.length >= slots()) sayOnce("full", [["valera", "Гараж забит! Сливай одинаковые номера или купи места в «Апгрейдах»."]]);
}

// ---------- окно реплик ----------
const Talk = { q: [], cur: null, i: 0, typeT: null, full: "" };
const TK = { el: $("talk") }; ["dim", "hole", "finger", "box", "ava", "name", "text", "next", "skip", "choice"].forEach(k => TK[k] = TK.el.querySelector(".tk-" + k));
function say(lines, then, choice) { Talk.q.push({ lines: lines.slice(), then, choice }); }
const talkBusy = () => rolling || forging || miniRun || jpState || cinemaQueue.length || $("dcOv")?.classList.contains("on") || !$("modal").classList.contains("hidden") || !$("menu").classList.contains("hidden");
function tkSet(who, text) {
  const c = CHARS[who]; TK.box.style.setProperty("--cc", c.c); TK.ava.textContent = c.i; TK.name.textContent = c.n;
  clearInterval(Talk.typeT); Talk.full = text; let i = 0; TK.text.textContent = "";
  Talk.typeT = setInterval(() => { i += 2; TK.text.textContent = text.slice(0, i); if (i % 8 === 0) Snd.tick(i); if (i >= text.length) { clearInterval(Talk.typeT); Talk.typeT = null; } }, 22);
}
function tkFinish() { if (!Talk.typeT) return false; clearInterval(Talk.typeT); Talk.typeT = null; TK.text.textContent = Talk.full; return true; }
function dlgLine() { const [who, text] = Talk.cur.lines[Talk.i]; tkSet(who, L(text)); }
function dlgNext() {
  if (tkFinish()) return;
  if (++Talk.i < Talk.cur.lines.length) return dlgLine();
  dlgClose();
}
function dlgClose() {
  tkFinish();
  const then = Talk.cur.then;
  Talk.cur = null; TK.el.classList.add("hidden"); TK.choice.hidden = true;
  if (then) then();
}
function dlgStart(item) {
  Talk.cur = item; Talk.i = 0; Tut.block = false; Tut.txt = "";
  TK.el.className = "dlg"; TK.box.className = "tk-box bottom"; TK.skip.style.display = "none";
  TK.next.style.display = item.choice ? "none" : "";
  TK.choice.hidden = !item.choice;
  TK.hole.style.display = TK.finger.style.display = "none";   // подсветка от обучения в диалоге не нужна
  dlgLine();
}

// ---------- обучение: дядя Валера подсвечивает нужную кнопку ----------
// el — что подсветить (строка или функция), done — когда шаг пройден, next — шаг с кнопкой «Дальше», free — не блокировать другие нажатия
const forgeEl = () => !S.forge.sel.length ? (forgeView === "mine" ? "#fgrid .fcard" : '[data-act="forgeView"][data-v="mine"]')
  : !S.forge.target ? (forgeView === "targets" ? "#fgrid .fcard" : '[data-act="forgeView"][data-v="targets"]') : "#btnSpin";
const TUT = [
  { say: "Здорово, племяш! Я — дядя Валера. Отдаю тебе свой старый гараж: будешь собирать красивые номера. Я подскажу, что к чему.", next: true },
  { say: "Вот бланк номера. Жми — посмотрим, что выпадет!", el: '[data-act="buy"][data-pack="basic"]', done: () => S.drawn >= 1 },
  { say: "Есть! Ставь его в гараж — номера в гараже приносят деньги каждую секунду.", el: '[data-act="keepPending"]', done: () => S.plates.length >= 1 && !pending },
  { say: "А ещё я оставил тебе машину. Загляни во вкладку «Тачки».", el: 'nav button[data-tab="cars"]', done: () => tab === "cars" },
  { say: "Поставь на машину свой номер, и она начнёт приносить доход.", el: '#tab-cars.on [data-act="dcPick"]', free: true, done: () => !!S.dc?.cars.some(car => car.pl != null) },
  { say: () => tab !== "buy" ? L("Вернись к бланкам, чтобы собрать ещё номера.") : L("Обычные номера — тоже не мусор. Купи ещё бланков, пока не наберётся три одинаковых ({0}/3).", Math.min(tierCount(0), 3)), el: () => tab !== "buy" ? 'nav button[data-tab="buy"]' : '[data-act="buy"][data-pack="basic"]', done: () => tab === "buy" && !!document.querySelector(".mergebtn") },
  { say: "А теперь фокус: три одинаковых номера сливаем в один получше. Жми!", el: ".mergebtn", done: () => S.merges >= 1 },
  { say: "Загляни в гараж — там твоя коллекция.", el: 'nav button[data-tab="garage"]', done: () => tab === "garage" },
  { say: "Собираешь наборы — получаешь награду и вечный бонус к доходу. Первый набор ты уже собрал!", el: "#tab-garage .sets .set", next: true, free: true },
  { say: "Хочешь рискнуть? В «Тюнинге» номер можно поднять подороже… или потерять.", el: 'nav button[data-tab="forge"]', done: () => tab === "forge" },
  { say: () => !S.forge.sel.length ? L(forgeView === "mine" ? "Отметь номер, который поставишь на кон." : "Открой «Мои номера» и отметь, что ставишь.")
      : !S.forge.target ? L(forgeView === "targets" ? "Выбери, во что превратить. Чем дешевле цель — тем выше шанс." : "Теперь открой «Выбери цель».")
      : L("Жми «Прокачать»! Первый раз мастер точно не подведёт."), el: forgeEl, free: true, done: () => S.forge.tries >= 1 },
  { say: "Видал, как стрелка крутится? Но в другой раз может и не повезти. Возвращайся к бланкам.", el: 'nav button[data-tab="buy"]', done: () => tab === "buy" },
  { say: "Кончатся деньги — таксуй, как я в молодости. Тапни пару раз!", el: "#btnTaxi", done: () => S.taxis >= Tut.base + 3 },
  { say: "Всё, дальше сам. Над бланками будут задания — по ним и иди. Удачи, племяш!", next: true }
];
TUT.forEach(s => typeof s.say === "string" && Lprops(s, "say"));
const Tut = { block: false, target: null, txt: "", base: 0, scrolled: -1 };
const shown = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
function tutHide() { TK.el.classList.add("hidden"); Tut.block = false; Tut.target = null; }
function tutGo(n) {
  const completed = S.tut === TUT.length - 1 && n === TUT.length;
  S.tut = n >= TUT.length ? -1 : n; Tut.base = S.taxis; Tut.txt = "";
  if (S.tut === -1) {
    Platform.track(n === -1 ? "tut_skip" : "tut_done");
    renderPacks();
  } else if (n > 0) Platform.track("tut_" + n);
  save(); tutHide(); renderGoal(); renderSubs();
  if (completed && hasFeaturedShop() && starterOn()) {
    const price = Platform.name === "tg" ? `${STARTER_ST} звёзд` : priceOf("starter", STARTER_ST);
    say([["valera", `Ну всё, освоился, племяш! Хочешь побыстрее раскрутить гараж? В наборе за ${price} — блатной номер, монеты и двойной доход на час.`]], null, openStarterOffer);
  }
}
function tutTick() {
  const st = TUT[S.tut]; if (!st) return tutGo(-1);
  if (st.done && st.done()) return tutGo(S.tut + 1);
  const sel = typeof st.el === "function" ? st.el() : st.el;
  const tg = sel ? [...document.querySelectorAll(sel)].find(shown) : null;
  if (sel && !tg) { tutHide(); return; }                // нужная кнопка ещё не на экране — ждём
  if (tg && Tut.scrolled !== S.tut) { Tut.scrolled = S.tut; tg.scrollIntoView({ block: "center", behavior: "smooth" }); }
  TK.el.className = tg ? "" : tonAds?.enabled ? "dlg tg-tutorial" : "dlg"; Tut.target = tg; Tut.block = !st.free;
  TK.next.style.display = st.next ? "" : "none"; TK.skip.style.display = "";
  const txt = typeof st.say === "function" ? st.say() : st.say;
  if (txt !== Tut.txt) { Tut.txt = txt; tkSet("valera", txt); }
  if (!tg) { TK.hole.style.display = TK.finger.style.display = "none"; TK.box.className = "tk-box bottom"; return; }
  const r = tg.getBoundingClientRect(), pad = 6, low = r.top + r.height / 2 > innerHeight * 0.55;
  Object.assign(TK.hole.style, { display: "block", left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
  TK.hole.classList.toggle("dim", !st.free);
  TK.box.className = "tk-box " + (low ? "top" : "bottom");
  TK.finger.style.display = "block"; TK.finger.textContent = low ? "👇" : "👆"; TK.finger.classList.toggle("up", !low);
  TK.finger.style.left = r.left + r.width / 2 - 18 + "px"; TK.finger.style.top = (low ? r.top - 46 : r.bottom + 4) + "px";
}
TK.el.addEventListener("click", e => {
  if (Talk.cur?.choice) {
    const picked = e.target.closest("[data-choice]")?.dataset.choice;
    if (!picked) return tkFinish();
    const open = Talk.cur.choice;
    dlgClose();
    if (picked === "open") open();
    return;
  }
  if (Talk.cur) return dlgNext();
  if (e.target.closest(".tk-skip")) { tutGo(-1); toast(L("Обучение пропущено")); return; }
  const st = TUT[S.tut]; if (st && st.next && !tkFinish()) tutGo(S.tut + 1);
});
document.addEventListener("click", e => {               // во время подсказки нажимается только подсвеченная кнопка
  if (!Tut.block || TK.el.classList.contains("hidden") || e.target.closest('#talk, #subgate, [data-act="tonAds"]')) return;
  if (Tut.target && Tut.target.contains(e.target)) return;
  e.stopPropagation(); e.preventDefault();
}, true);
setInterval(() => {
  if (TUNING_DEMO || Talk.cur) return;
  if (talkBusy()) { if (!TK.el.classList.contains("hidden")) tutHide(); return; }
  if (Talk.q.length) return dlgStart(Talk.q.shift());
  if (S.tut >= 0) return tutTick();
  checkStory();
}, 200);

// ===================== ИСТОРИЯ НОМЕРА =====================
// Все истории вымышленные: любые совпадения с реальными людьми и организациями случайны.
const REGION_NAME = {
  "77": "Москва", "97": "Москва", "99": "Москва", "177": "Москва", "197": "Москва", "199": "Москва", "777": "Москва", "799": "Москва",
  "02": "Башкортостан", "102": "Башкортостан", "16": "Татарстан", "116": "Татарстан", "50": "Московская область", "90": "Московская область",
  "750": "Московская область", "52": "Нижегородская область", "63": "Самарская область", "163": "Самарская область", "66": "Свердловская область",
  "196": "Свердловская область", "74": "Челябинская область", "174": "Челябинская область", "78": "Санкт-Петербург", "178": "Санкт-Петербург",
  "86": "Ханты-Мансийский округ", "123": "Краснодарский край", "93": "Краснодарский край", "161": "Ростовская область", "95": "Чечня",
  "54": "Новосибирская область", "24": "Красноярский край"
};
const REGION_FACT = {
  "Москва": "Столичный регион: в пробках здесь номер видят чаще, чем где-либо.", "Санкт-Петербург": "Номер видел столько разводных мостов, что мог бы вести экскурсии.",
  "Татарстан": "Здесь любят хорошие машины и красивые номера — в регионе целая культура «номерного» тюнинга.", "Краснодарский край": "Номер много раз ездил к морю и знает все курортные пробки.",
  "Свердловская область": "Номер зимовал на Урале и не боится никаких морозов.", "Новосибирская область": "Для этого номера −35 — это «лёгкая прохлада».",
  "Московская область": "Номер знает все дачные дороги и каждую яму на трассе.", "Башкортостан": "Номер пробовал настоящий башкирский мёд — и теперь гордится этим.",
  "Челябинская область": "Номер вырос рядом с заводами и любит всё железное.", "Самарская область": "Номер ездил вдоль Волги и обожает закаты.",
  "Ростовская область": "Номер знает вкус настоящего донского арбуза.", "Нижегородская область": "Номер помнит, как выглядит Волга с высокого берега.",
  "Красноярский край": "Номер пережил зиму, от которой замёрзли бы даже пингвины.", "Ханты-Мансийский округ": "Номер возил вахтовиков и знает цену тёплой печке.", "Чечня": "Номер видел горные серпантины и не боится крутых поворотов."
};
const SERIES_STORY = {
  "АМР": ["Среди автолюбителей — номер-легенда: говорят, его узнают с первого взгляда.", "Про серию «АМР» в интернете больше мифов, чем фактов — в этом её шарм.", "Коллекционеры готовы часами спорить, кто и когда ездил с такими номерами.", "Считается самой «громкой» серией в игре: другие водители на дороге невольно уступают."],
  "ЕКХ": ["Три буквы, о которых ходит больше всего слухов на автофорумах.", "Серия стала нарицательной: «как с ЕКХ» говорят про машину, которой все уступают.", "Старые номера этой серии считаются раритетом, их показывают на выставках.", "Владельцы шутят, что у них не номер, а пропуск в любую пробку."],
  "ООО": ["Тройная «О» — любимая серия солидных деловых людей.", "Среди водителей ходит шутка: «ООО» — «Обгоняю Охотно Окружающих».", "Такие номера любят ставить на чёрные седаны с тонировкой.", "В коллекционных кругах «ООО» ценят за красоту: три круглые буквы смотрятся как бусы."],
  "МОС": ["Серия «МОС» — «столичная» по звучанию: в ней слышится название города.", "Машины с ней часто можно увидеть в центре города у больших кабинетов.", "Коллекционеры любят, что слово читается целиком: М-О-С.", "Владельцы шутят, что у них номер «московского разлива»."],
  "ВОС": ["«ВОС» — серия с характером: коротко, звучно и запоминается.", "Говорят, такой номер выбирают те, кто любит спокойную и уверенную езду.", "В автомобильных клубах серию «ВОС» уважают за редкость.", "Некоторые читают «ВОС» как «Вот Он Сам»."],
  "ААА": ["Три первые буквы алфавита — как «пятёрка с плюсом» для номера.", "«ААА» — VIP-серия: такие номера мгновенно привлекают внимание.", "Есть байка, что номер «ААА» никогда не стоит в очереди.", "Коллекционеры называют «ААА» тройной «пятёркой» среди номеров."],
  "ММР": ["«ММР» — загадочная серия «больших людей»: точно никто ничего не знает.", "На автофорумах споры об этой серии идут годами и никогда не заканчиваются.", "Читают как «Мур-мур»: владелец-кошатник уверен, что это знак судьбы.", "Номер из тех, что запоминают, даже если видели секунду."]
};
const DIGIT_STORY = {
  "777": ["«Три топора» — цифры удачи; такой номер стоит дороже обычного.", "Владельцы «777» уверяют, что светофор для них всегда зелёный."],
  "007": ["Номер агента: «лицензия на обгон».", "Владелец «007» обязательно говорит: «Меня зовут… Номер»."],
  "001": ["Первый номер в серии — мечта коллекционеров.", "Из-за «001» владелец чувствует себя капитаном всей улицы."],
  "999": ["Три девятки — максимум по цифрам, выше уже не бывает.", "Девятки — любимые цифры тех, кто не признаёт полумер."],
  "888": ["Восьмёрки — любимое число многих бизнесменов: они символизируют достаток.", "С такими цифрами парковщики здороваются первыми."],
  "555": ["Три пятёрки: идеальная оценка в дневнике автолюбителя.", "Номер «555» хорошо ложится в память и в рекламу."],
  "666": ["Число зверя — берут те, кто не боится суеверий.", "Владелец «666» говорит, что никто не подрезает — боятся."],
  "100": ["Круглая сотня — запоминается с первого раза.", "«100» — как отличная оценка в школьном аттестате."]
};
const NICK = [
  ["«Тихий работяга»", "«Серая мышка»", "«Дачный рассвет»", "«Колёсный трудяга»", "«Дорожный скромник»", "«Старожил»"],
  ["«Зеркальце»", "«Ровный»", "«Счастливая тройка»", "«Красавчик»", "«Симметричный»", "«Номер-открытка»"],
  ["«Золотая рыбка»", "«Фиолетовый гость»", "«Редкая птица»", "«Находка года»", "«Тот самый»", "«Вот это повезло»"],
  ["«Главный по трассе»", "«Тяжёлая артиллерия»", "«Дорогой гость»", "«Громкое имя»", "«Мэтр»", "«Красная дорожка»"],
  ["«Легенда»", "«Король дороги»", "«Тот, кому уступают»", "«Номер из учебника»", "«Живой миф»", "«Император трассы»"],
  ["«Госномер»", "«Спецсерия»", "«Первое лицо трассы»", "«Номер вне очереди»"]
];
const OWNERS = [
  ["водитель маршрутки", "студент-заочник", "пенсионер-дачник", "курьер", "дядя Ашот-таксист", "продавец шаурмы", "школьный учитель физкультуры", "наладчик станков"],
  ["автолюбитель-коллекционер", "владелец автомойки", "блогер про тачки", "фермер из пригорода", "молодой предприниматель", "дизайнер интерьеров", "тренер по рыбалке", "хозяин пекарни"],
  ["бизнесмен средней руки", "директор рынка", "известный тренер", "владелец сети шиномонтажей", "хозяин ресторана грузинской кухни", "руководитель строительной фирмы", "ювелир с Арбата", "продюсер местных звёзд"],
  ["директор крупного холдинга", "владелец сети заправок", "«друг одного очень занятого человека»", "основатель логистической империи", "хозяин горнолыжного курорта", "дама из высшего общества", "коллекционер с тремя гаражами"],
  ["«человек, которого лучше не обгонять»", "миллиардер-затворник", "бывший чемпион, ставший магнатом", "«тот, кого всегда пропускают»", "владелец острова и автопарка", "анонимный коллекционер из Швейцарии"],
  ["специальный гараж", "«очень важное ведомство»", "водитель, которому не задают вопросов", "кортеж, о котором не пишут в новостях"]
];
const CARS = [
  // без марок: товарные знаки в игре не используем (правила VK Mini Apps, п. 2.1.4)
  ["потрёпанный хэтчбек", "бюджетный седан", "старенькая «семёрка»", "маленький городской седан", "универсал «для дачи»", "недорогой кроссовер"],
  ["семейный седан", "городской кроссовер", "аккуратный лифтбек", "японский седан", "компактный хэтчбек", "минивэн для большой семьи"],
  ["седан бизнес-класса", "немецкий седан", "премиальный кроссовер", "универсал с полным приводом", "шведский внедорожник", "большой японский внедорожник"],
  ["представительский седан", "британский внедорожник", "спортивный кроссовер", "гран-туризмо", "огромный внедорожник", "американский внедорожник"],
  ["чёрный лимузин", "отечественный лимузин", "седан с тонировкой", "кортеж из трёх одинаковых машин", "английский лимузин", "лимузин на заказ"],
  ["лимузин с мигалкой", "чёрный внедорожник сопровождения", "бронированный седан", "головная машина кортежа"]
];
const EVENTS = [
  "Трижды попадал в ДТП и ни разу не был виноват.", "Шесть часов простоял в пробке на Садовом.", "Сменил четырёх владельцев через «Авито».", "Был выигран в карты, о чём владелец до сих пор молчит.",
  "Его угоняли, но нашли через неделю на соседней улице.", "Участвовал в свадебном кортеже и украсил капот лентами.", "Попал в кадр дорожной камеры — штраф так и не пришёл.",
  "Простоял в гараже 5 лет, пока владелец был «в командировке».", "Проехал через всю страну по трассе «Байкал» и обратно.", "Был снят в кино, но вырезали на монтаже.",
  "Когда-то его перепутали с другим номером, и владельцу пришла чужая квитанция.", "Однажды замёрз в −40 и завёлся только на третий день.", "Участвовал в дрэге на пустыре и занял второе место.",
  "Побывал на выставке «Гаражные сокровища» и получил диплом.", "Его фотографировали туристы — и выложили в соцсети.", "Прошёл ТО без единого замечания (в это никто не поверил).",
  "Был потерян в «Авито» и найден по объявлению через полгода.", "Съездил на дачу и вернулся с ведром огурцов на заднем сиденье.", "Побывал на заправках всех цветов радуги.",
  "Ездил с прицепом на дачу тридцать раз и ни разу не застрял.", "Попал под ливень, и владелец клялся, что видел на капоте радугу.", "Однажды хозяин забыл его на парковке торгового центра на неделю.",
  "Стал героем местной газеты: «Номер, который все запомнили».", "Был подарен на юбилей в красивой коробке.", "Однажды ночью проехал сквозь туман, как в кино."
];
const OPENINGS = [
  ["Появился на свет в скромной очереди в отделении.", "Достался владельцу, который просто пришёл за любым номером.", "Выдан без лишней суеты — обычный будний день.", "Его никто не выбирал, он выбрал владельца сам."],
  ["Владелец долго выбирал именно такие цифры.", "Выдан в день, когда оператор улыбнулся и сказал: «Красивые!»", "Повторяющиеся цифры сразу привлекли внимание.", "Его бережно хранили в сейфе как талисман."],
  ["Выпал по случайности, но владелец сразу понял: это знак.", "Достался только тому, кто пришёл ровно в 9:00 и не ушёл.", "Попал к владельцу после трёх неудачных попыток.", "О нём заранее шептались в очереди."],
  ["Этот номер не продаётся — он «находит» владельца сам.", "Говорят, ему предшествовала долгая тишина и важные звонки.", "Получить его удавалось только по знакомству… так говорят.", "Появился там, где его никто не ждал, и все замолчали."],
  ["Номер-миф: о нём слышали все, но видели немногие.", "Его владелец до сих пор отказывается называть цену.", "По легенде, ему не нужен был ни фонарь, ни сирена — достаточно было появиться.", "Говорят, один его вид останавливает споры на парковке."],
  ["Такие номера не выдают в обычном окне — их выдают по списку.", "Спецсерия «АМР» 97 региона: в очереди за ней не стоят.", "Номер из тех, перед которыми открывают шлагбаум без вопросов."]
];
const ENDINGS = [
  "С тех пор он ездит и не жалуется.", "Теперь у него новая жизнь и новый хозяин — это ты.", "Вся история уместилась на одной странице блокнота.",
  "Его ещё долго вспоминали во дворе.", "Говорят, он приносит удачу — но только если вовремя мыть машину.", "Теперь он твой, береги его.",
  "Кому-то он просто номер, а для тебя — часть коллекции.", "Он ещё напишет свою главу — в твоём гараже.", "Старожилы двора до сих пор вспоминают, как он проезжал мимо.", "Его можно узнать из тысячи — по характеру."
];
const RUMORS = [
  ["Говорят, он дружит со всеми парковочными местами.", "Ходит слух, что он пережил три кризиса и не потерял в цене.", "Люди шепчутся, что он заводится с полоборота даже в мороз."],
  ["Говорят, он приносит удачу в мелких делах.", "Ходят слухи, что рядом с ним не бывает проколов.", "Коллекционеры уверяют, что цены на такие растут по весне."],
  ["Утверждают, что его владельцы выигрывали в лотерею.", "Ходит молва, что он всегда находит место на парковке.", "Рассказывают, что рядом с ним любое такси приезжает быстрее."],
  ["Шепчутся, что рядом с ним даже светофоры работают лучше.", "Ходят слухи, что при его виде другие водители вежливее.", "Говорят, он знает короткие дороги, которых нет на картах."],
  ["Рассказывают, что у него есть свой водитель, свой гараж и своё мнение.", "Шепчутся, что в день его появления на улице сам собой убирается мусор.", "Ходят легенды, что он никогда не стоял в очереди на заправке."],
  ["Говорят, при его виде перекрывают полосу.", "Шепчутся, что его не останавливают даже на посту.", "Ходят слухи, что за ним всегда едет ещё одна машина."]
];
function hashSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function plateInfo(p, canSell) {
  const r = seeded(hashSeed(p.l1 + p.d + p.l23 + p.reg)), pi = a => Math.floor(r() * a.length), pk = a => L(a[pi(a)]);
  const ser = seriesOf(p), regRu = !p.country && REGION_NAME[p.reg], region = p.country ? FOREIGN_ALBUM[p.country].regions[p.reg] : regRu;
  const regName = region ? L(region) : L("регион {0}", p.reg), year = 2004 + Math.floor(r() * 20), t = p.tier;
  const yr = n => Math.min(2026, year + n);
  const own = pk(OWNERS[t]), own2 = pk(OWNERS[Math.min(TOP, t + (r() < 0.5 ? 0 : 1))]), car = pk(CARS[t]), nick = pk(NICK[t]);
  const facts = [];
  if (SERIES_STORY[ser]) { const st = SERIES_STORY[ser], a = pi(st); let b = pi(st); if (b === a) b = (a + 1) % st.length; facts.push(L(st[a]), L(st[b])); }
  if (DIGIT_STORY[p.d]) facts.push(pk(DIGIT_STORY[p.d]));
  if (ELITE_REG.includes(p.reg)) facts.push(L("Регион {0} — «столичный»: такие номера дают ощущение статуса, хотя сам регион ничего не значит.", p.reg));
  else facts.push(L("Регион {0} — {1}.", p.reg, regName) + (REGION_FACT[regRu] ? " " + L(REGION_FACT[regRu]) : ""));
  if (ser === GOV_SER && p.reg === GOV_REG) facts.push(L("«АМР» с 97 регионом — спецсерия: такие номера в народе считают государственными, поэтому в игре они всегда легендарные, а с особыми цифрами (001–009, 100 или три одинаковые) — суперлегендарные."));
  if (t === 1) facts.push(L("Красивые номера — повторяющиеся цифры и буквы или «зеркала» — продаются в разы дороже обычных."));
  if (t === 0) facts.push(L("Ничем не примечательный номер. Но у каждой цифры есть своя история."));
  const legend = pk(OPENINGS[t]) + " " + pk(EVENTS) + " " + pk(ENDINGS);
  const tl = [
    `<b>${year}</b> — ${L("выдан в регионе: {0}.", regName)}`,
    `<b>${yr(1 + Math.floor(r() * 3))}</b> — ${L("первый владелец: {0}. Ездил на {1}.", own, car)}`,
    `<b>${yr(3 + Math.floor(r() * 4))}</b> — ${pk(EVENTS)}`
  ];
  if (t >= 1) tl.push(`<b>${yr(6 + Math.floor(r() * 4))}</b> — ${L("перешёл к новому владельцу: {0}.", own2)}`);
  if (t >= 2) tl.push(`<b>${yr(8 + Math.floor(r() * 5))}</b> — ${L("продан через посредника за {0} ₽ (по слухам).", fmt(20000 + Math.floor(r() * 500000) * (t - 1)))}`);
  tl.push(`<b>${L("Сегодня")}</b> — ${p.got ? L("попал к тебе {0}.", new Date(p.got).toLocaleDateString(I18N.loc)) : L("у тебя в гараже.")}`);
  const pr = PACKS.basic.w[t], rum = [pk(RUMORS[t]), pk(RUMORS[t])];
  return `<h2 class="t${t}">${L(["Обычный номер", "Красивый номер", "Редкий номер", "Блатной номер", "Легендарный номер", "Суперлегендарный номер"][t])}</h2><div style="margin-bottom:4px"><b>${nick}</b></div>${plateHTML(p, "")}${p.bought ? `<p class="hint" style="margin:6px 0 0">${L("🏷 Оформлен в МРЭО на заказ за {0} 💰 — не идёт в альбом и коллекции", fmt(p.paid || 0))}</p>` : ""}
    <p style="font-size:12px;color:#8d99b3;margin:10px 0">${L("Цена {0} 💰 · доход +{1}/30 сек · шанс из обычного бланка ≈ {2}%", fmt(sellVal(p)), incStr(plateInc(p) * PAY_SEC), pctStr(pr))}</p>
    ${(() => { if (p.sk || p.country) return ""; const m = p.val / TIERS[t].val, parts = patParts(p).parts.map(x => x[0]).filter(x => !/ПОЛНЫЙ/.test(x));
      return Math.abs(m - 1) > 0.04 ? `<p class="patline">${m > 1 ? L("💎 Цена ×{0} к обычному «{1}»: {2}", m.toFixed(2), TIERS[t].name, parts.join(", ") || L("удачный рисунок")) : L("Цена ×{0} к обычному «{1}» — рисунок попроще", m.toFixed(2), TIERS[t].name)}</p>` : ""; })()}
    <div class="card" style="text-align:left"><h3>${L("🧾 О номере")}</h3>${facts.map(f => `<p style="margin:0 0 6px;font-size:13px;color:#cfd6e6">${f}</p>`).join("")}</div>
    <div class="card" style="text-align:left"><h3>${L("📖 Легенда номера")}</h3><p style="margin:0;font-size:13px;color:#cfd6e6">${legend}</p></div>
    <div class="card" style="text-align:left"><h3>${L("📜 История")} <small>${L("(вымышленная)")}</small></h3>${tl.map(x => `<div class="tl">${x}</div>`).join("")}</div>
    <div class="card" style="text-align:left"><h3>${L("🗣 Слухи")}</h3>${rum.map(x => `<p style="margin:0 0 6px;font-size:13px;color:#cfd6e6">• ${x}</p>`).join("")}</div>
    ${Platform.canShare && t >= 2 ? `<button class="btn alt" data-act="brag" data-id="${p.id}">${L("📤 Похвастаться другу")}</button>` : ""}
    ${canSell ? `<button class="btn ${isLocked(p) ? "green" : "alt"}" data-act="lockPlate" data-id="${p.id}" data-info="1">${p.lock ? L("🔒 Под замком — не сливать и не продавать (снять)") : S.prof.pins.includes(p.id) ? L("🔒 Защищён: закреплён в профиле") : L("🔓 Поставить замок: не сливать и не продавать")}</button>` : ""}
    ${canSell && !p.bought && !p.sk ? `<div class="row"><button class="btn sm alt" data-act="reroll" data-id="${p.id}" data-w="reg">${L("🎲 Перебить регион · {0}", fmt(rerollCost(p, "reg")))}</button><button class="btn sm alt" data-act="reroll" data-id="${p.id}" data-w="let">${L("🎲 Перебить буквы · {0}", fmt(rerollCost(p, "let")))}</button></div>` : ""}
    ${canSell ? `<button class="btn alt" data-act="pinPlate" data-id="${p.id}">${S.prof.pins.includes(p.id) ? L("📌 Открепить из профиля") : L("📌 Закрепить в профиле")}</button>` : ""}
    ${canSell && !isLocked(p) ? `<button class="btn green" data-act="sellFromInfo" data-id="${p.id}">${L("Продать за {0}", fmt(sellVal(p)))}</button>` : ""}
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`;
}
let lastRevealed = null;
function showInfo(id) {
  const p = S.plates.find(x => x.id === id) || (lastRevealed && lastRevealed.id === id ? lastRevealed : null);
  if (p) { openModal(plateInfo(p, S.plates.some(x => x.id === id))); Snd.click(); }
}

// ===================== МОДАЛКИ =====================
let modalLocked = false;
function openModal(html, locked) {
  const box = $("mbox");
  const wasAdmin = box.classList.contains("admin-box");
  box.innerHTML = html;
  const admin = !!box.querySelector(".admin-panel");
  box.classList.toggle("admin-box", admin);
  if (admin || wasAdmin) box.scrollTop = 0;
  $("modal").classList.remove("hidden");
  modalLocked = !!locked;
}
let dailyAfter = false;                                // ежедневный бонус ждёт, пока закроют окно офлайн-дохода
let vkOfflineFrom = localSaveTime, vkWelcomeReady = false, vkOffline = null;
function closeModal() {
  if ($("vkOfflineReward") && !$("modal").classList.contains("hidden")) vkOffline = null;
  if ($("tgOfflineReward")) tgOffline = null;
  $("modal").classList.add("hidden"); modalLocked = false; if (miniRun) { miniRun.run = false; miniRun = null; }
  if (plateBatchState) {
    plateBatchState = null;
    skipPlateBatch?.();
    skipPlateBatch = null;
    rolling = false;
    renderPacks();
  }
  if (dailyAfter) { dailyAfter = false; setTimeout(checkDaily, 400); }
  showVkWelcome();
  if (window.onModalClosedClubPromo) setTimeout(() => window.onModalClosedClubPromo(), 450);
}
$("modal").addEventListener("click", e => { if (e.target === $("modal") && !modalLocked) closeModal(); });

function settleVkOffline() {
  const seconds = vkOfflineFrom ? Math.min((Date.now() - vkOfflineFrom) / 1000, 3600) : 0;
  const coins = seconds > 30 && S.plates.length ? Math.floor(income() * seconds * 0.5) : 0;
  if (coins > 0) {
    gain(coins);
    vkOffline = { coins, busy: false };
    save(); cloudFlush(true); renderHeader(); refreshDisabled();
  }
  vkWelcomeReady = true;
  showVkWelcome();
}
function showVkWelcome() {
  if (!vkWelcomeReady || !$("menu").classList.contains("hidden") || !$("modal").classList.contains("hidden") || $("dcOv")?.classList.contains("on")) return;
  vkWelcomeReady = false;
  if (!vkOffline) { if (S.drawn >= 3) setTimeout(checkDaily, 700); return; }
  const { coins } = vkOffline;
  dailyAfter = S.drawn >= 3;
  openModal(`<section id="vkOfflineReward" class="offline-reward"><h2>🌙 Пока тебя не было</h2>
    <p>Твой гараж заработал</p><div class="offline-amount">+${coins.toLocaleString(I18N.loc)} 💰</div>
    <button id="vkOfflineAd" class="btn star shopbtn hidden" type="button" data-act="vkOfflineDouble"><span>Удвоить за рекламу</span><b>${(coins * 2).toLocaleString(I18N.loc)} 💰</b></button>
    <button id="vkOfflineCollect" class="btn alt" type="button" data-act="closeModal">Забрать</button></section>`);
  syncVkOfflineAd();
}
function syncVkOfflineAd() {
  const button = $("vkOfflineAd");
  if (!button || !vkOffline) return;
  button.classList.toggle("hidden", !Platform.adsOK && !vkOffline.busy);
  button.disabled = vkOffline.busy;
  $("vkOfflineCollect").disabled = vkOffline.busy;
}
async function doubleVkOffline() {
  const reward = vkOffline;
  if (!reward || reward.busy || !Platform.adsOK) return;
  reward.busy = true; modalLocked = true; syncVkOfflineAd();
  const ok = await Platform.rewarded();
  if (ok) {
    gain(reward.coins); save(); cloudFlush(true); renderHeader(); refreshDisabled();
    toast(L("Удвоено! +{0} 💰", fmt(reward.coins))); Snd.sell(); fx.confetti(40);
    if (vkOffline === reward) closeModal();
  } else if (vkOffline === reward) {
    reward.busy = false; modalLocked = false; syncVkOfflineAd();
    toast("Реклама не завершилась. Обычная награда доступна.");
  }
}

// ===================== ПЛАТФОРМЫ =====================
// Всё, что зависит от площадки (Яндекс Игры, VK, ...), — в platform.js; здесь только реакция игры.
function setPaused(p) {
  hidden = p;
  checkVkPostReturn(p);
  if (A.ctx) p ? A.ctx.suspend() : A.ctx.resume();
  if (!p) {
    lastTick = Date.now();
    if (tonAds?.enabled !== false) refreshTonAds();
  }
}
document.addEventListener("visibilitychange", () => setPaused(document.hidden));
document.addEventListener("contextmenu", e => { if (!e.target.closest("input, textarea")) e.preventDefault(); });   // в полях ввода (админка) — можно вставить текст   // ни правый клик, ни долгое нажатие не открывают меню браузера (Яндекс, п. 1.6.1.8 и 1.6.2.7)
Platform.init({
  pause: setPaused,
  mute: setMuted,
  busy: b => $("adwait")?.classList.toggle("hidden", !b),
  ads: () => { renderPacks(); renderHeader(); syncVkOfflineAd(); if (tab === "more") renderMore(); if (tab === "forge") renderForge(); if (tab === "cars") renderTab(); },
  shop: () => { renderPacks(); if (tab === "more" || tab === "cars") renderTab(); },   // Яндекс: каталог покупок загрузился позже старта
  lang: l => { if (I18N.set(l)) { applyLang(); if (!$("menu").classList.contains("hidden")) showMenu(); } }
}).then(() => {
  renderSubs();
  // ВК, Яндекс: оплаченное, но не выданное прошлый раз — выдаём уже поверх сохранения из облака
  const progressReady = Platform.hasCloud ? cloudLoad() : Promise.resolve();
  if (Platform.name === "tg") {
    progressReady.then(() => {
      if (Platform.adReturn && S.tut === -1) openTab("buy");
      settleTgOffline();
      tgProgressReady = true;
      refreshTonAds();
    });
  }
  progressReady.then(() => {
    if (Platform.direct) setTimeout(() => claimPaid(1), 1500);
    if (Platform.name === "vk") {
      vkProgressReady = true;
      if (!$("menu").classList.contains("hidden")) showMenu();
      settleVkOffline(); refreshVkPostTasks();
    }
  });
  // Telegram: игрок регистрируется на сервере; уже подписан на канал (например, подписался и закрыл игру) — бонус сразу
  if (Platform.name === "tg") Promise.all([Platform.hello(), progressReady]).then(([j]) => {
    Platform.track(j ? "srv_ok" : "srv_fail"); if (!j) return;
    srvOK = true;
    if (j.sub) { tgSubActive = true; renderPills(); renderHeader(); setTimeout(() => subGrant("tg", 0), 2500); }
    else if (j.sub === false) {
      tgSubActive = false; renderPills(); renderHeader();
      if (!j.admin) {
        if (S.playSec >= 90) subGate(true);
        else gateNeed = true;
      }
    }
    if (j.notify && !S.subs.notif) { S.subs.notif = 1; save(); }   // уже нажимал /start в боте — напоминания и так включены, не спрашиваем
    refs = { n: j.refs || 0, done: j.refsDone || 0, inviter: !!j.inviter, respect: j.respect || 0 }; myUid = j.uid || 0;
    referral = j.referral || null;
    tgName = j.name || ""; myCode = j.code || ""; reqsN = j.reqs || 0; updateMoreDot();
    if (reqsN) setTimeout(() => toast(L("📨 Заявки в друзья: {0} — загляни в «Ещё» → «Друзья»", reqsN)), 6000);
    if (j.profReset) { S.prof.nick = ""; S.prof.bio = ""; profAck = true; save(); setTimeout(() => toast(L("Ник и статус сброшены модератором — придумай новые в профиле")), 5000); }
    if (j.admin) { isAdmin = true; }                   // владелец игры — кнопка админки во вкладке «Ещё»
    if (refs.respect > S.soc.resp) { const d = refs.respect - S.soc.resp; S.soc.resp = refs.respect; save(); setTimeout(() => toast(L("👍 Твоему гаражу поставили респектов: +{0} (всего {1})", d, refs.respect)), 4000); }
    setEvent(j.ev);
    if (tab === "more") renderMore();
    sendState();
    claimPaid(1);                                      // покупки, оплаченные, когда игра была закрыта, и подарки (друзья, рейтинг)
  });
  renderPacks();                                       // кнопка магазина зависит от площадки
});
// ----- напоминания от бота (только Telegram): сервер знает, сколько копит гараж, и пишет игроку, когда тот давно не заходил
let srvOK = false;                                     // сервер ответил на hello — без него напоминания не работают, и спрашивать о них незачем
function sendState() { if (Platform.name === "tg") Platform.state({ full: Math.round(income() * 1800), streak: S.daily.streak, lvl: S.lvl, earned: Math.round(S.earned), garage: garageSnap(), prof: profOut(), profAck: profAck || undefined }); profAck = false; }   // garage — снимок для друзей и рейтинга   // earned — для рейтинга недели   // 1800 = офлайн-доход за час (половина обычного)
setInterval(sendState, 120000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { sendState(); return; }
  if (Platform.name !== "tg" || !srvOK || gateOn || Date.now() - subRecheckAt < 300000) return;
  subRecheckAt = Date.now();
  Platform.checkSub().then(ok => {
    if (ok === true) { if (!tgSubActive) { tgSubActive = true; renderPills(); renderHeader(); } }
    else if (ok === false) {
      if (tgSubActive) { tgSubActive = false; renderPills(); renderHeader(); }
      if (!isAdmin) { if (S.playSec >= 90) subGate(true); else gateNeed = true; }
    }
  });
});
setInterval(() => {                                   // один раз после обучения: «включить напоминания?», затем системный запрос Telegram
  if (!srvOK || S.subs.notif || S.tut !== -1 || S.playSec < 120 || !S.plates.length) return;
  if (!$("modal").classList.contains("hidden") || !$("menu").classList.contains("hidden") || jpState || Talk.cur || rolling || pending || cinemaQueue.length) return;
  S.subs.notif = 1; save(); Platform.track("notif_ask");
  openModal(`<h2>${L("🔔 Напоминания")}</h2><p>${L("Гараж копит деньги, пока тебя нет, но только час. Бот напишет, когда он заполнится и когда будет готов ежедневный бонус.")}</p>
    <button class="btn green" data-act="notifOn">${L("🔔 Включить")}</button><button class="btn alt" data-act="closeModal">${L("Не надо")}</button>`);
}, 10000);
// в ВК при каждом запуске — стартовое меню (каталог ВК Игр, п. 4.2.10); на других площадках оно открывается из «Ещё»
if (/[?&](vk_app_id|vk_user_id)=|[?&]platform=vk\b/.test(location.search)) showMenu();
// ----- облачное сохранение (если площадка его даёт). localStorage остаётся запасным вариантом.
function cloudLoad() {
  return Platform.load().then(c => {
    const has = !RESET && c && c.v;
    // главное хранилище площадки (CrazyGames) — всегда источник истины;
    // иначе облако берём, если на этом устройстве сохранения нет или в облаке более свежее, а локальное заливаем наверх
    if (has && (Platform.primary || !hadLocal || (c.t || 0) > localSaveTime)) {
      cloudDirty = false;
      if (Platform.name === "vk") vkOfflineFrom = Number(c.t) || 0;
      if (Platform.name === "tg") tgOfflineFrom = Number(c.t) || 0;
      applyCloud(c, Platform.primary);
    } else cloudDirty = true;
    cloudOK = true;
  }).catch(() => {});
}
function applyCloud(c, silent) {
  S = normalize(c); restorePend(); fixDupes(); albumBackfill(); applyCos(); pending = null; $("resolveRow").style.display = "none";
  if (Platform.name === "tg") tgCloudReceipts = S.paid.got.slice();
  dispCoins = S.coins; lastTick = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  if (S.forgePend) applyForge(true);
  if (!rolling) { lastRevealed = null; startStage(); }
  refreshMarket(); ensureOrders(); renderAll(); renderGoal(); updatePity(); applyCity();
  if (!silent) toast(L("☁ Прогресс загружен"));
}
function cloudFlush(now) {
  if (!cloudOK || !cloudDirty || noSave) return;
  if (cloudWriting) { cloudUrgent ||= now; return; }
  cloudWriting = true;
  cloudDirty = false;
  const receipts = Platform.name === "tg" ? S.paid.got.slice() : null;
  const failed = () => { cloudDirty = true; cloudWriting = cloudUrgent = false; };
  try {
    Platform.save(S, now).then(() => {
      if (receipts) tgCloudReceipts = receipts;
      cloudWriting = false;
      const urgent = cloudUrgent; cloudUrgent = false;
      if (urgent) cloudFlush(true);
    }, failed);
  } catch (e) { failed(); }
}
setInterval(() => cloudFlush(false), 15000);
document.addEventListener("visibilitychange", () => { if (document.hidden) cloudFlush(true); });
addEventListener("pagehide", () => { save(); cloudFlush(true); });

// ----- задания с проверкой лайков ВКонтакте (список приходит с сервера тестовым аккаунтам)
let vkPostTasks = [], vkPostBusy = null, vkPostReturn = null;
const vkPostClaimed = new Set();
function applyVkPostRewards(rewards) {
  let coins = 0;
  for (const reward of rewards) {
    if (!reward || typeof reward.receipt !== "string" || !Number.isSafeInteger(reward.coins) || reward.coins <= 0) continue;
    vkPostClaimed.add(reward.id);
    if (S.vkPostRewards.includes(reward.receipt)) continue;
    S.vkPostRewards.push(reward.receipt);
    coins += reward.coins;
  }
  if (coins) {
    S.coins += coins; save(); cloudFlush(true); renderHeader(); refreshDisabled();
  }
  return coins;
}
async function refreshVkPostTasks() {
  const reply = await Platform.vkPostTasks("list");
  if (!reply?.ok) return;
  vkPostTasks = reply.tasks;
  applyVkPostRewards(reply.rewards);
  if (tab === "more") renderMore();
}
function openVkPostTasks(message = "") {
  if (Platform.name !== "vk" || S.tut !== -1) return;
  openModal(`<section id="vkPostTaskList"><h2>🎯 Задания ВКонтакте</h2><p>Открой пост, поставь лайк и вернись для проверки.</p>
    ${vkPostTasks.map(task => {
      const claimed = vkPostClaimed.has(task.id);
      return `<article class="card vk-post-task"><div><b>${escapeHTML(task.title)}</b><strong>+${fmt(task.coins)} 💰</strong></div>
        <div class="row"><button class="btn alt" type="button" data-act="vkPostOpen" data-id="${task.id}">Открыть пост в ВК</button>
        ${claimed ? `<span class="vk-post-done">✓ Награда получена</span>` : `<button class="btn green" type="button" data-act="vkPostClaim" data-id="${task.id}" ${vkPostBusy ? "disabled" : ""}>${vkPostBusy === task.id ? "Проверяем…" : "Проверить"}</button>`}</div></article>`;
    }).join("")}${vkPostTasks.length ? "" : "<p>Сейчас нет активных заданий.</p>"}
    ${message ? `<p class="vk-post-status" role="status">${message}</p>` : ""}<button class="btn alt" type="button" data-act="closeModal">Закрыть</button></section>`);
}
function openVkTaskPost(id) {
  const task = vkPostTasks.find(t => t.id === id);
  if (!task) return;
  vkPostReturn = vkPostClaimed.has(id) ? null : { id, away: false };
  Platform.openVkPost(task.owner, task.post);
}
function checkVkPostReturn(paused) {
  if (!vkPostReturn) return;
  if (paused) { vkPostReturn.away = true; return; }
  if (!vkPostReturn.away) return;
  const { id } = vkPostReturn;
  vkPostReturn = null;
  if ($("vkPostTaskList") && !$("modal").classList.contains("hidden")) claimVkPostTask(id);
}
async function claimVkPostTask(id) {
  if (Platform.name !== "vk" || S.tut !== -1 || vkPostBusy || vkPostClaimed.has(id) || !vkPostTasks.some(t => t.id === id)) return;
  if (vkPostReturn?.id === id) vkPostReturn = null;
  vkPostBusy = id;
  openVkPostTasks();
  const reply = await Platform.vkPostTasks("claim", id);
  vkPostBusy = null;
  const coins = reply?.ok ? applyVkPostRewards([reply.reward]) : 0;
  if (reply?.error === "inactive") {
    vkPostTasks = vkPostTasks.filter(t => t.id !== id);
    if (tab === "more") renderMore();
  }
  const message = coins ? `Начислено ${fmt(coins)} монет.` : reply?.ok ? "Награда уже получена."
    : reply?.error === "like_missing" ? "ВКонтакте пока не видит лайк на этом посте."
    : reply?.error === "inactive" ? "Срок задания закончился."
    : reply?.error === "disabled" ? "Задание недоступно. Попробуй открыть игру заново."
    : "Не удалось проверить лайк. Попробуй чуть позже.";
  if ($("vkPostTaskList") && !$("modal").classList.contains("hidden")) openVkPostTasks(message);
  else if (coins) toast(message);
}
let tgOfflineFrom = localSaveTime;
function settleTgOffline() {
  const seconds = Math.min((Date.now() - tgOfflineFrom) / 1000, 3600);
  const coins = tgOfflineFrom && seconds > 30 && S.plates.length ? Math.floor(income() * seconds * 0.5) : 0;
  if (coins > 0) {
    gain(coins); save(); cloudFlush(true); renderHeader();
    if (!Platform.adReturn) {
      tgOffline = { offlineAt: tgOfflineFrom, coins };
      dailyAfter = S.drawn >= 3;
      openModal(`<section class="offline-reward" id="tgOfflineReward"><h2>🌙 Пока тебя не было</h2>
        <p>Твой гараж заработал</p><div class="offline-amount">+${fmt(coins)} 💰</div>
        <button class="btn star hidden" data-act="tonAds" data-kind="offline" type="button"></button>
        <button class="btn alt" data-act="closeModal" type="button">Забрать</button></section>`);
      renderTonAdsButton();
      return;
    }
    toast(L("Пока тебя не было: +{0} 💰", fmt(coins)));
  }
  if (S.drawn >= 3) setTimeout(checkDaily, 700);
}

function renderTonAdsButton() {
  const buttons = document.querySelectorAll('[data-act="tonAds"]');
  $("tonAdsPending")?.classList.toggle("hidden", !tonAds?.enabled || !tonAds.awaitingConfirmation);
  if (!tonAds?.enabled) {
    buttons.forEach(b => b.classList.add("hidden"));
    return;
  }
  const t = Date.now(), active = tonAds.activeUntil > t, limited = tonAds.limitUntil > t;
  const waiting = tonAds.checkingUntil > t;
  const noIncome = income() <= 0;
  const boostBlocked = active || limited || noIncome || S.buffUntil > t;
  const boostLabel = active ? `Осталось ${mmss(tonAds.activeUntil - t)}`
    : limited ? "Лимит на сегодня исчерпан"
    : tonAds.ready && noIncome ? "Бонус готов · поставь номер в гараж"
    : tonAds.ready && S.buffUntil > t ? "Можно включить после текущего бонуса"
    : "Активировать бонус";
  const plateReady = !!tonAds.plateReceipt && !S.paid.got.includes(tonAds.plateReceipt);
  const plateFull = S.plates.length >= slots();
  const plateUsed = tonAds.plateLimitUntil > t;
  const canEarnBoost = !active && !limited && !tonAds.ready;
  const canEarnPlate = !plateUsed && !plateReady;
  buttons.forEach(b => {
    const kind = b.dataset.kind;
    b.classList.toggle("hidden", kind === "plate" ? !plateReady : kind === "activate" ? !tonAds.ready
      : kind === "offline" && tonAds.rewardsVersion !== 2);
    const blocked = kind === "activate" ? boostBlocked : kind === "plate" ? plateFull
      : waiting || (kind === "offline" ? !tgOffline || tonAds.offlineUsed : !canEarnBoost && !canEarnPlate);
    b.disabled = tonAdsBusy || blocked;
    const label = kind === "activate" ? boostLabel
      : kind === "plate" ? (plateFull ? "Ждёт свободного места в гараже" : "Забрать в гараж")
      : kind === "offline" && tonAds.offlineUsed ? "Монеты уже удвоены"
      : tonAdsBusy ? "Проверяем…"
      : waiting ? "Ожидаем подтверждение задания"
      : kind === "offline" ? `📺 Удвоить за рекламу · +${fmt((tgOffline?.coins || 0) * 2)} 💰`
      : canEarnBoost && canEarnPlate ? "Просмотр — доход ×2 · подписка — блатной номер"
      : canEarnBoost ? "Доход ×2 за просмотр"
      : canEarnPlate ? "Блатной номер за подписку"
      : "Доступные награды уже получены или ждут активации";
    b.classList.toggle("green", !b.disabled && (kind === "activate" || kind === "plate"));
    const detail = b.querySelector(".ad-offer-detail") || b;
    if (detail.textContent !== label) detail.textContent = label;
  });
}

async function refreshTonAds(action = "status", kind) {
  if (Platform.name !== "tg" || !tgProgressReady || tonAdsBusy) return;
  tonAdsBusy = true;
  if (action !== "status") renderTonAdsButton();
  const reply = await Platform.tonAds(action, { ...tgOffline, kind });
  tonAdsBusy = false;
  if (reply) tonAds = reply;
  const at = Date.now();
  const giftReady = !!((reply?.offlineReceipt && !S.paid.got.includes(reply.offlineReceipt)) ||
    (reply?.plateReceipt && S.plates.length < slots() && !S.paid.got.includes(reply.plateReceipt)));
  tonAdsNextCheck = at + (giftReady || tonAds?.checkingUntil > at ? 5000 : tonAds?.awaitingConfirmation ? 15000 : 60000);
  renderTonAdsButton();
  renderPills();
  if (giftReady) claimPaid(1, false, true);
  if (Platform.adReturn && reply?.awaitingConfirmation && !reply.ready && !reply.plateReceipt && !reply.offlineReceipt && !tonAdsReturnNotice) {
    tonAdsReturnNotice = true;
    toast("TON Ads ещё проверяет задание. Подтверждённая награда появится автоматически.");
  }
  if (action === "status") return;
  if (!reply) return toast("Не удалось связаться с сервером рекламы. Попробуй ещё раз.");
  if (reply.activated) {
    toast("🔥 Доход ×2 на 5 минут!");
    fx.confetti(50); vignette("#ffd23f"); Snd.level(); renderHeader();
  }
  if (reply.link) {
    if (kind === "offline" && $("tgOfflineReward")) closeModal();
    Platform.openLink(reply.link);
  }
}

function rewardedAd(cb) {                             // локально (без площадки) награда выдаётся сразу
  Platform.rewarded().then(ok => {
    if (ok) return cb();
    let why = "";                                     // ВК: короткий код ответа — чтобы по скриншоту понять, почему награды нет
    try { const e = window.__vkAdLast; if (e !== undefined) why = " · " + JSON.stringify((e && (e.error_data || e.result !== undefined && { result: e.result })) || e).slice(0, 60); } catch (x) {}
    toast(L("Реклама недоступна") + why);
  });
}
const interstitial = () => Platform.interstitial();
// ----- бонусы за подписку на паблики — только в Telegram (правила Яндекса запрещают внешние ссылки, у ВК бонусы за вступление под запретом)
const SUBS = [
  { k: "tg", url: "https://t.me/blatnoynomer_tg", ico: "✈️", name: "Telegram-канал" },
  { k: "vk", url: "https://vk.ru/nomer_blatnoy", ico: "💙", name: "группу ВКонтакте" }
];
const subsLeft = () => Platform.name === "tg" ? SUBS.filter(s => !S.subs[s.k]) : [];
const subReward = () => Math.max(300, Math.round(income() * 180 / 10) * 10);   // ~3 минуты дохода гаража, но не меньше 300
const subsHTML = cls => subsLeft().map(s => `<button class="btn ${cls} subbtn" data-act="subGo" data-k="${s.k}">${s.ico} ${L("Подпишись на {0}", L(s.name))} <b>${s.k === "tg" ? `🎁 +${fmt(subReward())} 💰` : `+${fmt(subReward())} 💰`}</b></button>`).join("");
function renderSubs() {                               // компактная полоска на главном экране (после обучения), пока есть неполученные бонусы
  const left = S.tut === -1 ? subsLeft() : [];
  $("subs").innerHTML = left.length ? `<div class="subbar"><span>🎁 ${L("За подписку")}</span>${left.map(s => `<button class="btn sm green" data-act="subGo" data-k="${s.k}">${s.ico} ${L(s.k === "tg" ? "Канал" : "ВК")} +${fmt(subReward())}</button>`).join("")}</div>` : "";
}
function subGrant(k, delay) {
  if (S.subs[k]) return;
  if (k === "tg") gateNeed = false;
  S.subs[k] = 1; save();
  const v = subReward();
  setTimeout(() => {
    gain(v);
    if (k === "tg") {
      tgSubActive = true;
      const p = makePlate(2); markFound(p); keepPlate(p);
      toast(L("Спасибо за подписку! Редкий номер {0}, +10% к доходу и +{1} 💰", p.l1 + p.d + p.l23 + " " + p.reg, fmt(v)));
      fx.confetti(60);
      renderPills();
    } else {
      toast(L("Спасибо за подписку! +{0} 💰", fmt(v)));
      fx.confetti(40);
    }
    Snd.sell(); save(); closeModal(); renderSubs(); renderHeader(); if (tab === "more") renderMore();
  }, delay);
}
// ----- замок «подпишись на канал» (только Telegram): поверх всей игры после 1.5–2 минут, пока сервер не увидит подписку
let gateOn = false, gateBusy = false, gateNeed = false;
function subGate(on) {
  let el = $("subgate");
  if (!on) { gateOn = false; if (el) el.remove(); return; }
  if (gateOn) return;
  gateOn = true; Platform.track("gate_show");
  if (!el) { el = document.createElement("div"); el.id = "subgate"; document.body.appendChild(el); }
  el.innerHTML = `<div class="sgbox"><div class="sgico">✈️</div><h2>${L("Подпишись на канал")}</h2>
    <p>${L("Чтобы играть дальше, подпишись на наш Telegram-канал — там новости, обновления и промокоды.")}</p>
    <button class="btn green" data-act="gateGo">✈️ ${L("Подписаться")}</button>
    <button class="btn alt" data-act="gateCheck">✅ ${L("Я подписался")}</button>
    <div class="sgnote" id="sgNote">${L("Награда сразу после подписки:")} <b>${L("Редкий номер")}</b>, <b>+10% ${L("к доходу")}</b> ${L("и")} <b>+${fmt(subReward())} 💰</b></div></div>`;
}
setInterval(() => {
  if (!gateNeed || gateOn || S.subs.tg || S.playSec < 90) return;
  if (S.tut !== -1 && S.playSec < 120) return;
  if (jpState || Talk.cur || rolling || pending || cinemaQueue.length) return;
  gateNeed = false;
  subGate(true);
}, 2000);
function gateCheck(manual) {
  if (!gateOn || gateBusy) return;
  gateBusy = true; if (manual) { const nt = $("sgNote"); if (nt) nt.textContent = L("Проверяю…"); }
  Platform.checkSub().then(ok => {
    gateBusy = false; if (!gateOn) return;
    if (ok === true) { Platform.track("gate_ok"); subGate(false); subGrant("tg", 300); return; }
    if (manual) {
      const nt = $("sgNote");
      if (nt) nt.textContent = ok === false
        ? L("Подписка пока не видна — подпишись и нажми ещё раз")
        : L("Не удалось проверить подписку — открой игру в Telegram и нажми ещё раз");
    }
  });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && gateOn) setTimeout(() => gateCheck(false), 1200); });   // вернулся из канала — проверяем сам
setInterval(() => { if (gateOn && !document.hidden) gateCheck(false); }, 6000);
let subWait = 0, subBusy = false;
function subGo(k) {
  const s = SUBS.find(x => x.k === k); if (!s || S.subs[k]) return;
  Platform.openLink(s.url); Platform.track("sub_" + k);
  if (k === "tg") { subWait = Date.now(); closeModal(); return; }   // подписку на канал проверяет сервер (subPoll)
  subGrant(k, 2500);                                  // группу ВК проверить нельзя — бонус приходит, когда игрок возвращается
}
setInterval(function subPoll() {                      // ждём подписку на канал до 2 минут после нажатия; бонус только после подтверждения ботом
  if (!subWait || subBusy || document.hidden || S.subs.tg || Date.now() - subWait < 3000) return;
  subBusy = true;
  Platform.checkSub().then(ok => {
    subBusy = false; if (!subWait) return;
    if (ok === true) { subWait = 0; Platform.track("sub_tg_ok"); subGrant("tg", 0); }
    else if (Date.now() - subWait > 120000) { subWait = 0; toast(L("Подписка на канал не найдена — подпишись и нажми кнопку ещё раз")); }
  });
}, 3000);
setInterval(() => {                                   // время от времени зовём подписаться: после обучения, раз в 4 минуты игры, не больше 6 раз
  if (gateNeed || gateOn || !subsLeft().length || S.tut !== -1 || S.subs.n >= 6 || S.playSec - S.subs.at < 240) return;
  if (!$("modal").classList.contains("hidden") || !$("menu").classList.contains("hidden") || jpState || Talk.cur || rolling || pending || cinemaQueue.length) return;
  S.subs.at = S.playSec; S.subs.n++; save(); Platform.track("sub_popup");
  openModal(`<h2>${L("🎁 Бонус за подписку")}</h2><p>${L("Подпишись на наши паблики — там новые номера, конкурсы и секреты игры. За каждую подписку:")} <b style="color:var(--gold)">+${fmt(subReward())} 💰</b></p>
    ${subsHTML("green")}<button class="btn alt" data-act="closeModal">${L("Позже")}</button>`);
}, 10000);
// ----- магазин: каталог игры и выдача покупок; цены ВК и Telegram сверяются с ITEMS в server/src/worker.js.
const STARTER_ST = 15;
const SHOP = [
  { k: "starter", st: STARTER_ST, ico: "🎁", n: "Набор новичка", d: () => L("+{0} 💰, блатной номер и доход ×2 на час", fmt(shopCash("starter"))) },
  { k: "cash_s", st: 25, ico: "💰", n: "Пачка денег", d: () => L("+{0} 💰 — 30 минут дохода", fmt(shopCash("cash_s"))) },
  { k: "blat", st: 49, ico: "🚘", n: "Блатной номер", d: () => L("Случайный блатной — сразу в гараж") },
  { k: "cash_l", st: 99, ico: "💼", n: "Чемодан денег", d: () => L("+{0} 💰 — 3 часа дохода", fmt(shopCash("cash_l"))) },
  { k: "legend", st: 149, ico: "👑", n: "Легенда", d: () => L("Случайный легендарный номер — сразу в гараж") },
  { k: "x2", st: 199, ico: "🔥", n: "Доход ×2 навсегда", d: () => L("Гараж приносит вдвое больше — навсегда, даже после переезда") }
];
// цена: st — в звёздах Telegram; площадка показывает свою валюту (голоса ВК, яны из каталога Яндекса). null — товар здесь не продаётся
const priceOf = (k, st) => Platform.price(k, st);
const sells = (k, st) => Platform.canPay && !!priceOf(k, st || 1);
const shopIco = () => Platform.name === "tg" ? "⭐" : "🛒";
const SHOP_NOTE = () => Platform.name === "vk" ? L("Покупки за голоса ВКонтакте. Спасибо, что поддерживаешь игру!")
  : Platform.name === "ya" ? L("Покупки за яны Яндекс Игр. Спасибо, что поддерживаешь игру!") : L("Покупки за звёзды Telegram. Спасибо, что поддерживаешь игру!");
const shopCash = k => k === "cash_l" ? Math.max(6000, Math.round(income() * 10800 / 10) * 10) : k === "starter" ? Math.max(1500, Math.round(income() * 3600 / 10) * 10) : Math.max(1000, Math.round(income() * 1800 / 10) * 10);
function hasFeaturedShop() { return Platform.name === "vk" || Platform.name === "tg"; }
// В VK и Telegram набор открывается после слияния и обучения. Для остальных площадок он по-прежнему ограничен таймером.
const starterOn = () => sells("starter", STARTER_ST) && !S.paid.starter && (hasFeaturedShop()
  ? S.tut === -1 && S.merges > 0
  : !S.paid.starterUntil || Date.now() < S.paid.starterUntil);
function starterStart() { if (!S.paid.starterUntil) { S.paid.starterUntil = Date.now() + 864e5; save(); } }
function renderStarterOffer() {
  const button = $("btnStarterOffer");
  const available = hasFeaturedShop() && starterOn();
  button.style.display = available ? "" : "none";
  if (available && !button.firstElementChild) button.innerHTML = `<span>🎁 Набор новичка<small>Блатной номер, монеты и доход ×2 на час</small></span><b>${priceOf("starter", STARTER_ST)}</b>`;
}
function openStarterOffer() {
  if (!hasFeaturedShop() || !starterOn()) return;
  const garageNote = S.plates.length >= slots() ? `<div class="hint">Если в гараже не хватит места, игра может продать один из номеров за монеты.</div>` : "";
  openModal(`<h2>🎁 Набор новичка</h2>
    <div class="card" style="text-align:left"><p>🚘 <b>Блатной номер</b> в коллекцию</p><p>💰 <b>+${fmt(shopCash("starter"))}</b> монет</p><p>🔥 <b>Доход ×2</b> на 1 час</p></div>
    ${garageNote}
    <button class="btn star shopbtn" data-act="shopBuy" data-k="starter"><span>Купить набор</span><b>${priceOf("starter", STARTER_ST)}</b></button>
    <button class="btn alt" data-act="closeModal">${L("Не сейчас")}</button>`);
}
function openShop() {
  Platform.track("shop_open");
  const timedStarter = !hasFeaturedShop();
  const neonPrice = neonPreviewPrice();
  if (timedStarter && starterOn()) starterStart();
  const items = SHOP.filter(s => sells(s.k, s.st) && !(s.k === "x2" && S.paid.x2) && (s.k !== "starter" || starterOn()));
  openModal(`<h2>${shopIco()} ${L("Магазин")}</h2><p>${SHOP_NOTE()}</p>
    ${items.map(s => {
      if (s.k === "starter" && !timedStarter) return `<button class="btn star shopbtn" data-act="starterOffer"><span>${s.ico} ${L(s.n)}<small>${s.d()}</small></span><b>${priceOf(s.k, s.st)}</b></button>`;
      return `<button class="btn ${s.k === "x2" || s.k === "starter" ? "star" : "alt"} shopbtn" data-act="shopBuy" data-k="${s.k}"><span>${s.ico} ${L(s.n)}${s.k === "starter" ? ` <i class="sale">−70%</i>` : ""}<small>${s.d()}${s.k === "starter" ? " · " + L("осталось") + ` <span class="timer" data-until="${S.paid.starterUntil}"></span>` : ""}</small></span><b>${priceOf(s.k, s.st)}</b></button>`;
    }).join("")}
    ${S.paid.x2 ? `<div class="hint">${L("🔥 Доход ×2 навсегда уже куплен")}</div>` : ""}
    ${neonPrice ? `<button class="btn shop-preview-link shopbtn" type="button" data-act="neonPreview" data-back="shop"><span>Неоновая рамка<small>Примерить на номер</small></span><b>${neonPrice}</b></button>`
      : hasFeaturedShop() ? `<button class="btn shop-preview-link" type="button" data-act="cos" data-t="hold">Посмотреть оформление</button>` : ""}
    ${Platform.name === "tg" ? `<div class="hint">${L("Условия покупок — /terms, помощь с оплатой — /paysupport в боте.")}</div>` : ""}
    <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`);
}
setInterval(() => {                                   // один раз: предложить набор новичка, когда игрок освоился (6+ минут игры после обучения)
  if (hasFeaturedShop() || !starterOn() || S.paid.starterUntil || S.tut !== -1 || S.playSec < 360 || !(srvOK || Platform.direct)) return;
  if (!$("modal").classList.contains("hidden") || !$("menu").classList.contains("hidden") || jpState || Talk.cur || rolling || pending || cinemaQueue.length) return;
  starterStart(); Platform.track("starter_show");
  openModal(`<h2>${L("🎁 Набор новичка")}</h2><p>${L("Только для новичков и только 24 часа — в 3 раза дешевле обычного:")}</p>
    <div class="card" style="text-align:left"><p>💰 <b>+${fmt(shopCash("starter"))}</b> ${L("— час дохода гаража")}</p><p>🚘 <b>${L("Блатной номер")}</b> ${L("— сразу в гараж")}</p><p>🔥 <b>${L("Доход ×2")}</b> ${L("— на целый час")}</p></div>
    <button class="btn star shopbtn" data-act="shopBuy" data-k="starter"><span>${L("Забрать набор")} <i class="sale">−70%</i></span><b>${priceOf("starter", STARTER_ST)}</b></button>
    <button class="btn alt" data-act="closeModal">${L("Не сейчас")}</button>`);
}, 10000);
// выдача: покупки и подарки (why — откуда подарок: друг, рейтинг)
function shopGrant(item, why) {
  if (why && !/^uncos_/.test(item)) toast(why);           // снятие привилегий из админки — не «подарок»
  if (item === "cash_s" || item === "cash_l") { const v = shopCash(item); gain(v); toast(L("+{0} 💰", fmt(v))); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 20); fx.confetti(80); }
  else if (item === "blat" || item === "legend") { const p = makePlate(item === "blat" ? 3 : 4); markFound(p); keepPlate(p); jackpot(p); }
  else if (item === "x2") { S.paid.x2 = 1; toast(L("🔥 Доход ×2 навсегда!")); vignette("#ffd23f"); fx.confetti(120); Snd.level(); }
  else if (item === "starter") {
    S.paid.starter = 1; const v = shopCash("starter"); gain(v); S.buffUntil = Math.max(S.buffUntil, Date.now()) + 3600000;
    toast(L("🎁 Набор новичка: +{0} 💰 и доход ×2 на час", fmt(v))); renderPills();
    const p = makePlate(3); markFound(p); keepPlate(p); jackpot(p);
  }
  // подарки из админки: coins_N — ровно N монет (не идут в рейтинг), tier_N — номер редкости N, plate_А777АА_77 — конкретный номер,
  // pts_N — «связи», buff_N — доход ×2 на N часов
  else if (/^coins_\d+$/.test(item)) { const v = +item.slice(6); S.coins += v; toast(L("+{0} 💰", fmt(v))); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 20); fx.confetti(80); }
  else if (/^tier_[0-5]$/.test(item)) { const p = makePlate(+item[5]); markFound(p); keepPlate(p); if (p.tier >= 3) jackpot(p); else { toast(L("🎁 {0} номер {1} — в гараже", TIERS[p.tier].name, p.l1 + p.d + p.l23 + " " + p.reg)); fx.confetti(60); } }
  else if (/^plate_/.test(item)) {
    const [, s, reg] = item.split("_"), q = parsePlate(s + reg); if (!q) return;
    if (heldKeys().has(plateKey(q))) return toast(L("🎁 Номер {0} уже стоит у тебя в гараже", plateStr(q)));
    const p = customPlate(q); markFound(p); keepPlate(p); if (p.tier >= 3) jackpot(p); else { toast(L("🎁 Номер {0} — в гараже", p.l1 + p.d + p.l23 + " " + p.reg)); fx.confetti(60); }
  }
  else if (/^(un)?cos_/.test(item)) { if (!cosGrant(item)) return; }
  else if (/^pts_\d+$/.test(item)) { S.pts += +item.slice(4); toast(L("⭐ +{0} связей: доход и удача выше навсегда", item.slice(4))); vignette("#ffd23f"); fx.confetti(60); }
  else if (/^buff_\d+$/.test(item)) { S.buffUntil = Math.max(S.buffUntil, Date.now()) + +item.slice(5) * 3600000; toast(L("🔥 Доход ×2 на {0} ч!", item.slice(5))); vignette("#ffd23f"); renderPills(); }
  else return;
  if (!why) S.paid.buys = (S.paid.buys || 0) + 1;      // для рамки «VIP» в профиле
  Platform.track((why ? "gift_" : "paid_") + item.split("_")[0]); Platform.happytime();
}
const GIFT_WHY = id => id.startsWith("tonads_plate_") ? "🎁 Блатной номер за рекламу!" : id.startsWith("tonads_offline_") ? "🎁 Офлайн-доход удвоен!" : /^refnew_/.test(id) ? L("🎁 Подарок за то, что пришёл по приглашению друга!") : /^ref_/.test(id) ? L("🤝 Друг втянулся в игру — тебе награда!") : /^top_/.test(id) ? L("🏆 Награда за рейтинг недели!") : /^gift_/.test(id) ? L("🎁 Тебе подарок!") : "";
// забрать оплаченное и подарки: при запуске, раз в 1,5 минуты и сразу после оплаты — вебхук может прийти на секунду позже.
// Во время обучения не забираем — подарок дождётся на сервере.
let claimBusy = false;
function telegramSavedReceipts() {
  const receipts = new Set(tgCloudReceipts);
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null")?.paid?.got;
    if (Array.isArray(saved)) saved.forEach(id => receipts.add(id));
  } catch (e) {}
  return S.paid.got.filter(id => receipts.has(id));
}
function claimPaid(tries, afterPay, adOnly = false) {
  const tg = Platform.name === "tg", duringTutorial = S.tut !== -1 && !afterPay;
  if (claimBusy || !(Platform.canShare || Platform.direct) || duringTutorial && !tg) return; claimBusy = true;
  Platform.claim(tg || Platform.name === "vk" && globalThis.GARAGE_PRODUCTS ? telegramSavedReceipts() : undefined,
    tg ? (duringTutorial || adOnly ? "only" : "all") : undefined).then(items => {
    claimBusy = false;
    if (items && !Platform.direct) setEvent(items.ev);    // события из админки — только с сервера Telegram
    if (tg && Array.isArray(items?.tuningOwned)) window.syncTuning?.(items.tuningOwned);
    const got = (items || []).filter(x => !S.paid.got.includes(x.id));
    if (got.length) {
      got.forEach(x => {
        if (S.paid.got.includes(x.id)) return;
        if ((x.id.startsWith("tonads_plate_") || x.id.startsWith("refstep_") && ["blat", "legend"].includes(x.item))
          && S.plates.length >= slots()) return;
        if (x.item.startsWith("tune_")) {
          if (!tg || !window.grantTuning?.(x.item)) return;
        } else if (x.item.startsWith("garage_")) {
          if (typeof GarageMarket === "undefined" || !GarageMarket.grant(x)) return;
        } else shopGrant(x.item, x.id.startsWith("refstep_") ? "🤝 Награда за приглашённых друзей!" : GIFT_WHY(x.id));
        S.paid.got.push(x.id);
      });
      S.paid.got = S.paid.got.slice(-50); save(); cloudFlush(true); renderAll();
    }
    if (Platform.direct) {
      const stored = new Set(telegramSavedReceipts());
      (items || []).forEach(x => {
        if (!x.item.startsWith("garage_") || stored.has(x.id)) Platform.consume(x);
      });
    }
    if (got.length) return;
    if (tries > 1) setTimeout(() => claimPaid(tries - 1, afterPay, adOnly), 2000);
    else if (afterPay) toast(L("Оплата получена — покупка зачислится при следующем запуске игры"));
  });
}
setInterval(() => { if ((srvOK || Platform.direct) && !document.hidden) claimPaid(1); }, 90000);

// ----- промокоды: активация на всех площадках и очередь наград при полном гараже -----
let promoBusy = false;
const isPlateRewardItem = item => item === "blat" || item === "legend" || /^tier_[0-5]$/.test(item) || /^plate_/.test(item);
function redeemPromoCode() {
  if (promoBusy) return;
  const inp = $("promoIn"), btn = $("promoBtn");
  const code = ((inp && inp.value) || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!code) return toast(L("Введи промокод"));
  if (!/^[A-ZА-ЯЁ0-9_-]{2,32}$/.test(code)) return toast(L("Неверный формат промокода"));
  if (S.promos.includes(code)) return toast(L("Ты уже активировал этот промокод"));
  promoBusy = true; if (btn) btn.disabled = true;
  Platform.redeemPromo(code, S.promoUid).then(j => {
    promoBusy = false; if (btn) btn.disabled = false;
    if (!j || !j.ok) {
      const err = j && j.error;
      if (err === "already_used") { if (!S.promos.includes(code)) { S.promos.push(code); save(); } return toast(L("Ты уже активировал этот промокод")); }
      if (err === "not_found") return toast(L("Промокод не найден или уже не действует"));
      if (err === "expired") return toast(L("Срок действия промокода истёк"));
      if (err === "limit_reached") return toast(L("Лимит активаций промокода исчерпан"));
      if (err === "invalid_code") return toast(L("Неверный формат промокода"));
      return toast(L("Сервер не отвечает — попробуй чуть позже"));
    }
    const usedCode = j.code || code;
    if (!S.promos.includes(usedCode)) S.promos.push(usedCode);
    if (inp) inp.value = "";
    if (isPlateRewardItem(j.item) && S.plates.length >= slots()) {
      S.promoQueue.push({ code: usedCode, item: j.item, title: j.title || "" });
      save(); cloudFlush(true); renderMore();
      return toast(L("🎟 Промокод принят! Освободи место в гараже и нажми «Забрать»"));
    }
    shopGrant(j.item, L("🎟 Промокод {0}: {1}!", usedCode, j.title || ""));
    save(); cloudFlush(true); renderAll();
  });
}
function claimPromoQueue() {
  if (!S.promoQueue.length) return;
  let granted = 0;
  while (S.promoQueue.length) {
    const q = S.promoQueue[0];
    if (isPlateRewardItem(q.item) && S.plates.length >= slots()) {
      if (!granted) toast(L("Освободи место в гараже, чтобы забрать номер"));
      break;
    }
    S.promoQueue.shift();
    shopGrant(q.item, L("🎟 Промокод {0}!", q.code));
    granted++;
  }
  if (granted) { save(); cloudFlush(true); renderAll(); }
}
let shopBusy = false;
function shopBuy(k) {
  if (hasFeaturedShop() && k === "starter" && !starterOn()) return;
  if (k === STAR_BOX_ITEM && Platform.name === "vk" && !vkProgressReady) return toast("Сохранение загружается. Попробуй через секунду.");
  if (shopBusy) return; shopBusy = true; Platform.track("shop_try_" + k);
  Platform.buy(k).then(st => {
    shopBusy = false;
    if (st === "paid") { closeModal(); claimPaid(8, true); }
    else if (st === "pending") { closeModal(); toast(L("Оплата обрабатывается — покупка придёт сама")); claimPaid(15, true); }
    else if (st === "noserver") toast(L("Магазин сейчас недоступен — проверь интернет и попробуй позже"));
    else if (st === "failed") toast(L("Оплата не прошла"));
  });
}

// ----- друзья и «похвастаться» (только Telegram): ссылка с startapp=ref_ID, подарки выдаёт сервер через claim
let refs = { n: 0, done: 0 };
let referral = null, referralPrompt = false;
const REF_ICONS = { 1: "🚘", 3: "👑", 5: "🏁", 8: "🏆", 12: "💎", 15: "🏎️" };
const REF_THRESHOLDS = { 1: "1 друг", 3: "3 друга", 5: "5 друзей", 8: "8 друзей", 12: "12 друзей", 15: "15 друзей" };
const REF_CAR_EXAMPLES = { 5: ["cayenne", "Porsche Cayenne"], 8: ["p911", "Porsche 911"], 12: ["mcl720", "McLaren 720S"] };

function nextReferralStep() {
  return referral?.steps.find(step => step.status === "locked" && step.count > referral.done);
}
function referralPromptHTML() {
  const next = nextReferralStep();
  if (!next || tab !== "garage" || S.tut >= 0 || !Platform.canShare) return "";
  if (!referralPrompt) {
    if (Date.now() - S.refPromptAt < 2 * 86400000 || talkBusy() || Talk.cur || Talk.q.length || gateOn || document.hidden) return "";
    referralPrompt = true;
    S.refPromptAt = Date.now(); save();
  }
  return `<section class="referral-hero referral-prompt">
    ${referralHeadingHTML(next, "За приглашённых друзей")}
    ${referralProgressHTML(next)}
    <div class="row"><button class="btn" data-act="invite">Позвать друга</button><button class="btn alt" data-act="refLater">Позже</button></div>
    <button class="referral-link" data-act="friends">Все награды</button>
  </section>`;
}
function referralHeadingHTML(next, caption) {
  return `<div class="referral-heading"><span class="referral-icon" aria-hidden="true">${next ? REF_ICONS[next.count] : "🏆"}</span>
    <div><small>${caption}</small><h3>${next ? escapeHTML(next.reward) : "«Гараж мечты» открыт"}</h3></div></div>`;
}
function referralProgressHTML(next) {
  if (!next) return '<p>Все шесть ступеней пройдены.</p>';
  return `<div class="referral-progress"><span>Засчитано друзей</span><strong>${referral.done} / ${next.count}</strong></div>
    <progress max="${next.count}" value="${referral.done}" aria-label="Засчитано друзей"></progress>`;
}
function referralLadderHTML() {
  if (!referral) return "";
  const next = nextReferralStep();
  return `<section class="referral-hero">
    ${referralHeadingHTML(next, "Награды за друзей")}
    ${referralProgressHTML(next)}
    <p>Друг засчитывается, когда впервые заходит по твоей ссылке и достигает 3-го уровня.</p>
    <button class="btn" data-act="invite">Позвать друга</button>
  </section>
  <ol class="referral-ladder">${referral.steps.map(step => {
    const saved = S.paid.got.includes(`refstep_${myUid}_${step.count}`);
    const received = saved || step.status === "claimed" || step.status === "legacy";
    const status = received ? "Получено" : step.status === "ready" ? "Ждёт выдачи" : "";
    const threshold = `<span class="referral-tier">${REF_THRESHOLDS[step.count]}</span>`;
    if (step.count === 15) {
      return `<li class="referral-finale">
        <div class="referral-finale-photo"><img src="${DC_NY.photo("amgone")}" alt="Mercedes-AMG ONE">${threshold}</div>
        <div class="referral-finale-info"><div><strong>Гараж мечты</strong><small>Mercedes-AMG ONE и суперлегендарный номер</small></div>
          <span class="referral-plate referral-plate-super" aria-label="АМР 97">АМР <b>97</b></span></div>
        ${status ? `<small class="referral-result">${status}</small>` : ""}
      </li>`;
    }
    const example = REF_CAR_EXAMPLES[step.count];
    const title = step.count === 5 ? "Эпическая машина" : step.reward;
    const picture = example ? `<img class="referral-car" src="${DC_NY.photo(example[0])}" alt="${example[1]}">`
      : `<span class="referral-plate ${step.count === 3 ? "referral-plate-rare" : ""}" aria-hidden="true">${step.count === 3 ? "ЕКХ" : "777"}</span>`;
    return `<li class="referral-reward ${next === step ? "referral-next" : ""}">
      ${picture}
      <div class="referral-reward-copy"><strong>${escapeHTML(title)}</strong>
        <small>${example ? (step.count === 5 ? example[1] : "Например, " + example[1]) : "Случайный номер"}</small></div>
      <div class="referral-reward-meta">${threshold}${status ? `<small>${status}</small>` : ""}</div>
    </li>`;
  }).join("")}</ol>`;
}
function invite() {
  Platform.track("ref_share");
  Platform.share(L("🚘 Залетай в «Блатной номер» — выбивай блатные номера и собирай гараж! По моей ссылке сразу получишь блатной номер в подарок 🎁"));
}
function brag(p) {
  if (!p) return; Platform.track("brag_" + p.tier);
  if (pending && pending.id === p.id) { resolvePending(false); toast(L("🚘 Номер в гараже — хвастайся!")); }
  save(); cloudFlush(true);
  const t = [L("обычный"), L("красивый"), L("редкий"), L("блатной"), L("ЛЕГЕНДАРНЫЙ"), L("СУПЕРЛЕГЕНДАРНЫЙ")][p.tier];
  Platform.share(L("🚘 Я выбил {0} номер {1} в «Блатном номере»! Стоит {2} 💰. Сможешь круче?", t, plateStr(p), fmt(p.val)));
}

// ----- рейтинг недели (только Telegram)
function openTop() {
  Platform.track("top_open");
  openModal(`<h2>${L("🏆 Рейтинг недели")}</h2><p class="hint">${L("Загружаю…")}</p>`);
  Platform.top().then(j => {
    if ($("modal").classList.contains("hidden")) return;
    if (!j) { $("mbox").innerHTML = `<h2>${L("🏆 Рейтинг недели")}</h2><p>${L("Сервер не отвечает — попробуй позже")}</p><button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`; return; }
    const medal = i => ["🥇", "🥈", "🥉"][i] || (i + 1) + ".";
    $("mbox").innerHTML = `<h2>${L("🏆 Рейтинг недели")}</h2>
      <p style="font-size:13px;color:#8d99b3;margin-top:-4px">${L("Кто больше заработает с понедельника. Итоги — в понедельник днём.")} ${L("До конца:")} <span class="timer" data-until="${j.ends * 1000}"></span></p>
      <p style="font-size:13px">${L("🥇 1 место — легенда · 🥈🥉 2–3 — блатной · 4–10 — чемодан денег")}</p>
      <div class="card toplist">${j.top.length ? j.top.map((r, i) => `<div class="toprow ${r.me ? "me" : ""} ${r.vp ? "vip" : ""}" data-act="garageOf" data-top="${i}"><span>${medal(i)}</span><span class="fava" style="--f1:${frameOf(r.f).c1}">${escapeHTML(r.a || "😎")}</span>${vipName(r.n, r.vp)}<i>${fmt(r.s)} 💰</i><em>🏠</em></div>`).join("") : `<p>${L("Пока пусто — будь первым!")}</p>`}</div>
      ${j.top.length ? `<p class="hint" style="margin-top:-4px">${L("Нажми на игрока — посмотришь его гараж")}</p>` : ""}
      <p>${j.rank ? L("Ты на {0} месте: {1} 💰", j.rank, fmt(j.score)) : L("Ты пока не в рейтинге — заработай что-нибудь на этой неделе")}</p>
      <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`;
  });
}
// ----- профиль и друзья (Telegram; редактор профиля — на всех площадках, это просто украшение)
// Снимок гаража и профиля уходит на сервер вместе с состоянием (sendState). Смотреть чужой профиль можно у игроков
// из рейтинга недели, у друзей и у тех, кто прислал заявку. За чужой гараж — «👍 респект» раз в день.
const AVAS = ["😎", "🤠", "🧔", "👨‍💼", "👩‍💼", "🕵️", "👮", "🧑‍🔧", "👩", "👨", "🦁", "🐺", "🐯", "🦊", "🐻", "🦅", "🔥", "⚡", "🚘", "🏎️", "🚓", "🛻", "🏍️", "🎩",
  ["💰", () => S.earned >= 1e6, "заработать 1 млн"], ["👑", () => S.lvl >= 15, "15 уровень"], ["🐉", () => albumCount() >= 60, "60 клеток альбома"], ["💎", () => S.tc[5] >= 1 || S.mergeBest >= 5, "суперлегенда"]];
const FRAMES = [
  { id: "base", n: "Асфальт", c1: "#2a3350", c2: "#121726", ok: () => true },
  { id: "night", n: "Ночной город", c1: "#2b3f8f", c2: "#0b0e1f", ok: () => S.lvl >= 3, need: "3 уровень" },
  { id: "green", n: "Кэш", c1: "#1f7a43", c2: "#08180e", ok: () => S.earned >= 1e6, need: "заработать 1 млн" },
  { id: "gold", n: "Золото", c1: "#c9961a", c2: "#2a1f05", ok: () => S.lvl >= 10, need: "10 уровень" },
  { id: "neon", n: "Неон", c1: "#a020f0", c2: "#16072a", ok: () => albumCount() >= 40, need: "40 клеток альбома" },
  { id: "fire", n: "Огонь", c1: "#e0401e", c2: "#2a0905", ok: () => S.tc[4] + S.tc[5] >= 1 || S.mergeBest >= 4, need: "выбить легенду" },
  { id: "ice", n: "Лёд", c1: "#3ec8f0", c2: "#06202a", ok: () => S.tc[5] >= 1 || S.mergeBest >= 5, need: "суперлегенда" },
  { id: "resp", n: "Уважаемый", c1: "#43c76b", c2: "#0c2a18", ok: () => (refs.respect || 0) >= 10, need: "10 респектов" },
  { id: "vip", n: "VIP", c1: "#ffd23f", c2: "#5a3500", ok: () => !!(S.paid.x2 || S.paid.starter || S.paid.buys), need: "любая покупка в магазине" },
  { id: "cortege", n: "Кортеж", c1: "#ffd23f", c2: "#161105", ok: () => (S.paid?.clubUntil || 0) > Date.now() || ((location.hostname === "127.0.0.1" || location.hostname === "localhost") && new URLSearchParams(location.search).get("demoClub") === "1"), need: "Кортеж-клуб" }
];
FRAMES.forEach(f => Lprops(f, "n"));
const frameOf = id => FRAMES.find(f => f.id === id) || FRAMES[0];
const avaOk = a => { const x = AVAS.find(v => (Array.isArray(v) ? v[0] : v) === a); return !!x && (!Array.isArray(x) || x[1]()); };
const pinPlates = () => S.prof.pins.map(id => S.plates.find(p => p.id === id)).filter(Boolean);
var tgName = "", myCode = "", reqsN = 0, profAck = false;   // var: updateMoreDot зовут и раньше этой строки
const myName = () => S.prof.nick || tgName || L("Игрок");
function profOut() { const f = frameOf(S.prof.frame); return { nick: S.prof.nick, ava: avaOk(S.prof.ava) ? S.prof.ava : "😎", frame: f.ok() ? f.id : "base", bio: S.prof.bio, vip: isVip() ? 1 : 0 }; }
function packSnapPlate(p) {
  const data = [p.l1 + p.d + p.l23, p.reg, p.tier];
  if (p.country) data.push(p.country);
  else if (p.sk) data.push(p.sk, p.x);
  return data;
}
function garageSnap() {
  S.prof.pins = S.prof.pins.filter(id => S.plates.some(p => p.id === id));   // проданные и слитые номера сами открепляются
  const top = [...S.plates].sort((a, b) => b.val - a.val).slice(0, 15).map(packSnapPlate);
  const clubOn = (S.paid?.clubUntil || 0) > Date.now() || ((location.hostname === "127.0.0.1" || location.hostname === "localhost") && new URLSearchParams(location.search).get("demoClub") === "1");
  return { p: top, pin: pinPlates().map(packSnapPlate), n: S.plates.length, v: Math.round(garageVal()), inc: Math.round(income() * 10) / 10, lvl: S.lvl, al: albumCount(), t: S.title || "", pts: S.pts, tc: S.tc.slice(3), sets: setsDone(), mb: S.mergeBest, cos: { h: S.cos.hold, fx: S.cos.fx, gar: S.cos.gar, vip: isVip() ? 1 : 0, club: clubOn ? 1 : 0 } };
}
// номер из снимка (свой или чужой): только буквы номеров, цифры и известные виды — всё остальное заменяется «пустым» номером
const SNAP_RE = /^[АВЕКМНОРСТУХ]\d{3}[АВЕКМНОРСТУХ]{2}$/;
const snapPlate = a => {
  if (Array.isArray(a) && Object.hasOwn(FOREIGN_ALBUM, a[3])
    && /^\d{4}[ABCEHIKMOPTX]{2}$/.test(String(a[0])) && Object.hasOwn(FOREIGN_ALBUM[a[3]].regions, a[1])) {
    const serial = String(a[0]);
    return { country: a[3], l1: "", d: serial.slice(0, 4), l23: serial.slice(4), reg: String(a[1]), tier: clamp(Math.round(+a[2] || 0), 0, 5) };
  }
  const ok = Array.isArray(a) && SNAP_RE.test(String(a[0])) && /^\d{2,3}$/.test(String(a[1]));
  if (!ok) return { l1: "А", d: "000", l23: "АА", reg: "00", tier: 0 };
  return { l1: a[0][0], d: a[0].slice(1, 4), l23: a[0].slice(4, 6), reg: String(a[1]), tier: clamp(Math.round(+a[2] || 0), 0, 5), sk: Object.prototype.hasOwnProperty.call(SPECIAL, a[3]) ? a[3] : undefined, x: /^\d{1,3}$/.test(String(a[4])) ? String(a[4]) : "0" };
};
// чужой снимок гаража: числа — числами, оформление — только из известных слов
const cosId = v => /^[a-z]{1,12}$/.test(v || "") ? v : "";
function cleanSnap(g) {
  if (!g || typeof g !== "object") return null;
  const nm = v => { const x = +v; return Number.isFinite(x) && x > 0 ? x : 0; }, c = g.cos && typeof g.cos === "object" ? g.cos : {};
  return { p: Array.isArray(g.p) ? g.p.slice(0, 15) : [], pin: Array.isArray(g.pin) ? g.pin.slice(0, 3) : [], n: Math.round(nm(g.n)), v: nm(g.v), inc: nm(g.inc), lvl: Math.round(nm(g.lvl)), al: Math.round(nm(g.al)),
    t: String(g.t || "").slice(0, 30), pts: Math.round(nm(g.pts)), tc: (Array.isArray(g.tc) ? g.tc : []).slice(0, 3).map(x => Math.round(nm(x))), sets: Math.round(nm(g.sets)), mb: Math.round(nm(g.mb)),
    cos: { h: cosId(c.h), fx: cosId(c.fx), gar: cosId(c.gar), vip: c.vip ? 1 : 0, club: c.club ? 1 : 0 } };
}
// значки — считаются из снимка гаража, одинаково у себя и у других
function badgesOf(g, respect) {
  if (!g) return [];
  const tc = g.tc || [0, 0, 0], b = [];
  if (g.cos && g.cos.club) b.push(["👑", L("Кортеж-клуб"), "club"]);
  if (tc[2] || g.mb >= 5) b.push(["💎", L("Суперлегенда")]); else if (tc[1] || g.mb >= 4) b.push(["👑", L("Легенда")]); else if (tc[0] || g.mb >= 3) b.push(["🚘", L("Блатной")]);
  if (g.al >= 60) b.push(["🐉", L("Коллекционер")]); else if (g.al >= 30) b.push(["📒", L("Собиратель")]);
  if (g.pts) b.push(["🏛", L("Москвич ⭐{0}", g.pts)]);
  if (g.lvl >= 20) b.push(["🎖", L("Ветеран")]);
  if (g.v >= 1e6) b.push(["💰", L("Миллионер")]);
  if (respect >= 10) b.push(["👍", L("Уважаемый")]);
  return b;
}
// карточка профиля: o = { name, prof, lvl, g, respect, friends, since }
const vipName = (name, vip) => vip ? `<b class="vipn">👑 ${escapeHTML(name)}</b>` : `<b>${escapeHTML(name)}</b>`;
function profCardHTML(o, small) {
  const pr = o.prof || {}, f = frameOf(pr.frame), g = o.mine ? o.g : cleanSnap(o.g), bd = badgesOf(g, o.respect || 0);
  const pins = g && g.pin && g.pin.length ? g.pin : null, cos = (g && g.cos) || {}, other = !o.mine, vip = !!(pr.vip || cos.vip);
  return `<div class="pcard f-${f.id} ${small ? "sm" : ""} ${vip ? "pvip" : ""}" style="--f1:${f.c1};--f2:${f.c2}">
    <div class="ptop"><div class="pava">${escapeHTML(pr.ava || "😎")}</div><div class="pname">${vipName(o.name, vip)}
      <small>${L("Ур. {0}", o.lvl || (g && g.lvl) || 1)}${g && g.t ? " · 🏷 " + escapeHTML(L(g.t)) : ""}</small>
      ${pr.bio ? `<i>«${escapeHTML(pr.bio)}»</i>` : ""}</div></div>
    ${bd.length ? `<div class="pbadges">${bd.map(([i, n, cls]) => `<span${cls ? ` class="pbadge-${cls}"` : ""}>${i} ${n}</span>`).join("")}</div>` : ""}
    ${pins ? `<div class="ppins ${cos.fx ? "pfx-" + cos.fx : ""} ${cos.h ? "oh-" + cos.h : ""}">${pins.map(a => plateHTML(snapPlate(a), "small" + (other ? " other" : ""))).join("")}</div>` : ""}
    ${!small && g ? `<div class="pstats"><span><b>${fmt(g.v)}</b>💰 ${L("гараж")}</span><span><b>${g.n}</b> ${L("номеров")}</span><span><b>${g.al}/${ALBUM_TOTAL}</b> ${L("альбом")}</span><span><b>👍 ${o.respect || 0}</b></span>${o.friends != null ? `<span><b>👥 ${o.friends}</b></span>` : ""}</div>` : ""}
  </div>`;
}
const myCard = (small, g = garageSnap()) => profCardHTML({ name: myName(), prof: profOut(), lvl: S.lvl, g, respect: refs.respect || 0, friends: null, mine: true }, small);

// ----- редактор профиля
let pfDraft = null;
function pfSync() { if (!pfDraft) return; const n = $("pfNick"), b = $("pfBio"); if (n) pfDraft.nick = n.value; if (b) pfDraft.bio = b.value; }
function openProfile() {
  if (!pfDraft) pfDraft = JSON.parse(JSON.stringify(S.prof));
  const d = pfDraft, prev = profCardHTML({ name: d.nick.trim() || tgName || L("Игрок"), prof: d, lvl: S.lvl, g: Object.assign(garageSnap(), { pin: d.pins.map(id => S.plates.find(p => p.id === id)).filter(Boolean).map(packSnapPlate) }), respect: refs.respect || 0 });
  const plates = [...S.plates].sort((a, b) => b.val - a.val).slice(0, 30), keep = [$("mbox").scrollTop, $("modal").scrollTop], again = !$("modal").classList.contains("hidden") && !!$("pfNick");
  setTimeout(() => { if (again) { $("mbox").scrollTop = keep[0]; $("modal").scrollTop = keep[1]; } }, 0);   // при выборе аватара/рамки окно не прыгает наверх
  openModal(`<h2>${L("👤 Мой профиль")}</h2>${prev}
    <div class="pfedit">
    <label>${L("Ник")}</label><input id="pfNick" maxlength="16" value="${escapeHTML(d.nick)}" placeholder="${escapeHTML(tgName || L("Как тебя называть"))}">
    <label>${L("Статус")}</label><input id="pfBio" maxlength="60" value="${escapeHTML(d.bio)}" placeholder="${L("Например: Собираю только блатные")}">
    <label>${L("Аватар")}</label><div class="pfavas">${AVAS.map(v => { const a = Array.isArray(v) ? v[0] : v, lock = Array.isArray(v) && !v[1]();
      return `<button class="${a === d.ava ? "on" : ""} ${lock ? "lock" : ""}" data-act="pfAva" data-v="${a}" ${lock ? `title="${L("Откроется: {0}", L(v[2]))}"` : ""}>${lock ? "🔒" : a}</button>`; }).join("")}</div>
    <label>${L("Рамка")}</label><div class="pfframes">${FRAMES.map(f => { const ok = f.ok();
      return `<button class="${f.id === d.frame ? "on" : ""} ${ok ? "" : "lock"}" data-act="pfFrame" data-v="${f.id}" style="--f1:${f.c1};--f2:${f.c2}"><b>${ok ? "" : "🔒 "}${f.n}</b>${ok ? "" : `<small>${L(f.need)}</small>`}</button>`; }).join("")}</div>
    <label>${L("📌 Закреплённые номера — до 3, их видят все")}</label>
    <div class="pfpins">${plates.length ? plates.map(p => `<button class="${d.pins.includes(p.id) ? "on" : ""}" data-act="pfPin" data-id="${p.id}">${plateHTML(p, "small")}</button>`).join("") : `<p class="hint">${L("Гараж пуст — купи номера, чтобы закрепить")}</p>`}</div>
    </div>
    <button class="btn green" data-act="pfSave">${L("💾 Сохранить")}</button>
    <button class="btn alt" data-act="pfCancel">${L("Отмена")}</button>`);
}
function pfSave() {
  pfSync(); const d = pfDraft; if (!d) return;
  const nick = [...d.nick.replace(/[<>]/g, "").replace(/\s+/g, " ").trim()].slice(0, 16).join("");
  if (nick && [...nick].length < 2) return toast(L("Ник — от 2 символов"));
  S.prof = { nick, bio: [...d.bio.replace(/[<>]/g, "").replace(/\s+/g, " ").trim()].slice(0, 60).join(""), ava: avaOk(d.ava) ? d.ava : "😎", frame: frameOf(d.frame).ok() ? d.frame : "base", pins: d.pins.slice(0, 3) };
  pfDraft = null; save(); sendState(); Platform.track("profile_save");
  toast(L("👤 Профиль сохранён")); fx.confetti(40); closeModal(); if (tab === "more") renderMore();
}
function pinPlate(id) {
  const i = S.prof.pins.indexOf(id);
  if (i >= 0) S.prof.pins.splice(i, 1);
  else { if (S.prof.pins.length >= 3) return toast(L("Закрепить можно до 3 номеров — открепи один в профиле")); S.prof.pins.push(id); }
  save(); sendState(); toast(i >= 0 ? L("📌 Номер откреплён") : L("📌 Номер закреплён в профиле — его видят друзья и рейтинг")); showInfo(id);
}

// ----- чужой профиль и гараж
let garageBack = null, garageWho = null, garageRel = null;   // куда вернуться: "top" | "friends" | "admin"
function openGarageOf(who, back) {
  garageBack = back || null; garageWho = who; Platform.track("garage_view");
  openModal(`<h2>${L("👤 Профиль")}</h2><p class="hint">${L("Загружаю…")}</p>`);
  Platform.garage(who).then(j => {
    if ($("modal").classList.contains("hidden")) return;
    const backBtn = garageBack ? `<button class="btn alt" data-act="garageBack">${garageBack === "top" ? L("← Рейтинг") : garageBack === "friends" ? L("← Друзья") : "← Админка"}</button>` : "";
    if (!j || !j.ok) { $("mbox").innerHTML = `<h2>${L("👤 Профиль")}</h2><p>${L("Не получилось открыть профиль — попробуй позже")}</p><div class="row">${backBtn}<button class="btn alt" data-act="closeModal">${L("Закрыть")}</button></div>`; return; }
    if (j.uid) garageWho = { uid: j.uid, top: who.top };
    garageRel = j;
    const g = cleanSnap(j.g), prof = j.prof && !j.prof.reset ? j.prof : null;
    let h = profCardHTML({ name: j.name, prof, lvl: j.lvl, g, respect: j.respect, friends: j.friends });
    if (j.since) h += `<p class="hint" style="margin:6px 0">${L("В игре с {0}", new Date(j.since * 1000).toLocaleDateString(I18N.loc, { day: "numeric", month: "long", year: "numeric" }))}</p>`;
    if (!g) h += `<p>${L("Игрок ещё не показал гараж — он появится, когда игрок снова зайдёт в игру.")}</p>`;
    else {
      h += `<h3 style="margin:10px 0 0">${L("🏠 Гараж")}</h3>${g.tc ? `<p class="hint" style="margin:2px 0">${L("Выбито: блатных {0} · легенд {1} · суперлегенд {2}", g.tc[0] || 0, g.tc[1] || 0, g.tc[2] || 0)}</p>` : ""}
        <div class="ggrid ${g.cos && g.cos.gar ? "gar-" + g.cos.gar : ""} ${g.cos && g.cos.h ? "oh-" + g.cos.h : ""}">${(g.p || []).map(a => plateHTML(snapPlate(a), "small" + (j.me ? "" : " other"))).join("") || `<p class="hint">${L("Гараж пуст")}</p>`}</div>`;
      if (!j.me) { const mine = garageVal(); h += `<p class="hint">${mine >= g.v ? L("Твой гараж дороже: {0} 💰 💪", fmt(mine)) : L("Твой гараж: {0} 💰 — до этого игрока ещё {1}", fmt(mine), fmt(g.v - mine))}</p>`; }
    }
    if (!j.me) {
      h += `<button class="btn ${j.can ? "green" : "alt"}" data-act="respect" ${j.can ? "" : "disabled"}>${j.can ? L("👍 Респект гаражу") : L("👍 Респект уже поставлен сегодня")}</button>`;
      h += j.rel === "friend" ? `<div class="row"><button class="btn alt" disabled>${L("👥 Вы друзья")}</button>${j.ref ? "" : `<button class="btn alt" data-act="frRemove" data-uid="${j.uid}">${L("Удалить из друзей")}</button>`}</div>`
        : j.rel === "sent" ? `<div class="row"><button class="btn alt" disabled>${L("⏳ Заявка отправлена")}</button><button class="btn alt" data-act="frCancel" data-uid="${j.uid}">${L("Отменить")}</button></div>`
        : j.rel === "incoming" ? `<div class="row"><button class="btn green" data-act="frAccept" data-uid="${j.uid}">${L("✅ Принять в друзья")}</button><button class="btn alt" data-act="frDecline" data-uid="${j.uid}">${L("Отклонить")}</button></div>`
        : who.top != null ? `<button class="btn alt" data-act="frAddTop" data-top="${who.top}">${L("➕ Добавить в друзья")}</button>` : "";
    } else h += `<button class="btn green" data-act="profile">${L("✏️ Изменить профиль")}</button>`;
    h += `<div class="row">${backBtn}<button class="btn alt" data-act="closeModal">${L("Закрыть")}</button></div>`;
    $("mbox").innerHTML = h;
  });
}
function giveRespect(el) {
  if (!garageWho) return; el.disabled = true;
  Platform.respect(garageWho).then(j => {
    if (!j || !j.ok) { el.disabled = false; return toast(L("Не получилось — попробуй позже")); }
    el.textContent = L("👍 Респект поставлен! Всего: {0}", j.respect); fx.confetti(40); Snd.keep(); Platform.track("respect");
  });
}
// действия с дружбой: после ответа сервера — обновить то окно, где нажали
function friendAct(a, extra, el, after) {
  if (el) el.disabled = true;
  Platform.friend(a, extra).then(j => {
    if (!j) { if (el) el.disabled = false; return toast(L("Сервер не отвечает — попробуй позже")); }
    if (!j.ok) { if (el) el.disabled = false; return toast(j.error || L("Не получилось")); }
    Platform.track("friend_" + a);
    toast(j.st === "friend" ? L("🤝 Теперь вы друзья!") : j.st === "sent" ? L("📨 Заявка отправлена — друг увидит её в игре") : a === "remove" ? L("Удалён из друзей") : L("Готово"));
    if (j.st === "friend") { fx.confetti(60); Snd.keep(); }
    if (after) after(j);
  });
}
const reGarage = () => garageWho && openGarageOf(garageWho, garageBack);
function openFriends() {
  Platform.track("friends_open");
  openModal(`<h2>${L("👥 Друзья")}</h2><p class="hint">${L("Загружаю…")}</p>`);
  Platform.friends().then(j => {
    if ($("modal").classList.contains("hidden")) return;
    if (!j || !j.ok) { $("mbox").innerHTML = `<h2>${L("👥 Друзья")}</h2><p>${L("Сервер не отвечает — попробуй позже")}</p><button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`; return; }
    myCode = j.code || myCode; reqsN = j.inc.length; updateMoreDot();
    if (j.referral) {
      referral = j.referral;
      refs.n = referral.n; refs.done = referral.done;
      claimPaid(1);
    }
    const ava = r => `<span class="fava" style="--f1:${frameOf(r.f).c1}">${escapeHTML(r.a || "😎")}</span>`;
    const inc = j.inc.map(r => `<div class="toprow"><span data-act="garageOf" data-uid="${r.uid}">${ava(r)}</span><b data-act="garageOf" data-uid="${r.uid}">${escapeHTML(r.n)}<small> · ${L("ур. {0}", r.lvl)}</small></b>
      <button class="btn sm green" data-act="frAccept" data-uid="${r.uid}" data-from="list">✅</button><button class="btn sm alt" data-act="frDecline" data-uid="${r.uid}" data-from="list">✖</button></div>`).join("");
    const rows = j.list.map(f => `<div class="toprow" data-act="garageOf" data-uid="${f.uid}">${ava(f)}<b class="${f.vp ? "vipn" : ""}">${f.vp ? "👑 " : ""}${escapeHTML(f.n)}<small> · ${L("ур. {0}", f.lvl)}${f.inv ? " · " + L("пригласил тебя") : f.mine ? " · " + L("по твоей ссылке") : ""}</small></b><i>${+f.v > 0 ? fmt(+f.v) + " 💰" : ""}</i><em>›</em></div>`).join("");
    $("mbox").innerHTML = `<h2>${L("👥 Друзья")} <small>${j.list.length}</small></h2>
      ${referralLadderHTML()}
      <div class="card fcode"><small>${L("Твой код друга")}</small><b>${escapeHTML(myCode)}</b>
        <div class="row"><button class="btn sm alt" data-act="frCopy">${L("📋 Копировать")}</button><button class="btn sm green" data-act="invite">${L("📤 Позвать")}</button></div>
        <small>${L("Друг вводит твой код — или просто открывает игру по твоей ссылке, и вы сразу друзья")}</small></div>
      <div class="admsearch"><input id="frCode" maxlength="8" placeholder="${L("Код друга")}" style="text-transform:uppercase"><button class="btn sm green" data-act="frAdd">${L("➕ Добавить")}</button></div>
      ${inc ? `<h3>${L("📨 Заявки в друзья")}</h3><div class="card toplist">${inc}</div>` : ""}
      ${j.out ? `<p class="hint">${L("Твоих заявок ждут ответа: {0}", j.out)}</p>` : ""}
      ${rows ? `<h3>${L("Мои друзья")}</h3><div class="card toplist">${rows}</div>` : `<p class="hint">${L("Пока никого. Добавь друга по коду или позови по ссылке — новичок сразу получит блатной номер.")}</p>`}
      <button class="btn alt" data-act="garageOf" data-me="1">${L("👤 Как мой профиль видят другие")}</button>
      <button class="btn alt" data-act="closeModal">${L("Закрыть")}</button>`;
  });
}
let myUid = 0;
// событие из админки: показываем плашку и сообщаем один раз
function setEvent(e) {
  const was = evOn() ? EV.until : 0; EV = e || null;
  if (evOn() && EV.until !== was) { toast("🎉 " + (EV.text || L("Событие!")) + " — " + evText()); vignette("#ffd23f"); }
  renderPills(); renderHeader();
}
const evText = () => [EV.inc > 1 ? L("доход ×{0}", EV.inc) : "", EV.luck > 1 ? L("удача ×{0}", EV.luck) : ""].filter(Boolean).join(" · ");
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ----- задания дня (все площадки): 3 задания из списка, прогресс — по счётчикам игры с начала дня, за все три — сундук с блатным
const QUESTS = [
  { k: "buy", n: [15, 25, 40], t: "Купи бланков: {0}", s: () => S.bought },
  { k: "merge", n: [2, 3, 5], t: "Сделай слияний: {0}", s: () => S.merges },
  { k: "taxi", n: [10, 20, 30], t: "Потаксуй {0} раз", s: () => S.taxis },
  { k: "sell", n: [5, 10, 20], t: "Продай номеров: {0}", s: () => S.sold },
  { k: "forge", n: [1, 2, 3], t: "Рискни в тюнинге {0} раз", s: () => S.forge.tries },
  { k: "order", n: [1, 2, 3], t: "Выполни заказов: {0}", s: () => S.ordersDone, ok: () => ordersOpen() },
  { k: "mini", n: [1, 2], t: "Сыграй в «Поймай номер» {0} раз", s: () => S.mini.plays, ok: () => S.lvl >= 4 }
];
const questsOn = () => S.tut === -1 && S.drawn > 0;
function ensureQuests() {
  if (S.quests.day === todayStr()) return;
  const pool = QUESTS.filter(q => !q.ok || q.ok()).sort(() => Math.random() - 0.5).slice(0, 3);
  S.quests = { day: todayStr(), chest: 0, list: pool.map(q => ({ k: q.k, n: q.n[Math.floor(Math.random() * q.n.length)], base: q.s(), got: 0, nt: 0 })) };
  save();
}
const qDef = q => QUESTS.find(x => x.k === q.k);
const qProg = q => Math.min(q.n, Math.max(0, qDef(q).s() - q.base));
// ~3 минуты обычного дохода (без ×2, ажиотажа и событий; с тачками — их доход cars.js добавляет в priceIncome).
// Было 10 минут полного дохода: у богатых игроков задание «потаксуй 10 раз» давало сотни миллионов.
const questReward = () => Math.max(100, Math.round(priceIncome() * 180 / 10) * 10);
const questsReady = () => questsOn() && S.quests.day === todayStr() ? S.quests.list.filter(q => !q.got && qProg(q) >= q.n).length + (S.quests.list.length && S.quests.list.every(q => q.got) && !S.quests.chest ? 1 : 0) : 0;
function questsTick() {                               // раз в 5 секунд: новый день — новые задания; выполнено — одна подсказка
  if (!questsOn()) return;
  ensureQuests();
  for (const q of S.quests.list) if (!q.nt && !q.got && qProg(q) >= q.n) { q.nt = 1; toast(L("📅 Задание выполнено — награда во вкладке «Ещё»")); Platform.track("quest_done"); }
  updateMoreDot();
}
function questsHTML() {
  if (!questsOn()) return "";
  ensureQuests();
  const all = S.quests.list.every(q => q.got);
  return `<div class="card quests"><h3>${L("📅 Задания дня")} <small>${L("обновятся завтра")}</small></h3>` +
    S.quests.list.map((q, i) => { const p = qProg(q), done = p >= q.n;
      return `<div class="qrow"><div><b>${L(qDef(q).t, q.n)}</b><div class="bar"><i style="width:${p / q.n * 100}%"></i></div><small>${p}/${q.n}</small></div>
        ${q.got ? "✅" : `<button class="btn sm ${done ? "green ready" : "alt"}" data-act="questClaim" data-i="${i}" ${done ? "" : "disabled"}>+${fmt(questReward())}</button>`}</div>`; }).join("") +
    `<div class="qrow chest"><div><b>${L("🧰 Сундук за все три задания")}</b><small>${L("блатной номер в гараж")}</small></div>
      ${S.quests.chest ? "✅" : `<button class="btn sm ${all ? "green ready" : "alt"}" data-act="questChest" ${all ? "" : "disabled"}>${L("Открыть")}</button>`}</div></div>`;
}
function questClaim(i) {
  const q = S.quests.list[i]; if (!q || q.got || qProg(q) < q.n) return;
  q.got = 1; const v = questReward(); gain(v); toast(L("📅 Задание: +{0} 💰", fmt(v))); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 12);
  save(); renderMore(); renderHeader(); updateMoreDot();
}
function questChest() {
  if (S.quests.chest || !S.quests.list.length || !S.quests.list.every(q => q.got)) return;
  S.quests.chest = 1; const p = makePlate(3); markFound(p); keepPlate(p); jackpot(p); Platform.track("quest_chest");
  save(); renderMore(); updateMoreDot();
}

// ----- админка (только владелец): кнопка видна, если сервер в hello ответил admin; все данные отдаёт /api/admin, который проверяет ID.
// Тексты без L(): админка только для владельца, на русском.
let isAdmin = false, admTab = "stats", admPeriod = "all", admSalesPeriod = "all", admFunnel = null;
// раздел-карточка админки: иконка, заголовок, пояснение и содержимое
const admSec = (ico, title, body, hint = "", cls = "") => `<section class="asec ${cls}"><div class="asec-h"><span>${ico}</span><b>${title}</b></div>${hint ? `<p class="asec-hint">${hint}</p>` : ""}${body}</section>`;
const admEmpty = s => `<p class="aempty">${s}</p>`;
let admQ = "";                                         // последний поиск игроков — чтобы вернуться к нему из чужого гаража
const ITEM_NAME = {
  starter: "Набор новичка", cash_s: "Пачка денег", blat: "Блатной номер", cash_l: "Чемодан денег",
  legend: "Легенда", x2: "Доход ×2 навсегда", box_star: "Звёздный контейнер",
  cos_vip: "👑 Хозяин района", cos_all: "🎨 Всё оформление",
  ny_mand: "🍊 Мешок мандаринов", case_ny: "🎅 Кейс Деда Мороза", box_ny: "📦 Праздничный контейнер",
  ny_set: "🎁 Новогодний набор", ny_gold: "🌟 Золотой календарь", ny_sani: "🛷 Сани Деда Мороза"
};
COS_PAID().forEach(([k, x]) => { if (x.st) ITEM_NAME["cos_" + k + "_" + x.id] = "🎨 " + x.n; });
Object.entries(globalThis.GARAGE_PRODUCTS || {}).forEach(([k, x]) => { if (x && x.title) ITEM_NAME[k] = x.title; });
const admDate = s => { const d = new Date(s * 1000); return d.toLocaleDateString("ru", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" }); };
const admAgo = s => { const m = Math.floor((Date.now() / 1000 - s) / 60); return m < 2 ? "сейчас" : m < 60 ? m + " мин назад" : m < 1440 ? Math.floor(m / 60) + " ч назад" : Math.floor(m / 1440) + " д назад"; };
const admBody = h => { const el = $("admBody"); if (el) el.innerHTML = h; };
const admFail = j => admBody(`<p>❌ ${escapeHTML((j && j.error) || "Сервер не отвечает — попробуй ещё раз")}</p>`);
function openAdmin(t) {
  if (!isAdmin) return;
  if (t) admTab = t;
  openModal(AdminPanel.shell(admTab));
  if (admTab === "cheats") return admBody(admCheatsHTML());
  if (admTab === "mail") return admBody(admMailHTML());
  if (admTab === "players") return admPlayers(admQ);
  if (admTab === "referrals") return admReferrals();
  if (admTab === "promo") return admPromo();
  const want = admTab, body = $("admBody");
  Platform.admin(want, want === "sales" ? { period: admSalesPeriod } : undefined).then(j => {
    if ($("admBody") !== body || $("modal").classList.contains("hidden")) return;
    if (!j || !j.ok) return admFail(j);
    if (want === "stats") {
      admFunnel = j.funnel;
      return admBody(AdminPanel.overview(j, admPeriod, ITEM_NAME));
    }
    if (want === "sales") return admBody(AdminPanel.sales(j, admSalesPeriod, ITEM_NAME));
    admBody(admRetHTML(j));
  });
}
function admReferrals(q = "", page = 0) {
  admBody(`<div class="admsearch"><input id="admRefQuery" placeholder="Имя, @ник или ID" value="${escapeHTML(q)}">
    <button class="btn sm green" data-act="admRefSearch">Найти</button></div><div id="admRefRows"><p class="aload">Загружаю…</p></div>`);
  const rows = $("admRefRows");
  Platform.admin("referrals", { q, page }).then(j => {
    if ($("admRefRows") !== rows || $("modal").classList.contains("hidden")) return;
    if (!j?.ok) { rows.textContent = "Сервер не отвечает — попробуй ещё раз"; return; }
    const metric = (name, value) => `<div class="admin-metric"><span>${name}</span><strong>${fmt(value)}</strong></div>`;
    const list = j.list.map(r => {
      const progress = [...r.issued, ...(r.legacy ? [1] : [])].sort((a, b) => a - b);
      const claimed = new Set([...r.claimed, ...(r.legacy === 2 ? [1] : [])]);
      return `<tr><th scope="row">${escapeHTML(r.nick || r.name || "Игрок")}<small>${r.username ? "@" + escapeHTML(r.username) + " · " : ""}${r.id}</small></th>
        <td>${fmt(r.invited)}</td><td>${fmt(r.qualified)}</td>
        <td>${progress.map(count => `<span class="adm-ref-step ${claimed.has(count) ? "claimed" : ""}" title="${claimed.has(count) ? "Получена" : "Ждёт выдачи"}">${count}</span>`).join("") || "—"}</td></tr>`;
    }).join("");
    rows.innerHTML = `<div class="admin-metrics">
      ${metric("Позвали хотя бы одного", j.totals.inviters)}${metric("Пришли по ссылке", j.totals.invited)}
      ${metric("Дошли до 3-го уровня", j.totals.qualified)}${metric("Пришли за 7 дней", j.totals.week)}
    </div><section class="admin-card"><h3>Кто приглашает</h3>
      <p class="admin-hint">Зелёные отметки — полученные награды. Серые — ждут выдачи.</p>
      ${list ? `<div class="adm-ref-scroll"><table><thead><tr><th scope="col">Игрок</th><th scope="col">Пришли</th><th scope="col">Засчитано</th><th scope="col">Ступени</th></tr></thead><tbody>${list}</tbody></table></div>` : "<p>Приглашений по запросу нет.</p>"}
      ${page || j.more ? `<div class="row"><button class="btn sm alt" data-act="admRefPage" data-page="${page - 1}" ${page ? "" : "disabled"}>Назад</button>
        <button class="btn sm alt" data-act="admRefPage" data-page="${page + 1}" ${j.more ? "" : "disabled"}>Дальше</button></div>` : ""}
    </section>`;
  });
}
// удержание: когорты по дню прихода (D1/D3/D7), активные по дням, на каком уровне бросают, качество источников
function admRetHTML(j) {
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0, kpi = (v, n) => `<div class="kpi"><b>${v}</b><small>${n}</small></div>`;
  const heat = v => `background:rgba(67,199,107,${Math.min(0.85, v / 100 * 1.6 + 0.06).toFixed(2)})`;
  const label = d => new Date(d * 864e5).toLocaleDateString("ru", { day: "numeric", month: "numeric", timeZone: "UTC" });
  const a = j.avg || {}, K = [1, 3, 7], valid = (c, k) => c + k <= j.today && j.since != null && c + k >= j.since;
  const rn = (c, k) => (j.ret.find(x => x.c === c && x.k === k) || {}).n || 0;
  const avgK = k => { let s = 0, n = 0; j.coh.forEach(r => { if (valid(r.c, k) && r.c + k < j.today) { s += rn(r.c, k); n += r.n; } }); return n ? pct(s, n) + "%" : "—"; };
  let h = `<div class="kpis">${kpi(a.n || 0, "игроков")}${kpi(pct(a.back, a.n) + "%", "вернулись хоть раз")}${kpi(avgK(1), "D1 (на 2-й день)")}${kpi(avgK(3), "D3")}${kpi(avgK(7), "D7")}${kpi(a.v || 0, "заходов в среднем")}</div>`;
  const days = []; for (let c = j.today; c >= j.today - 13; c--) days.push(c);
  h = admSec("📊", "Коротко", h);
  h += `<section class="asec"><div class="asec-h"><span>🗓</span><b>Когорты: кто вернулся</b></div><div class="rettable"><table><tr><th>Пришли</th><th>Новых</th><th>Вернулись</th>${K.map(k => `<th>D${k}</th>`).join("")}</tr>` +
    days.map(c => { const r = j.coh.find(x => x.c === c) || { n: 0, back: 0 }; if (!r.n) return `<tr class="na"><td>${label(c)}</td><td>0</td><td></td>${K.map(() => "<td></td>").join("")}</tr>`;
      const b = pct(r.back, r.n);
      return `<tr><td>${label(c)}</td><td>${r.n}</td><td style="${heat(b)}">${b}%</td>${K.map(k => valid(c, k) ? `<td style="${heat(pct(rn(c, k), r.n))}">${pct(rn(c, k), r.n)}%</td>` : `<td class="na">—</td>`).join("")}</tr>`; }).join("") + `</table></div>
    <p class="hint">D1 — зашли на следующий день после прихода, D3 — на 3-й, D7 — на 7-й. Точный учёт по дням идёт ${j.since != null ? "с " + label(j.since) : "с сегодняшнего дня"}, поэтому у старых дней там «—». «Вернулись» — заходили хоть раз позже дня прихода.</p></section>`;
  const dmax = Math.max(1, ...j.dau.map(r => r.n)), dd = []; for (let d = j.today - 13; d <= j.today; d++) dd.push(d);
  h += `<section class="asec"><div class="asec-h"><span>📅</span><b>Сколько игроков заходит в день</b></div><div class="chart">${dd.map(d => { const n = (j.dau.find(r => r.d === d) || {}).n || 0;
    return `<div class="col" title="${label(d)}: ${n}"><i class="num">${n || ""}</i><div class="stack" style="height:${n / dmax * 100}%"><span style="flex:1;background:#4fc3f7"></span></div><small>${label(d).split(".")[0]}</small></div>`; }).join("")}</div></section>`;
  const lmax = Math.max(1, ...j.lv.map(r => r.n));
  h += `<section class="asec"><div class="asec-h"><span>🚪</span><b>На каком уровне бросают</b></div>${j.lv.map(r => `<div class="lvrow"><span>${r.l >= 15 ? "15+" : r.l}</span><div class="lvbar"><i style="width:${r.n / lmax * 100}%"></i><b style="width:${r.gone / lmax * 100}%"></b></div><small>${r.n} · ушли ${pct(r.gone, r.n)}%</small></div>`).join("")}
    <p class="hint">Синее — все игроки на этом уровне, красное — не заходили 3+ дня. Где красного больше всего — там игре не хватает интереса. Уровень 0 — игра ещё не прислала уровень (обычно ушли в первые минуты).</p></section>`;
  h += `<section class="asec"><div class="asec-h"><span>🧭</span><b>Какие источники приводят живых игроков</b></div><div class="rettable"><table><tr><th>Откуда</th><th>Игроков</th><th>Вернулись</th><th>Актив. 7 д</th><th>Ср. ур.</th><th>Платят</th></tr>` +
    j.bySrc.map(r => `<tr><td>${escapeHTML(r.s)}</td><td>${r.n}</td><td style="${heat(pct(r.back, r.n))}">${pct(r.back, r.n)}%</td><td>${r.act7 || 0}</td><td>${r.lvl || 0}</td><td>${r.pay || 0}</td></tr>`).join("") + `</table></div></section>`;
  return h;
}
function admSalesHTML(list) {
  if (!list.length) return admEmpty("Покупок пока нет");
  const sum = list.filter(r => !r.refunded).reduce((a, r) => a + (r.stars || 0), 0);
  return `<div class="abanner gold">Последние ${list.length} покупок · ⭐ ${sum}</div>` + admSec("🧾", "Покупки", list.map(r => `<div class="asale ${r.refunded ? "ref" : ""}"><span class="astar">⭐<b>${r.stars}</b></span><div><b>${ITEM_NAME[r.item] || r.item}</b><small>${escapeHTML(r.name || "?")}${r.username ? " @" + escapeHTML(r.username) : ""} · ${admDate(r.at)}</small></div>
    ${r.refunded ? `<em class="atag">возвращено</em>` : `<button class="btn sm alt" data-act="admRefund" data-id="${escapeHTML(r.id)}">↩ Вернуть</button>`}</div>`).join(""), "«Вернуть» отдаёт звёзды игроку. Сама покупка в игре у него остаётся.");
}
const ADM_PRIV = () => [["cos_vip", "👑 Хозяин района"], ["cos_all", "🎨 Всё оформление"],
  ...COS_PAID().filter(([, x]) => x.st).map(([k, x]) => ["cos_" + k + "_" + x.id, x.n + " · ⭐" + x.st]), ["uncos_vip", "❌ Снять «Хозяина»"], ["uncos_all", "❌ Снять всё платное"]];
const ADM_QUICK = [["cash_s", "💵 Пачка"], ["cash_l", "💼 Чемодан"], ["tier_1", "Красивый"], ["tier_2", "Редкий"], ["blat", "🚘 Блатной"], ["legend", "👑 Легенда"], ["tier_5", "💎 Суперлегенда"], ["x2", "×2 навсегда"]];
function admPlayerPanel(r) {
  const id = r.id, btn = (act, txt, extra = "") => `<button class="btn sm alt" data-act="${act}" data-uid="${id}" ${extra}>${txt}</button>`;
  const grp = (ico, title, body, hint = "") => `<div class="pgrp"><div class="pgrp-h">${ico} ${title}${hint ? ` <small>${hint}</small>` : ""}</div>${body}</div>`;
  const info = [["ID", id], r.fcode && ["Код друга", escapeHTML(r.fcode)], ["Друзей", r.friends || 0], ["С нами с", admDate(r.first_seen)], ["Заработал", fmt(r.earned || 0) + " 💰"], ["Респект", "👍 " + (r.respect || 0)], r.garage_at && ["Гараж обновлён", admAgo(r.garage_at)]].filter(Boolean);
  return `<div class="gifts hidden" id="gifts-${id}">
    <div class="pinfo">${info.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join("")}</div>
    ${grp("🎁", "Подарить", `<div class="admgift">${ADM_QUICK.map(([k, n]) => btn("admGift", n, `data-item="${k}"`)).join("")}</div>
      <div class="admline"><input id="gc-${id}" type="number" min="1" placeholder="💰 Монеты, напр. 1000000">${btn("admGiftIn", "Выдать", 'data-kind="coins"')}</div>
      <div class="admline"><input id="gp-${id}" placeholder="🚘 Номер, напр. А777АА 77">${btn("admGiftIn", "Выдать", 'data-kind="plate"')}</div>
      <div class="admline"><input id="gs-${id}" type="number" min="1" placeholder="⭐ Связи (+10% дохода каждая)">${btn("admGiftIn", "Выдать", 'data-kind="pts"')}</div>
      <div class="admline"><input id="gb-${id}" type="number" min="1" placeholder="🔥 Доход ×2 — на сколько часов">${btn("admGiftIn", "Выдать", 'data-kind="buff"')}</div>`)}
    ${grp("🚗", "Тачки", admCarsOf(r.cars, id) + `<div class="admline">${admCarSelect("gcar-" + id)}${btn("admGiftCar", "Выдать")}${btn("admTakeCar", "Забрать")}</div><div class="admgift">${btn("admTakeCar", "🗑 Забрать все тачки", 'data-k="all"')}</div>`, "«Штук» ниже тоже работает; забрать — когда игрок зайдёт")}
    ${grp("👑", "Привилегии", `<div class="admgift priv">${ADM_PRIV().map(([k, n]) => btn("admGift", n, `data-item="${k}"`)).join("")}</div>`, "навсегда, как будто купил за звёзды")}
    ${grp("⚙️", "Как дарить", `<div class="admline"><span>Штук:</span><input id="gn-${id}" type="number" min="1" max="20" value="1" style="max-width:70px"><label class="chk"><input type="checkbox" id="gm-${id}" checked> сообщить в боте</label></div>
      <input id="gt-${id}" placeholder="Подпись к подарку (необязательно)">`, "для всех кнопок выше")}
    ${grp("✉️", "Написать от бота", `<textarea id="gw-${id}" rows="2" placeholder="Личное сообщение игроку"></textarea><div class="admgift">${btn("admMsg", "✉️ Отправить")}</div>`)}
    ${grp("🛡", "Управление", `<div class="admgift">${btn("garageOf", "🏠 Открыть гараж", 'data-back="admin"')}${btn("admBan", r.banned ? "✅ Вернуть в рейтинг" : "🚫 Убрать из рейтинга", `data-on="${r.banned ? 0 : 1}"`)}${r.nick ? btn("admUnnick", "✏️ Сбросить ник") : ""}</div>`)}
    </div>`;
}
// тачки в админке: список из cars.js (window.DC_ADMIN), выбор тачки и что есть у игрока (из снимка гаража)
const admCarList = () => (window.DC_ADMIN ? DC_ADMIN.list() : []);
const admCarSelect = id => `<select id="${id}" style="flex:1;min-width:0;width:0">${admCarList().map(([k, n, , rn]) => `<option value="${k}">${escapeHTML(n)} · ${rn}</option>`).join("")}</select>`;
// uid — игрок (забрать через сервер), без uid — свои тачки (читы); ✖ у тачки забирает одну штуку
function admCarsOf(keys, uid) {
  if (!keys) return `<p class="asec-hint">Список тачек появится, когда игрок зайдёт в обновлённую игру</p>`;
  if (!keys.length) return `<p class="asec-hint">Тачек пока нет</p>`;
  const nm = Object.fromEntries(admCarList().map(([k, n, , rn]) => [k, n + " · " + rn])), cnt = {};
  keys.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
  const who = uid ? `data-uid="${uid}"` : "";
  return `<p class="asec-hint">Есть ${keys.length}${uid ? " (по последнему снимку гаража)" : ""}. ✖ — забрать одну:</p><div class="chips">${Object.entries(cnt).map(([k, c]) => `<em class="chip">${escapeHTML(nm[k] || k)}${c > 1 ? " ×" + c : ""} <button class="btn sm red" style="padding:0 6px;min-height:0" data-act="admTakeCar" data-k="${k}" ${who}>✖</button></em>`).join("")}</div>`;
}
// номер из текста админа: латиница → кириллица (A→А…), «А777АА 77», «а777аа77 rus» → { l1, d, l23, reg }
const LAT2CYR = { A: "А", B: "В", E: "Е", K: "К", M: "М", H: "Н", O: "О", P: "Р", C: "С", T: "Т", Y: "У", X: "Х" };
function parsePlate(s) {
  s = String(s || "").toUpperCase().replace(/[\s|_.-]/g, "").replace(/RUS$/, "").replace(/[ABEKMHOPCTYX]/g, c => LAT2CYR[c]);
  const m = /^([АВЕКМНОРСТУХ])(\d{3})([АВЕКМНОРСТУХ]{2})(\d{2,3})$/.exec(s);
  return m ? { l1: m[1], d: m[2], l23: m[3], reg: m[4] } : null;
}
function customPlate(p, tier) {                        // номер по заказу: редкость по правилам игры (или заданная)
  const t = tier >= 0 && tier <= TOP ? tier : classify(p);
  return { id: S.nid++, l1: p.l1, d: p.d, l23: p.l23, reg: p.reg, tier: t, val: plateValue(p, t), got: Date.now() };
}
function admGiftSend(uid, item, el) {
  const v = id => (($(id + uid) || {}).value || "").trim();
  el.disabled = true;
  Platform.admin("gift", { uid, item, n: +v("gn-") || 1, note: ($("gm-" + uid) || {}).checked ? 1 : 0, text: v("gt-") }).then(j => {
    toast(j && j.ok ? "🎁 " + j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); el.disabled = false;
  });
}
function admPromo() {
  const opt = (a, sel) => a.map(([v, n]) => `<option value="${v}" ${v === sel ? "selected" : ""}>${n}</option>`).join("");
  admBody(`<div id="admEv" class="abanner"><span class="aload">Загружаю…</span></div>
    <section class="asec"><div class="asec-h"><span>🎉</span><b>Событие для всех игроков</b></div>
    <div class="admline"><span>Доход ×</span><select id="evInc">${opt([["1", "1"], ["1.5", "1.5"], ["2", "2"], ["3", "3"], ["5", "5"]], "2")}</select><span>Удача ×</span><select id="evLuck">${opt([["1", "1"], ["1.5", "1.5"], ["2", "2"], ["3", "3"], ["5", "5"]], "1")}</select></div>
    <div class="admline"><span>Часов:</span><input id="evH" type="number" min="1" max="168" value="24" style="max-width:80px"><input id="evT" placeholder="Название: Выходные блатных"></div>
    <button class="btn green" data-act="admEvent">🎉 Включить событие</button>
    <button class="btn alt" data-act="admEventOff">⏹ Выключить событие</button>
    <p class="asec-hint">Удача повышает шанс красивых, редких и блатных номеров. Игроки увидят плашку сверху в течение пары минут. Рассказать о событии всем можно во вкладке «📢 Рассылка».</p></section>
    <section class="asec"><div class="asec-h"><span>🎁</span><b>Подарок всем игрокам</b></div>
    <select id="gaItem">${opt([["cash_s", "💵 Пачка денег (30 мин дохода)"], ["cash_l", "💼 Чемодан денег (3 ч дохода)"], ["blat", "🚘 Блатной номер"], ["legend", "👑 Легенда"], ["tier_5", "💎 Суперлегенда"], ["x2", "×2 доход навсегда"], ["coins", "💰 Монеты — сколько укажешь"], ["buff", "🔥 Доход ×2 на N часов"], ["pts", "⭐ Связи — сколько укажешь"]], "cash_s")}</select>
    <input id="gaVal" type="number" min="1" placeholder="Сколько (для монет, часов, связей)">
    <div class="admline"><span>Кому:</span><select id="gaDays">${opt([["1", "заходили за сутки"], ["7", "за 7 дней"], ["30", "за 30 дней"], ["0", "всем игрокам"]], "7")}</select></div>
    <label class="admline chk"><input type="checkbox" id="gaNote" checked> написать от бота (тем, кто разрешил)</label>
    <input id="gaText" placeholder="Подпись (необязательно): Спасибо, что играете!">
    <button class="btn red" data-act="admGiftAll">🎁 Подарить всем</button><p class="asec-hint">Срабатывает со второго нажатия — чтобы не подарить случайно.</p></section>
    <section class="asec"><div class="asec-h"><span>🎟</span><b>Промокоды</b></div>
    <input id="prCode" maxlength="32" placeholder="Код, напр. NY2027">
    <select id="prItem">${opt([["cash_s", "💵 Пачка денег (30 мин дохода)"], ["cash_l", "💼 Чемодан денег (3 ч дохода)"], ["blat", "🚘 Блатной номер"], ["legend", "👑 Легенда"], ["tier_5", "💎 Суперлегенда"], ["x2", "×2 доход навсегда"], ["coins", "💰 Монеты — сколько укажешь"], ["buff", "🔥 Доход ×2 на N часов"], ["pts", "⭐ Связи — сколько укажешь"], ["custom", "✏️ Свой код предмета (plate_..., cos_..., car_...)"]], "cash_s")}</select>
    <input id="prVal" placeholder="Количество (или свой код предмета)">
    <div class="admline"><span>Лимит (0=∞):</span><input id="prMax" type="number" min="0" value="0" style="max-width:90px"><span>Часов (0=∞):</span><input id="prHours" type="number" min="0" max="8760" value="0" style="max-width:90px"></div>
    <input id="prTitle" maxlength="80" placeholder="Подпись награды (необязательно)">
    <button class="btn green" data-act="admPromoCreate">🎟 Создать промокод</button>
    <div id="admPromoList" class="apromolist"><p class="aload">Загружаю…</p></div></section>`);
  Platform.admin("ev").then(j => { const el = $("admEv"); if (!el) return;
    el.className = "abanner" + (j && j.ok && j.ev ? " ev" : ""); el.innerHTML = !j || !j.ok ? "❌ Сервер не отвечает" : j.ev ? `🎉 Сейчас идёт «${escapeHTML(j.ev.text || "без названия")}»: доход ×${j.ev.inc} · удача ×${j.ev.luck} · до ${admDate(j.ev.until)}` : "Сейчас событий нет"; });
  admLoadPromos();
}
function admLoadPromos() {
  Platform.admin("promoList").then(j => {
    const el = $("admPromoList"); if (!el) return;
    if (!j || !j.ok) { el.innerHTML = `<p>❌ ${escapeHTML((j && j.error) || "Не удалось загрузить промокоды")}</p>`; return; }
    if (!j.list.length) { el.innerHTML = `<p class="asec-hint">Промокодов пока нет.</p>`; return; }
    el.innerHTML = j.list.map(r => {
      const lim = r.max_uses > 0 ? `${r.uses}/${r.max_uses}` : `${r.uses}/∞`;
      const exp = r.expires_at > 0 ? ` · до ${admDate(r.expires_at)}` : "";
      const st = r.active ? `<span class="apromo-on">активен</span>` : `<span class="apromo-off">выкл</span>`;
      return `<div class="apromo-row"><div><b>${escapeHTML(r.code)}</b> ${st}<small>${escapeHTML(r.itemName)} · ${lim}${exp}</small></div><div class="apromo-btns"><button class="btn sm alt" data-act="admPromoToggle" data-code="${escapeHTML(r.code)}">${r.active ? "Выкл" : "Вкл"}</button><button class="btn sm red" data-act="admPromoDel" data-code="${escapeHTML(r.code)}">🗑</button></div></div>`;
    }).join("");
  });
}
function admPlayers(q) {
  admQ = q;
  admBody(`<div class="admsearch"><input id="admQ" placeholder="🔍 Имя, @ник или ID" value="${escapeHTML(q)}"><button class="btn sm green" data-act="admSearch">Найти</button></div>
    <p class="asec-hint">${q ? "Результаты поиска" : "Последние 40 игроков, кто заходил"} · нажми на игрока, чтобы открыть действия</p><div id="admList"><p class="aload">Загружаю…</p></div>`);
  Platform.admin("players", { q }).then(j => {
    const el = $("admList"); if (!el) return;
    if (!j || !j.ok) { el.innerHTML = `<p>❌ ${escapeHTML((j && j.error) || "Сервер не отвечает")}</p>`; return; }
    const chip = (s, c = "") => `<em class="chip ${c}">${s}</em>`;
    el.innerHTML = j.list.length ? j.list.map(r => { const nm = r.nick || r.name || "?";
      return `<div class="aplayer"><div class="admrow player" data-act="admPlayer" data-uid="${r.id}"><span class="pav">${escapeHTML([...nm][0] || "?").toUpperCase()}</span><div><b>${r.nick ? escapeHTML(r.nick) + ` <small>(${escapeHTML(r.name || "?")})</small>` : escapeHTML(r.name || "?")}${r.username ? ` <small>@${escapeHTML(r.username)}</small>` : ""}</b>
      <div class="chips">${chip("ур. " + (r.lvl || 0))}${chip(admAgo(r.last_seen), Date.now() / 1000 - r.last_seen < 86400 ? "on" : "")}${chip(escapeHTML(r.src))}${chip("заходов " + r.visits)}${r.paid ? chip("⭐ " + r.paid, "gold") : ""}${r.invited ? chip("позвал " + r.invited) : ""}${r.sub_tg ? chip("✅ канал") : ""}${r.can_write ? chip("🔔") : ""}${r.banned ? chip("🚫 вне рейтинга", "red") : ""}</div></div><span class="parr">›</span></div>
      ${admPlayerPanel(r)}</div>`; }).join("") : admEmpty("Никого не нашёл");
  });
}
function admMailHTML() {
  return `<section class="asec"><div class="asec-h"><span>✍️</span><b>Текст сообщения</b></div><p class="asec-hint">Придёт от бота всем, кто разрешил ему писать, с кнопкой, которая открывает игру. Сначала отправь себе и посмотри, как выглядит.</p>
    <textarea id="admText" rows="6" placeholder="Например: 🔥 В выходные шанс легенды ×2! Залетай 👇"></textarea>
    <input id="admBtn" value="🎮 Играть" placeholder="Текст кнопки">
    <button class="btn alt" data-act="admSend" data-mode="test">👀 Отправить себе</button>
    <button class="btn red" data-act="admSend" data-mode="broadcast">📢 Разослать всем</button>
    <p class="asec-hint">«Разослать всем» срабатывает со второго нажатия. Первые 40 сообщений уходят сразу, остальные — по 15 каждые 10 минут, с 10:00 до 22:00 по Москве.</p></section>`;
}
const CHEATS = [
  ["money", "💰 +1 млн (не идёт в рейтинг)"], ["income", "💰 +1 час дохода"], ["t2", "🎫 Редкий номер"], ["t3", "🚘 Блатной номер"], ["t4", "👑 Легенда"], ["t5", "💎 Суперлегенда"],
  ["lvl", "⭐ +1 уровень"], ["quests", "📅 Новые задания дня"], ["starter", "🎁 Снова показать набор новичка"], ["subs", "📢 Сбросить бонусы подписки"], ["mini", "🎣 Сбросить перезарядку мини-игры"],
  ["maxup", "📈 Все апгрейды на максимум"], ["noup", "📉 Сбросить апгрейды"], ["buff", "🔥 Доход ×2 на час"], ["x2", "⭐ ×2 навсегда: вкл/выкл"],
  ["album", "📒 Заполнить альбом (без наград)"], ["albumReset", "📒 Очистить альбом"], ["daily", "🎁 Снова дать ежедневный бонус"], ["clear", "🗑 Очистить гараж"],
  ["vip", "👑 Хозяин района: вкл/выкл"], ["cosall", "🎨 Всё оформление: вкл/выкл"],
  ["carsAll", "🚗 Все тачки по одной"], ["carsClear", "🗑 Убрать все тачки"]
];
const CHEAT_GROUPS = [["💰", "Деньги", ["money", "income"]], ["🚘", "Номера", ["t2", "t3", "t4", "t5", "clear"]], ["🚗", "Тачки", ["carsAll", "carsClear"]], ["👑", "Оформление", ["vip", "cosall"]],
  ["⭐", "Прогресс", ["lvl", "maxup", "noup", "buff", "x2", "album", "albumReset"]], ["🔄", "Сбросить и показать снова", ["daily", "quests", "starter", "subs", "mini"]]];
function admCheatsHTML() {
  const cb = k => { const c = CHEATS.find(x => x[0] === k); return c ? `<button class="btn sm alt" data-act="admCheat" data-k="${k}">${c[1]}</button>` : ""; };
  const extra = {
    "Деньги": `<div class="admline"><input id="chC" type="number" min="1" placeholder="Сколько монет"><button class="btn sm green" data-act="admCheatIn" data-k="coins">💰 Добавить</button></div>`,
    "Номера": `<div class="admline"><input id="chP" placeholder="Номер, напр. А777АА 77"><select id="chT"><option value="-1">редкость сама</option>${TIERS.map((t, i) => `<option value="${i}">${t.name}</option>`).join("")}</select><button class="btn sm green" data-act="admCheatIn" data-k="plate">🚘</button></div>`,
    "Тачки": (window.DC_ADMIN ? admCarsOf(DC_ADMIN.mine()) : "") + `<div class="admline">${admCarSelect("chCar")}<button class="btn sm green" data-act="admCarMe">🚗 Себе</button><button class="btn sm red" data-act="admTakeCar">Забрать</button></div>`,
    "Прогресс": `<div class="admline"><input id="chL" type="number" min="1" placeholder="Уровень"><button class="btn sm alt" data-act="admCheatIn" data-k="lvl">Поставить</button><input id="chS" type="number" min="0" placeholder="⭐ связей"><button class="btn sm alt" data-act="admCheatIn" data-k="pts">Поставить</button></div>`
  };
  return `<div class="abanner">🧪 Читы меняют только твой прогресс на этом устройстве. Деньги из читов не попадают в рейтинг недели. Подарить себе «по-настоящему», через сервер, можно во вкладке «👥 Игроки».</div>`
    + CHEAT_GROUPS.map(([i, n, ks]) => admSec(i, n, (extra[n] || "") + `<div class="cheats">${ks.map(cb).join("")}</div>`)).join("");
}
function admCheatIn(k) {
  const v = id => (($(id) || {}).value || "").trim();
  if (k === "plate") {
    const p = parsePlate(v("chP")); if (!p) return toast("Номер не понял. Пример: А777АА 77 (буквы А В Е К М Н О Р С Т У Х)");
    const r = customPlate(p, +v("chT")); markFound(r); keepPlate(r); closeModal(); if (r.tier >= 3) jackpot(r); else toast(`🚘 ${r.l1}${r.d}${r.l23} ${r.reg} — ${TIERS[r.tier].name}`);
  } else {
    const n = Math.floor(+v({ coins: "chC", lvl: "chL", pts: "chS" }[k])); if (!(n >= 0) || (k !== "pts" && n < 1)) return toast("Введи число");
    if (k === "coins") S.coins += n; else if (k === "lvl") { S.lvl = Math.min(500, n); S.xp = 0; ensureOrders(); syncNav(); } else S.pts = Math.min(999, n);
    toast("🧪 Готово");
  }
  save(); renderAll();
}
function admCheat(k) {
  if (k === "maxup") UPS.forEach(u => S.up[u.id] = u.max);
  else if (k === "noup") S.up = {};
  else if (k === "buff") S.buffUntil = Math.max(S.buffUntil, Date.now()) + 3600000;
  else if (k === "x2") S.paid.x2 = S.paid.x2 ? 0 : 1;
  else if (k === "album") ALBUM.forEach(pg => pg.k.forEach(x => S.album.got[x] = 1));
  else if (k === "albumReset") S.album = fresh().album;
  else if (k === "daily") { S.daily.last = yesterdayStr(); setTimeout(checkDaily, 300); }
  else if (k === "clear") S.plates = [];
  else if (k === "carsAll") { if (window.DC_ADMIN) admCarList().forEach(([c]) => DC_ADMIN.give(c, 1)); }
  else if (k === "carsClear") { if (window.DC_ADMIN) DC_ADMIN.clear(); }
  else if (k === "money") S.coins += 1e6;
  else if (k === "income") S.coins += Math.max(1000, income() * 3600);
  else if (/^t\d$/.test(k)) { const p = makePlate(+k[1]); markFound(p); keepPlate(p); closeModal(); if (p.tier >= 3) jackpot(p); }
  else if (k === "lvl") { S.lvl++; S.xp = 0; }
  else if (k === "quests") S.quests.day = "";
  else if (k === "starter") { S.paid.starter = 0; S.paid.starterUntil = 0; }
  else if (k === "subs") S.subs = Object.assign(fresh().subs, { notif: S.subs.notif });
  else if (k === "mini") S.mini.next = 0;
  else if (k === "vip") { closeModal(); cosGrant(isVip() ? "uncos_vip" : "cos_vip"); }
  else if (k === "cosall") { closeModal(); cosGrant(COS_PAID().every(([c, x]) => S.cos.own.includes(c + ":" + x.id)) ? "uncos_all" : "cos_all"); }
  toast("🧪 Готово"); save(); renderAll();
}
// ===================== ДЕЛЕГИРОВАНИЕ КЛИКОВ =====================
const ACTS = {
  buy: d => buy(d.pack), buyBatch: d => buyMany(d.pack, +d.plateCount), skipPlateBatch: () => skipPlateBatch?.(),
  plateBatchKeep: (d,e,el) => decidePlateBatch(+d.id, el, false),
  plateBatchSell: (d,e,el) => decidePlateBatch(+d.id, el, true),
  sellPending: () => resolvePending(true), keepPending: () => resolvePending(false),
  subGo: d => subGo(d.k),
  gateGo: () => { Platform.openLink("https://t.me/blatnoynomer_tg"); Platform.track("gate_go"); }, gateCheck: () => gateCheck(true),
  tonAds: d => {
    if (!tonAds?.enabled) return;
    if (d.kind === "plate") return claimPaid(1, false, true);
    if (d.kind === "offline" && !tgOffline) return;
    if (d.kind === "activate") {
      if (income() > 0 && S.buffUntil <= Date.now()) refreshTonAds("activate");
      return;
    }
    refreshTonAds("start", d.kind);
  },
  shop: () => openShop(), starterOffer: () => openStarterOffer(), neonPreview: d => openNeonPreview(d.back), shopBuy: d => shopBuy(d.k),
  vkPostTasks: () => openVkPostTasks(), vkPostClaim: d => claimVkPostTask(d.id),
  vkPostOpen: d => openVkTaskPost(d.id),
  refLater: () => { referralPrompt = false; if (tab === "garage") renderGarage(); },
  admin: () => openAdmin(), admTab: d => openAdmin(d.t), admCheat: d => admCheat(d.k),
  admPeriod: d => { if (AdminPanel.setPeriod($("adminFunnel"), admFunnel, d.t)) admPeriod = d.t; },
  admSalesPeriod: d => { admSalesPeriod = ["7", "30", "all"].includes(d.t) ? d.t : "all"; openAdmin("sales"); },
  admSearch: () => admPlayers(($("admQ") || {}).value || ""),
  admRefSearch: () => admReferrals($("admRefQuery")?.value || ""),
  admRefPage: d => admReferrals($("admRefQuery")?.value || "", Number(d.page)),
  admPlayer: d => { const g = $("gifts-" + d.uid); if (g) { g.classList.toggle("hidden"); g.parentElement.classList.toggle("open", !g.classList.contains("hidden")); } },
  admGift: (d, e, el) => admGiftSend(+d.uid, d.item, el),
  admGiftCar: (d, e, el) => { const k = ($("gcar-" + d.uid) || {}).value; if (k) admGiftSend(+d.uid, "car_" + k, el); },
  admTakeCar: (d, e, el) => {                            // data-k — какую (или all); без k — из выпадающего списка
    if (e && e.stopPropagation) e.stopPropagation();
    const k = d.k || ($(d.uid ? "gcar-" + d.uid : "chCar") || {}).value; if (!k || !window.DC_ADMIN) return;
    if (k === "all" && !el.dataset.sure) { el.dataset.sure = 1; el.textContent = "Точно? Нажми ещё раз"; return; }
    if (d.uid) return admGiftSend(+d.uid, "uncar_" + k, el);
    if (!DC_ADMIN.take(k)) return toast("Такой тачки у тебя нет");
    toast(k === "all" ? "🗑 Все тачки забраны" : "🗑 Тачка забрана"); save(); renderAll(); admBody(admCheatsHTML());
  },
  admCarMe: () => { const k = ($("chCar") || {}).value; if (k && window.DC_ADMIN && DC_ADMIN.give(k)) { save(); renderAll(); admBody(admCheatsHTML()); } },
  admGiftIn: (d, e, el) => {                           // подарок с полем ввода: монеты, номер, связи, часы ×2
    const uid = +d.uid, v = (($({ coins: "gc-", plate: "gp-", pts: "gs-", buff: "gb-" }[d.kind] + uid) || {}).value || "").trim();
    if (d.kind === "plate") { const p = parsePlate(v); if (!p) return toast("Номер не понял. Пример: А777АА 77"); return admGiftSend(uid, `plate_${p.l1}${p.d}${p.l23}_${p.reg}`, el); }
    const n = Math.floor(+v); if (!(n >= 1)) return toast("Введи число");
    admGiftSend(uid, d.kind + "_" + Math.min(n, d.kind === "coins" ? 1e15 : d.kind === "pts" ? 999 : 720), el);
  },
  admMsg: (d, e, el) => {
    const text = (($("gw-" + d.uid) || {}).value || "").trim(); if (!text) return toast("Напиши текст сообщения");
    el.disabled = true; Platform.admin("msg", { uid: +d.uid, text }).then(j => { toast(j && j.ok ? "✉️ " + j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); el.disabled = false; });
  },
  admBan: (d, e, el) => { el.disabled = true; Platform.admin("ban", { uid: +d.uid, on: +d.on }).then(j => { toast(j && j.ok ? j.msg : "❌ сервер не отвечает"); if (j && j.ok) admPlayers(admQ); }); },
  admCheatIn: d => admCheatIn(d.k),
  admUnnick: (d, e, el) => { el.disabled = true; Platform.admin("unnick", { uid: +d.uid }).then(j => { toast(j && j.ok ? j.msg : "❌ сервер не отвечает"); if (j && j.ok) admPlayers(admQ); }); },
  admEvent: (d, e, el) => {
    const v = id => ($(id) || {}).value;
    el.disabled = true; Platform.admin("event", { inc: +v("evInc"), luck: +v("evLuck"), hours: +v("evH"), text: (v("evT") || "").trim() }).then(j => { toast(j && j.ok ? "🎉 " + j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); el.disabled = false; if (j && j.ok) { claimPaid(1); admPromo(); } });
  },
  admEventOff: (d, e, el) => { el.disabled = true; Platform.admin("event", { off: 1 }).then(j => { toast(j && j.ok ? j.msg : "❌ сервер не отвечает"); EV = null; renderPills(); renderHeader(); admPromo(); }); },
  admGiftAll: (d, e, el) => {                          // подарок всем — со второго нажатия
    const v = id => (($(id) || {}).value || "").trim(); let item = v("gaItem");
    if (["coins", "buff", "pts"].includes(item)) { const n = Math.floor(+v("gaVal")); if (!(n >= 1)) return toast("Укажи, сколько"); item += "_" + Math.min(n, item === "coins" ? 1e15 : item === "pts" ? 999 : 720); }
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = "Точно подарить ВСЕМ? Нажми ещё раз"; return; }
    el.disabled = true; Platform.admin("giftall", { item, days: +v("gaDays"), note: ($("gaNote") || {}).checked ? 1 : 0, text: v("gaText") }).then(j => {
      toast(j && j.ok ? "🎁 " + j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); el.disabled = false; delete el.dataset.sure; el.textContent = "🎁 Подарить всем"; });
  },
  promoRedeem: () => redeemPromoCode(),
  promoClaimQueue: () => claimPromoQueue(),
  admPromoCreate: (d, e, el) => {
    const v = id => (($(id) || {}).value || "").trim();
    const code = v("prCode").toUpperCase().replace(/\s+/g, "");
    let item = v("prItem"), val = v("prVal");
    if (!code) return toast("Укажи код промокода");
    if (item === "custom") { if (!val) return toast("Укажи код предмета"); item = val; }
    else if (["coins", "buff", "pts"].includes(item)) {
      const n = Math.floor(+val); if (!(n >= 1)) return toast("Укажи количество");
      item += "_" + Math.min(n, item === "coins" ? 1e15 : item === "pts" ? 999 : 720);
    }
    el.disabled = true;
    Platform.admin("promoCreate", { code, item, maxUses: +v("prMax"), hours: +v("prHours"), title: v("prTitle") }).then(j => {
      el.disabled = false;
      toast(j && j.ok ? "🎟 " + j.msg : "❌ " + ((j && j.error) || "сервер не отвечает"));
      if (j && j.ok) { if ($("prCode")) $("prCode").value = ""; admLoadPromos(); }
    });
  },
  admPromoToggle: (d, e, el) => {
    el.disabled = true;
    Platform.admin("promoToggle", { code: d.code }).then(j => {
      toast(j && j.ok ? j.msg : "❌ " + ((j && j.error) || "сервер не отвечает"));
      if (j && j.ok) admLoadPromos(); else el.disabled = false;
    });
  },
  admPromoDel: (d, e, el) => {
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = "Точно?"; return; }
    el.disabled = true;
    Platform.admin("promoDel", { code: d.code }).then(j => {
      toast(j && j.ok ? j.msg : "❌ " + ((j && j.error) || "сервер не отвечает"));
      if (j && j.ok) admLoadPromos(); else el.disabled = false;
    });
  },
  album: d => openAlbum(d.p), albumClaim: d => albumClaim(d.p, +d.s),
  foreignAlbum: d => openForeignAlbum(d.country),
  garageOf: d => d.top != null ? openGarageOf({ top: +d.top }, "top") : d.me ? openGarageOf({ uid: myUid }, "friends") : openGarageOf({ uid: +d.uid }, d.back || "friends"),
  garageBack: () => garageBack === "top" ? openTop() : garageBack === "admin" ? openAdmin("players") : openFriends(),
  respect: (d, e, el) => giveRespect(el), friends: () => openFriends(),
  reroll: (d, e, el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = L("Точно? Нажми ещё раз"); return; } rerollPlate(+d.id, d.w); },
  rerollAgain: d => rerollPlate(+d.id, d.w),
  catalog: d => openCatalog(d.p), cos: d => openCos(d.t), cosBuy: d => cosBuy(d.k, d.v),
  cosSet: d => { S.cos[d.k] = d.v; applyCos(); save(); sendState(); openCos(); if (tab === "garage") renderGarage(); },
  ordOpen: () => { ord = null; openOrder(); }, ordSlot: d => { ord.i = +d.i; ord.sure = 0; openOrder(); }, ordKey: d => ordKey(d.k), ordBuy: () => ordBuy(),
  ordClear: () => { ord = null; openOrder(); },
  ordRandom: () => { const p = randPlate(); ord.c = [p.l1, ...p.d, p.l23[0], p.l23[1], ...p.reg.padEnd(3, " ").split("").map(x => x.trim())]; ord.i = 0; ord.sure = 0; openOrder(); },
  gTier: d => { gTier = gTier === d.v ? "all" : d.v; renderGarage(); },
  gSelMode: () => { gSel = gSel ? null : new Set(); renderGarage(); if (gSel) { const t = $("gtools"); if (t) t.scrollIntoView({ block: "start", behavior: "smooth" }); } },
  gPick: d => { const id = +d.id; gSel.has(id) ? gSel.delete(id) : gSel.add(id); const el = document.querySelector(`.item.pick[data-id="${id}"]`); if (el) { el.classList.toggle("on", gSel.has(id)); el.querySelector(".gchk").textContent = gSel.has(id) ? "✓" : ""; } renderGarageSelBar(); },
  gSelAll: () => { const l = garageFiltered(); const all = l.every(p => gSel.has(p.id)); l.forEach(p => all ? gSel.delete(p.id) : gSel.add(p.id)); renderGarageList(); },
  gSelDo: d => gSelDo(d.do),
  lockPlate: d => { const p = S.plates.find(x => x.id === +d.id); if (!p) return; if (!p.lock && S.prof.pins.includes(p.id)) return toast(L("Номер закреплён в профиле — он и так под защитой"));
    p.lock = !p.lock; if (!p.lock) delete p.wish; Snd.keep(); toast(p.lock ? L("🔒 Под замком: не сольётся и не продастся") : L("🔓 Замок снят")); save();
    if (d.info) showInfo(p.id); else if (tab === "garage") renderGarage(); renderMergeBar(); },
  botOpen: d => openBot(d.sec), botSet: d => { if (d.k === "on") S.bot.on = !S.bot.on; else S.bot[d.k] = d.v; save(); openBot(); },
  wishAdd: () => wishAdd(), wishDel: d => { S.bot.wish.splice(+d.i, 1); save(); openBot("wish"); },
  profile: () => { pfDraft = null; openProfile(); }, pfCancel: () => { pfDraft = null; closeModal(); }, pfSave: () => pfSave(),
  pfAva: d => { pfSync(); if (!avaOk(d.v)) { const x = AVAS.find(v => Array.isArray(v) && v[0] === d.v); return toast(L("🔒 Откроется: {0}", x ? L(x[2]) : "")); } pfDraft.ava = d.v; openProfile(); },
  pfFrame: d => { pfSync(); const f = frameOf(d.v); if (!f.ok()) return toast(L("🔒 Рамка «{0}» откроется: {1}", f.n, L(f.need))); pfDraft.frame = f.id; openProfile(); },
  pfPin: d => { pfSync(); const id = +d.id, i = pfDraft.pins.indexOf(id); if (i >= 0) pfDraft.pins.splice(i, 1); else if (pfDraft.pins.length >= 3) return toast(L("Не больше 3 номеров — сначала открепи один")); else pfDraft.pins.push(id); openProfile(); },
  pinPlate: d => pinPlate(+d.id),
  frAdd: (d, e, el) => { const c = (($("frCode") || {}).value || "").trim().toUpperCase(); if (c.length < 4) return toast(L("Введи код друга")); friendAct("add", { code: c }, el, () => openFriends()); },
  frAddTop: (d, e, el) => friendAct("add", { top: +d.top }, el, reGarage),
  frAccept: (d, e, el) => friendAct("accept", { uid: +d.uid }, el, d.from === "list" ? openFriends : reGarage),
  frDecline: (d, e, el) => friendAct("decline", { uid: +d.uid }, el, d.from === "list" ? openFriends : reGarage),
  frCancel: (d, e, el) => friendAct("cancel", { uid: +d.uid }, el, reGarage),
  frRemove: (d, e, el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = L("Точно удалить?"); el.classList.replace("alt", "red"); return; } friendAct("remove", { uid: +d.uid }, el, reGarage); },
  frCopy: () => { const done = () => toast(L("📋 Код {0} скопирован", myCode)); try { navigator.clipboard.writeText(myCode).then(done, () => toast(L("Твой код: {0}", myCode))); } catch (er) { toast(L("Твой код: {0}", myCode)); } },
  admRefund: (d, e, el) => {                           // возврат — только со второго нажатия
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = "Точно вернуть?"; el.classList.replace("alt", "red"); return; }
    el.disabled = true; Platform.admin("refund", { id: d.id }).then(j => { toast(j && j.ok ? j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); openAdmin("sales"); });
  },
  admSend: (d, e, el) => {                             // рассылка: себе — сразу, всем — со второго нажатия
    const text = (($("admText") || {}).value || "").trim(), btn = (($("admBtn") || {}).value || "").trim() || "🎮 Играть";
    if (!text) return toast("Напиши текст сообщения");
    if (d.mode === "broadcast" && !el.dataset.sure) { el.dataset.sure = 1; el.textContent = "Точно разослать ВСЕМ? Нажми ещё раз"; return; }
    el.disabled = true; Platform.admin(d.mode, { text, btn }).then(j => { toast(j && j.ok ? j.msg : "❌ " + ((j && j.error) || "сервер не отвечает")); el.disabled = false; delete el.dataset.sure; if (d.mode === "broadcast") el.textContent = "📢 Разослать всем"; });
  },
  invite: () => invite(), top: () => openTop(), questClaim: d => questClaim(+d.i), questChest: () => questChest(),
  brag: d => brag(S.plates.find(x => x.id === +d.id) || (lastRevealed && lastRevealed.id === +d.id ? lastRevealed : null)),
  notifOn: () => { closeModal(); Platform.askNotify().then(ok => { Platform.track(ok ? "notif_on" : "notif_off"); toast(ok ? L("🔔 Напоминания включены") : L("Напоминания выключены — их можно включить, нажав /start в боте")); if (ok) sendState(); }); },
  taxi: (d, e) => taxi(e),
  vkOfflineDouble: () => doubleVkOffline(),
  offlineDouble: (d, e, el) => {                      // удвоить офлайн-доход за рекламу (один раз на окно)
    if (el.dataset.used) return; el.dataset.used = 1; el.disabled = true;
    rewardedAd(() => { const v = +d.v; gain(v); toast(L("Удвоено! +{0} 💰", fmt(v))); Snd.sell(); fx.fly(innerWidth / 2, innerHeight / 2, 14); fx.confetti(40); save(); closeModal(); renderHeader(); });
    setTimeout(() => { if (!el.isConnected) return; el.disabled = false; delete el.dataset.used; }, 1500);   // реклама не показалась/закрыта без награды — можно повторить
  },
  buffAd: () => rewardedAd(() => {                    // доход ×2 на 5 минут за рекламу
    S.buffUntil = Math.max(S.buffUntil, Date.now()) + 300000;
    toast(L("🔥 Доход ×2 на 5 минут!")); fx.confetti(50); vignette("#ffd23f"); Snd.level(); renderPills(); renderHeader(); save();
  }),
  ad: () => { if (Date.now() < S.adNext) return; rewardedAd(() => { const v = adReward(); gain(v); S.adNext = Date.now() + AD_GAP; toast("+" + fmt(v) + " 💰"); Snd.sell(); fx.fly(innerWidth / 2, innerHeight - 140, 12); renderHeader(); save(); }); },
  sellPlate: d => sellPlate(+d.id), sellTier: d => sellTier(+d.t), merge: d => doMerge(+d.t),
  achClaim: d => claimAch([d.id]), achClaimAll: () => claimAch(Object.keys(S.achClaim)),
  storyReplay: () => { const C = STORY[S.story.ch]; if (C && C.intro.length && !Talk.cur && S.tut < 0) say(C.intro); },   // тап по заданию — ещё раз послушать главу
  forgeToggle: d => {
    if (forging) return; const id = +d.id, i = S.forge.sel.indexOf(id);
    if (i < 0 && isLocked(S.plates.find(p => p.id === id))) return toast(L("🔒 Номер под замком — в тюнинг не пойдёт"));
    if (i >= 0) S.forge.sel.splice(i, 1); else S.forge.sel.push(id);
    const el = document.querySelector(`.fcard[data-id="${id}"]`); if (el) el.classList.toggle("on", i < 0);
    renderForge();
  },
  forgeTarget: d => { if (forging) return; S.forge.target = +d.id; Snd.keep(); renderForge(); },
  forgeView: d => { forgeView = d.v; renderForge(); },
  forgeLots: () => { if (forging) return; genLots(); renderForge(); Snd.whoosh(); },
  forgeMult: d => {                                   // ×N: ближайшая цель, дороже входа в N раз
    if (forging) return; const inV = plateSum() + S.forge.coins; if (inV <= 0) return toast(L("Сначала выбери номера для входа"));
    const want = inV * +d.m, lot = S.forge.lots.find(l => l.val >= want) || S.forge.lots[S.forge.lots.length - 1];
    if (lot) S.forge.target = lot.id; renderForge();
  },
  forgePct: d => {                                    // N%: докинуть монет, чтобы получить нужный шанс
    if (forging) return; const lot = curLot(); if (!lot) return toast(L("Сначала выбери цель"));
    const need = +d.p / 100 * lot.val / forgeFactor(), ps = plateSum();
    if (need <= ps) return toast(L("Шанс уже выше {0}% — убери номера", d.p));
    if (need - ps > forgeMaxCoins()) toast(need - ps > ps * FORGE_COIN_SHARE ? L("Монет — не больше, чем стоят номера: выставлен максимум") : L("Не хватает монет — выставлен максимум"));
    S.forge.coins = Math.round(need - ps); forgeCalc();
  },
  forgeSpin: () => forgeSpin(),
  forgeBoost: () => rewardedAd(() => { S.forge.boost = true; toast(L("🔨 Мастер позван: шанс ×1.25")); if (tab === "forge") renderForge(); save(); }),
  plateInfo: d => showInfo(+d.id), sellFromInfo: d => { sellPlate(+d.id); closeModal(); },
  orderDo: d => orderDo(+d.id), orderReroll: () => orderReroll(),
  orderRerollAd: () => rewardedAd(() => { S.ordAt = 0; orderReroll(); toast(L("📋 Новые заказы!")); }),
  claimDaily2: () => rewardedAd(() => claimDaily(2)),   // ежедневные деньги ×2 за рекламу
  buyUp: d => buyUp(d.id),
  miniStart: () => { closeModal(); startMini(); },
  miniAd: () => rewardedAd(() => { S.mini.next = 0; renderMore(); save(); }),
  prestige: () => openModal(`<h2>${L("🏛 Переезд в Москву")}</h2><p style="font-size:14px;color:#cfd6e6">${L("Ты потеряешь деньги, гараж и апгрейды, но получишь {0} — они навсегда усиливают доход и удачу. Уровень, серии и достижения останутся.", `<b style="color:#ffb300">+${prestigeGain()} ⭐</b>`)}</p>
    <div class="row"><button class="btn alt" data-act="closeModal">${L("Отмена")}</button><button class="btn red" data-act="prestigeGo">${L("Переехать")}</button></div>`),
  prestigeGo: () => doPrestige(),
  claimDaily: () => claimDaily(),
  closeModal: () => closeModal(),
  menuOpen: () => showMenu(), menuPlay: () => hideMenu(),
  menuHow: () => { hideMenu(); showHowTo(); },
  menuBack: () => { closeModal(); showMenu(); },
  menuSettings: () => { hideMenu(); openTab("more"); setTimeout(() => { const r = $("btnReset"); if (r) r.closest(".card").scrollIntoView({ behavior: "smooth" }); }, 50); },
  toggle: (d, e, el) => {
    S.set[d.k] = !S.set[d.k]; el.classList.toggle("on", S.set[d.k]);
    if (d.k === "music") S.set.music ? Mus.start() : Mus.stop();
    if (d.k === "city") applyCity(); save();
  },
  resetSave: (d, e, el) => {
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = L("Точно сбросить? Нажми ещё раз"); el.classList.add("red"); return; }
    noSave = true; try { localStorage.removeItem(SAVE_KEY); } catch (er) {}
    const done = () => location.reload();
    if (cloudOK) { try { Platform.save({}, true).then(done, done); setTimeout(done, 2000); } catch (er) { done(); } } else done();   // очищаем и облако, иначе прогресс вернётся
  }
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  ac(); if (el.dataset.act !== "taxi") Snd.click();
  const f = ACTS[el.dataset.act]; if (f) f(el.dataset, e, el);
});
$("nav").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  ac(); Snd.click(); Mus.start();
  tab = b.dataset.tab;
  if (tab !== "garage") referralPrompt = false;
  document.querySelectorAll("nav button").forEach(x => x.classList.toggle("on", x === b));
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x.id === "tab-" + tab));
  renderTab();
});
function renderTab() {
  if (tab === "garage") renderGarage(); else if (tab === "forge") renderForge(); else if (tab === "orders") renderOrders(); else if (tab === "up") renderUps(); else if (tab === "more") renderMore(); else renderPacks();
  refreshDisabled();
}
function renderAll() { syncNav(); updateMoreDot(); renderHeader(); renderPills(); renderPacks(); renderSubs(); updatePity(); renderTab(); updateOrderDot(); }

// ===================== ГЛАВНЫЙ ЦИКЛ =====================
let lastTick = Date.now(), botT = 0, saveT = 0;
let onGaragePayout = () => {};
setInterval(() => {                                   // плавный счётчик монет
  const diff = S.coins - dispCoins;
  dispCoins = Math.abs(diff) < 1 ? S.coins : dispCoins + diff * 0.25;
  $("coins").textContent = fmt(dispCoins);
}, 50);
// гараж копит доход и выплачивает его раз в PAY_SEC секунд; накопленное хранится в сохранении (payAcc, payT)
function payTick(dt) {
  S.payAcc = (S.payAcc || 0) + income() * dt; S.payT = (S.payT || 0) + dt;
  if (S.payT >= PAY_SEC) {
    S.payT = 0; const v = S.payAcc; S.payAcc = 0;
    if (v >= 1) {
      gain(v); const r = $("inc").getBoundingClientRect();
      floatText(r.left, r.bottom + 4, "+" + fmt(v), "#7dff8a"); fx.fly(r.left + r.width / 2, r.bottom, Math.min(10, 3 + Math.floor(Math.log10(v + 1)))); Snd.coin();
      onGaragePayout();
    }
  }
  const b = $("payBar"); if (b) b.style.width = Math.min(100, S.payT / PAY_SEC * 100) + "%";
}
setInterval(() => {
  const now = Date.now(), dt = Math.min((now - lastTick) / 1000, 5); lastTick = now;
  if (hidden) return;
  S.playSec += dt; payTick(dt);
  if (Platform.name === "tg") {
    if (tonAds?.enabled !== false && now >= tonAdsNextCheck) refreshTonAds();
    renderTonAdsButton();
  }
  if (S.ecoNote && $("modal").classList.contains("hidden") && $("menu").classList.contains("hidden") && !Talk.cur && !cinemaQueue.length) {   // один раз после обновления экономики
    delete S.ecoNote; save();
    openModal(`<h2>${L("🔧 Обновление экономики")}</h2><p>${L("Мы пересобрали экономику, чтобы играть было интереснее и дольше:")}</p>
      <div class="card" style="text-align:left"><p>⏱ ${L("Гараж теперь платит раз в 30 секунд — следи за зелёной полоской в шапке")}</p><p>🏷 ${L("Номера стали дешевле, а легенды и суперлегенды — по-настоящему редкими")}</p><p>💰 ${L("Твои номера и деньги пересчитаны по новым ценам. Апгрейды, тачки, покупки и сюжет — на месте")}</p></div>
      <button class="btn green" data-act="closeModal">${L("Понятно")}</button>`);
  }
  if (tab === "buy" && !rolling) { const pp = packPrice("basic"); if (pp !== renderPacks.pp) { renderPacks.pp = pp; renderPacks(); } }
  // помощник покупает бланки сам
  if (up("bot") > 0 && S.bot.on) { botT += dt; if (botT >= botEvery()) { botT = 0; if (!rolling) botBuy(); } }
  refreshMarket();
  renderHeader(); refreshDisabled(); updateOrderDot();
  if ($("pills").children.length || S.market) renderPills();
  document.querySelectorAll("[data-until]").forEach(el => { const left = +el.dataset.until - now; if (left <= 0) { el.removeAttribute("data-until"); if (tab === "more") renderMore(); else if (tab === "orders") renderOrders(); } else el.textContent = mmss(left); });
  if (tab === "garage" && Math.floor(S.playSec) % 5 === 0) renderGarage();
  if (++saveT >= 5) { saveT = 0; checkAch(); questsTick(); save(); }
  if (tab === "buy" && !rolling) renderMergeBar();
}, 1000);
addEventListener("beforeunload", save);

// ===================== СТАРТ =====================
function startStage() {
  const country = S.set.plateCountry;
  const plate = country === "ru" ? { l1: "А", d: "777", l23: "АА", reg: "77", tier: 0 }
    : { country, d: "1234", l23: "AB", reg: FOREIGN_ALBUM[country].example, tier: 0 };
  setStage(plateHTML(plate), 0, L("Бланк номера"),
    S.drawn === 0 ? L("Купи свой первый номер — тебя ждёт подарок! 🎁") : L("Купи бланк номера — повезёт, и выпадет «блатной»!"), 0);
  $("tier").classList.remove("in");
}
function translateStatic() {                          // тексты из index.html: ключ перевода — исходный русский текст в data-i18n
  document.querySelectorAll("[data-i18n]").forEach(el => { if (!el.dataset.i18n) el.dataset.i18n = el.textContent.trim(); el.textContent = L(el.dataset.i18n); });
  document.title = I18N.TITLE[I18N.lang];
}
function applyCity() { if (window.BgCity) S.set.city ? BgCity.start($("bg")) : BgCity.stop(); }   // живой фон «Ночной город» (bg-city.js)
function applyLang() {                                // язык определился (SDK) уже после первой отрисовки
  translateStatic(); renderAll(); renderGoal(); updatePity();
  if (!rolling && !pending && !lastRevealed) startStage();
}
(function start() {
  translateStatic(); restorePend(); fixDupes(); albumBackfill(); applyCos();
  const off = Math.min((Date.now() - (S.t || Date.now())) / 1000, 3600);
  if (Platform.name !== "vk" && Platform.name !== "tg" && off > 30 && S.plates.length) {
    const g = income() * off * 0.5; gain(g);
    if (off > 120 && g >= 50) { dailyAfter = S.drawn >= 3; setTimeout(() => openModal(`<h2>${L("🌙 Пока тебя не было")}</h2><p style="font-size:14px;color:#8d99b3">${L("Твой гараж заработал")}</p>
      <div style="font-size:34px;font-weight:bold;color:#ffd23f;margin:8px 0">+${fmt(g)} 💰</div>
      ${Platform.adsOK ? `<button class="btn" data-act="offlineDouble" data-v="${Math.round(g)}">${L("🎁 ×2 за рекламу (+{0})", fmt(g))}</button>` : ""}<button class="btn" data-act="closeModal">${L("Забрать")}</button>`), 700); }
    else setTimeout(() => toast(L("Пока тебя не было: +{0} 💰", fmt(g))), 900);
  }
  dispCoins = S.coins; lastTick = Date.now();
  applyCity();
  startStage();
  if (S.forgePend) setTimeout(() => applyForge(true), 600);     // незавершённое улучшение после перезагрузки
  refreshMarket(); ensureOrders(); renderAll(); renderGoal(); scheduleBuyer();
  if (Platform.name !== "vk" && Platform.name !== "tg" && S.drawn >= 3 && !dailyAfter) setTimeout(checkDaily, 700);
  // музыка стартует после первого касания (требование браузеров)
  document.addEventListener("pointerdown", function once() { ac(); Mus.start(); document.removeEventListener("pointerdown", once); });
})();
