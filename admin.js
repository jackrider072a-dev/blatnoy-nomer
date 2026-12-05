/* Интерфейс сводки Telegram. Используется и в локальной демке. */
const AdminPanel = (() => {
  const tabs = [
    ["stats", "Сводка"], ["ret", "Удержание"], ["sales", "Покупки"], ["players", "Игроки"],
    ["referrals", "Приглашения"], ["promo", "Акции"], ["mail", "Рассылка"], ["cheats", "Читы"]
  ];
  const periods = [["7", "7 дней"], ["30", "30 дней"], ["all", "Всё время"]];
  const colors = ["#60dcca", "#8fa6ff", "#eab96e", "#d795d9", "#8f9eb5"];
  const numbers = new Intl.NumberFormat("ru");
  const percentages = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 });
  const dates = new Intl.DateTimeFormat("ru", { day: "numeric", month: "short", timeZone: "UTC" });
  const num = value => numbers.format(value ?? 0);
  const pct = (value, total) => total ? percentages.format(100 * value / total) + "%" : "—";
  const dayLabel = day => dates.format(day * 864e5);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function shell(active, demo = false) {
    const [, title] = tabs.find(([key]) => key === active) || tabs[0];
    return `<div class="admin-panel">
      <div class="admin-head">
        <div class="admin-brand">
          <span class="admin-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <div><strong>Панель управления</strong><small>Блатной номер · Telegram</small></div>
        </div>
        ${demo ? '<span class="admin-demo-label">Демоданные</span>' : '<button type="button" class="admx" data-act="closeModal" aria-label="Закрыть панель">×</button>'}
      </div>
      <div class="admin-nav" role="group" aria-label="Разделы панели">${tabs.map(([key, label]) => `<button type="button" class="admin-tab" data-act="admTab" data-t="${key}" aria-pressed="${key === active}"${demo && !["stats", "sales"].includes(key) ? ' disabled title="Раздел доступен в игре"' : ""}>${label}</button>`).join("")}</div>
      <div class="admin-content">
        <div class="admin-title"><h2 id="adminTitle">${title}</h2>${active === "stats" || active === "sales" ? `<span>${active === "sales" ? "Холд вывода 21 дн. · МСК" : "Обновляется при открытии · МСК"}</span>` : ""}</div>
        <div id="admBody" class="adm" aria-labelledby="adminTitle"><p class="aload" role="status">Загружаю…</p></div>
      </div>
    </div>`;
  }

  function card(title, body, hint = "", classes = "") {
    return `<section class="admin-card ${classes}"><h3>${title}</h3>${hint ? `<p class="admin-hint">${hint}</p>` : ""}${body}</section>`;
  }

  function funnelHTML(funnel, period) {
    if (!funnel) return card("Воронка покупок", '<p class="admin-hint">Данные появятся после обновления сервера.</p>');
    const suffix = period === "all" ? "" : period;
    const opened = funnel["opened" + suffix], paid = funnel["paid" + suffix], repeat = funnel["repeat" + suffix];
    const periodHelp = suffix ? `В выборке игроки, впервые открывшие игру за последние ${suffix} дней по МСК.` : "В выборке все игроки, открывавшие игру в Telegram.";
    const steps = [["Открыли игру", opened, opened], ["Сделали покупку", paid, opened], ["Купили повторно", repeat, paid]];
    return `<div class="admin-overview">
      <section class="admin-card admin-funnel-card">
        <div class="admin-card-head"><h3>Воронка покупок</h3>
          <div class="admin-period" role="group" aria-label="Период первого входа">${periods.map(([key, label]) => `<button type="button" data-act="admPeriod" data-t="${key}" aria-pressed="${period === key}">${label}</button>`).join("")}</div>
        </div>
        <p class="admin-hint">От первого открытия игры до повторной покупки.</p>
        <ol class="admin-funnel">${steps.map(([label, value, previous], i) => `<li>
          <div class="admin-step"><span>${label}</span><strong>${num(value)}</strong><small title="Доля от предыдущего шага">${i ? pct(value, previous) : (opened ? "100%" : "—")}</small></div>
          <div class="admin-track" aria-hidden="true"><i style="width:${opened ? 100 * value / opened : 0}%"></i></div>
        </li>`).join("")}</ol>
        <p class="admin-hint admin-footnote">Ширина полосы — доля от всех открывших игру. Процент справа — доля от предыдущего шага.</p>
      </section>
      <section class="admin-card admin-donor">
        <h3>Доля донатеров</h3>
        <div class="admin-donor-value">${pct(paid, opened)}</div>
        <p><strong>${num(paid)}</strong> из <strong>${num(opened)}</strong> игроков оплатили хотя бы раз.</p>
        <p class="admin-hint">${periodHelp} Учитываются покупки за звёзды без возвратов. Подарки исключены.</p>
      </section>
    </div>`;
  }

  function activityHTML(j) {
    const days = Array.from({ length: 14 }, (_, i) => j.today - 13 + i);
    const sourceKeys = [...new Set([...j.src, ...j.days].map(row => row.s))];
    const color = key => colors[sourceKeys.indexOf(key) % colors.length];
    const timeline = days.map(day => {
      const parts = j.days.filter(row => row.d === day).sort((a, b) => sourceKeys.indexOf(a.s) - sourceKeys.indexOf(b.s));
      return { day, parts, count: parts.reduce((total, row) => total + row.c, 0), stars: j.stars.find(row => row.d === day)?.st || 0 };
    });
    const max = Math.max(1, ...timeline.map(row => row.count));
    const totalPlayers = j.p.n;
    const chart = `<div class="admin-chart" aria-hidden="true">${timeline.map(({ day, parts, count, stars }, i) => `<div class="admin-col" title="${dayLabel(day)} · игроков: ${num(count)} · звёзд: ${num(stars)}">
      <div class="admin-col-space"><div class="admin-col-bar" style="height:${100 * count / max}%">${parts.map(row => `<i style="flex:${row.c};background:${color(row.s)}"></i>`).join("")}</div></div>
      <small>${i % 3 === 0 || i === 13 ? new Date(day * 864e5).getUTCDate() : ""}</small>
    </div>`).join("")}</div>
    <div class="admin-legend">${sourceKeys.filter(key => j.days.some(row => row.s === key)).map(key => `<span><i style="background:${color(key)}"></i>${esc(key)}</span>`).join("")}</div>
    <details class="admin-days"><summary>Игроки и звёзды по дням</summary><table><thead><tr><th scope="col">Дата</th><th scope="col">Новые</th><th scope="col">Звёзды</th></tr></thead><tbody>
    ${timeline.map(({ day, count, stars }) => `<tr><th scope="row">${dayLabel(day)}</th><td>${num(count)}</td><td>${num(stars)}</td></tr>`).join("")}
    </tbody></table></details>`;
    const sources = j.src.map(({ s, c }) => `<div class="admin-source">
      <div><span>${esc(s)}</span><strong>${num(c)}</strong><small>${pct(c, totalPlayers)}</small></div>
      <div class="admin-track" aria-hidden="true"><i style="width:${totalPlayers ? 100 * c / totalPlayers : 0}%;background:${color(s)}"></i></div>
    </div>`).join("") || '<p class="admin-hint">Данных пока нет.</p>';
    return `<div class="admin-overview">
      ${card("Новые игроки", chart, `Последние 14 дней · ${dayLabel(days[0])} — ${dayLabel(j.today)}`)}
      ${card("Источники игроков", sources, "Доля от всех открывших игру. До 10 источников.", "admin-sources")}
    </div>`;
  }

  function overview(j, period, itemNames) {
    const { p, s } = j;
    const metrics = [
      ["Игроки", p.n, "+" + num(p.fresh) + " новых сегодня"],
      ["Активны сегодня", p.act, num(p.act7) + " за 7 дней"],
      ["Выручка в звёздах", s.st, "+" + num(s.today) + " сегодня"],
      ["Платящих игроков", j.funnel?.paid ?? s.payers, "За всё время"]
    ];
    const ranking = (rows, rowHTML) => rows?.length ? `<ul class="admin-rank">${rows.map(row => `<li>${rowHTML(row)}</li>`).join("")}</ul>` : '<p class="admin-hint">Данных пока нет.</p>';
    const leader = (name, value, detail = "") => `<span>${name}</span><strong>${value}</strong>${detail ? `<small>${detail}</small>` : ""}`;
    const eventUntil = j.ev ? new Date(j.ev.until * 1000).toLocaleString("ru", { timeZone: "Europe/Moscow", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
    return `${j.ev ? `<div class="abanner ev">Идёт событие «${esc(j.ev.text || "без названия")}» · доход ×${j.ev.inc} · удача ×${j.ev.luck} · до ${eventUntil} МСК</div>` : ""}
      ${j.outbox ? `<div class="abanner">В очереди рассылки ${num(j.outbox)} сообщений</div>` : ""}
      <div class="admin-metrics">${metrics.map(([name, value, detail]) => `<div class="admin-metric"><span>${name}</span><strong>${num(value)}</strong><small>${detail}</small></div>`).join("")}</div>
      <div id="adminFunnel">${funnelHTML(j.funnel, period)}</div>
      ${activityHTML(j)}
      <div class="admin-overview admin-lists">
        ${card("Что покупают", ranking(j.items, r => leader(esc(itemNames[r.item] || r.item), num(r.st) + " ★", num(r.c) + " шт.")))}
        ${card("Больше всего звёзд потратили", ranking(j.whales, r => leader(esc(r.name || "?") + (r.username ? " @" + esc(r.username) : ""), num(r.st) + " ★", num(r.c) + " пок.")))}
        ${card("Рейтинг недели", ranking(j.top, r => leader(esc(r.name || "?"), num(r.sc), "монет")))}
        ${card("Больше всего монет за всё время", ranking(j.rich, r => leader(esc(r.name || "?"), num(r.earned), "ур. " + num(r.lvl))))}
      </div>
      <div class="admin-audience"><span>Подписаны на канал <b>${num(p.sub)}</b></span><span>Разрешили сообщения от бота <b>${num(p.cw)}</b></span></div>`;
  }

  const mskDateTime = sec => new Date(sec * 1000).toLocaleString("ru", { timeZone: "Europe/Moscow", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const spanLeft = sec => {
    if (sec <= 0) return "уже доступно";
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600);
    if (d > 0) return `${d} дн.${h ? " " + h + " ч" : ""}`;
    return h > 0 ? `${h} ч` : "меньше часа";
  };
  const stageSince = sec => {
    if (sec == null) return "";
    if (sec < 900) return "в первые 15 мин";
    if (sec < 3600) return "за первый час";
    if (sec < 86400) return "в 1-й день";
    return `на ${Math.floor(sec / 86400) + 1}-й день`;
  };
  const itemCat = id => {
    if (/^garage_case_|^garage_ref_|^box_/.test(id)) return "Тачки и кейсы";
    if (/^garage_plate_|^blat$|^legend$|^case_ny$/.test(id)) return "Номера";
    if (/^garage_club_/.test(id)) return "Клуб";
    if (/^cos_/.test(id)) return "Оформление и VIP";
    if (/^starter$|^cash_|^x2$|^garage_pack_|^ny_/.test(id)) return "Наборы и бусты";
    return "Другое";
  };

  function sales(j, period, itemNames = {}) {
    const nowSec = j.now || Math.floor(Date.now() / 1000);
    const curPeriod = ["7", "30", "all"].includes(period) ? period : (j.period || "all");
    const hold = j.hold || { availSt: 0, availN: 0, holdSt: 0, holdN: 0, next: null, schedule: [] };
    const totalHoldPool = (hold.availSt || 0) + (hold.holdSt || 0);
    const availShare = totalHoldPool ? 100 * hold.availSt / totalHoldPool : 0;
    const sum = j.summary || { orders: 0, st: 0, payers: 0 };
    const ref = j.refunds || { n: 0, st: 0 };
    const pl = j.players || { total: 0, active: 0, fresh: 0 };
    const basePlayers = curPeriod === "all" ? pl.total : pl.active;
    const baseLabel = curPeriod === "all" ? "от всех игроков" : `от активных за ${curPeriod} дн.`;
    const depth = j.depth || { p1: 0, p2: 0, p3: 0, firstSt: 0, firstN: 0, repeatSt: 0, repeatN: 0 };
    const aov = sum.orders ? Math.round(sum.st / sum.orders) : 0;
    const arppu = sum.payers ? Math.round(sum.st / sum.payers) : 0;
    const arpu = basePlayers ? (sum.st / basePlayers).toFixed(1) : "0";
    const nameOf = id => itemNames[id] || id;

    let cum = hold.availSt || 0;
    const schedRows = (hold.schedule || []).map(r => {
      cum += r.st;
      return `<tr><th scope="row">${dayLabel(r.d)}</th><td>через ${spanLeft(r.unlockAt - nowSec)}</td><td>+${num(r.st)} ★ <small>(${num(r.c)})</small></td><td>${num(cum)} ★</td></tr>`;
    }).join("");

    const holdBlock = `<div class="admin-overview admin-hold-grid">
      <section class="admin-card admin-donor admin-hold-card">
        <div class="admin-card-head"><h3>Вывод звёзд · холд 21 день</h3><span class="adm-badge ok">${hold.botBalance != null ? `Баланс бота: ${num(hold.botBalance)} ★` : `${num(hold.availN)} пок. готово`}</span></div>
        <div class="admin-hold-nums">
          <div><small>Доступно к выводу</small><div class="admin-donor-value">${num(hold.availSt)} ★</div></div>
          <div><small>В холде (${num(hold.holdN)} пок.)</small><div class="admin-hold-val">${num(hold.holdSt)} ★</div></div>
          ${hold.withdrawnSt ? `<div><small>Уже выведено</small><div class="admin-hold-out">${num(hold.withdrawnSt)} ★</div></div>` : ""}
        </div>
        <div class="admin-track admin-hold-track" aria-hidden="true"><i style="width:${availShare}%"></i></div>
        <p class="admin-hint">${hold.botBalance != null ? "Сверено с реальным балансом бота в Telegram (выводы учтены). Холд 21 день с момента оплаты." : "В Telegram звёзды удерживаются 21 день с момента оплаты. Возвраты исключены."}</p>
        ${hold.withdrawals?.length ? `<details class="admin-days"><summary>Последние выводы (${hold.withdrawals.length})</summary><table><thead><tr><th scope="col">Дата</th><th scope="col">Сумма</th><th scope="col">Статус</th></tr></thead><tbody>${hold.withdrawals.map(w => `<tr><th scope="row">${w.date ? mskDateTime(w.date) : "—"}</th><td>${num(w.amount)} ★</td><td>${w.state === "pending" ? "⏳ в процессе" : "✅ выведено"}</td></tr>`).join("")}</tbody></table></details>` : ""}
      </section>
      <section class="admin-card admin-unlock-card">
        <h3>Ближайшая разблокировка</h3>
        ${hold.next
          ? `<div class="admin-unlock-time">через ${spanLeft(hold.next.at - nowSec)}</div>
             <p class="admin-unlock-meta"><strong>+${num(hold.next.stars)} ★</strong> (${num(hold.next.count)} пок.) выйдут из холда <b>${mskDateTime(hold.next.at)}</b> МСК</p>`
          : `<div class="admin-unlock-time muted">${hold.availSt > 0 ? "Всё доступно" : "Пока пусто"}</div>
             <p class="admin-unlock-meta">${hold.availSt > 0 ? "Все оплаченные звёзды уже прошли 21-дневный холд." : "Новых покупок в холде пока нет."}</p>`}
        ${schedRows ? `<details class="admin-days"><summary>График разблокировки (${hold.schedule.length} дн.)</summary><table><thead><tr><th scope="col">Дата</th><th scope="col">Осталось</th><th scope="col">Выйдет</th><th scope="col">Итого</th></tr></thead><tbody>${schedRows}</tbody></table></details>` : ""}
      </section>
    </div>`;

    const periodBar = `<div class="admin-sales-bar">
      <span>Период аналитики</span>
      <div class="admin-period" role="group" aria-label="Период статистики покупок">${periods.map(([key, label]) => `<button type="button" data-act="admSalesPeriod" data-t="${key}" aria-pressed="${curPeriod === key}">${label}</button>`).join("")}</div>
    </div>`;

    const kpis = [
      ["Чистая выручка", num(sum.st) + " ★", ref.n ? `возвратов: ${num(ref.n)} (${num(ref.st)} ★)` : "без возвратов"],
      ["Покупок / платящих", num(sum.orders), `платящих: ${num(sum.payers)} · ${(sum.payers ? (sum.orders / sum.payers).toFixed(2) : "0")} пок./чел`],
      ["Конверсия (CR)", pct(sum.payers, basePlayers), `${baseLabel} · повтор: ${pct(depth.p2, sum.payers)}`],
      ["Средний чек", num(aov) + " ★", `ARPPU: ${num(arppu)} ★ · ARPU: ${arpu} ★`]
    ];

    const fSteps = [
      ["Игроки в выборке", basePlayers, basePlayers],
      ["Купили 1+ раз", depth.p1, basePlayers],
      ["Купили 2+ раз", depth.p2, depth.p1],
      ["Купили 3+ раз", depth.p3, depth.p2]
    ];
    const firstShare = sum.st ? 100 * depth.firstSt / sum.st : 0;
    const convSection = `<div class="admin-overview">
      <section class="admin-card">
        <h3>Глубина конверсии</h3>
        <p class="admin-hint">Сколько игроков перешли от первой покупки к повторным за период.</p>
        <ol class="admin-funnel">${fSteps.map(([label, val, prev], i) => `<li>
          <div class="admin-step"><span>${label}</span><strong>${num(val)}</strong><small>${i ? pct(val, prev) : (basePlayers ? "100%" : "—")}</small></div>
          <div class="admin-track" aria-hidden="true"><i style="width:${basePlayers ? 100 * val / basePlayers : 0}%"></i></div>
        </li>`).join("")}</ol>
      </section>
      <section class="admin-card">
        <h3>Первые vs повторные</h3>
        <p class="admin-hint">Вклад повторных покупок в общую выручку.</p>
        <div class="adm-split-bar" aria-hidden="true"><i style="width:${firstShare}%"></i><b style="width:${100 - firstShare}%"></b></div>
        <div class="adm-split-legend">
          <div><span class="dot c1"></span>Первая покупка<strong>${num(depth.firstSt)} ★</strong><small>${num(depth.firstN)} шт. · ${pct(depth.firstSt, sum.st)}</small></div>
          <div><span class="dot c2"></span>Повторные<strong>${num(depth.repeatSt)} ★</strong><small>${num(depth.repeatN)} шт. · ${pct(depth.repeatSt, sum.st)}</small></div>
        </div>
      </section>
    </div>`;

    const cDays = j.chartDays || 14;
    const dList = Array.from({ length: cDays }, (_, i) => j.today - cDays + 1 + i);
    const dMap = new Map((j.daily || []).map(r => [r.d, r]));
    const dMax = Math.max(1, ...dList.map(d => dMap.get(d)?.st || 0));
    const dailyChart = card("Выручка по дням", `<div class="admin-chart" style="grid-template-columns:repeat(${cDays},minmax(0,1fr))" aria-hidden="true">${dList.map((d, i) => {
      const r = dMap.get(d) || { st: 0, c: 0, payers: 0 };
      const step = cDays > 16 ? 5 : 3;
      return `<div class="admin-col" title="${dayLabel(d)} · ${num(r.st)} ★ · ${num(r.c)} пок. · ${num(r.payers)} чел.">
        <div class="admin-col-space"><div class="admin-col-bar" style="height:${100 * r.st / dMax}%"><i style="flex:1;background:#eab96e"></i></div></div>
        <small>${i % step === 0 || i === cDays - 1 ? new Date(d * 864e5).getUTCDate() : ""}</small>
      </div>`;
    }).join("")}</div>
    <details class="admin-days"><summary>По дням подробно</summary><table><thead><tr><th scope="col">Дата</th><th scope="col">Выручка</th><th scope="col">Покупок</th><th scope="col">Платящих</th></tr></thead><tbody>
    ${dList.slice().reverse().map(d => { const r = dMap.get(d) || { st: 0, c: 0, payers: 0 }; return `<tr><th scope="row">${dayLabel(d)}</th><td>${num(r.st)} ★</td><td>${num(r.c)}</td><td>${num(r.payers)}</td></tr>`; }).join("")}
    </tbody></table></details>`, `Последние ${cDays} дней · ${dayLabel(dList[0])} — ${dayLabel(j.today)}`);

    const stageLabels = ["Первые 15 мин", "15–60 мин", "1–24 часа", "2–3 день", "4–7 день", "После 7 дня"];
    const stageMap = new Map((j.byStage || []).map(r => [r.stg, r]));
    const stageRows = stageLabels.map((label, idx) => {
      const r = stageMap.get(idx) || { c: 0, st: 0, payers: 0, top: [] };
      return `<div class="adm-stage-row">
        <div class="adm-stage-head"><span>${label}</span><strong>${num(r.st)} ★ <small>(${pct(r.st, sum.st)})</small></strong><small>${num(r.c)} пок. · ${num(r.payers)} чел.</small></div>
        <div class="admin-track" aria-hidden="true"><i style="width:${sum.st ? 100 * r.st / sum.st : 0}%;background:${colors[idx % colors.length]}"></i></div>
        ${r.top?.length ? `<div class="adm-stage-top">${r.top.map(t => `<span>${esc(nameOf(t.item))} <b>×${t.c}</b></span>`).join("")}</div>` : ""}
      </div>`;
    }).join("");

    const lvlLabels = ["Ур. 0–2 · Старт", "Ур. 3–5 · Разгон", "Ур. 6–10 · Середина", "Ур. 11–15 · Опытные", "Ур. 16+ · Профи"];
    const lvlMap = new Map((j.byLevel || []).map(r => [r.b, r]));
    const lvlRows = lvlLabels.map((label, idx) => {
      const r = lvlMap.get(idx) || { players: 0, payers: 0, c: 0, st: 0, top: [] };
      const cr = r.players ? 100 * r.payers / r.players : 0;
      return `<tr>
        <th scope="row">${label}${r.top?.length ? `<small>${r.top.map(t => esc(nameOf(t.item)) + " ×" + t.c).join(", ")}</small>` : ""}</th>
        <td>${num(r.players)}</td>
        <td><span class="adm-cr ${cr >= 5 ? "hi" : ""}">${pct(r.payers, r.players)}</span><small>${num(r.payers)} чел.</small></td>
        <td>${num(r.c)}</td>
        <td><strong>${num(r.st)} ★</strong></td>
      </tr>`;
    }).join("");

    const stagesSection = `<div class="admin-overview adm-stages-grid">
      ${card("На каком этапе после входа покупают", stageRows, "Время от первого запуска игры до момента оплаты.")}
      ${card("Покупки по уровню игрока", `<div class="adm-ref-scroll adm-lvl-table"><table><thead><tr><th scope="col">Уровень и топ-товары</th><th scope="col">Игроков</th><th scope="col">Конверсия</th><th scope="col">Покупок</th><th scope="col">Выручка</th></tr></thead><tbody>${lvlRows}</tbody></table></div>`, "Текущий уровень игрока в базе и конверсия в покупку.")}
    </div>`;

    const catAgg = new Map();
    for (const r of (j.items || [])) {
      const cat = itemCat(r.item);
      const cur = catAgg.get(cat) || { cat, c: 0, st: 0 };
      cur.c += r.c; cur.st += r.st;
      catAgg.set(cat, cur);
    }
    const cats = [...catAgg.values()].sort((a, b) => b.st - a.st);
    const catBar = cats.length ? `<div class="adm-cat-bar" aria-hidden="true">${cats.map((c, i) => `<i style="flex:${c.st || 1};background:${colors[i % colors.length]}" title="${esc(c.cat)}: ${num(c.st)} ★"></i>`).join("")}</div>
      <div class="adm-cat-list">${cats.map((c, i) => `<div class="adm-cat-row"><span><i style="background:${colors[i % colors.length]}"></i>${esc(c.cat)}</span><strong>${num(c.st)} ★</strong><small>${pct(c.st, sum.st)} · ${num(c.c)} шт.</small></div>`).join("")}</div>` : '<p class="admin-hint">Покупок за период нет.</p>';

    const itemRows = (j.items || []).map(r => `<tr>
      <th scope="row">${esc(nameOf(r.item))}</th>
      <td>${num(r.c)}</td>
      <td>${pct(r.c, sum.orders)}</td>
      <td><strong>${num(r.st)} ★</strong></td>
      <td>${pct(r.st, sum.st)}</td>
      <td>${num(r.payers)}</td>
    </tr>`).join("");

    const whalesRows = (j.whales || []).map(r => `<li><span>${esc(r.name || "?")}${r.username ? " @" + esc(r.username) : ""}${r.lvl ? ` <small>ур. ${r.lvl}</small>` : ""}</span><strong>${num(r.st)} ★</strong><small>${num(r.c)} пок.</small></li>`).join("");

    const whatSection = `<div class="admin-overview adm-what-grid">
      ${card("Категории покупок", catBar)}
      ${card("Топ покупателей", whalesRows ? `<ul class="admin-rank">${whalesRows}</ul>` : '<p class="admin-hint">Данных за период нет.</p>')}
    </div>
    ${card("Подробно: что покупают", itemRows ? `<div class="adm-ref-scroll adm-items-table"><table><thead><tr><th scope="col">Товар</th><th scope="col">Шт.</th><th scope="col">Доля шт.</th><th scope="col">Выручка</th><th scope="col">Доля ★</th><th scope="col">Покупателей</th></tr></thead><tbody>${itemRows}</tbody></table></div>` : '<p class="admin-hint">Покупок за период нет.</p>', "", "adm-mt")}`;

    const listRows = (j.list || []).map(r => {
      const left = (r.unlockAt || (r.at + 21 * 86400)) - nowSec;
      const holdBadge = r.refunded ? "" : left <= 0 ? `<em class="adm-badge ok">✅ Доступно</em>` : `<em class="adm-badge wait">⏳ ${spanLeft(left)}</em>`;
      const meta = [esc(r.name || "?") + (r.username ? " @" + esc(r.username) : ""), r.lvl ? `ур. ${r.lvl}` : "", stageSince(r.sinceReg), mskDateTime(r.at)].filter(Boolean).join(" · ");
      return `<div class="asale ${r.refunded ? "ref" : ""}"><span class="astar">⭐<b>${r.stars}</b></span><div><b>${esc(nameOf(r.item))} ${holdBadge}</b><small>${meta}</small></div>
        ${r.refunded ? `<em class="atag">возвращено</em>` : `<button class="btn sm alt" data-act="admRefund" data-id="${escapeHTMLSafe(r.id)}">↩ Вернуть</button>`}</div>`;
    }).join("");

    return `${holdBlock}${periodBar}
      <div class="admin-metrics">${kpis.map(([name, val, det]) => `<div class="admin-metric"><span>${name}</span><strong>${val}</strong><small>${det}</small></div>`).join("")}</div>
      ${convSection}
      ${dailyChart}
      ${stagesSection}
      ${whatSection}
      <div class="adm-mt">${card(`Последние покупки (${(j.list || []).length})`, listRows || '<p class="admin-hint">Покупок за этот период нет.</p>', "«Вернуть» отдаёт звёзды игроку. Сама покупка в игре у него остаётся.")}</div>`;
  }
  const escapeHTMLSafe = v => esc(v);

  function setPeriod(container, funnel, period) {
    if (!container || !funnel || !periods.some(([key]) => key === period)) return false;
    container.innerHTML = funnelHTML(funnel, period);
    container.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    return true;
  }

  return { shell, overview, sales, setPeriod };
})();
