const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const p = await ctx.newPage(); const errs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await p.goto('file:///home/claude/StarHopping/dist/index.html'); await p.waitForTimeout(800);
  const out = '/tmp/claude-0/shots/';
  await p.screenshot({ path: out + '1-tonight.png' });
  // serata alle 22 di oggi
  await p.evaluate(() => { const h = window.__SH; h.S.set.mode = 'custom'; h.S.set.custom = '2026-12-07T22:00'; h.S.set.hours = 3; h.fullRefresh(); });
  await p.waitForTimeout(300); await p.screenshot({ path: out + '2-tonight22.png' });
  await p.click('.card.obj >> nth=0'); await p.waitForTimeout(300); await p.screenshot({ path: out + '3-sheet.png' });
  await p.evaluate(() => document.querySelector('#sheet').scrollTo(0, 700)); await p.screenshot({ path: out + '3b-sheet.png' });
  await p.click('[data-act=close]'); 
  for (const t of ['hop', 'seasons', 'tools', 'gear', 'more']) { await p.click(`#tabs button[data-arg=${t}]`); await p.waitForTimeout(400); await p.screenshot({ path: out + `4-${t}.png`, fullPage: false }); }
  console.log('ERRORI:', errs.length ? errs.join('\n') : 'nessuno');
  await b.close();
})();
