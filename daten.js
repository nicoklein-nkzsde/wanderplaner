// Fakten zur Herzogstand-Tour, Stand 28.12.2026
export const TERMINE=[
 {id:'a',start:'2027-02-05',name:'Fr 5. bis So 7. Februar',tipp:'Empfehlung',warum:'Vor den bayerischen Faschingsferien. Das Berggasthaus hat im Winter Freitag bis Sonntag offen.'},
 {id:'b',start:'2027-02-12',name:'Fr 12. bis So 14. Februar',tipp:'Ausweichtermin',warum:'Letztes Wochenende der Faschingsferien, Straßen und Zimmer voller.'},
 {id:'c',start:'2027-02-04',name:'Do 4. bis Sa 6. Februar',tipp:'Sonntag zum Ausschlafen',warum:'Kostet zwei Urlaubstage. Die Hotelküche hat Donnerstag und Freitag Ruhetag, also an beiden Abenden.'}];

export const PACK=[
 {n:'Pflicht',i:'stern',g:[
  ['spikes','Schuhspikes (Grödel)','QUECHUA Hike 900. Ohne die geht auf festgetretenem Schnee nichts.',34.99,'https://www.decathlon.de/accessoires/schneeschuhe-schuhspikes'],
  ['gam','Gamaschen, lang','SIMOND MT500, das Paar. Die niedrige Version kostet 19,99 €.',24.99,'https://www.decathlon.de/alle-sportarten-a-z/wandern-trekking/gamasche'],
  ['hose','Regenhose','NH500 Herren oder Raincut Damen. Wer mehr will: MH500 für 49,99 €.',17.99,'https://www.decathlon.de/shop/hosen'],
  ['schuh','Feste, wasserdichte Schuhe','Falls keine da sind: NH100 Winterschuhe Herren. Damenmodell NH500 für 54,99 €. Vorher einlaufen.',39.99,'https://www.decathlon.de/herren/wanderschuhe'],
  ['lampe','Stirnlampe, voller Akku','Falls es unten doch dunkel wird. Handylicht zählt nicht.']]},
 {n:'Anziehen',i:'jacke',g:[
  ['base','Funktionsshirt, keine Baumwolle','Dazu ein trockenes zum Wechseln am Gipfel.'],
  ['fleece','Fleece oder dünne Daunenjacke',''],
  ['jacke','Wind- und wasserdichte Jacke',''],
  ['hand','Handschuhe, Mütze, Schlauchschal','Ein zweites Paar Handschuhe hilft enorm.'],
  ['sock','Dicke Socken, zwei Paar',''],
  ['brille','Sonnenbrille und Sonnencreme','Schnee blendet und verbrennt.']]},
 {n:'Essen',i:'apfel',g:[
  ['wasser','1,5 bis 2 Liter Trinken','Eine Thermoskanne mit Tee dazu.'],
  ['snack','Nüsse, Riegel, Schokolade','Etwas mehr als gedacht einpacken.'],
  ['brot','Brotzeit für den Gipfel','Auch wenn das Berggasthaus offen hat.'],
  ['bar','Bargeld für Hütte und Parkplatz','']]},
 {n:'Gruppe',i:'gruppe',g:[
  ['aid','Erste-Hilfe-Set und Rettungsdecken',''],
  ['power','Powerbank und Kabel','Kälte zieht Akkus leer.'],
  ['karte','Route offline auf zwei Handys',''],
  ['stock','Ein paar Trekkingstöcke','Vor allem für den Abstieg.'],
  ['auto','Winterreifen, Schneeketten',''],
  ['trocken','Trockene Klamotten im Auto','Für alle, vor der langen Heimfahrt.']]}];

export const URLAUB=[{n:'Papiere',i:'lesen',g:[['ausweis','Ausweis oder Reisepass',''],['karte','Karten und Bargeld',''],['buch','Buchungen offline gespeichert','']]},
 {n:'Kleidung',i:'jacke',g:[['wetter','Kleidung passend zum Wetter',''],['schuhe','Bequeme Schuhe',''],['jacke','Jacke für abends','']]},
 {n:'Technik',i:'stern',g:[['lader','Ladegeräte und Powerbank',''],['adapter','Reiseadapter',''],['bad','Kulturbeutel',''],['apotheke','Kleine Reiseapotheke','']]}];

export const WANDERN=[{n:'Anziehen',i:'jacke',g:[['schuh','Eingelaufene Wanderschuhe',''],['shirt','Funktionsshirt und Wechselshirt',''],['jacke','Regenjacke',''],['sonne','Sonnenschutz und Kappe','']]},
 {n:'Rucksack',i:'pack',g:[['wasser','2 Liter Wasser',''],['snack','Snacks und Brotzeit',''],['aid','Erste-Hilfe-Set',''],['lampe','Stirnlampe',''],['karte','Route offline',''],['bar','Bargeld','']]}];

export const FRAGEN=[
 'Habt ihr das ganze Wochenende geöffnet und Zimmer für etwa 10 Leute?',
 'Wie viele Zimmer und Betten sind es, inklusive Ferienwohnung?',
 'Was kostet die Nacht pro Person mit Frühstück? Gibt es einen Gruppenpreis?',
 'Donnerstag und Freitag ist Ruhetag: Könnt ihr für uns am Freitag trotzdem kochen?',
 'Geht am Wandertag Frühstück schon um 7:00 Uhr oder ein Frühstück zum Mitnehmen?',
 'Bis wann muss die genaue Personenzahl stehen, und wie sind die Stornoregeln?',
 'Wie hoch ist die Anzahlung?',
 'Können wir die Sauna am Samstag nutzen?'];

export const GO=[
 ['law','Lawinenstufe 1 oder 2','Kommt täglich um 17 Uhr, Region Bayerische Voralpen. Ab Stufe 3 bleibt die ganze Tour im Tal.'],
 ['weg','Weg gespurt und frei','Kurz bei der Herzogstandbahn oder im Berggasthaus nachfragen, wegen Baustelle und Schneelage.'],
 ['park','Parkplatz offen','Die Talstation ist Baustelle. Telefon 08858 236.'],
 ['hut','Berggasthaus offen','Telefon 08851 234.'],
 ['sicht','Gute Sicht, kein Sturm','Webcam morgens beim Frühstück anschauen.'],
 ['zeit','Alle kennen die Umkehrzeit','Wer zu spät dran ist, dreht am Berggasthaus um.'],
 ['fahr','Zwei wache Fahrer pro Auto','']];

export const SCHNEE={cm:70,plus:6,am:'28.12.',url:'https://lawinenwarndienst.bayern.de/schnee-wetter-bayern/automatische-wetter-schnee-messstation/?weatherid=15'};

export const LINKS=[
 ['lawine','Lawinen','https://lawinenwarndienst.bayern.de/'],['cam','Webcam','https://www.herzogstandbahn.de/panorama-webcams'],['bau','Baustelle','https://www.herzogstandbahn.de/neubau-talstation'],
 ['route','Tour','https://www.bergtour-online.de/bergtouren/bergwanderungen/leicht/herzogstand-martinskopf-von-talstation-walchensee/'],['schlitten','Rodeln','https://www.karwendel-urlaub.de/reisefuehrer/isartal/jachenau/rodeln/'],['maut','Maut','https://www.karwendel-urlaub.de/reisefuehrer/isartal/jachenau/mautstrasse/']];

export const ACHTUNG=[
 ['gondel','Keine Gondel','Die Herzogstandbahn steht wegen Neubau der Talstation bis voraussichtlich Pfingsten 2027. Hoch und runter geht es nur zu Fuß. Parkplatz vorher erfragen: 08858 236.'],
 ['lawine','Gipfel nur bei guter Lage','Oberhalb des Berggasthauses kann der Hang bei viel Schnee lawinengefährlich sein. Festes Ziel ist das Berggasthaus auf 1.575 m. Ab Lawinenstufe 3 bleiben wir im Tal.'],
 ['bett','Hotel hat nur 4 Zimmer','Gelistet sind 9 Betten plus eine Ferienwohnung. Bei 10 Leuten schnell anrufen: 08043 918785.'],
 ['essen','Freitag keine Hotelküche','Donnerstag und Freitag ist Ruhetag. Abendessen am Freitag extra planen.'],
 ['auto','Lange Heimfahrt','Nach der Wanderung noch rund 5:25 Std. fahren. Zwei Fahrer pro Auto oder eine Nacht dranhängen.']];

// Sonnenstunden je Tag, 1. bis 14. Februar, Open-Meteo (ERA5) für den Herzogstand
export const SONNE={2016:[4.5,5.8,0,4.9,5.5,8.9,4.5,8.3,3.9,4.3,9.2,8.3,5.6,8.7],2017:[1.3,7.5,8,5.5,5,0,7,3.5,8,9.2,9.2,9.2,9.3,9.4],2018:[0,4.8,3.5,8.6,7.6,8.9,6.7,4.2,9.1,5.1,3.2,2.2,9.3,9.4],2019:[2.8,4.2,0,8.3,8.9,8.9,5.4,9,5.4,7.2,0,0,9.3,9.4],2020:[8,2.8,0,4.8,.8,8.9,9,9,9.1,4.3,4.2,7.2,8.4,2.3],2021:[2.4,2.9,3,8.9,8.9,8.5,3,8.8,.6,0,7.1,9.3,9.4,9.4],2022:[.7,0,7.7,8.9,8.8,4.4,5.3,3.6,9.1,9.2,3,9.3,9.3,9.4],2023:[3.1,0,3.4,0,3.4,2.8,9,9,9.1,9.2,5,7.1,9.3,9.4],2024:[0,1.3,8.8,7.6,8.9,8.9,7.6,2.9,2,1.1,0,9,9.3,7.5],2025:[6.9,8.8,8.8,8.9,8.9,8.2,8.2,8.8,7.5,7.1,3.7,5.8,3.7,0],2026:[6,8.7,8.8,6.4,6.2,2.5,6.6,7.5,9.1,7.1,1.1,6,9.1,1.1]};
