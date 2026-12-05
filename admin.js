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
      <div class="admin-nav" role="group" aria-label="Разделы панели">${tabs.map(([key, label]) => `<button type="button" class="admin-tab" data-act="admTab" data-t="${key}" aria-pressed="${key === active}"${demo && key !== "stats" ? ' disabled title="Раздел доступен в игре"' : ""}>${label}</button>`).join("")}</div>
      <div class="admin-content">
        <div class="admin-title"><h2 id="adminTitle">${title}</h2>${active === "stats" ? '<span>Обновляется при открытии · МСК</span>' : ""}</div>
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

  function setPeriod(container, funnel, period) {
    if (!container || !funnel || !periods.some(([key]) => key === period)) return false;
    container.innerHTML = funnelHTML(funnel, period);
    container.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    return true;
  }

  return { shell, overview, setPeriod };
})();
