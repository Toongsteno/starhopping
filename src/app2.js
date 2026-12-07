/* ===== StarHopping - interfaccia (parte 2) ===== */
let TAB = 'tonight', ROUTES = [], ROUTE_SEL = 0, NAV = { keys: [], i: -1, src: 'list' }, NEARBY_OPEN = false, LASTLIST = [], SEASON_SHOW = {}, OBJ1 = null, OBJ2 = null, LAST_FULL = 0, ROUTES_KEY = '';
const svg = (p) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  zen: svg('<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'), pair: svg('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'),
  hop: svg('<path d="M5 4v8a3 3 0 0 0 3 3h11M15 11l4 4-4 4"/>'), anchor: svg('<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 12h10M5 15a7 7 0 0 0 14 0"/>'),
  moon: svg('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'), sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  rise: svg('<path d="M12 19V6M6 11l6-6 6 6"/>'), set: svg('<path d="M12 5v13M6 13l6 6 6-6"/>'), culm: svg('<path d="M5 4h14M12 20V9M7 13l5-5 5 5"/>'),
  chev: svg('<path d="M6 15l6-6 6 6"/>'), prev: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>'), pin: svg('<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'), down: svg('<path d="M6 9l6 6 6-6"/>'), expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  star: svg('<path d="M12 3l2.6 6 6.4.6-4.8 4.2 1.5 6.3L12 17l-5.7 3.1 1.5-6.3L3 9.6 9.4 9z"/>'), check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'), meteor: svg('<path d="M4 4l13 13M8 3l9 9M3 8l9 9"/><circle cx="19" cy="19" r="2"/>')
};
const typeIcon = {
  GC: svg('<circle cx="12" cy="12" r="7"/><path d="M12 5v14M5 12h14"/>'), OC: svg('<g fill="currentColor" stroke="none"><circle cx="8" cy="9" r="1.7"/><circle cx="15" cy="8" r="1.7"/><circle cx="12" cy="14" r="1.7"/><circle cx="6.5" cy="15.5" r="1.4"/><circle cx="17" cy="15" r="1.4"/></g>'),
  EN: svg('<path d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1A4.5 4.5 0 0 1 17 17z"/>'), RN: svg('<path d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1A4.5 4.5 0 0 1 17 17z" stroke-dasharray="3 2.5"/>'),
  PN: svg('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>'), SNR: svg('<path d="M12 3l2 6 6 1-5 4 1.5 6L12 17l-4.5 3L9 14 4 10l6-1z"/>'),
  GAL: svg('<ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>'),
  AST: svg('<g fill="currentColor" stroke="none"><circle cx="7" cy="7" r="1.6"/><circle cx="17" cy="7" r="1.6"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/></g>'),
  SC: svg('<g fill="currentColor" stroke="none"><circle cx="6" cy="8" r="1.3"/><circle cx="12" cy="6" r="1.3"/><circle cx="18" cy="9" r="1.3"/><circle cx="9" cy="13" r="1.3"/><circle cx="15" cy="14" r="1.3"/><circle cx="7" cy="18" r="1.3"/><circle cx="17" cy="18" r="1.3"/></g>'),
  DS: svg('<g fill="currentColor" stroke="none"><circle cx="8" cy="12" r="3.2"/><circle cx="17" cy="12" r="2"/></g>'), STAR: svg('<path d="M12 3l2.6 6 6.4.6-4.8 4.2 1.5 6.3L12 17l-5.7 3.1 1.5-6.3L3 9.6 9.4 9z" fill="currentColor"/>'),
  SUN: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'), MOON: svg('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
  PLANET: svg('<circle cx="12" cy="12" r="5" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="3" transform="rotate(-20 12 12)"/>'), USER: svg('<path d="M12 5v14M5 12h14"/>'),
  COM: svg('<circle cx="17" cy="7" r="3" fill="currentColor"/><path d="M14.5 9.5L4 20M13 6L3 14M18 11l-8 10"/>'), MP: svg('<path d="M7 7l6-3 6 5-2 7-7 3-4-6z"/>')
};
const SOLAR_COL = { sun: '#ffd24d', moon: '#e8eefc', mercury: '#c9b79c', venus: '#ffe8a8', mars: '#ff8a65', jupiter: '#ffcf9a', saturn: '#f0d9a0', uranus: '#9ee7ea', neptune: '#7da6ff' };
const TYPE_GROUPS = [['sol', 'Sistema solare'], ['com', 'Comete'], ['ast', 'Asteroidi'], ['star', 'Stelle'], ['dbl', 'Doppie'], ['cl', 'Ammassi'], ['neb', 'Nebulose'], ['gal', 'Galassie'], ['user', 'Personali']];
const groupOf = (o) => (o.small ? (o.kind === 'c' ? 'com' : 'ast') : o.solar ? 'sol' : o.src === 'user' ? 'user' : o.type === 'STAR' ? 'star' : o.type === 'DS' && !(o.size && o.size[0]) ? 'dbl' : ['OC', 'GC', 'AST', 'SC'].includes(o.type) ? 'cl' : ['EN', 'RN', 'PN', 'SNR'].includes(o.type) ? 'neb' : o.type === 'GAL' ? 'gal' : 'cl');
const groupOfAny = (o) => (o.type === 'DS' ? 'dbl' : groupOf(o));
// sezione collassabile, chiusa all'avvio; lo stato aperto/chiuso viene ricordato
function sec(key, title, body, sum, cls) {
  const open = S.ui.open[key] ? ' open' : '';
  return `<details class="card sec ${cls || ''}" data-sk="${esc(key)}"${open}><summary><span class="st">${title}</span><span class="ss">${sum || ''}</span></summary><div class="sb">${body}</div></details>`;
}
const ICON = {
  tonight: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  hop: '<circle cx="5" cy="18" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="19" cy="15" r="2"/><path d="M6.4 16.6l4.2-6.6M13.6 9.2l4 4.4" stroke-dasharray="2 2"/>',
  seasons: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  tools: '<path d="M4 20L20 4M4 20h6M4 20v-6M20 4h-6M20 4v6" /><circle cx="12" cy="12" r="1.2"/>',
  gear: '<path d="M3 18h6l2-9 3 12 2-6h5M5 6l4 3M12 4l1 3"/><circle cx="19" cy="6" r="1.6"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
const TABS = [['tonight', 'Stasera'], ['hop', 'Percorsi'], ['seasons', 'Stagioni'], ['tools', 'Strumenti'], ['gear', 'Attrezzatura'], ['more', 'Altro']];
const svgI = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms || 2600); }
function download(name, text, mime) {
  try { if (window.AndroidBridge && AndroidBridge.saveFile) { AndroidBridge.saveFile(name, mime || 'application/json', text); return; } } catch (e) { }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function pickFile(accept, cb) { const i = $('#filein'); i.value = ''; i.accept = accept || '.json,application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => cb(String(rd.result), f.name); rd.readAsText(f); }; i.click(); }
const stamp = () => new Date().toISOString().slice(0, 10);

// ---------- Componenti ----------
const verdictOf = (r) => { if (!r._v) r._v = assess(r, activeInst()); return r._v; };
const lvBadge = (a) => `<span class="lv ${levelCls[a.level]}" title="${esc(LV[a.level])}">${LV[a.level]}</span>`;
function nameBlock(o) { const t = displayTitle(o); const alts = (o.names || []).filter((n) => n !== t.sub).slice(0, 2); return `<div class="nm"><b>${esc(t.main)}</b>${t.sub ? ' <span class="sub">' + esc(t.sub) + '</span>' : ''}${alts.length && !o.solar ? '<div class="alt">' + alts.map(esc).join(' · ') + '</div>' : ''}</div>`; }
function objCard(r) {
  const o = r.o, a = verdictOf(r), tz = SNAP.tz, jr = SNAP.jdR, ev = r.ev;
  const rise = ev.rises.length ? fmtTD(ev.rises[0], jr, tz) : '—', set = ev.sets.length ? fmtTD(ev.sets[0], jr, tz) : '—';
  const tr = ev.transits.length ? ev.transits.reduce((x, y) => (Math.abs(y.jd - jr) < Math.abs(x.jd - jr) ? y : x)) : null;
  let vis = ''; if (r.winIv.length) vis = r.winIv.map((v) => `${fmtT(v[0], tz)}–${fmtT(v[1], tz)}`).join(', ');
  const zn = r.zenIv.length ? `<span class="zen">${IC.zen} entro ${S.set.zenDeg}° ${fmtT(r.zenIv[0][0], tz)}–${fmtT(r.zenIv[0][1], tz)}</span>` : '';
  const circ = r.circ ? `<span class="circ">circumpolare · ${esc(E.polarPosition(r.H, SNAP.loc.lat).text)}</span>` : r.never ? '<span class="circ">non sorge</span>' : '';
  const st = getLog(o.key);
  const col = o.solar ? ` style="--dot:${SOLAR_COL[o.sid]}"` : '';
  return `<article class="card obj" data-act="open" data-arg="${esc(o.key)}"${col}>
    <div class="row1"><span class="ico">${typeIcon[o.type] || '•'}</span>${nameBlock(o)}<div class="rt">${lvBadge(a)}<div class="mg">${fmtMag(r.mag)}<small>mag</small></div></div></div>
    <div class="meta"><span>${esc(typeName(o))}</span><span>${esc(conName(o.con || (o.solar ? E.eclipticConstellation(r.ra, r.dec, SNAP.t) : '')))}</span>${st.fav ? '<span class="fav">${IC.star}</span>' : ''}${st.done ? '<span class="done">${IC.check} osservato</span>' : ''}</div>
    <div class="times"><span title="Altezza / azimut ora"><i>Ora</i> ${r.alt >= 0 ? f1(r.alt, 0) + '° ' + E.compass(r.az) : 'sotto l’orizzonte'}</span><span><i>${IC.rise}</i> ${rise}</span><span><i>${IC.culm}</i> ${tr ? fmtTD(tr.jd, jr, tz) + ' (' + f1(tr.alt, 0) + '°)' : '—'}</span><span><i>${IC.set}</i> ${set}</span></div>
    ${vis ? `<div class="win">Visibile (≥${S.set.minAlt}°): ${vis}</div>` : ''}${zn}${circ}</article>`;
}
function getLog(k) { return S.log[k] || {}; }
function setLog(k, patch) { S.log[k] = Object.assign({}, S.log[k], patch); save(); }
function segmented(items, cur, act) { return `<div class="seg">${items.map(([v, l]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-act="${act}" data-arg="${v}">${l}</button>`).join('')}</div>`; }
function selectHTML(id, opts, val, bind) { return `<select id="${id}" ${bind ? `data-bind="${bind}"` : ''}>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`; }
function instOptions() { const opt = (i) => `<option value="${i.id}" ${i.id === S.activeInst ? 'selected' : ''}>${esc(instLabel(i))}</option>`, all = allInst(); const groups = [['Personali', all.filter((i) => i.scope === 'personal')]]; S.inst.assocs.forEach((a) => groups.push(['Associazione – ' + (a.name || 'senza nome'), all.filter((i) => i.scope === 'assoc' && i.assocId === a.id)])); return groups.filter((g) => g[1].length).map(([lab, l]) => `<optgroup label="${esc(lab)}">${l.map(opt).join('')}</optgroup>`).join(''); }
function instLabel(i) { return i.kind === 'eye' ? 'Occhio nudo' : i.kind === 'bino' ? `${i.name} (${i.mag}×${i.ap})` : `${i.name} (${i.ap}/${i.fl} mm · f/${f1(i.fl / i.ap, 1)})`; }
const fld = (label, inner) => `<label class="fld"><span>${label}</span>${inner}</label>`;

// ---------- Header / barra osservazione ----------
function renderHeader() {
  const l = SNAP.loc, tz = SNAP.tz, nowStr = fmtT(SNAP.jdR, tz), mode = S.set.mode === 'now';
  $('#hd').innerHTML = `<div class="brand"><span class="logo">${typeIcon.STAR}</span><div><h1>StarHopping</h1><small>${esc(l.name)} · ${f1(l.lat, 2)}° ${f1(l.lon, 2)}° · ${esc(tzLabel(SNAP.jdR, tz))}</small></div></div>
    <div class="clock" data-act="tab" data-arg="tonight"><b>${nowStr}</b><small>${tzLabel(SNAP.jdR, tz)} · ${mode ? 'adesso' : fmtD(SNAP.jdR, tz)}</small></div>`;
  document.documentElement.classList.toggle('red', !!S.set.red);
}
function currentRec() { return S.current ? SNAP.byKey.get(S.current) : null; }
function renderObsBar() {
  const r = currentRec(), el = $('#obsbar');
  if (!r) { el.innerHTML = `<div class="obs empty"><span>Nessun oggetto in osservazione · tocca un oggetto e scegli «Osserva ora»</span></div>`; return; }
  const a = verdictOf(r), near = nearbyOf(r, +S.set.navRadius, 12), hint = near.length ? `${near.length} oggetti entro ${S.set.navRadius}°` : 'nessun oggetto vicino';
  el.innerHTML = `<div class="obs"><button class="nb" data-act="nav" data-arg="-1" aria-label="Oggetto precedente">${IC.prev}</button>
    <div class="ob-mid" data-act="nearby"><b>${esc(r.o.id)}</b><small>${r.alt >= 0 ? f1(r.alt, 0) + '° ' + E.compass(r.az) : 'sotto l’orizzonte'} · ${lvBadgeText(a)} · ${hint} ${IC.chev}</small></div>
    <button class="nb" data-act="nav" data-arg="1" aria-label="Oggetto successivo">${IC.next}</button></div>
    <div class="near ${NEARBY_OPEN ? 'open' : ''}">${NEARBY_OPEN ? nearbyHTML(r, near) : ''}</div>`;
}
const lvBadgeText = (a) => `<span class="lvt ${levelCls[a.level]}">${LV[a.level]}</span>`;
function nearbyHTML(r, near) {
  if (!near.length) return '<div class="muted pad">Nessun oggetto osservabile entro il raggio impostato.</div>';
  return `<div class="near-h">Vicino a <b>${esc(r.o.id)}</b> (raggio ${S.set.navRadius}°)</div>` + near.map((n) => {
    const stp = n.d / (activeInst().kind === 'bino' ? (+activeInst().fov || 5) : 5);
    return `<div class="nrow" data-act="current" data-arg="${esc(n.r.o.key)}"><span class="ico">${typeIcon[n.r.o.type] || ''}</span><b>${esc(n.r.o.id)}</b><span class="mut">${fmtMag(n.r.mag)}</span><span class="dist">${fmtDeg(n.d)} verso ${n.hop.dirIt}</span><span class="mut">≈ ${f1(stp, 1)} campi</span>${lvBadgeText(n.a)}</div>`;
  }).join('') + '<div class="muted pad">Direzioni sulla sfera celeste: Nord verso il polo, Est verso AR crescente.</div>';
}
function setCurrent(key, keepNav) {
  S.current = key; save();
  if (!keepNav) { const i = NAV.keys.indexOf(key), j = LASTLIST.indexOf(key); if (i >= 0 && NAV.keys.length > 1) NAV.i = i; else if (j >= 0 && LASTLIST.length > 1) NAV = { keys: LASTLIST.slice(), i: j, src: 'list' }; else NAV = { keys: [key], i: 0, src: 'single' }; }
  renderObsBar(); if (TAB === 'hop') drawSky();
}
function navStep(d) {
  if (NAV.src === 'single' && LASTLIST.length > 1) NAV = { keys: LASTLIST.slice(), i: LASTLIST.indexOf(S.current), src: 'list' };
  if (!NAV.keys.length) { if (LASTLIST.length) NAV = { keys: LASTLIST.slice(), i: -1, src: 'list' }; else return toast('Nessun elenco di navigazione: apri Stasera o genera un percorso'); }
  let i = NAV.keys.indexOf(S.current); if (i < 0) i = NAV.i;
  i = (i + d + NAV.keys.length) % NAV.keys.length; NAV.i = i; setCurrent(NAV.keys[i], true);
  const r = currentRec(); if (r) toast(`${NAV.src === 'route' ? 'Percorso' : 'Elenco'} ${i + 1}/${NAV.keys.length}: ${r.o.id}`, 1500);
  if (TAB === 'hop') renderHop();
}

// ---------- Scheda Stasera ----------
function windowLabel() { const h = +S.set.hours, tz = SNAP.tz; if (!h) return 'solo l’istante scelto'; return `${fmtT(SNAP.jds[SNAP.wa], tz)} → ${fmtT(SNAP.jds[SNAP.wb], tz)} ${tzLabel(SNAP.jdR, tz)} (±${h} h)`; }
function skyBody() {
  const m = SNAP.moon, mr = SNAP.recs.find((r) => r.o.sid === 'moon'), tz = SNAP.tz, jr = SNAP.jdR, dg = Math.round(m.illum * 100), ev = mr.ev, ph = E.moonPhaseName(m.phaseLon), up = mr.alt > 0;
  const dark = SNAP.darkIv.find((v) => v[1] > jr) || null;
  return `<div class="moonrow"><div class="moonicon" style="--ill:${m.illum};--waxing:${m.phaseLon < 180 ? 1 : 0}"></div><div><b>${ph}</b> · ${dg}% illuminata<br><small>${up ? 'In cielo: ' + f1(mr.alt, 0) + '° ' + E.compass(mr.az) : 'Sotto l’orizzonte'} · ${IC.rise} ${ev.rises.length ? fmtTD(ev.rises[0], jr, tz) : '—'} · ${IC.set} ${ev.sets.length ? fmtTD(ev.sets[0], jr, tz) : '—'}</small></div></div>
    <div class="grid2"><div><i>Sole</i> ${f1(SNAP.sunNow, 1)}° · ${skyPhase(SNAP.sunNow)}</div><div><i>Tramonto / alba</i> ${SNAP.sunSet.sets.length ? fmtTD(SNAP.sunSet.sets[0], jr, tz) : '—'} / ${SNAP.sunSet.rises.length ? fmtTD(SNAP.sunSet.rises[0], jr, tz) : '—'}</div>
    <div style="grid-column:1/-1"><i>Cielo buio (Sole &lt; −18°)</i> ${dark ? fmtTD(Math.max(dark[0], 0), jr, tz) + ' → ' + fmtTD(dark[1], jr, tz) : 'non completamente buio nelle prossime 12 h'}</div></div>`;
}
const fmtShDate = (ms) => new Date(ms).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const peakWords = (d) => (d === 0 ? 'oggi' : d === 1 ? 'domani' : d === -1 ? 'ieri' : d > 0 ? `tra ${d} giorni` : `${-d} giorni fa`);
function alertsHTML() {
  const al = SNAP.alerts, tz = SNAP.tz, items = [];
  showerAlerts(SNAP.ref.getTime()).forEach((x) => items.push(`<div class="alert sh" data-act="showers">${IC.meteor} <b>${esc(x.sh.name)}</b>: ${x.status === 'soon' ? `inizia tra ${x.dStart} giorni (${fmtShDate(x.it.s)}), massimo ${fmtShDate(x.it.pk)}` : `in corso, massimo ${peakWords(x.dPeak)} (${fmtShDate(x.it.pk)})`} · ZHR ${x.sh.zhr}</div>`));
  const due = updatesDue(); if (due.length) { const age = (t) => (t ? Math.round(ageDays(t)) + ' giorni fa' : 'mai scaricati'); items.push(`<div class="alert upd">${IC.refresh} Dati ${due.map((k) => (k === 'c' ? 'comete (' + age(SMALL.updated.c) + ')' : 'asteroidi (' + age(SMALL.updated.a) + ')')).join(' e ')} da aggiornare <span class="abtn"><button class="btn sm pri" data-act="updgo">Aggiorna</button><button class="btn sm" data-act="updsnooze">Più tardi</button></span></div>`); }
  al.zen.slice(0, 6).forEach((z) => items.push(`<div class="alert zn" data-act="open" data-arg="${esc(z.r.o.key)}">${IC.zen} <b>${esc(z.r.o.id)}</b> ${z.zd < 0.5 ? 'è allo zenit' : 'è a ' + f1(z.zd) + '° dallo zenit'}</div>`));
  al.prox.slice(0, 8).forEach((p) => items.push(`<div class="alert prox ${p.isNow ? 'now' : ''}" data-act="open" data-arg="${esc(p.a.o.key)}">${IC.pair} <b>${esc(p.a.o.id)}</b> – <b>${esc(p.b.o.id)}</b>: ${p.isNow ? 'ora a ' + fmtDeg(p.now) : 'min ' + fmtDeg(p.min) + ' alle ' + fmtT(p.jd, tz) + ' (ora ' + fmtDeg(p.now) + ')'}${p.occ ? ' · <em>possibile occultazione</em>' : ''}</div>`));
  if (al.moon) items.push(`<div class="alert moon">${IC.moon} Luna al ${Math.round(al.moon.ill * 100)}% a ${f1(al.moon.alt, 0)}°: disturba i deboli oggetti del profondo cielo.</div>`);
  return items.length ? `<section class="alerts">${items.join('')}</section>` : '';
}
function fltActive() { const f = S.set.flt; let n = 0; if (Object.values(S.set.types).some(Boolean)) n++; ['con', 'magMin', 'magMax', 'altMin', 'sizeMin', 'sizeMax', 'moonMin'].forEach((k) => { if (f[k] !== '' && f[k] != null) n++; }); if (f.state !== 'all') n++; if (+f.minLevel > 0) n++; return n; }
function filteredList() {
  const q = norm(S.set.search || ''), act = new Set(Object.keys(S.set.types).filter((k) => S.set.types[k])), f = S.set.flt, has = (v) => v !== '' && v != null && !isNaN(+v);
  let list = SNAP.recs.filter((r) => {
    const o = r.o;
    if (!r.visible && !q) return false;
    if (act.size && !act.has(groupOfAny(o))) return false;
    if (q) { const hay = norm([o.id, ...o.names, conName(conOfRec(r))].join(' ')); if (!hay.includes(q)) return false; }
    if (f.con && conOfRec(r) !== f.con) return false;
    if (has(f.magMin) && r.mag < +f.magMin) return false; if (has(f.magMax) && r.mag > +f.magMax) return false;
    if (has(f.altMin) && r.bestAlt < +f.altMin) return false;
    const sz = o.size && o.size[0] ? o.size[0] : 0; if (has(f.sizeMin) && sz < +f.sizeMin) return false; if (has(f.sizeMax) && sz > +f.sizeMax) return false;
    if (has(f.moonMin) && o.sid !== 'moon' && r.moonSep < +f.moonMin) return false;
    const lg = getLog(o.key); if (f.state === 'done' && !lg.done) return false; if (f.state === 'todo' && lg.done) return false; if (f.state === 'fav' && !lg.fav) return false;
    if (S.set.onlyObservable && !q && verdictOf(r).level < 1) return false;
    if (+f.minLevel > 0 && verdictOf(r).level < +f.minLevel) return false;
    return true;
  });
  const s = S.set.sort, tr = (r) => (r.ev.transits.length ? r.ev.transits.reduce((x, y) => (Math.abs(y.jd - SNAP.jdR) < Math.abs(x.jd - SNAP.jdR) ? y : x)).jd : 1e9);
  const cmp = { alt: (a, b) => b.bestAlt - a.bestAlt, time: (a, b) => tr(a) - tr(b), mag: (a, b) => a.mag - b.mag, ra: (a, b) => a.ra - b.ra, name: (a, b) => a.o.id.localeCompare(b.o.id, 'it', { numeric: true }) }[s] || (() => 0);
  return list.sort(cmp);
}
function filtersBody() {
  const f = S.set.flt, cons = Object.keys(C.CONSTS).sort((a, b) => C.CONSTS[a].it.localeCompare(C.CONSTS[b].it, 'it'));
  const num = (k, ph) => `<input type="number" step="any" data-bind="set.flt.${k}" value="${esc(f[k])}" placeholder="${ph || ''}">`;
  return `<div class="lbl">Tipo</div><div class="chips">${TYPE_GROUPS.map(([k, l]) => `<button class="chip ${S.set.types[k] ? 'on' : ''}" data-act="type" data-arg="${k}">${l}</button>`).join('')}</div>
    <div class="row2">${fld('Costellazione', selectHTML('fcon', [['', 'Tutte'], ...cons.map((c) => [c, C.CONSTS[c].it])], f.con, 'set.flt.con'))}${fld('Stato', selectHTML('fstate', [['all', 'Tutti'], ['todo', 'Da osservare'], ['done', 'Osservati'], ['fav', 'Preferiti']], f.state, 'set.flt.state'))}</div>
    <div class="row2">${fld('Luminosità: mag. da', num('magMin', 'es. −2'))}${fld('mag. fino a', num('magMax', 'es. 8'))}</div>
    <div class="row2">${fld('Altezza massima ≥ (°)', num('altMin', 'es. 45'))}${fld('Distanza dalla Luna ≥ (°)', num('moonMin', 'es. 30'))}</div>
    <div class="row2">${fld('Dimensione da (′)', num('sizeMin'))}${fld('a (′)', num('sizeMax'))}</div>
    ${fld('Osservabilità minima con lo strumento', selectHTML('flvl', [[0, 'Qualsiasi'], [1, 'Difficile o meglio'], [2, 'Possibile o meglio'], [3, 'Solo facile']], f.minLevel, 'set.flt.minLevel'))}
    <button class="btn sm" data-act="fltreset">Azzera filtri</button>`;
}
function renderTonight() {
  const el = $('#tab-tonight'), list = filteredList(); LASTLIST = list.map((r) => r.o.key);
  if (NAV.src === 'list') NAV = { keys: LASTLIST.slice(), i: LASTLIST.indexOf(S.current), src: 'list' };
  const tz = SNAP.tz, custom = S.set.mode === 'custom', fa = fltActive(), m = SNAP.moon;
  const timeBody = `${segmented([['now', 'Adesso'], ['custom', 'Data e ora']], S.set.mode, 'mode')}
    ${custom ? `<div class="row">${fld('Data e ora osservazione (' + tzLabel(SNAP.jdR, SNAP.tz) + ')', `<input type="datetime-local" data-bind="set.custom" value="${esc(S.set.custom || toLocalInput(SNAP.ref, tz))}">`)}</div>` : ''}
    <div class="row"><div class="lbl">Arco di tempo attorno all’ora</div>${segmented([[0, 'Istante'], [1.5, '±1,5h'], [3, '±3h'], [6, '±6h'], [9, '±9h']], S.set.hours, 'hours')}<div class="hint">${windowLabel()}</div></div>`;
  const optBody = `<div class="row2">${fld('Strumento', `<select id="instsel" data-act-change="inst">${instOptions()}</select>`)}${fld('Ordina per', selectHTML('sort', [['alt', 'Altezza sull’orizzonte'], ['time', 'Culminazione'], ['mag', 'Luminosità'], ['ra', 'Asc. retta'], ['name', 'Nome']], S.set.sort, 'set.sort'))}</div>
    <label class="tg"><input type="checkbox" data-bind="set.onlyObservable" ${S.set.onlyObservable ? 'checked' : ''}><span>Solo ciò che posso osservare con lo strumento</span></label><label class="tg"><input type="checkbox" data-bind="set.onlyDark" ${S.set.onlyDark ? 'checked' : ''}><span>Solo cielo buio (profondo cielo)</span></label>`;
  const empty = SNAP.sunNow > -12 && S.set.onlyDark ? `<div class="empty">${IC.sun}<br>In questo momento il cielo non è abbastanza buio per il profondo cielo (Sole a ${f1(SNAP.sunNow, 0)}°).<br><small>Imposta una data/ora serale oppure disattiva «Solo cielo buio».</small></div>` : '<div class="empty">Nessun oggetto corrisponde ai filtri nella finestra scelta.</div>';
  el.innerHTML = `${alertsHTML()}${sec('tn-time', 'Data, ora e arco di tempo', timeBody, (custom ? fmtD(SNAP.jdR, tz) + ' ' + fmtT(SNAP.jdR, tz) : 'Adesso') + ' · ' + (+S.set.hours ? '±' + S.set.hours + ' h' : 'istante'))}
    ${sec('tn-sky', 'Cielo e Luna', skyBody(), E.moonPhaseName(m.phaseLon) + ' ' + Math.round(m.illum * 100) + '% · ' + skyPhase(SNAP.sunNow))}
    <input class="search" type="search" placeholder="Cerca per nome o sigla (M31, NGC 7000, Orione…)" data-bind="set.search" value="${esc(S.set.search)}">
    ${sec('tn-flt', 'Filtri', filtersBody(), fa ? fa + (fa === 1 ? ' attivo' : ' attivi') : 'nessuno', fa ? 'hot' : '')}
    ${sec('tn-opt', 'Strumento e ordine', optBody, esc(instLabel(activeInst())))}
    <div class="count">${list.length} oggetti · soglia altezza ${S.set.minAlt}° · aggiornato ${fmtT(E.jdFromDate(new Date()), tz)}</div>
    <div class="list">${list.length ? list.map(objCard).join('') : empty}</div>`;
}
// ---------- Scheda oggetto ----------
function azAt(r, jd) { if (!r.o.solar) return E.altaz(r.ra, r.dec, jd, SNAP.loc.lat, SNAP.loc.lon).az; const i = clamp(Math.round((jd - SNAP.jd0) * 144), 0, NS - 1); return E.altaz(r.tr.ra[i], r.tr.dec[i], jd, SNAP.loc.lat, SNAP.loc.lon).az; }
function absMag(r) { const o = r.o; if (o.solar) return r.b && r.b.H != null ? r.b.H : null; if (!o.dist || !(o.mag != null)) return null; const pc = o.dist / 3.26156; return o.mag - 5 * Math.log10(pc / 10); }
function ssec(key, title, body, sum) { return sec(key, title, body, sum, 'blk'); }
function openSheet(key) {
  const r = SNAP.byKey.get(key); if (!r) return; const o = r.o, tz = SNAP.tz, jr = SNAP.jdR, ev = r.ev, loc = SNAP.loc;
  const sb = o.solar ? (r.b.diam ? r.mag + 2.5 * Math.log10(Math.PI / 4 * Math.pow(r.b.diam / 60, 2)) : null) : sbOf(o.mag, o.size);
  const abs = absMag(r), st = getLog(key), allNames = [o.id, ...(o.names || [])].filter(Boolean);
  const tr = ev.transits.length ? ev.transits.reduce((x, y) => (Math.abs(y.jd - jr) < Math.abs(x.jd - jr) ? y : x)) : null, lo = ev.lowers.length ? ev.lowers[0] : null;
  const coords = o.solar ? `<tr><td>AR / Dec (di data)</td><td>${E.fmtRA(r.ra)} / ${E.fmtDec(r.dec)}</td></tr>` : `<tr><td>AR / Dec (J2000)</td><td>${E.fmtRA(o.ra)} / ${E.fmtDec(o.dec)}</td></tr><tr><td>AR / Dec (di data)</td><td>${E.fmtRA(r.ra)} / ${E.fmtDec(r.dec)}</td></tr><tr><td>Gradi (J2000)</td><td>${f1(o.ra, 3)}° / ${f1(o.dec, 3)}°</td></tr>`;
  let extraSolar = '';
  if (o.solar) { const b = r.b; extraSolar = o.sid === 'sun' ? `<tr><td>Diametro apparente</td><td>${f1(b.diam / 60, 1)}′</td></tr><tr><td>Distanza</td><td>${f1(b.dist, 3)} UA</td></tr>`
    : o.sid === 'moon' ? `<tr><td>Fase</td><td>${E.moonPhaseName(b.phaseLon)} · ${Math.round(b.illum * 100)}%</td></tr><tr><td>Diametro apparente</td><td>${f1(b.diam / 60, 1)}′</td></tr><tr><td>Distanza</td><td>${Math.round(b.dist).toLocaleString('it-IT')} km</td></tr><tr><td>Elongazione dal Sole</td><td>${f1(b.elong, 0)}°</td></tr>`
    : o.small ? `<tr><td>Distanza dalla Terra</td><td>${f1(b.dist, 2)} UA</td></tr><tr><td>Distanza dal Sole</td><td>${f1(b.distSun, 2)} UA</td></tr><tr><td>Elongazione dal Sole</td><td>${f1(b.elong, 0)}°</td></tr>${o.kind === 'c' ? `<tr><td>Perielio (q)</td><td>${f1(o.el.q, 3)} UA · e = ${f1(o.el.e, 4)}</td></tr>` : `<tr><td>Orbita</td><td>a = ${f1(o.el.a, 2)} UA · e = ${f1(o.el.e, 3)}</td></tr>`}`
    : `<tr><td>Fase / illuminazione</td><td>${Math.round(b.illum * 100)}%</td></tr><tr><td>Diametro apparente</td><td>${f1(b.diam, 1)}″</td></tr><tr><td>Distanza dalla Terra</td><td>${f1(b.dist, 2)} UA</td></tr><tr><td>Elongazione dal Sole</td><td>${f1(b.elong, 0)}° ${b.east ? 'Est (sera)' : 'Ovest (mattino)'}</td></tr>`; }
  const dims = o.size && o.size[0] ? `${f1(o.size[0], o.size[0] < 10 ? 1 : 0)}′${o.size[1] && o.size[1] !== o.size[0] ? ' × ' + f1(o.size[1], o.size[1] < 10 ? 1 : 0) + '′' : ''}` : '—';
  const distTxt = o.solar ? '—' : o.dist ? (o.dist >= 1e6 ? f1(o.dist / 1e6, 2) + ' Mal' : o.dist >= 1000 ? Math.round(o.dist).toLocaleString('it-IT') + ' al' : f1(o.dist, 1) + ' al') : '—';
  const zd = +S.set.zenDeg;
  const zenRow = r.zenIv.length ? `Entro ${zd}° dallo zenit: <b>${r.zenIv.map((v) => fmtT(v[0], tz) + '–' + fmtT(v[1], tz)).join(', ')}</b> · distanza minima <b>${f1(r.zenMin)}°</b>${r.zenMin < 0.5 ? ' (passa praticamente per lo zenit)' : ''}` : `Non arriva a ${zd}° dallo zenit (altezza massima ${f1(r.maxAlt, 0)}°, distanza minima ${f1(r.zenMin, 0)}°).`;
  const live = r.alt > 0 ? (90 - r.alt <= zd ? `<span class="zen">${IC.zen} ORA a ${f1(90 - r.alt)}° dallo zenit</span>` : `Ora a ${f1(90 - r.alt, 0)}° dallo zenit`) : 'Ora sotto l’orizzonte';
  let circ = '', circSum = '';
  if (r.circ) { const pp = E.polarPosition(r.H, loc.lat); circ = ssec('sh-circ', 'Circumpolare', `Non tramonta mai a questa latitudine. In questo momento si trova <b>${esc(pp.text)}</b> (${esc(pp.vertical)} il polo), a ${f1(Math.abs(90 - Math.abs(r.dec)), 1)}° dal polo celeste.`, esc(pp.text)); }
  else if (r.never) circ = ssec('sh-circ', 'Non sorge', 'Resta sempre sotto l’orizzonte per le coordinate selezionate.', '');
  const insts = allInst().map((i) => ({ i, a: assess(r, i) })), actA = insts.find((x) => x.i.id === S.activeInst) || insts[0];
  const detI = ({ i, a }) => `<details class="inst"><summary>${lvBadge(a)} <b>${esc(instLabel(i))}</b>${i.status && i.status !== 'Disponibile' ? ' <em class="mut">(' + esc(i.status) + ')</em>' : ''}</summary><ul>${a.why.map((w) => `<li>${esc(w)}</li>`).join('')}${a.ep ? `<li>Consigliato: <b>${esc(a.ep.name)}</b> → ${Math.round(a.ep.M)}× · campo ${f1(a.ep.tfov, 2)}° (${f1(a.ep.tfov * 60, 0)}′)</li>` : ''}</ul></details>`;
  const instHTML = [['Strumenti personali', insts.filter((x) => x.i.scope === 'personal')], ...S.inst.assocs.map((as) => ['Associazione · ' + (as.name || 'senza nome'), insts.filter((x) => x.i.scope === 'assoc' && x.i.assocId === as.id)])].filter((g) => g[1].length).map(([t, l]) => `<h5>${esc(t)}</h5>` + l.map(detI).join('')).join('');
  const posBody = `<table class="kv"><tr><td>Altezza sull’orizzonte</td><td><b>${f1(r.alt, 1)}°</b>${r.alt < 0 ? ' (sotto l’orizzonte)' : ''}</td></tr><tr><td>Azimut</td><td><b>${f1(r.az, 1)}° ${E.compass(r.az)}</b></td></tr></table><div class="pl">${live}<br>Distanza dalla Luna: ${o.sid === 'moon' ? '—' : fmtDeg(r.moonSep)}</div>`;
  const passBody = `<div class="grid3"><div><i>Sorge</i><b>${ev.rises.length ? fmtTD(ev.rises[0], jr, tz) : '—'}</b><small>${ev.rises.length ? 'az ' + f1(azAt(r, ev.rises[0]), 0) + '° ' + E.compass(azAt(r, ev.rises[0])) : ''}</small></div><div><i>Culmina</i><b>${tr ? fmtTD(tr.jd, jr, tz) : '—'}</b><small>${tr ? 'alt ' + f1(tr.alt, 1) + '°' : ''}</small></div><div><i>Tramonta</i><b>${ev.sets.length ? fmtTD(ev.sets[0], jr, tz) : '—'}</b><small>${ev.sets.length ? 'az ' + f1(azAt(r, ev.sets[0]), 0) + '° ' + E.compass(azAt(r, ev.sets[0])) : ''}</small></div></div>${lo && r.circ ? `<small class="mut">Culmine inferiore ${fmtTD(lo.jd, jr, tz)} a ${f1(lo.alt, 1)}°</small>` : ''}<div class="hint">Orari in ${esc(tzLabel(jr, tz))}${tz === 'UTC' ? '' : ' (' + esc(tz === 'Etc/GMT-1' ? 'UTC+1 fisso' : tz) + ')'}</div>`;
  const magBody = `<table class="kv"><tr><td>${o.type === 'STAR' || o.type === 'DS' ? 'Apparente (V)' : 'Apparente (integrata)'}</td><td><b>${fmtMag(r.mag)}</b></td></tr><tr><td>Assoluta</td><td>${abs == null ? '—' : fmtMag(abs)}${o.solar ? ' <small class="mut">(H, a 1 UA)</small>' : ''}</td></tr><tr><td>Superficiale</td><td>${sb == null ? '—' : f1(sb, 1) + ' mag/arcmin²'}</td></tr>${o.sep ? `<tr><td>Doppia</td><td>sep. ${f1(o.sep, 1)}″ · mag ${fmtMag(o.mag)} / ${fmtMag(o.mag2)}</td></tr>` : ''}${o.spec ? `<tr><td>Tipo spettrale</td><td>${esc(o.spec)}</td></tr>` : ''}<tr><td>Dimensioni</td><td>${dims}</td></tr><tr><td>Distanza</td><td>${distTxt}</td></tr>${extraSolar}</table>`;
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="sh-in"><div class="sh-hd"><button class="x" data-act="close" aria-label="Chiudi">${IC.x}</button>
    <div class="sh-t"><span class="ico big">${typeIcon[o.type] || ''}</span><div><h2>${esc(o.id)}</h2><p>${esc(typeName(o))} · ${esc(conName(conOfRec(r)))}${o.small ? ' <small>(stimata)</small>' : ''}</p></div></div>
    ${allNames.length > 1 ? `<div class="aka">${allNames.slice(1).map((n) => `<span>${esc(n)}</span>`).join('')}</div>` : ''}
    <div class="qline"><span><i>Altezza</i>${f1(r.alt, 0)}°</span><span><i>Azimut</i>${f1(r.az, 0)}° ${E.compass(r.az)}</span></div>
    <div class="acts"><button class="btn pri" data-act="current" data-arg="${esc(key)}">Osserva ora</button><button class="btn" data-act="o1" data-arg="${esc(key)}">Oggetto 1</button><button class="btn" data-act="o2" data-arg="${esc(key)}">Oggetto 2</button><button class="btn ${st.fav ? 'on' : ''}" data-act="fav" data-arg="${esc(key)}">${IC.star} Lista</button><button class="btn ${st.done ? 'on' : ''}" data-act="done" data-arg="${esc(key)}">${st.done ? IC.check + ' Osservato' : 'Segna osservato'}</button></div></div>
    ${ssec('sh-pos', 'Posizione adesso', posBody, r.alt >= 0 ? `Alt ${f1(r.alt, 0)}° · ${E.compass(r.az)}` : 'sotto l’orizzonte')}
    ${ssec('sh-pass', 'Sorgere · culmine · tramonto', passBody, tr ? 'culmina ' + fmtT(tr.jd, tz) : '')}
    ${ssec('sh-zen', 'Zenit', zenRow, r.zenIv.length ? 'entro ' + zd + '° ' + fmtT(r.zenIv[0][0], tz) : 'non raggiunto')}${circ}
    ${ssec('sh-mag', 'Magnitudini e dati', magBody, fmtMag(r.mag) + ' mag')}
    ${ssec('sh-coord', 'Coordinate celesti', `<table class="kv">${coords}</table>`, '')}
    ${ssec('sh-inst', 'Osservabilità con i tuoi strumenti', instHTML || '<span class="mut">Aggiungi strumenti nella scheda Attrezzatura.</span>', actA ? LV[actA.a.level] : '')}
    ${ssec('sh-note', 'Note personali', `<textarea data-note="${esc(key)}" placeholder="Condizioni, impressioni, schizzi…">${esc(st.note || '')}</textarea>`, st.note ? 'presenti' : '')}</div>`;
  delete sheet.dataset.form; sheet.classList.add('open'); sheet.scrollTop = 0; document.body.classList.add('noscroll');
}
function closeSheet() { $('#sheet').classList.remove('open'); document.body.classList.remove('noscroll'); }
// ---------- Percorsi ----------
function routeSig() { return [SNAP.jdR | 0, Math.round(SNAP.jdR * 48), S.set.hours, S.activeInst, S.set.stopMin, S.set.hopMax, S.set.minAlt, S.set.onlyDark, S.locId].join('|'); }
function regenRoutes(force) { const sig = routeSig(); if (!force && sig === ROUTES_KEY && ROUTES.length) return; ROUTES_KEY = sig; ROUTES = buildRoutes(); ROUTE_SEL = Math.min(ROUTE_SEL, Math.max(0, ROUTES.length - 1)); }
function routeHTML(rt, n) {
  const tz = SNAP.tz, inst = activeInst(), sel = n === ROUTE_SEL;
  const steps = rt.steps.map((s, k) => {
    const r = SNAP.byKey.get(s.key); if (!r) return ''; const cur = S.current === s.key;
    const hop = s.hop ? `<div class="hop">${IC.hop} salto di <b>${fmtDeg(s.hop.d)}</b> verso <b>${s.hop.dirIt}</b> (≈ ${f1(s.hop.d / (inst.kind === 'bino' ? (+inst.fov || 5) : 5), 1)} campi)</div>` : (s.anchor ? `<div class="hop">${IC.anchor} parti da <b>${esc(s.anchor.r.o.id)}</b> (${fmtDeg(s.anchor.d)} a ${s.anchor.dir} dell’obiettivo)</div>` : '');
    return `<li class="stp ${cur ? 'cur' : ''}" data-act="routestop" data-arg="${n}:${k}">${hop}<div class="srow"><span class="n">${k + 1}</span><b>${esc(r.o.id)}</b><span class="mut">${esc(displayTitle(r.o).sub)}</span><span class="tm">${fmtT(s.jd, tz)}</span></div><div class="smeta">${esc(typeName(r.o))} · ${fmtMag(r.mag)} mag · alt ${f1(s.alt, 0)}° · ${lvBadgeText({ level: s.level })}${s.ep ? ' · ' + esc(s.ep.name) + ' ' + Math.round(s.ep.M) + '×' : ''}</div></li>`;
  }).join('');
  return `<section class="card route ${sel ? 'sel' : ''}"><div class="rt-h" data-act="routesel" data-arg="${n}"><div><b>${esc(rt.title)}</b><small>${rt.steps.length} tappe · ~${rt.dur} min · salto max ${f1(rt.hopMax, 0)}° · ${esc(rt.inst)}</small></div><button class="btn pri sm" data-act="routego" data-arg="${n}">Avvia</button></div>${sel ? `<ol class="steps">${steps}</ol>` : ''}</section>`;
}
function renderHop() {
  regenRoutes(false); const inst = activeInst();
  const setBody = `<div class="row2">${fld('Strumento', `<select id="instsel" data-act-change="inst">${instOptions()}</select>`)}${fld('Minuti per tappa', `<input type="number" min="3" max="60" data-bind="set.stopMin" value="${S.set.stopMin}">`)}</div>
    <div class="row2">${fld('Salto massimo (°, 0 = auto)', `<input type="number" min="0" max="40" step="0.5" data-bind="set.hopMax" value="${S.set.hopMax}">`)}${fld('Raggio suggerimenti live (°)', `<input type="number" min="1" max="30" step="0.5" data-bind="set.navRadius" value="${S.set.navRadius}">`)}</div>
    <div class="hint">I percorsi partono dalle <b>${fmtT(SNAP.jdR, SNAP.tz)}</b> (ora scelta) e proseguono per ${Math.max(SNAP.hs / 6, 2)} h; sono pensati per <b>${esc(instLabel(inst))}</b>: ${inst.kind === 'eye' ? 'salti ampi tra stelle e asterismi' : inst.kind === 'bino' ? 'salti entro ' + f1(hopMaxFor(inst), 0) + '°' : 'salti fini, adatti al cercatore'}. Gli sciami meteorici non sono inclusi.</div>
    <button class="btn" data-act="regen">${IC.refresh} Rigenera percorsi</button>`;
  $('#tab-hop').innerHTML = `<section class="card skycard"><canvas id="sky" width="640" height="640" data-act="skyfs" aria-label="Mappa del cielo: tocca per ingrandire"></canvas><div class="legend"><span>N in alto · E a sinistra · zenit al centro</span><button class="btn sm" data-act="skyfs">${IC.expand} Ingrandisci</button></div></section>
    ${sec('hp-set', 'Impostazioni percorso', setBody, esc(instLabel(inst)))}
    ${ROUTES.length ? ROUTES.map(routeHTML).join('') : '<div class="empty">Nessun percorso possibile con questi parametri.<br><small>Prova ad ampliare l’arco di tempo, a cambiare strumento o a disattivare «solo cielo buio».</small></div>'}`;
  requestAnimationFrame(() => drawSky());
}
// mappa: proiezione azimutale, N in alto, E a sinistra; zoom e trascinamento nella vista a schermo intero
const SKY = { z: 1, x: 0, y: 0, open: false };
function drawSky(cvIn, full) {
  const cv = cvIn || $('#sky'); if (!cv || !SNAP) return; const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, S0 = Math.min(W, H), k = S0 / 640, view = full ? SKY : { z: 1, x: 0, y: 0 };
  const cx = W / 2 + view.x, cy = H / 2 + view.y, R = S0 / 2 - S0 * 0.055, z = view.z, cs = getComputedStyle(document.documentElement), col = (n) => cs.getPropertyValue(n).trim();
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, R * z); g.addColorStop(0, col('--sky0')); g.addColorStop(1, col('--sky1')); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * z, 0, 7); ctx.fill();
  ctx.strokeStyle = col('--line'); ctx.lineWidth = 1.2 * k; [1, 2 / 3, 1 / 3].forEach((q) => { ctx.beginPath(); ctx.arc(cx, cy, R * z * q, 0, 7); ctx.stroke(); });
  ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(cx - R * z, cy); ctx.lineTo(cx + R * z, cy); ctx.moveTo(cx, cy - R * z); ctx.lineTo(cx, cy + R * z); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = col('--mut'); ctx.font = `600 ${22 * k}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['N', 0, -1], ['S', 0, 1], ['E', -1, 0], ['O', 1, 0]].forEach(([t, dx, dy]) => ctx.fillText(t, cx + dx * (R * z + 18 * k), cy + dy * (R * z + 18 * k)));
  const P = (r) => { const rr = (90 - r.alt) / 90 * R * z, az = r.az * D2R; return [cx - rr * Math.sin(az), cy - rr * Math.cos(az)]; };
  const pts = []; if (full) SNAP._ptsBig = pts; else SNAP._pts = pts;
  const route = ROUTES[ROUTE_SEL], routeKeys = new Set(route ? route.steps.map((s) => s.key) : []), cur = currentRec(), boxes = [];
  const label = (txt, x, y, color, size) => { ctx.font = `${size * k}px system-ui`; const w = ctx.measureText(txt).width, b = [x, y - size * k, x + w, y + 2 * k]; if (x < 0 || x + w > W || y < 0 || y > H) return; if (boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return; boxes.push(b); ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(txt, x, y); };
  if (route) { ctx.strokeStyle = col('--acc2'); ctx.lineWidth = 1.3 * k; ctx.setLineDash([6 * k, 6 * k]); ctx.beginPath(); let first = true; route.steps.forEach((s) => { const r = SNAP.byKey.get(s.key); if (!r || r.alt < 0) return; const [x, y] = P(r); first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; }); ctx.stroke(); ctx.setLineDash([]); }
  const zs = 1 + (z - 1) * 0.12, order = SNAP.recs.slice().sort((a, b) => b.mag - a.mag);
  for (const r of order) {
    if (r.alt < 0) continue; const o = r.o, isRoute = routeKeys.has(o.key), isCur = cur === r; let show = false, rad = 2, c = col('--tx'), ring = false;
    if (o.solar) { show = !o.small || r.mag < 9 || isRoute || isCur; rad = o.sid === 'sun' || o.sid === 'moon' ? 6.5 : o.small ? 2.8 : 4; c = o.small ? col('--acc2') : SOLAR_COL[o.sid]; }
    else if (o.type === 'STAR' || (o.type === 'DS' && !(o.size && o.size[0]))) { if (o.mag < (z >= 3 ? 4.2 : z >= 1.8 ? 3.4 : 2.8) || isRoute || isCur) { show = true; rad = clamp(3.1 - o.mag * 0.42, 1.0, 3.6); } }
    else if (isRoute || isCur || (z >= 2 && (o.id.startsWith('M ') || r.mag < 6)) || (z < 2 && r.mag < 4.6)) { show = true; rad = 2.8; c = col('--acc'); ring = true; }
    if (!show) continue; const [x, y] = P(r); const rr = rad * k * zs; pts.push([x, y, o.key]);
    ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); if (ring) { ctx.strokeStyle = c; ctx.lineWidth = 1.3 * k; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); }
    let lbl = null;
    if (o.solar && !o.small && !['uranus', 'neptune'].includes(o.sid)) lbl = o.id; else if (o.small && (z >= 2 || isRoute || isCur)) lbl = o.id.replace(/\s*\(.*\)$/, '');
    else if (o.type === 'STAR' && ((o.mag < 0.6) || (z >= 1.8 && o.mag < 2.0) || (z >= 3 && o.mag < 3.2))) lbl = o.id; else if (ring && z >= 2.5 && o.id.startsWith('M ')) lbl = o.id;
    if (lbl) label(lbl, x + rr + 4 * k, y - 4 * k, col('--tx'), 14);
  }
  if (route) route.steps.forEach((s, i) => { const r = SNAP.byKey.get(s.key); if (!r || r.alt < 0) return; const [x, y] = P(r); ctx.fillStyle = col('--acc2'); ctx.font = `700 ${13 * k}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(i + 1, x, y - 7 * k); });
  if (cur && cur.alt >= 0) { const [x, y] = P(cur); ctx.strokeStyle = col('--ok'); ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(x, y, 9 * k, 0, 7); ctx.stroke(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(x, y, 14 * k, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = col('--mut'); ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(cx - 5 * k, cy); ctx.lineTo(cx + 5 * k, cy); ctx.moveTo(cx, cy - 5 * k); ctx.lineTo(cx, cy + 5 * k); ctx.stroke();
}
function skyOpen() { SKY.open = true; SKY.z = 1; SKY.x = 0; SKY.y = 0; $('#skyfs').classList.add('open'); sizeSkyBig(); }
function skyClose() { SKY.open = false; $('#skyfs').classList.remove('open'); }
function sizeSkyBig() { const cv = $('#skybig'), d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); drawSky(cv, true); }
function initSkyBig() {
  const cv = $('#skybig'), ptrs = new Map(); let moved = 0, last = null;
  const toCanvas = (e) => { const rc = cv.getBoundingClientRect(); return [(e.clientX - rc.left) * cv.width / rc.width, (e.clientY - rc.top) * cv.height / rc.height]; };
  const zoomAt = (f, px, py) => { const nz = clamp(SKY.z * f, 1, 10), r = nz / SKY.z, cx = cv.width / 2; SKY.x = px - cx - (px - cx - SKY.x) * r; SKY.y = py - cv.height / 2 - (py - cv.height / 2 - SKY.y) * r; SKY.z = nz; if (nz === 1) { SKY.x = 0; SKY.y = 0; } drawSky(cv, true); };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, toCanvas(e)); moved = 0; last = null; });
  cv.addEventListener('pointermove', (e) => { if (!ptrs.has(e.pointerId)) return; const p = toCanvas(e), old = ptrs.get(e.pointerId);
    if (ptrs.size === 1) { SKY.x += p[0] - old[0]; SKY.y += p[1] - old[1]; moved += Math.abs(p[0] - old[0]) + Math.abs(p[1] - old[1]); ptrs.set(e.pointerId, p); drawSky(cv, true); }
    else if (ptrs.size === 2) { ptrs.set(e.pointerId, p); const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (last) { zoomAt(d / last.d, m[0], m[1]); SKY.x += m[0] - last.m[0]; SKY.y += m[1] - last.m[1]; drawSky(cv, true); } last = { d, m }; moved += 99; } });
  const up = (e) => { if (ptrs.size === 1 && moved < 12 * (window.devicePixelRatio || 1) && ptrs.has(e.pointerId)) { const [x, y] = toCanvas(e); let b = null, bd = 34 * (cv.width / 640); (SNAP._ptsBig || []).forEach((p) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = p[2]; } }); if (b) openSheet(b); } ptrs.delete(e.pointerId); last = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); last = null; });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = toCanvas(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, x, y); }, { passive: false });
  window.addEventListener('resize', () => { if (SKY.open) sizeSkyBig(); });
  SKY.zoomBtn = (f) => zoomAt(f, cv.width / 2, cv.height / 2);
}
// ---------- Stagioni ----------
function showersHTML() {
  const ref = SNAP.ref.getTime(), list = Showers.LIST.map((sh) => showerStatus(sh, ref)).sort((a, b) => a.it.pk - b.it.pk);
  const stLabel = { peak: 'massimo', active: 'in corso', soon: 'tra poco', future: '' };
  return list.map((x) => {
    const sh = x.sh, nt = showerNights(sh, x.it, SNAP.loc), per = `${fmtShDate(x.it.s)} – ${fmtShDate(x.it.e)}`;
    const best = nt.top.filter((n) => n.score > 0).map((n) => `<li>${fmtShDate(n.ms)}: <b>${nightQuality(n.score)}</b> · radiante fino a ${f1(n.bestAlt, 0)}°${n.bestH ? ' alle ' + fmtT(E.jdFromDate(n.bestH), SNAP.tz) : ''} · Luna ${Math.round(n.illum * 100)}%</li>`).join('');
    return `<details class="inst sh ${x.status}"><summary>${IC.meteor} <b>${esc(sh.name)}</b> <span class="mut">massimo ${fmtShDate(x.it.pk)} · ZHR ${sh.zhr}</span>${stLabel[x.status] ? ` <span class="tagk">${stLabel[x.status]}</span>` : ''}</summary>
      <table class="kv"><tr><td>Periodo</td><td>${per}</td></tr><tr><td>Massimo</td><td>${fmtShDate(x.it.pk)} (${peakWords(x.dPeak)})</td></tr><tr><td>Radiante (J2000)</td><td>AR ${E.fmtRA(sh.ra)} · Dec ${E.fmtDec(sh.dec)}<br><small class="mut">${f1(sh.ra, 1)}° / ${f1(sh.dec, 1)}° · ${esc(conName(guessCon(sh.ra, sh.dec)))}</small></td></tr><tr><td>Velocità</td><td>${sh.speed} km/s</td></tr><tr><td>ZHR</td><td>${sh.zhr} meteore/ora</td></tr>${sh.parent ? `<tr><td>Corpo progenitore</td><td>${esc(sh.parent)}</td></tr>` : ''}<tr><td>Indice di popolazione</td><td>${sh.r}</td></tr></table>
      ${sh.note ? `<div class="hint">${esc(sh.note)}</div>` : ''}<h5>Notti migliori a ${esc(SNAP.loc.name)}</h5>${best ? `<ul>${best}</ul>` : '<div class="muted">Radiante troppo basso o cielo non buio in questo periodo.</div>'}</details>`;
  }).join('');
}
function renderSeasons() {
  const loc = curLoc(), north = loc.lat >= 0, opts = seasonOptions(north), res = computeSeason(S.set.season), inst = activeInst();
  const fmt = (ms) => new Date(ms).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const rows = res.rows.map((x) => Object.assign(x, { lv: quickLevel(x.o, inst) })).filter((x) => !S.set.onlyObservable || x.lv.level >= 1);
  const groups = {}; rows.forEach((x) => { const g = groupOfAny(x.o); (groups[g] = groups[g] || []).push(x); });
  const conCnt = {}; rows.filter((x) => x.o.id.startsWith('M ') || x.o.mag < 2.5).forEach((x) => { const c = x.o.con; if (c) conCnt[c] = (conCnt[c] || 0) + x.frac; });
  const top = Object.keys(conCnt).sort((a, b) => conCnt[b] - conCnt[a]).slice(0, 10);
  const mon = (d) => d.toLocaleDateString('it-IT', { month: 'long', timeZone: SNAP.tz });
  const order = ['sol', 'star', 'dbl', 'cl', 'neb', 'gal', 'user'];
  const body = order.filter((g) => groups[g]).map((g) => {
    const l = groups[g].sort((a, b) => b.frac - a.frac || a.o.mag - b.o.mag), all = SEASON_SHOW[g], shown = all ? l : l.slice(0, 12), lab = TYPE_GROUPS.find((t) => t[0] === g)[1];
    return sec('ss-' + g, lab, shown.map((x) => `<div class="srow2" data-act="open" data-arg="${esc(x.o.key)}"><span class="ico">${typeIcon[x.o.type] || ''}</span><div class="nm"><b>${esc(x.o.id)}</b> <span class="sub">${esc(displayTitle(x.o).sub)}</span><div class="alt">${esc(conName(x.o.con))} · migliore: ${x.bestD ? mon(x.bestD) : '—'} · alt max ${f1(x.best, 0)}°</div></div><div class="bar"><i style="width:${Math.round(x.frac * 100)}%"></i></div><span class="mg">${fmtMag(x.o.mag)}</span>${lvBadgeText(x.lv)}</div>`).join('') + (l.length > 12 ? `<button class="btn sm" data-act="seasonmore" data-arg="${g}">${all ? 'Mostra meno' : 'Mostra tutti (' + l.length + ')'}</button>` : ''), String(l.length));
  }).join('');
  const nextSh = Showers.LIST.map((sh) => showerStatus(sh, SNAP.ref.getTime())).sort((a, b) => a.it.pk - b.it.pk)[0];
  $('#tab-seasons').innerHTML = sec('ss-set', 'Periodo e strumento', `<div class="row2">${fld('Stagione', selectHTML('seas', opts.map((o) => [o.k, o.n]), S.set.season, 'set.season'))}${fld('Ora di osservazione', selectHTML('shour', [20, 21, 22, 23, 24].map((h) => [h, h + ':00']), S.set.seasonHour, 'set.seasonHour'))}</div>
    ${fld('Strumento', `<select data-act-change="inst">${instOptions()}</select>`)}
    <div class="hint">${esc(opts.find((o) => o.k === (S.set.season === 'cur' ? 'cur' : S.set.season)).n)} · dal ${fmt(res.a)} al ${fmt(res.b)} · ${north ? 'emisfero nord' : 'emisfero sud'} · ore ${res.hh}:00 ora locale. La barra mostra per quanta parte del periodo l’oggetto è alto (≥ 30°) con cielo buio.</div>`, esc(instLabel(inst)))
    + sec('ss-over', 'Panoramica', `<div class="chips static">${top.length ? top.map((c) => `<span class="chip">${esc(conName(c))}</span>`).join('') : '<span class="mut">—</span>'}</div><div class="hint">${rows.length} oggetti ben posizionati nel periodo scelto, per ${esc(instLabel(inst))}.</div>`, rows.length + ' oggetti')
    + sec('ss-show', 'Sciami meteorici', showersHTML(), nextSh ? esc(nextSh.sh.name) + ' ' + fmtShDate(nextSh.it.pk) : '') + body;
}
// ---------- Strumenti ----------
function renderTools() {
  const names = OBJS.map((o) => `<option value="${esc(o.id)}">${esc(o.names.slice(0, 2).join(' · '))}</option>`).join('');
  const zen = SNAP.recs.filter((r) => r.zenIv.length && (r.o.solar || r.o.mag <= 6.5 || r.o.src === 'user')).sort((a, b) => a.zenIv[0][0] - b.zenIv[0][0]);
  const al = SNAP.alerts;
  $('#tab-tools').innerHTML = sec('tl-dist', 'Distanza angolare', `<datalist id="objs">${names}</datalist>
    <div class="row2">${fld('Oggetto 1', `<input id="d1" list="objs" placeholder="es. M31" value="${esc(OBJ1 ? OBJ1.o.id : '')}">`)}${fld('Oggetto 2', `<input id="d2" list="objs" placeholder="es. M33" value="${esc(OBJ2 ? OBJ2.o.id : '')}">`)}</div>
    <div class="row2"><button class="btn pri" data-act="dist">Calcola</button><button class="btn" data-act="swap">${IC.pair} Inverti</button></div><div id="distout"></div>
    <div class="hint">Puoi anche aprire un oggetto e premere «Oggetto 1» / «Oggetto 2». Il calcolo usa le coordinate attuali (Luna e pianeti all’istante scelto).</div>`, '')
    + sec('tl-alert', 'Avvisi', `<div class="row2">${fld('Zenit: avvisa entro (°)', `<input type="number" min="0.5" max="45" step="0.5" data-bind="set.zenDeg" value="${S.set.zenDeg}">`)}${fld('Vicinanza oggetti entro (°)', `<input type="number" min="0.1" max="30" step="0.1" data-bind="set.proxDeg" value="${S.set.proxDeg}">`)}</div>
    <label class="tg"><input type="checkbox" data-bind="set.notify" ${S.set.notify ? 'checked' : ''}><span>Notifiche quando scatta un avviso (con l’app aperta)</span></label>
    <button class="btn sm" data-act="askperm">Consenti notifiche</button>`, 'zenit ' + S.set.zenDeg + '° · vicinanza ' + S.set.proxDeg + '°')
    + sec('tl-prox', `Vicinanze ≤ ${S.set.proxDeg}° <small>(Luna e pianeti)</small>`, al.prox.length ? al.prox.map((p) => `<div class="alert prox ${p.isNow ? 'now' : ''}" data-act="open" data-arg="${esc(p.a.o.key)}">${IC.pair} <b>${esc(p.a.o.id)}</b> – <b>${esc(p.b.o.id)}</b>: ${p.isNow ? 'ora a ' + fmtDeg(p.now) : 'minimo ' + fmtDeg(p.min) + ' alle ' + fmtT(p.jd, SNAP.tz)}${p.occ ? ' · <em>possibile occultazione</em>' : ''}</div>`).join('') : '<div class="muted">Nessuna vicinanza nel periodo considerato (±' + Math.max(3, S.set.hours) + ' h).</div>', String(al.prox.length))
    + sec('tl-zen', `Zenit entro ${S.set.zenDeg}° <small>(prossime 12 h)</small>`, zen.length ? zen.map((r) => `<div class="srow2" data-act="open" data-arg="${esc(r.o.key)}"><span class="ico">${typeIcon[r.o.type] || ''}</span><div class="nm"><b>${esc(r.o.id)}</b><div class="alt">${fmtT(r.zenIv[0][0], SNAP.tz)} – ${fmtT(r.zenIv[0][1], SNAP.tz)} · minimo ${f1(r.zenMin)}°</div></div><span class="mg">${fmtMag(r.mag)}</span></div>`).join('') : '<div class="muted">Nessun oggetto brillante passa entro questo limite.</div>', String(zen.length));
}
function doDist() {
  const a = findObject($('#d1').value), b = findObject($('#d2').value), out = $('#distout');
  if (!a || !b) { out.innerHTML = '<div class="alert">Seleziona due oggetti noti (digita il nome e scegli dall’elenco).</div>'; return; }
  const ra = rec(a), rb = rec(b), d = E.sep(ra.ra, ra.dec, rb.ra, rb.dec), pa = E.posAngle(ra.ra, ra.dec, rb.ra, rb.dec), inst = activeInst();
  let min = 1e9, mi = 0; for (let i = SNAP.wa; i <= SNAP.wb; i++) { const s = E.sep(a.solar ? ra.tr.ra[i] : ra.ra, a.solar ? ra.tr.dec[i] : ra.dec, b.solar ? rb.tr.ra[i] : rb.ra, b.solar ? rb.tr.dec[i] : rb.dec); if (s < min) { min = s; mi = i; } }
  const fov = inst.kind === 'bino' ? +inst.fov : 5;
  OBJ1 = ra; OBJ2 = rb;
  out.innerHTML = `<div class="distbox"><div class="big">${d < 1 ? f1(d * 60, 1) + '′' : f1(d, 2) + '°'}</div><div>${esc(a.id)} → ${esc(b.id)}<br><small>= ${f1(d, 3)}° · ${f1(d * 60, 1)}′ · angolo di posizione ${f1(pa, 0)}° (${E.COMPASS_IT[E.compass(pa)]} celeste) · ≈ ${f1(d / fov, 1)} campi da ${f1(fov, 0)}°</small></div></div>
    ${(a.solar || b.solar) && SNAP.hs ? `<div class="muted">Nell’arco scelto il minimo è ${fmtDeg(min)} alle ${fmtT(SNAP.jds[mi], SNAP.tz)}.</div>` : ''}<div class="muted">${ra.alt > 0 ? esc(a.id) + ' alt ' + f1(ra.alt, 0) + '°' : esc(a.id) + ' sotto l’orizzonte'} · ${rb.alt > 0 ? esc(b.id) + ' alt ' + f1(rb.alt, 0) + '°' : esc(b.id) + ' sotto l’orizzonte'}</div>`;
}

// ---------- Attrezzatura ----------
const fRatio = (i) => (+i.ap > 0 && +i.fl > 0 ? +i.fl / +i.ap : 0);
function instRow(i) {
  const act = S.activeInst === i.id;
  const det = i.kind === 'bino' ? `${i.mag}×${i.ap} · campo ${i.fov}°` : i.kind === 'scope' ? `Ø ${i.ap} mm · f ${i.fl} mm · f/${f1(fRatio(i), 1)}${i.eps && i.eps.length ? ' · ' + i.eps.length + ' oculari' : ''}${+i.barlow > 1 || (+i.barlow > 0 && +i.barlow < 1) ? ' · barlow ' + i.barlow + '×' : ''}` : 'Ø 7 mm';
  return `<div class="inst-row ${act ? 'act' : ''}"><div><b>${esc(i.name)}</b> <span class="tagk">${i.kind === 'bino' ? 'binocolo' : i.kind === 'scope' ? 'telescopio' : 'occhio'}</span><div class="alt">${esc(det)}${i.mount ? ' · ' + esc(i.mount) : ''}${i.status ? ' · ' + esc(i.status) : ''}${i.ref ? ' · ref. ' + esc(i.ref) : ''}</div>${i.notes ? '<div class="alt">' + esc(i.notes) + '</div>' : ''}</div>
    <div class="ia"><button class="btn sm ${act ? 'on' : ''}" data-act="useinst" data-arg="${i.id}">${act ? 'In uso' : 'Usa'}</button>${i.builtin ? '' : `<button class="btn sm" data-act="editinst" data-arg="${i.id}">Modifica</button><button class="btn sm danger" data-act="delinst" data-arg="${i.id}" aria-label="Elimina">${IC.x}</button>`}</div></div>`;
}
function assocBody(a) {
  const list = S.inst.assoc.filter((i) => i.assocId === a.id);
  return `${fld('Nome associazione di astrofili', `<input id="asn-${a.id}" value="${esc(a.name)}" placeholder="es. Associazione Astrofili …" autocomplete="off">`)}${fld('Sede / note', `<input id="asi-${a.id}" value="${esc(a.info || '')}" placeholder="indirizzo, contatti, orari serate" autocomplete="off">`)}
    <div class="row2"><button class="btn pri" data-act="assave" data-arg="${a.id}">Salva associazione</button><button class="btn danger" data-act="asdel" data-arg="${a.id}">Elimina associazione</button></div>
    <h5>Strumenti</h5>${list.length ? list.map((i) => instRow(Object.assign({ scope: 'assoc' }, i))).join('') : '<div class="muted pad">Nessuno strumento inserito (puoi aggiungerli in seguito).</div>'}
    <div class="row2"><button class="btn pri" data-act="addinst" data-arg="assoc:${a.id}">${IC.plus} Aggiungi strumento</button><button class="btn" data-act="exp" data-arg="inst-assoc:${a.id}">Esporta</button></div><div class="row2"><button class="btn" data-act="imp" data-arg="inst-assoc:${a.id}">Importa (unisci)</button><button class="btn" data-act="imp" data-arg="inst-assoc:${a.id}:replace">Importa (sostituisci)</button></div>`;
}
function renderGear() {
  const pers = `<div class="hint">Magnitudine limite del cielo e coordinate si impostano per ciascuna località (scheda Altro).</div>${[EYE, ...S.inst.personal].map(instRow).join('')}
    <div class="row2"><button class="btn pri" data-act="addinst" data-arg="personal">${IC.plus} Aggiungi strumento</button><button class="btn" data-act="exp" data-arg="inst-personal">Esporta</button></div><div class="row2"><button class="btn" data-act="imp" data-arg="inst-personal">Importa (unisci)</button><button class="btn" data-act="imp" data-arg="inst-personal-replace">Importa (sostituisci)</button></div>`;
  const as = S.inst.assocs.map((a) => sec('gr-as-' + a.id, esc(a.name || 'Nuova associazione'), assocBody(a), S.inst.assoc.filter((i) => i.assocId === a.id).length + ' strumenti')).join('');
  $('#tab-gear').innerHTML = sec('gr-pers', 'Strumenti personali', pers, S.inst.personal.length + ' strumenti') + `<h3 class="sech">Associazioni di astrofili</h3>` + (as || '<div class="muted pad">Nessuna associazione. Puoi aggiungerne quante ne servono: se fai parte di più associazioni, creane una per ciascuna.</div>')
    + `<div class="row2"><button class="btn pri" data-act="asadd">${IC.plus} Aggiungi associazione</button><button class="btn" data-act="imp" data-arg="inst-assoc-new">Importa associazione da file</button></div>`;
}
const instForm = (scope, id, assocId) => {
  const arr = scope === 'assoc' ? S.inst.assoc : S.inst.personal;
  const cur = id ? arr.find((x) => x.id === id) : { kind: 'scope', name: '', ap: 200, fl: 1000, mag: 10, fov: '', eps: [{ n: '25 mm Plössl', fl: 25, afov: 50 }, { n: '10 mm', fl: 10, afov: 60 }], barlow: 1, status: 'Disponibile' };
  if (scope === 'assoc') assocId = cur.assocId || assocId;
  const as = scope === 'assoc' ? S.inst.assocs.find((a) => a.id === assocId) : null;
  const epsTxt = (cur.eps || []).map((e) => `${e.n}, ${e.fl}, ${e.afov}`).join('\n');
  const f = $('#sheet'); f.innerHTML = `<div class="sh-in"><div class="sh-hd"><button class="x" data-act="close" aria-label="Chiudi">${IC.x}</button><h2>${id ? 'Modifica' : 'Nuovo'} strumento ${as ? '· ' + esc(as.name || 'associazione') : 'personale'}</h2></div>
    <form id="instform" class="form" autocomplete="off">${fld('Tipo', `<select name="kind"><option value="scope" ${cur.kind === 'scope' ? 'selected' : ''}>Telescopio</option><option value="bino" ${cur.kind === 'bino' ? 'selected' : ''}>Binocolo</option></select>`)}
    ${fld('Nome', `<input name="name" required value="${esc(cur.name)}" placeholder="es. Dobson 250 / Bino 10x50">`)}
    <div class="only-scope">${fld('Apertura (mm)', `<input name="ap" type="number" inputmode="decimal" step="any" min="10" value="${cur.kind === 'scope' ? cur.ap : ''}">`)}${fld('Focale (mm)', `<input name="fl" type="number" inputmode="decimal" step="any" min="10" value="${cur.kind === 'scope' ? cur.fl || '' : ''}">`)}
      <div class="calc">Rapporto focale: <b id="fr">—</b></div>
      ${fld('Barlow / riduttore (fattore, es. 2 o 0.63)', `<input name="barlow" type="number" inputmode="decimal" step="any" value="${cur.barlow || 1}">`)}${fld('Oculari (uno per riga: nome, focale mm, campo apparente °)', `<textarea name="eps" rows="4">${esc(epsTxt)}</textarea>`)}</div>
    <div class="only-bino"><div class="row2">${fld('Ingrandimento (×)', `<input name="mag" type="number" inputmode="decimal" step="any" min="1" value="${cur.kind === 'bino' ? cur.mag || '' : ''}" placeholder="es. 10">`)}${fld('Apertura (mm)', `<input name="apb" type="number" inputmode="decimal" step="any" min="10" value="${cur.kind === 'bino' ? cur.ap || '' : ''}" placeholder="es. 50">`)}</div>
      <div class="calc">Binocolo: <b id="bn">—</b></div>${fld('Campo reale (°, facoltativo)', `<input name="fov" type="number" inputmode="decimal" step="any" value="${cur.kind === 'bino' ? cur.fov || '' : ''}" placeholder="se vuoto lo stimo dall’ingrandimento">`)}</div>
    ${fld('Montatura', `<input name="mount" value="${esc(cur.mount || '')}" placeholder="es. Dobson, EQ6, altazimutale">`)}
    ${scope === 'assoc' ? fld('Stato', `<select name="status">${['Disponibile', 'In manutenzione', 'In prestito', 'Solo in sede'].map((s) => `<option ${cur.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`) + fld('Referente', `<input name="ref" value="${esc(cur.ref || '')}">`) : ''}
    ${fld('Note', `<textarea name="notes" rows="2">${esc(cur.notes || '')}</textarea>`)}<div class="row2"><button class="btn pri" type="submit">Salva</button><button class="btn" type="button" data-act="close">Chiudi</button></div></form></div>`;
  sheet_open(true); const form = $('#instform');
  const sync = () => { const k = form.kind.value, sc = k === 'scope'; $$('.only-scope', form).forEach((e) => (e.style.display = sc ? '' : 'none')); $$('.only-bino', form).forEach((e) => (e.style.display = sc ? 'none' : '')); form.ap.required = sc; form.fl.required = sc; form.mag.required = !sc; form.apb.required = !sc;
    const r = +form.fl.value / +form.ap.value; $('#fr').textContent = r > 0 && isFinite(r) ? 'f/' + r.toFixed(1).replace('.', ',') : '—'; $('#bn').textContent = +form.mag.value > 0 && +form.apb.value > 0 ? form.mag.value + '×' + form.apb.value + (+form.apb.value / +form.mag.value ? ' · pupilla di uscita ' + (+form.apb.value / +form.mag.value).toFixed(1).replace('.', ',') + ' mm' : '') : '—'; };
  form.addEventListener('input', sync); form.kind.onchange = sync; sync();
  form.onsubmit = (ev) => { ev.preventDefault(); const v = (n) => (form[n] ? form[n].value : ''); const rec2 = { id: id || uid(), kind: v('kind'), name: v('name').trim(), mount: v('mount'), notes: v('notes') };
    if (rec2.kind === 'scope') { rec2.ap = +v('ap'); rec2.fl = +v('fl'); rec2.barlow = +v('barlow') || 1; rec2.eps = v('eps').split('\n').map((l) => l.split(',').map((x) => x.trim())).filter((p) => p[0] && +p[1] > 0).map((p) => ({ n: p[0], fl: +p[1], afov: +p[2] || 50 })); rec2.fr = +(rec2.fl / rec2.ap).toFixed(2); }
    else { rec2.mag = +v('mag'); rec2.ap = +v('apb'); rec2.fov = +v('fov') || Math.round(Math.min(10, 60 / rec2.mag) * 10) / 10; }
    if (!(rec2.ap > 0)) return toast('Inserisci l’apertura');
    if (scope === 'assoc') { rec2.status = v('status'); rec2.ref = v('ref'); rec2.assocId = assocId; }
    const k = arr.findIndex((x) => x.id === rec2.id); if (k >= 0) arr[k] = rec2; else arr.push(rec2); save(); closeSheet(); fullRefresh(); toast('Strumento salvato'); };
};
function sheet_open(isForm) { const s = $('#sheet'); if (isForm) s.dataset.form = '1'; else delete s.dataset.form; s.classList.add('open'); s.scrollTop = 0; document.body.classList.add('noscroll'); }
// ---------- Altro: luoghi, impostazioni, dati ----------
function updAgo(ts) { if (!ts) return 'mai scaricati'; const d = Math.floor(ageDays(ts)); return d === 0 ? 'aggiornati oggi' : d === 1 ? 'aggiornati ieri' : `aggiornati ${d} giorni fa`; }
function renderMore() {
  const n = S.locs.length;
  const locs = S.locs.map((l, k) => `<div class="inst-row ${l.id === S.locId ? 'act' : ''}"><div><b>${esc(l.name)}</b><div class="alt">${f1(l.lat, 4)}°, ${f1(l.lon, 4)}° · ${l.elev || 0} m · ${esc(l.tz)} · limite ${f1(l.nelm || 5.5, 1)} mag</div></div><div class="ia"><button class="btn sm ico-b" data-act="locup" data-arg="${l.id}" aria-label="Sposta su" ${k === 0 ? 'disabled' : ''}>${IC.up}</button><button class="btn sm ico-b" data-act="locdown" data-arg="${l.id}" aria-label="Sposta giù" ${k === n - 1 ? 'disabled' : ''}>${IC.down}</button><button class="btn sm ${l.id === S.locId ? 'on' : ''}" data-act="useloc" data-arg="${l.id}">${l.id === S.locId ? 'Attiva' : 'Usa'}</button><button class="btn sm" data-act="editloc" data-arg="${l.id}">Modifica</button>${n > 1 ? `<button class="btn sm danger" data-act="delloc" data-arg="${l.id}" aria-label="Elimina">${IC.x}</button>` : ''}</div></div>`).join('');
  const nUser = S.userObjs.length, nUpd = S.catUpdates.length, nBase = C.build().length;
  const locBody = `${locs}<div class="row2"><button class="btn pri" data-act="addloc">${IC.plus} Nuova località</button><button class="btn" data-act="gps">${IC.pin} Usa GPS</button></div><div class="row2"><button class="btn" data-act="exp" data-arg="locs">Esporta</button><button class="btn" data-act="imp" data-arg="locs">Importa</button></div><div class="hint">Con le frecce ordini l’elenco come preferisci.</div>`;
  const updBody = `<div class="hint">Comete: ${SMALL.comets.length} · ${updAgo(SMALL.updated.c)}<br>Asteroidi: ${SMALL.asteroids.length} · ${updAgo(SMALL.updated.a)}<br>Promemoria: comete ogni 2 settimane, asteroidi ogni mese.</div>
    <label class="tg"><input type="checkbox" id="upd-c" checked><span>Comete</span></label><label class="tg"><input type="checkbox" id="upd-a" checked><span>Asteroidi</span></label>
    <button class="btn pri" data-act="updgo">${IC.refresh} Aggiorna dati</button><div id="updout" class="hint" aria-live="polite"></div>
    <label class="tg"><input type="checkbox" data-bind="set.autoUpd" ${S.set.autoUpd ? 'checked' : ''}><span>Aggiorna da solo all’avvio quando i dati sono scaduti</span></label>
    ${fld('Indirizzo dei dati (facoltativo)', `<input type="url" data-bind="set.dataUrl" value="${esc(S.set.dataUrl || '')}" placeholder="vuoto = indirizzo predefinito dell’app">`)}
    <h5>Da computer (file di interscambio)</h5><div class="hint">Se lo scarico diretto non funziona sul telefono, esegui sul PC <code>python3 tools/aggiorna_dati.py</code>: crea <code>starhopping-corpi-minori.json</code>. Spostalo sul telefono e importalo qui.</div>
    <div class="row2"><button class="btn" data-act="imp" data-arg="small">Importa file dal PC</button><button class="btn" data-act="exp" data-arg="small">Esporta file di interscambio</button></div>
    <h5>Visualizzazione</h5><div class="row2"><label class="tg"><input type="checkbox" data-bind="set.showCom" ${S.set.showCom ? 'checked' : ''}><span>Mostra comete</span></label><label class="tg"><input type="checkbox" data-bind="set.showAst" ${S.set.showAst ? 'checked' : ''}><span>Mostra asteroidi</span></label></div>
    <div class="row2">${fld('Comete: mag. limite', `<input type="number" step="0.5" data-bind="set.comMag" value="${S.set.comMag}">`)}${fld('Asteroidi: mag. limite', `<input type="number" step="0.5" data-bind="set.astMag" value="${S.set.astMag}">`)}</div>
    <div class="hint">Vengono mostrati al massimo 120 corpi, i più luminosi nell’arco scelto. Le magnitudini delle comete sono stime e possono differire molto dalla realtà.</div>`;
  const setBody = `<div class="row2">${fld('Altezza minima (°)', `<input type="number" min="0" max="60" data-bind="set.minAlt" value="${S.set.minAlt}">`)}${fld('Aggiorna elenco ogni (min)', selectHTML('refr', [[1, '1'], [5, '5'], [15, '15'], [30, '30']], S.set.refresh, 'set.refresh'))}</div>
    <div class="fld"><label>Sistema orario</label><select data-act-change="timesys">${[['local', 'Ora locale (CET / CEST, con ora legale)'], ['tmec', 'TMEC fisso (UTC+1 tutto l’anno)'], ['utc', 'UTC (tempo universale)']].map(([v, n]) => `<option value="${v}" ${S.set.timeSys === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div><div class="hint">Ora in uso: <b>${esc(tzLabel(SNAP.jdR, SNAP.tz))}</b>. Vale per orari, finestre, avvisi e data/ora scelta.</div>
    <label class="tg"><input type="checkbox" data-bind="set.red" ${S.set.red ? 'checked' : ''}><span>Modalità visione notturna (rosso)</span></label>`;
  const objBody = `<div class="hint">Catalogo di base v${esc(C.VERSION)}: ${nBase} oggetti · aggiornamenti importati: ${nUpd} · oggetti personali: ${nUser}. Gli oggetti personali non vengono mai sovrascritti dagli aggiornamenti.</div>
    <button class="btn pri" data-act="addobj">${IC.plus} Aggiungi oggetto personale</button>
    <div class="row2"><button class="btn" data-act="exp" data-arg="objs-all">Esporta elenco completo</button><button class="btn" data-act="exp" data-arg="objs-user">Esporta solo aggiunti</button></div>
    <div class="row2"><button class="btn" data-act="imp" data-arg="objs">Importa / integra catalogo</button><button class="btn danger" data-act="resetcat">Rimuovi aggiornamenti</button></div>
    ${S.userObjs.length ? `<h5>Oggetti personali</h5>${S.userObjs.map((u) => `<div class="inst-row"><div><b>${esc(u.id)}</b> <span class="tagk">${esc(C.TYPES[u.type] || u.type)}</span><div class="alt">${E.fmtRA(u.ra)} ${E.fmtDec(u.dec)} · mag ${fmtMag(u.mag)} · ${esc(conName(u.con))}</div></div><div class="ia"><button class="btn sm" data-act="editobj" data-arg="${esc(u.id)}">Modifica</button><button class="btn sm danger" data-act="delobj" data-arg="${esc(u.id)}" aria-label="Elimina">${IC.x}</button></div></div>`).join('')}` : ''}`;
  const bkBody = `<div class="row2"><button class="btn" data-act="exp" data-arg="all">Esporta tutto</button><button class="btn" data-act="imp" data-arg="all">Ripristina da file</button></div><div class="hint">StarHopping ${APP_VERSION} · calcoli astronomici locali, funziona offline. Precisione: Sole/pianeti ≈ 1–2′, Luna ≈ 0,03°.</div>`;
  $('#tab-more').innerHTML = sec('mr-loc', 'Località di osservazione', locBody, esc(curLoc().name)) + sec('mr-upd', 'Comete e asteroidi · Aggiorna dati', updBody, SMALL.comets.length + ' comete · ' + SMALL.asteroids.length + ' asteroidi')
    + sec('mr-set', 'Impostazioni', setBody, '') + sec('mr-obj', 'Oggetti e cataloghi', objBody, nUser + ' personali') + sec('mr-bk', 'Backup', bkBody, '');
}
function locForm(id) {
  const cur = id ? S.locs.find((l) => l.id === id) : { name: '', lat: '', lon: '', elev: 0, tz: DEV_TZ, nelm: 5.5 };
  $('#sheet').innerHTML = `<div class="sh-in"><div class="sh-hd"><button class="x" data-act="close" aria-label="Chiudi">${IC.x}</button><h2>${id ? 'Modifica' : 'Nuova'} località</h2></div><form id="locform" class="form">${fld('Nome', `<input name="name" required value="${esc(cur.name)}">`)}
    <div class="row2">${fld('Latitudine (° N positivo)', `<input name="lat" required value="${cur.lat}" placeholder="41.9028 oppure 41 54 10">`)}${fld('Longitudine (° E positivo)', `<input name="lon" required value="${cur.lon}" placeholder="12.4964 oppure 12 29 47">`)}</div>
    <div class="row2">${fld('Quota (m)', `<input name="elev" type="number" value="${cur.elev || 0}">`)}${fld('Magnitudine limite a occhio nudo', `<input name="nelm" type="number" step="0.1" min="3" max="7.5" value="${cur.nelm || 5.5}">`)}</div>
    ${fld('Fuso orario (IANA)', `<input name="tz" value="${esc(cur.tz)}" placeholder="Europe/Rome">`)}<div class="hint">Magnitudine limite: circa 4,5 in città, 5,5 in periferia, 6,5 in cielo scuro.</div>
    <div class="row2"><button class="btn pri" type="submit">Salva</button><button class="btn" type="button" data-act="close">Annulla</button></div></form></div>`; sheet_open(true);
  $('#locform').onsubmit = (ev) => { ev.preventDefault(); const f = ev.target, lat = E.parseDec(f.lat.value), lon = E.parseDec(f.lon.value);
    if (isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return toast('Coordinate non valide');
    try { new Intl.DateTimeFormat('it', { timeZone: f.tz.value }); } catch (e) { return toast('Fuso orario non valido (es. Europe/Rome)'); }
    const l = { id: id || uid(), name: f.name.value.trim(), lat, lon, elev: +f.elev.value || 0, tz: f.tz.value.trim(), nelm: +f.nelm.value || 5.5 };
    const k = S.locs.findIndex((x) => x.id === l.id); if (k >= 0) S.locs[k] = l; else S.locs.push(l); S.locId = l.id; save(); closeSheet(); fullRefresh(); toast('Località salvata e attivata'); };
}
function objForm(id) {
  const cur = id ? S.userObjs.find((u) => u.id === id) : { id: '', names: [], type: 'GAL', ra: '', dec: '', mag: 10, size: [0, 0], con: '', dist: '' };
  const raTxt = cur.ra === '' ? '' : E.fmtRA(cur.ra).replace(/[hms]/g, ' ').replace(/\s+/g, ' ').trim(), decTxt = cur.dec === '' ? '' : E.fmtDec(cur.dec).replace(/[°′″]/g, ' ').replace('−', '-').replace(/\s+/g, ' ').trim();
  $('#sheet').innerHTML = `<div class="sh-in"><div class="sh-hd"><button class="x" data-act="close" aria-label="Chiudi">${IC.x}</button><h2>${id ? 'Modifica' : 'Nuovo'} oggetto personale</h2></div><form id="objform" class="form">
    ${fld('Sigla / nome principale', `<input name="id" required value="${esc(cur.id)}" placeholder="es. Cometa C/2026 A1, NGC 2403…">`)}${fld('Altre nomenclature (separate da ;)', `<input name="names" value="${esc((cur.names || []).join('; '))}" placeholder="es. NGC 2403; C 7">`)}
    ${fld('Tipo', `<select name="type">${['GAL', 'OC', 'GC', 'EN', 'RN', 'PN', 'SNR', 'AST', 'DS', 'STAR', 'USER'].map((t) => `<option value="${t}" ${cur.type === t ? 'selected' : ''}>${C.TYPES[t]}</option>`).join('')}</select>`)}
    <div class="row2">${fld('Ascensione retta J2000 (hh mm ss o gradi)', `<input name="ra" required value="${esc(raTxt)}" placeholder="07 36 51">`)}${fld('Declinazione J2000 (±gg mm ss)', `<input name="dec" required value="${esc(decTxt)}" placeholder="+65 36 09">`)}</div>
    <div class="row2">${fld('Magnitudine apparente', `<input name="mag" type="number" step="0.1" required value="${cur.mag}">`)}${fld('Dimensioni (′, es. 21x10)', `<input name="size" value="${cur.size && cur.size[0] ? (cur.size[1] && cur.size[1] !== cur.size[0] ? cur.size[0] + 'x' + cur.size[1] : cur.size[0]) : ''}">`)}</div>
    <div class="row2">${fld('Distanza (anni luce, opz.)', `<input name="dist" type="number" step="any" value="${cur.dist || ''}">`)}${fld('Costellazione (sigla, opz.)', `<input name="con" value="${esc(cur.con || '')}" placeholder="auto">`)}</div>
    <div class="row2"><button class="btn pri" type="submit">Salva</button><button class="btn" type="button" data-act="close">Annulla</button></div></form></div>`; sheet_open(true);
  $('#objform').onsubmit = (ev) => { ev.preventDefault(); const f = ev.target, ra = E.parseRA(f.ra.value), dec = E.parseDec(f.dec.value);
    if (isNaN(ra) || isNaN(dec) || ra < 0 || ra >= 360 || Math.abs(dec) > 90) return toast('Coordinate non valide');
    const raFinal = /\s|:|h/i.test(f.ra.value.trim()) ? ra : (+f.ra.value > 24 ? ra : ra * 15); // un solo numero <=24 => ore
    const u = { id: f.id.value.trim(), names: f.names.value.split(';').map((x) => x.trim()).filter(Boolean), type: f.type.value, ra: raFinal, dec, mag: +f.mag.value, size: C.parseSize(f.size.value || '0'), dist: +f.dist.value || 0, con: f.con.value.trim() || guessCon(raFinal, dec) };
    const clash = findObject(u.id); if (clash && !(id && clash.src === 'user' && clash.id === id)) return toast('Esiste già un oggetto con questa sigla');
    if (id) { const k = S.userObjs.findIndex((x) => x.id === id); S.userObjs[k] = u; } else S.userObjs.push(u); save(); closeSheet(); rebuildObjects(); fullRefresh(); toast('Oggetto salvato'); };
}

// ---------- Import / Export ----------
function exportData(what) {
  const meta = { app: 'StarHopping', version: APP_VERSION, exported: new Date().toISOString() };
  if (what === 'objs-all') { const objs = OBJS.filter((o) => !o.solar).map(cleanObj); return download(`starhopping-catalogo-completo-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-catalog', catalogVersion: C.VERSION, objects: objs }, meta), null, 1)); }
  if (what === 'objs-user') return download(`starhopping-oggetti-personali-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-catalog', catalogVersion: C.VERSION, objects: S.userObjs.map(cleanObj) }, meta), null, 1));
  if (what === 'inst-personal') return download(`starhopping-strumenti-personali-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-instruments', scope: 'personal', instruments: S.inst.personal }, meta), null, 1));
  if (what === 'small') return download('starhopping-corpi-minori.json', JSON.stringify({ format: 'starhopping-smallbodies', generated: new Date(Math.max(SMALL.updated.c || 0, SMALL.updated.a || 0) || Date.now()).toISOString(), comets: SMALL.comets, asteroids: SMALL.asteroids }));
  if (what.startsWith('inst-assoc:')) { const as = S.inst.assocs.find((x) => x.id === what.split(':')[1]); if (!as) return; return download(`starhopping-strumenti-${(as.name || 'associazione').replace(/[^\w]+/g, '-')}-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-instruments', scope: 'assoc', association: { name: as.name, info: as.info }, instruments: S.inst.assoc.filter((i) => i.assocId === as.id) }, meta), null, 1)); }
  if (what === 'locs') return download(`starhopping-localita-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-locations', locations: S.locs }, meta), null, 1));
  if (what === 'all') return download(`starhopping-backup-${stamp()}.json`, JSON.stringify(Object.assign({ format: 'starhopping-backup', state: S }, meta), null, 1));
}
const cleanObj = (o) => { const x = { id: o.id, names: o.names, type: o.type, ra: +o.ra.toFixed(5), dec: +o.dec.toFixed(5), mag: o.mag, size: o.size, con: o.con, dist: o.dist }; ['spec', 'sep', 'mag2'].forEach((k) => { if (o[k] != null) x[k] = o[k]; }); return x; };
function importData(what, text) {
  let j; try { j = JSON.parse(text); } catch (e) { return toast('File non valido (JSON)'); }
  if (what === 'all') { if (j.format !== 'starhopping-backup') return toast('Non è un backup StarHopping'); { const d0 = defaults(), ds = d0.set, di = d0.inst; S = Object.assign(d0, j.state); S.set = Object.assign(ds, j.state.set || {}); S.set.flt = Object.assign(defaults().set.flt, (j.state.set && j.state.set.flt) || {}); S.inst = Object.assign(di, j.state.inst || {}); } S.ui = Object.assign({ open: {} }, j.state.ui || {}); migrateInst(); save(); rebuildObjects(); fullRefresh(); return toast('Backup ripristinato'); }
  if (what === 'locs') { if (j.format !== 'starhopping-locations') return toast('Non è un elenco di località'); let n = 0; j.locations.forEach((l) => { if (!S.locs.some((x) => x.id === l.id || (x.name === l.name && x.lat === l.lat))) { S.locs.push(Object.assign({ id: uid(), tz: DEV_TZ, nelm: 5.5 }, l)); n++; } }); save(); fullRefresh(); return toast(`${n} località aggiunte`); }
  if (what === 'small') { try { const m = importSmall(j); fullRefresh(); return toast('Importati: ' + m); } catch (e) { return toast('Errore: ' + e.message); } }
  if (what.startsWith('inst-')) {
    const parts = what.split(':'), scope = what.startsWith('inst-assoc') ? 'assoc' : 'personal', replace = what.endsWith('replace');
    if (j.format !== 'starhopping-instruments' || j.scope !== scope) return toast(`Il file non contiene strumenti ${scope === 'assoc' ? 'di un’associazione' : 'personali'}`);
    let as = null;
    if (scope === 'assoc') {
      if (what.startsWith('inst-assoc-new')) { const nm = (j.association && j.association.name) || 'Associazione importata'; as = S.inst.assocs.find((x) => x.name === nm); if (!as) { as = { id: uid(), name: nm, info: (j.association && j.association.info) || '' }; S.inst.assocs.push(as); } }
      else { as = S.inst.assocs.find((x) => x.id === parts[1]); if (!as) return toast('Associazione non trovata'); if (j.association && !as.name) as.name = j.association.name || ''; if (j.association && !as.info) as.info = j.association.info || ''; }
    }
    const inA = (i) => i.assocId === (as && as.id), full = scope === 'assoc' ? S.inst.assoc : S.inst.personal;
    let list = full.filter((i) => (scope === 'assoc' ? inA(i) : true)), others = scope === 'assoc' ? full.filter((i) => !inA(i)) : [], add = 0, upd = 0;
    if (replace) list = [];
    j.instruments.forEach((i0) => { const i = Object.assign({}, i0); if (scope === 'assoc') i.assocId = as.id; const k = list.findIndex((x) => x.id === i.id || (x.name === i.name && x.ap === i.ap)); if (k >= 0) { list[k] = Object.assign({}, i, { id: list[k].id }); upd++; } else { list.push(Object.assign({}, i, { id: i.id || uid() })); add++; } });
    if (scope === 'assoc') S.inst.assoc = others.concat(list); else S.inst.personal = list;
    save(); fullRefresh(); return toast(`Strumenti: ${add} aggiunti, ${upd} aggiornati`);
  }
  if (what === 'objs') {
    if (j.format !== 'starhopping-catalog' || !Array.isArray(j.objects)) return toast('Non è un catalogo StarHopping'); previewMerge(j);
  }
}
function previewMerge(j) {
  const incoming = j.objects.filter((o) => o && o.id && isFinite(+o.ra) && isFinite(+o.dec)), news = [], dups = [], conflicts = [], userSkip = [];
  incoming.forEach((o) => { const ex = [o.id, ...(o.names || [])].map((n) => OBJ_INDEX.get(norm(n))).find(Boolean);
    if (!ex) news.push(o); else if (ex.src === 'user') userSkip.push([o, ex]); else { const d = E.sep(o.ra, o.dec, ex.ra, ex.dec); if (d > 0.2) conflicts.push([o, ex, d]); else dups.push([o, ex]); } });
  $('#sheet').innerHTML = `<div class="sh-in"><div class="sh-hd"><button class="x" data-act="close" aria-label="Chiudi">${IC.x}</button><h2>Integrazione catalogo</h2></div><div class="blk">File: <b>${incoming.length}</b> oggetti${j.catalogVersion ? ' · versione ' + esc(j.catalogVersion) : ''}<ul class="mlist"><li><b>${news.length}</b> nuovi</li><li><b>${dups.length}</b> già presenti (stesse coordinate): verranno completate le nomenclature</li><li><b class="warn">${conflicts.length}</b> in conflitto (stessa sigla, coordinate diverse &gt; 0,2°)${conflicts.length ? ': ' + conflicts.slice(0, 4).map((c) => esc(c[0].id) + ' (' + f1(c[2], 1) + '°)').join(', ') : ''}</li><li><b>${userSkip.length}</b> coincidono con oggetti personali: <u>non</u> verranno toccati</li></ul></div>
    <div class="row2"><button class="btn pri" data-act="domerge" data-arg="keep">Unisci (nuovi + nomenclature)</button><button class="btn" data-act="domerge" data-arg="replace">Unisci e sostituisci i conflitti</button></div><button class="btn" data-act="close">Annulla</button></div>`;
  sheet_open(true); PENDING = { news, dups, conflicts, j };
}
let PENDING = null;
function doMerge(mode) {
  if (!PENDING) return; const { news, dups, conflicts } = PENDING; const add = (o, existing) => { const rec2 = Object.assign({}, existing || {}, o, { names: [...new Set([...(existing ? existing.names : []), ...(o.names || [])])] }); const k = S.catUpdates.findIndex((x) => norm(x.id) === norm(rec2.id)); const keep = { id: rec2.id, names: rec2.names, type: rec2.type, ra: +rec2.ra, dec: +rec2.dec, mag: +rec2.mag, size: rec2.size || [0, 0], con: rec2.con, dist: rec2.dist || 0 }; ['spec', 'sep', 'mag2'].forEach((q) => { if (rec2[q] != null) keep[q] = rec2[q]; }); if (k >= 0) S.catUpdates[k] = keep; else S.catUpdates.push(keep); };
  news.forEach((o) => add(o)); dups.forEach(([o, ex]) => { if ((o.names || []).some((n) => !ex.names.includes(n) && norm(n) !== norm(ex.id))) add({ id: ex.id, names: o.names }, ex); });
  if (mode === 'replace') conflicts.forEach(([o, ex]) => add(o, ex)); if (PENDING.j.catalogVersion) S.catVersion = PENDING.j.catalogVersion;
  PENDING = null; save(); rebuildObjects(); closeSheet(); fullRefresh(); toast(`Catalogo integrato (${news.length} nuovi)`);
}

// ---------- Ciclo di aggiornamento ----------
function renderTab() { renderHeader(); ({ tonight: renderTonight, hop: renderHop, seasons: renderSeasons, tools: renderTools, gear: renderGear, more: renderMore }[TAB])(); renderObsBar(); }
function fullRefresh() { compute(); LAST_FULL = Date.now(); renderTab(); fireNotifications(); }
function showTab(t) { TAB = t; $$('.tab').forEach((e) => e.classList.toggle('active', e.id === 'tab-' + t)); $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.arg === t)); renderTab(); window.scrollTo(0, 0); }
function tick() {
  if (S.set.mode === 'now') { const keep = $('#tab-tonight .list') ? window.scrollY : 0; compute(); renderHeader(); renderObsBar(); fireNotifications();
    const due = (Date.now() - LAST_FULL) > (+S.set.refresh || 5) * 60000; if (due) { LAST_FULL = Date.now(); if (!['gear', 'more', 'tools'].includes(TAB) && !$('#sheet').classList.contains('open') && document.activeElement.tagName !== 'INPUT') { renderTab(); window.scrollTo(0, keep); } }
    else { const al = $('#tab-tonight .alerts'); if (TAB === 'tonight' && al && !$('#sheet').classList.contains('open')) { const n = document.createElement('div'); n.innerHTML = alertsHTML(); al.replaceWith(n.firstElementChild || document.createElement('span')); } if (TAB === 'hop') drawSky(); } }
}

// ---------- Eventi ----------
const ACT = {
  tab: (a) => showTab(a), open: (a) => openSheet(a), close: () => closeSheet(),
  mode: (a) => { S.set.mode = a; if (a === 'custom' && !S.set.custom) S.set.custom = toLocalInput(new Date(Date.now() + 3600e3), SNAP.tz); save(); fullRefresh(); },
  hours: (a) => { S.set.hours = +a; save(); fullRefresh(); },
  type: (a) => { S.set.types[a] = !S.set.types[a]; save(); renderTab(); },
  current: (a) => { setCurrent(a); closeSheet(); toast('Oggetto in osservazione: ' + (SNAP.byKey.get(a) || { o: { id: '' } }).o.id); if (NEARBY_OPEN) renderObsBar(); },
  nav: (a) => navStep(+a), nearby: () => { NEARBY_OPEN = !NEARBY_OPEN; renderObsBar(); },
  fav: (a) => { setLog(a, { fav: !getLog(a).fav }); openSheet(a); }, done: (a) => { setLog(a, { done: !getLog(a).done, date: new Date().toISOString() }); openSheet(a); },
  o1: (a) => { OBJ1 = SNAP.byKey.get(a); toast('Oggetto 1: ' + OBJ1.o.id); }, o2: (a) => { OBJ2 = SNAP.byKey.get(a); toast('Oggetto 2: ' + OBJ2.o.id); if (OBJ1) { closeSheet(); showTab('tools'); setTimeout(doDist, 50); } },
  dist: () => doDist(), swap: () => { const a = $('#d1').value; $('#d1').value = $('#d2').value; $('#d2').value = a; doDist(); },
  regen: () => { regenRoutes(true); renderHop(); }, routesel: (a) => { ROUTE_SEL = +a; renderHop(); },
  routego: (a) => { ROUTE_SEL = +a; const rt = ROUTES[ROUTE_SEL]; NAV = { keys: rt.steps.map((s) => s.key), i: 0, src: 'route' }; setCurrent(NAV.keys[0], true); renderHop(); toast('Percorso avviato: usa le frecce per le tappe'); },
  routestop: (a) => { const [n, k] = a.split(':').map(Number); ROUTE_SEL = n; const rt = ROUTES[n]; NAV = { keys: rt.steps.map((s) => s.key), i: k, src: 'route' }; setCurrent(rt.steps[k].key, true); openSheet(rt.steps[k].key); },
  useinst: (a) => { S.activeInst = a; save(); fullRefresh(); }, addinst: (a) => (a.startsWith('assoc:') ? instForm('assoc', null, a.slice(6)) : instForm('personal')), editinst: (a) => { const x = S.inst.assoc.find((i) => i.id === a); x ? instForm('assoc', a, x.assocId) : instForm('personal', a); },
  asadd: () => { const id = uid(); S.inst.assocs.push({ id, name: '', info: '' }); S.ui.open['gr-as-' + id] = true; save(); renderGear(); const e = $('#asn-' + id); if (e) { e.scrollIntoView({ block: 'center' }); e.focus(); } },
  assave: (a) => { const as = S.inst.assocs.find((x) => x.id === a), n = $('#asn-' + a), i = $('#asi-' + a); if (!as || !n) return; const nm = n.value.trim(); if (!nm) return toast('Inserisci il nome dell’associazione'); as.name = nm; as.info = i.value.trim(); save(); renderGear(); toast('Associazione salvata'); },
  asdel: (a) => { const as = S.inst.assocs.find((x) => x.id === a); if (!as || !confirm(`Eliminare l’associazione ${as.name || ''} e i suoi strumenti?`)) return; const gone = S.inst.assoc.filter((i) => i.assocId === a).map((i) => i.id); S.inst.assocs = S.inst.assocs.filter((x) => x.id !== a); S.inst.assoc = S.inst.assoc.filter((i) => i.assocId !== a); if (gone.includes(S.activeInst)) S.activeInst = 'eye'; save(); fullRefresh(); },
  locup: (a) => moveLoc(a, -1), locdown: (a) => moveLoc(a, 1),
  showers: () => { S.ui.open['ss-show'] = true; save(); showTab('seasons'); const e = $('[data-sk=ss-show]'); if (e) e.scrollIntoView(); },
  fltreset: () => { S.set.flt = defaults().set.flt; S.set.types = {}; save(); renderTonight(); },
  updgo: async () => { const c = $('#upd-c'), a2 = $('#upd-a'); let k = c && a2 ? [c.checked ? 'c' : '', a2.checked ? 'a' : ''].filter(Boolean) : updatesDue(); if (!k.length) k = ['c', 'a']; if (c && !k.length) return toast('Seleziona almeno una voce'); const o = () => $('#updout'); toast('Scarico dati in corso…', 4000); const rep = await updateSmall(k, (m) => { if (o()) o().textContent = m; }); S.snooze = 0; save(); fullRefresh(); if (o()) o().innerHTML = rep.map(esc).join('<br>'); toast(rep.join(' · '), 6000); },
  timesys: (v) => { const old = effTz(curLoc()); const cd = S.set.custom ? fromLocalInput(S.set.custom, old) : null; S.set.timeSys = v; if (cd) S.set.custom = toLocalInput(cd, effTz(curLoc())); save(); fullRefresh(); },
  updsnooze: () => { S.snooze = Date.now() + 3 * DAY; save(); renderTab(); },
  skyfs: () => skyOpen(), skyclose: () => skyClose(), skyzoom: (a) => SKY.zoomBtn(+a),
  delinst: (a) => { if (!confirm('Eliminare lo strumento?')) return; S.inst.personal = S.inst.personal.filter((x) => x.id !== a); S.inst.assoc = S.inst.assoc.filter((x) => x.id !== a); if (S.activeInst === a) S.activeInst = 'eye'; save(); fullRefresh(); },
  seasonmore: (a) => { SEASON_SHOW[a] = !SEASON_SHOW[a]; renderSeasons(); },
  useloc: (a) => { S.locId = a; save(); fullRefresh(); }, addloc: () => locForm(), editloc: (a) => locForm(a),
  delloc: (a) => { if (!confirm('Eliminare la località?')) return; S.locs = S.locs.filter((l) => l.id !== a); if (S.locId === a) S.locId = S.locs[0].id; save(); fullRefresh(); },
  gps: () => { if (!navigator.geolocation) return toast('Geolocalizzazione non disponibile'); toast('Ricerca posizione…'); navigator.geolocation.getCurrentPosition((p) => { const l = { id: uid(), name: 'Posizione GPS ' + new Date().toLocaleDateString('it-IT'), lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5), elev: Math.round(p.coords.altitude || 0), tz: DEV_TZ, nelm: curLoc().nelm || 5.5 }; S.locs.push(l); S.locId = l.id; save(); fullRefresh(); toast('Posizione GPS salvata e attivata'); }, () => toast('Posizione non disponibile (permessi?)'), { enableHighAccuracy: true, timeout: 15000 }); },
  addobj: () => objForm(), editobj: (a) => objForm(a), delobj: (a) => { if (!confirm('Eliminare l’oggetto personale?')) return; S.userObjs = S.userObjs.filter((u) => u.id !== a); save(); rebuildObjects(); fullRefresh(); },
  resetcat: () => { if (!S.catUpdates.length) return toast('Nessun aggiornamento da rimuovere'); if (!confirm('Rimuovere tutti gli aggiornamenti di catalogo importati? Gli oggetti personali restano.')) return; S.catUpdates = []; save(); rebuildObjects(); fullRefresh(); },
  exp: (a) => exportData(a), imp: (a) => pickFile('.json,application/json', (t) => importData(a, t)), domerge: (a) => doMerge(a),
  askperm: () => { if ('Notification' in window) Notification.requestPermission().then((p) => toast(p === 'granted' ? 'Notifiche consentite' : 'Notifiche non consentite')); else toast('Notifiche non supportate qui'); }
};
function moveLoc(id, d) { const i = S.locs.findIndex((l) => l.id === id), j = i + d; if (i < 0 || j < 0 || j >= S.locs.length) return; [S.locs[i], S.locs[j]] = [S.locs[j], S.locs[i]]; save(); renderMore(); }
function bindPath(path, val) { const parts = path.split('.'); let o = S; for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]]; o[parts[parts.length - 1]] = val; save(); }
function init() {
  load(); loadSmall(); rebuildObjects(); initSkyBig();
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<button data-act="tab" data-arg="${k}">${svgI(k)}<span>${l}</span></button>`).join('');
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return; if (e.target.closest('details,summary') && !el.dataset.act) return;
    const a = el.dataset.act; if (ACT[a]) { e.stopPropagation(); ACT[a](el.dataset.arg); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.actChange === 'timesys') return ACT.timesys(t.value);
    if (t.dataset.actChange === 'inst') { S.activeInst = t.value; save(); fullRefresh(); return; }
    if (t.dataset.bind) { let v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value; if (t.dataset.bind === 'set.custom' && !v) return; if (t.type === 'number' && v === '' && !t.dataset.bind.startsWith('set.flt.')) return; bindPath(t.dataset.bind, v); if (t.dataset.bind === 'set.search') return; if (t.closest('#sheet')) return; fullRefresh(); }
  });
  document.addEventListener('input', (e) => { const t = e.target;
    if (t.dataset.bind === 'set.search') { bindPath('set.search', t.value); clearTimeout(init._st); init._st = setTimeout(() => { const pos = t.selectionStart; renderTonight(); const n = $('.search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); }
    if (t.dataset.note) setLog(t.dataset.note, { note: t.value });
  });
  const sh = $('#sheet');
  sh.addEventListener('click', (e) => { if (e.target.id === 'sheet' && !sh.dataset.form) closeSheet(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (SKY.open) skyClose(); else if (!sh.dataset.form) closeSheet(); return; }
    if (e.key === 'Enter' && e.target.closest && e.target.closest('form.form') && e.target.tagName === 'INPUT') { e.preventDefault(); const f = [...e.target.form.querySelectorAll('input,select,textarea')].filter((x) => x.offsetParent !== null); const n = f[f.indexOf(e.target) + 1]; if (n) n.focus(); else e.target.blur(); }
  });
  document.addEventListener('toggle', (e) => { const d = e.target; if (d.tagName === 'DETAILS' && d.dataset.sk) { S.ui.open[d.dataset.sk] = d.open; save(); } }, true);
  document.addEventListener('click', (e) => { if (false) { const cv = e.target, rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * cv.width / rc.width, y = (e.clientY - rc.top) * cv.height / rc.height; let b = null, bd = 30; (SNAP._pts || []).forEach((p) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = p[2]; } }); if (b) openSheet(b); } });
  window.addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } });
  fullRefresh(); showTab('tonight'); autoUpdate();
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.AndroidBridge) navigator.serviceWorker.register('sw.js').catch(() => { });
}
window.addEventListener('DOMContentLoaded', init);
window.__SH = { get S() { return S; }, get SNAP() { return SNAP; }, ACT, showTab, fullRefresh };
