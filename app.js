(() => {
'use strict';
const KEY = 'traveldash.state.v1', ICS_KEY = 'traveldash.ics.v1', WX_KEY = 'traveldash.weather.v2', THEME_KEY = 'traveldash.theme', YEAR_KEY = 'traveldash.year', PUB_KEY = 'traveldash.publicUrl';
const MONTHS = ['Sty','Lut','Mar','Kwi','Maj','Cze','Lip','Sie','Wrz','Paź','Lis','Gru'];
const MONTHS_FULL = ['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
const STEMS = ['stycz','lut','mar','kwie','maj','czerw','lip','sierp','wrze','paźdz','listop','grud'];
const STATUSES = ['Obserwuję','Top 2','Zarezerwowane','Odpada'];
const STATUS_CLS = {'Obserwuję':'b-info','Top 2':'b-warn','Zarezerwowane':'b-good','Odpada':'b-bad'};

const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const fmt = n => n == null ? '—' : Math.round(n).toLocaleString('pl-PL') + ' zł';
const clone = o => JSON.parse(JSON.stringify(o));
const pad = n => String(n).padStart(2, '0');
const toDay = iso => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const fromDay = n => { const d = new Date(n * 864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
const monthOf = iso => +iso.slice(5, 7);
const dpl = iso => iso ? iso.slice(0, 10).split('-').reverse().join('.') : '';
const dtpl = iso => {
  if (!iso) return '—';
  if (iso.length <= 10) return dpl(iso);
  const dt = new Date(iso);
  return isNaN(dt) ? dpl(iso) : dt.toLocaleString('pl-PL', {dateStyle: 'short', timeStyle: 'short'});
};
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const load = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
function normalizeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) && !/^https?:\/\//i.test(s)) return null;
  const candidate = /^https?:\/\//i.test(s) ? s : 'https://' + s;
  try {
    const u = new URL(candidate);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || (!u.hostname.includes('.') && u.hostname !== 'localhost')) return null;
    return u.href;
  } catch { return null; }
}
function linkHost(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'oferta'; } }

let state = null;           // {meta, destinations}
let icsEvents = load(ICS_KEY, []); // [{cal,file,summary,start,end(incl)}]
let wxCache = load(WX_KEY, {});
let year = +load(YEAR_KEY, 2027);
const openForms = new Set(), wxLoading = new Set(), editingOffers = new Map(), searchPrefs = new Map(), prefillOffers = new Map(), openAcc = new Set();
const DEFAULT_IATA = {korea: 'ICN', china: 'PEK', madeira: 'FNC', scotland: 'EDI', usa_nyc: 'NYC', usa_chicago: 'ORD'};
const DEFAULT_PRIO = {korea: [4, 5], china: [5, 10], madeira: [3, 4], scotland: [5, 9], usa_nyc: [4, 5], usa_chicago: [5, 9]};
const EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const destIata = d => (d.flights?.destination_iata || DEFAULT_IATA[d.id] || d.weather_coords?.city || d.name || '').trim();
function googleFlightsUrl(d, opts = {}) {
  const to = destIata(d);
  const from = (opts.airport || state?.meta?.departure_airports?.[0] || 'KRK').toUpperCase();
  const stops = opts.stops;
  const stopPhrase = stops === '0' || stops === 0 ? ' nonstop' : (stops === '1' || stops === 1 ? ' 1 stop or fewer' : (stops === '2' || stops === 2 ? ' 2 stops or fewer' : ''));
  let q = `Flights to ${to} from ${from}`;
  if (opts.depart && opts.ret) q += ` on ${opts.depart} through ${opts.ret}`;
  else if (opts.month) q += ` in ${EN_MONTHS[opts.month - 1]} ${year}`;
  q += stopPhrase;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&curr=PLN&hl=pl`;
}
function getSearchPref(d, wins) {
  if (!searchPrefs.has(d.id)) {
    const first = wins?.find(w => monthStatus(d, monthOf(fromDay(w.s))) === 'good') || wins?.[0];
    const dep = first ? fromDay(first.s) : `${year}-${pad(d.good_months?.[0] || 5)}-10`;
    const len = Math.max(1, (d.trip_length_days?.min || 7) - 1);
    const retDay = first ? Math.min(first.e, first.s + len) : toDay(dep) + len;
    const defAirport = (d.region === 'Europa' ? 'KRK' : 'WAW');
    const airports = state?.meta?.departure_airports || ['KRK', 'WAW'];
    searchPrefs.set(d.id, {
      depart: dep,
      ret: fromDay(retDay),
      airport: airports.includes(defAirport) ? defAirport : airports[0],
      stops: d.flights?.max_stops != null ? String(d.flights.max_stops) : ''
    });
  }
  return searchPrefs.get(d.id);
}
function priceTone(d, price) {
  if (price == null) return 'b-info';
  if (d.flights.target_deal_pln != null && price <= d.flights.target_deal_pln) return 'b-good';
  if (d.flights.typical_price_pln != null && price <= d.flights.typical_price_pln) return 'b-warn';
  return 'b-bad';
}
let filters = {q: '', status: '', region: '', month: ''};
let sharedPreview = false, sharedDirty = false, sharedMeta = null;

/* ---------- state ---------- */
function normalize(d) {
  d.meta = d.meta || {}; d.meta.calendars = d.meta.calendars || []; d.meta.blocked_dates_manual = d.meta.blocked_dates_manual || [];
  d.destinations = (d.destinations || []).map(x => {
    x.good_months = x.good_months || []; x.shoulder_months = x.shoulder_months || []; x.avoid_months = x.avoid_months || [];
    x.priority_months = Array.isArray(x.priority_months) && x.priority_months.length ? x.priority_months.slice(0, 2) : (DEFAULT_PRIO[x.id] || x.good_months.slice(0, 2));
    x.trip_length_days = x.trip_length_days || {min: 7, max: 10};
    x.travel_overhead_days = x.travel_overhead_days || 0;
    x.flights = Object.assign({destination_iata: DEFAULT_IATA[x.id] || '', target_deal_pln: null, typical_price_pln: null, max_stops: null, max_duration_hours: null, checked_bag_included: false, lowest_seen_pln: null, last_checked: null, monthly_prices_updated_at: null, monthly_prices: {}, saved_offers: []}, x.flights || {});
    x.flights.saved_offers = x.flights.saved_offers || [];
    x.flights.monthly_prices = x.flights.monthly_prices || {};
    x.estimated_costs_pln_per_person = Object.assign({accommodation_per_night: 0, transport_local_total: 0, food_and_activities_per_day: 0, visa_and_insurance: 0}, x.estimated_costs_pln_per_person || {});
    x.avoid_holidays = x.avoid_holidays || []; x.status = x.status || 'Obserwuję'; x.notes = x.notes || '';
    return x;
  });
  return d;
}
const persist = () => {
  state.meta.last_updated = todayISO();
  if (sharedPreview) { sharedDirty = true; return; }
  save(KEY, state);
};
async function loadFile() {
  try { const r = await fetch('destinations.json', {cache: 'no-store'}); if (r.ok) return await r.json(); } catch (e) { /* file:// */ }
  return clone(window.DEFAULT_DATA);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- status of month ---------- */
const monthStatus = (d, m) => d.good_months.includes(m) ? 'good' : d.shoulder_months.includes(m) ? 'shoulder' : d.avoid_months.includes(m) ? 'avoid' : 'none';
function holidayMonths(h) {
  const t = (h.approx_window || '').toLowerCase(); const out = [];
  STEMS.forEach((s, i) => { if (new RegExp('(^|[^a-ząćęłńóśźż])' + s).test(t)) out.push(i + 1); });
  return out;
}

/* ---------- ICS ---------- */
function parseICS(text, calMeta) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const evs = []; let cur = null;
  const kws = (calMeta ? calMeta.keywords : state.meta.calendars.flatMap(c => c.keywords || [])).map(k => k.toLowerCase());
  const pd = (val, params) => {
    const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z?)?$/); if (!m) return null;
    return {date: `${m[1]}-${m[2]}-${m[3]}`, allDay: /VALUE=DATE(?!-)/.test(params) || !m[4], time: m[4] ? `${m[4]}:${m[5]}` : null};
  };
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') cur = {}; else if (ln === 'END:VEVENT') {
      if (cur && cur.s) {
        const s = cur.s, e = cur.e || s; let start = s.date, end = e.date;
        if (s.allDay) { end = fromDay(Math.max(toDay(start), toDay(e.date) - (cur.e ? 1 : 0))); }
        else if (e.time === '00:00' && toDay(end) > toDay(start)) end = fromDay(toDay(end) - 1);
        const multi = toDay(end) > toDay(start);
        const summ = cur.sum || '';
        const kw = kws.some(k => summ.toLowerCase().includes(k));
        if (s.allDay || multi || kw) evs.push({summary: summ, start, end, reason: s.allDay ? 'całodniowe' : multi ? 'wielodniowe' : 'słowo kluczowe'});
      } cur = null;
    } else if (cur) {
      const i = ln.indexOf(':'); if (i < 0) continue; const key = ln.slice(0, i), val = ln.slice(i + 1), name = key.split(';')[0];
      if (name === 'DTSTART') cur.s = pd(val, key); else if (name === 'DTEND') cur.e = pd(val, key);
      else if (name === 'SUMMARY') cur.sum = val.replace(/\\,/g, ',').replace(/\\n/g, ' ').replace(/\\;/g, ';');
    }
  }
  return evs;
}
async function handleICS(files) {
  let added = 0;
  for (const f of files) {
    const text = await f.text();
    const calMeta = state.meta.calendars.find(c => c.file === f.name) || null;
    const evs = parseICS(text, calMeta);
    icsEvents = icsEvents.filter(e => e.file !== f.name);
    evs.forEach(e => icsEvents.push(Object.assign(e, {file: f.name, cal: calMeta ? calMeta.label : f.name})));
    added += evs.length;
  }
  if (!sharedPreview) save(ICS_KEY, icsEvents); else sharedDirty = true;
  renderAll(); toast(`Wczytano ${files.length} plik(ów) .ics, ${added} blokad`);
}
function allBlocks() {
  const b = icsEvents.map(e => ({start: e.start, end: e.end, reason: e.summary || '(bez tytułu)', source: e.cal}));
  state.meta.blocked_dates_manual.forEach(m => b.push({start: m.start, end: m.end || m.start, reason: m.reason || 'Blokada', source: 'ręczna'}));
  return b;
}
const overlaps = (a1, a2, bs) => bs.filter(b => toDay(a1) <= toDay(b.end) && toDay(a2) >= toDay(b.start));
function blockedSet(bs) { const s = new Set(); bs.forEach(b => { for (let d = toDay(b.start); d <= toDay(b.end); d++) s.add(d); }); return s; }
function freeWindows(d, bset) {
  const from = Math.max(toDay(`${year}-01-01`), toDay(todayISO())), to = toDay(`${year}-12-31`); const out = []; let s = null;
  const flush = e => { if (s != null && e - s + 1 >= d.trip_length_days.min) out.push({s, e}); s = null; };
  for (let x = from; x <= to + 1; x++) {
    const ok = x <= to && !bset.has(x) && monthStatus(d, monthOf(fromDay(x))) !== 'avoid';
    if (ok) { if (s == null) s = x; } else flush(x - 1);
  }
  return out;
}

/* ---------- offers ---------- */
function evalOffer(d, o) {
  const f = d.flights, c = d.estimated_costs_pln_per_person, flags = [];
  let tone = 'bad';
  if (f.target_deal_pln != null && o.price_pln <= f.target_deal_pln) tone = 'good';
  else if (f.typical_price_pln != null && o.price_pln <= f.typical_price_pln) tone = 'warn';
  const days = toDay(o.return_date) - toDay(o.depart_date) + 1, nights = days - 1, real = Math.max(days - (d.travel_overhead_days || 0), 1);
  const total = o.price_pln + c.accommodation_per_night * nights + c.transport_local_total + c.food_and_activities_per_day * real + c.visa_and_insurance;
  const ms = [monthStatus(d, monthOf(o.depart_date)), monthStatus(d, monthOf(o.return_date))];
  const worst = ms.includes('avoid') ? 'avoid' : ms.includes('none') ? 'none' : ms.includes('shoulder') ? 'shoulder' : 'good';
  const monthFlag = {good: ['b-good', '✔ dobry miesiąc'], shoulder: ['b-warn', '~ miesiąc przejściowy'], avoid: ['b-bad', '✖ miesiąc do unikania'], none: ['b-bad', '? miesiąc nieklasyfikowany']}[worst];
  flags.push(monthFlag);
  const col = overlaps(o.depart_date, o.return_date, allBlocks());
  if (col.length) flags.push(['b-danger', '⛔ kolizja: ' + col.map(b => `${b.reason} (${b.source}, ${dpl(b.start)}–${dpl(b.end)})`).join('; ')]);
  else flags.push(['b-good', '✔ brak kolizji z blokadami']);
  if (f.max_stops != null && o.stops > f.max_stops) flags.push(['b-warn', `⚠ przesiadki > ${f.max_stops}`]);
  if (days < d.trip_length_days.min || days > d.trip_length_days.max) flags.push(['b-warn', `⚠ ${days} dni poza zakresem ${d.trip_length_days.min}–${d.trip_length_days.max}`]);
  if (d.max_total_budget_pln_per_person && total > d.max_total_budget_pln_per_person) flags.push(['b-danger', '⚠ ponad budżet ' + fmt(d.max_total_budget_pln_per_person)]);
  if (!normalizeUrl(o.link)) flags.push(['b-danger', '⚠ brak linku do oferty']);
  return {tone, days, nights, real, total, perDay: total / real, flags};
}
function recalcFlights(d) {
  const p = d.flights.saved_offers.map(o => o.price_pln).filter(x => x != null);
  d.flights.lowest_seen_pln = p.length ? Math.min(...p) : null;
}

/* ---------- render ---------- */
function renderAll() { renderShareBanner(); renderFilters(); renderCal(); renderMatrix(); renderCards(); $('#subtitle').textContent = `${state.destinations.length} destynacji · aktualizacja ${dpl(state.meta.last_updated || '')}`; }
function renderShareBanner() {
  const el = $('#shareBanner');
  if (!sharedPreview) { el.hidden = true; el.innerHTML = ''; return; }
  const flightsCount = state.destinations.reduce((s, d) => s + d.flights.saved_offers.length, 0);
  el.hidden = false;
  el.innerHTML = `<div><b>👀 Oglądasz udostępniony plan</b> <span class="small muted">· ${state.destinations.length} destynacji · ${flightsCount} zapisanych lotów${sharedMeta?.at ? ' · stan z ' + dpl(sharedMeta.at) : ''}${sharedDirty ? ' · <b>masz niezapisane zmiany w podglądzie</b>' : ''}</span></div>
  <div class="row-btns"><button class="pill small primary" data-action="adopt-share">💾 Zapisz jako mój plan</button><button class="pill small" data-action="exit-share">↩ Wróć do mojego planu</button></div>`;
}
function renderFilters() {
  const keep = {s: $('#fStatus').value, r: $('#fRegion').value, m: $('#fMonth').value};
  const regions = [...new Set(state.destinations.map(d => d.region))].filter(Boolean);
  $('#fStatus').innerHTML = '<option value="">Wszystkie</option>' + STATUSES.map(s => `<option>${s}</option>`).join('');
  $('#fRegion').innerHTML = '<option value="">Wszystkie</option>' + regions.map(s => `<option>${esc(s)}</option>`).join('');
  $('#fMonth').innerHTML = '<option value="">Dowolny</option>' + MONTHS_FULL.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
  $('#fStatus').value = keep.s; $('#fRegion').value = keep.r; $('#fMonth').value = keep.m;
  $('#fYear').value = year;
}
function visible() {
  const q = filters.q.toLowerCase();
  return state.destinations.filter(d => (!filters.status || d.status === filters.status) && (!filters.region || d.region === filters.region)
    && (!filters.month || monthStatus(d, +filters.month) === 'good' || monthStatus(d, +filters.month) === 'shoulder')
    && (!q || (d.name + ' ' + d.notes + ' ' + d.region).toLowerCase().includes(q)));
}
function renderCal() {
  const bs = allBlocks(), cals = state.meta.calendars;
  const byFile = {}; icsEvents.forEach(e => (byFile[e.file] = byFile[e.file] || []).push(e));
  $('#calPanel').innerHTML = `<h2>Kalendarze i blokady</h2>
  <div class="cal-grid"><div>
    <div class="small muted">Oczekiwane pliki: ${cals.map(c => `<b>${esc(c.file)}</b> (${esc(c.label)}; słowa: ${esc((c.keywords || []).join(', '))})`).join(' · ') || '—'}. Wgrywane pliki .ics trafiają do localStorage. Uwzględniane są wydarzenia całodniowe, wielodniowe i ze słowami kluczowymi (RRULE nie jest rozwijany).</div>
    <div class="cal-files">${Object.keys(byFile).map(f => `<span class="badge b-info">${esc(f)} · ${byFile[f].length} <a href="#" data-action="rm-ics" data-file="${esc(f)}" title="Usuń plik">✕</a></span>`).join('') || '<span class="muted small">Brak wczytanych plików .ics</span>'}</div>
  </div><div>
    <b class="small">Blokady ręczne</b>
    ${state.meta.blocked_dates_manual.map((m, i) => `<div class="small">${dpl(m.start)} – ${dpl(m.end)} · ${esc(m.reason)} <a href="#" data-action="rm-manual" data-i="${i}">✕</a></div>`).join('') || '<div class="small muted">brak</div>'}
    <form class="form" id="manualForm"><label>Od<input type="date" name="start" required></label><label>Do<input type="date" name="end" required></label><label class="wide">Powód<input name="reason" placeholder="np. wesele"></label><button class="pill small primary wide">+ Dodaj blokadę</button></form>
  </div></div><div class="small muted">Razem blokad: ${bs.length}. Zablokowane dni w ${year}: ${[...blockedSet(bs)].filter(x => fromDay(x).startsWith(year)).length}.</div>`;
}
function renderMatrix() {
  const list = visible(), bs = allBlocks(), bset = blockedSet(bs), fm = +filters.month;
  $('#legend').innerHTML = `<span class="badge b-good">Dobry</span><span class="badge b-warn">Przejściowy</span><span class="badge b-bad">Unikać</span><span class="badge b-info">★ 2 priorytetowe mies. (skan 1×/dzień)</span><span class="badge b-danger">🔒N = blokady (${year})</span><span class="badge b-info">⚠ święto | ◎ wolne okno</span>`;
  let h = '<thead><tr><th></th>' + MONTHS.map((m, i) => `<th class="${fm === i + 1 ? 'hl' : ''}">${m}</th>`).join('') + '</tr></thead><tbody>';
  if (!list.length) h += '<tr><td colspan="13" class="empty">Brak destynacji spełniających filtry.</td></tr>';
  list.forEach(d => {
    const wins = freeWindows(d, bset);
    const winMonths = new Set(); wins.forEach(w => { for (let x = w.s; x <= w.e; x++) winMonths.add(monthOf(fromDay(x))); });
    h += `<tr><td class="dn">${esc(d.name)}</td>`;
    for (let m = 1; m <= 12; m++) {
      const st = monthStatus(d, m); const hol = d.avoid_holidays.filter(x => holidayMonths(x).includes(m));
      const isPrio = (d.priority_months || []).includes(m);
      let blocked = 0; for (let x = toDay(`${year}-${pad(m)}-01`); x < toDay(m === 12 ? `${year + 1}-01-01` : `${year}-${pad(m + 1)}-01`); x++) if (bset.has(x)) blocked++;
      const mp = d.flights.monthly_prices?.[String(m)];
      const tip = [`${MONTHS_FULL[m - 1]}: ${{good: 'dobry', shoulder: 'przejściowy', avoid: 'unikać', none: 'brak klasyfikacji'}[st]}${isPrio ? ' (★ priorytet codziennego skanu)' : ''}`,
        mp ? `✈ Radar: śr. ${fmt(mp.avg_pln)}${mp.min_pln ? ' (od ' + fmt(mp.min_pln) + ')' : ''}${mp.airport ? ' · ' + mp.airport : ''}${mp.airline ? ' · ' + mp.airline : ''}${d.flights.monthly_prices_updated_at ? ' · zaciągnięto ' + dtpl(d.flights.monthly_prices_updated_at) : ''}` : '',
        ...hol.map(x => `⚠ ${x.name} — ${x.approx_window}`), blocked ? `🔒 ${blocked} zablokowanych dni w ${year}` : '', winMonths.has(m) ? '◎ jest wspólne wolne okno' : ''].filter(Boolean).join('\n');
      h += `<td class="m ${st}${isPrio ? ' prio' : ''}" title="${esc(tip)}"><div class="cell-ic">${isPrio ? '<span class="prio-star">★</span>' : ''}${hol.length ? '<span>⚠</span>' : ''}${blocked ? `<span class="lock">🔒${blocked}</span>` : ''}${winMonths.has(m) ? '<span class="free">◎</span>' : ''}</div>${mp?.avg_pln ? `<div class="m-price">~${Math.round(mp.avg_pln)} zł</div>` : ''}</td>`;
    }
    h += '</tr>';
  });
  $('#matrix').innerHTML = h + '</tbody>';
}
function stripHTML(d) { return '<div class="strip">' + MONTHS.map((m, i) => `<span class="${monthStatus(d, i + 1)}${(d.priority_months || []).includes(i + 1) ? ' prio' : ''}" title="${MONTHS_FULL[i]}">${m}</span>`).join('') + '</div>'; }
function weatherHTML(d) {
  if (wxLoading.has(d.id)) return '<div class="small muted">⏳ Pobieranie godzinowych danych z Open-Meteo (dzień/noc/deszcz/słońce)…</div>';
  const w = wxCache[wxKey(d)]; if (!w) return '<div class="small muted">Kliknij „🌦 Pogoda historyczna”, aby pobrać dokładne średnie (dzień min/max, noc, godziny deszczu w dzień i godziny słońca).</div>';
  if (w.error) return `<div class="small"><span class="badge b-danger">${esc(w.error)}</span></div>`;
  const prio = new Set(d.priority_months || []);
  const rows = d.good_months.slice().sort((a, b) => a - b).filter(m => w.months[m]);
  return `<div class="wx-wrap"><table class="wx-table"><thead><tr><th>Mies.</th><th>Dzień min / max</th><th>Noc śr.</th><th>Deszcz w dzień</th><th>Słońce</th></tr></thead><tbody>${rows.map(m => {
    const x = w.months[m];
    const rTip = x.rainDays != null ? `Średnio ${x.rainDays.toFixed(1)} dni z opadem ≥ 1 mm w miesiącu` : '';
    return `<tr class="${prio.has(m) ? 'is-prio' : ''}"><td><b>${prio.has(m) ? '★ ' : ''}${MONTHS[m - 1]}</b></td><td>${x.dayMin.toFixed(1)}° / <b>${x.dayMax.toFixed(1)}°C</b></td><td>${x.nightAvg.toFixed(1)}°C</td><td title="${esc(rTip)}">🌧 ${x.dayRainHrs.toFixed(1)} h/d</td><td>☀ ${x.sunHrs.toFixed(1)} h/d</td></tr>`;
  }).join('')}</tbody></table><div class="small muted" style="margin-top:6px">Średnie ${w.range} · ${esc(w.city || '')} · dzień 07–20, noc 21–06 · deszcz ≥ 0,2 mm/h · pobrano ${dtpl(w.at)}${w.stale ? ' (cache, brak sieci)' : ''}</div></div>`;
}
const wxKey = d => d.weather_coords ? `${d.weather_coords.lat},${d.weather_coords.lon}` : d.id;
function offerHTML(d, o, i) {
  const e = evalOffer(d, o);
  const safeUrl = normalizeUrl(o.link);
  const isScan = o.source === 'google_flights' || String(o.id || '').startsWith('scan_');
  const ageDays = o.added ? Math.floor((Date.now() - new Date(o.added).getTime()) / 864e5) : null;
  const linkEl = safeUrl
    ? `<a class="pill small offer-link" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer" title="${esc(safeUrl)}">🔗 ${esc(linkHost(safeUrl))} ↗</a>`
    : `<button class="pill small danger" data-action="add-link" data-id="${esc(d.id)}" data-i="${i}">+ Dodaj link</button>`;
  return `<div class="offer ${e.tone}"><div class="top"><span class="price">${fmt(o.price_pln)}</span><span>${dpl(o.depart_date)} → ${dpl(o.return_date)} (${e.days} dni)</span>
   <div class="offer-actions">${linkEl}<button class="pill small" data-action="edit-offer" data-id="${esc(d.id)}" data-i="${i}" title="Edytuj lot">✏️</button><button class="pill small danger" data-action="rm-offer" data-id="${esc(d.id)}" data-i="${i}" title="Usuń lot">🗑</button></div></div>
   <div>${esc(o.airport || '—')} · ${esc(o.airline || '—')} · przesiadki: ${o.stops ?? 0}${o.note ? ' · ' + esc(o.note) : ''}</div>
   <div>Koszt całk./os.: <b>${fmt(e.total)}</b> · za dzień na miejscu (${e.real} dni): <b>${fmt(e.perDay)}</b></div>
   <div class="small muted">${isScan ? '✈ skan Google Flights' : '✍️ dodane ręcznie'} · zaciągnięto: <b>${dtpl(o.added)}</b>${ageDays != null && ageDays > 7 ? ` · <span class="badge b-warn">⏳ ${ageDays} dni temu</span>` : ''}</div>
   <div class="flags">${e.flags.map(f => `<span class="badge ${f[0]}">${esc(f[1])}</span>`).join('')}</div></div>`;
}
function monthlyRadarHTML(d) {
  const mp = d.flights.monthly_prices || {};
  const prio = new Set(d.priority_months || []);
  const keys = Object.keys(mp).map(Number).filter(m => m >= 1 && m <= 12).sort((a, b) => a - b);
  const updated = d.flights.monthly_prices_updated_at ? `zaciągnięto ${dtpl(d.flights.monthly_prices_updated_at)}` : 'oczekuje na skan';
  if (!keys.length) {
    return `<div class="sec"><h4>📊 Radar cen miesięcznych <span class="muted small">(${updated})</span></h4>
      <div class="small muted">Średnie ceny w priorytetowych miesiącach uzupełniają codzienne agenty Google Flights.</div></div>`;
  }
  return `<div class="sec"><h4>📊 Radar cen miesięcznych <span class="muted small">(${updated})</span></h4>
    <div class="radar-chips">${keys.map(m => {
      const it = mp[String(m)];
      const url = normalizeUrl(it.url) || googleFlightsUrl(d, {month: m, airport: it.airport, stops: it.stops});
      const tip = `${MONTHS_FULL[m - 1]}${prio.has(m) ? ' (★ priorytet 1×/dzień)' : ''}: śr. ${fmt(it.avg_pln)}${it.min_pln ? ', od ' + fmt(it.min_pln) : ''}${it.airport ? ' · ' + it.airport : ''}${it.airline ? ' · ' + it.airline : ''}`;
      return `<a class="radar-chip ${priceTone(d, it.avg_pln)}${prio.has(m) ? ' is-prio' : ''}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(tip)}">${prio.has(m) ? '★ ' : ''}${MONTHS[m - 1]}: ~${Math.round(it.avg_pln)} zł${it.min_pln ? ` <span class="muted">(od ${Math.round(it.min_pln)})</span>` : ''} ↗</a>`;
    }).join('')}</div></div>`;
}
function liveSearchHTML(d, wins) {
  const p = getSearchPref(d, wins);
  const airports = [...new Set([...(state.meta.departure_airports || ['KRK', 'WAW']), p.airport].filter(Boolean))];
  const gfUrl = googleFlightsUrl(d, p);
  return `<div class="wins">${wins.slice(0, 6).map(w => { const len = w.e - w.s + 1; const m = monthStatus(d, monthOf(fromDay(w.s))); return `<button type="button" class="badge win-btn ${m === 'good' ? 'b-good' : 'b-warn'}" data-action="pick-window" data-id="${esc(d.id)}" data-s="${w.s}" data-e="${w.e}" title="Wstaw ten termin poniżej">${dpl(fromDay(w.s))} – ${dpl(fromDay(w.e))} · ${len} d</button>`; }).join('') || '<span class="small muted">Brak wolnych okien</span>'}${wins.length > 6 ? `<span class="small muted">+${wins.length - 6} więcej</span>` : ''}</div>
    <div class="live-box" data-live-id="${esc(d.id)}">
      <label>Wylot<input type="date" data-live="depart" data-id="${esc(d.id)}" value="${esc(p.depart)}"></label>
      <label>Powrót<input type="date" data-live="ret" data-id="${esc(d.id)}" value="${esc(p.ret)}"></label>
      <label>Lotnisko<select data-live="airport" data-id="${esc(d.id)}">${airports.map(a => `<option value="${esc(a)}" ${a === p.airport ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
      <label>Przesiadki<select data-live="stops" data-id="${esc(d.id)}">
        <option value="0" ${p.stops === '0' ? 'selected' : ''}>Bezpośredni (0)</option>
        <option value="1" ${p.stops === '1' ? 'selected' : ''}>Max 1 przesiadka</option>
        <option value="2" ${p.stops === '2' ? 'selected' : ''}>Max 2 przesiadki</option>
        <option value="" ${p.stops === '' ? 'selected' : ''}>Dowolne</option>
      </select></label>
      <div class="live-actions">
        <a class="pill small primary" href="${esc(gfUrl)}" target="_blank" rel="noopener noreferrer">✈ Otwórz na żywo (Google Flights) ↗</a>
        <button type="button" class="pill small" data-action="copy-agent-check" data-id="${esc(d.id)}">🤖 Zleć odświeżenie agentowi</button>
        <button type="button" class="pill small" data-action="save-from-live" data-id="${esc(d.id)}">+ Zapisz ten termin</button>
      </div>
    </div>`;
}
function renderCards() {
  const list = visible(), bset = blockedSet(allBlocks());
  if (!list.length) { $('#cards').innerHTML = '<div class="glass empty" style="grid-column:1/-1">Brak destynacji. Dodaj nową lub zmień filtry.</div>'; return; }
  $('#cards').innerHTML = list.map(d => {
    const f = d.flights, c = d.estimated_costs_pln_per_person, wins = freeWindows(d, bset);
    const baseCost = c.accommodation_per_night * (d.trip_length_days.min - 1) + c.transport_local_total + c.food_and_activities_per_day * Math.max(d.trip_length_days.min - d.travel_overhead_days, 1) + c.visa_and_insurance;
    const prioLabel = (d.priority_months || []).map(m => MONTHS[m - 1]).join(', ') || '—';
    const wxOpen = openAcc.has(d.id + ':wx') || wxLoading.has(d.id) || !!wxCache[wxKey(d)];
    const liveOpen = openAcc.has(d.id + ':live');
    return `<article class="glass card" data-id="${esc(d.id)}">
    <div class="card-head"><div><h3>${esc(d.name)}</h3><span class="muted small">${esc(d.region)} · ${d.weather_coords ? esc(d.weather_coords.city || '') : ''}${destIata(d) ? ' · ' + esc(destIata(d)) : ''} · ${d.trip_length_days.min}–${d.trip_length_days.max} dni</span></div><span class="badge ${STATUS_CLS[d.status] || 'b-info'}">${esc(d.status)}</span></div>
    <div class="kpi-grid">
      <div class="kpi"><span class="kpi-lbl">Najtańszy lot</span><span class="kpi-val">${fmt(f.lowest_seen_pln)}</span><span class="kpi-sub">cel ≤ ${fmt(f.target_deal_pln)} · typ. ${fmt(f.typical_price_pln)}</span></div>
      <div class="kpi"><span class="kpi-lbl">Budżet max / os.</span><span class="kpi-val">${fmt(d.max_total_budget_pln_per_person)}</span><span class="kpi-sub">pobyt bez lotu ~${fmt(baseCost)}</span></div>
      <div class="kpi"><span class="kpi-lbl">2 najlepsze mies.</span><span class="kpi-val">★ ${esc(prioLabel)}</span><span class="kpi-sub">narzut podróży: ${d.travel_overhead_days} d</span></div>
    </div>
    <div class="sec"><h4>✈ Zapisane loty (${f.saved_offers.length})</h4>${f.saved_offers.map((o, i) => offerHTML(d, o, i)).join('') || '<div class="small muted">Brak zapisanych lotów.</div>'}
      <button class="pill small" data-action="toggle-offer" data-id="${esc(d.id)}">+ Dodaj lot</button>
      ${openForms.has(d.id) ? offerForm(d) : ''}</div>
    ${monthlyRadarHTML(d)}
    <details class="acc" data-acc="${esc(d.id)}:live"${liveOpen ? ' open' : ''}>
      <summary>🔍 Sprawdź dokładny termin i wolne okna (${wins.length})</summary>
      <div class="acc-body">${liveSearchHTML(d, wins)}</div>
    </details>
    <details class="acc" data-acc="${esc(d.id)}:wx"${wxOpen ? ' open' : ''}>
      <summary>🌤 Pogoda, notatki, święta i sezon</summary>
      <div class="acc-body">
        ${stripHTML(d)}
        ${d.avoid_holidays.length ? `<div class="wins">${d.avoid_holidays.map(h => `<span class="badge b-warn" title="${esc(h.approx_window)}">⚠ ${esc(h.name)} (${esc(h.approx_window)})</span>`).join('')}</div>` : ''}
        ${d.notes ? `<div class="small muted">${esc(d.notes)}</div>` : ''}
        <div class="weather">${weatherHTML(d)}</div>
      </div>
    </details>
    <div class="row-btns"><button class="pill small" data-action="weather" data-id="${esc(d.id)}">🌦 Pogoda historyczna</button><button class="pill small" data-action="edit-dest" data-id="${esc(d.id)}">Edytuj</button><button class="pill small danger" data-action="del-dest" data-id="${esc(d.id)}">Usuń</button></div>
    </article>`;
  }).join('');
}
function offerForm(d) {
  const idx = editingOffers.has(d.id) ? editingOffers.get(d.id) : null;
  const o = idx != null ? d.flights.saved_offers[idx] : prefillOffers.get(d.id) || null;
  return `<form class="form offerForm" data-id="${esc(d.id)}"${idx != null ? ` data-edit="${idx}"` : ''}>
  <label>Wylot<input type="date" name="depart_date" value="${esc(o?.depart_date || '')}" required></label>
  <label>Powrót<input type="date" name="return_date" value="${esc(o?.return_date || '')}" required></label>
  <label>Lotnisko<input name="airport" list="airports" placeholder="KRK" value="${esc(o?.airport || '')}" required></label>
  <label>Linia<input name="airline" placeholder="np. LOT" value="${esc(o?.airline || '')}"></label>
  <label>Przesiadki<input type="number" name="stops" min="0" value="${esc(o ? (o.stops ?? 0) : 0)}"></label>
  <label>Cena/os. (zł)<input type="number" name="price_pln" min="0" step="1" value="${esc(o?.price_pln ?? '')}" required></label>
  <label class="wide"><span>Link do oferty <span class="req">*</span></span><input type="text" inputmode="url" name="link" value="${esc(o?.link || '')}" placeholder="https://www.google.com/travel/flights/…" required></label>
  <label class="wide">Notatka<input name="note" value="${esc(o?.note || '')}"></label>
  <datalist id="airports">${(state.meta.departure_airports || []).map(a => `<option value="${esc(a)}">`).join('')}</datalist>
  <div class="wide row-btns"><button class="pill small primary">${idx != null ? 'Zapisz zmiany' : 'Zapisz lot'}</button><button type="button" class="pill small" data-action="cancel-offer" data-id="${esc(d.id)}">Anuluj</button></div></form>`;
}

/* ---------- modal ---------- */
function field(label, name, val, type = 'text', extra = '') { return `<label>${label}<input type="${type}" name="${name}" value="${esc(val ?? '')}" ${extra}></label>`; }
function openModal(d) {
  const isNew = !d; d = d ? clone(d) : normalize({destinations: [{id: '', name: '', region: ''}]}).destinations[0];
  const c = d.estimated_costs_pln_per_person, f = d.flights, co = d.weather_coords || {};
  const pm = d.priority_months || [];
  const pmSel = (name, val) => `<select name="${name}"><option value="">—</option>${MONTHS_FULL.map((m, i) => `<option value="${i + 1}" ${val === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>`;
  const sel = m => `<label>${MONTHS[m - 1]}<select name="m${m}">${[['', '—'], ['good', 'dobry'], ['shoulder', 'przejściowy'], ['avoid', 'unikać']].map(o => `<option value="${o[0]}" ${monthStatus(d, m) === (o[0] || 'none') ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
  $('#modalRoot').innerHTML = `<div class="modal-bg"><form class="glass modal form" id="destForm" data-new="${isNew}" data-id="${esc(d.id)}" style="display:block">
  <h2>${isNew ? 'Nowa destynacja' : 'Edytuj: ' + esc(d.name)}</h2><div class="form">
  ${field('Nazwa', 'name', d.name, 'text', 'required')}${field('Region', 'region', d.region, 'text', 'list="regions" required')}
  <label>Status<select name="status">${STATUSES.map(s => `<option ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
  ${field('Miasto (pogoda)', 'city', co.city)}${field('Szerokość geogr.', 'lat', co.lat, 'number', 'step="any"')}${field('Długość geogr.', 'lon', co.lon, 'number', 'step="any"')}
  <label>★ Priorytetowy mies. 1 (skan 1×/dzień)${pmSel('pm1', pm[0])}</label>
  <label>★ Priorytetowy mies. 2 (skan 1×/dzień)${pmSel('pm2', pm[1])}</label>
  <div class="mgrid">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(sel).join('')}</div>
  ${field('Cel lotu (zł)', 'target', f.target_deal_pln, 'number')}${field('Typowa cena (zł)', 'typical', f.typical_price_pln, 'number')}
  ${field('Lotnisko docelowe (IATA)', 'iata', f.destination_iata || DEFAULT_IATA[d.id] || '', 'text', 'placeholder="np. FNC, ICN, NYC"')}
  ${field('Max przesiadek', 'max_stops', f.max_stops, 'number')}${field('Max czas lotu (h)', 'max_dur', f.max_duration_hours, 'number', 'step="any"')}
  <label>Bagaż rejestrowany<select name="bag"><option value="0" ${f.checked_bag_included ? '' : 'selected'}>nie</option><option value="1" ${f.checked_bag_included ? 'selected' : ''}>tak</option></select></label>
  ${field('Trip min (dni)', 'tmin', d.trip_length_days.min, 'number', 'min="1" required')}${field('Trip max (dni)', 'tmax', d.trip_length_days.max, 'number', 'min="1" required')}
  ${field('Dni narzutu podróży (travel_overhead_days)', 'overhead', d.travel_overhead_days, 'number', 'min="0"')}
  ${field('Nocleg / noc (zł)', 'acc', c.accommodation_per_night, 'number')}${field('Transport lokalny razem (zł)', 'trans', c.transport_local_total, 'number')}
  ${field('Jedzenie i atrakcje / dzień (zł)', 'food', c.food_and_activities_per_day, 'number')}${field('Wiza i ubezpieczenie (zł)', 'visa', c.visa_and_insurance, 'number')}
  ${field('Budżet max / os. (zł)', 'budget', d.max_total_budget_pln_per_person, 'number')}${field('Waluta lokalna', 'cur', d.local_currency)}
  <label class="wide">Święta do unikania (jedno na linię: Nazwa | okno)<textarea name="hol" rows="3">${esc(d.avoid_holidays.map(h => h.name + ' | ' + h.approx_window).join('\n'))}</textarea></label>
  <label class="wide">Notatki<textarea name="notes" rows="3">${esc(d.notes)}</textarea></label></div>
  <datalist id="regions">${[...new Set(state.destinations.map(x => x.region))].map(r => `<option value="${esc(r)}">`).join('')}</datalist>
  <div class="modal-foot"><button type="button" class="pill" data-action="close-modal">Anuluj</button><button class="pill primary">Zapisz</button></div></form></div>`;
  $('#destForm input[name=name]').focus();
}
function saveModal(form) {
  const g = n => form.elements[n].value, isNew = form.dataset.new === 'true';
  let d = isNew ? normalize({destinations: [{}]}).destinations[0] : state.destinations.find(x => x.id === form.dataset.id);
  d.name = g('name').trim(); d.region = g('region').trim(); d.status = g('status');
  const lat = num(g('lat')), lon = num(g('lon'));
  d.weather_coords = lat != null && lon != null ? {lat, lon, city: g('city')} : null;
  d.good_months = []; d.shoulder_months = []; d.avoid_months = [];
  for (let m = 1; m <= 12; m++) { const v = g('m' + m); if (v) d[v + '_months'].push(m); }
  const pm = [...new Set([num(g('pm1')), num(g('pm2'))].filter(m => m >= 1 && m <= 12))];
  d.priority_months = pm.length ? pm : d.good_months.slice(0, 2);
  Object.assign(d.flights, {destination_iata: g('iata').trim().toUpperCase(), target_deal_pln: num(g('target')), typical_price_pln: num(g('typical')), max_stops: num(g('max_stops')), max_duration_hours: num(g('max_dur')), checked_bag_included: g('bag') === '1'});
  d.trip_length_days = {min: num(g('tmin')), max: Math.max(num(g('tmin')), num(g('tmax')))};
  d.travel_overhead_days = num(g('overhead')) || 0;
  d.estimated_costs_pln_per_person = {accommodation_per_night: num(g('acc')) || 0, transport_local_total: num(g('trans')) || 0, food_and_activities_per_day: num(g('food')) || 0, visa_and_insurance: num(g('visa')) || 0};
  d.max_total_budget_pln_per_person = num(g('budget')); d.local_currency = g('cur');
  d.avoid_holidays = g('hol').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [n, ...r] = l.split('|'); return {name: n.trim(), approx_window: r.join('|').trim()}; });
  d.notes = g('notes');
  if (isNew) { let id = d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'dest'; const base = id; let i = 2; while (state.destinations.some(x => x.id === id)) id = base + '_' + i++; d.id = id; state.destinations.push(d); }
  persist(); $('#modalRoot').innerHTML = ''; renderAll(); toast(isNew ? 'Dodano destynację' : 'Zapisano zmiany');
}

/* ---------- weather ---------- */
async function fetchWeather(d) {
  if (!d.weather_coords) return toast('Brak współrzędnych – uzupełnij w edycji');
  const key = wxKey(d), {lat, lon} = d.weather_coords;
  const years = 3, y = new Date().getFullYear(), r = `${y - years}-01-01`, r2 = `${y - 1}-12-31`;
  openAcc.add(d.id + ':wx');
  wxLoading.add(d.id); renderCards();
  try {
    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${r}&end_date=${r2}&hourly=temperature_2m,precipitation&daily=sunshine_duration,precipitation_sum&timezone=auto`;
    const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status);
    const j = await res.json();
    const ht = j.hourly?.time || [], htemp = j.hourly?.temperature_2m || [], hprec = j.hourly?.precipitation || [];
    const dayMap = {};
    for (let i = 0; i < ht.length; i++) {
      const temp = htemp[i]; if (temp == null) continue;
      const ts = ht[i], day = ts.slice(0, 10), hr = +ts.slice(11, 13), m = +ts.slice(5, 7), pr = hprec[i] || 0;
      const rec = dayMap[day] || (dayMap[day] = {m, dMin: Infinity, dMax: -Infinity, dRainH: 0, nSum: 0, nCnt: 0});
      if (hr >= 7 && hr <= 20) {
        if (temp < rec.dMin) rec.dMin = temp;
        if (temp > rec.dMax) rec.dMax = temp;
        if (pr >= 0.2) rec.dRainH++;
      } else {
        rec.nSum += temp; rec.nCnt++;
      }
    }
    const acc = {};
    Object.values(dayMap).forEach(rec => {
      const a = acc[rec.m] || (acc[rec.m] = {dCnt: 0, dMinSum: 0, dMaxSum: 0, dRainSum: 0, nSum: 0, nCnt: 0, sunSum: 0, sunCnt: 0, rainDays: 0});
      if (rec.dMin < Infinity && rec.dMax > -Infinity) { a.dCnt++; a.dMinSum += rec.dMin; a.dMaxSum += rec.dMax; a.dRainSum += rec.dRainH; }
      a.nSum += rec.nSum; a.nCnt += rec.nCnt;
    });
    const dt = j.daily?.time || [], sun = j.daily?.sunshine_duration || [], dprec = j.daily?.precipitation_sum || [];
    for (let i = 0; i < dt.length; i++) {
      const m = +dt[i].slice(5, 7);
      const a = acc[m] || (acc[m] = {dCnt: 0, dMinSum: 0, dMaxSum: 0, dRainSum: 0, nSum: 0, nCnt: 0, sunSum: 0, sunCnt: 0, rainDays: 0});
      if (sun[i] != null) { a.sunSum += sun[i] / 3600; a.sunCnt++; }
      if ((dprec[i] || 0) >= 1) a.rainDays++;
    }
    const months = {};
    Object.keys(acc).forEach(m => {
      const a = acc[m];
      if (!a.dCnt) return;
      months[m] = {
        dayMin: a.dMinSum / a.dCnt,
        dayMax: a.dMaxSum / a.dCnt,
        nightAvg: a.nCnt ? a.nSum / a.nCnt : a.dMinSum / a.dCnt,
        dayRainHrs: a.dRainSum / a.dCnt,
        sunHrs: a.sunCnt ? a.sunSum / a.sunCnt : 0,
        rainDays: a.rainDays / years
      };
    });
    wxCache[key] = {months, range: `${y - years}–${y - 1}`, city: d.weather_coords.city, at: new Date().toISOString()};
    save(WX_KEY, wxCache); toast('Pobrano szczegółową pogodę dla: ' + d.name);
  } catch (e) {
    const old = wxCache[key];
    if (old && !old.error) { old.stale = true; toast('Brak sieci – pokazuję dane z cache'); }
    else wxCache[key] = {error: 'Nie udało się pobrać pogody (brak połączenia z siecią lub API niedostępne). Spróbuj ponownie później.'};
    if (!navigator.onLine || e) console.warn('Open-Meteo:', e.message);
  }
  wxLoading.delete(d.id); renderCards();
}

/* ---------- share via URL ---------- */
function b64uEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uDecode(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function encodeShare(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof CompressionStream === 'function') {
    const cs = new CompressionStream('gzip');
    const w = cs.writable.getWriter(); w.write(bytes); w.close();
    const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return 'gz.' + b64uEncode(buf);
  }
  return 'raw.' + b64uEncode(bytes);
}
async function decodeShare(token) {
  if (token.startsWith('gz.')) {
    if (typeof DecompressionStream !== 'function') throw new Error('Twoja przeglądarka nie obsługuje dekompresji linku');
    const bytes = b64uDecode(token.slice(3));
    const ds = new DecompressionStream('gzip');
    const w = ds.writable.getWriter(); w.write(bytes); w.close();
    const text = await new Response(ds.readable).text();
    return JSON.parse(text);
  }
  const raw = token.startsWith('raw.') ? token.slice(4) : token;
  return JSON.parse(new TextDecoder().decode(b64uDecode(raw)));
}
const isLocalOrigin = () => location.protocol === 'file:' || ['localhost', '127.0.0.1', '::1'].includes(location.hostname);
function buildBaseUrl(customBase) {
  const cleaned = normalizeUrl(customBase);
  if (cleaned) return cleaned.split('#')[0];
  return location.href.split('#')[0];
}
async function generateShareUrl(includeIcs, customBase) {
  const payload = {v: 1, at: todayISO(), year, state};
  if (includeIcs && icsEvents.length) payload.ics = icsEvents;
  const token = await encodeShare(payload);
  return `${buildBaseUrl(customBase)}#share=${token}`;
}
function buildTextSummary() {
  const lines = [`✈ Planer podróży (stan z ${dpl(state.meta.last_updated || todayISO())})`, ''];
  state.destinations.forEach(d => {
    const offers = d.flights.saved_offers;
    if (!offers.length && d.status !== 'Top 2' && d.status !== 'Zarezerwowane') return;
    lines.push(`• ${d.name} [${d.status}]`);
    offers.forEach(o => {
      const e = evalOffer(d, o);
      lines.push(`  - ${dpl(o.depart_date)} → ${dpl(o.return_date)} (${o.airport || '—'}, ${o.airline || '—'}): ${fmt(o.price_pln)} | całk. ~${fmt(e.total)}/os.${o.link ? ' | ' + o.link : ''}`);
    });
  });
  return lines.length > 2 ? lines.join('\n') : 'Brak zapisanych lotów ani kierunków w Top 2 / Zarezerwowane.';
}
async function copyText(text, okMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else throw new Error('fallback');
    toast(okMsg);
  } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    toast(okMsg);
  }
}
const DEFAULT_PUBLIC_URL = 'https://mordarskifilip-coder.github.io/travel-dashboard/';
async function openShareModal() {
  const local = isLocalOrigin();
  const savedPub = localStorage.getItem(PUB_KEY) || DEFAULT_PUBLIC_URL;
  $('#modalRoot').innerHTML = `<div class="modal-bg"><div class="glass modal share-box">
    <h2>🔗 Udostępnij plan linkiem</h2>
    <div class="small muted">Cały stan (destynacje, statusy, zapisane loty z linkami, notatki i blokady) jest kompresowany bezpośrednio w adresie URL — bez backendu i bez zakładania konta.</div>
    ${local ? `<div class="share-note"><b>Uwaga (tryb lokalny):</b> Otwierasz planer lokalnie (<code>${esc(location.origin || 'file://')}</code>), więc link z tym adresem zadziała tylko na tym komputerze. Aby wysłać link komuś (np. na telefon), wrzuć folder <code>travel-dashboard</code> na darmowy hosting statyczny (np. <b>Netlify Drop</b>: <code>app.netlify.com/drop</code>) i wpisz poniżej swój publiczny adres — albo otwórz opublikowaną stronę i kliknij „Udostępnij link” bezpośrednio tam.</div>
    <label class="small field">Publiczny adres dashboardu (opcjonalnie, zapamiętywany)<input type="text" id="shareBase" value="${esc(savedPub)}" placeholder="https://moj-planer.netlify.app/"></label>` : ''}
    ${icsEvents.length ? `<label class="share-check"><input type="checkbox" id="shareIcs" checked> Dołącz wgrane blokady .ics (${icsEvents.length} wydarzeń)</label>` : ''}
    <label class="small field"><span>Wygenerowany link (<span id="shareLen">…</span>)</span><textarea class="share-url" id="shareUrl" rows="4" readonly></textarea></label>
    <div class="small muted">Odbiorca zobaczy plan w trybie podglądu (bez nadpisywania swoich danych) i będzie mógł zapisać go u siebie jednym kliknięciem.</div>
    <div class="modal-foot" style="flex-wrap:wrap">
      <button type="button" class="pill" data-action="copy-summary">📝 Kopiuj tekst z lotami</button>
      <a class="pill" id="shareOpenBtn" href="#" target="_blank" rel="noopener noreferrer">👁 Otwórz podgląd</a>
      <button type="button" class="pill primary" data-action="copy-share">📋 Kopiuj link</button>
      <button type="button" class="pill" data-action="close-modal">Zamknij</button>
    </div>
  </div></div>`;
  const refresh = async () => {
    const base = $('#shareBase')?.value.trim() || '';
    if ($('#shareBase')) localStorage.setItem(PUB_KEY, base);
    const incIcs = $('#shareIcs') ? $('#shareIcs').checked : false;
    const url = await generateShareUrl(incIcs, base);
    $('#shareUrl').value = url;
    $('#shareLen').textContent = `${url.length.toLocaleString('pl-PL')} znaków`;
    $('#shareOpenBtn').href = url;
  };
  $('#shareBase')?.addEventListener('input', refresh);
  $('#shareIcs')?.addEventListener('change', refresh);
  await refresh();
}
async function tryLoadFromHash() {
  const h = location.hash || '';
  if (!h.startsWith('#share=')) return false;
  try {
    const data = await decodeShare(h.slice(7));
    if (!data?.state || !Array.isArray(data.state.destinations)) throw new Error('Nieprawidłowa struktura danych');
    state = normalize(data.state);
    icsEvents = Array.isArray(data.ics) ? data.ics : load(ICS_KEY, []);
    if (data.year) year = +data.year || year;
    sharedPreview = true; sharedDirty = false; sharedMeta = {at: data.at || state.meta.last_updated};
    return true;
  } catch (err) {
    toast('Nie udało się odczytać udostępnionego linku: ' + err.message);
    return false;
  }
}
function clearShareHash() {
  if (location.hash.startsWith('#share=')) history.replaceState(null, '', location.pathname + location.search);
}

/* ---------- events ---------- */
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-action]'); if (!t) return;
  const a = t.dataset.action, id = t.dataset.id, d = state.destinations.find(x => x.id === id);
  if (a === 'rm-ics' || a === 'rm-manual') ev.preventDefault();
  switch (a) {
    case 'theme': { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(n); break; }
    case 'mtab': setMobileTab(t.dataset.tab); break;
    case 'share': openShareModal(); break;
    case 'copy-share': copyText($('#shareUrl')?.value || '', 'Skopiowano link do schowka'); break;
    case 'copy-summary': copyText(buildTextSummary(), 'Skopiowano podsumowanie lotów z linkami'); break;
    case 'adopt-share':
      sharedPreview = false; sharedDirty = false; sharedMeta = null;
      save(KEY, state); save(ICS_KEY, icsEvents); save(YEAR_KEY, year);
      clearShareHash(); renderAll(); toast('Zapisano udostępniony plan jako Twój'); break;
    case 'exit-share':
      sharedPreview = false; sharedDirty = false; sharedMeta = null;
      clearShareHash();
      icsEvents = load(ICS_KEY, []); year = +load(YEAR_KEY, 2027);
      state = load(KEY, null);
      if (!state) { state = normalize(await loadFile()); save(KEY, state); } else state = normalize(state);
      renderAll(); toast('Przywrócono Twój lokalny plan'); break;
    case 'add-dest': openModal(null); break;
    case 'edit-dest': openModal(d); break;
    case 'close-modal': $('#modalRoot').innerHTML = ''; break;
    case 'del-dest': if (confirm(`Usunąć destynację „${d.name}” wraz z zapisanymi lotami?`)) { state.destinations = state.destinations.filter(x => x !== d); persist(); renderAll(); toast('Usunięto'); } break;
    case 'toggle-offer':
      editingOffers.delete(id); prefillOffers.delete(id);
      openForms.has(id) ? openForms.delete(id) : openForms.add(id);
      renderCards(); break;
    case 'edit-offer':
    case 'add-link':
      prefillOffers.delete(id);
      editingOffers.set(id, +t.dataset.i);
      openForms.add(id);
      renderCards();
      if (a === 'add-link') $(`.offerForm[data-id="${CSS.escape(id)}"] input[name=link]`)?.focus();
      break;
    case 'cancel-offer':
      editingOffers.delete(id); prefillOffers.delete(id); openForms.delete(id); renderCards(); break;
    case 'pick-window': {
      const s = +t.dataset.s, e = +t.dataset.e;
      const len = Math.max(1, (d.trip_length_days?.min || 7) - 1);
      const pref = getSearchPref(d);
      pref.depart = fromDay(s);
      pref.ret = fromDay(Math.min(e, s + len));
      openAcc.add(d.id + ':live');
      renderCards();
      toast(`Ustawiono termin ${dpl(pref.depart)} → ${dpl(pref.ret)} dla: ${d.name}`);
      break;
    }
    case 'copy-agent-check': {
      const p = getSearchPref(d);
      const stopTxt = p.stops === '0' ? 'bezpośredni (0 przesiadek)' : (p.stops ? `max ${p.stops} przesiadki` : 'dowolna liczba przesiadek');
      const cmd = `Sprawdź na żywo w Google Flights loty: ${d.name} (${destIata(d)}) z ${p.airport}, termin ${p.depart} → ${p.ret}, ${stopTxt}, i zapisz najlepszą ofertę z bezpośrednim linkiem w destinations.json oraz data.js.`;
      copyText(cmd, 'Skopiowano zlecenie dla agenta — wklej w czacie, aby odświeżyć ceny na żywo');
      break;
    }
    case 'save-from-live': {
      const p = getSearchPref(d);
      editingOffers.delete(id);
      prefillOffers.set(id, {depart_date: p.depart, return_date: p.ret, airport: p.airport, stops: p.stops === '' ? 0 : +p.stops, link: googleFlightsUrl(d, p)});
      openForms.add(id);
      renderCards();
      $(`.offerForm[data-id="${CSS.escape(id)}"] input[name=price_pln]`)?.focus();
      break;
    }
    case 'rm-offer': if (confirm('Usunąć ten lot?')) { editingOffers.delete(id); d.flights.saved_offers.splice(+t.dataset.i, 1); recalcFlights(d); persist(); renderAll(); } break;
    case 'weather': fetchWeather(d); break;
    case 'rm-ics': icsEvents = icsEvents.filter(e => e.file !== t.dataset.file); if (!sharedPreview) save(ICS_KEY, icsEvents); else sharedDirty = true; renderAll(); break;
    case 'rm-manual': state.meta.blocked_dates_manual.splice(+t.dataset.i, 1); persist(); renderAll(); break;
    case 'export': download('destinations.json', JSON.stringify(state, null, 2)); break;
    case 'reset': if (confirm('Zresetować wszystkie zmiany do oryginalnego pliku destinations.json? (wgrane .ics zostaną zachowane)')) {
      sharedPreview = false; sharedDirty = false; sharedMeta = null; clearShareHash();
      state = normalize(await loadFile()); localStorage.removeItem(KEY); save(KEY, state); renderAll(); toast('Przywrócono dane z pliku'); } break;
  }
});
document.addEventListener('submit', ev => {
  const f = ev.target; ev.preventDefault();
  if (f.id === 'destForm') return saveModal(f);
  if (f.id === 'manualForm') {
    const v = Object.fromEntries(new FormData(f)); if (v.end < v.start) return toast('Data końca przed początkiem');
    state.meta.blocked_dates_manual.push({start: v.start, end: v.end, reason: v.reason || 'Blokada ręczna'}); persist(); renderAll(); return;
  }
  if (f.classList.contains('offerForm')) {
    const v = Object.fromEntries(new FormData(f)); const d = state.destinations.find(x => x.id === f.dataset.id);
    if (v.return_date < v.depart_date) return toast('Powrót nie może być przed wylotem');
    const cleanLink = normalizeUrl(v.link);
    if (!cleanLink) { f.elements.link.focus(); return toast('Podaj poprawny link do oferty (np. https://...)'); }
    const editIdx = f.dataset.edit != null ? +f.dataset.edit : null;
    const prev = editIdx != null ? d.flights.saved_offers[editIdx] : null;
    const item = {id: prev?.id || ('o' + Date.now()), depart_date: v.depart_date, return_date: v.return_date, airport: v.airport.toUpperCase(), airline: v.airline, stops: +v.stops || 0, price_pln: +v.price_pln, link: cleanLink, note: v.note, source: prev?.source || 'manual', added: prev?.added || new Date().toISOString()};
    if (editIdx != null) d.flights.saved_offers[editIdx] = item; else d.flights.saved_offers.push(item);
    recalcFlights(d); d.flights.last_checked = new Date().toISOString();
    editingOffers.delete(d.id); prefillOffers.delete(d.id); openForms.delete(d.id); persist(); renderAll();
    toast(editIdx != null ? 'Zaktualizowano lot' : 'Dodano lot z linkiem');
  }
});
document.addEventListener('change', ev => {
  const el = ev.target.closest('[data-live]'); if (!el) return;
  const d = state.destinations.find(x => x.id === el.dataset.id); if (!d) return;
  const p = getSearchPref(d);
  p[el.dataset.live] = el.value;
  if (el.dataset.live === 'depart' && p.ret < p.depart) p.ret = fromDay(toDay(p.depart) + Math.max(1, (d.trip_length_days?.min || 7) - 1));
  openAcc.add(d.id + ':live');
  renderCards();
});
document.addEventListener('toggle', ev => {
  const det = ev.target;
  if (det?.matches?.('details[data-acc]')) {
    if (det.open) openAcc.add(det.dataset.acc); else openAcc.delete(det.dataset.acc);
  }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modalRoot').innerHTML = ''; });
window.addEventListener('hashchange', async () => { if (await tryLoadFromHash()) { $('#modalRoot').innerHTML = ''; renderAll(); } });
$('#icsInput').addEventListener('change', e => { if (e.target.files.length) handleICS([...e.target.files]); e.target.value = ''; });
$('#importInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.destinations)) throw new Error('Brak tablicy "destinations"');
    sharedPreview = false; sharedDirty = false; sharedMeta = null; clearShareHash();
    state = normalize(j); persist(); renderAll(); toast('Zaimportowano ' + state.destinations.length + ' destynacji'); }
  catch (err) { alert('Nieprawidłowy plik JSON: ' + err.message); }
});
$('#fSearch').addEventListener('input', e => { filters.q = e.target.value; updateFilterDot(); renderMatrix(); renderCards(); });
$('#fStatus').addEventListener('change', e => { filters.status = e.target.value; updateFilterDot(); renderMatrix(); renderCards(); });
$('#fRegion').addEventListener('change', e => { filters.region = e.target.value; updateFilterDot(); renderMatrix(); renderCards(); });
$('#fMonth').addEventListener('change', e => { filters.month = e.target.value; updateFilterDot(); renderMatrix(); renderCards(); });
$('#fYear').addEventListener('change', e => { year = +e.target.value || 2027; if (!sharedPreview) save(YEAR_KEY, year); renderAll(); });
function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.setItem(THEME_KEY, t); $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙'; }
function setMobileTab(tab) {
  document.body.dataset.mobileTab = tab;
  document.querySelectorAll('.dock-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({top: 0, behavior: 'smooth'});
}
function updateFilterDot() {
  const active = !!(filters.q || filters.status || filters.region || filters.month);
  const dot = $('#filterDot'); if (dot) dot.hidden = !active;
}

function mergeFileRadar(localState, fileState) {
  let updated = false;
  if (Array.isArray(fileState.meta?.departure_airports) && JSON.stringify(localState.meta.departure_airports) !== JSON.stringify(fileState.meta.departure_airports)) {
    localState.meta.departure_airports = clone(fileState.meta.departure_airports);
    updated = true;
  }
  (fileState.destinations || []).forEach(fd => {
    const ld = localState.destinations.find(x => x.id === fd.id);
    if (!ld) return;
    // Usuń pozostałości po wcześniejszym teście QA formularza (nigdy nie były realnymi lotami)
    const beforeLen = ld.flights.saved_offers.length;
    ld.flights.saved_offers = ld.flights.saved_offers.filter(o => !(
      (ld.id === 'korea' && o.depart_date === '2027-04-10' && o.return_date === '2027-04-21' && o.price_pln === 2050 && o.airline === 'LOT') ||
      (ld.id === 'madeira' && o.depart_date === '2027-05-10' && o.return_date === '2027-05-16' && o.price_pln === 700 && o.airline === 'Ryanair')
    ));
    if (ld.flights.saved_offers.length !== beforeLen) { recalcFlights(ld); updated = true; }
    if (ld.id === 'madeira' && /\sTEST$/.test(ld.notes || '')) {
      ld.notes = ld.notes.replace(/\sTEST$/, '');
      if (ld.status === 'Top 2') ld.status = 'Obserwuję';
      updated = true;
    }
    if (!ld.flights.destination_iata && fd.flights?.destination_iata) { ld.flights.destination_iata = fd.flights.destination_iata; updated = true; }
    if ((!ld.priority_months || !ld.priority_months.length) && fd.priority_months?.length) { ld.priority_months = clone(fd.priority_months); updated = true; }
    const fDate = fd.flights?.monthly_prices_updated_at || '';
    const lDate = ld.flights?.monthly_prices_updated_at || '';
    if (fDate && fDate !== lDate && fDate >= lDate && fd.flights?.monthly_prices && Object.keys(fd.flights.monthly_prices).length) {
      ld.flights.monthly_prices = clone(fd.flights.monthly_prices);
      ld.flights.monthly_prices_updated_at = fDate;
      updated = true;
    }
    const existingById = new Map(ld.flights.saved_offers.map(o => [o.id, o]));
    (fd.flights?.saved_offers || []).forEach(fo => {
      if (!fo.id) return;
      const ex = existingById.get(fo.id);
      if (!ex) {
        ld.flights.saved_offers.push(clone(fo));
        recalcFlights(ld);
        if (fd.flights.last_checked && (!ld.flights.last_checked || fd.flights.last_checked > ld.flights.last_checked)) {
          ld.flights.last_checked = fd.flights.last_checked;
        }
        updated = true;
      } else if (fo.source && !ex.source) {
        ex.source = fo.source;
        updated = true;
      }
    });
  });
  return updated;
}

(async function init() {
  setTheme(localStorage.getItem(THEME_KEY) || 'light');
  document.body.dataset.mobileTab = 'cards';
  updateFilterDot();
  if (!(await tryLoadFromHash())) {
    const fileData = normalize(await loadFile());
    state = load(KEY, null);
    if (!state) { state = fileData; save(KEY, state); }
    else {
      state = normalize(state);
      if (mergeFileRadar(state, fileData)) { save(KEY, state); setTimeout(() => toast('✈ Zaktualizowano dane lotów z destinations.json'), 300); }
    }
  }
  renderAll();
})();
})();
