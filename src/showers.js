/* Sciami meteorici principali (calendario IMO, valori indicativi; le date del massimo variano di ±1 giorno negli anni)
 * codice|nome|inizio gg/mm|fine gg/mm|massimo gg/mm|AR radiante (h m)|Dec radiante (°)|velocità km/s|ZHR|progenitore|indice r|note */
(function (root) {
const RAW = `
QUA|Quadrantidi|28/12|12/01|03/01|15 20|+49|41|80|2003 EH1 (asteroide)|2.1|Massimo molto stretto (poche ore); radiante in Boote, circumpolare dall'Italia.
ACE|Alfa Centauridi|28/01|21/02|08/02|14 00|-59|56|6|—|2.0|Emisfero sud; bolidi luminosi.
LYR|Liridi|14/04|30/04|22/04|18 04|+34|49|18|C/1861 G1 Thatcher|2.1|Meteore veloci con scie persistenti; possibili picchi improvvisi.
ETA|Eta Aquaridi|19/04|28/05|06/05|22 20|-01|66|50|1P/Halley|2.4|Radiante basso per l'Italia: osservabile soprattutto prima dell'alba.
SDA|Delta Aquaridi sud|12/07|23/08|30/07|22 36|-16|41|25|96P/Machholz|3.2|Massimo ampio, meteore lente e deboli.
CAP|Alfa Capricornidi|03/07|15/08|30/07|20 28|-10|23|5|169P/NEAT|2.5|Poche meteore ma lente e spesso brillanti (bolidi).
PER|Perseidi|17/07|24/08|12/08|03 12|+58|59|100|109P/Swift-Tuttle|2.2|Il più popolare dell'anno; notti calde, radiante alto dopo mezzanotte.
KCG|Kappa Cygnidi|03/08|25/08|17/08|19 04|+59|25|3|(?) 2008 ED69|3.0|Debole, meteore lente.
DRA|Draconidi|06/10|10/10|08/10|17 28|+54|20|10|21P/Giacobini-Zinner|2.6|Attività molto variabile (da pochissime a tempeste); radiante alto in prima serata.
ORI|Orionidi|02/10|07/11|21/10|06 20|+16|66|20|1P/Halley|2.5|Meteore veloci, massimo ampio; radiante alto dopo mezzanotte.
STA|Tauridi sud|10/09|20/11|05/11|03 28|+13|27|5|2P/Encke|2.3|Poche meteore ma molti bolidi; massimo molto ampio.
NTA|Tauridi nord|20/10|10/12|12/11|03 52|+22|29|5|2P/Encke|2.3|Radiante alto tutta la notte; bolidi.
LEO|Leonidi|06/11|30/11|17/11|10 08|+22|71|15|55P/Tempel-Tuttle|2.5|Le meteore più veloci; tempeste storiche ogni ~33 anni.
MON|Monocerotidi di dicembre|27/11|17/12|09/12|06 40|+08|42|3|—|3.0|Deboli ma regolari.
HYD|Sigma Idridi|03/12|20/12|12/12|08 28|-02|58|3|—|3.0|Meteore veloci e deboli.
GEM|Geminidi|04/12|20/12|14/12|07 28|+33|35|150|3200 Phaethon (asteroide)|2.6|Lo sciame più ricco; radiante alto già dalla sera, meteore lente e luminose.
URS|Ursidi|17/12|26/12|22/12|14 36|+75|33|10|8P/Tuttle|3.0|Radiante circumpolare (vicino a Kochab), meglio dopo mezzanotte.
`;
function dm(s) { const p = s.split('/'); return { d: +p[0], m: +p[1] }; }
const LIST = RAW.trim().split('\n').map((l) => {
  const f = l.split('|'), ra = f[5].trim().split(/\s+/).map(Number);
  return { code: f[0], name: f[1], start: dm(f[2]), end: dm(f[3]), peak: dm(f[4]), ra: (ra[0] + (ra[1] || 0) / 60) * 15, dec: +f[6], speed: +f[7], zhr: +f[8], parent: f[9], r: +f[10], note: f[11], key: 'sh:' + f[0] };
});
const Showers = { LIST };
if (typeof module !== 'undefined' && module.exports) module.exports = Showers; else root.Showers = Showers;
})(typeof window !== 'undefined' ? window : globalThis);
