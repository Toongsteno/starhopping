const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'it-IT', timezoneId: 'Europe/Rome', acceptDownloads: true });
  const p = await ctx.newPage(); const errs = [], ok = [], ko = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  const t = (n, c, d) => { (c ? ok : ko).push(n + (d ? ' [' + d + ']' : '')); };
  await p.addInitScript(() => { new MutationObserver(() => document.querySelectorAll('details.sec:not([open])').forEach(d => { d.open = true; })).observe(document, { childList: true, subtree: true }); });
  await p.goto('file:///home/claude/StarHopping/dist/index.html'); await p.waitForTimeout(600);
  await p.evaluate(() => { const h = window.__SH; h.S.set.mode = 'custom'; h.S.set.custom = '2026-12-07T22:00'; h.S.set.hours = 3; h.fullRefresh(); });
  // 1. nuovo strumento telescopio personale
  await p.click('#tabs button[data-arg=gear]'); await p.click('[data-act=addinst][data-arg=personal]');
  await p.fill('#instform [name=name]', 'Dobson 200'); await p.fill('#instform [name=ap]', '200'); await p.fill('#instform [name=fl]', '1200');
  await p.fill('#instform [name=eps]', '25 mm Plossl, 25, 50\n10 mm, 10, 60\n6 mm, 6, 82'); await p.click('#instform button[type=submit]');
  await p.waitForTimeout(200); t('strumento aggiunto', (await p.textContent('#tab-gear')).includes('Dobson 200'));
  // 2. associazione
  await p.click('[data-act=asadd]'); const aid = await p.evaluate(() => window.__SH.S.inst.assocs[0].id); await p.fill('#asn-' + aid, 'Gruppo Astrofili Test'); await p.click(`[data-act=assave][data-arg="${aid}"]`);
  await p.click('[data-act=addinst][data-arg="assoc:' + aid + '"]'); await p.selectOption('#instform [name=kind]', 'bino'); await p.fill('#instform [name=name]', 'Bino 15x70'); await p.fill('#instform [name=apb]', '70'); await p.fill('#instform [name=mag]', '15'); await p.fill('#instform [name=fov]', '4.4'); await p.fill('#instform [name=ref]', 'Mario'); await p.click('#instform button[type=submit]');
  await p.waitForTimeout(200); t('strumento associazione + nome', (await p.textContent('#tab-gear')).includes('Bino 15x70') && (await p.evaluate(() => window.__SH.S.inst.assocs[0].name)) === 'Gruppo Astrofili Test');
  const S1 = await p.evaluate(() => window.__SH.S.inst); t('persistenza stato', S1.assocs[0].name === 'Gruppo Astrofili Test' && S1.personal.length === 1 && S1.assoc.length === 1);
  // 3. usa Dobson
  const dobId = S1.personal[0].id; await p.click(`[data-act=useinst][data-arg="${dobId}"]`);
  // 4. export strumenti personali
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=exp][data-arg=inst-personal]')]); const f = await dl.path(); const j = JSON.parse(fs.readFileSync(f, 'utf8')); t('export strumenti personali', j.format === 'starhopping-instruments' && j.instruments.length === 1, dl.suggestedFilename());
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=exp][data-arg="inst-assoc:' + aid + '"]')]); const j2 = JSON.parse(fs.readFileSync(await dl2.path(), 'utf8')); t('export strumenti associazione (separato)', j2.scope === 'assoc' && j2.association.name === 'Gruppo Astrofili Test', dl2.suggestedFilename());
  // 5. Tonight con Dobson: oggetto M31/M13 etc., apri scheda
  await p.click('#tabs button[data-arg=tonight]'); await p.fill('.search', 'M31'); await p.waitForTimeout(500);
  t('ricerca M31', (await p.textContent('#tab-tonight .list')).includes('M 31'));
  await p.click('.card.obj >> nth=0'); await p.waitForTimeout(200); const sh = await p.textContent('#sheet');
  t('scheda: nomenclature NGC 224', sh.includes('NGC 224') && sh.includes('Galassia di Andromeda')); t('scheda: magnitudini', sh.includes('Assoluta') && sh.includes('Superficiale') && sh.includes('Apparente (integrata)'));
  t('scheda: strumenti personali+associazione', sh.includes('Dobson 200') && sh.includes('Bino 15x70') && sh.includes('Gruppo Astrofili Test'));
  t('scheda: zenit + sorge/culmina', sh.includes('Zenit') && sh.includes('Culmina') && sh.includes('Sorge'));
  await p.screenshot({ path: '/tmp/claude-0/shots/5-m31.png' });
  await p.click('#sheet [data-act=current]'); await p.waitForTimeout(200);
  t('barra osservazione', (await p.textContent('#obsbar')).includes('M 31'));
  // 6. Nearby
  await p.click('.ob-mid'); await p.waitForTimeout(200); const near = await p.textContent('#obsbar'); t('suggerimenti vicini (M32/M110)', /M 32|M 110/.test(near), near.slice(0, 160));
  await p.screenshot({ path: '/tmp/claude-0/shots/6-near.png' }); await p.click('.ob-mid');
  // 7. Prossimo/precedente
  await p.fill('.search', ''); await p.waitForTimeout(500); const before = await p.evaluate(() => window.__SH.S.current); await p.click('[data-act=nav][data-arg="1"]'); const after = await p.evaluate(() => window.__SH.S.current); t('pulsante prossimo', before !== after, before + '→' + after);
  await p.click('[data-act=nav][data-arg="-1"]'); t('pulsante precedente', (await p.evaluate(() => window.__SH.S.current)) === before);
  // 8. Percorsi
  await p.click('#tabs button[data-arg=hop]'); await p.waitForTimeout(300); t('percorsi generati', (await p.$$('.route')).length >= 1, (await p.$$('.route')).length + ' percorsi');
  await p.click('[data-act=routego] >> nth=0'); await p.waitForTimeout(200); const cur = await p.evaluate(() => window.__SH.S.current); t('avvio percorso → oggetto attuale', !!cur, cur);
  await p.click('[data-act=nav][data-arg="1"]'); t('navigazione percorso', (await p.evaluate(() => window.__SH.S.current)) !== cur);
  await p.screenshot({ path: '/tmp/claude-0/shots/7-route.png', fullPage: false });
  // 9. distanza
  await p.click('#tabs button[data-arg=tools]'); await p.fill('#d1', 'M31'); await p.fill('#d2', 'M33'); await p.click('[data-act=dist]'); await p.waitForTimeout(200);
  const dtxt = await p.textContent('#distout'); const m = /([\d,.]+)°/.exec(dtxt); t('distanza M31–M33 ≈ 14,8°', m && Math.abs(parseFloat(m[1].replace(',', '.')) - 14.8) < 0.2, dtxt.slice(0, 90));
  await p.fill('#d1', 'Luna'); await p.fill('#d2', 'Venere'); await p.click('[data-act=dist]'); t('distanza Luna–Venere', /°|′/.test(await p.textContent('#distout')));
  // 10. località
  await p.click('#tabs button[data-arg=more]'); await p.click('[data-act=addloc]'); await p.fill('#locform [name=name]', 'Campo Imperatore'); await p.fill('#locform [name=lat]', '42 26 30'); await p.fill('#locform [name=lon]', '13.5575'); await p.fill('#locform [name=elev]', '2100'); await p.fill('#locform [name=nelm]', '6.6'); await p.click('#locform button[type=submit]'); await p.waitForTimeout(300);
  const L = await p.evaluate(() => { const s = window.__SH.S; return s.locs.find(l => l.name === 'Campo Imperatore'); }); t('località con coordinate sessagesimali', L && Math.abs(L.lat - 42.4417) < 0.001 && L.nelm === 6.6, JSON.stringify(L));
  t('località attiva nell’header', (await p.textContent('#hd')).includes('Campo Imperatore'));
  // 11. oggetto personale
  await p.click('[data-act=addobj]'); await p.fill('#objform [name=id]', 'Cometa Test'); await p.fill('#objform [name=names]', 'C/2026 T1; Test comet'); await p.selectOption('#objform [name=type]', 'USER'); await p.fill('#objform [name=ra]', '05 30 00'); await p.fill('#objform [name=dec]', '+25 00 00'); await p.fill('#objform [name=mag]', '6.5'); await p.click('#objform button[type=submit]'); await p.waitForTimeout(300);
  t('oggetto personale aggiunto', (await p.evaluate(() => window.__SH.S.userObjs.length)) === 1);
  const [dl3] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=exp][data-arg=objs-user]')]); const j3 = JSON.parse(fs.readFileSync(await dl3.path(), 'utf8')); t('export solo aggiunti', j3.objects.length === 1 && j3.objects[0].id === 'Cometa Test');
  const [dl4] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=exp][data-arg=objs-all]')]); const j4 = JSON.parse(fs.readFileSync(await dl4.path(), 'utf8')); t('export elenco completo', j4.objects.length >= 259, j4.objects.length + ' oggetti');
  // 12. import / integrazione catalogo
  const upd = { format: 'starhopping-catalog', catalogVersion: '2027.01.0', objects: [{ id: 'NGC 7380', names: ['Nebulosa Mago'], type: 'OC', ra: 341.97, dec: 58.12, mag: 7.2, size: [25, 25], con: 'Cep', dist: 7200 }, { id: 'M 31', names: ['Andromeda Test'], type: 'GAL', ra: 10.68, dec: 41.27, mag: 3.4, size: [190, 60], con: 'And', dist: 2537000 }, { id: 'M 1', names: [], type: 'SNR', ra: 200, dec: 10, mag: 8.4, size: [6, 4], con: 'Tau', dist: 6500 }, { id: 'Cometa Test', names: [], type: 'USER', ra: 82.5, dec: 25, mag: 5, size: [0, 0] }] };
  fs.writeFileSync('/tmp/claude-0/shots/upd.json', JSON.stringify(upd)); await p.setInputFiles('#filein', []); 
  p.once('filechooser', async fc => fc.setFiles('/tmp/claude-0/shots/upd.json')); await p.click('[data-act=imp][data-arg=objs]'); await p.waitForTimeout(500);
  const mt = await p.textContent('#sheet'); t('anteprima integrazione (1 nuovo, 1 dup, 1 conflitto, 1 personale protetto)', /1\s*nuovi/.test(mt) && mt.includes('conflitto') && mt.includes('personali'), mt.replace(/\s+/g, ' ').slice(0, 260));
  await p.screenshot({ path: '/tmp/claude-0/shots/8-merge.png' }); await p.click('[data-act=domerge][data-arg=keep]'); await p.waitForTimeout(300);
  const R = await p.evaluate(() => { const s = window.__SH.S; return { upd: s.catUpdates.map(u => u.id + ':' + u.names.join('|')), user: s.userObjs[0] }; });
  t('merge: nuovo aggiunto, M 31 nomenclatura integrata, conflitto M 1 NON sostituito, personale intatto', R.upd.some(x => x.startsWith('NGC 7380')) && R.upd.some(x => x.startsWith('M 31') && x.includes('Andromeda Test')) && !R.upd.some(x => x.startsWith('M 1:')) && R.user.mag === 6.5, JSON.stringify(R));
  // 13. import strumenti (unisci) roundtrip
  p.once('filechooser', async fc => fc.setFiles(f)); await p.click('#tabs button[data-arg=gear]'); await p.click('[data-act=imp][data-arg=inst-personal]'); await p.waitForTimeout(300); t('import strumenti senza duplicati', (await p.evaluate(() => window.__SH.S.inst.personal.length)) === 1);
  // 14. stagioni
  await p.click('#tabs button[data-arg=seasons]'); await p.selectOption('#seas', 't1'); await p.waitForTimeout(400); const st = await p.textContent('#tab-seasons'); t('stagione a cavallo (Inverno → Primavera)', st.includes('a cavallo') || st.includes('→'), st.slice(0, 100).replace(/\s+/g, ' '));
  await p.selectOption('#seas', 's2'); await p.waitForTimeout(300); t('stagione estate contiene M 13/M 27 o Antares', /M 13|M 27|Antares|M 57/.test(await p.textContent('#tab-seasons')));
  // 15. modalità rossa + soglia zenit
  await p.click('#tabs button[data-arg=more]'); await p.check('[data-bind="set.red"]'); await p.waitForTimeout(200); t('modalità rossa', await p.evaluate(() => document.documentElement.classList.contains('red'))); await p.screenshot({ path: '/tmp/claude-0/shots/9-red.png' }); await p.uncheck('[data-bind="set.red"]');
  // 16. ricarica: persistenza
  await p.reload(); await p.waitForTimeout(500); const S2 = await p.evaluate(() => ({ l: window.__SH.S.locs.length, u: window.__SH.S.userObjs.length, i: window.__SH.S.inst.personal.length }));
  t('persistenza dopo reload', S2.l === 2 && S2.u === 1 && S2.i === 1, JSON.stringify(S2));
  console.log('OK  ' + ok.length + '\n' + ok.map(x => ' ✓ ' + x).join('\n')); console.log('KO  ' + ko.length + '\n' + ko.map(x => ' ✗ ' + x).join('\n')); console.log('ERRORI CONSOLE:', errs.length ? errs.join('\n') : 'nessuno');
  await b.close();
})();
