/**
 * Mitfahr-Liste für den Wanderplaner. Speichert in dieser Google-Tabelle.
 * Den Gruppencode setzt man in den Skripteigenschaften unter GRUPPENCODE, er steht nicht im Code.
 * @OnlyCurrentDoc
 */
var FELDER = ['id', 'name', 'status', 'termine', 'heim', 'rolle', 'plaetze', 'fahrer', 'verbrauch', 'preis', 'notiz', 'schluessel', 'zeit'];
var MAX_LEUTE = 40;

function doGet() { return antwort({ ok: false, fehler: 'Bitte über den Wanderplaner öffnen.' }); }

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return antwort({ ok: false, fehler: 'Ungültige Anfrage.' }); }
  var code = PropertiesService.getScriptProperties().getProperty('GRUPPENCODE');
  if (!code || String(d.code || '').trim().toLowerCase() !== code.toLowerCase()) return antwort({ ok: false, fehler: 'code' });
  if (d.a === 'liste') return antwort({ ok: true, leute: offen(lesen(blatt())) });
  var schloss = LockService.getScriptLock();
  if (!schloss.tryLock(10000)) return antwort({ ok: false, fehler: 'Gerade viel los. Bitte nochmal versuchen.' });
  try {
    var b = blatt(), alle = lesen(b), f = d.a === 'speichern' ? speichern(alle, d) : d.a === 'weg' ? weg(alle, d) : { fehler: 'Unbekannt.' };
    if (f.fehler) return antwort({ ok: false, fehler: f.fehler, leute: offen(alle) });
    schreiben(b, f.alle);
    return antwort({ ok: true, leute: offen(f.alle) });
  } finally { schloss.releaseLock(); }
}

function speichern(alle, d) {
  var id = kennung(d.id), key = kennung(d.schluessel), name = text(d.name, 30);
  if (!id || !key) return { fehler: 'Ungültige Anfrage.' };
  if (!name) return { fehler: 'Bitte einen Namen eintragen.' };
  var ich = finde(alle, id);
  if (ich && ich.schluessel !== key) return { fehler: 'Diesen Eintrag kannst du nicht ändern.' };
  if (!ich && alle.length >= MAX_LEUTE) return { fehler: 'Die Liste ist voll.' };
  for (var i = 0; i < alle.length; i++) if (alle[i].id !== id && alle[i].name.toLowerCase() === name.toLowerCase()) return { fehler: 'Den Namen gibt es schon. Häng einen Buchstaben an.' };
  var n = {
    id: id, name: name, schluessel: key, zeit: new Date().toISOString(),
    status: eins(d.status, ['dabei', 'vielleicht', 'raus'], 'vielleicht'),
    termine: String(d.termine || '').split(',').filter(function (x) { return /^[a-z]$/.test(x); }).slice(0, 6).join(','),
    heim: eins(d.heim, ['samstag', 'sonntag', 'egal'], 'egal'),
    rolle: eins(d.rolle, ['faehrt', 'mit', 'offen'], 'offen'),
    plaetze: zahl(d.plaetze, 0, 8), verbrauch: zahl(d.verbrauch, 0, 25), preis: zahl(d.preis, 0, 4), notiz: text(d.notiz, 60), fahrer: kennung(d.fahrer)
  };
  n.plaetze = Math.round(n.plaetze);
  if (n.status === 'raus') n.rolle = 'offen';
  if (n.rolle !== 'mit') n.fahrer = '';
  if (n.rolle !== 'faehrt') { n.plaetze = 0; n.verbrauch = 0; n.preis = 0; n.notiz = ''; }
  if (n.rolle === 'mit') {
    var f = finde(alle, n.fahrer);
    if (!f || f.id === id || f.rolle !== 'faehrt') return { fehler: 'Dieses Auto gibt es nicht mehr.' };
    var drin = alle.filter(function (p) { return p.fahrer === f.id && p.id !== id; }).length;
    if (drin >= f.plaetze) return { fehler: 'Das Auto ist inzwischen voll.' };
  }
  var neu = alle.filter(function (p) { return p.id !== id; });
  if (ich) neu.splice(alle.indexOf(ich), 0, n); else neu.push(n);
  aussteigen(neu, id, n.rolle === 'faehrt' ? n.plaetze : 0);
  return { alle: neu };
}

function weg(alle, d) {
  var ich = finde(alle, kennung(d.id));
  if (!ich || ich.schluessel !== kennung(d.schluessel)) return { fehler: 'Diesen Eintrag kannst du nicht löschen.' };
  var neu = alle.filter(function (p) { return p !== ich; });
  aussteigen(neu, ich.id, 0);
  return { alle: neu };
}

// Wer keinen Platz mehr hat, wird wieder auf „sucht Platz“ gestellt
function aussteigen(alle, fahrer, plaetze) {
  var n = 0;
  alle.forEach(function (p) { if (p.fahrer === fahrer && ++n > plaetze) { p.fahrer = ''; p.rolle = 'offen'; } });
}

function blatt() {
  var t = SpreadsheetApp.getActiveSpreadsheet(), b = t.getSheetByName('Leute');
  if (!b) { b = t.insertSheet('Leute'); b.getRange(1, 1, 1, FELDER.length).setValues([FELDER]); b.setFrozenRows(1); }
  return b;
}
function lesen(b) {
  var z = b.getLastRow() - 1;
  if (z < 1) return [];
  return b.getRange(2, 1, z, FELDER.length).getValues().map(function (r) {
    var o = {}; FELDER.forEach(function (f, i) { o[f] = ['plaetze', 'verbrauch', 'preis'].indexOf(f) >= 0 ? zahl(r[i], 0, 25) : String(r[i]); }); return o;
  }).filter(function (o) { return o.id && o.name; });
}
function schreiben(b, alle) {
  var z = b.getLastRow() - 1;
  if (z > 0) b.getRange(2, 1, z, FELDER.length).clearContent();
  if (alle.length) b.getRange(2, 1, alle.length, FELDER.length).setNumberFormat('@').setValues(alle.map(function (o) { return FELDER.map(function (f) { return String(o[f]); }); }));
}
function offen(alle) { return alle.map(function (o) { var r = {}; FELDER.forEach(function (f) { if (f !== 'schluessel' && f !== 'zeit') r[f] = o[f]; }); return r; }); }
function finde(alle, id) { return alle.filter(function (p) { return id && p.id === id; })[0]; }
function kennung(x) { x = String(x || ''); return /^[a-z0-9]{8,40}$/.test(x) ? x : ''; }
function text(x, n) { return String(x || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/^[\s=+\-@]+/, '').trim().slice(0, n); }
function zahl(x, a, b) { x = parseFloat(String(x).replace(',', '.')); return isFinite(x) ? Math.min(b, Math.max(a, x)) : 0; }
function eins(x, l, s) { return l.indexOf(x) >= 0 ? x : s; }
function antwort(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
