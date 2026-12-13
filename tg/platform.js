// =====================================================================
// ПЛАТФОРМЫ: единый интерфейс к игровым площадкам (CrazyGames, Яндекс Игры, VK, ...).
// Игра обращается только к Platform.*, а всё, что зависит от площадки, живёт в адаптерах ниже.
//
// Новая площадка = новый объект-адаптер в ADAPTERS:
//   name           — короткое имя ("cg", "ya", "vk", ...), доступно игре как Platform.name
//   detect()       — true, если игра запущена на этой площадке (по адресу страницы или по уже загруженному SDK)
//   script         — адрес SDK площадки (необязательно); не загрузился — играем локально
//   init(ctx)      — Promise; ctx.pause(bool) — пауза игры и звука, ctx.mute(bool) — площадка просит выключить звук,
//                    ctx.lang(код) — язык игрока, ctx.ads() — реклама стала недоступна (спрятать её кнопки)
//   rewarded()     — Promise<boolean>: показать рекламу за награду, true — награду нужно выдать.
//                    Ставит игру на паузу сам — тогда, когда реклама реально началась
//   interstitial() — Promise: показать межстраничную рекламу (паузу тоже ставит сам)
//   adsOK          — false, если реклама сейчас невозможна (блокировщик, пробный запуск); по умолчанию true
//   load()         — Promise<сохранение|null> из облака площадки (необязательно)
//   save(obj, now) — Promise: записать сохранение в облако; now — сразу, без задержек площадки
//   primary        — true: облако площадки — главное хранилище, оно всегда важнее локального сохранения
//   happytime()    — площадка празднует большое достижение игрока (необязательно)
// Покупки (необязательно): canPay — магазин есть; price(k, stars) — подпись цены товара k (HTML) или null, если он тут не продаётся
//                    (stars — цена в звёздах Telegram, от неё считаются голоса ВК); buy(k) → "paid" | "cancelled" | "failed" | "noserver";
//                    claim() → оплаченные, но ещё не выданные [{ id, item }]; direct — покупку выдаёт сама игра сразу после оплаты
//                    (ВК, Яндекс), consume(x) — выдано, больше не возвращать в claim()
// Адаптеры проверяются по порядку, выбирается первый, чей detect() вернул true.
// =====================================================================

// Площадка не найдена или SDK недоступен: реклама сразу даёт награду, облака нет (сохранение только в localStorage)
const LOCAL_ADAPTER = {
  name: "",
  detect: () => true,
  init: () => Promise.resolve(),
  rewarded: () => Promise.resolve(true),
  interstitial: () => Promise.resolve()
};

// ----- CrazyGames: SDK подключается тегом <script> в index.html сборки для CrazyGames (см. build.ps1)
// Сохранение — через Data Module (работает и для гостей, и для вошедших игроков); реклама — через SDK.
// На пробном запуске (Basic Launch) реклама у CrazyGames выключена, а кнопки рекламы «без эффекта» запрещены,
// поэтому реклама включается только в сборке с флагом: build.ps1 -CrazyGamesAds (он ставит window.CG_ADS = true).
const CG_ADAPTER = (() => {
  let sdk = null, ctx = null, adsOff = window.CG_ADS !== true;
  const KEY = "save";
  const off = () => { if (!adsOff) { adsOff = true; ctx.ads(); } };
  const ad = type => new Promise(res => {
    let started = false;
    try {
      sdk.ad.requestAd(type, {
        adStarted: () => { started = true; ctx.pause(true); },   // звук глушим только когда реклама реально пошла
        adFinished: () => { if (started) ctx.pause(false); res(true); },
        adError: e => {
          if (started) ctx.pause(false);
          if (e && (e.code === "adblock" || e.code === "adsDisabledBasicLaunch")) off();
          res(false);
        }
      });
    } catch (e) { res(false); }
  });
  return {
    name: "cg",
    primary: true,
    detect: () => !!(window.CrazyGames && window.CrazyGames.SDK),
    init(c) {
      ctx = c; sdk = window.CrazyGames.SDK;
      return sdk.init().then(() => {
        // вне crazygames.com (и не на localhost) SDK отключён и бросает ошибки на любой вызов — играем локально
        if (sdk.environment !== "crazygames" && sdk.environment !== "local") throw new Error("CrazyGames SDK: " + sdk.environment);
        let locale = "";
        try { locale = sdk.user.systemInfo.locale; } catch (e) {}
        ctx.lang(locale || "en");                              // нет языка — английский (требование CrazyGames)
        const applyMute = s => ctx.mute(!!(s && s.muteAudio));
        try { applyMute(sdk.game.settings); sdk.game.addSettingsChangeListener(applyMute); } catch (e) {}
        try { sdk.game.gameplayStart(); } catch (e) {}          // игрок сразу попадает в игру — без меню и загрузок
        sdk.ad.hasAdblock().then(b => { if (b) off(); }).catch(() => {});
      });
    },
    get adsOK() { return !adsOff; },
    rewarded: () => ad("rewarded"),
    interstitial: () => ad("midgame"),
    happytime() { try { sdk.game.happytime(); } catch (e) {} },
    load() {
      try { const s = sdk.data.getItem(KEY); return Promise.resolve(s ? JSON.parse(s) : null); }
      catch (e) { return Promise.reject(e); }
    },
    save(obj) {
      try { sdk.data.setItem(KEY, JSON.stringify(obj)); return Promise.resolve(); }   // SDK сам копит изменения и отправляет раз в секунду
      catch (e) { return Promise.reject(e); }
    }
  };
})();

// Пишем новые части в свободный набор ключей. Указатель меняется одним запросом
// после проверки записи. Предыдущая целая копия остаётся доступной при сбое.
function chunkedCloudStorage(read, write, size) {
  const header = "bn_commit";
  let queue = Promise.resolve();
  const invalid = () => Object.assign(new Error("Incomplete cloud save"), { code: "INVALID_CLOUD_SAVE" });
  const parse = value => {
    try { return JSON.parse(value); } catch (e) { return null; }
  };
  const valid = ref => ref && [0, 1, 2].includes(ref.slot) && typeof ref.id === "string" &&
    /^[a-z0-9]{21}$/.test(ref.id) && Number.isInteger(ref.count) && ref.count > 0 && ref.count <= 1024;
  const manifest = async () => {
    const raw = (await read([header]))[header] || "";
    const data = parse(raw);
    if (raw && (!data || !valid(data.current) || (data.previous && !valid(data.previous)))) throw invalid();
    return { raw, data };
  };
  const readParts = async (prefix, count, tag) => {
    const keys = Array.from({ length: count }, (_, i) => prefix + i);
    const values = await read(keys);
    const parts = keys.map(key => values[key]);
    if (parts.some(part => typeof part !== "string" || !part || !part.startsWith(tag))) return null;
    return parts.map(part => part.slice(tag.length)).join("");
  };
  const readCopy = ref => readParts("bn_s" + ref.slot + "_", ref.count, ref.id + ":");
  return {
    async load() {
      for (let attempt = 0; attempt < 2; attempt++) {
        const { raw, data } = await manifest();
        if (!data) {
          const count = Number((await read(["bn_n"])).bn_n || 0);
          if (count === 0) return null;
          if (!Number.isInteger(count) || count < 0 || count > 1024) throw invalid();
          const state = parse(await readParts("bn_", count, ""));
          if (state && typeof state === "object" && !Array.isArray(state)) return state;
          throw invalid();
        }
        for (const ref of [data.current, data.previous].filter(Boolean)) {
          const state = parse(await readCopy(ref));
          if ((await manifest()).raw !== raw) break;
          if (state && typeof state === "object" && !Array.isArray(state)) return state;
        }
      }
      throw invalid();
    },
    save(obj) {
      const snapshot = JSON.stringify(obj);
      const job = queue.then(async () => {
        const { raw, data } = await manifest();
        const previous = data && (parse(await readCopy(data.current)) ? data.current : data.previous);
        const slot = [0, 1, 2].find(n => !data || (n !== data.current.slot && n !== data.previous?.slot));
        const id = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36).padStart(7, "0")).join("");
        const tag = id + ":";
        const width = size - tag.length;
        const parts = [];
        for (let offset = 0; offset < snapshot.length;) {
          let end = Math.min(offset + width, snapshot.length);
          if (end < snapshot.length && /[\uD800-\uDBFF]/.test(snapshot[end - 1])) end--;
          parts.push(tag + snapshot.slice(offset, end));
          offset = end;
        }
        const current = { slot, id, count: parts.length };
        if (!valid(current)) throw invalid();
        for (let i = 0; i < parts.length; i++) {
          await write("bn_s" + slot + "_" + i, parts[i]);
        }
        if (await readCopy(current) !== snapshot || (await manifest()).raw !== raw) {
          throw new Error("Concurrent cloud save");
        }
        await write(header, JSON.stringify({ current, previous }));
      });
      queue = job.catch(() => {});
      return job;
    }
  };
}

// ----- VK: внутри VK в адресе есть vk_app_id/vk_user_id (или ?platform=vk для проверки)
// Покупки за голоса: окно VKWebAppShowOrderBox, товар и цену ВК спрашивает у нашего сервера (server/src/worker.js, /vk/pay).
// Включаются флагом window.VK_PAY (build.ps1, $vkPay) — только когда в настройках приложения указан адрес сервера для платежей.
// На iPhone/iPad платежи ВК в мини-приложениях недоступны — там магазина нет.
const VK_VOTES = st => Math.max(2, Math.round(st * 0.26));   // звёзды Telegram → голоса ВК (1 голос = 7 ₽); та же формула на сервере
const VK_ADAPTER = (() => {
  let ctx = null, paid = [], adReady = false, adCheck = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const storage = chunkedCloudStorage(
    keys => vkBridge.send("VKWebAppStorageGet", { keys }).then(r => Object.fromEntries((r.keys || []).map(k => [k.key, k.value]))),
    async (key, value) => {
      const result = await vkBridge.send("VKWebAppStorageSet", { key, value });
      if (!result || result.result !== true) throw new Error("VK cloud storage write failed");
      await wait(400);
    },
    1365 // 4096 байт на ключ: до трёх байт UTF-8 на единицу UTF-16
  );
  const checkAds = () => {
    if (adCheck) return adCheck;
    adCheck = vkBridge.send("VKWebAppCheckNativeAds", { ad_format: "reward" })
      .then(r => { adReady = !!(r && r.result === true); }, e => { adReady = false; window.__vkAdLast = e; })
      .finally(() => { adCheck = null; ctx.ads(); });
    return adCheck;
  };
  const show = format => { ctx.pause(true); return vkBridge.send("VKWebAppShowNativeAds", { ad_format: format }).finally(() => ctx.pause(false)); };
  const launch = new URLSearchParams(location.search);
  const ios = /^mobile_ip/.test(launch.get("vk_platform") || "");
  const word = n => { const w = n % 10 === 1 && n % 100 !== 11 ? "голос" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "голоса" : "голосов"; return typeof L === "function" ? L(w) : w; };
  return {
    name: "vk",
    get adsOK() { return adReady; },
    direct: true,
    get canPay() { return window.VK_PAY === 1 && !ios && !!window.vkBridge; },
    price: (k, st) => k === "cos_vip" || !st ? null : `${VK_VOTES(st)} ${word(VK_VOTES(st))}`,   // «Хозяин района» — это рейтинг и друзья, их в ВК нет
    openPost(owner, post) {
      const fallback = () => window.open(`https://vk.ru/wall${owner}_${post}`, "_blank");
      if (!vkBridge.supports?.("VKWebAppOpenWallPost")) return fallback();
      vkBridge.send("VKWebAppOpenWallPost", { owner_id: owner, post_id: post })
        .then(result => { if (result?.result === false) fallback(); }, fallback);
    },
    postTasks(action, task) {
      if (!launch.has("sign")) return Promise.resolve({ ok: false, error: "disabled" });
      return fetch("https://blatnoy-nomer.blatnoy.workers.dev/vk/post-tasks", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ launch: launch.toString(), action, task }), signal: AbortSignal.timeout?.(10000)
      }).then(r => r.json()).catch(() => ({ ok: false, error: "unavailable" }));
    },
    redeemPromo(code, uid) {
      const payload = launch.has("sign") ? { code, launch: launch.toString() } : { code, platform: "local", uid };
      return fetch("https://blatnoy-nomer.blatnoy.workers.dev/promo/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), signal: AbortSignal.timeout?.(10000)
      }).then(r => r.json()).catch(() => ({ ok: false, error: "unavailable" }));
    },
    buy: k => vkBridge.send("VKWebAppShowOrderBox", { type: "item", item: k })
      .then(r => {
        if (!r || r.success === false) return "cancelled";
        if (k.startsWith("garage_")) return "pending";
        paid.push({ id: "vk_" + (r.order_id || Date.now()), item: k });
        return "paid";
      }, () => "cancelled"),
    claim: async acked => {
      if (!globalThis.GARAGE_PRODUCTS || !launch.has("sign")) return paid.slice();
      const rows = await fetch("https://blatnoy-nomer.blatnoy.workers.dev/vk/garage-claim", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({launch:launch.toString(),acked}), signal:AbortSignal.timeout?.(10000)
      }).then(response => response.ok ? response.json() : null).catch(() => null);
      return paid.concat(rows?.items || []);
    },
    consume(x) { paid = paid.filter(y => y.id !== x.id); },
    detect: () => /[?&](vk_app_id|vk_user_id)=/.test(location.search) || /[?&]platform=vk\b/.test(location.search),
    script: "vk-bridge.min.js",                          // лежит в сборке: сторонний CDN может не ответить, и ВК зависнет на загрузке
    noInterstitial: true,                                // межстраничная — только во время явной загрузки (правила VK, п. 5.1.5.1), у нас таких экранов нет
    init(c) {
      ctx = c;
      // язык — из настроек ВКонтакте (п. 3.1.2); нет параметра — русский
      const vl = new URLSearchParams(location.search).get("vk_language");
      ctx.lang(vl === "ua" ? "uk" : vl || "ru");
      if (!window.vkBridge) return Promise.reject();
      return vkBridge.send("VKWebAppInit").then(() => {
        try { vkBridge.subscribe(e => { const t = e && e.detail && e.detail.type; if (t === "VKWebAppViewHide") ctx.pause(true); if (t === "VKWebAppViewRestore") ctx.pause(false); }); } catch (e) {}
        setTimeout(checkAds, 0);
        setInterval(() => { if (!adReady) checkAds(); }, 30000);
      });
    },
    rewarded: () => {
      if (!adReady) return Promise.resolve(false);
      adReady = false;
      return show("reward").then(r => { window.__vkAdLast = r; return !!(r && r.result === true); }, e => { window.__vkAdLast = e; return false; })
        .finally(() => { ctx.ads(); setTimeout(checkAds, 1000); });
    },
    interstitial: () => show("interstitial").catch(() => {}),
    ...storage
  };
})();

// ----- Яндекс Игры: SDK отдаётся самой площадкой по адресу /sdk.js; вне Яндекса его нет — тогда играем локально
// Покупки за яны: товары заводятся в консоли Яндекс Игр (вкладка «Покупки»), id товара = код в игре (starter, cash_s, blat…).
// В магазине показывается только то, что есть в каталоге, с ценой и иконкой валюты из каталога. Оплаченное, но не выданное
// (игру закрыли во время оплаты) приходит из getPurchases при следующем запуске; после выдачи — consumePurchase.
const YA_ADAPTER = (() => {
  let ysdk = null, player = null, ctx = null, pay = null, cat = {};
  const show = (method, extra) => new Promise(res => {
    let done = false; const end = v => { if (!done) { done = true; ctx.pause(false); res(v); } };
    const cb = Object.assign({ onOpen: () => ctx.pause(true), onClose: () => end(false), onError: () => end(false) }, extra && extra(end));
    try { ysdk.adv[method]({ callbacks: cb }); } catch (e) { end(false); }
  });
  return {
    name: "ya",
    detect: () => true,
    script: "/sdk.js",
    init(c) {
      ctx = c;
      if (!window.YaGames) return Promise.reject();
      return YaGames.init().then(y => {
        ysdk = y;
        try { ctx.lang(ysdk.environment.i18n.lang || "ru"); } catch (e) {}   // автоопределение языка (п. 2.14)
        try { ysdk.on("game_api_pause", () => ctx.pause(true)); ysdk.on("game_api_resume", () => ctx.pause(false)); } catch (e) {}
        try { ysdk.features.LoadingAPI && ysdk.features.LoadingAPI.ready(); } catch (e) {}
        // каталог — не задерживая старт: покупки не подключены или каталог пуст — магазина просто нет
        try {
          Promise.resolve(ysdk.payments || ysdk.getPayments({ signed: false })).then(p => { pay = p; return p.getCatalog(); })
            .then(list => { (list || []).forEach(x => { cat[x.id] = x; }); if ((list || []).length && ctx.shop) ctx.shop(); }).catch(() => {});
        } catch (e) {}
      });
    },
    direct: true,
    serverTime: () => { try { return ysdk && ysdk.serverTime ? +ysdk.serverTime() : 0; } catch (e) { return 0; } },   // время серверов Яндекса (мс)
    get canPay() { return !!pay && Object.keys(cat).length > 0; },
    price(k) {
      const x = cat[k]; if (!x) return null;
      let ico = ""; try { ico = x.getPriceCurrencyImage("small"); } catch (e) {}
      return ico ? `${x.priceValue} <img class="cur" src="${ico}" alt="">` : x.price;
    },
    buy: k => !cat[k] ? Promise.resolve("noserver") : pay.purchase({ id: k }).then(() => "paid", () => "cancelled"),
    claim: () => !pay ? Promise.resolve(null) : pay.getPurchases().then(l => [...(l || [])].map(p => ({ id: "ya_" + p.purchaseToken, item: p.productID, tok: p.purchaseToken })), () => null),
    consume(x) { try { pay.consumePurchase(x.tok).catch(() => {}); } catch (e) {} },
    rewarded: () => show("showRewardedVideo", end => { let ok = false; return { onRewarded: () => { ok = true; }, onClose: () => end(ok) }; }),
    interstitial: () => show("showFullscreenAdv"),
    load: () => ysdk.getPlayer().then(p => { player = p; return p.getData(["save"]); }).then(d => d && d.save),
    save: (obj, now) => player ? player.setData({ save: obj }, !!now) : Promise.reject()
  };
})();

// ----- Telegram Mini App: Telegram передаёт параметры запуска в адресе (#tgWebAppData=...), ?platform=tg — для проверки в обычном браузере.
// telegram-web-app.js лежит в сборке (telegram.org в РФ бывает недоступен) и грузится уже после старта игры, не задерживая страницу.
// CloudStorage хранит до 4096 символов на ключ, поэтому сохранение режется на куски, как в VK. Рекламы в Telegram нет — кнопки рекламы скрыты.
const TG_ADAPTER = (() => {
  let tg = null;
  const SERVER = "https://blatnoy-nomer.blatnoy.workers.dev";   // server/ — Cloudflare Worker: игроки и проверка подписки на канал
  // запрос к серверу с подписанными данными запуска; null — сервер недоступен (сеть, блокировка) или нет данных Telegram
  // raw — вернуть ответ как есть, даже с ошибкой (админке нужен текст ошибки)
  const api = (path, extra, raw) => !tg || !tg.initData ? Promise.resolve(null) :
    Promise.race([fetch(SERVER + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ initData: tg.initData }, extra)) })
      .then(r => r.json()).then(j => raw ? j : j && j.ok ? j : null), new Promise(r => setTimeout(() => r(null), raw ? 20000 : 8000))]).catch(() => null);
  const call = (fn, ...a) => new Promise((ok, fail) => tg.CloudStorage[fn](...a, (e, r) => e ? fail(e) : ok(r)));
  const storage = chunkedCloudStorage(
    keys => call("getItems", keys),
    async (key, value) => {
      if (!await call("setItem", key, value)) throw new Error("Telegram cloud storage write failed");
    },
    4000
  );
  const has = v => tg.isVersionAtLeast && tg.isVersionAtLeast(v);
  return {
    name: "tg",
    detect: () => window.TG_BUILD === true || /tgWebAppData=|tgWebAppVersion=/.test(location.hash) || /[?&]platform=tg\b/.test(location.search),
    noInterstitial: true,
    adsOK: false,
    init(ctx) {
      if (window.Telegram && Telegram.WebApp) return this.start(ctx);
      const load = src => new Promise((ok, fail) => {
        const s = document.createElement("script");
        s.src = src; s.onload = ok; s.onerror = fail;
        document.head.appendChild(s);
      });
      return load("telegram-web-app.js").catch(() => load("https://telegram.org/js/telegram-web-app.js")).catch(() => {}).then(() => this.start(ctx));
    },
    start(ctx) {
      setTimeout(() => ctx.ads(), 0);                              // когда Platform уже переключится на этот адаптер — спрятать кнопки рекламы
      if (!window.Telegram || !Telegram.WebApp) {                  // SDK не загрузился: остаёмся Telegram-версией без рекламы, но без облака
        this.load = this.save = this.openLink = null; ctx.lang("ru"); return Promise.resolve();
      }
      tg = Telegram.WebApp;
      const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
      ctx.lang((u && u.language_code) || "ru");
      try {
        tg.ready(); tg.expand();                                   // сразу на всю высоту, а не половину экрана
        if (has("7.7")) tg.disableVerticalSwipes();                // свайп вниз по списку не сворачивает и не закрывает игру
        if (has("6.1")) { tg.setHeaderColor("#1b2133"); tg.setBackgroundColor("#0b0e16"); }
        if (has("7.10")) tg.setBottomBarColor("#121726");
        if (has("8.0")) { tg.onEvent("deactivated", () => ctx.pause(true)); tg.onEvent("activated", () => ctx.pause(false)); }
        if (has("6.1")) document.addEventListener("click", e => { if (e.target.closest("button")) tg.HapticFeedback.impactOccurred("light"); }, true);
      } catch (e) {}
      if (!has("6.9")) this.load = this.save = null;               // старый клиент без облака — только localStorage
      return Promise.resolve();
    },
    rewarded: () => Promise.resolve(false),
    interstitial: () => Promise.resolve(),
    happytime() { try { tg.HapticFeedback.notificationOccurred("success"); } catch (e) {} },
    // t.me открывается внутри Telegram, остальные ссылки — во внешнем браузере (window.open в мини-аппе не работает)
    openLink(url) { try { /^https:\/\/t\.me\//.test(url) ? tg.openTelegramLink(url) : tg.openLink(url); } catch (e) { window.open(url, "_blank"); } },
    // hello → { sub: подписан на канал, notify: боту можно писать } или null; checkSub → true/false, null — проверить нельзя
    hello: () => api("/api/hello"),
    tonAds: (action, data) => api("/api/tonads", { action, ...data }),
    get adReturn() { return tg?.initDataUnsafe?.start_param === "ad_bonus"; },
    checkSub: () => api("/api/sub").then(j => j && j.sub),
    // состояние для напоминаний; text/plain + keepalive — дойдёт и при закрытии игры, без предварительного запроса CORS
    state(obj) {
      if (!tg || !tg.initData) return;
      try { fetch(SERVER + "/api/state", { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(Object.assign({ initData: tg.initData }, obj)) }).catch(() => {}); } catch (e) {}
    },
    // системный запрос Telegram «разрешить боту писать вам»; true — разрешил
    askNotify: () => new Promise(res => {
      if (!tg || !has("6.9")) return res(false);
      try { tg.requestWriteAccess(ok => { if (ok) api("/api/notify", { on: 1 }); res(!!ok); }); } catch (e) { res(false); }
    }),
    // ссылка-приглашение: друг попадает прямо в игру, сервер узнаёт, кто позвал (startapp=ref_ID)
    get refLink() { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user; return u ? `https://t.me/blatnoy_nomerbot/play?startapp=ref_${u.id}` : ""; },
    top: () => api("/api/top"),
    garage: who => api("/api/garage", who),                     // who: { top: место } или { uid: друг }
    respect: who => api("/api/respect", who),
    friends: () => api("/api/friends"),                         // { list, inc: заявки мне, out, code }
    friend: (a, extra) => api("/api/friend", Object.assign({ a }, extra), true),   // raw: текст ошибки («код не найден») — для игрока   // add (code | top) | accept | decline | cancel | remove
    admin: (a, extra) => api("/api/admin", Object.assign({ a }, extra), true),   // админка: сервер пускает только владельца (ADMIN_ID)
    redeemPromo: code => !tg || !tg.initData ? Promise.resolve({ ok: false, error: "unavailable" }) :
      fetch(SERVER + "/promo/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, initData: tg.initData }), signal: AbortSignal.timeout?.(10000)
      }).then(r => r.json()).catch(() => ({ ok: false, error: "unavailable" })),
    // поделиться: красивое сообщение с кнопкой (Telegram 8.0+), иначе — обычное окно «переслать» со ссылкой
    share(text) {
      const plain = () => { try { tg.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(this.refLink) + "&text=" + encodeURIComponent(text)); return true; } catch (e) { return false; } };
      if (!tg) return Promise.resolve(false);
      if (!has("8.0")) return Promise.resolve(plain());
      return api("/api/share", { text }).then(j => !j || !j.id ? plain() :
        new Promise(res => { try { tg.shareMessage(j.id, ok => res(!!ok)); } catch (e) { res(plain()); } }));
    },
    // покупка за звёзды: счёт от сервера → окно оплаты Telegram → "paid" | "cancelled" | "failed" | "pending" | "noserver"
    get canPay() { return !!(tg && tg.initData && has("6.1")); },
    buy: item => api("/api/invoice", { item }).then(j => !j || !j.link ? "noserver" :
      new Promise(res => { try { tg.openInvoice(j.link, st => res(st)); } catch (e) { res("failed"); } })),
    // оплаченные, но ещё не выданные покупки: [{ id, item }]; null — сервер недоступен
    claim: (acked, adDelivery) => api("/api/claim", { delivery: "ack", acked, adDelivery, tuningVersion: globalThis.CarTuning ? 1 : 0, refVersion: 1, shopVersion: globalThis.GARAGE_PRODUCTS ? 2 : 0 }).then(j => j ? Object.assign(j.items || [], { ev: j.ev, tuningOwned: j.tuningOwned }) : null),   // ev — событие из админки (×доход/×удача)
    ...storage
  };
})();

const ADAPTERS = [CG_ADAPTER, TG_ADAPTER, VK_ADAPTER, YA_ADAPTER];

const Platform = (() => {
  const INTERSTITIAL_GAP = 120000;   // межстраничная реклама не чаще раза в 2 минуты после любой рекламы
  let a = LOCAL_ADAPTER, lastAd = 0;
  const ctx = { pause() {}, mute() {}, lang() {}, ads() {}, busy() {}, shop() {} };   // shop — каталог покупок загрузился (показать магазин)
  const loadScript = src => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  });
  // пока реклама ищется и показывается, игра не принимает нажатий (ctx.busy)
  const blocking = show => { ctx.busy(true); return show().finally(() => { ctx.busy(false); lastAd = Date.now(); }); };

  return {
    get name() { return a.name; },                        // "cg" | "ya" | "vk" | "tg" | "" (локально)
    get hasCloud() { return !!(a.load && a.save); },
    get primary() { return !!a.primary; },
    get adsOK() { return a.adsOK !== false; },
    // hooks: { pause(bool), mute(bool), lang(код), ads(), busy(bool) }; Promise выполняется, когда площадка готова (или выбран локальный режим)
    init(hooks) {
      Object.assign(ctx, hooks);
      const cand = ADAPTERS.find(x => x.detect()) || LOCAL_ADAPTER;
      // До готовности SDK сохраняем режим площадки и отключённую рекламу.
      if (cand === VK_ADAPTER || cand === TG_ADAPTER) a = { name: cand.name, adsOK: false, rewarded: () => Promise.resolve(false) };
      return (cand.script ? loadScript(cand.script) : Promise.resolve())
        .then(() => cand.init(ctx))
        .then(() => { a = cand; }, () => {});
    },
    rewarded() {
      if (!a.name) return a.rewarded();                   // локально награда сразу, без паузы и блокировки
      if (!this.adsOK) return Promise.resolve(false);
      return blocking(() => a.rewarded().catch(() => false));
    },
    interstitial() {
      if (!a.name || a.noInterstitial || !this.adsOK || Date.now() - lastAd < INTERSTITIAL_GAP) return;
      lastAd = Date.now();
      blocking(() => a.interstitial().catch(() => {}));
    },
    happytime() { if (a.happytime) a.happytime(); },
    openLink(url) { if (a.openLink) a.openLink(url); else window.open(url, "_blank"); },
    hello: () => a.hello ? a.hello() : Promise.resolve(null),
    tonAds: (action, data) => a.tonAds ? a.tonAds(action, data) : Promise.resolve(null),
    get adReturn() { return !!a.adReturn; },
    checkSub: () => a.checkSub ? a.checkSub() : Promise.resolve(null),
    state(obj) { if (a.state) a.state(obj); },
    askNotify: () => a.askNotify ? a.askNotify() : Promise.resolve(false),
    serverTime: () => a.serverTime ? a.serverTime() : 0,  // точное время площадки (Яндекс), 0 — нет; остальные площадки — с нашего сервера /time (ny.js)
    get canPay() { return !!a.canPay; },                  // магазин: звёзды Telegram, голоса ВК, яны Яндекса
    get direct() { return !!a.direct; },                  // покупку выдаёт игра сама (ВК, Яндекс), а не сервер через claim
    price: (k, st) => !a.canPay ? null : a.price ? a.price(k, st) : "⭐ " + st,   // Telegram — цена в звёздах как есть
    buy: item => a.buy ? a.buy(item) : Promise.resolve("noserver"),
    vkPostTasks: (action, task) => a.postTasks ? a.postTasks(action, task) : Promise.resolve({ ok: false, error: "disabled" }),
    openVkPost: (owner, post) => a.openPost?.(owner, post),
    claim: (acked, adDelivery) => a.claim ? a.claim(acked, adDelivery) : Promise.resolve(null),
    garageStoreCatalog() {
      if (!globalThis.GARAGE_PRODUCTS || !a.canPay) return Promise.resolve(null);
      if (a.name === "ya") return Promise.resolve({enabled:true,dreamAmg:true});
      return fetch("https://blatnoy-nomer.blatnoy.workers.dev/garage/catalog", {signal:AbortSignal.timeout?.(8000)})
        .then(response => response.ok ? response.json() : null)
        .then(info => info?.version === 2 ? info : null, () => null);
    },
    consume(x) { if (a.consume) a.consume(x); },
    get canShare() { return !!a.refLink; },               // приглашения и «похвастаться» — только в Telegram
    get refLink() { return a.refLink || ""; },
    share: text => a.share ? a.share(text) : Promise.resolve(false),
    top: () => a.top ? a.top() : Promise.resolve(null),
    garage: who => a.garage ? a.garage(who) : Promise.resolve(null),
    respect: who => a.respect ? a.respect(who) : Promise.resolve(null),
    friends: () => a.friends ? a.friends() : Promise.resolve(null),
    friend: (act, extra) => a.friend ? a.friend(act, extra) : Promise.resolve(null),
    admin: (act, extra) => a.admin ? a.admin(act, extra) : Promise.resolve(null),
    redeemPromo(code, uid) {
      if (a.redeemPromo) return a.redeemPromo(code, uid);
      return fetch("https://blatnoy-nomer.blatnoy.workers.dev/promo/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, platform: a.name || "local", uid }), signal: AbortSignal.timeout?.(10000)
      }).then(r => r.json()).catch(() => ({ ok: false, error: "unavailable" }));
    },
    // цель в Яндекс Метрике — счётчик есть только в сборке tg (metrika-tg.html), на других площадках ничего не делает
    track(goal, params) { try { if (window.ym && window.YM_ID) ym(YM_ID, "reachGoal", goal, params); } catch (e) {} },
    load: () => a.load ? a.load() : Promise.resolve(null),
    save: (obj, now) => a.save ? a.save(obj, now) : Promise.resolve()
  };
})();
