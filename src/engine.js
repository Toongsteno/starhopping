/* StarHopping - motore astronomico (nessuna dipendenza).
 * Precisione: Sole/pianeti ~1-2', Luna ~0.02-0.05° (serie Meeus troncata). Adatto a osservazione visuale.
 */
(function (root) {
  'use strict';
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const mod = (x, m) => ((x % m) + m) % m;
  const DELTA_T = 69.0; // s, TT-UT (approssimazione 2026)

  // ---------- Tempo ----------
  const jdFromDate = (d) => d.getTime() / 86400000 + 2440587.5;
  const dateFromJD = (jd) => new Date((jd - 2440587.5) * 86400000);
  const centuries = (jd) => (jd + DELTA_T / 86400 - 2451545.0) / 36525;
  function gmst(jd) {
    const t = (jd - 2451545.0) / 36525;
    return mod(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000, 360);
  }
  const lst = (jd, lon) => mod(gmst(jd) + lon, 360);
  const obliquity = (t) => 23.439291 - 0.0130042 * t; // gradi

  // ---------- Coordinate ----------
  function parseRA(s) {
    if (typeof s === 'number') return s;
    s = String(s).trim().replace(/[hms:°'"]/gi, ' ').replace(/,/g, '.').trim();
    const p = s.split(/\s+/).map(Number);
    if (p.some(isNaN)) return NaN;
    if (p.length === 1) return p[0]; // gradi decimali
    return (p[0] + (p[1] || 0) / 60 + (p[2] || 0) / 3600) * 15;
  }
  function parseDec(s) {
    if (typeof s === 'number') return s;
    s = String(s).trim().replace(/[°'":dms]/gi, ' ').replace(/,/g, '.').trim();
    const neg = /^-/.test(s) || /^−/.test(s);
    s = s.replace(/^[+\-−]/, '');
    const p = s.split(/\s+/).map(Number);
    if (p.some(isNaN)) return NaN;
    const v = p[0] + (p[1] || 0) / 60 + (p[2] || 0) / 3600;
    return neg ? -v : v;
  }
  function fmtRA(deg, dec) {
    const h = mod(deg, 360) / 15; let hh = Math.floor(h), m = (h - hh) * 60, mm = Math.floor(m), s = (m - mm) * 60;
    s = Math.round(s * 10) / 10; if (s >= 60) { s = 0; mm++; } if (mm >= 60) { mm = 0; hh = (hh + 1) % 24; }
    return `${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
  }
  function fmtDec(deg) {
    const sg = deg < 0 ? '−' : '+'; let a = Math.abs(deg), d = Math.floor(a), m = (a - d) * 60, mm = Math.floor(m), s = Math.round((m - mm) * 60);
    if (s >= 60) { s = 0; mm++; } if (mm >= 60) { mm = 0; d++; }
    return `${sg}${String(d).padStart(2, '0')}° ${String(mm).padStart(2, '0')}′ ${String(s).padStart(2, '0')}″`;
  }
  function precess(ra, dec, t) { // J2000 -> data (t in secoli da J2000); gradi
    const ar = D2R / 3600;
    const zeta = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t * t * t) * ar;
    const z = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t * t * t) * ar;
    const th = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t * t * t) * ar;
    const a = ra * D2R, d = dec * D2R;
    const A = Math.cos(d) * Math.sin(a + zeta);
    const B = Math.cos(th) * Math.cos(d) * Math.cos(a + zeta) - Math.sin(th) * Math.sin(d);
    const C = Math.sin(th) * Math.cos(d) * Math.cos(a + zeta) + Math.cos(th) * Math.sin(d);
    return { ra: mod(Math.atan2(A, B) + z, 2 * Math.PI) * R2D, dec: Math.asin(Math.max(-1, Math.min(1, C))) * R2D };
  }
  function eclToEq(lon, lat, eps) {
    const l = lon * D2R, b = lat * D2R, e = eps * D2R;
    return {
      ra: mod(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), 2 * Math.PI) * R2D,
      dec: Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) * R2D
    };
  }
  function eqToEclLon(ra, dec, eps) {
    const a = ra * D2R, d = dec * D2R, e = eps * D2R;
    return mod(Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)), 2 * Math.PI) * R2D;
  }
  function altaz(ra, dec, jd, lat, lon) {
    const H = mod(lst(jd, lon) - ra, 360) * D2R, d = dec * D2R, p = lat * D2R;
    const sa = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H);
    const alt = Math.asin(Math.max(-1, Math.min(1, sa)));
    const az = mod(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(d) * Math.cos(p)) + Math.PI, 2 * Math.PI);
    return { alt: alt * R2D, az: az * R2D, H: H * R2D };
  }
  function sep(ra1, dec1, ra2, dec2) { // gradi
    const a1 = ra1 * D2R, a2 = ra2 * D2R, d1 = dec1 * D2R, d2 = dec2 * D2R;
    const x = Math.sin((d2 - d1) / 2) ** 2 + Math.cos(d1) * Math.cos(d2) * Math.sin((a2 - a1) / 2) ** 2;
    return 2 * Math.asin(Math.min(1, Math.sqrt(x))) * R2D;
  }
  function posAngle(ra1, dec1, ra2, dec2) { // angolo di posizione di 2 rispetto a 1: N=0, E=90
    const da = (ra2 - ra1) * D2R, d1 = dec1 * D2R, d2 = dec2 * D2R;
    return mod(Math.atan2(Math.sin(da), Math.cos(d1) * Math.tan(d2) - Math.sin(d1) * Math.cos(da)) * R2D, 360);
  }
  const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const compass = (deg) => COMPASS8[Math.round(mod(deg, 360) / 45) % 8];
  const COMPASS_IT = { N: 'Nord', NE: 'Nord-Est', E: 'Est', SE: 'Sud-Est', S: 'Sud', SO: 'Sud-Ovest', O: 'Ovest', NO: 'Nord-Ovest' };

  // ---------- Pianeti (elementi kepleriani JPL, 1800-2050) ----------
  const EL = {
    mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    venus: [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    emb: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0.0, 0.0],
    mars: [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    saturn: [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
    uranus: [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.95427630, 0.40805281, 74.01692503, 0.04240589],
    neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664]
  };
  const EPS0 = 23.43928 * D2R;
  function keplerE(M, e) {
    let E = e < 0.8 ? M + e * Math.sin(M) : (M >= 0 ? Math.PI : -Math.PI);
    for (let i = 0; i < 60; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
    return E;
  }
  function helio(name, jd) { // vettore eliocentrico equatoriale J2000, UA
    const t = centuries(jd), el = EL[name];
    const a = el[0] + el[1] * t, e = el[2] + el[3] * t, I = (el[4] + el[5] * t) * D2R;
    const L = el[6] + el[7] * t, wb = el[8] + el[9] * t, Om = (el[10] + el[11] * t) * D2R;
    const w = wb * D2R - Om;
    let M = mod(L - wb, 360); if (M > 180) M -= 360; M *= D2R;
    const E = keplerE(M, e);
    const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(Om), sO = Math.sin(Om), cI = Math.cos(I), sI = Math.sin(I);
    const x = (cw * cO - sw * sO * cI) * xv + (-sw * cO - cw * sO * cI) * yv;
    const y = (cw * sO + sw * cO * cI) * xv + (-sw * sO + cw * cO * cI) * yv;
    const z = (sw * sI) * xv + (cw * sI) * yv;
    return [x, y * Math.cos(EPS0) - z * Math.sin(EPS0), y * Math.sin(EPS0) + z * Math.cos(EPS0)];
  }
  const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vlen = (a) => Math.hypot(a[0], a[1], a[2]);
  const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function vecToRaDec(v) { return { ra: mod(Math.atan2(v[1], v[0]), 2 * Math.PI) * R2D, dec: Math.atan2(v[2], Math.hypot(v[0], v[1])) * R2D }; }

  const PLANET_INFO = {
    mercury: { it: 'Mercurio', H: -0.42, rad: 6.74 }, venus: { it: 'Venere', H: -4.40, rad: 16.92 },
    mars: { it: 'Marte', H: -1.52, rad: 9.36 }, jupiter: { it: 'Giove', H: -9.40, rad: 196.94 },
    saturn: { it: 'Saturno', H: -8.88, rad: 165.6 }, uranus: { it: 'Urano', H: -7.19, rad: 70.4 },
    neptune: { it: 'Nettuno', H: -6.87, rad: 68.2 }
  };

  function planet(name, jd) { // posizione geocentrica, coordinate di data
    const earth = helio('emb', jd);
    let tau = 0, p, g, rho;
    for (let i = 0; i < 3; i++) { p = helio(name, jd - tau); g = vsub(p, earth); rho = vlen(g); tau = rho * 0.0057755183; }
    const r = vlen(p), R = vlen(earth);
    const cosi = Math.max(-1, Math.min(1, (r * r + rho * rho - R * R) / (2 * r * rho)));
    const i = Math.acos(cosi) * R2D;
    const eq = vecToRaDec(g), t = centuries(jd), d = precess(eq.ra, eq.dec, t);
    const info = PLANET_INFO[name];
    let mag = info.H + 5 * Math.log10(r * rho);
    if (name === 'mercury') mag += 0.0380 * i - 0.000273 * i * i + 0.000002 * i * i * i;
    else if (name === 'venus') mag += 0.0009 * i + 0.000239 * i * i - 0.00000065 * i * i * i;
    else if (name === 'mars') mag += 0.016 * i;
    else if (name === 'jupiter') mag += 0.005 * i;
    else if (name === 'saturn') {
      const pole = [Math.cos(83.537 * D2R) * Math.cos(40.589 * D2R), Math.cos(83.537 * D2R) * Math.sin(40.589 * D2R), Math.sin(83.537 * D2R)];
      const sinB = Math.abs(-vdot(pole, g) / rho);
      mag += -2.60 * sinB + 1.25 * sinB * sinB + 0.044 * i;
    }
    const sunDir = vsub([0, 0, 0], earth);
    const elong = Math.acos(Math.max(-1, Math.min(1, vdot(sunDir, g) / (vlen(sunDir) * rho)))) * R2D;
    // elongazione ad Est/Ovest: serve per la visibilità serale/mattutina
    const eqS = vecToRaDec(sunDir);
    const east = mod(eq.ra - eqS.ra + 180, 360) - 180 > 0; // longitudine maggiore del Sole => ad Est (sera)
    const diam = 2 * info.rad / rho;
    return { ra: d.ra, dec: d.dec, ra2000: eq.ra, dec2000: eq.dec, dist: rho, distSun: r, mag, H: info.H, phaseAngle: i, illum: (1 + cosi) / 2, elong, east, diam };
  }
  function sun(jd) {
    const e = helio('emb', jd), g = [-e[0], -e[1], -e[2]], R = vlen(g);
    const eq = vecToRaDec(g), d = precess(eq.ra, eq.dec, centuries(jd));
    return { ra: d.ra, dec: d.dec, ra2000: eq.ra, dec2000: eq.dec, dist: R, mag: -26.74 - 5 * Math.log10(R) + 0 , H: 4.83, diam: 1919.3 / R, illum: 1 };
  }

  // ---------- Luna (Meeus cap. 47, serie troncata) ----------
  const MT_LR = [
    [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
    [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138],
    [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
    [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661],
    [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208],
    [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
    [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003],
    [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056], [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884]
  ];
  const MT_B = [
    [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
    [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
    [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359]
  ];
  function moon(jd) { // geocentrica, coordinate di data
    const t = centuries(jd);
    const Lp = mod(218.3164477 + 481267.88123421 * t, 360), D = mod(297.8501921 + 445267.1114034 * t, 360) * D2R,
      M = mod(357.5291092 + 35999.0502909 * t, 360) * D2R, Mp = mod(134.9633964 + 477198.8675055 * t, 360) * D2R,
      F = mod(93.2720950 + 483202.0175233 * t, 360) * D2R;
    const A1 = mod(119.75 + 131.849 * t, 360) * D2R, A2 = mod(53.09 + 479264.290 * t, 360) * D2R, A3 = mod(313.45 + 481266.484 * t, 360) * D2R;
    const E = 1 - 0.002516 * t - 0.0000074 * t * t;
    let sl = 0, sr = 0, sb = 0;
    for (const r of MT_LR) {
      const arg = r[0] * D + r[1] * M + r[2] * Mp + r[3] * F, ef = Math.abs(r[1]) === 1 ? E : (Math.abs(r[1]) === 2 ? E * E : 1);
      sl += r[4] * ef * Math.sin(arg); sr += r[5] * ef * Math.cos(arg);
    }
    for (const r of MT_B) {
      const arg = r[0] * D + r[1] * M + r[2] * Mp + r[3] * F, ef = Math.abs(r[1]) === 1 ? E : (Math.abs(r[1]) === 2 ? E * E : 1);
      sb += r[4] * ef * Math.sin(arg);
    }
    const Lr = Lp * D2R;
    sl += 3958 * Math.sin(A1) + 1962 * Math.sin(Lr - F) + 318 * Math.sin(A2);
    sb += -2235 * Math.sin(Lr) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(Lr - Mp) - 115 * Math.sin(Lr + Mp);
    const lon = mod(Lp + sl / 1e6, 360), lat = sb / 1e6, dist = 385000.56 + sr / 1000;
    const eq = eclToEq(lon, lat, obliquity(t));
    const s = sun(jd);
    const el = sep(eq.ra, eq.dec, s.ra, s.dec), R = s.dist * 149597870.7;
    const i = Math.atan2(R * Math.sin(el * D2R), dist - R * Math.cos(el * D2R)) * R2D;
    const sLon = eqToEclLon(s.ra, s.dec, obliquity(t));
    const phaseLon = mod(lon - sLon, 360);
    const pi = Math.asin(6378.14 / dist) * R2D;
    return {
      ra: eq.ra, dec: eq.dec, dist, distKm: dist, lon, lat, illum: (1 + Math.cos(i * D2R)) / 2, phaseAngle: i, phaseLon, elong: el,
      mag: 0,
      H: 0.28, diam: 0, parallax: pi
    };
  }
  // magnitudine Luna in funzione della fase: m = -12.74 + 0.026|i| + 4e-9 i^4 (+ distanza)
  function moonMag(i, dist) { return -12.74 + 0.026 * Math.abs(i) + 4e-9 * Math.pow(i, 4) + 5 * Math.log10(dist / 384400); }
  const _moon = moon;
  function moonFull(jd) { const m = _moon(jd); m.mag = moonMag(m.phaseAngle, m.dist); m.diam = 2 * Math.atan(1737.4 / m.dist) * R2D * 3600; return m; }

  function topocentric(ra, dec, distKm, jd, lat, lon, elev) { // parallasse (Meeus cap. 40) - per la Luna
    const sinPi = 6378.14 / distKm;
    const u = Math.atan(0.99664719 * Math.tan(lat * D2R));
    const h = (elev || 0) / 6378140;
    const rs = 0.99664719 * Math.sin(u) + h * Math.sin(lat * D2R), rc = Math.cos(u) + h * Math.cos(lat * D2R);
    const H = mod(lst(jd, lon) - ra, 360) * D2R, d = dec * D2R;
    const dA = Math.atan2(-rc * sinPi * Math.sin(H), Math.cos(d) - rc * sinPi * Math.cos(H));
    const d2 = Math.atan2((Math.sin(d) - rs * sinPi) * Math.cos(dA), Math.cos(d) - rc * sinPi * Math.cos(H));
    return { ra: mod(ra + dA * R2D, 360), dec: d2 * R2D };
  }


  // ---------- Comete e asteroidi (elementi kepleriani eliocentrici eclittici J2000) ----------
  const GAUSS = 0.01720209895; // rad/giorno
  function orbitVec(el, jd) { // vettore eliocentrico equatoriale J2000 (UA)
    const e = el.e; let r, nu;
    if (el.a == null && el.q != null) { // cometa: q, e, tp (JD)
      const q = el.q, dt = jd - el.tp;
      if (Math.abs(e - 1) < 1e-7) { const W = 3 * GAUSS / (Math.SQRT2 * Math.pow(q, 1.5)) * dt, Y = Math.cbrt(W / 2 + Math.sqrt(W * W / 4 + 1)), s = Y - 1 / Y; nu = 2 * Math.atan(s); r = q * (1 + s * s); }
      else if (e < 1) { const a = q / (1 - e); let M = GAUSS / Math.pow(a, 1.5) * dt; M = mod(M + Math.PI, 2 * Math.PI) - Math.PI; const Ea = keplerE(M, e); r = a * (1 - e * Math.cos(Ea)); nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(Ea / 2), Math.sqrt(1 - e) * Math.cos(Ea / 2)); }
      else { const a = q / (e - 1), M = GAUSS / Math.pow(a, 1.5) * dt; let H = Math.asinh(M / e); for (let i = 0; i < 80; i++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= d; if (Math.abs(d) < 1e-12) break; } r = a * (e * Math.cosh(H) - 1); nu = 2 * Math.atan(Math.sqrt((e + 1) / (e - 1)) * Math.tanh(H / 2)); }
    } else { // asteroide: a, e, ma (gradi), epoch (JD)
      const n = GAUSS / Math.pow(el.a, 1.5); let M = el.ma * D2R + n * (jd - el.epoch); M = mod(M + Math.PI, 2 * Math.PI) - Math.PI;
      const Ea = keplerE(M, e); r = el.a * (1 - e * Math.cos(Ea)); nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(Ea / 2), Math.sqrt(1 - e) * Math.cos(Ea / 2));
    }
    const I = el.i * D2R, Om = el.om * D2R, u = nu + el.w * D2R, cu = Math.cos(u), su = Math.sin(u), cO = Math.cos(Om), sO = Math.sin(Om), cI = Math.cos(I), sI = Math.sin(I);
    const x = r * (cO * cu - sO * su * cI), y = r * (sO * cu + cO * su * cI), z = r * su * sI;
    return [x, y * Math.cos(EPS0) - z * Math.sin(EPS0), y * Math.sin(EPS0) + z * Math.cos(EPS0)];
  }
  function smallBody(el, jd, earth) { // coordinate di data, magnitudine, distanze
    const p = orbitVec(el, jd), ev = earth || helio('emb', jd), g = vsub(p, ev), rho = vlen(g), r = vlen(p), R = vlen(ev);
    const eq = vecToRaDec(g), d = precess(eq.ra, eq.dec, centuries(jd));
    const ca = clampv((r * r + rho * rho - R * R) / (2 * r * rho)), alpha = Math.acos(ca);
    let mag;
    if (el.H != null) { const t2 = Math.tan(alpha / 2), G = el.G == null ? 0.15 : el.G, p1 = Math.exp(-3.33 * Math.pow(t2, 0.63)), p2 = Math.exp(-1.87 * Math.pow(t2, 1.22)); mag = el.H + 5 * Math.log10(r * rho) - 2.5 * Math.log10(Math.max(1e-6, (1 - G) * p1 + G * p2)); }
    else mag = el.M1 + 5 * Math.log10(rho) + (el.K1 == null ? 10 : el.K1) * Math.log10(r);
    const sd = [-ev[0], -ev[1], -ev[2]], elong = Math.acos(clampv(vdot(sd, g) / (vlen(sd) * rho))) * R2D;
    return { ra: d.ra, dec: d.dec, ra2000: eq.ra, dec2000: eq.dec, dist: rho, distSun: r, mag, phaseAngle: alpha * R2D, elong, illum: (1 + ca) / 2, H: el.H != null ? el.H : el.M1, diam: 0 };
  }
  const clampv = (x) => Math.max(-1, Math.min(1, x));

  // ---------- Corpi del Sistema Solare ----------
  const SOLAR_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const SOLAR_IT = { sun: 'Sole', moon: 'Luna', mercury: 'Mercurio', venus: 'Venere', mars: 'Marte', jupiter: 'Giove', saturn: 'Saturno', uranus: 'Urano', neptune: 'Nettuno' };
  function solarBody(id, jd, obs) {
    let b;
    if (id === 'sun') b = sun(jd);
    else if (id === 'moon') {
      b = moonFull(jd);
      if (obs) { const tp = topocentric(b.ra, b.dec, b.dist, jd, obs.lat, obs.lon, obs.elev); b.raGeo = b.ra; b.decGeo = b.dec; b.ra = tp.ra; b.dec = tp.dec; }
    } else b = planet(id, jd);
    b.id = id; return b;
  }

  // Costellazione per corpi sull'eclittica (confini in longitudine eclittica J2000)
  const ECL_CONS = [[29.09, 'Ari'], [53.47, 'Tau'], [90.14, 'Gem'], [118.25, 'Cnc'], [138.18, 'Leo'], [173.85, 'Vir'], [217.80, 'Lib'], [241.05, 'Sco'], [247.66, 'Oph'], [266.24, 'Sgr'], [299.70, 'Cap'], [327.49, 'Aqr'], [351.57, 'Psc']];
  function eclipticConstellation(raDate, decDate, t) {
    const lon = mod(eqToEclLon(raDate, decDate, obliquity(t)) - 0.013969 * (t * 100), 360);
    let c = 'Psc';
    for (const [l, n] of ECL_CONS) if (lon >= l) c = n;
    if (lon < 29.09) c = 'Psc';
    return c;
  }

  // ---------- Fenomeni: scansione altitudini ----------
  // alts: array di altitudini a passo costante stepMin a partire da jd0
  function analyze(alts, jd0, stepMin, h0) {
    const step = stepMin / 1440, out = { rises: [], sets: [], transits: [], lowers: [], min: Infinity, max: -Infinity, maxJd: jd0 };
    for (let i = 0; i < alts.length; i++) {
      const a = alts[i]; if (a < out.min) out.min = a; if (a > out.max) { out.max = a; out.maxJd = jd0 + i * step; }
      if (i === 0) continue;
      const p = alts[i - 1];
      if (p < h0 && a >= h0) out.rises.push(jd0 + (i - 1 + (h0 - p) / (a - p)) * step);
      else if (p >= h0 && a < h0) out.sets.push(jd0 + (i - 1 + (p - h0) / (p - a)) * step);
      if (i < alts.length - 1) {
        const n = alts[i + 1];
        if (a > p && a >= n && a > -80) { // massimo locale: interpolazione parabolica
          const den = p - 2 * a + n, off = den !== 0 ? 0.5 * (p - n) / den : 0;
          out.transits.push({ jd: jd0 + (i + off) * step, alt: a - 0.25 * (p - n) * off });
        } else if (a < p && a <= n) {
          const den = p - 2 * a + n, off = den !== 0 ? 0.5 * (p - n) / den : 0;
          out.lowers.push({ jd: jd0 + (i + off) * step, alt: a - 0.25 * (p - n) * off });
        }
      }
    }
    return out;
  }
  // intervalli in cui alt >= soglia
  function intervals(alts, jd0, stepMin, thr) {
    const step = stepMin / 1440, res = []; let start = null;
    for (let i = 0; i < alts.length; i++) {
      const a = alts[i], above = a >= thr;
      if (above && start === null) { start = i === 0 ? jd0 : jd0 + (i - 1 + (thr - alts[i - 1]) / (a - alts[i - 1])) * step; }
      if (!above && start !== null) { res.push([start, jd0 + (i - 1 + (alts[i - 1] - thr) / (alts[i - 1] - a)) * step]); start = null; }
    }
    if (start !== null) res.push([start, jd0 + (alts.length - 1) * step]);
    return res;
  }

  // Posizione rispetto al polo (circumpolari): H = angolo orario in gradi
  function polarPosition(Hdeg, lat) {
    const H = mod(Hdeg, 360);
    const north = lat >= 0;
    // H=0: culmine superiore. Nord: l'astro è a Sud del polo ("sopra"); Sud: a Nord del polo.
    const dirsN = ['S', 'SO', 'O', 'NO', 'N', 'NE', 'E', 'SE'];
    const dirsS = ['N', 'NO', 'O', 'SO', 'S', 'SE', 'E', 'NE'];
    const k = Math.round(H / 45) % 8, d = (north ? dirsN : dirsS)[k];
    const rel = { S: 'sopra', N: 'sotto', O: 'a ovest', E: 'a est', SO: 'sopra-ovest', NO: 'sotto-ovest', NE: 'sotto-est', SE: 'sopra-est' };
    const above = north ? ['S', 'SO', 'SE'].includes(d) : ['N', 'NO', 'NE'].includes(d);
    const lower = north ? ['N', 'NO', 'NE'].includes(d) : ['S', 'SO', 'SE'].includes(d);
    return { dir: d, dirName: COMPASS_IT[d], vertical: above ? 'sopra' : lower ? 'sotto' : 'allo stesso livello',
      pole: north ? 'Polare' : 'polo sud celeste', text: `a ${COMPASS_IT[d]} della ${north ? 'Polare' : 'polo sud celeste'}` };
  }

  function moonPhaseName(phaseLon) {
    const p = mod(phaseLon, 360);
    if (p < 10 || p >= 350) return 'Luna nuova';
    if (p < 80) return 'Luna crescente';
    if (p < 100) return 'Primo quarto';
    if (p < 170) return 'Gibbosa crescente';
    if (p < 190) return 'Luna piena';
    if (p < 260) return 'Gibbosa calante';
    if (p < 280) return 'Ultimo quarto';
    return 'Luna calante';
  }

  // Fuso orario con IANA (Intl)
  function tzOffsetMin(date, tz) {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const p = {}; f.formatToParts(date).forEach((x) => { p[x.type] = x.value; });
      const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
      return Math.round((asUTC - Math.floor(date.getTime() / 1000) * 1000) / 60000);
    } catch (e) { return -new Date(date).getTimezoneOffset(); }
  }
  function localToDate(y, mo, d, h, mi, tz) { // ora locale del luogo -> Date UTC
    const guess = Date.UTC(y, mo - 1, d, h, mi);
    let off = tzOffsetMin(new Date(guess), tz);
    let t = guess - off * 60000; off = tzOffsetMin(new Date(t), tz); t = guess - off * 60000;
    return new Date(t);
  }

  const Engine = {
    D2R, R2D, mod, jdFromDate, dateFromJD, centuries, gmst, lst, obliquity, parseRA, parseDec, fmtRA, fmtDec, precess, eclToEq, eqToEclLon,
    altaz, sep, posAngle, compass, orbitVec, smallBody, COMPASS_IT, helio, planet, sun, moon: moonFull, topocentric, solarBody, SOLAR_IDS, SOLAR_IT, PLANET_INFO,
    eclipticConstellation, analyze, intervals, polarPosition, moonPhaseName, tzOffsetMin, localToDate
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine; else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
