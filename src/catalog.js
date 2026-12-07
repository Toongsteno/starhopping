/* StarHopping - catalogo di base (versione 2026.12.1)
 * DSO: id|altri nomi (;)|tipo|AR J2000|Dec J2000|mag integrata|dimensioni ' (a x b)|costell.|distanza (migliaia di anni luce)
 * Stelle: nome|altri nomi (;)|STAR/DS|AR|Dec|V|distanza (anni luce)|spettro|costell.|separazione"|mag2
 */
(function (root) {
const DSO = `
M 1|NGC 1952;Nebulosa del Granchio;Tau A|SNR|05 34 31.9|+22 00 52|8.4|6x4|Tau|6.5
M 2|NGC 7089|GC|21 33 27.0|-00 49 24|6.5|16|Aqr|37.5
M 3|NGC 5272|GC|13 42 11.6|+28 22 38|6.2|18|CVn|33.9
M 4|NGC 6121|GC|16 23 35.2|-26 31 33|5.6|36|Sco|7.2
M 5|NGC 5904|GC|15 18 33.8|+02 04 58|5.6|23|Ser|24.5
M 6|NGC 6405;Ammasso della Farfalla|OC|17 40 20|-32 15 12|4.2|25|Sco|1.6
M 7|NGC 6475;Ammasso di Tolomeo|OC|17 53 51|-34 47 34|3.3|80|Sco|0.98
M 8|NGC 6523;Nebulosa Laguna|EN|18 03 37|-24 23 12|6.0|90x40|Sgr|4.1
M 9|NGC 6333|GC|17 19 11.8|-18 30 59|7.7|9.3|Oph|25.8
M 10|NGC 6254|GC|16 57 09.1|-04 05 58|6.6|20|Oph|14.3
M 11|NGC 6705;Ammasso dell'Anatra Selvatica|OC|18 51 05|-06 16 12|6.3|14|Sct|6.2
M 12|NGC 6218|GC|16 47 14.5|-01 56 55|6.7|16|Oph|15.7
M 13|NGC 6205;Grande Ammasso di Ercole|GC|16 41 41.2|+36 27 41|5.8|20|Her|22.2
M 14|NGC 6402|GC|17 37 36.2|-03 14 46|7.6|11|Oph|30.3
M 15|NGC 7078|GC|21 29 58.3|+12 10 01|6.2|18|Peg|33.6
M 16|NGC 6611;Nebulosa Aquila|EN|18 18 48|-13 49 00|6.0|35|Ser|7.0
M 17|NGC 6618;Nebulosa Omega;Nebulosa Cigno|EN|18 20 47|-16 10 18|6.0|46x37|Sgr|5.5
M 18|NGC 6613|OC|18 19 58|-17 06 06|6.9|9|Sgr|4.9
M 19|NGC 6273|GC|17 02 37.7|-26 16 05|6.8|17|Oph|28.7
M 20|NGC 6514;Nebulosa Trifida|EN|18 02 23|-23 01 48|6.3|28|Sgr|5.2
M 21|NGC 6531|OC|18 04 13|-22 29 24|5.9|13|Sgr|4.2
M 22|NGC 6656|GC|18 36 23.9|-23 54 17|5.1|32|Sgr|10.6
M 23|NGC 6494|OC|17 56 48|-19 01 00|5.5|27|Sgr|2.15
M 24|IC 4715;Grande Nube Stellare del Sagittario|SC|18 16 48|-18 31 00|4.6|90|Sgr|10
M 25|IC 4725|OC|18 31 47|-19 07 00|4.6|32|Sgr|2.0
M 26|NGC 6694|OC|18 45 18|-09 23 00|8.0|15|Sct|5.0
M 27|NGC 6853;Nebulosa Manubrio|PN|19 59 36.3|+22 43 16|7.5|8.0x5.7|Vul|1.36
M 28|NGC 6626|GC|18 24 32.9|-24 52 12|6.8|11|Sgr|17.9
M 29|NGC 6913|OC|20 23 56|+38 31 24|6.6|7|Cyg|4.0
M 30|NGC 7099|GC|21 40 22.1|-23 10 47|7.2|12|Cap|27.1
M 31|NGC 224;Galassia di Andromeda|GAL|00 42 44.3|+41 16 09|3.4|190x60|And|2537
M 32|NGC 221|GAL|00 42 41.8|+40 51 55|8.1|8.7x6.5|And|2490
M 33|NGC 598;Galassia del Triangolo|GAL|01 33 50.9|+30 39 37|5.7|71x42|Tri|2730
M 34|NGC 1039|OC|02 42 00|+42 47 00|5.5|35|Per|1.5
M 35|NGC 2168|OC|06 08 54|+24 20 00|5.3|28|Gem|2.8
M 36|NGC 1960|OC|05 36 18|+34 08 24|6.3|12|Aur|4.1
M 37|NGC 2099|OC|05 52 18|+32 33 12|6.2|24|Aur|4.5
M 38|NGC 1912|OC|05 28 42|+35 51 18|7.4|21|Aur|4.2
M 39|NGC 7092|OC|21 31 48|+48 26 00|4.6|32|Cyg|0.8
M 40|Winnecke 4|DS|12 22 16|+58 05 00|8.4|0.8|UMa|0.5
M 41|NGC 2287|OC|06 46 01|-20 45 24|4.5|38|CMa|2.3
M 42|NGC 1976;Nebulosa di Orione|EN|05 35 17.3|-05 23 28|4.0|85x60|Ori|1.34
M 43|NGC 1982;De Mairan|EN|05 35 31.0|-05 16 03|9.0|20x15|Ori|1.6
M 44|NGC 2632;Presepe;Praesepe|OC|08 40 24|+19 40 00|3.7|95|Cnc|0.6
M 45|Pleiadi;Sette Sorelle;Mel 22|OC|03 47 00|+24 07 00|1.6|110|Tau|0.44
M 46|NGC 2437|OC|07 41 46|-14 48 36|6.1|27|Pup|5.4
M 47|NGC 2422|OC|07 36 35|-14 28 00|4.4|30|Pup|1.6
M 48|NGC 2548|OC|08 13 43|-05 45 00|5.8|54|Hya|2.5
M 49|NGC 4472|GAL|12 29 46.7|+08 00 02|8.4|9x7.5|Vir|56000
M 50|NGC 2323|OC|07 02 42|-08 23 00|5.9|16|Mon|3.2
M 51|NGC 5194;Galassia Vortice|GAL|13 29 52.7|+47 11 43|8.4|11x7|CVn|23000
M 52|NGC 7654|OC|23 24 48|+61 35 36|6.9|13|Cas|5.0
M 53|NGC 5024|GC|13 12 55.3|+18 10 09|7.6|13|Com|58
M 54|NGC 6715|GC|18 55 03.3|-30 28 47|7.6|12|Sgr|87
M 55|NGC 6809|GC|19 39 59.4|-30 57 44|6.3|19|Sgr|17.6
M 56|NGC 6779|GC|19 16 35.5|+30 11 05|8.3|8.8|Lyr|32.9
M 57|NGC 6720;Nebulosa Anello|PN|18 53 35.1|+33 01 45|8.8|1.4x1.0|Lyr|2.3
M 58|NGC 4579|GAL|12 37 43.5|+11 49 05|9.7|5.9x4.7|Vir|62000
M 59|NGC 4621|GAL|12 42 02.3|+11 38 49|9.6|5.4x3.7|Vir|60000
M 60|NGC 4649|GAL|12 43 40.0|+11 33 10|8.8|7.4x6.0|Vir|55000
M 61|NGC 4303|GAL|12 21 54.9|+04 28 25|9.7|6.5x5.7|Vir|52500
M 62|NGC 6266|GC|17 01 12.6|-30 06 44|6.5|15|Oph|22.2
M 63|NGC 5055;Galassia Girasole|GAL|13 15 49.3|+42 01 45|8.6|12.6x7.2|CVn|29000
M 64|NGC 4826;Galassia Occhio Nero|GAL|12 56 43.7|+21 40 58|8.5|10x5|Com|17000
M 65|NGC 3623|GAL|11 18 55.9|+13 05 32|9.3|9.8x2.9|Leo|35000
M 66|NGC 3627|GAL|11 20 15.0|+12 59 30|8.9|9.1x4.2|Leo|36000
M 67|NGC 2682|OC|08 51 18|+11 48 00|6.9|30|Cnc|2.7
M 68|NGC 4590|GC|12 39 28.0|-26 44 35|7.8|11|Hya|33.6
M 69|NGC 6637|GC|18 31 23.1|-32 20 53|7.6|9.8|Sgr|29.7
M 70|NGC 6681|GC|18 43 12.8|-32 17 31|7.9|8|Sgr|29.4
M 71|NGC 6838|GC|19 53 46.5|+18 46 42|8.2|7.2|Sge|12.0
M 72|NGC 6981|GC|20 53 27.9|-12 32 14|9.2|6.6|Aqr|55.4
M 73|NGC 6994|AST|20 58 54|-12 38 00|9.0|2.8|Aqr|2.5
M 74|NGC 628|GAL|01 36 41.8|+15 47 01|9.4|10.5x9.5|Psc|32000
M 75|NGC 6864|GC|20 06 04.8|-21 55 17|8.5|6.8|Sgr|67.5
M 76|NGC 650;NGC 651;Piccola Manubrio|PN|01 42 19.9|+51 34 31|10.1|2.7x1.8|Per|3.4
M 77|NGC 1068|GAL|02 42 40.7|-00 00 48|8.9|7.1x6|Cet|47000
M 78|NGC 2068|RN|05 46 46.7|+00 00 50|8.3|8x6|Ori|1.6
M 79|NGC 1904|GC|05 24 10.6|-24 31 27|7.7|9.6|Lep|42.1
M 80|NGC 6093|GC|16 17 02.4|-22 58 34|7.3|10|Sco|32.6
M 81|NGC 3031;Galassia di Bode|GAL|09 55 33.2|+69 03 55|6.9|26.9x14.1|UMa|11800
M 82|NGC 3034;Galassia Sigaro|GAL|09 55 52.4|+69 40 47|8.4|11.2x4.3|UMa|11500
M 83|NGC 5236;Galassia Girandola del Sud|GAL|13 37 00.9|-29 51 57|7.5|12.9x11.5|Hya|14500
M 84|NGC 4374|GAL|12 25 03.7|+12 53 13|9.1|6.5x5.6|Vir|60000
M 85|NGC 4382|GAL|12 25 24.0|+18 11 28|9.1|7.1x5.5|Com|60000
M 86|NGC 4406|GAL|12 26 11.7|+12 56 46|8.9|8.9x5.8|Vir|52000
M 87|NGC 4486;Virgo A|GAL|12 30 49.4|+12 23 28|8.6|7.2x6.8|Vir|53500
M 88|NGC 4501|GAL|12 31 59.2|+14 25 14|9.6|6.9x3.7|Com|47000
M 89|NGC 4552|GAL|12 35 39.8|+12 33 23|9.8|5.1x4.7|Vir|50000
M 90|NGC 4569|GAL|12 36 49.8|+13 09 46|9.5|9.5x4.4|Vir|58000
M 91|NGC 4548|GAL|12 35 26.4|+14 29 47|10.2|5.4x4.4|Com|63000
M 92|NGC 6341|GC|17 17 07.4|+43 08 11|6.4|14|Her|26.7
M 93|NGC 2447|OC|07 44 30|-23 51 24|6.0|22|Pup|3.6
M 94|NGC 4736|GAL|12 50 53.1|+41 07 14|8.2|11x9|CVn|16000
M 95|NGC 3351|GAL|10 43 57.7|+11 42 14|9.7|7.4x5.1|Leo|38000
M 96|NGC 3368|GAL|10 46 45.7|+11 49 12|9.2|7.6x5.2|Leo|31000
M 97|NGC 3587;Nebulosa Gufo|PN|11 14 47.7|+55 01 09|9.9|3.4x3.3|UMa|2.0
M 98|NGC 4192|GAL|12 13 48.3|+14 54 01|10.1|9.8x2.8|Com|44000
M 99|NGC 4254|GAL|12 18 49.6|+14 24 59|9.9|5.4x4.8|Com|50000
M 100|NGC 4321|GAL|12 22 54.9|+15 49 21|9.3|7.4x6.3|Com|55000
M 101|NGC 5457;Galassia Girandola|GAL|14 03 12.6|+54 20 57|7.9|28.8x26.9|UMa|20900
M 102|NGC 5866;Galassia Fuso (identità incerta)|GAL|15 06 29.5|+55 45 48|9.9|6.5x3.1|Dra|50000
M 103|NGC 581|OC|01 33 23|+60 39 00|7.4|6|Cas|8.5
M 104|NGC 4594;Galassia Sombrero|GAL|12 39 59.4|-11 37 23|8.0|8.7x3.5|Vir|29000
M 105|NGC 3379|GAL|10 47 49.6|+12 34 54|9.3|5.4x4.8|Leo|38000
M 106|NGC 4258|GAL|12 18 57.5|+47 18 14|8.4|18.6x7.2|CVn|23500
M 107|NGC 6171|GC|16 32 31.9|-13 03 13|7.9|13|Oph|20.9
M 108|NGC 3556|GAL|11 11 31.0|+55 40 27|10.0|8.6x2.4|UMa|45000
M 109|NGC 3992|GAL|11 57 35.9|+53 22 28|9.8|7.5x4.4|UMa|83500
M 110|NGC 205|GAL|00 40 22.1|+41 41 07|8.5|21.9x10.9|And|2690
NGC 188|C 1|OC|00 44 00|+85 20 00|8.1|14|Cep|5.0
NGC 40|C 2;Nebulosa Bozzolo|PN|00 13 01|+72 31 19|10.7|1|Cep|3.5
NGC 7023|C 4;Nebulosa Iris|RN|21 01 36|+68 10 10|6.8|18|Cep|1.3
IC 342|C 5|GAL|03 46 49|+68 05 46|9.1|21x20|Cam|11000
NGC 2403|C 7|GAL|07 36 51|+65 36 09|8.4|21x10|Cam|8000
NGC 457|C 13;Ammasso del Gufo;ET|OC|01 19 35|+58 17 12|6.4|13|Cas|7.9
NGC 869|C 14;h Persei;Doppio Ammasso di Perseo|OC|02 19 00|+57 08 00|4.3|30|Per|7.5
NGC 884|C 14;χ Persei;Doppio Ammasso di Perseo|OC|02 22 18|+57 07 00|4.4|30|Per|7.6
NGC 6543|C 6;Nebulosa Occhio di Gatto|PN|17 58 33.4|+66 38 00|8.1|0.4|Dra|3.3
NGC 3115|C 53;Galassia Fuso|GAL|10 05 14|-07 43 07|8.9|8x3|Sex|32000
NGC 7000|C 20;Nebulosa Nord America|EN|20 58 47|+44 19 48|4.0|120x100|Cyg|1.6
NGC 7662|C 22;Palla di Neve Blu|PN|23 25 54|+42 32 06|8.6|0.5|And|5.6
NGC 891|C 23|GAL|02 22 33|+42 20 57|9.9|13x3|And|30000
NGC 6888|C 27;Nebulosa Crescente|EN|20 12 07|+38 21 18|7.4|20x10|Cyg|5.0
NGC 752|C 28|OC|01 57 41|+37 47 06|5.7|50|And|1.3
NGC 7331|C 30|GAL|22 37 04|+34 24 56|9.5|10x4|Peg|45000
NGC 4631|C 32;Galassia Balena|GAL|12 42 08|+32 32 29|9.2|15x3|CVn|25000
NGC 6992|C 33;Nebulosa Velo (Est)|SNR|20 56 24|+31 43 00|7.0|60x8|Cyg|2.1
NGC 6960|C 34;Nebulosa Velo (Ovest);Scopa di Strega|SNR|20 45 42|+30 43 00|7.0|70x6|Cyg|2.1
NGC 4565|C 38;Galassia Ago|GAL|12 36 20.8|+25 59 15|9.6|16x2.8|Com|40000
NGC 2392|C 39;Nebulosa Eschimese|PN|07 29 10.8|+20 54 43|9.2|0.7|Gem|6.5
Hyadi|Mel 25;C 41|OC|04 27 00|+15 52 00|0.5|330|Tau|0.15
NGC 2244|C 50;Ammasso della Rosetta|OC|06 31 55|+04 56 30|4.8|24|Mon|5.2
NGC 2237|C 49;Nebulosa Rosetta|EN|06 33 45|+04 59 54|9.0|80x60|Mon|5.2
NGC 7009|C 55;Nebulosa Saturno|PN|21 04 10.8|-11 21 48|8.0|0.5|Aqr|5.2
NGC 246|C 56;Nebulosa Teschio|PN|00 47 03|-11 52 19|8.0|4|Cet|1.6
NGC 7293|C 63;Nebulosa Elica|PN|22 29 38.5|-20 50 14|7.6|25|Aqr|0.65
NGC 253|C 65;Galassia dello Scultore|GAL|00 47 33|-25 17 18|7.1|27x7|Scl|11400
NGC 5128|C 77;Centaurus A|GAL|13 25 27.6|-43 01 09|6.8|25x20|Cen|12000
NGC 5139|C 80;Omega Centauri|GC|13 26 46|-47 28 46|3.7|36|Cen|15.8
NGC 6397|C 86|GC|17 40 42|-53 40 27|5.7|26|Ara|7.8
NGC 3372|C 92;Nebulosa Carena;Eta Carinae|EN|10 43 48|-59 52 00|1.0|120|Car|7.5
NGC 4755|C 94;Scrigno dei Gioielli|OC|12 53 39|-60 20 42|4.2|10|Cru|6.4
NGC 2070|C 103;Nebulosa Tarantola|EN|05 38 38|-69 05 42|8.0|40x25|Dor|160
NGC 104|C 106;47 Tucanae|GC|00 24 05.7|-72 04 53|4.0|50|Tuc|14.8
NGC 6752|C 93|GC|19 10 52|-59 59 05|5.4|20|Pav|13
LMC|Grande Nube di Magellano|GAL|05 23 35|-69 45 22|0.9|650|Dor|163
SMC|Piccola Nube di Magellano|GAL|00 52 45|-72 49 43|2.7|320|Tuc|200
NGC 7789|Rosa di Caroline|OC|23 57 24|+56 42 30|6.7|25|Cas|7.6
NGC 6633|—|OC|18 27 15|+06 30 30|4.6|27|Oph|1.0
IC 4665|—|OC|17 46 18|+05 43 00|4.2|70|Oph|1.1
NGC 2264|Ammasso Albero di Natale;Cono|OC|06 40 52|+09 53 42|3.9|20|Mon|2.6
NGC 6231|—|OC|16 54 00|-41 48 00|2.6|15|Sco|5.2
NGC 3532|Ammasso del Pozzo dei Desideri|OC|11 05 39|-58 45 00|3.0|55|Car|1.3
IC 2602|Pleiadi del Sud|OC|10 43 00|-64 24 00|1.9|100|Car|0.5
Mel 111|Ammasso della Chioma|OC|12 25 00|+26 00 00|1.8|275|Com|0.29
Cr 399|Brocchi;Attaccapanni|AST|19 25 24|+20 11 00|3.6|60|Vul|0.4
Mel 20|Alfa Persei|OC|03 26 00|+49 00 00|1.2|300|Per|0.58
NGC 2362|Ammasso Tau CMa|OC|07 18 42|-24 57 00|4.1|8|CMa|4.8
NGC 6946|Galassia Fuochi d'Artificio|GAL|20 34 52|+60 09 14|8.9|11x10|Cep|22000
NGC 2903|—|GAL|09 32 10|+21 30 04|9.0|12x6|Leo|30000
NGC 3628|—|GAL|11 20 17|+13 35 23|9.5|15x3|Leo|35000
NGC 6826|Nebulosa Lampeggiante|PN|19 44 48|+50 31 30|8.8|0.4|Cyg|3.2
NGC 3242|Fantasma di Giove|PN|10 24 46|-18 38 33|7.3|0.4|Hya|4.7
NGC 1499|Nebulosa California|EN|04 00 45|+36 37 00|5.0|145x40|Per|1.5
NGC 2024|Nebulosa Fiamma|EN|05 41 42|-01 51 00|10.0|30|Ori|1.4
NGC 1977|Nebulosa Uomo in Corsa|RN|05 35 16|-04 50 00|7.0|20x10|Ori|1.5
NGC 2359|Elmo di Thor|EN|07 18 36|-13 12 00|11.5|8|CMa|12
NGC 1535|Occhio di Cleopatra|PN|04 14 15.5|-12 44 22|9.6|0.7|Eri|7.8
NGC 3918|Nebulosa Planetaria Blu|PN|11 50 18|-57 10 57|8.1|0.3|Cen|4.9
NGC 6822|Galassia di Barnard|GAL|19 44 57|-14 48 12|9.3|15x13|Sgr|1600
`;
const STARS = `
Sirio|α CMa;HR 2491|STAR|06 45 08.9|-16 42 58|-1.46|8.6|A1V|CMa
Canopo|α Car;HR 2326|STAR|06 23 57.1|-52 41 44|-0.74|310|A9II|Car
Arturo|α Boo;HR 5340|STAR|14 15 39.7|+19 10 57|-0.05|37|K1.5III|Boo
Rigil Kentaurus|α Cen;Toliman|DS|14 39 36.5|-60 50 02|-0.01|4.37|G2V|Cen|10|1.3
Vega|α Lyr;HR 7001|STAR|18 36 56.3|+38 47 01|0.03|25|A0V|Lyr
Capella|α Aur;HR 1708|STAR|05 16 41.4|+45 59 53|0.08|43|G3III|Aur
Rigel|β Ori;HR 1713|DS|05 14 32.3|-08 12 06|0.13|860|B8Ia|Ori|9.5|6.8
Procione|α CMi;HR 2943|STAR|07 39 18.1|+05 13 30|0.34|11.5|F5IV|CMi
Achernar|α Eri|STAR|01 37 42.8|-57 14 12|0.46|139|B3V|Eri
Betelgeuse|α Ori;HR 2061|STAR|05 55 10.3|+07 24 25|0.50|548|M2Iab|Ori
Hadar|β Cen|STAR|14 03 49.4|-60 22 23|0.61|390|B1III|Cen
Altair|α Aql;HR 7557|STAR|19 50 47.0|+08 52 06|0.76|16.7|A7V|Aql
Acrux|α Cru|DS|12 26 35.9|-63 05 56|0.76|320|B0.5IV|Cru|4.0|1.9
Aldebaran|α Tau;HR 1457|STAR|04 35 55.2|+16 30 33|0.86|65|K5III|Tau
Antares|α Sco;HR 6134|DS|16 29 24.5|-26 25 55|0.96|550|M1Ib|Sco|2.5|5.4
Spica|α Vir;HR 5056|STAR|13 25 11.6|-11 09 41|0.97|250|B1V|Vir
Polluce|β Gem;HR 2990|STAR|07 45 18.9|+28 01 34|1.14|34|K0III|Gem
Fomalhaut|α PsA|STAR|22 57 39.0|-29 37 20|1.16|25|A3V|PsA
Deneb|α Cyg;HR 7924|STAR|20 41 25.9|+45 16 49|1.25|2600|A2Ia|Cyg
Mimosa|β Cru|STAR|12 47 43.3|-59 41 19|1.25|280|B0.5III|Cru
Regolo|α Leo;HR 3982|STAR|10 08 22.3|+11 58 02|1.35|79|B8IV|Leo
Adhara|ε CMa|STAR|06 58 37.5|-28 58 20|1.50|430|B2II|CMa
Castore|α Gem;HR 2891|DS|07 34 36.0|+31 53 18|1.58|51|A1V|Gem|5|3.0
Shaula|λ Sco|STAR|17 33 36.5|-37 06 14|1.62|570|B2IV|Sco
Gacrux|γ Cru|STAR|12 31 09.9|-57 06 48|1.64|88|M3.5III|Cru
Bellatrix|γ Ori|STAR|05 25 07.9|+06 20 59|1.64|250|B2III|Ori
Elnath|β Tau|STAR|05 26 17.5|+28 36 27|1.65|130|B7III|Tau
Miaplacidus|β Car|STAR|09 13 12.2|-69 43 02|1.67|113|A1III|Car
Alnilam|ε Ori|STAR|05 36 12.8|-01 12 07|1.69|2000|B0Ia|Ori
Alnair|α Gru|STAR|22 08 14.0|-46 57 40|1.74|101|B6V|Gru
Alnitak|ζ Ori|DS|05 40 45.5|-01 56 34|1.77|1260|O9.5Ib|Ori|2.3|4.2
Alioth|ε UMa|STAR|12 54 01.7|+55 57 35|1.77|82|A1III|UMa
Dubhe|α UMa|STAR|11 03 43.7|+61 45 03|1.79|123|K0III|UMa
Mirfak|α Per|STAR|03 24 19.4|+49 51 40|1.79|510|F5Ib|Per
Wezen|δ CMa|STAR|07 08 23.5|-26 23 36|1.84|1600|F8Ia|CMa
Sargas|θ Sco|STAR|17 37 19.1|-42 59 52|1.87|270|F1II|Sco
Kaus Australis|ε Sgr|STAR|18 24 10.3|-34 23 05|1.85|143|B9.5III|Sgr
Avior|ε Car|STAR|08 22 30.8|-59 30 34|1.86|630|K3III|Car
Alkaid|η UMa|STAR|13 47 32.4|+49 18 48|1.86|104|B3V|UMa
Menkalinan|β Aur|STAR|05 59 31.7|+44 56 51|1.90|81|A2IV|Aur
Atria|α TrA|STAR|16 48 39.9|-69 01 40|1.92|415|K2Ib|TrA
Alhena|γ Gem|STAR|06 37 42.7|+16 23 57|1.93|109|A1IV|Gem
Peacock|α Pav|STAR|20 25 38.9|-56 44 06|1.94|183|B2IV|Pav
Polare|α UMi;Polaris|DS|02 31 49.1|+89 15 51|1.98|433|F7Ib|UMi|18|9.0
Mirzam|β CMa|STAR|06 22 42.0|-17 57 22|1.98|500|B1II|CMa
Alphard|α Hya|STAR|09 27 35.2|-08 39 31|1.98|177|K3II|Hya
Hamal|α Ari|STAR|02 07 10.4|+23 27 45|2.00|66|K2III|Ari
Algieba|γ Leo|DS|10 19 58.4|+19 50 30|2.01|130|K1III|Leo|4.7|3.5
Diphda|β Cet|STAR|00 43 35.4|-17 59 12|2.04|96|K0III|Cet
Mizar|ζ UMa;Alcor 80 UMa|DS|13 23 55.5|+54 55 31|2.04|83|A2V|UMa|14.4|3.9
Nunki|σ Sgr|STAR|18 55 15.9|-26 17 48|2.05|228|B2V|Sgr
Mirach|β And|STAR|01 09 43.9|+35 37 14|2.05|197|M0III|And
Alpheratz|α And|STAR|00 08 23.3|+29 05 26|2.06|97|B8IV|And
Saiph|κ Ori|STAR|05 47 45.4|-09 40 11|2.06|650|B0.5Ia|Ori
Menkent|θ Cen|STAR|14 06 41.0|-36 22 12|2.06|61|K0III|Cen
Rasalhague|α Oph|STAR|17 34 56.1|+12 33 36|2.07|49|A5III|Oph
Kochab|β UMi|STAR|14 50 41.2|+74 09 20|2.08|131|K4III|UMi
Almach|γ And|DS|02 03 54.0|+42 19 47|2.10|350|K3II|And|9.4|5.0
Algol|β Per|STAR|03 08 10.1|+40 57 20|2.12|90|B8V (variabile 2.1-3.4)|Per
Denebola|β Leo|STAR|11 49 03.6|+14 34 19|2.14|36|A3V|Leo
Tiaki|β Gru|STAR|22 42 40.1|-46 53 05|2.10|170|M5III|Gru
Schedar|α Cas|STAR|00 40 30.4|+56 32 14|2.24|228|K0III|Cas
Eltanin|γ Dra|STAR|17 56 36.4|+51 29 20|2.23|154|K5III|Dra
Mintaka|δ Ori|DS|05 32 00.4|-00 17 57|2.23|1200|O9.5II|Ori|53|6.8
Caph|β Cas|STAR|00 09 10.7|+59 08 59|2.27|54|F2III|Cas
Dschubba|δ Sco|STAR|16 00 20.0|-22 37 18|2.29|400|B0.3IV|Sco
Gemma|α CrB;Alphecca|STAR|15 34 41.3|+26 42 53|2.23|75|A0V|CrB
Sadr|γ Cyg|STAR|20 22 13.7|+40 15 24|2.23|1800|F8Ib|Cyg
Albireo|β Cyg|DS|19 30 43.3|+27 57 35|3.08|430|K3II|Cyg|34|5.1
Enif|ε Peg|STAR|21 44 11.2|+09 52 30|2.39|690|K2Ib|Peg
Markab|α Peg|STAR|23 04 45.7|+15 12 19|2.49|133|B9III|Peg
Scheat|β Peg|STAR|23 03 46.5|+28 04 58|2.42|196|M2.5II|Peg
Algenib|γ Peg|STAR|00 13 14.2|+15 11 01|2.83|390|B2IV|Peg
Zubenelgenubi|α Lib|DS|14 50 52.7|-16 02 30|2.75|77|A3IV|Lib|231|5.2
Thuban|α Dra|STAR|14 04 23.3|+64 22 33|3.65|303|A0III|Dra
Mira|ο Cet|STAR|02 19 20.8|-02 58 39|3.5|300|M7IIIe (variabile 2-10)|Cet
Rasalgethi|α Her|DS|17 14 38.9|+14 23 25|3.0|360|M5Ib|Her|4.6|5.4
Cor Caroli|α CVn|DS|12 56 01.7|+38 18 53|2.9|110|A0IV|CVn|19.6|5.6
Izar|ε Boo|DS|14 44 59.2|+27 04 27|2.7|202|K0II|Boo|2.8|5.1
61 Cygni|61 Cyg|DS|21 06 53.9|+38 44 58|5.2|11.4|K5V|Cyg|31|6.1
Epsilon Lyrae|ε Lyr;Doppia Doppia|DS|18 44 20.3|+39 40 12|4.7|162|A4V|Lyr|208|5.2
Gamma Delphini|γ Del|DS|20 46 12.7|+16 07 27|4.3|101|K1IV|Del|9|5.2
Eta Cassiopeiae|η Cas|DS|00 49 06.3|+57 48 55|3.5|19.4|G0V|Cas|13|7.4
Gamma Arietis|γ Ari;Mesarthim|DS|01 53 31.8|+19 17 38|4.8|164|A1p|Ari|7.5|4.8
Porrima|γ Vir|DS|12 41 39.6|-01 26 58|2.7|38|F0V|Vir|3|3.5
Trapezio|θ1 Ori|DS|05 35 16.5|-05 23 23|5.1|1340|O7V|Ori|13|6.7
Stella di Barnard|BD+04 3561a|STAR|17 57 48.5|+04 41 36|9.5|5.96|M4V|Oph
`;
const CONS = `And|Andromeda|1.0|38;Ant|Macchina Pneumatica|10.3|-31;Aps|Uccello del Paradiso|16.0|-76;Aqr|Acquario|22.3|-10;Aql|Aquila|19.7|3;Ara|Altare|17.4|-55;Ari|Ariete|2.7|20;Aur|Auriga|5.9|42;Boo|Boote|14.7|30;Cae|Bulino|4.7|-40;Cam|Giraffa|6.0|70;Cnc|Cancro|8.6|20;CVn|Cani da Caccia|13.1|40;CMa|Cane Maggiore|6.8|-22;CMi|Cane Minore|7.6|6;Cap|Capricorno|21.0|-18;Car|Carena|8.7|-63;Cas|Cassiopea|1.0|62;Cen|Centauro|13.0|-47;Cep|Cefeo|22.0|70;Cet|Balena|1.7|-8;Cha|Camaleonte|10.7|-79;Cir|Compasso|14.7|-63;Col|Colomba|5.9|-35;Com|Chioma di Berenice|12.8|24;CrA|Corona Australe|18.6|-41;CrB|Corona Boreale|15.8|32;Crv|Corvo|12.4|-18;Crt|Cratere|11.4|-15;Cru|Croce del Sud|12.4|-60;Cyg|Cigno|20.6|42;Del|Delfino|20.7|14;Dor|Dorado|5.1|-60;Dra|Dragone|17.5|65;Equ|Cavallino|21.2|8;Eri|Eridano|3.8|-25;For|Fornace|3.2|-30;Gem|Gemelli|7.1|22;Gru|Gru|22.5|-46;Her|Ercole|17.4|27;Hor|Orologio|3.2|-54;Hya|Idra|10.0|-12;Hyi|Idro Maschio|2.3|-70;Ind|Indiano|21.9|-60;Lac|Lucertola|22.4|45;Leo|Leone|10.6|13;LMi|Leone Minore|10.1|33;Lep|Lepre|5.5|-19;Lib|Bilancia|15.2|-15;Lup|Lupo|15.3|-43;Lyn|Lince|8.4|45;Lyr|Lira|18.9|36;Men|Tavola|5.5|-77;Mic|Microscopio|21.0|-36;Mon|Unicorno|7.0|-4;Mus|Mosca|12.6|-70;Nor|Regolo (Squadra)|16.2|-53;Oct|Ottante|22.0|-85;Oph|Ofiuco|17.4|-8;Ori|Orione|5.6|3;Pav|Pavone|19.6|-65;Peg|Pegaso|22.7|20;Per|Perseo|3.2|45;Phe|Fenice|0.9|-50;Pic|Pittore|5.8|-54;Psc|Pesci|0.5|14;PsA|Pesce Australe|22.3|-30;Pup|Poppa|7.0|-32;Pyx|Bussola|8.9|-28;Ret|Reticolo|3.9|-60;Sge|Freccia|19.7|18;Sgr|Sagittario|19.0|-29;Sco|Scorpione|16.9|-30;Scl|Scultore|0.5|-32;Sct|Scudo|18.7|-10;Ser|Serpente|17.0|5;Sex|Sestante|10.2|-2;Tau|Toro|4.7|16;Tel|Telescopio|19.0|-51;Tri|Triangolo|2.2|32;TrA|Triangolo Australe|16.0|-65;Tuc|Tucano|0.0|-65;UMa|Orsa Maggiore|11.3|56;UMi|Orsa Minore|15.0|78;Vel|Vele|9.0|-47;Vir|Vergine|13.2|-4;Vol|Pesce Volante|7.8|-69;Vul|Volpetta|20.2|24`;
const TYPES = { COM: 'Cometa', MP: 'Asteroide', GC: 'Ammasso globulare', OC: 'Ammasso aperto', EN: 'Nebulosa a emissione', RN: 'Nebulosa a riflessione', PN: 'Nebulosa planetaria', SNR: 'Resto di supernova', GAL: 'Galassia', AST: 'Asterismo', SC: 'Nube stellare', DS: 'Stella doppia', STAR: 'Stella', SUN: 'Stella (Sole)', MOON: 'Satellite naturale', PLANET: 'Pianeta', USER: 'Oggetto personale' };
const CONSTS = {}; CONS.split(';').forEach((c) => { const p = c.split('|'); CONSTS[p[0]] = { it: p[1], ra: +p[2] * 15, dec: +p[3] }; });
function parseSize(s) { const p = String(s).split('x').map(Number); return [p[0] || 0, p[1] || p[0] || 0]; }
function build() {
  const E = root.Engine || require('./engine.js'), out = [];
  DSO.trim().split('\n').forEach((ln) => {
    const f = ln.split('|'); if (f.length < 9) return;
    const names = (f[1] && f[1] !== '—') ? f[1].split(';').map((x) => x.trim()) : [];
    out.push({ id: f[0].trim(), names, type: f[2], ra: E.parseRA(f[3]), dec: E.parseDec(f[4]), mag: +f[5], size: parseSize(f[6]), con: f[7], dist: (+f[8]) * 1000, src: 'cat' });
  });
  STARS.trim().split('\n').forEach((ln) => {
    const f = ln.split('|'); if (f.length < 9) return;
    const o = { id: f[0].trim(), names: f[1] ? f[1].split(';').map((x) => x.trim()) : [], type: f[2], ra: E.parseRA(f[3]), dec: E.parseDec(f[4]), mag: +f[5], size: [0, 0], dist: +f[6], spec: f[7], con: f[8], src: 'cat' };
    if (f[9]) { o.sep = +f[9]; o.mag2 = +f[10]; }
    out.push(o);
  });
  return out;
}
const Catalog = { VERSION: '2026.12.1', TYPES, CONSTS, build, parseSize };
if (typeof module !== 'undefined' && module.exports) module.exports = Catalog; else root.Catalog = Catalog;
})(typeof window !== 'undefined' ? window : globalThis);
