(() => {
'use strict';
const KEY = 'traveldash.state.v1', ICS_KEY = 'traveldash.ics.v1', WX_KEY = 'traveldash.weather.v3', THEME_KEY = 'traveldash.theme', YEAR_KEY = 'traveldash.year', PUB_KEY = 'traveldash.publicUrl', COLLAPSED_KEY = 'traveldash.collapsed.v1', TRIP_LEN_KEY = 'traveldash.tripLen.v1';
const TRIP_OPTS = [7, 10, 15, 20];
const MONTHS = ['Sty','Lut','Mar','Kwi','Maj','Cze','Lip','Sie','Wrz','Paź','Lis','Gru'];
const MONTHS_FULL = ['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
const STEMS = ['stycz','lut','mar','kwie','maj','czerw','lip','sierp','wrze','paźdz','listop','grud'];
const EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const STD_DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STATUSES = ['Obserwuję','Top 2','Zarezerwowane','Odpada'];
const STATUS_CLS = {'Obserwuję':'b-info','Top 2':'b-warn','Zarezerwowane':'b-good','Odpada':'b-bad'};
const DEFAULT_IATA = {korea: 'ICN', china: 'PEK', madeira: 'FNC', scotland: 'EDI', usa_nyc: 'NYC', usa_chicago: 'ORD'};
const DEFAULT_PRIO = {korea: [4, 5], china: [5, 10], madeira: [3, 4], scotland: [5, 9], usa_nyc: [4, 5], usa_chicago: [5, 9]};
const DEFAULT_FLAG = {korea: '🇰🇷', china: '🇨🇳', madeira: '🇵🇹', scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', usa_nyc: '🇺🇸', usa_chicago: '🇺🇸'};
const AUTO_FLAG_MAP = {
  korea:'🇰🇷', seul:'🇰🇷', chiny:'🇨🇳', pekin:'🇨🇳', szanghaj:'🇨🇳', japonia:'🇯🇵', tokio:'🇯🇵', osaka:'🇯🇵',
  tajlandia:'🇹🇭', bangkok:'🇹🇭', phuket:'🇹🇭', bali:'🇮🇩', indonezja:'🇮🇩', singapur:'🇸🇬', wietnam:'🇻🇳', hanoi:'🇻🇳',
  tajwan:'🇹🇼', 'sri lanka':'🇱🇰', malediwy:'🇲🇻', dubaj:'🇦🇪', emiraty:'🇦🇪',
  madera:'🇵🇹', funchal:'🇵🇹', portugalia:'🇵🇹', lizbona:'🇵🇹', porto:'🇵🇹', azory:'🇵🇹',
  szkocja:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', edynburg:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', londyn:'🇬🇧', anglia:'🇬🇧', francja:'🇫🇷', paryz:'🇫🇷',
  wlochy:'🇮🇹', rzym:'🇮🇹', mediolan:'🇮🇹', sycylia:'🇮🇹', neapol:'🇮🇹',
  hiszpania:'🇪🇸', barcelona:'🇪🇸', madryt:'🇪🇸', teneryfa:'🇪🇸', majorka:'🇪🇸', malaga:'🇪🇸',
  grecja:'🇬🇷', ateny:'🇬🇷', kreta:'🇬🇷', islandia:'🇮🇸', reykjavik:'🇮🇸', norwegia:'🇳🇴', szwecja:'🇸🇪', dania:'🇩🇰',
  malta:'🇲🇹', cypr:'🇨🇾', chorwacja:'🇭🇷', turcja:'🇹🇷', gruzja:'🇬🇪',
  usa:'🇺🇸', 'nowy jork':'🇺🇸', nyc:'🇺🇸', chicago:'🇺🇸', kalifornia:'🇺🇸', floryda:'🇺🇸',
  kanada:'🇨🇦', toronto:'🇨🇦', meksyk:'🇲🇽', cancun:'🇲🇽', maroko:'🇲🇦', egipt:'🇪🇬', australia:'🇦🇺', 'nowa zelandia':'🇳🇿'
};
function countryCodeToFlag(cc) {
  const s = String(cc || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(s)) return '';
  return String.fromCodePoint(...[...s].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}
// Google Flights multi-airport city Knowledge Graph entities (verified from live tfs= URLs)
const CITY_KG = {
  NYC: [2, '/m/02_286'], LON: [3, '/m/04jpl'], PAR: [3, '/m/05qtj'], TYO: [3, '/m/07dfk'],
  ROM: [3, '/m/06c62'], MIL: [3, '/m/0947l'], SEL: [3, '/m/0hsqf'], BJS: [3, '/m/01914'], CHI: [3, '/m/01_d4']
};
const AUTO_IATA_MAP = {
  seul:'ICN', korea:'ICN', pekin:'PEK', chiny:'PEK', szanghaj:'PVG', tokio:'TYO', japonia:'TYO', osaka:'KIX',
  tajlandia:'BKK', bangkok:'BKK', phuket:'HKT', bali:'DPS', indonezja:'DPS', singapur:'SIN', wietnam:'HAN', hanoi:'HAN',
  tajwan:'TPE', tajpej:'TPE', sri:'CMB', kolombo:'CMB', malediwy:'MLE', dubaj:'DXB', emiraty:'DXB',
  madera:'FNC', funchal:'FNC', edynburg:'EDI', szkocja:'EDI', londyn:'LON', paryz:'PAR', francja:'PAR',
  rzym:'ROM', wlochy:'ROM', mediolan:'MIL', sycylia:'CTA', katania:'CTA', palermo:'PMO', neapol:'NAP',
  lizbona:'LIS', portugalia:'LIS', porto:'OPO', azory:'PDL', barcelona:'BCN', hiszpania:'MAD', madryt:'MAD',
  malaga:'AGP', teneryfa:'TFS', alicante:'ALC', majorka:'PMI', ateny:'ATH', grecja:'ATH', kreta:'HER',
  islandia:'KEF', reykjavik:'KEF', norwegia:'OSL', oslo:'OSL', sztokholm:'ARN', kopenhaga:'CPH', malta:'MLA', cypr:'PFO',
  'nowy jork':'NYC', nyc:'NYC', chicago:'ORD', 'los angeles':'LAX', kalifornia:'LAX', miami:'MIA', floryda:'MIA',
  'san francisco':'SFO', toronto:'YYZ', kanada:'YYZ', meksyk:'CUN', cancun:'CUN', maroko:'RAK', marrakesz:'RAK'
};

const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const fmt = n => n == null ? '—' : Math.round(n).toLocaleString('pl-PL') + ' zł';
const clone = o => JSON.parse(JSON.stringify(o));
const pad = n => String(n).padStart(2, '0');
const toDay = iso => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const fromDay = n => { const d = new Date(n * 864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
const daysInYearMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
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
const slugText = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').trim();

function guessIata(...texts) {
  for (const raw of texts) {
    const t = slugText(raw);
    if (!t) continue;
    for (const [k, code] of Object.entries(AUTO_IATA_MAP)) {
      if (t.includes(k)) return code;
    }
  }
  return '';
}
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

function guessFlag(...texts) {
  for (const raw of texts) {
    const t = slugText(raw);
    if (!t) continue;
    for (const [k, fl] of Object.entries(AUTO_FLAG_MAP)) {
      if (t.includes(k)) return fl;
    }
  }
  return '🌍';
}
const destFlag = d => d.flag || DEFAULT_FLAG[d.id] || guessFlag(d.name, d.weather_coords?.city);

let state = null;
let icsEvents = load(ICS_KEY, []);
let wxCache = load(WX_KEY, {});
let year = +load(YEAR_KEY, 2027);
let tripMaxDays = TRIP_OPTS.includes(+load(TRIP_LEN_KEY, 15)) ? +load(TRIP_LEN_KEY, 15) : 15;
const tripFit = d => {
  const min = d.trip_length_days?.min || 7, max = d.trip_length_days?.max || min;
  const fits = tripMaxDays >= min;
  return {min, max, fits, targetDays: fits ? Math.min(tripMaxDays, max) : min};
};
const collapsedCards = new Set(load(COLLAPSED_KEY, []));
const openForms = new Set(), wxLoading = new Set(), editingOffers = new Map(), searchPrefs = new Map(), prefillOffers = new Map(), openAcc = new Set();
let calPanelOpen = false;
let filters = {q: '', status: '', region: '', month: '', sort: 'default'};
let selectedCell = null; // {id, m}
let sharedPreview = false, sharedDirty = false, sharedMeta = null;

const destIata = d => (d.flights?.destination_iata || DEFAULT_IATA[d.id] || guessIata(d.weather_coords?.city, d.name) || d.weather_coords?.city || d.name || '').trim();

/* ---------- Deterministic Google Flights tfs= Protobuf Builder ---------- */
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
function encodeTfsPlace(tag, code) {
  const c = String(code || '').trim().toUpperCase();
  const ascii = s => [...s].map(ch => ch.charCodeAt(0));
  if (CITY_KG[c]) {
    const [kind, kg] = CITY_KG[c];
    const inner = [0x08, kind, 0x12, kg.length, ...ascii(kg)];
    return [tag, inner.length, ...inner];
  }
  if (/^[A-Z]{3}$/.test(c)) {
    return [tag, 7, 0x08, 0x01, 0x12, 0x03, ...ascii(c)];
  }
  return null;
}
function buildTfsUrl(from, to, depart, ret, stops) {
  const orig1 = encodeTfsPlace(0x6a, from), dest1 = encodeTfsPlace(0x72, to);
  const orig2 = encodeTfsPlace(0x6a, to), dest2 = encodeTfsPlace(0x72, from);
  if (!orig1 || !dest1 || !/^\d{4}-\d{2}-\d{2}$/.test(depart) || !/^\d{4}-\d{2}-\d{2}$/.test(ret)) return null;
  const ascii = s => [...s].map(ch => ch.charCodeAt(0));
  const stopBytes = (stops === '0' || stops === 0) ? [0x28, 0] : (stops === '1' || stops === 1) ? [0x28, 1] : (stops === '2' || stops === 2) ? [0x28, 2] : [];
  const leg1 = [0x12, 10, ...ascii(depart), ...stopBytes, ...orig1, ...dest1];
  const leg2 = [0x12, 10, ...ascii(ret), ...stopBytes, ...orig2, ...dest2];
  const trailer = [0x40, 1, 0x48, 1, 0x70, 1, 0x82, 1, 11, 0x08, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 1, 0x98, 1, 1];
  const buf = new Uint8Array([0x08, 0x1c, 0x10, 0x02, 0x1a, leg1.length, ...leg1, 0x1a, leg2.length, ...leg2, ...trailer]);
  return `https://www.google.com/travel/flights/search?tfs=${b64uEncode(buf)}&tfu=EgYIABAAGAA&hl=pl&curr=PLN`;
}
function sampleDatesForMonth(d, m) {
  const len = Math.max(1, tripFit(d).targetDays - 1);
  const mStart = Math.max(toDay(`${year}-${pad(m)}-01`), toDay(todayISO()) + 1);
  const mEnd = toDay(`${year}-${pad(m)}-${pad(daysInYearMonth(year, m))}`);
  const bset = state ? blockedSet(allBlocks()) : new Set();
  const hset = holidayHardBlockedSet(d, year);
  for (let s = mStart; s <= mEnd; s++) {
    let ok = true;
    for (let x = s; x <= s + len; x++) { if (bset.has(x) || hset.has(x)) { ok = false; break; } }
    if (ok) return {depart: fromDay(s), ret: fromDay(s + len)};
  }
  const fb = Math.max(toDay(`${year}-${pad(m)}-10`), toDay(todayISO()) + 1);
  return {depart: fromDay(fb), ret: fromDay(fb + len)};
}
function googleFlightsUrl(d, opts = {}) {
  const to = destIata(d);
  const from = (opts.airport || (d.region === 'Europa' ? 'KRK' : 'WAW') || state?.meta?.departure_airports?.[0] || 'KRK').toUpperCase();
  const stops = opts.stops !== undefined ? opts.stops : d.flights?.max_stops;
  let dep = opts.depart, ret = opts.ret;
  if ((!dep || !ret) && opts.month) { const sd = sampleDatesForMonth(d, +opts.month); dep = sd.depart; ret = sd.ret; }
  if (dep && ret) {
    const tfs = buildTfsUrl(from, to, dep, ret, stops);
    if (tfs) return tfs;
  }
  const stopPhrase = (stops === '0' || stops === 0) ? ' nonstop' : (stops === '1' || stops === 1) ? ' 1 stop or fewer' : '';
  let q = `Flights to ${to} from ${from}`;
  if (dep && ret) q += ` on ${dep} through ${ret}`;
  else if (opts.month) q += ` in ${EN_MONTHS[opts.month - 1]} ${year}`;
  q += stopPhrase;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&curr=PLN&hl=en`;
}

/* ---------- state ---------- */
function normalize(d) {
  d.meta = d.meta || {}; d.meta.calendars = d.meta.calendars || []; d.meta.blocked_dates_manual = d.meta.blocked_dates_manual || [];
  d.meta.calendar_blocks_synced = d.meta.calendar_blocks_synced || []; d.meta.calendar_synced_at = d.meta.calendar_synced_at || null;
  d.destinations = (d.destinations || []).map(x => {
    x.flag = x.flag || DEFAULT_FLAG[x.id] || guessFlag(x.name, x.weather_coords?.city);
    x.good_months = x.good_months || []; x.shoulder_months = x.shoulder_months || []; x.avoid_months = x.avoid_months || [];
    x.priority_months = Array.isArray(x.priority_months) && x.priority_months.length ? x.priority_months.slice(0, 2) : (DEFAULT_PRIO[x.id] || x.good_months.slice(0, 2));
    x.trip_length_days = x.trip_length_days || {min: 7, max: 10};
    x.travel_overhead_days = x.travel_overhead_days || 0;
    x.flights = Object.assign({destination_iata: DEFAULT_IATA[x.id] || guessIata(x.weather_coords?.city, x.name), target_deal_pln: null, typical_price_pln: null, max_stops: null, max_duration_hours: null, checked_bag_included: false, lowest_seen_pln: null, last_checked: null, monthly_prices_updated_at: null, monthly_prices: {}, saved_offers: []}, x.flights || {});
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

/* ---------- Months & Holidays Intelligence ---------- */
const monthStatus = (d, m) => d.good_months.includes(m) ? 'good' : d.shoulder_months.includes(m) ? 'shoulder' : d.avoid_months.includes(m) ? 'avoid' : 'none';
function holidayMonths(h) {
  const t = (h.approx_window || '').toLowerCase(); const out = [];
  STEMS.forEach((s, i) => { if (new RegExp('(^|[^a-ząćęłńóśźż])' + s).test(t)) out.push(i + 1); });
  return out;
}
// Parses explicit date windows like "1-7 października", "1-5 maja", "koniec maja", "początek września"
function parseHolidayWindow(h, y) {
  const t = (h.approx_window || '').toLowerCase();
  const ms = holidayMonths(h);
  if (!ms.length) return null;
  const m = ms[0], maxD = daysInYearMonth(y, m);
  const rng = t.match(/(\d{1,2})\s*[–-]\s*(\d{1,2})/);
  if (rng) {
    const d1 = Math.max(1, Math.min(maxD, +rng[1])), d2 = Math.max(d1, Math.min(maxD, +rng[2]));
    return {start: `${y}-${pad(m)}-${pad(d1)}`, end: `${y}-${pad(m)}-${pad(d2)}`, exact: true, name: h.name, win: h.approx_window};
  }
  if (ms.length === 1 && !t.includes('ruchom')) {
    if (t.includes('początek') || t.includes('poczatek')) return {start: `${y}-${pad(m)}-01`, end: `${y}-${pad(m)}-07`, exact: true, name: h.name, win: h.approx_window};
    if (t.includes('koniec')) return {start: `${y}-${pad(m)}-${pad(maxD - 6)}`, end: `${y}-${pad(m)}-${pad(maxD)}`, exact: true, name: h.name, win: h.approx_window};
  }
  return {months: ms, exact: false, name: h.name, win: h.approx_window};
}
function holidayHardBlockedSet(d, y) {
  const s = new Set();
  (d.avoid_holidays || []).forEach(h => {
    const pw = parseHolidayWindow(h, y);
    if (pw?.exact) { for (let x = toDay(pw.start); x <= toDay(pw.end); x++) s.add(x); }
  });
  return s;
}

/* ---------- ICS with RRULE & EXDATE expansion ---------- */
function parseICS(text, calMeta) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const evs = []; let cur = null;
  const kws = (calMeta ? calMeta.keywords : state.meta.calendars.flatMap(c => c.keywords || [])).map(k => k.toLowerCase());
  const pd = (val, params = '') => {
    const m = val.trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z?)?$/); if (!m) return null;
    return {date: `${m[1]}-${m[2]}-${m[3]}`, allDay: /VALUE=DATE(?!-)/.test(params) || !m[4], time: m[4] ? `${m[4]}:${m[5]}` : null};
  };
  const winStart = toDay(`${year - 1}-01-01`), winEnd = toDay(`${year + 2}-12-31`);
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') cur = {ex: new Set()};
    else if (ln === 'END:VEVENT') {
      if (cur && cur.s) {
        const s = cur.s, e = cur.e || s;
        let sDay = toDay(s.date), eDay = toDay(e.date);
        if (s.allDay) eDay = Math.max(sDay, eDay - (cur.e ? 1 : 0));
        else if (e.time === '00:00' && eDay > sDay) eDay -= 1;
        const dur = Math.max(0, eDay - sDay);
        const multi = dur > 0, summ = cur.sum || '';
        const kw = kws.some(k => summ.toLowerCase().includes(k));
        if (s.allDay || multi || kw) {
          const reason = s.allDay ? 'całodniowe' : multi ? 'wielodniowe' : 'słowo kluczowe';
          const starts = [sDay];
          if (cur.rrule) {
            const rr = Object.fromEntries(cur.rrule.split(';').map(p => p.split('=')));
            const freq = rr.FREQ, iv = Math.max(1, +(rr.INTERVAL || 1)), maxCnt = +(rr.COUNT || 400);
            const untilP = rr.UNTIL ? pd(rr.UNTIL) : null;
            const untilDay = untilP ? Math.min(winEnd, toDay(untilP.date)) : winEnd;
            let cnt = 1, step = 1;
            while (cnt < maxCnt && step < 1500) {
              let next = null;
              const sd = new Date(sDay * 864e5);
              if (freq === 'DAILY') next = sDay + step * iv;
              else if (freq === 'WEEKLY') next = sDay + step * iv * 7;
              else if (freq === 'MONTHLY') {
                const nd = new Date(Date.UTC(sd.getUTCFullYear(), sd.getUTCMonth() + step * iv, sd.getUTCDate()));
                next = Math.round(nd.getTime() / 864e5);
              } else if (freq === 'YEARLY') {
                const nd = new Date(Date.UTC(sd.getUTCFullYear() + step * iv, sd.getUTCMonth(), sd.getUTCDate()));
                next = Math.round(nd.getTime() / 864e5);
              } else break;
              step++; cnt++;
              if (next > untilDay) break;
              if (next + dur >= winStart) starts.push(next);
            }
          }
          starts.forEach(st => {
            const iso = fromDay(st);
            if (!cur.ex.has(iso)) evs.push({summary: summ, start: iso, end: fromDay(st + dur), reason});
          });
        }
      }
      cur = null;
    } else if (cur) {
      const i = ln.indexOf(':'); if (i < 0) continue;
      const key = ln.slice(0, i), val = ln.slice(i + 1), name = key.split(';')[0];
      if (name === 'DTSTART') cur.s = pd(val, key);
      else if (name === 'DTEND') cur.e = pd(val, key);
      else if (name === 'RRULE') cur.rrule = val.trim();
      else if (name === 'EXDATE') val.split(',').forEach(v => { const p = pd(v, key); if (p) cur.ex.add(p.date); });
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
  const seen = new Set(), b = [];
  const push = item => {
    const k = `${item.start}|${item.end}`;
    if (seen.has(k)) return;
    seen.add(k); b.push(item);
  };
  (state.meta.calendar_blocks_synced || []).forEach(m => push({start: m.start, end: m.end || m.start, reason: m.reason || 'Zajęte (Kalendarz)', source: m.source || 'Google Calendar'}));
  icsEvents.forEach(e => push({start: e.start, end: e.end, reason: e.summary || '(bez tytułu)', source: e.cal}));
  state.meta.blocked_dates_manual.forEach(m => push({start: m.start, end: m.end || m.start, reason: m.reason || 'Blokada', source: 'ręczna'}));
  return b;
}
const overlaps = (a1, a2, bs) => bs.filter(b => toDay(a1) <= toDay(b.end) && toDay(a2) >= toDay(b.start));
function blockedSet(bs) { const s = new Set(); bs.forEach(b => { for (let d = toDay(b.start); d <= toDay(b.end); d++) s.add(d); }); return s; }
function freeWindows(d, bset) {
  const tf = tripFit(d);
  if (!tf.fits) return [];
  const from = Math.max(toDay(`${year}-01-01`), toDay(todayISO()) + 1), to = toDay(`${year}-12-31`);
  const hset = holidayHardBlockedSet(d, year);
  const out = []; let s = null;
  const flush = e => { if (s != null && e - s + 1 >= tf.min) out.push({s, e}); s = null; };
  for (let x = from; x <= to + 1; x++) {
    const ok = x <= to && !bset.has(x) && !hset.has(x) && monthStatus(d, monthOf(fromDay(x))) !== 'avoid';
    if (ok) { if (s == null) s = x; } else flush(x - 1);
  }
  return out;
}
function getSearchPref(d, wins) {
  if (!searchPrefs.has(d.id)) {
    const prioSet = new Set(d.priority_months || []);
    const prioWin = wins?.find(w => prioSet.has(monthOf(fromDay(w.s))));
    const goodWin = prioWin || wins?.find(w => monthStatus(d, monthOf(fromDay(w.s))) === 'good') || wins?.[0];
    const len = Math.max(1, tripFit(d).targetDays - 1);
    const dep = goodWin ? fromDay(goodWin.s) : sampleDatesForMonth(d, d.priority_months?.[0] || d.good_months?.[0] || 5).depart;
    const retDay = goodWin ? Math.min(goodWin.e, goodWin.s + len) : toDay(dep) + len;
    const defAirport = (d.region === 'Europa' ? 'KRK' : 'WAW');
    const airports = state?.meta?.departure_airports || ['KRK', 'KTW', 'RZE', 'WAW'];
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

/* ---------- Offers & Cost Metrics ---------- */
function stayCostForDays(d, days) {
  const c = d.estimated_costs_pln_per_person;
  const nights = Math.max(1, days - 1);
  const real = Math.max(days - (d.travel_overhead_days || 0), 1);
  return {
    stay: c.accommodation_per_night * nights + c.transport_local_total + c.food_and_activities_per_day * real + c.visa_and_insurance,
    real, nights
  };
}
function bestMetrics(d) {
  const f = d.flights, tf = tripFit(d);
  const radarMins = Object.values(f.monthly_prices || {}).map(x => x.min_pln || x.avg_pln).filter(x => x != null);
  const radarMin = radarMins.length ? Math.min(...radarMins) : null;
  if (f.saved_offers.length) {
    const evals = f.saved_offers.map(o => ({o, e: evalOffer(d, o)})).sort((a, b) => a.o.price_pln - b.o.price_pln);
    const fitEval = evals.find(x => x.e.days <= tripMaxDays);
    if (fitEval) {
      return {flightPln: fitEval.o.price_pln, radarMin, totalPln: fitEval.e.total, perDayPln: fitEval.e.perDay, days: fitEval.e.days, real: fitEval.e.real, fromOffer: true};
    }
    // Saved offer is longer than chosen tripMaxDays — estimate cost for targetDays using the cheapest flight price
    const bestFlight = evals[0].o.price_pln;
    const sc = stayCostForDays(d, tf.targetDays);
    const totalPln = bestFlight + sc.stay;
    return {flightPln: bestFlight, radarMin, totalPln, perDayPln: totalPln / sc.real, days: tf.targetDays, real: sc.real, fromOffer: false};
  }
  const sc = stayCostForDays(d, tf.targetDays);
  const estFlight = radarMin ?? f.typical_price_pln;
  const totalPln = estFlight != null ? estFlight + sc.stay : null;
  return {flightPln: radarMin, radarMin, totalPln, perDayPln: totalPln != null ? totalPln / sc.real : null, days: tf.targetDays, real: sc.real, fromOffer: false};
}
function evalOffer(d, o) {
  const f = d.flights, flags = [];
  let tone = 'bad';
  if (f.target_deal_pln != null && o.price_pln <= f.target_deal_pln) tone = 'good';
  else if (f.typical_price_pln != null && o.price_pln <= f.typical_price_pln) tone = 'warn';
  const days = toDay(o.return_date) - toDay(o.depart_date) + 1;
  const sc = stayCostForDays(d, days);
  const total = o.price_pln + sc.stay;
  const m1 = monthOf(o.depart_date), m2 = monthOf(o.return_date);
  const ms = [monthStatus(d, m1), monthStatus(d, m2)];
  const worst = ms.includes('avoid') ? 'avoid' : ms.includes('none') ? 'none' : ms.includes('shoulder') ? 'shoulder' : 'good';
  flags.push({good: ['b-good', '✔ dobry miesiąc'], shoulder: ['b-warn', '~ miesiąc przejściowy'], avoid: ['b-bad', '✖ miesiąc do unikania'], none: ['b-bad', '? miesiąc nieklasyfikowany']}[worst]);

  const col = overlaps(o.depart_date, o.return_date, allBlocks());
  if (col.length) flags.push(['b-danger', '⛔ kolizja: ' + col.map(b => `${b.reason} (${b.source}, ${dpl(b.start)}–${dpl(b.end)})`).join('; ')]);
  else flags.push(['b-good', '✔ wolne w kalendarzu']);

  // Holiday overlap verification (exact & movable)
  const oy = +o.depart_date.slice(0, 4) || year;
  (d.avoid_holidays || []).forEach(h => {
    const pw = parseHolidayWindow(h, oy);
    if (!pw) return;
    if (pw.exact) {
      if (toDay(o.depart_date) <= toDay(pw.end) && toDay(o.return_date) >= toDay(pw.start)) {
        flags.push(['b-danger', `⛔ święto: ${pw.name} (${pw.win})`]);
      }
    } else if (pw.months.includes(m1) || pw.months.includes(m2)) {
      flags.push(['b-warn', `⚠ sprawdź termin: ${pw.name} (${pw.win})`]);
    }
  });

  if (f.max_stops != null && o.stops > f.max_stops) flags.push(['b-warn', `⚠ przesiadki > ${f.max_stops}`]);
  if (days > tripMaxDays) flags.push(['b-danger', `⏳ ${days} dni > filtr (do ${tripMaxDays} dni)`]);
  if (days < d.trip_length_days.min || days > d.trip_length_days.max) flags.push(['b-warn', `⚠ ${days} dni (plan: ${d.trip_length_days.min}–${d.trip_length_days.max})`]);
  if (d.max_total_budget_pln_per_person && total > d.max_total_budget_pln_per_person) flags.push(['b-danger', '⚠ ponad budżet ' + fmt(d.max_total_budget_pln_per_person)]);
  if (f.checked_bag_included && /osobisty|pod fotel|bez bagażu/i.test(o.note || '')) flags.push(['b-warn', '🧳 dolicz bagaż rejestrowany']);
  if (!normalizeUrl(o.link)) flags.push(['b-danger', '⚠ brak linku do oferty']);
  return {tone, days, nights: sc.nights, real: sc.real, total, perDay: total / sc.real, flags};
}
function recalcFlights(d) {
  const p = d.flights.saved_offers.map(o => o.price_pln).filter(x => x != null);
  d.flights.lowest_seen_pln = p.length ? Math.min(...p) : null;
}

/* ---------- Render ---------- */
function renderAll() { renderShareBanner(); renderFilters(); renderCal(); renderMatrix(); renderCards(); $('#subtitle').textContent = `${state.destinations.length} destynacji · wyjazd: do ${tripMaxDays} dni · lotniska: ${(state.meta.departure_airports || []).join(', ')} · akt. ${dpl(state.meta.last_updated || '')}`; }
function renderShareBanner() {
  const el = $('#shareBanner');
  if (!sharedPreview) { el.hidden = true; el.innerHTML = ''; return; }
  const flightsCount = state.destinations.reduce((s, d) => s + d.flights.saved_offers.length, 0);
  el.hidden = false;
  el.innerHTML = `<div><b>👀 Oglądasz udostępniony plan</b> <span class="small muted">· ${state.destinations.length} destynacji · ${flightsCount} zapisanych lotów${sharedMeta?.at ? ' · stan z ' + dpl(sharedMeta.at) : ''}${sharedDirty ? ' · <b>masz niezapisane zmiany w podglądzie</b>' : ''}</span></div>
  <div class="row-btns"><button class="pill small primary" data-action="adopt-share">💾 Zapisz jako mój plan</button><button class="pill small" data-action="exit-share">↩ Wróć do mojego planu</button></div>`;
}
function renderFilters() {
  const keep = {s: $('#fStatus').value, r: $('#fRegion').value, m: $('#fMonth').value, sort: $('#fSort')?.value || filters.sort};
  const regions = [...new Set(state.destinations.map(d => d.region))].filter(Boolean);
  $('#fStatus').innerHTML = '<option value="">Wszystkie</option>' + STATUSES.map(s => `<option>${s}</option>`).join('');
  $('#fRegion').innerHTML = '<option value="">Wszystkie</option>' + regions.map(s => `<option>${esc(s)}</option>`).join('');
  $('#fMonth').innerHTML = '<option value="">Dowolny</option>' + MONTHS_FULL.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
  $('#fStatus').value = keep.s; $('#fRegion').value = keep.r; $('#fMonth').value = keep.m;
  if ($('#fSort')) $('#fSort').value = keep.sort;
  if ($('#fTripLen')) $('#fTripLen').value = String(tripMaxDays);
  $('#fYear').value = year;
}
function visible() {
  const q = filters.q.toLowerCase();
  let arr = state.destinations.filter(d => (!filters.status || d.status === filters.status) && (!filters.region || d.region === filters.region)
    && (!filters.month || monthStatus(d, +filters.month) === 'good' || monthStatus(d, +filters.month) === 'shoulder')
    && (!q || (d.name + ' ' + d.notes + ' ' + d.region + ' ' + destIata(d)).toLowerCase().includes(q)));
  if (filters.sort === 'deal') {
    arr = arr.slice().sort((a, b) => {
      const ma = bestMetrics(a), mb = bestMetrics(b);
      const ra = (ma.flightPln != null && a.flights.target_deal_pln) ? ma.flightPln / a.flights.target_deal_pln : 99;
      const rb = (mb.flightPln != null && b.flights.target_deal_pln) ? mb.flightPln / b.flights.target_deal_pln : 99;
      return ra - rb;
    });
  } else if (filters.sort === 'total') arr = arr.slice().sort((a, b) => (bestMetrics(a).totalPln ?? 1e9) - (bestMetrics(b).totalPln ?? 1e9));
  else if (filters.sort === 'perday') arr = arr.slice().sort((a, b) => (bestMetrics(a).perDayPln ?? 1e9) - (bestMetrics(b).perDayPln ?? 1e9));
  // Keep destinations fitting selected tripMaxDays at the top
  return arr.slice().sort((a, b) => Number(tripFit(b).fits) - Number(tripFit(a).fits));
}
function renderCal() {
  const bs = allBlocks(), cals = state.meta.calendars;
  const byFile = {}; icsEvents.forEach(e => (byFile[e.file] = byFile[e.file] || []).push(e));
  const blockedDays = [...blockedSet(bs)].filter(x => fromDay(x).startsWith(year)).length;
  const gcalSynced = state.meta.calendar_synced_at;
  const gcalCount = (state.meta.calendar_blocks_synced || []).length;
  const isOpen = calPanelOpen || document.body.dataset.mobileTab === 'calendars';
  $('#calPanel').innerHTML = `<details class="cal-acc" id="calDetails"${isOpen ? ' open' : ''}>
    <summary>
      <span>🗓 Kalendarze i blokady</span>
      <span class="wins">
        <span class="badge ${gcalSynced ? 'b-good' : 'b-info'}">📅 Google Calendar: ${gcalSynced ? `${gcalCount} blokad (${dtpl(gcalSynced)})` : 'do podłączenia'}</span>
        <span class="badge b-danger">🔒 ${bs.length} blokad · ${blockedDays} dni w ${year}</span>
      </span>
    </summary>
    <div class="cal-body">
      <div class="cal-grid"><div>
        <b class="small">📅 Synchronizacja Google Calendar</b>
        <div class="small muted" style="margin:4px 0 8px">${gcalSynced
          ? `Zsynchronizowano ${dtpl(gcalSynced)} (${gcalCount} zanonimizowanych przedziałów zajętości).`
          : 'Po zalogowaniu wtyczki Google Calendar w Antigravity agent może sam pobierać zajęte dni z Twojego i współdzielonego kalendarza (bez wysyłania prywatnych nazw wydarzeń na GitHub).'}</div>
        <div class="row-btns" style="margin-bottom:10px">
          <button type="button" class="pill small primary" data-action="copy-gcal-sync">🤖 Synchronizuj Google Calendar</button>
          <button type="button" class="pill small" data-action="trigger-ics">📂 Wgraj .ics</button>
        </div>
        ${(state.meta.calendar_blocks_synced || []).length ? `<div class="small" style="margin-bottom:8px">${state.meta.calendar_blocks_synced.slice(0, 8).map(m => `<div>📅 ${dpl(m.start)} – ${dpl(m.end)} · ${esc(m.reason || 'Zajęte')} <span class="muted">(${esc(m.source || 'Google Calendar')})</span></div>`).join('')}</div>` : ''}
        ${Object.keys(byFile).length ? `<div class="cal-files">${Object.keys(byFile).map(f => `<span class="badge b-info">${esc(f)} · ${byFile[f].length} <a href="#" data-action="rm-ics" data-file="${esc(f)}" title="Usuń plik">✕</a></span>`).join('')}</div>` : ''}
      </div><div>
        <b class="small">Blokady ręczne</b>
        ${state.meta.blocked_dates_manual.map((m, i) => `<div class="small">${dpl(m.start)} – ${dpl(m.end)} · ${esc(m.reason)} <a href="#" data-action="rm-manual" data-i="${i}">✕</a></div>`).join('') || '<div class="small muted">brak</div>'}
        <form class="form" id="manualForm"><label>Od<input type="date" name="start" required></label><label>Do<input type="date" name="end" required></label><label class="wide">Powód<input name="reason" placeholder="np. wesele"></label><button class="pill small primary wide">+ Dodaj blokadę</button></form>
      </div></div>
    </div>
  </details>`;
}
function renderMatrix() {
  const list = visible(), bs = allBlocks(), bset = blockedSet(bs), fm = +filters.month;
  $('#legend').innerHTML = `<span class="badge b-good">🟢 Dobry</span><span class="badge b-warn">🟡 Przejściowy</span><span class="badge b-bad">🔴 Unikać</span><span class="badge b-info">★ priorytet (1×/dzień)</span><span class="badge b-danger">🔒N = blokady (${year})</span><span class="badge b-info">⚠ święto | ◎ wolne okno (do ${tripMaxDays} d)</span>`;
  let h = '<thead><tr><th></th>' + MONTHS.map((m, i) => `<th class="${fm === i + 1 ? 'hl' : ''}">${m}</th>`).join('') + '</tr></thead><tbody>';
  if (!list.length) h += '<tr><td colspan="13" class="empty">Brak destynacji spełniających filtry.</td></tr>';
  list.forEach(d => {
    const tf = tripFit(d), wins = freeWindows(d, bset);
    const winMonths = new Set(); wins.forEach(w => { for (let x = w.s; x <= w.e; x++) winMonths.add(monthOf(fromDay(x))); });
    h += `<tr class="${tf.fits ? '' : 'is-unfit'}"><td class="dn"><span class="flag">${esc(destFlag(d))}</span>${esc(d.name)}${tf.fits ? '' : `<span class="dn-sub">⏳ min. ${tf.min} dni</span>`}</td>`;
    for (let m = 1; m <= 12; m++) {
      const st = monthStatus(d, m); const hol = d.avoid_holidays.filter(x => holidayMonths(x).includes(m));
      const isPrio = (d.priority_months || []).includes(m);
      const isSel = selectedCell && selectedCell.id === d.id && selectedCell.m === m;
      let blocked = 0; for (let x = toDay(`${year}-${pad(m)}-01`); x < toDay(m === 12 ? `${year + 1}-01-01` : `${year}-${pad(m + 1)}-01`); x++) if (bset.has(x)) blocked++;
      const mp = d.flights.monthly_prices?.[String(m)];
      const tip = [`${destFlag(d)} ${d.name} — ${MONTHS_FULL[m - 1]}: ${{good: 'dobry', shoulder: 'przejściowy', avoid: 'unikać', none: 'brak klasyfikacji'}[st]}${isPrio ? ' (★ priorytet 1×/dzień)' : ''}`,
        mp ? `✈ Radar: śr. ${fmt(mp.avg_pln)}${mp.min_pln ? ' (od ' + fmt(mp.min_pln) + ')' : ''}${mp.airport ? ' · ' + mp.airport : ''}${mp.airline ? ' · ' + mp.airline : ''}` : '',
        ...hol.map(x => `⚠ ${x.name} — ${x.approx_window}`), blocked ? `🔒 ${blocked} zablokowanych dni w ${year}` : '', winMonths.has(m) ? '◎ jest wspólne wolne okno' : ''].filter(Boolean).join('\n');
      h += `<td class="m ${st}${isPrio ? ' prio' : ''}${isSel ? ' sel' : ''}" data-action="matrix-cell" data-id="${esc(d.id)}" data-m="${m}" title="${esc(tip)}"><div class="cell-ic">${isPrio ? '<span class="prio-star">★</span>' : ''}${hol.length ? '<span>⚠</span>' : ''}${blocked ? `<span class="lock">🔒${blocked}</span>` : ''}${winMonths.has(m) ? '<span class="free">◎</span>' : ''}</div>${mp?.avg_pln ? `<div class="m-price">~${Math.round(mp.avg_pln)} zł</div>` : ''}</td>`;
    }
    h += '</tr>';
  });
  $('#matrix').innerHTML = h + '</tbody>';
  renderMatrixDetail();
}
function renderMatrixDetail() {
  const box = $('#matrixDetail'); if (!box) return;
  if (!selectedCell) { box.hidden = true; box.innerHTML = ''; return; }
  const d = state.destinations.find(x => x.id === selectedCell.id);
  if (!d) { selectedCell = null; box.hidden = true; return; }
  const m = selectedCell.m, st = monthStatus(d, m), isPrio = (d.priority_months || []).includes(m);
  const mp = d.flights.monthly_prices?.[String(m)];
  const hol = d.avoid_holidays.filter(x => holidayMonths(x).includes(m));
  const mStart = `${year}-${pad(m)}-01`, mEnd = `${year}-${pad(m)}-${pad(daysInYearMonth(year, m))}`;
  const blk = overlaps(mStart, mEnd, allBlocks());
  const wx = wxCache[wxKey(d)]?.months?.[m];
  const url = normalizeUrl(mp?.url) || googleFlightsUrl(d, {month: m, airport: mp?.airport, stops: mp?.stops});
  box.hidden = false;
  box.innerHTML = `<div>
    <b><span class="flag">${esc(destFlag(d))}</span>${esc(d.name)} · ${MONTHS_FULL[m - 1]} ${year}</b>
    <span class="badge ${{good:'b-good',shoulder:'b-warn',avoid:'b-bad',none:'b-info'}[st]}">${{good:'Dobry sezon',shoulder:'Okres przejściowy',avoid:'Unikać',none:'Brak klasyfikacji'}[st]}</span>
    ${isPrio ? '<span class="badge b-info">★ priorytet skanu 1×/dzień</span>' : ''}
    <div class="small muted" style="margin-top:4px">
      ${mp ? `✈ Radar cen: śr. <b>${fmt(mp.avg_pln)}</b>${mp.min_pln ? `, najtaniej od <b>${fmt(mp.min_pln)}</b>` : ''} (${esc(mp.airport || 'PL')} · ${esc(mp.airline || 'różne linie')})` : '✈ Brak skanu radaru dla tego miesiąca'}
      ${wx ? ` · 🌤 Dzień <b>${wx.dayMin.toFixed(1)}°/${wx.dayMax.toFixed(1)}°C</b>, noc ${wx.nightAvg.toFixed(1)}°C, 🌧 ${wx.dayRainHrs.toFixed(1)} h/d (${Math.round(wx.rainDays)} dni/m), ☀ ${wx.sunHrs.toFixed(1)} h/d` : ''}
      ${hol.length ? ` · ⚠ Święta: <b>${esc(hol.map(h => `${h.name} (${h.approx_window})`).join('; '))}</b>` : ''}
      ${blk.length ? ` · 🔒 Blokady: <b>${esc(blk.map(b => `${b.reason} ${dpl(b.start)}–${dpl(b.end)}`).join('; '))}</b>` : ''}
    </div>
  </div>
  <div class="row-btns">
    <a class="pill small primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">✈ Loty w ${MONTHS[m - 1]} (Google Flights) ↗</a>
    <button type="button" class="pill small" data-action="close-matrix-detail">✕</button>
  </div>`;
}
function stripHTML(d) { return '<div class="strip">' + MONTHS.map((m, i) => `<span class="${monthStatus(d, i + 1)}${(d.priority_months || []).includes(i + 1) ? ' prio' : ''}" title="${MONTHS_FULL[i]}">${m}</span>`).join('') + '</div>'; }
function weatherHTML(d) {
  if (wxLoading.has(d.id)) return '<div class="small muted">⏳ Pobieranie godzinowych danych z Open-Meteo (2022–2026: dzień/noc/deszcz/słońce)…</div>';
  const w = wxCache[wxKey(d)];
  if (!w) return `<div class="wx-head"><span class="small muted">Brak danych pogodowych w cache.</span><button type="button" class="pill small" data-action="weather" data-id="${esc(d.id)}">🌦 Pobierz pogodę</button></div>`;
  if (w.error) return `<div class="wx-head"><span class="badge b-danger">${esc(w.error)}</span><button type="button" class="pill small" data-action="weather" data-id="${esc(d.id)}">↻ Spróbuj ponownie</button></div>`;
  const prio = new Set(d.priority_months || []);
  const targetMonths = [...new Set([...(d.good_months || []), ...(d.shoulder_months || [])])].sort((a, b) => a - b).filter(m => w.months[m]);
  return `<div class="wx-head"><span class="small muted">Średnie <b>${esc(w.range)}</b> (z 2026) · ${esc(w.city || '')}${w.elev != null ? ` (${Math.round(w.elev)} m n.p.m.)` : ''}</span><button type="button" class="pill small" data-action="weather" data-id="${esc(d.id)}" title="Odśwież z Open-Meteo">↻ Odśwież</button></div>
  <div class="wx-wrap"><table class="wx-table"><thead><tr><th>Mies.</th><th>Dzień min / max</th><th>Noc śr.</th><th>Deszcz w dzień</th><th>Słońce</th></tr></thead><tbody>${targetMonths.map(m => {
    const x = w.months[m], st = monthStatus(d, m);
    const dot = st === 'good' ? '🟢' : '🟡';
    return `<tr class="${prio.has(m) ? 'is-prio' : ''}"><td><b>${prio.has(m) ? '★ ' : dot + ' '}${MONTHS[m - 1]}</b></td><td>${x.dayMin.toFixed(1)}° / <b>${x.dayMax.toFixed(1)}°C</b></td><td>${x.nightAvg.toFixed(1)}°C</td><td>🌧 ${x.dayRainHrs.toFixed(1)} h/d <span class="muted">(${Math.round(x.rainDays)} dni/m)</span></td><td>☀ ${x.sunHrs.toFixed(1)} h/d</td></tr>`;
  }).join('')}</tbody></table><div class="small muted" style="margin-top:6px">Dzień 07–20, noc 21–06 · godz. deszczowa ≥ 0,5 mm/h · dzień deszczowy ≥ 1 mm · pobrano ${dtpl(w.at)}${w.stale ? ' (cache offline)' : ''}</div></div>`;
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
  const airports = [...new Set([...(state.meta.departure_airports || ['KRK', 'KTW', 'RZE', 'WAW']), p.airport].filter(Boolean))];
  const gfUrl = googleFlightsUrl(d, p);
  return `<div class="wins">${wins.slice(0, 6).map(w => { const len = w.e - w.s + 1; const m = monthStatus(d, monthOf(fromDay(w.s))); return `<button type="button" class="badge win-btn ${m === 'good' ? 'b-good' : 'b-warn'}" data-action="pick-window" data-id="${esc(d.id)}" data-s="${w.s}" data-e="${w.e}" title="Wstaw ten termin poniżej (z pominięciem blokad i stałych świąt)">${dpl(fromDay(w.s))} – ${dpl(fromDay(w.e))} · ${len} d</button>`; }).join('') || '<span class="small muted">Brak wolnych okien</span>'}${wins.length > 6 ? `<span class="small muted">+${wins.length - 6} więcej</span>` : ''}</div>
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
  const titleEl = $('#cardsTitle'), toggleBtn = $('#toggleAllBtn');
  if (titleEl) titleEl.textContent = `Kierunki (${list.length})`;
  const mostlyMin = list.length > 0 && list.filter(d => collapsedCards.has(d.id)).length >= Math.ceil(list.length / 2);
  if (toggleBtn) toggleBtn.textContent = mostlyMin ? '↕ Rozwiń wszystkie' : '↕ Zwiń wszystkie';
  if (!list.length) { $('#cards').innerHTML = '<div class="glass empty" style="grid-column:1/-1">Brak destynacji. Dodaj nową lub zmień filtry.</div>'; return; }
  $('#cards').innerHTML = list.map(d => {
    const f = d.flights, tf = tripFit(d), wins = freeWindows(d, bset), bm = bestMetrics(d);
    const fl = destFlag(d), isMin = collapsedCards.has(d.id);
    const unfitBadge = tf.fits ? '' : `<span class="badge b-danger">⏳ Za krótki wyjazd (min. ${tf.min} dni · wybrano: do ${tripMaxDays})</span>`;
    const prioLabel = (d.priority_months || []).map(m => MONTHS[m - 1]).join(', ') || '—';
    const wxOpen = openAcc.has(d.id + ':wx');
    const liveOpen = openAcc.has(d.id + ':live');
    let dealHint = `cel ≤ ${fmt(f.target_deal_pln)}`;
    if (bm.flightPln != null && f.target_deal_pln) {
      const diffPct = Math.round(((bm.flightPln - f.target_deal_pln) / f.target_deal_pln) * 100);
      dealHint = diffPct <= 0 ? `✔ w celu (≤ ${fmt(f.target_deal_pln)})` : `+${diffPct}% nad celem ${fmt(f.target_deal_pln)}`;
    }
    if (bm.radarMin != null && bm.flightPln != null && bm.radarMin < bm.flightPln) dealHint += ` · radar od ${fmt(bm.radarMin)}`;
    const budgetSub = d.max_total_budget_pln_per_person
      ? `${bm.days} d · ${bm.totalPln && bm.totalPln > d.max_total_budget_pln_per_person ? '⚠ ponad ' : 'limit '}${fmt(d.max_total_budget_pln_per_person)} · ${bm.perDayPln ? fmt(bm.perDayPln) + '/d' : ''}`
      : (bm.perDayPln ? `${bm.days} d · ${fmt(bm.perDayPln)} / dzień` : '—');
    const wx = wxCache[wxKey(d)];
    const prioWx = wx && !wx.error && d.priority_months?.[0] && wx.months?.[d.priority_months[0]]
      ? `${MONTHS[d.priority_months[0] - 1]}: ${wx.months[d.priority_months[0]].dayMax.toFixed(0)}°C, ☀ ${wx.months[d.priority_months[0]].sunHrs.toFixed(0)}h`
      : `narzut podróży: ${d.travel_overhead_days} d`;
    const headHTML = `<div class="card-head">
      <button type="button" class="card-title-btn" data-action="toggle-min" data-id="${esc(d.id)}" title="${isMin ? 'Rozwiń kierunek' : 'Zwiń kierunek'}">
        <div><h3><span class="flag">${esc(fl)}</span>${esc(d.name)}</h3><span class="muted small">${esc(d.region)} · ${d.weather_coords ? esc(d.weather_coords.city || '') : ''}${destIata(d) ? ' · ' + esc(destIata(d)) : ''} · ${d.trip_length_days.min}–${d.trip_length_days.max} dni</span></div>
      </button>
      <div class="card-head-right">
        <select class="status-sel ${STATUS_CLS[d.status] || 'b-info'}" data-status-id="${esc(d.id)}" aria-label="Status kierunku">${STATUSES.map(s => `<option value="${esc(s)}" ${s === d.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
        <button type="button" class="pill small min-btn" data-action="toggle-min" data-id="${esc(d.id)}" aria-label="${isMin ? 'Rozwiń' : 'Zwiń'}" title="${isMin ? 'Rozwiń' : 'Zwiń'}">${isMin ? '▸' : '▾'}</button>
      </div>
    </div>`;
    if (isMin) {
      return `<article class="glass card is-min${tf.fits ? '' : ' is-unfit'}" data-id="${esc(d.id)}">
      ${headHTML}
      <div class="min-summary">
        ${unfitBadge}
        <span class="badge ${priceTone(d, bm.flightPln)}">✈ ${fmt(bm.flightPln)}</span>
        <span class="badge b-info">całość ${fmt(bm.totalPln)} (${bm.days} d)</span>
        <span class="badge b-info">★ ${esc(prioLabel)}</span>
        ${wx && !wx.error && d.priority_months?.[0] && wx.months?.[d.priority_months[0]] ? `<span class="badge b-info">🌤 ${esc(prioWx)}</span>` : ''}
      </div>
      </article>`;
    }
    return `<article class="glass card${tf.fits ? '' : ' is-unfit'}" data-id="${esc(d.id)}">
    ${headHTML}
    ${unfitBadge ? `<div>${unfitBadge}</div>` : ''}
    <div class="kpi-grid">
      <div class="kpi"><span class="kpi-lbl">Najlepszy lot</span><span class="kpi-val">${fmt(bm.flightPln)}</span><span class="kpi-sub">${esc(dealHint)}</span></div>
      <div class="kpi"><span class="kpi-lbl">Szac. całość / os.</span><span class="kpi-val">${fmt(bm.totalPln)}</span><span class="kpi-sub">${esc(budgetSub)}</span></div>
      <div class="kpi"><span class="kpi-lbl">2 najlepsze mies.</span><span class="kpi-val">★ ${esc(prioLabel)}</span><span class="kpi-sub">${esc(prioWx)}</span></div>
    </div>
    <div class="sec"><h4>✈ Zapisane loty (${f.saved_offers.length})</h4>${f.saved_offers.map((o, i) => offerHTML(d, o, i)).join('') || '<div class="small muted">Brak zapisanych lotów.</div>'}
      <button class="pill small" data-action="toggle-offer" data-id="${esc(d.id)}">+ Dodaj lot ręcznie</button>
      ${openForms.has(d.id) ? offerForm(d) : ''}</div>
    ${monthlyRadarHTML(d)}
    <details class="acc" data-acc="${esc(d.id)}:live"${liveOpen ? ' open' : ''}>
      <summary>🔍 Sprawdź dokładny termin i wolne okna (${wins.length})</summary>
      <div class="acc-body">${liveSearchHTML(d, wins)}</div>
    </details>
    <details class="acc" data-acc="${esc(d.id)}:wx"${wxOpen ? ' open' : ''}>
      <summary>🌤 Pogoda (2022–2026), notatki, święta i sezon</summary>
      <div class="acc-body">
        ${stripHTML(d)}
        ${d.avoid_holidays.length ? `<div class="wins">${d.avoid_holidays.map(h => `<span class="badge b-warn" title="${esc(h.approx_window)}">⚠ ${esc(h.name)} (${esc(h.approx_window)})</span>`).join('')}</div>` : ''}
        ${d.notes ? `<div class="small muted">${esc(d.notes)}</div>` : ''}
        <div class="weather">${weatherHTML(d)}</div>
      </div>
    </details>
    <div class="row-btns"><button class="pill small" data-action="edit-dest" data-id="${esc(d.id)}">Edytuj kierunek</button><button class="pill small danger" data-action="del-dest" data-id="${esc(d.id)}">Usuń</button></div>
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

/* ---------- Modal with Auto-Geocoding & Auto-IATA ---------- */
async function geocodePlace(query) {
  const q = String(query || '').trim();
  if (!q) return null;
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=pl&format=json`);
  if (!res.ok) return null;
  const j = await res.json();
  return j.results?.[0] || null;
}
function field(label, name, val, type = 'text', extra = '') { return `<label>${label}<input type="${type}" name="${name}" value="${esc(val ?? '')}" ${extra}></label>`; }
function openModal(d) {
  const isNew = !d; d = d ? clone(d) : normalize({destinations: [{id: '', name: '', region: ''}]}).destinations[0];
  const c = d.estimated_costs_pln_per_person, f = d.flights, co = d.weather_coords || {};
  const pm = d.priority_months || [];
  const pmSel = (name, val) => `<select name="${name}"><option value="">—</option>${MONTHS_FULL.map((m, i) => `<option value="${i + 1}" ${val === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>`;
  const sel = m => `<label>${MONTHS[m - 1]}<select name="m${m}">${[['', '—'], ['good', 'dobry'], ['shoulder', 'przejściowy'], ['avoid', 'unikać']].map(o => `<option value="${o[0]}" ${monthStatus(d, m) === (o[0] || 'none') ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
  $('#modalRoot').innerHTML = `<div class="modal-bg"><form class="glass modal form" id="destForm" data-new="${isNew}" data-id="${esc(d.id)}" style="display:block">
  <h2>${isNew ? 'Nowa destynacja' : `${esc(destFlag(d))} Edytuj: ` + esc(d.name)}</h2><div class="form">
  ${field('Nazwa', 'name', d.name, 'text', 'required placeholder="np. Japonia – Tokio"')}${field('Flaga (auto)', 'flag', d.flag || '', 'text', 'placeholder="auto, np. 🇯🇵"')}
  ${field('Region', 'region', d.region, 'text', 'list="regions" required placeholder="np. Azja"')}
  <label>Status<select name="status">${STATUSES.map(s => `<option ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
  ${field('Miasto (do pogody)', 'city', co.city, 'text', 'placeholder="np. Tokio"')}
  ${field('Szer. geogr. (auto)', 'lat', co.lat, 'number', 'step="any" placeholder="auto"')}
  ${field('Dł. geogr. (auto)', 'lon', co.lon, 'number', 'step="any" placeholder="auto"')}
  <div class="wide row-btns"><button type="button" class="pill small" data-action="auto-geo">📍 Auto-uzupełnij współrzędne, flagę i IATA</button></div>
  <label>★ Priorytetowy mies. 1 (skan 1×/dzień)${pmSel('pm1', pm[0])}</label>
  <label>★ Priorytetowy mies. 2 (skan 1×/dzień)${pmSel('pm2', pm[1])}</label>
  <div class="mgrid">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(sel).join('')}</div>
  ${field('Cel lotu (zł)', 'target', f.target_deal_pln, 'number')}${field('Typowa cena (zł)', 'typical', f.typical_price_pln, 'number')}
  ${field('Lotnisko docelowe (IATA)', 'iata', f.destination_iata || DEFAULT_IATA[d.id] || '', 'text', 'placeholder="auto, np. TYO, FNC"')}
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
async function autoFillModalGeo(form, silent = false) {
  const q = (form.elements.city.value || form.elements.name.value || '').split(/[–—,-]/).pop().trim();
  if (!q) { if (!silent) toast('Wpisz najpierw nazwę lub miasto'); return; }
  const guessed = guessIata(form.elements.city.value, form.elements.name.value);
  if (guessed && !form.elements.iata.value.trim()) form.elements.iata.value = guessed;
  const gFlag = guessFlag(form.elements.name.value, form.elements.city.value);
  if (gFlag !== '🌍' && (!form.elements.flag.value.trim() || form.elements.flag.value.trim() === '🌍')) form.elements.flag.value = gFlag;
  try {
    const hit = await geocodePlace(q);
    if (hit) {
      if (!form.elements.city.value.trim()) form.elements.city.value = hit.name;
      form.elements.lat.value = Number(hit.latitude.toFixed(4));
      form.elements.lon.value = Number(hit.longitude.toFixed(4));
      const g2 = guessIata(hit.name, hit.country, form.elements.name.value);
      if (g2 && !form.elements.iata.value.trim()) form.elements.iata.value = g2;
      const ccFlag = countryCodeToFlag(hit.country_code);
      if (ccFlag && (!form.elements.flag.value.trim() || form.elements.flag.value.trim() === '🌍')) form.elements.flag.value = ccFlag;
      if (!silent) toast(`Uzupełniono: ${ccFlag || gFlag} ${hit.name} (${hit.latitude.toFixed(2)}, ${hit.longitude.toFixed(2)})`);
    } else if (!silent) toast('Nie znaleziono współrzędnych dla: ' + q);
  } catch { if (!silent) toast('Brak połączenia z geokoderem Open-Meteo'); }
}
async function saveModal(form) {
  const g = n => form.elements[n].value, isNew = form.dataset.new === 'true';
  if (num(g('lat')) == null || num(g('lon')) == null || !g('iata').trim() || !g('flag').trim() || g('flag').trim() === '🌍') {
    await autoFillModalGeo(form, true);
  }
  let d = isNew ? normalize({destinations: [{}]}).destinations[0] : state.destinations.find(x => x.id === form.dataset.id);
  d.name = g('name').trim(); d.flag = g('flag').trim() || guessFlag(d.name, g('city')); d.region = g('region').trim(); d.status = g('status');
  const lat = num(g('lat')), lon = num(g('lon'));
  d.weather_coords = lat != null && lon != null ? {lat, lon, city: g('city').trim() || d.name} : null;
  d.good_months = []; d.shoulder_months = []; d.avoid_months = [];
  for (let m = 1; m <= 12; m++) { const v = g('m' + m); if (v) d[v + '_months'].push(m); }
  const pm = [...new Set([num(g('pm1')), num(g('pm2'))].filter(m => m >= 1 && m <= 12))];
  d.priority_months = pm.length ? pm : d.good_months.slice(0, 2);
  const iata = g('iata').trim().toUpperCase() || guessIata(g('city'), d.name);
  Object.assign(d.flights, {destination_iata: iata, target_deal_pln: num(g('target')), typical_price_pln: num(g('typical')), max_stops: num(g('max_stops')), max_duration_hours: num(g('max_dur')), checked_bag_included: g('bag') === '1'});
  d.trip_length_days = {min: num(g('tmin')), max: Math.max(num(g('tmin')), num(g('tmax')))};
  d.travel_overhead_days = num(g('overhead')) || 0;
  d.estimated_costs_pln_per_person = {accommodation_per_night: num(g('acc')) || 0, transport_local_total: num(g('trans')) || 0, food_and_activities_per_day: num(g('food')) || 0, visa_and_insurance: num(g('visa')) || 0};
  d.max_total_budget_pln_per_person = num(g('budget')); d.local_currency = g('cur');
  d.avoid_holidays = g('hol').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [n, ...r] = l.split('|'); return {name: n.trim(), approx_window: r.join('|').trim()}; });
  d.notes = g('notes');
  if (isNew) { let id = slugText(d.name).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'dest'; const base = id; let i = 2; while (state.destinations.some(x => x.id === id)) id = base + '_' + i++; d.id = id; state.destinations.push(d); }
  persist(); $('#modalRoot').innerHTML = ''; renderAll();
  if (d.weather_coords && !wxCache[wxKey(d)]) fetchWeather(d, true);
  toast(isNew ? 'Dodano destynację' : 'Zapisano zmiany');
}

/* ---------- Weather (Open-Meteo ERA5 Archive INCLUDING current year up to today - 5d) ---------- */
async function fetchWeather(d, silent = false) {
  if (!d.weather_coords) { if (!silent) toast('Brak współrzędnych – uzupełnij w edycji'); return; }
  const key = wxKey(d), {lat, lon} = d.weather_coords;
  const now = new Date(), curY = now.getFullYear();
  // ERA5 archive lags real-time by 5 days — include all available data of the current year (e.g. 2026)!
  const endDay = toDay(todayISO()) - 5;
  const startY = curY - 4;
  const r = `${startY}-01-01`, r2 = fromDay(endDay);
  const endY = +r2.slice(0, 4);
  if (!silent) openAcc.add(d.id + ':wx');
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
        // >= 0.5 mm/h filters out ERA5 sub-0.5mm model drizzle artifact on coastal/mountain grids
        if (pr >= 0.5) rec.dRainH++;
      } else {
        rec.nSum += temp; rec.nCnt++;
      }
    }
    const acc = {};
    const ensure = m => acc[m] || (acc[m] = {dCnt: 0, dMinSum: 0, dMaxSum: 0, dRainSum: 0, nSum: 0, nCnt: 0, sunSum: 0, sunCnt: 0, rainDaysRaw: 0, obsDays: 0});
    Object.values(dayMap).forEach(rec => {
      const a = ensure(rec.m);
      if (rec.dMin < Infinity && rec.dMax > -Infinity) { a.dCnt++; a.dMinSum += rec.dMin; a.dMaxSum += rec.dMax; a.dRainSum += rec.dRainH; }
      a.nSum += rec.nSum; a.nCnt += rec.nCnt;
    });
    const dt = j.daily?.time || [], sun = j.daily?.sunshine_duration || [], dprec = j.daily?.precipitation_sum || [];
    for (let i = 0; i < dt.length; i++) {
      const m = +dt[i].slice(5, 7), a = ensure(m);
      if (sun[i] != null) { a.sunSum += sun[i] / 3600; a.sunCnt++; }
      if (dprec[i] != null) { a.obsDays++; if (dprec[i] >= 1) a.rainDaysRaw++; }
    }
    const months = {};
    Object.keys(acc).forEach(m => {
      const a = acc[m]; if (!a.dCnt) return;
      months[m] = {
        dayMin: a.dMinSum / a.dCnt,
        dayMax: a.dMaxSum / a.dCnt,
        nightAvg: a.nCnt ? a.nSum / a.nCnt : a.dMinSum / a.dCnt,
        dayRainHrs: a.dRainSum / a.dCnt,
        sunHrs: a.sunCnt ? a.sunSum / a.sunCnt : 0,
        rainDays: a.obsDays ? (a.rainDaysRaw / a.obsDays) * STD_DAYS[+m - 1] : 0
      };
    });
    wxCache[key] = {months, range: `${startY}–${endY}`, until: r2, city: d.weather_coords.city, elev: j.elevation, at: new Date().toISOString()};
    save(WX_KEY, wxCache);
    if (!silent) toast(`Pobrano pogodę (${startY}–${endY}) dla: ${d.name}`);
  } catch (e) {
    const old = wxCache[key];
    if (old && !old.error) { old.stale = true; if (!silent) toast('Brak sieci – pokazuję dane z cache'); }
    else if (!silent) wxCache[key] = {error: 'Nie udało się pobrać pogody (brak połączenia z siecią lub API niedostępne).'};
  }
  wxLoading.delete(d.id); renderAll();
}
async function autoPreloadWeather() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const maxAge = 14 * 864e5;
  for (const d of state.destinations) {
    if (!d.weather_coords) continue;
    const cached = wxCache[wxKey(d)];
    if (cached && !cached.error && cached.at && (Date.now() - new Date(cached.at).getTime() < maxAge)) continue;
    await fetchWeather(d, true);
    await new Promise(r => setTimeout(r, 300));
  }
}

/* ---------- Share via URL ---------- */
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
  const payload = {v: 1, at: todayISO(), year, tripMaxDays, state};
  if (includeIcs && icsEvents.length) payload.ics = icsEvents;
  const token = await encodeShare(payload);
  return `${buildBaseUrl(customBase)}#share=${token}`;
}
function buildTextSummary() {
  const lines = [`✈ Planer podróży (stan z ${dpl(state.meta.last_updated || todayISO())})`, ''];
  state.destinations.forEach(d => {
    const offers = d.flights.saved_offers;
    if (!offers.length && d.status !== 'Top 2' && d.status !== 'Zarezerwowane') return;
    lines.push(`• ${destFlag(d)} ${d.name} [${d.status}]`);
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
function openToolsModal() {
  const gcalSynced = state.meta.calendar_synced_at;
  const gcalCount = (state.meta.calendar_blocks_synced || []).length;
  $('#modalRoot').innerHTML = `<div class="modal-bg"><div class="glass modal share-box">
    <h2>⚙ Dane, kalendarz i kopia zapasowa</h2>
    <div class="tools-grid">
      <div class="tool-tile">
        <b>📅 Google Calendar</b>
        <small>${gcalSynced ? `Ostatnia synchronizacja: ${dtpl(gcalSynced)} (${gcalCount} blokad).` : 'Automatycznie pobiera zajęte dni z Twojego i współdzielonego kalendarza (bez ujawniania tytułów).'}</small>
        <button type="button" class="pill small primary" data-action="copy-gcal-sync">🤖 Synchronizuj przez agenta</button>
      </div>
      <div class="tool-tile">
        <b>📂 Pliki kalendarza .ics</b>
        <small>Wgrane pliki (${icsEvents.length} blokad) zostają wyłącznie w Twojej przeglądarce.</small>
        <button type="button" class="pill small" data-action="trigger-ics">Wgraj pliki .ics</button>
      </div>
      <div class="tool-tile">
        <b>💾 Eksport / Import JSON</b>
        <small>Zapisz kopię wszystkich zmian lub wczytaj plik <code>destinations.json</code>.</small>
        <div class="row-btns">
          <button type="button" class="pill small" data-action="export">Eksportuj JSON</button>
          <button type="button" class="pill small" data-action="trigger-import">Importuj JSON</button>
        </div>
      </div>
      <div class="tool-tile">
        <b>↺ Reset danych lokalnych</b>
        <small>Przywraca stan z pliku <code>destinations.json</code> (czyści lokalne edycje z przeglądarki).</small>
        <button type="button" class="pill small danger" data-action="reset">Resetuj do pliku</button>
      </div>
    </div>
    <div class="modal-foot"><button type="button" class="pill" data-action="close-modal">Zamknij</button></div>
  </div></div>`;
}
async function openShareModal() {
  const local = isLocalOrigin();
  const savedPub = localStorage.getItem(PUB_KEY) || DEFAULT_PUBLIC_URL;
  $('#modalRoot').innerHTML = `<div class="modal-bg"><div class="glass modal share-box">
    <h2>🔗 Udostępnij plan linkiem</h2>
    <div class="small muted">Stały link dla Oli (aktualizowany automatycznie przez codziennego agenta): <a href="${DEFAULT_PUBLIC_URL}" target="_blank" rel="noopener noreferrer" style="color:#fff">${DEFAULT_PUBLIC_URL}</a>. Poniższy link <code>#share=…</code> przesyła dodatkowo Twoje lokalne zmiany i notatki z przeglądarki.</div>
    ${local ? `<label class="small field">Publiczny adres dashboardu<input type="text" id="shareBase" value="${esc(savedPub)}" placeholder="${DEFAULT_PUBLIC_URL}"></label>` : ''}
    ${icsEvents.length ? `<label class="share-check"><input type="checkbox" id="shareIcs" checked> Dołącz wgrane blokady .ics (${icsEvents.length} wydarzeń)</label>` : ''}
    <label class="small field"><span>Wygenerowany link z lokalnym stanem (<span id="shareLen">…</span>)</span><textarea class="share-url" id="shareUrl" rows="3" readonly></textarea></label>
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
    if (TRIP_OPTS.includes(+data.tripMaxDays)) tripMaxDays = +data.tripMaxDays;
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

/* ---------- Events ---------- */
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-action]'); if (!t) return;
  const a = t.dataset.action, id = t.dataset.id, d = state.destinations.find(x => x.id === id);
  if (a === 'rm-ics' || a === 'rm-manual') ev.preventDefault();
  switch (a) {
    case 'theme': { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(n); break; }
    case 'mtab': setMobileTab(t.dataset.tab); break;
    case 'tools': openToolsModal(); break;
    case 'trigger-ics': $('#modalRoot').innerHTML = ''; $('#icsInput').click(); break;
    case 'trigger-import': $('#modalRoot').innerHTML = ''; $('#importInput').click(); break;
    case 'copy-gcal-sync':
      copyText('Zsynchronizuj moje zajęte terminy z Google Calendar (mój kalendarz i współdzielony z Olą) na rok ' + year + ' i zapisz zanonimizowane blokady dat w destinations.json, data.js oraz na GitHub Pages.', 'Skopiowano zlecenie synchronizacji Google Calendar — wklej w czacie');
      break;
    case 'toggle-min': {
      if (collapsedCards.has(id)) collapsedCards.delete(id); else collapsedCards.add(id);
      save(COLLAPSED_KEY, [...collapsedCards]);
      renderCards();
      break;
    }
    case 'toggle-all-cards': {
      const list = visible();
      const mostlyMin = list.length > 0 && list.filter(x => collapsedCards.has(x.id)).length >= Math.ceil(list.length / 2);
      list.forEach(x => mostlyMin ? collapsedCards.delete(x.id) : collapsedCards.add(x.id));
      save(COLLAPSED_KEY, [...collapsedCards]);
      renderCards();
      break;
    }
    case 'matrix-cell': {
      const m = +t.dataset.m;
      selectedCell = (selectedCell && selectedCell.id === id && selectedCell.m === m) ? null : {id, m};
      renderMatrix();
      break;
    }
    case 'close-matrix-detail': selectedCell = null; renderMatrix(); break;
    case 'auto-geo': if ($('#destForm')) await autoFillModalGeo($('#destForm'), false); break;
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
      const len = Math.max(1, tripFit(d).targetDays - 1);
      const pref = getSearchPref(d);
      pref.depart = fromDay(s);
      pref.ret = fromDay(Math.min(e, s + len));
      openAcc.add(d.id + ':live');
      renderCards();
      toast(`Ustawiono termin ${dpl(pref.depart)} → ${dpl(pref.ret)} (${toDay(pref.ret) - toDay(pref.depart) + 1} dni) dla: ${d.name}`);
      break;
    }
    case 'copy-agent-check': {
      const p = getSearchPref(d);
      const stopTxt = p.stops === '0' ? 'bezpośredni (0 przesiadek)' : (p.stops ? `max ${p.stops} przesiadki` : 'dowolna liczba przesiadek');
      const cmd = `Sprawdź na żywo w Google Flights loty: ${d.name} (${destIata(d)}) z ${p.airport}, termin ${p.depart} → ${p.ret} (długość do ${tripMaxDays} dni), ${stopTxt}, i zapisz najlepszą ofertę z bezpośrednim linkiem w destinations.json oraz data.js.`;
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
    case 'weather': fetchWeather(d, false); break;
    case 'rm-ics': icsEvents = icsEvents.filter(e => e.file !== t.dataset.file); if (!sharedPreview) save(ICS_KEY, icsEvents); else sharedDirty = true; renderAll(); break;
    case 'rm-manual': state.meta.blocked_dates_manual.splice(+t.dataset.i, 1); persist(); renderAll(); break;
    case 'export': download('destinations.json', JSON.stringify(state, null, 2)); break;
    case 'reset': if (confirm('Zresetować wszystkie zmiany do oryginalnego pliku destinations.json? (wgrane .ics zostaną zachowane)')) {
      sharedPreview = false; sharedDirty = false; sharedMeta = null; clearShareHash();
      state = normalize(await loadFile()); localStorage.removeItem(KEY); save(KEY, state); renderAll(); toast('Przywrócono dane z pliku'); } break;
  }
});
document.addEventListener('submit', async ev => {
  const f = ev.target; ev.preventDefault();
  if (f.id === 'destForm') return await saveModal(f);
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
    const item = {id: prev?.id || ('o' + Date.now()), depart_date: v.depart_date, return_date: v.return_date, airport: v.airport.toUpperCase(), airline: v.airline, stops: +v.stops || 0, price_pln: +v.price_pln, link: cleanLink, note: v.note, source: prev?.source || 'manual', added: new Date().toISOString()};
    if (editIdx != null) d.flights.saved_offers[editIdx] = item; else d.flights.saved_offers.push(item);
    recalcFlights(d); d.flights.last_checked = new Date().toISOString();
    editingOffers.delete(d.id); prefillOffers.delete(d.id); openForms.delete(d.id); persist(); renderAll();
    toast(editIdx != null ? 'Zaktualizowano lot' : 'Dodano lot z linkiem');
  }
});
document.addEventListener('change', ev => {
  const stSel = ev.target.closest('[data-status-id]');
  if (stSel) {
    const d = state.destinations.find(x => x.id === stSel.dataset.statusId);
    if (d) { d.status = stSel.value; persist(); renderAll(); toast(`${d.name}: status → ${d.status}`); }
    return;
  }
  const el = ev.target.closest('[data-live]'); if (!el) return;
  const d = state.destinations.find(x => x.id === el.dataset.id); if (!d) return;
  const p = getSearchPref(d);
  p[el.dataset.live] = el.value;
  if (el.dataset.live === 'depart' && p.ret < p.depart) p.ret = fromDay(toDay(p.depart) + Math.max(1, tripFit(d).targetDays - 1));
  openAcc.add(d.id + ':live');
  renderCards();
});
document.addEventListener('toggle', ev => {
  const det = ev.target;
  if (det?.id === 'calDetails') { calPanelOpen = det.open; return; }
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
$('#fSort')?.addEventListener('change', e => { filters.sort = e.target.value; renderMatrix(); renderCards(); });
$('#fTripLen')?.addEventListener('change', e => {
  const v = +e.target.value;
  if (!TRIP_OPTS.includes(v)) return;
  tripMaxDays = v; searchPrefs.clear();
  if (!sharedPreview) save(TRIP_LEN_KEY, tripMaxDays);
  renderAll();
  toast(`Ustawiono długość wyjazdu: do ${tripMaxDays} dni`);
});
$('#fYear').addEventListener('change', e => { year = +e.target.value || 2027; searchPrefs.clear(); if (!sharedPreview) save(YEAR_KEY, year); renderAll(); });
function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.setItem(THEME_KEY, t); $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙'; }
function setMobileTab(tab) {
  document.body.dataset.mobileTab = tab;
  document.querySelectorAll('.dock-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  if (tab === 'calendars') renderCal();
  window.scrollTo({top: 0, behavior: 'smooth'});
}
function updateFilterDot() {
  const active = !!(filters.q || filters.status || filters.region || (filters.month && filters.month !== ''));
  const dot = $('#filterDot'); if (dot) dot.hidden = !active;
}

/* ---------- Clean Agent-Scan Sync (replaces stale scans, preserves manual edits) ---------- */
function mergeFileRadar(localState, fileState) {
  let updated = false;
  if (Array.isArray(fileState.meta?.departure_airports) && JSON.stringify(localState.meta.departure_airports) !== JSON.stringify(fileState.meta.departure_airports)) {
    localState.meta.departure_airports = clone(fileState.meta.departure_airports);
    updated = true;
  }
  if (fileState.meta?.calendar_synced_at && fileState.meta.calendar_synced_at !== localState.meta.calendar_synced_at) {
    localState.meta.calendar_synced_at = fileState.meta.calendar_synced_at;
    localState.meta.calendar_blocks_synced = clone(fileState.meta.calendar_blocks_synced || []);
    updated = true;
  }
  (fileState.destinations || []).forEach(fd => {
    const ld = localState.destinations.find(x => x.id === fd.id);
    if (!ld) return;
    if (fd.flag && (!ld.flag || ld.flag === '🌍')) { ld.flag = fd.flag; updated = true; }
    // Strip legacy QA test entries if any remain
    const beforeLen = ld.flights.saved_offers.length;
    ld.flights.saved_offers = ld.flights.saved_offers.filter(o => !(
      (ld.id === 'korea' && o.depart_date === '2027-04-10' && o.return_date === '2027-04-21' && o.price_pln === 2050 && o.airline === 'LOT') ||
      (ld.id === 'madeira' && o.depart_date === '2027-05-10' && o.return_date === '2027-05-16' && o.price_pln === 700 && o.airline === 'Ryanair')
    ));
    if (ld.flights.saved_offers.length !== beforeLen) updated = true;
    if (ld.id === 'madeira' && /\sTEST$/.test(ld.notes || '')) {
      ld.notes = ld.notes.replace(/\sTEST$/, '');
      if (ld.status === 'Top 2') ld.status = 'Obserwuję';
      updated = true;
    }
    if (ld.id === 'madeira' && ld.weather_coords?.lat === 32.6669 && fd.weather_coords) { ld.weather_coords = clone(fd.weather_coords); updated = true; }
    if (!ld.flights.destination_iata && fd.flights?.destination_iata) { ld.flights.destination_iata = fd.flights.destination_iata; updated = true; }
    if ((!ld.priority_months || !ld.priority_months.length) && fd.priority_months?.length) { ld.priority_months = clone(fd.priority_months); updated = true; }

    // Sync monthly_prices radar (merge/overwrite newer scans)
    const fDate = fd.flights?.monthly_prices_updated_at || '';
    const lDate = ld.flights?.monthly_prices_updated_at || '';
    if (fDate && fDate >= lDate && fd.flights?.monthly_prices && Object.keys(fd.flights.monthly_prices).length) {
      const mergedMp = Object.assign({}, ld.flights.monthly_prices || {}, clone(fd.flights.monthly_prices));
      if (JSON.stringify(mergedMp) !== JSON.stringify(ld.flights.monthly_prices) || fDate !== lDate) {
        ld.flights.monthly_prices = mergedMp;
        ld.flights.monthly_prices_updated_at = fDate;
        updated = true;
      }
    }

    // Replace all google_flights scan offers with the current ones from destinations.json while preserving manual user offers
    const isScanOffer = o => o.source === 'google_flights' || String(o.id || '').startsWith('scan_');
    const fileScans = (fd.flights?.saved_offers || []).filter(isScanOffer);
    if (fileScans.length) {
      const localScans = ld.flights.saved_offers.filter(isScanOffer);
      const localManual = ld.flights.saved_offers.filter(o => !isScanOffer(o));
      if (JSON.stringify(localScans) !== JSON.stringify(fileScans)) {
        ld.flights.saved_offers = [...clone(fileScans), ...localManual];
        if (fd.flights.last_checked) ld.flights.last_checked = fd.flights.last_checked;
        updated = true;
      }
    }
    recalcFlights(ld);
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
      if (mergeFileRadar(state, fileData)) { save(KEY, state); setTimeout(() => toast('✈ Zsynchronizowano świeże ceny lotów'), 300); }
    }
  }
  renderAll();
  autoPreloadWeather();
})();
})();
