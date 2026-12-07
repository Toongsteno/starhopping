const E=require('../src/engine.js');
let fail=0;
function chk(name,val,exp,tol){const ok=Math.abs(val-exp)<=tol;if(!ok)fail++;console.log((ok?'OK  ':'FAIL')+' '+name+' = '+val.toFixed(4)+' atteso '+exp+' (±'+tol+')');}
// Meeus es.47.a: Luna 1992 Apr 12 0h TD  -> RA 134.688470 Dec 13.768368 dist 368409.7
let jd=2448724.5-69/86400;
let m=E.moon(jd); chk('Luna RA',m.ra,134.688470,0.06); chk('Luna Dec',m.dec,13.768368,0.06); chk('Luna dist',m.dist,368409.7,150);
// Sole 1992 Oct 13 0h TD: RA 198.38083 Dec -7.78507 (apparente; tolleranza nutaz/aberr.)
jd=2448908.5-69/86400; let s=E.sun(jd); chk('Sole RA',s.ra,198.38083,0.03); chk('Sole Dec',s.dec,-7.78507,0.03);
// Venere 1992 Dec 20 0h TD: RA 316.17292 Dec -18.88800
jd=2448976.5-69/86400; let v=E.planet('venus',jd); chk('Venere RA',v.ra,316.17292,0.06); chk('Venere Dec',v.dec,-18.888,0.06);
// Giove 2026-12-06 sanity: elongazione/costellazione
const now=E.jdFromDate(new Date('2026-12-06T21:00:00Z'));
for(const id of E.SOLAR_IDS){const b=E.solarBody(id,now,{lat:41.9,lon:12.5,elev:0});console.log(id.padEnd(8),E.fmtRA(b.ra),E.fmtDec(b.dec),'mag',b.mag.toFixed(1),'ill',(b.illum*100).toFixed(0)+'%',E.eclipticConstellation(b.ra,b.dec,E.centuries(now)));}
console.log(E.moonPhaseName(E.moon(now).phaseLon));
// altaz: Polaris da Roma alt ~ lat
chk('Alt Polaris',E.altaz(37.95,89.264,now,41.9,12.5).alt,41.9+0.0,1.0);
// parse/format
chk('parseRA',E.parseRA('05 34 31.9'),83.6329,0.001); chk('parseDec',E.parseDec('-05 23 28'),-5.3911,0.001);
console.log(E.polarPosition(0,45).text, '|',E.polarPosition(180,45).text,'|',E.polarPosition(90,45).text);
console.log(E.localToDate(2026,12,7,22,0,'Europe/Rome').toISOString());
// ---- comete/asteroidi ----
{
 let f2=0;const c=(n,v,e,t)=>{const ok=Math.abs(v-e)<=t;if(!ok)f2++;console.log((ok?'OK  ':'FAIL')+' '+n+' = '+v.toFixed(5)+' atteso '+e+' (±'+t+')');};
 const hal={q:0.5859,e:0.9671,i:162.26,om:58.42,w:111.33,tp:2446470.96,M1:4,K1:10};
 const len=v=>Math.hypot(v[0],v[1],v[2]);
 c('Halley r(tp)=q',len(E.orbitVec(hal,hal.tp)),0.5859,1e-6);
 const a=0.5859/(1-0.9671); c('Halley afelio',len(E.orbitVec(hal,hal.tp+Math.PI*Math.pow(a,1.5)/0.01720209895)),a*(1+0.9671),0.02);
 // solver ellittico / parabolico / iperbolico concordano per e≈1
 const mk=e=>({q:1.0,e,i:30,om:40,w:50,tp:2461000});
 const jd=2461000+25; const pa=E.orbitVec(mk(0.99999),jd),pp=E.orbitVec(mk(1),jd),ph=E.orbitVec(mk(1.00001),jd);
 c('ell-par',len([pa[0]-pp[0],pa[1]-pp[1],pa[2]-pp[2]]),0,1e-3);c('hyp-par',len([ph[0]-pp[0],ph[1]-pp[1],ph[2]-pp[2]]),0,1e-3);
 // simmetria perielio
 const m=len(E.orbitVec(mk(1.2),2461000)); c('iperbolica r(tp)=q',m,1.0,1e-9);
 // asteroide: M=0 => r=a(1-e)
 const ast={a:2.77,e:0.08,i:10.6,om:80.3,w:73.6,ma:0,epoch:2461000,H:3.3,G:0.12};
 c('asteroide r(M=0)',len(E.orbitVec(ast,2461000)),2.77*0.92,1e-9);
 const sb=E.smallBody(ast,2461000+100); console.log('asteroide mag',sb.mag.toFixed(2),'dist',sb.dist.toFixed(2),'elong',sb.elong.toFixed(0));
 // pianeta come "asteroide" (elementi di Marte data): coerenza con planet() entro ~0.2°
 
 fail+=f2;
}

process.exit(fail?1:0);
