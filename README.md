# Wanderplaner

Statische Seite ohne Build. Lokal starten: `python3 -m http.server`, dann `http://localhost:8000` öffnen.

- `daten.js`: Fakten, Packliste, Fragen, Links
- `app.js`: Oberfläche, GPS
- `kern.js`: Zeitrechnung, Sonnenstand, Speichern
- `icons.js`: Lucide Icons (ISC)
- `sw.js`: Offline-Modus, bei Änderungen `V` hochzählen
- `scene.js`: 3D-Relief und Route
- `geo/`: Höhenmodell, Texturen, Routen

Eingaben (Namen, Zahlungen) liegen nur im Browser, nie in diesem Repo.

Daten: Bayerische Vermessungsverwaltung, www.geodaten.bayern.de (CC BY 4.0, bearbeitet: DGM1, DOM20, DOP40), © OpenStreetMap-Mitwirkende (ODbL), Open-Meteo/ERA5.

## Anmeldung und Mitfahrt

`mitfahrt.js` ist die Oberfläche, `server/Code.gs` das Google Apps Script, das in eine Google-Tabelle schreibt. Der Gruppencode steht nur in den Skripteigenschaften (`GRUPPENCODE`), nicht in diesem Repo.
