/* ===== StarHopping - logica applicativa (parte 1: stato, calcoli, strumenti, avvisi, percorsi, stagioni) ===== */
const E = window.Engine, C = window.Catalog;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const R2D = 180 / Math.PI, D2R = Math.PI / 180;
const DEV_TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })();
const APP_VERSION = '1.0.0';

// ---------- Persistenza ----------
const KEY = 'starhopping.v1';
const EYE = { id: 'eye', scope: 'personal', kind: 'eye', name: 'Occhio nudo', ap: 7, mag: 1, fov: 100, builtin: true };
function defaults() {
  return {
    locs: [{ id: 'roma', name: 'Roma', lat: 41.9028, lon: 12.4964, elev: 20, tz: DEV_TZ, nelm: 5.0 }], locId: 'roma',
    set: { minAlt: 10, zenDeg: 5, proxDeg: 2, navRadius: 6, hours: 3, mode: 'now', custom: '', refresh: 5, instFilter: 'any', onlyDark: true, red: false,
      types: {}, sort: 'alt', timeSys: 'local', autoUpd: true, dataUrl: '', notify: true, stopMin: 12, seasonHour: 22, season: 'cur', hopMax: 0, onlyObservable: true, search: '', flt: { con: '', magMin: '', magMax: '', altMin: '', sizeMin: '', sizeMax: '', state: 'all', minLevel: 0, moonMin: '' }, showCom: true, showAst: true, comMag: 12, astMag: 10, seasonInst: '' },
    inst: { personal: [], assocs: [], assoc: [] }, userObjs: [], catUpdates: [], catVersion: C.VERSION, log: {}, current: null, activeInst: 'eye', ui: { open: {} }, snooze: 0, shNotified: {}
  };
}
let S = defaults();
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const p = JSON.parse(raw), d = defaults(), ds = d.set, di = d.inst; S = Object.assign(d, p); S.set = Object.assign(ds, p.set || {}); S.set.flt = Object.assign(defaults().set.flt, (p.set && p.set.flt) || {}); S.inst = Object.assign(di, p.inst || {}); S.ui = Object.assign({ open: {} }, p.ui || {}); } } catch (e) { }
  migrateInst();
}
function migrateInst() { const I = S.inst; I.personal = I.personal || []; I.assoc = I.assoc || []; I.assocs = I.assocs || []; if (!I.assocs.length && (I.assocName || I.assocInfo || I.assoc.length)) I.assocs.push({ id: uid(), name: I.assocName || '', info: I.assocInfo || '' }); I.assoc.forEach((i) => { if (!i.assocId || !I.assocs.some((a) => a.id === i.assocId)) i.assocId = I.assocs[0] ? I.assocs[0].id : (I.assocs.push({ id: 'a0', name: '', info: '' }), 'a0'); }); delete I.assocName; delete I.assocInfo; }
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 150); }
let SMALL = { comets: [], asteroids: [], updated: { c: 0, a: 0 } };
const SMALL_SEED = null;
const DATA_URL_CFG = '{{DATA_URL}}';
function loadSmall() { try { const raw = localStorage.getItem(KEY + '.small'); if (raw) SMALL = Object.assign(SMALL, JSON.parse(raw)); } catch (e) { } if (!SMALL.comets.length && !SMALL.asteroids.length && SMALL_SEED) { try { importSmall(SMALL_SEED); } catch (e) { } } }
function saveSmall() { try { localStorage.setItem(KEY + '.small', JSON.stringify(SMALL)); } catch (e) { return false; } return true; }
const curLoc = () => S.locs.find((l) => l.id === S.locId) || S.locs[0];

// ---------- Oggetti ----------
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9α-ωάέήίόύώ]/g, '');
const SOLAR = E.SOLAR_IDS.map((sid) => ({
  id: E.SOLAR_IT[sid], sid, solar: true, type: sid === 'sun' ? 'SUN' : sid === 'moon' ? 'MOON' : 'PLANET', src: 'cat',
  names: { sun: ['Sun', 'Sol'], moon: ['Moon', 'Luna'], mercury: ['Mercury'], venus: ['Venus', 'Lucifero', 'Espero'], mars: ['Mars'], jupiter: ['Jupiter'], saturn: ['Saturn'], uranus: ['Uranus'], neptune: ['Neptune'] }[sid]
}));
let OBJS = [], OBJ_INDEX = new Map(), OBJ_BY_ID = new Map(), BASE_OBJS = [];
function rebuildObjects() {
  const base = C.build(), map = new Map();
  base.forEach((o) => map.set(norm(o.id), o));
  (S.catUpdates || []).forEach((u) => { const k = norm(u.id); const old = map.get(k); map.set(k, Object.assign({}, old || {}, u, { src: 'upd' })); });
  const list = [...map.values()];
  (S.userObjs || []).forEach((u) => list.push(Object.assign({}, u, { src: 'user' })));
  list.forEach((o) => { if (!o.names) o.names = []; if (!o.size) o.size = [0, 0]; if (!o.con) o.con = guessCon(o.ra, o.dec); });
  BASE_OBJS = [...SOLAR, ...list]; indexObjects(BASE_OBJS);
}
function indexObjects(arr) {
  OBJS = arr; OBJ_INDEX = new Map(); OBJ_BY_ID = new Map();
  OBJS.forEach((o) => { o.key = o.solar ? 's:' + o.sid : (o.src === 'user' ? 'u:' : 'c:') + norm(o.id); OBJ_BY_ID.set(o.key, o); [o.id, ...o.names].forEach((n) => { const k = norm(n); if (k && !OBJ_INDEX.has(k)) OBJ_INDEX.set(k, o); }); });
}
function smallObj(x, kind) { return { id: x.id, names: x.names || [], type: kind === 'c' ? 'COM' : 'MP', solar: true, small: true, kind, sid: 'k' + norm(x.id), src: 'cat', el: x, size: [0, 0] }; }
function selectSmall(jdR) {
  const out = [], ev = E.helio('emb', jdR);
  const add = (list, kind, lim) => list.forEach((x) => { try { const b = E.smallBody(x, jdR, ev); if (b.mag <= lim) out.push({ o: smallObj(x, kind), mag: b.mag }); } catch (e) { } });
  if (S.set.showCom) add(SMALL.comets, 'c', +S.set.comMag);
  if (S.set.showAst) add(SMALL.asteroids, 'a', +S.set.astMag);
  return out.sort((a, b) => a.mag - b.mag).slice(0, 120).map((x) => x.o);
}
function guessCon(ra, dec) { let best = null, bd = 1e9; for (const k in C.CONSTS) { const c = C.CONSTS[k], d = E.sep(ra, dec, c.ra, c.dec); if (d < bd) { bd = d; best = k; } } return best; }
const conName = (a) => (C.CONSTS[a] ? C.CONSTS[a].it : a || '—');
const typeName = (o) => (o.type === 'DS' && o.size && o.size[0] > 0 ? 'Stella doppia' : (C.TYPES[o.type] || o.type));
const isDeep = (o) => !o.solar && !['STAR', 'DS'].includes(o.type);
function conOfRec(r) { const o = r.o; if (o.con) return o.con; if (o.small) return guessCon(r.ra, r.dec); if (o.solar) return E.eclipticConstellation(r.ra, r.dec, SNAP.t); return ''; }
const objName = (o) => o.id + (o.names.length && !o.solar ? ' · ' + o.names.find((n) => !/^(NGC|IC|C|Mel|Cr|HR|BD) ?\d/.test(n)) || '' : '');
function displayTitle(o) { const common = (o.names || []).find((n) => !/^(NGC|IC|C|Mel|Cr|HR|BD|Winnecke)\s?\d/.test(n) && !/^[α-ωΑ-Ω]|^\d+ ?[A-Z]/.test(n)); return { main: o.id, sub: common || '' }; }
function findObject(q) { return OBJ_INDEX.get(norm(q)) || null; }

// ---------- Tempo / formati ----------
const fmtCache = {};
function tf(tz, kind) {
  const k = tz + kind; if (fmtCache[k]) return fmtCache[k];
  const opt = kind === 't' ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : kind === 'd' ? { weekday: 'short', day: 'numeric', month: 'short' } : { year: 'numeric', month: '2-digit', day: '2-digit' };
  try { return (fmtCache[k] = new Intl.DateTimeFormat('it-IT', Object.assign({ timeZone: tz }, opt))); } catch (e) { return (fmtCache[k] = new Intl.DateTimeFormat('it-IT', opt)); }
}
function effTz(loc) { const m = S.set.timeSys; return m === 'utc' ? 'UTC' : m === 'tmec' ? 'Etc/GMT-1' : loc.tz; }
function tzLabel(jd, tz) { if (tz === 'UTC') return 'UTC'; if (tz === 'Etc/GMT-1') return 'TMEC'; try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'short' }).formatToParts(E.dateFromJD(jd)).find((x) => x.type === 'timeZoneName'); return p ? p.value : tz; } catch (e) { return tz; } }
const fmtT = (jd, tz) => tf(tz, 't').format(E.dateFromJD(jd));
const fmtD = (jd, tz) => tf(tz, 'd').format(E.dateFromJD(jd));
function dayShift(jd, jdRef, tz) {
  const a = tf(tz, 'y').formatToParts(E.dateFromJD(jd)), b = tf(tz, 'y').formatToParts(E.dateFromJD(jdRef));
  const g = (p, t) => +p.find((x) => x.type === t).value;
  const da = Date.UTC(g(a, 'year'), g(a, 'month') - 1, g(a, 'day')), db = Date.UTC(g(b, 'year'), g(b, 'month') - 1, g(b, 'day'));
  return Math.round((da - db) / 86400000);
}
function fmtTD(jd, jdRef, tz) { if (jd == null) return '—'; const s = dayShift(jd, jdRef, tz); return fmtT(jd, tz) + (s ? `<sup>${s > 0 ? '+' : '−'}${Math.abs(s)}g</sup>` : ''); }
const f1 = (x, n) => (x == null || isNaN(x) ? '—' : x.toFixed(n == null ? 1 : n));
const fmtMag = (m) => (m == null || isNaN(m) ? '—' : (m > 0 ? '+' : m < 0 ? '−' : '') + Math.abs(m).toFixed(m === 0 ? 0 : 1));
const fmtDeg = (d) => (d < 1 ? Math.round(d * 60) + '′' : d.toFixed(d < 10 ? 1 : 0) + '°');
function toLocalInput(date, tz) { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date).forEach((x) => { p[x.type] = x.value; }); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
function fromLocalInput(s, tz) { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || ''); if (!m) return null; return E.localToDate(+m[1], +m[2], +m[3], +m[4], +m[5], tz); }
function refDate() { if (S.set.mode === 'custom' && S.set.custom) { const d = fromLocalInput(S.set.custom, effTz(curLoc())); if (d) return d; } return new Date(); }

// ---------- Snapshot ----------
let SNAP = null;
const STEP = 10, NS = 145, I0 = 72;
function compute() {
  const loc = curLoc(), tz = effTz(loc), ref = refDate(), jdR = E.jdFromDate(ref), t = E.centuries(jdR);
  const lat = loc.lat, lon = loc.lon, obs = { lat, lon, elev: loc.elev || 0 }, jd0 = jdR - 0.5;
  const jds = new Float64Array(NS), lstR = new Float64Array(NS);
  for (let i = 0; i < NS; i++) { jds[i] = jd0 + i * STEP / 1440; lstR[i] = E.lst(jds[i], lon) * D2R; }
  const sp = Math.sin(lat * D2R), cp = Math.cos(lat * D2R);
  const small = selectSmall(jdR); indexObjects(BASE_OBJS.concat(small));
  const earthV = new Array(NS); for (let i = 0; i < NS; i++) earthV[i] = E.helio('emb', jds[i]);
  const tracks = {};
  const bodies = E.SOLAR_IDS.map((id) => ({ id, fn: (jd) => E.solarBody(id, jd, obs) })).concat(small.map((o) => ({ id: o.sid, fn: (jd, i) => E.smallBody(o.el, jd, i == null ? null : earthV[i]) })));
  bodies.forEach(({ id, fn }) => {
    const ra = new Float64Array(NS), dec = new Float64Array(NS), alt = new Float64Array(NS);
    for (let i = 0; i < NS; i++) { const b = fn(jds[i], i); ra[i] = b.ra; dec[i] = b.dec; alt[i] = E.altaz(b.ra, b.dec, jds[i], lat, lon).alt; }
    tracks[id] = { ra, dec, alt, ref: fn(jdR, null) };
  });
  const sunAlt = tracks.sun.alt, moonT = tracks.moon;
  const hs = Math.round(S.set.hours * 6), wa = Math.max(0, I0 - hs), wb = Math.min(NS - 1, I0 + hs);
  const minAlt = +S.set.minAlt, zenThr = 90 - (+S.set.zenDeg);
  const recs = [];
  for (const o of OBJS) {
    const r = { o, altArr: new Float64Array(NS) };
    if (o.solar) { const tr = tracks[o.sid]; r.tr = tr; r.b = tr.ref; r.ra = tr.ref.ra; r.dec = tr.ref.dec; for (let i = 0; i < NS; i++) r.altArr[i] = tr.alt[i]; r.mag = tr.ref.mag; }
    else {
      const d = E.precess(o.ra, o.dec, t); r.ra = d.ra; r.dec = d.dec; r.mag = o.mag;
      const sd = Math.sin(d.dec * D2R), cd = Math.cos(d.dec * D2R), rr = d.ra * D2R;
      for (let i = 0; i < NS; i++) r.altArr[i] = Math.asin(clamp(sp * sd + cp * cd * Math.cos(lstR[I0] + (lstR[i] - lstR[I0]) - rr), -1, 1)) * R2D;
    }
    const aa = E.altaz(r.ra, r.dec, jdR, lat, lon); r.alt = aa.alt; r.az = aa.az; r.H = aa.H;
    const h0 = o.type === 'SUN' || o.type === 'MOON' ? -0.833 : -0.5667;
    r.ev = E.analyze(r.altArr, jd0, STEP, h0); r.h0 = h0;
    r.circ = r.ev.min > h0; r.never = r.ev.max < h0;
    r.deep = isDeep(o);
    // finestra di osservazione
    const mask = new Float64Array(wb - wa + 1); let best = -1, bestAlt = -99;
    for (let i = wa; i <= wb; i++) { const ok = !(r.deep && S.set.onlyDark && sunAlt[i] > -12); mask[i - wa] = ok ? r.altArr[i] : -90; if (ok && r.altArr[i] > bestAlt) { bestAlt = r.altArr[i]; best = i; } }
    r.winIv = E.intervals(mask, jds[wa], STEP, minAlt);
    r.visible = r.winIv.length > 0; r.best = best >= 0 ? best : I0; r.bestAlt = r.altArr[r.best];
    r.zenIv = E.intervals(r.altArr, jd0, STEP, zenThr); r.maxAlt = r.ev.max; r.zenMin = 90 - r.ev.max;
    r.moonSep = o.sid === 'moon' ? 0 : E.sep(r.ra, r.dec, moonT.ra[I0], moonT.dec[I0]);
    recs.push(r);
  }
  SNAP = { loc, tz, ref, jdR, t, jd0, jds, tracks, sunAlt, moonT, recs, wa, wb, hs, byKey: new Map(recs.map((r) => [r.o.key, r])), at: Date.now() };
  SNAP.sun = tracks.sun.ref; SNAP.moon = tracks.moon.ref; SNAP.sunNow = sunAlt[I0];
  // prossimo buio (Sole < -18)
  const dk = E.intervals(Float64Array.from(sunAlt, (a) => -a), jd0, STEP, 18);
  SNAP.darkIv = dk; SNAP.sunSet = E.analyze(sunAlt, jd0, STEP, -0.833);
  SNAP.alerts = computeAlerts();
  return SNAP;
}
const rec = (o) => SNAP && SNAP.byKey.get(o.key);
function skyPhase(a) { return a > -0.833 ? 'Giorno' : a > -6 ? 'Crepuscolo civile' : a > -12 ? 'Crepuscolo nautico' : a > -18 ? 'Crepuscolo astronomico' : 'Notte'; }

// ---------- Strumenti e valutazione ----------
const allInst = () => [EYE, ...S.inst.personal.map((i) => Object.assign({ scope: 'personal' }, i)), ...S.inst.assoc.map((i) => Object.assign({ scope: 'assoc' }, i))];
const instById = (id) => allInst().find((i) => i.id === id) || EYE;
const activeInst = () => instById(S.activeInst);
function scopeMags(inst) { // oculari -> [{name, M, tfov(deg)}]
  const eps = inst.eps && inst.eps.length ? inst.eps : [{ n: 'Generico 25 mm', fl: 25, afov: 50 }, { n: 'Generico 10 mm', fl: 10, afov: 60 }];
  const b = +inst.barlow > 0 ? +inst.barlow : 1;
  return eps.map((e) => { const M = (inst.fl / e.fl) * b; return { name: e.n, M, tfov: (e.afov || 50) / M, fl: e.fl }; }).sort((a, b) => a.M - b.M);
}
function limMag(A, nelm) { return nelm + 5 * Math.log10(A / 7) - (A > 7 ? 0.6 : 0); }
function sbLim(A, nelm) { return 14.5 + 1.2 * (nelm - 6.5) + 1.3 * Math.log10(A / 7); }
function sbOf(mag, size) { const a = size && size[0] ? size[0] : 0, b = size && size[1] ? size[1] : a; if (!a || a < 1.2) return null; return mag + 2.5 * Math.log10(Math.PI / 4 * a * b); }
function skyLimit(r, idx, nelm, ideal) { // magnitudine limite efficace in quel momento
  if (ideal) return { lim: nelm, moonPen: 0, altPen: 0, twil: 0 };
  const sa = SNAP.sunAlt[idx]; const tw = [[0, -1.5], [-6, 1.0], [-12, 3.5], [-18, nelm]]; let lim = nelm;
  if (sa >= 0) lim = -1.5; else if (sa < -18) lim = nelm; else for (let k = 0; k < 3; k++) { if (sa <= tw[k][0] && sa >= tw[k + 1][0]) { const f = (tw[k][0] - sa) / (tw[k][0] - tw[k + 1][0]); lim = tw[k][1] + f * (tw[k + 1][1] - tw[k][1]); } }
  lim = Math.min(nelm, lim);
  let moonPen = 0; const m = SNAP.moonT, ma = m.alt[idx];
  if (ma > -2 && r.o.sid !== 'moon') { const sep = E.sep(r.ra, r.dec, m.ra[idx], m.dec[idx]), ill = SNAP.moon.illum; moonPen = ill * (0.6 * Math.sin(Math.max(0, ma) * D2R) + 2.2 * Math.max(0, 1 - sep / 90)); }
  const a = r.altArr[idx], altPen = a < 30 ? Math.min(1.5, (30 - Math.max(a, 0)) * 0.04) : 0;
  return { lim: lim - moonPen - altPen, moonPen, altPen, twil: nelm - lim };
}
const LV = ['Non visibile', 'Difficile', 'Possibile', 'Facile'];
function levelOf(margin) { return margin >= 2 ? 3 : margin >= 0.7 ? 2 : margin >= 0 ? 1 : 0; }
function assess(r, inst, idx, ideal) {
  idx = idx == null ? r.best : idx; const o = r.o, loc = SNAP.loc, why = [];
  if (r.never) return { level: 0, why: ['Non sorge alle tue coordinate'], margin: -9, fits: true };
  const sk = skyLimit(r, idx, loc.nelm || 5.5, ideal);
  const A = inst.kind === 'eye' ? 7 : +inst.ap || 7;
  const Mmax = inst.kind === 'scope' ? Math.min(2 * A, Math.max(...scopeMags(inst).map((x) => x.M))) : (inst.kind === 'bino' ? +inst.mag || 1 : 1);
  const nelmE = sk.lim; let margin = 0, ep = null, fits = true, note = '';
  const sizeMax = Math.max(o.size ? o.size[0] : 0, 0), ssize = sizeMax;
  if (o.type === 'SUN') { margin = 3; why.push('Osserva SOLO con filtro solare certificato davanti all’obiettivo (mai a occhio nudo/binocolo senza protezione).'); }
  else if (o.type === 'MOON') { margin = 3; why.push(`Fase ${Math.round(SNAP.moon.illum * 100)}%: terminatore ricco di dettagli.`); }
  else if (o.type === 'COM') { margin = limMag(A, nelmE) - 1.2 - r.mag; why.push(`Cometa: la magnitudine totale (${fmtMag(r.mag)}) è sparsa sulla chioma, quindi è più difficile di una stella di pari luminosità.`); if (inst.kind === 'scope') ep = pickEp(inst, (x) => x.M); }
  else if (o.type === 'MP') { margin = limMag(A, nelmE) - r.mag; why.push('Appare come una stella: si riconosce solo dal moto tra una sera e l’altra o con una cartina.'); }
  else if (o.type === 'PLANET') {
    const b = r.b, m = b.mag; margin = limMag(A, nelmE) - m + (inst.kind === 'eye' ? 0 : 0.5);
    if (o.sid === 'neptune' && A < 70) why.push('Appare come stellina solo con ≥ 70 mm.'); if (o.sid === 'uranus' && inst.kind === 'eye') why.push('Al limite dell’occhio nudo: cerca con binocolo.');
    if (inst.kind !== 'eye') { const diam = b.diam, need = Math.min(2 * A, Math.max(30, 3600 / Math.max(diam, 1))); why.push(`Diametro apparente ${f1(diam, 1)}″; ingrandimento utile ≈ ${Math.round(need)}×.`);
      if (inst.kind === 'scope') { ep = pickEp(inst, (x) => Math.abs(x.M - need) + (x.M > 2 * A ? 999 : 0)); if (o.sid === 'saturn' && A >= 50) why.push('Anelli visibili da ~25×.'); if (o.sid === 'jupiter' && A >= 50) why.push('Bande e lune galileiane a ~40–60×.'); }
      else if (o.sid === 'jupiter') why.push('Con il binocolo: lune galileiane.'); }
  } else if (o.type === 'STAR' || (o.type === 'DS' && !(ssize > 0.1))) {
    const lim = limMag(A, nelmE); margin = lim - o.mag; why.push(`Mag ${fmtMag(o.mag)} vs limite effettivo ${f1(lim)}.`);
    if (o.sep) {
      const res = inst.kind === 'eye' ? 120 : inst.kind === 'bino' ? Math.max(116 / A, 60 / Mmax) : Math.max(116 / A, 60 / Mmax);
      const rr = o.sep / res, mg2 = lim - (o.mag2 || o.mag);
      const mm = Math.min(margin, mg2, (rr - 0.8) * 4);
      why.push(`Separazione ${f1(o.sep, 1)}″ (mag ${fmtMag(o.mag)}+${fmtMag(o.mag2)}) vs risoluzione ≈ ${f1(res, 1)}″.`); margin = mm;
      if (inst.kind === 'scope') { const need = 120 / o.sep; ep = pickEp(inst, (x) => (x.M < need ? 1000 + (need - x.M) : x.M - need)); why.push(`Ingrandimento consigliato ≥ ${Math.round(need)}×.`); }
    }
  } else if (o.type === 'DS') { margin = limMag(A, nelmE) - o.mag - 0.3; }
  else {
    const mag = o.mag, sb = sbOf(mag, o.size), lim = limMag(A, nelmE), sl = sbLim(A, nelmE);
    if (['OC', 'AST', 'SC'].includes(o.type)) { margin = lim + 0.5 - mag; if (sizeMax > 90 && inst.kind !== 'eye') margin -= 0.5; }
    else if (o.type === 'PN') { margin = lim - 0.8 - mag; }
    else if (o.type === 'GC') { margin = lim - 0.4 - mag; if (inst.kind === 'scope' && A >= 100) why.push('Risolvibile in stelle con ≥ 100 mm e cielo buono.'); }
    else { const m1 = lim - 0.8 - mag, m2 = sb != null ? sl - sb : 9; margin = Math.min(m1, m2); if (sb != null) why.push(`Mag. superficiale ${f1(sb)} vs limite ≈ ${f1(sl)}.`); }
    why.push(`Mag integrata ${fmtMag(mag)} vs limite effettivo ${f1(lim)}.`);
    // campo
    if (inst.kind === 'bino') { const fov = (+inst.fov || 5) * 60; fits = !sizeMax || sizeMax <= fov; if (!fits) why.push(`Non entra tutto: ${f1(sizeMax, 0)}′ > campo ${f1(fov, 0)}′.`); else if (sizeMax && sizeMax < 1.5) why.push('Molto piccolo: apparirà quasi stellare.'); }
    else if (inst.kind === 'eye') { if (sizeMax && sizeMax < 3) why.push('Quasi stellare a occhio nudo.'); }
    else {
      const eps = scopeMags(inst), small = sizeMax < 2.5;
      if (small) { const tgt = Math.min(1.3 * A, 250); ep = pickEp(inst, (x) => Math.abs(x.M - tgt) + (x.M > 2 * A ? 999 : 0)); }
      else { const fit = eps.filter((x) => x.tfov * 60 >= 1.3 * sizeMax && x.M <= 2 * A); if (fit.length) { const x = fit[fit.length - 1]; ep = { name: x.name, M: x.M, tfov: x.tfov }; } else { const x = eps[0]; ep = { name: x.name, M: x.M, tfov: x.tfov }; fits = false; why.push(`Non entra tutto nemmeno al minimo ingrandimento: oggetto ${f1(sizeMax, 0)}′ vs campo ${f1(x.tfov * 60, 0)}′.`); } }
    }
  }
  if (sk.moonPen > 0.5) why.push(`Disturbo lunare ≈ −${f1(sk.moonPen)} mag.`);
  if (sk.altPen > 0.3) why.push(`Bassa altezza: −${f1(sk.altPen)} mag per estinzione.`);
  if (sk.twil > 0.3 && r.deep) why.push('Cielo non ancora completamente buio.');
  return { level: levelOf(margin), margin, why, ep, fits, sk };
}
function pickEp(inst, scoreFn) { const eps = scopeMags(inst); let b = null, bs = 1e9; eps.forEach((x) => { const s = scoreFn(x); if (s < bs) { bs = s; b = x; } }); return b ? { name: b.name, M: b.M, tfov: b.tfov } : null; }
const levelCls = ['lv0', 'lv1', 'lv2', 'lv3'];
function quickLevel(o, inst) { if (o.solar) return 3; return assess({ o, never: false, deep: isDeep(o), ra: o.ra, dec: o.dec, b: null }, inst, 0, true); }

// ---------- Avvisi ----------
const notified = new Set();
function computeAlerts() {
  const out = { zen: [], prox: [], moon: null };
  const zd = +S.set.zenDeg, thr = +S.set.proxDeg;
  for (const r of SNAP.recs) {
    if (r.o.type === 'SUN' && r.alt < 0) continue;
    const z = 90 - r.alt;
    if (r.alt > 0 && z <= zd && (r.o.solar || r.o.mag <= 7 || r.o.src === 'user')) out.zen.push({ r, zd: z });
  }
  out.zen.sort((a, b) => a.zd - b.zd);
  // prossimità: ogni corpo mobile (Luna, pianeti) con ogni altro oggetto sopra l'orizzonte
  const mov = SNAP.recs.filter((r) => r.o.solar && r.o.sid !== 'sun' && !(r.o.small && r.mag > 9));
  const wa = Math.max(0, I0 - Math.max(SNAP.hs, 18)), wb = Math.min(NS - 1, I0 + Math.max(SNAP.hs, 18));
  const seen = new Set();
  for (const a of mov) for (const b of SNAP.recs) {
    if (a === b || b.o.sid === 'sun') continue; if (b.o.solar && b.o.key < a.o.key) continue;
    if (!b.o.solar && !(b.o.mag <= 6.5 || b.o.src === 'user')) continue;
    const pk = a.o.key + '|' + b.o.key; if (seen.has(pk)) continue; seen.add(pk);
    let min = 1e9, mi = -1;
    for (let i = wa; i <= wb; i++) {
      if (a.altArr[i] < 0 || b.altArr[i] < 0) continue;
      const rb = b.o.solar ? b.tr.ra[i] : b.ra, db = b.o.solar ? b.tr.dec[i] : b.dec;
      const s = E.sep(a.tr.ra[i], a.tr.dec[i], rb, db); if (s < min) { min = s; mi = i; }
    }
    if (mi >= 0 && min <= thr) {
      const nowSep = E.sep(a.ra, a.dec, b.ra, b.dec), occ = a.o.sid === 'moon' && !b.o.solar && min < 0.6 || a.o.sid === 'moon' && b.o.solar && min < 0.6;
      out.prox.push({ a, b, min, jd: SNAP.jds[mi], now: nowSep, up: a.alt > 0 && b.alt > 0, occ, isNow: nowSep <= thr && a.alt > 0 && b.alt > 0 });
    }
  }
  out.prox.sort((x, y) => (y.isNow - x.isNow) || x.min - y.min);
  const mr = SNAP.recs.find((r) => r.o.sid === 'moon');
  if (mr && mr.alt > 0 && SNAP.moon.illum > 0.6 && SNAP.sunNow < -12) out.moon = { ill: SNAP.moon.illum, alt: mr.alt };
  return out;
}
function notify(title, body) {
  if (!S.set.notify) return;
  try { if (window.AndroidBridge && AndroidBridge.notify) { AndroidBridge.notify(title, body); return; } if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon-192.png' }); if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([120, 60, 120]); } catch (e) { }
}
function fireNotifications() {
  if (!SNAP || S.set.mode !== 'now') return; const al = SNAP.alerts;
  showerAlerts(Date.now()).forEach((x) => { const k = `${x.sh.code}:${x.it.year}:${x.status}`; if (!S.shNotified[k]) { S.shNotified[k] = 1; save(); notify(x.status === 'soon' ? `${x.sh.name} tra ${x.dStart} giorni` : x.status === 'peak' ? `${x.sh.name}: massimo` : `${x.sh.name} in corso`, `ZHR ${x.sh.zhr} · massimo ${new Date(x.it.pk).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' })}`); } });
  al.zen.forEach((z) => { const k = 'z:' + z.r.o.key; if (!notified.has(k)) { notified.add(k); notify('Allo zenit: ' + z.r.o.id, z.zd < 0.5 ? 'È praticamente allo zenit.' : `A ${f1(z.zd)}° dallo zenit.`); } });
  al.prox.filter((p) => p.isNow).forEach((p) => { const k = 'p:' + p.a.o.key + p.b.o.key; if (!notified.has(k)) { notified.add(k); notify(`${p.a.o.id} – ${p.b.o.id}`, `Distanza ${fmtDeg(p.now)}${p.occ ? ' · possibile occultazione' : ''}`); } });
}

// ---------- Sciami meteorici ----------
const DAY = 864e5;
function showerInstance(sh, refMs) {
  const Y = new Date(refMs).getUTCFullYear();
  for (const y of [Y - 1, Y, Y + 1]) {
    const st = Date.UTC(y, sh.start.m - 1, sh.start.d), en = Date.UTC(sh.end.m < sh.start.m ? y + 1 : y, sh.end.m - 1, sh.end.d), pk = Date.UTC(sh.peak.m < sh.start.m ? y + 1 : y, sh.peak.m - 1, sh.peak.d);
    if (en + DAY >= refMs) return { s: st, e: en, pk, year: y };
  }
  return null;
}
function showerStatus(sh, refMs) {
  const it = showerInstance(sh, refMs), dStart = Math.ceil((it.s - refMs) / DAY), dPeak = Math.round((it.pk - refMs) / DAY);
  const status = refMs >= it.s ? (Math.abs(dPeak) <= 1 ? 'peak' : 'active') : dStart <= 14 ? 'soon' : 'future';
  return { sh, it, status, dStart, dPeak };
}
function showerNights(sh, it, loc) {
  const res = [], rad = { ra: sh.ra, dec: sh.dec };
  for (let k = -3; k <= 3; k++) {
    const d = new Date(it.pk + k * DAY); let score = 0, hrs = 0, bestAlt = -90, bestH = null, illum = 0, moonUpH = 0;
    for (let h = 21; h <= 29; h++) {
      const dt = E.localToDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate() + (h >= 24 ? 1 : 0), h % 24, 0, loc.tz), jd = E.jdFromDate(dt);
      const sa = E.altaz(...sunEq(jd), jd, loc.lat, loc.lon).alt, m = E.moon(jd), ma = E.altaz(m.ra, m.dec, jd, loc.lat, loc.lon).alt, ra = E.altaz(sh.ra, sh.dec, jd, loc.lat, loc.lon).alt;
      if (h === 25) illum = m.illum; if (ma > 0) moonUpH++;
      if (sa < -12 && ra > 10) { const pen = ma > 0 ? m.illum : 0; score += Math.sin(ra * D2R) * (1 - 0.85 * pen); hrs++; if (ra > bestAlt) { bestAlt = ra; bestH = dt; } }
    }
    res.push({ k, ms: d.getTime(), score, hrs, illum, moonUpH, bestAlt, bestH });
  }
  const top = res.slice().sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.ms - b.ms);
  return { all: res, top, peakNight: res.find((x) => x.k === 0) };
}
const nightQuality = (sc) => (sc >= 4 ? 'ottima' : sc >= 2 ? 'buona' : sc > 0 ? 'scarsa' : 'non osservabile');
function showerAlerts(refMs) {
  return Showers.LIST.map((sh) => showerStatus(sh, refMs)).filter((x) => x.status === 'soon' || (x.status !== 'future' && Math.abs(x.dPeak) <= 5)).sort((a, b) => Math.abs(a.dPeak) - Math.abs(b.dPeak));
}

// ---------- Corpi minori: scarico e interscambio ----------
const JPL = 'https://ssd-api.jpl.nasa.gov/sbdb_query.api';
function jplUrl(kind) {
  if (kind === 'c') return JPL + '?fields=' + encodeURIComponent('full_name,e,q,i,om,w,tp,M1,K1') + '&sb-kind=c&sb-cdata=' + encodeURIComponent('{"AND":["M1|DF"]}');
  return JPL + '?fields=' + encodeURIComponent('full_name,a,e,i,om,w,ma,epoch,H,G') + '&sb-kind=a&sb-cdata=' + encodeURIComponent('{"AND":["H|LT|10"]}');
}
function parseJpl(text, kind) {
  let js; try { js = JSON.parse(text); } catch (e) { throw new Error('risposta non valida (non è JSON): ' + String(text).slice(0, 80)); }
  if (!js.fields || !js.data) throw new Error('formato inatteso: ' + String(text).slice(0, 80));
  const idx = {}; js.fields.forEach((f, i) => { idx[f] = i; });
  const num = (row, f) => { const v = row[idx[f]]; if (v == null || v === '') return null; const n = parseFloat(v); return isFinite(n) ? n : null; };
  const out = [], now = E.jdFromDate(new Date());
  for (const row of js.data) {
    const name = String(row[idx.full_name] || '').replace(/\s+/g, ' ').trim(); if (!name) continue;
    if (kind === 'c') {
      const x = { id: name, e: num(row, 'e'), q: num(row, 'q'), i: num(row, 'i'), om: num(row, 'om'), w: num(row, 'w'), tp: num(row, 'tp'), M1: num(row, 'M1'), K1: num(row, 'K1') };
      if ([x.e, x.q, x.i, x.om, x.w, x.tp, x.M1].some((v) => v == null)) continue; if (x.K1 == null) x.K1 = 10;
      let min = 99; for (let d = -30; d <= 400; d += 15) { try { const m = E.smallBody(x, now + d).mag; if (m < min) min = m; } catch (e) { } }
      if (min <= 14) out.push(x);
    } else {
      const x = { id: name, a: num(row, 'a'), e: num(row, 'e'), i: num(row, 'i'), om: num(row, 'om'), w: num(row, 'w'), ma: num(row, 'ma'), epoch: num(row, 'epoch'), H: num(row, 'H'), G: num(row, 'G') };
      if ([x.a, x.e, x.i, x.om, x.w, x.ma, x.epoch, x.H].some((v) => v == null)) continue; if (x.G == null) x.G = 0.15; out.push(x);
    }
  }
  return out;
}
let fetchSeq = 0; const fetchWait = {};
window.__shFetchDone = (id, ok, text) => { const w = fetchWait[id]; if (!w) return; delete fetchWait[id]; ok ? w.res(text) : w.rej(new Error(text || 'errore di rete')); };
function fetchText(url) {
  if (window.AndroidBridge && AndroidBridge.fetchUrl) return new Promise((res, rej) => { const id = ++fetchSeq; fetchWait[id] = { res, rej }; AndroidBridge.fetchUrl(id, url); setTimeout(() => { if (fetchWait[id]) { delete fetchWait[id]; rej(new Error('timeout')); } }, 120000); });
  return fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
}
function dataUrls() { const l = []; if (S.set.dataUrl && S.set.dataUrl.trim()) l.push(S.set.dataUrl.trim()); if (DATA_URL_CFG && DATA_URL_CFG.indexOf('{' + '{') < 0) l.push(DATA_URL_CFG); if (/^https?:$/.test(location.protocol)) { try { l.push(new URL('dati/corpi-minori.json', location.href).href); } catch (e) { } } return l.filter((u, i) => l.indexOf(u) === i); }
async function updateFromData(kinds) {
  const errs = [];
  for (const u of dataUrls()) { try { const txt = await fetchText(u + (u.indexOf('?') < 0 ? '?t=' + Date.now() : '')); const j = JSON.parse(txt); const m = importSmall(j, kinds); return { ok: true, msg: m, url: u }; } catch (e) { errs.push(String(e.message || e)); } }
  return { ok: false, errs };
}
async function updateSmall(kinds, progress) {
  progress && progress('Scarico i dati aggiornati…');
  const d = await updateFromData(kinds); if (d.ok) return ['Dati aggiornati: ' + d.msg];
  const report = [];
  for (const k of kinds) {
    const label = k === 'c' ? 'Comete' : 'Asteroidi';
    try { progress && progress(`Scarico ${label} da JPL…`); const txt = await fetchText(jplUrl(k)); const list = parseJpl(txt, k); if (!list.length) throw new Error('nessun oggetto ricevuto');
      if (k === 'c') SMALL.comets = list; else SMALL.asteroids = list; SMALL.updated[k] = Date.now(); report.push(`${label}: ${list.length} oggetti`); }
    catch (e) { const m = String(e.message || e); report.push(`${label}: errore (${/Failed to fetch|NetworkError|CORS/i.test(m) ? 'nessuna connessione o indirizzo dati non raggiungibile' : m})`); }
  }
  if (!saveSmall()) report.push('Attenzione: memoria del browser piena, dati non salvati');
  return report;
}
async function autoUpdate() { if (!S.set.autoUpd || !navigator.onLine) return; const due = updatesDue(); if (!due.length) return; const d = await updateFromData(due); if (d.ok) { SMALL_AUTO = d.msg; fullRefresh(); toast('Comete e asteroidi aggiornati', 3500); } }
let SMALL_AUTO = '';
function importSmall(j, kinds) {
  if (!j || j.format !== 'starhopping-smallbodies') throw new Error('non è un file di corpi minori StarHopping');
  const ts = Date.parse(j.generated) || Date.now(), rep2 = [];
  if (Array.isArray(j.comets) && (!kinds || kinds.includes('c'))) { SMALL.comets = j.comets.filter((x) => x && x.id && x.q != null && x.e != null); SMALL.updated.c = ts; rep2.push(SMALL.comets.length + ' comete'); }
  if (Array.isArray(j.asteroids) && (!kinds || kinds.includes('a'))) { SMALL.asteroids = j.asteroids.filter((x) => x && x.id && x.a != null); SMALL.updated.a = ts; rep2.push(SMALL.asteroids.length + ' asteroidi'); }
  if (!saveSmall()) rep2.push('(memoria piena: non salvato)'); return rep2.join(', ');
}
const ageDays = (ts) => (ts ? (Date.now() - ts) / DAY : Infinity);
function updatesDue() {
  if (Date.now() < (S.snooze || 0)) return [];
  const out = []; if (S.set.showCom && ageDays(SMALL.updated.c) > 14) out.push('c'); if (S.set.showAst && ageDays(SMALL.updated.a) > 30) out.push('a'); return out;
}

// ---------- Direzione / distanze ----------
function hopInfo(from, to) { // from/to: rec
  const d = E.sep(from.ra, from.dec, to.ra, to.dec), pa = E.posAngle(from.ra, from.dec, to.ra, to.dec);
  return { d, pa, dir: E.compass(pa), dirIt: E.COMPASS_IT[E.compass(pa)] };
}
function nearbyOf(cur, radius, maxN) {
  const inst = activeInst(), res = [];
  for (const r of SNAP.recs) {
    if (r === cur || r.o.sid === 'sun' || r.alt < +S.set.minAlt) continue;
    const d = E.sep(cur.ra, cur.dec, r.ra, r.dec); if (d > radius) continue;
    if (r.o.type === 'STAR' && r.o.mag > 3.0) continue;
    const a = assess(r, inst, I0); if (a.level < 1) continue;
    res.push({ r, d, a, hop: hopInfo(cur, r) });
  }
  res.sort((x, y) => x.d - y.d); return res.slice(0, maxN || 10);
}

// ---------- Percorsi di star hopping ----------
function hopMaxFor(inst) { if (+S.set.hopMax > 0) return +S.set.hopMax; if (inst.kind === 'eye') return 25; if (inst.kind === 'bino') return Math.max(6, (+inst.fov || 5) * 1.6); return 5; }
function buildRoutes() {
  const inst = activeInst(), hop = hopMaxFor(inst), stopMin = +S.set.stopMin || 12, minAlt = +S.set.minAlt;
  const hs = SNAP.hs, startIdx = I0, endIdx = Math.min(NS - 1, I0 + Math.max(hs, 12)); // parte dall'ora scelta e prosegue per la durata della finestra (min 2 h)
  const slots = Math.max(1, Math.floor((endIdx - startIdx) * STEP / stopMin));
  const idxAt = (k) => Math.min(NS - 1, startIdx + Math.round(k * stopMin / STEP));
  const okAt = (r, k) => { const i = idxAt(k); if (r.altArr[i] < Math.max(minAlt, 15)) return false; if (r.deep && S.set.onlyDark && SNAP.sunAlt[i] > -12) return false; return true; };
  const cands = [];
  for (const r of SNAP.recs) {
    const o = r.o; if (o.sid === 'sun' || o.sid === 'moon') continue;
    if (o.type === 'STAR' && o.mag > 2.2) continue; if (o.type === 'STAR' && inst.kind !== 'eye' && false) continue;
    if (o.solar && o.mag > 6.5) continue;
    const mid = Math.min(NS - 1, Math.round((startIdx + endIdx) / 2)); const a = assess(r, inst, mid);
    if (a.level < 1) continue; if (o.type === 'STAR') { r._rp = 0.5; } cands.push({ r, a, pr: (a.level * 1.0) + clamp((9 - (o.mag || 9)) / 6, 0, 1.2) + (o.id.startsWith('M ') ? 0.8 : 0) + (o.solar ? 0.8 : 0) });
  }
  const used = new Set(), routes = [];
  const order = cands.slice().sort((x, y) => { const sx = setSoon(x.r, startIdx), sy = setSoon(y.r, startIdx); return sx - sy || y.pr - x.pr; });
  function setSoon(r, from) { for (let i = from; i < NS; i++) if (r.altArr[i] < minAlt) return i; return NS; }
  for (const st of order) {
    if (routes.length >= 4) break; if (used.has(st.r.o.key)) continue; if (!okAt(st.r, 0)) continue;
    const stops = [st]; let cur = st, k = 1; const local = new Set([st.r.o.key]);
    while (stops.length < 14 && k <= slots) {
      let bestC = null, bs = 1e9;
      for (const c of cands) {
        if (used.has(c.r.o.key) || local.has(c.r.o.key) || !okAt(c.r, k)) continue; const d = E.sep(cur.r.ra, cur.r.dec, c.r.ra, c.r.dec); if (d > hop) continue;
        const s = d - c.pr * 0.6 + (setSoon(c.r, idxAt(k)) - idxAt(k)) / 100; if (s < bs) { bs = s; bestC = c; }
      }
      if (!bestC) break; stops.push(bestC); local.add(bestC.r.o.key); cur = bestC; k++;
    }
    if (stops.length >= 3) { stops.forEach((s) => used.add(s.r.o.key)); routes.push(makeRoute(stops, routes.length, idxAt, stopMin, inst)); }
  }
  if (!routes.length) { const top = cands.sort((a, b) => b.pr - a.pr).slice(0, 8); if (top.length >= 2) routes.push(makeRoute(top.map((x) => x), 0, idxAt, stopMin, inst, true)); }
  return routes;
}
function makeRoute(stops, n, idxAt, stopMin, inst, loose) {
  const conCount = {}; stops.forEach((s) => { const c = s.r.o.con; if (c) conCount[c] = (conCount[c] || 0) + 1; });
  const mainCon = Object.keys(conCount).sort((a, b) => conCount[b] - conCount[a])[0];
  const steps = stops.map((s, k) => {
    const i = idxAt(k), prev = k ? stops[k - 1].r : null; let hopi = null;
    if (prev) hopi = hopInfo(prev, s.r);
    return { key: s.r.o.key, jd: SNAP.jds[i], idx: i, alt: s.r.altArr[i], hop: hopi, level: s.a.level, ep: s.a.ep, anchor: anchorFor(s.r) };
  });
  return { title: `Percorso ${n + 1} · ${conName(mainCon)}`, con: mainCon, steps, dur: steps.length * stopMin, inst: inst.name, hopMax: hopMaxFor(inst), loose: !!loose };
}
function anchorFor(r) { // stella brillante vicina da cui partire
  let best = null, bd = 1e9; for (const s of SNAP.recs) { const o = s.o; if (o.type !== 'STAR' && !(o.type === 'DS' && !(o.size && o.size[0]))) continue; if (o.mag > 4.2 || s === r) continue; const d = E.sep(r.ra, r.dec, s.ra, s.dec); if (d < bd && d < 12) { bd = d; best = s; } }
  if (!best) return null; return { r: best, d: bd, dir: E.COMPASS_IT[E.compass(E.posAngle(best.ra, best.dec, r.ra, r.dec))] };
}

// ---------- Stagioni ----------
const SEASON_DEF = [ // chiave, nome (emisfero nord), inizio [m,g], fine [m,g]
  { k: 'win', n: 'Inverno', a: [12, 21], b: [3, 20] }, { k: 'spr', n: 'Primavera', a: [3, 20], b: [6, 21] }, { k: 'sum', n: 'Estate', a: [6, 21], b: [9, 22] }, { k: 'aut', n: 'Autunno', a: [9, 22], b: [12, 21] }];
function seasonOptions(north) {
  const nm = (i) => SEASON_DEF[north ? i : (i + 2) % 4].n; const opts = [];
  opts.push({ k: 'cur', n: 'Corrente' });
  for (let i = 0; i < 4; i++) opts.push({ k: 's' + i, n: nm(i), i });
  for (let i = 0; i < 4; i++) opts.push({ k: 't' + i, n: `${nm((i + 3) % 4)} → ${nm(i)} (a cavallo)`, i });
  return opts;
}
function seasonRange(key, year, north) {
  const bound = [[12, 21], [3, 20], [6, 21], [9, 22]]; // inizio stagione i (nord)
  const idxOf = (k) => (k[0] === 's' || k[0] === 't' ? +k[1] : 0);
  let a, b; const i = idxOf(key); const ds = (m, d, y) => Date.UTC(y, m - 1, d);
  const bi = north ? i : (i + 2) % 4; // indice della definizione nord corrispondente
  const st = bound[bi], en = bound[(bi + 1) % 4];
  if (key[0] === 's') { a = ds(st[0], st[1], year); b = ds(en[0], en[1], en[0] < st[0] ? year + 1 : year); if (b < a) b += 365 * 864e5; }
  else { const c = ds(st[0], st[1], year); a = c - 21 * 864e5; b = c + 21 * 864e5; }
  return [a, b];
}
function currentSeasonKey(north, date) { const y = date.getUTCFullYear(), t = date.getTime(); for (let i = 0; i < 4; i++) { for (const yy of [y - 1, y]) { const [a, b] = seasonRange('s' + i, yy, north); if (t >= a && t < b) return 's' + i; } } return 's0'; }
function computeSeason(key) {
  const loc = curLoc(), north = loc.lat >= 0, ref = refDate();
  if (key === 'cur') key = currentSeasonKey(north, ref);
  let year = ref.getUTCFullYear(); let [a, b] = seasonRange(key, year, north);
  if (ref.getTime() < a - 200 * 864e5) { year -= 1; [a, b] = seasonRange(key, year, north); }
  const tz = loc.tz, hh = +S.set.seasonHour || 22, dates = [];
  for (let t = a; t <= b; t += 7 * 864e5) { const d = new Date(t); dates.push(E.localToDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hh, 0, tz)); }
  const tt = E.centuries(E.jdFromDate(new Date((a + b) / 2)));
  const rows = [], minAlt = +S.set.minAlt;
  for (const o of OBJS) {
    if (o.solar) continue; const d = E.precess(o.ra, o.dec, tt); let good = 0, tot = 0, best = -90, bestD = null, dark = 0;
    for (const dt of dates) { const jd = E.jdFromDate(dt), al = E.altaz(d.ra, d.dec, jd, loc.lat, loc.lon).alt, sa = E.altaz(...sunEq(jd), jd, loc.lat, loc.lon).alt; tot++; const isDark = sa < -12; if (isDark) dark++; if (al > best && (isDark || !isDeep(o))) { best = al; bestD = dt; } if (al >= Math.max(minAlt, 30) && (isDark || !isDeep(o))) good++; }
    if (best < Math.max(minAlt, 20)) continue; if (good === 0) continue;
    rows.push({ o, frac: good / tot, best, bestD, ra: d.ra, dec: d.dec });
  }
  return { key, rows, dates, a, b, north, hh };
}
const _sunCache = new Map();
function sunEq(jd) { const k = Math.round(jd * 24); let v = _sunCache.get(k); if (!v) { const s = E.sun(jd); v = [s.ra, s.dec]; _sunCache.set(k, v); } return v; }
