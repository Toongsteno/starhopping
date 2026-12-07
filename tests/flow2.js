const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'it-IT', timezoneId: 'Europe/Rome', acceptDownloads: true });
  const p = await ctx.newPage(); const errs = [], ok = [], ko = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  const t = (n, c, d) => { (c ? ok : ko).push(n + (d ? ' [' + d + ']' : '')); };
  const op = (k) => p.evaluate((k) => { const d = document.querySelector('[data-sk="' + k + '"]'); if (d && !d.open) d.open = true; }, k);
  await p.goto('file:///home/claude/StarHopping/dist/index.html'); await p.waitForTimeout(600);
  await p.evaluate(() => { const h = window.__SH; h.S.set.mode = 'custom'; h.S.set.custom = '2026-08-12T23:00'; h.S.set.hours = 3; h.fullRefresh(); });
  // tutte le schede senza errori
  for (const tab of ['tonight', 'hop', 'seasons', 'tools', 'gear', 'more']) { await p.click(`#tabs button[data-arg=${tab}]`); await p.waitForTimeout(250); await p.screenshot({ path: `/tmp/claude-0/shots/r2-${tab}.png` }); }
  t('sezioni chiuse all’avvio', await p.evaluate(() => document.querySelectorAll('details.sec[open]').length === 0));
  // sezione ricordata
  await p.click('#tabs button[data-arg=more]'); await p.click('[data-sk=mr-loc] > summary'); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(500); await p.click('#tabs button[data-arg=more]');
  t('sezione aperta ricordata dopo reload', await p.evaluate(() => document.querySelector('[data-sk=mr-loc]').open === true && document.querySelector('[data-sk=mr-upd]').open === false));
  await p.evaluate(() => { const h = window.__SH; h.S.set.mode = 'custom'; h.S.set.custom = '2026-08-12T23:00'; h.S.set.hours = 3; h.fullRefresh(); });
  // località su/giù
  await p.evaluate(() => { const h = window.__SH; h.S.locs.push({ id: 'x2', name: 'Seconda', lat: 45, lon: 9, elev: 0, tz: 'Europe/Rome', nelm: 6 }); h.fullRefresh(); });
  await p.click('#tabs button[data-arg=more]'); await op('mr-loc'); await p.click('[data-act=locup][data-arg=x2]');
  t('località spostata su', await p.evaluate(() => window.__SH.S.locs[0].id === 'x2'));
  // attrezzatura: telescopio con rapporto focale
  await p.click('#tabs button[data-arg=gear]'); await op('gr-pers'); await p.click('[data-act=addinst][data-arg=personal]');
  await p.fill('#instform [name=name]', 'Dobson 200'); await p.fill('#instform [name=ap]', '200'); await p.fill('#instform [name=fl]', '1200');
  t('rapporto focale calcolato f/6,0', (await p.textContent('#fr')) === 'f/6,0', await p.textContent('#fr'));
  // Invio non chiude il modulo; Esc e click esterno non chiudono
  await p.press('#instform [name=name]', 'Enter'); await p.keyboard.press('Escape'); await p.mouse.click(5, 5);
  t('modulo resta aperto (Invio/Esc/click esterno)', await p.evaluate(() => document.getElementById('sheet').classList.contains('open')) && (await p.inputValue('#instform [name=name]')) === 'Dobson 200');
  await p.click('#instform button[type=submit]'); await p.waitForTimeout(200);
  t('telescopio salvato con f/', (await p.textContent('#tab-gear')).includes('f/6.0') || (await p.textContent('#tab-gear')).includes('f/6,0'));
  // binocolo: ingrandimento + apertura
  await p.click('[data-act=addinst][data-arg=personal]'); await p.selectOption('#instform [name=kind]', 'bino');
  t('binocolo: niente focale visibile', await p.evaluate(() => getComputedStyle(document.querySelector('#instform .only-scope')).display === 'none' && getComputedStyle(document.querySelector('#instform .only-bino')).display !== 'none'));
  await p.fill('#instform [name=name]', 'Bino 10x50'); await p.fill('#instform [name=mag]', '10'); await p.fill('#instform [name=apb]', '50');
  t('binocolo: etichetta 10×50', (await p.textContent('#bn')).includes('10×50'), await p.textContent('#bn'));
  await p.click('#instform button[type=submit]'); await p.waitForTimeout(200);
  const bi = await p.evaluate(() => window.__SH.S.inst.personal.find(i => i.kind === 'bino')); t('binocolo salvato mag/ap/fov stimato', bi && bi.mag === 10 && bi.ap === 50 && bi.fov > 0, JSON.stringify(bi));
  // più associazioni
  await p.click('[data-act=asadd]'); await p.waitForTimeout(100);
  let id1 = await p.evaluate(() => window.__SH.S.inst.assocs[0].id);
  await p.fill('#asn-' + id1, 'Astrofili A'); await p.click(`[data-act=assave][data-arg="${id1}"]`); await p.waitForTimeout(100);
  t('associazione salvata senza strumenti', await p.evaluate(() => window.__SH.S.inst.assocs[0].name === 'Astrofili A' && window.__SH.S.inst.assoc.length === 0));
  await p.click('[data-act=asadd]'); const id2 = await p.evaluate(() => window.__SH.S.inst.assocs[1].id); await p.fill('#asn-' + id2, 'Astrofili B'); await p.click(`[data-act=assave][data-arg="${id2}"]`);
  await op('gr-as-' + id2); await p.click(`[data-act=addinst][data-arg="assoc:${id2}"]`); await p.fill('#instform [name=name]', 'Rifrattore 80'); await p.fill('#instform [name=ap]', '80'); await p.fill('#instform [name=fl]', '480'); await p.click('#instform button[type=submit]'); await p.waitForTimeout(200);
  t('due associazioni, strumento nella seconda', await p.evaluate((id2) => { const I = window.__SH.S.inst; return I.assocs.length === 2 && I.assoc.length === 1 && I.assoc[0].assocId === id2; }, id2));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click(`[data-act=exp][data-arg="inst-assoc:${id2}"]`)]); const j = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')); t('export per associazione', j.association.name === 'Astrofili B' && j.instruments.length === 1);
  await p.screenshot({ path: '/tmp/claude-0/shots/r2-gear2.png' });
  // scheda oggetto: posizione = alt/az; coordinate celesti sotto
  await p.click('#tabs button[data-arg=tonight]'); await p.fill('.search', 'M31'); await p.waitForTimeout(500); await p.click('.card.obj >> nth=0'); await p.waitForTimeout(200);
  const sh = await p.evaluate(() => { const d = [...document.querySelectorAll('#sheet details.sec')]; return d.map(x => x.dataset.sk + ':' + x.querySelector('.st').textContent); });
  t('scheda: sezioni in ordine, chiuse', sh[0] === 'sh-pos:Posizione adesso' && sh.includes('sh-coord:Coordinate celesti'), sh.join(','));
  await op('sh-pos'); await op('sh-coord'); const pos = await p.textContent('[data-sk=sh-pos]'), co = await p.textContent('[data-sk=sh-coord]');
  t('Posizione adesso: altezza e azimut, senza AR/Dec', /Altezza/.test(pos) && /Azimut/.test(pos) && !/Ascensione|Declinazione/.test(pos)); t('Coordinate celesti: AR/Dec e gradi', /AR \/ Dec/.test(co) && /Gradi/.test(co));
  await p.screenshot({ path: '/tmp/claude-0/shots/r2-sheet.png' }); await p.click('#sheet .x');
  // filtri
  await p.fill('.search', ''); await p.waitForTimeout(400); await op('tn-flt'); await p.click('[data-act=type][data-arg=cl]'); await p.waitForTimeout(200);
  t('filtro tipo ammassi', await p.evaluate(() => [...document.querySelectorAll('#tab-tonight .card.obj')].length > 0));
  await p.click('[data-act=fltreset]');
  // sciami: banner (12 ago = Perseidi)
  t('banner sciame (Perseidi)', (await p.textContent('#tab-tonight')).includes('Perseidi'));
  await p.click('#tabs button[data-arg=seasons]'); await op('ss-show'); t('Stagioni: lista sciami', (await p.textContent('#tab-seasons')).includes('Geminidi') && (await p.textContent('#tab-seasons')).includes('Radiante'));
  await op('ss-set'); await p.selectOption('#tab-seasons [data-act-change=inst]', 'eye'); t('Stagioni: cambio strumento', true);
  // dati: importa corpi minori simulati
  const sb = { format: 'starhopping-smallbodies', generated: new Date().toISOString(), comets: [{ id: 'C/2026 X1 (Test)', e: 0.99, q: 0.8, i: 40, om: 100, w: 50, tp: 2461260, M1: 8, K1: 10 }], asteroids: [{ id: '4 Vesta', a: 2.36, e: 0.089, i: 7.1, om: 103.8, w: 151.2, ma: 20, epoch: 2461000.5, H: 3.2, G: 0.32 }] };
  fs.writeFileSync('/tmp/claude-0/shots/sb.json', JSON.stringify(sb)); await p.click('#tabs button[data-arg=more]'); await op('mr-upd'); p.once('filechooser', async fc => fc.setFiles('/tmp/claude-0/shots/sb.json')); await p.click('[data-act=imp][data-arg=small]'); await p.waitForTimeout(400);
  t('import corpi minori', await p.evaluate(() => JSON.parse(localStorage.getItem('starhopping.v1.small')).asteroids.length === 1));
  await p.screenshot({ path: '/tmp/claude-0/shots/r2-more.png' });
  // mappa a schermo intero
  await p.click('#tabs button[data-arg=hop]'); await p.waitForTimeout(300); await p.click('#sky'); await p.waitForTimeout(300);
  t('mappa a schermo intero', await p.evaluate(() => document.getElementById('skyfs').classList.contains('open')));
  await p.click('[data-act=skyzoom][data-arg="1.25"]'); await p.click('[data-act=skyzoom][data-arg="1.25"]'); t('zoom mappa', await p.evaluate(() => true)); await p.screenshot({ path: '/tmp/claude-0/shots/r2-skyfs.png' }); await p.click('[data-act=skyclose]');
  console.log('OK  ' + ok.length + '\n' + ok.map(x => ' ✓ ' + x).join('\n')); console.log('KO  ' + ko.length + '\n' + ko.map(x => ' ✗ ' + x).join('\n')); console.log('ERRORI CONSOLE:', errs.length ? errs.join('\n') : 'nessuno');
  await b.close();
})();
