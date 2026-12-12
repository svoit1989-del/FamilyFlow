/* ============================================================
   FamilyFlow – Google-Backend (Google Apps Script, Web-App)
   ============================================================
   Läuft als DEIN Google-Konto. Die App (index.html, posteingang.html)
   ruft es über api(aktion, daten) auf – keine Google-Anmeldung im
   Browser mehr, kein Token, das nach 1 Stunde abläuft.

   Schutz: Jede Anfrage muss den geheimen Schlüssel mitschicken. Er steht
   NUR in den Skripteigenschaften (Projekteinstellungen → Skripteigenschaften
   → SCHLUESSEL) und auf deinen Geräten (localStorage) – nie im Code und nie
   im (öffentlichen) Repo. Erzeugen: Funktion schluesselErzeugen() einmal
   im Editor ausführen.

   Anfrage (POST, Body = JSON als text/plain):
     { schluessel, aktion, daten }
   Antwort:
     { ok: true,  daten }
     { ok: false, fehler: 'Text', status: 401|403|404|… }

   Alle Google-Aufrufe gehen über die normalen REST-APIs mit dem Token
   dieses Skripts (ScriptApp.getOAuthToken). Die Antworten sind daher
   genau dieselben Objekte, die die App bisher direkt von Google bekam.
   ============================================================ */

const BACKEND_VERSION = '1.0.0';

const CAL_API    = 'https://www.googleapis.com/calendar/v3';
const TASKS_API  = 'https://tasks.googleapis.com/tasks/v1';
const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';
const DRIVE_API  = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink';

// Feste Zusatz-Tabs: werden nie als Ersatz für einen fehlenden Tab genommen
// (sonst würden z. B. Wartungsdaten in "Regeln" geschrieben).
const RESERVIERTE_TABS = ['Regeln', 'Gegessen'];

/* ===== SEKTION: Einstieg ===== */

function doPost(e) {
  let antwort;
  try {
    let anfrage;
    try { anfrage = JSON.parse(e.postData.contents); }
    catch (err) { throw fehler_('Anfrage ist kein gültiges JSON.', 400); }
    pruefeSchluessel_(anfrage.schluessel);
    const fn = AKTIONEN[anfrage.aktion];
    if (!fn) throw fehler_('Unbekannte Aktion: ' + anfrage.aktion, 400);
    antwort = { ok: true, daten: fn(anfrage.daten || {}) };
  } catch (err) {
    antwort = { ok: false, fehler: String((err && err.message) || err), status: (err && err.status) || 500 };
  }
  return ContentService.createTextOutput(JSON.stringify(antwort)).setMimeType(ContentService.MimeType.JSON);
}

// Aufruf im Browser: nur ein Lebenszeichen, keine Daten.
function doGet() {
  return ContentService.createTextOutput('FamilyFlow-Backend ' + BACKEND_VERSION + ' läuft.');
}

function pruefeSchluessel_(schluessel) {
  const soll = PropertiesService.getScriptProperties().getProperty('SCHLUESSEL');
  if (!soll) throw fehler_('Im Apps Script fehlt die Skripteigenschaft SCHLUESSEL (siehe Anleitung, Schritt 3).', 500);
  if (!schluessel || String(schluessel) !== soll) {
    Utilities.sleep(800); // Durchprobieren bremsen
    throw fehler_('Schlüssel falsch – bitte in den Einstellungen prüfen.', 401);
  }
}

// Einmal im Editor ausführen: erzeugt einen zufälligen Schlüssel, speichert
// ihn als Skripteigenschaft und zeigt ihn im Ausführungsprotokoll an.
function schluesselErzeugen() {
  const schluessel = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('SCHLUESSEL', schluessel);
  Logger.log('Neuer Schlüssel (in der App unter „Google-Verbindung“ eintragen):\n' + schluessel);
}

// Einmal im Editor ausführen: fragt alle Berechtigungen ab und prüft,
// ob die APIs erreichbar sind. Ergebnis im Ausführungsprotokoll.
function selbsttest() {
  const pruefe = (name, fn) => {
    try { fn(); Logger.log('✓ ' + name); }
    catch (err) { Logger.log('✗ ' + name + ': ' + err.message); }
  };
  Logger.log('Konto: ' + Session.getEffectiveUser().getEmail());
  pruefe('Kalender', () => google_('GET', CAL_API + '/users/me/calendarList?maxResults=1'));
  pruefe('Tasks', () => google_('GET', TASKS_API + '/users/@me/lists?maxResults=1'));
  pruefe('Drive', () => google_('GET', DRIVE_API + '/files?pageSize=1&fields=files(id)'));
  pruefe('Sheets', () => {
    const neu = google_('POST', SHEETS_API, { properties: { title: 'FamilyFlow Selbsttest (kann gelöscht werden)' } });
    google_('DELETE', DRIVE_API + '/files/' + neu.spreadsheetId);
  });
  pruefe('Schlüssel gesetzt', () => {
    if (!PropertiesService.getScriptProperties().getProperty('SCHLUESSEL')) throw new Error('SCHLUESSEL fehlt – schluesselErzeugen() ausführen.');
  });
}

const AKTIONEN = {
  'ping': ping_,
  'init': init_,

  'kalender.liste':    (d) => alleSeiten_(CAL_API + '/users/me/calendarList?maxResults=250'),
  'kalender.termine':  kalenderTermine_,
  'kalender.anlegen':  (d) => google_('POST', CAL_API + '/calendars/' + enc_(pflicht_(d, 'kalenderId')) + '/events', pflicht_(d, 'termin')),
  'kalender.aendern':  (d) => google_('PATCH', CAL_API + '/calendars/' + enc_(pflicht_(d, 'kalenderId')) + '/events/' + enc_(pflicht_(d, 'terminId')), pflicht_(d, 'termin')),
  'kalender.loeschen': (d) => google_('DELETE', CAL_API + '/calendars/' + enc_(pflicht_(d, 'kalenderId')) + '/events/' + enc_(pflicht_(d, 'terminId'))),

  'tasks.listen':        (d) => alleSeiten_(TASKS_API + '/users/@me/lists?maxResults=100'),
  'tasks.listeAnlegen':  (d) => google_('POST', TASKS_API + '/users/@me/lists', { title: pflicht_(d, 'titel') }),
  'tasks.laden':         tasksLaden_,
  'tasks.anlegen':       (d) => google_('POST', TASKS_API + '/lists/' + enc_(d.listeId || '@default') + '/tasks', pflicht_(d, 'aufgabe')),
  'tasks.aktualisieren': (d) => google_('PATCH', TASKS_API + '/lists/' + enc_(d.listeId || '@default') + '/tasks/' + enc_(pflicht_(d, 'aufgabeId')), pflicht_(d, 'aenderung')),
  'tasks.loeschen':      (d) => google_('DELETE', TASKS_API + '/lists/' + enc_(d.listeId || '@default') + '/tasks/' + enc_(pflicht_(d, 'aufgabeId'))),

  'sheet.tabs':      (d) => tabTitel_(pflicht_(d, 'id')),
  'sheet.lesen':     (d) => sheetLesen_(pflicht_(d, 'id'), pflicht_(d, 'tab'), !!d.exakt),
  'sheet.schreiben': sheetSchreiben_,
  'sheet.zeilen':    sheetZeilen_,
  'sheet.anhaengen': sheetAnhaengen_,
  'sheet.neu':       sheetNeu_,

  'drive.ordner':    driveOrdner_,
  'drive.datei':     (d) => google_('GET', DRIVE_API + '/files/' + enc_(pflicht_(d, 'dateiId')) + '?fields=id,name,parents,webViewLink'),
  'drive.aendern':   driveAendern_,
  'drive.suchen':    (d) => (google_('GET', DRIVE_API + '/files?q=' + enc_(pflicht_(d, 'q')) + '&fields=files(id,name,webViewLink)&spaces=drive&pageSize=' + (d.anzahl || 10)) || {}).files || [],
  'drive.hochladen': driveHochladen_,
  'drive.freigeben': (d) => google_('POST', DRIVE_API + '/files/' + enc_(pflicht_(d, 'dateiId')) + '/permissions?sendNotificationEmail=true&fields=id',
                                    { role: d.rolle || 'reader', type: 'user', emailAddress: pflicht_(d, 'email') }),
};

function ping_() {
  return { version: BACKEND_VERSION, konto: Session.getEffectiveUser().getEmail(), zeit: new Date().toISOString() };
}

/* ===== SEKTION: Google-REST-Aufrufe ===== */

function fehler_(text, status) {
  const e = new Error(text);
  e.status = status;
  return e;
}
function enc_(s) { return encodeURIComponent(String(s)); }
function pflicht_(d, feld) {
  if (d[feld] === undefined || d[feld] === null || d[feld] === '') throw fehler_('Feld „' + feld + '“ fehlt.', 400);
  return d[feld];
}

function anfrage_(methode, url, daten) {
  const a = {
    url: url,
    method: methode.toLowerCase(),
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  };
  if (daten !== undefined && daten !== null) {
    a.contentType = 'application/json';
    a.payload = JSON.stringify(daten);
  }
  return a;
}

// Wertet eine Google-Antwort aus: JSON-Objekt oder verständlicher Fehler.
function auswerten_(res, url) {
  const status = res.getResponseCode();
  const text = res.getContentText();
  let json = null;
  if (text) { try { json = JSON.parse(text); } catch (e) { json = null; } }
  if (status >= 200 && status < 300) return json;
  const detail = (json && json.error && json.error.message) || text.slice(0, 200);
  throw fehler_(fehlerText_(status, detail, url), status);
}

function fehlerText_(status, detail, url) {
  const dienst = /sheets\./.test(url) ? 'Google Sheets' : /tasks\./.test(url) ? 'Google Tasks'
    : /drive\/|drive\./.test(url) ? 'Google Drive' : /calendar/.test(url) ? 'Google Kalender' : 'Google';
  if (status === 403 && /has not been used|is disabled|SERVICE_DISABLED|not been enabled/i.test(detail)) {
    return 'Die ' + dienst + ' API ist im Apps-Script-Projekt nicht aktiviert – im Skript-Editor links bei „Dienste“ hinzufügen (siehe Anleitung).';
  }
  if (status === 403 && /scope|insufficient/i.test(detail)) {
    return 'Berechtigung für ' + dienst + ' fehlt – im Skript-Editor selbsttest() ausführen und zustimmen, dann neu bereitstellen.';
  }
  if (status === 403 && /quota|storage/i.test(detail) && /drive/i.test(dienst)) return 'Google-Speicher voll.';
  if (status === 403) return 'Kein Zugriff (' + dienst + '): ' + detail;
  if (status === 404) return 'Nicht gefunden (' + dienst + ') – Link/ID prüfen oder wurde gelöscht.';
  if (status === 400 && /not supported/i.test(detail)) {
    return 'Die Datei ist eine Excel-Datei (.xlsx). In Google Sheets „Datei → Als Google Tabellen speichern“ wählen und den NEUEN Link eintragen.';
  }
  return dienst + ' ' + status + (detail ? ': ' + detail : '');
}

function google_(methode, url, daten) {
  return auswerten_(UrlFetchApp.fetch(url, anfrage_(methode, url, daten)), url);
}

// Mehrere GET-Aufrufe gleichzeitig. Ergebnis je Aufruf: { daten } oder { fehler, status }.
function parallel_(urls) {
  if (!urls.length) return [];
  const antworten = UrlFetchApp.fetchAll(urls.map(u => anfrage_('GET', u)));
  return antworten.map((res, i) => {
    try { return { daten: auswerten_(res, urls[i]) }; }
    catch (err) { return { fehler: err.message, status: err.status }; }
  });
}

// Alle Seiten einer Liste (items + nextPageToken) einsammeln.
function alleSeiten_(url, ersteSeite) {
  let items = [];
  let seite = ersteSeite || google_('GET', url);
  for (let i = 0; i < 50; i++) {
    items = items.concat((seite && seite.items) || []);
    if (!seite || !seite.nextPageToken) break;
    seite = google_('GET', url + (url.indexOf('?') >= 0 ? '&' : '?') + 'pageToken=' + enc_(seite.nextPageToken));
  }
  return items;
}

/* ===== SEKTION: Kalender & Tasks ===== */

function termineUrl_(kalenderId, timeMin, timeMax) {
  return CAL_API + '/calendars/' + enc_(kalenderId) + '/events?timeMin=' + enc_(timeMin) + '&timeMax=' + enc_(timeMax)
    + '&singleEvents=true&orderBy=startTime&maxResults=250';
}

// daten: { kalender: [ids], timeMin, timeMax } → { kalenderId: [events] | { fehler } }
function kalenderTermine_(d) {
  const ids = pflicht_(d, 'kalender');
  const urls = ids.map(id => termineUrl_(id, pflicht_(d, 'timeMin'), pflicht_(d, 'timeMax')));
  const ergebnis = {};
  parallel_(urls).forEach((r, i) => {
    ergebnis[ids[i]] = r.fehler ? { fehler: r.fehler, status: r.status } : alleSeiten_(urls[i], r.daten);
  });
  return ergebnis;
}

function tasksUrl_(listeId) {
  return TASKS_API + '/lists/' + enc_(listeId) + '/tasks?showCompleted=true&showHidden=true&maxResults=100';
}

// daten: { listen: [ids] } → { listeId: [tasks] | { fehler } }
function tasksLaden_(d) {
  const ids = pflicht_(d, 'listen');
  const urls = ids.map(tasksUrl_);
  const ergebnis = {};
  parallel_(urls).forEach((r, i) => {
    ergebnis[ids[i]] = r.fehler ? { fehler: r.fehler, status: r.status } : alleSeiten_(urls[i], r.daten);
  });
  return ergebnis;
}

/* ===== SEKTION: Sheets ===== */
// Gelesen wird immer der ganze Tab (Zahlen als Zahl, Datum als Text).
// "basis" ist eine Prüfsumme des gelesenen Inhalts. Schreibende Aufrufe
// mit basis prüfen unter Sperre, ob der Tab inzwischen woanders geändert
// wurde – dann wird NICHT geschrieben, sondern { konflikt: true } mit dem
// aktuellen Inhalt zurückgegeben (die App führt dann neu zusammen).

function a1_(tab, bereich) {
  return "'" + String(tab).replace(/'/g, "''") + "'" + (bereich ? '!' + bereich : '');
}
function spalteBuchstabe_(n) {
  return String.fromCharCode(64 + Math.min(26, Math.max(n || 1, 1)));
}
function basis_(werte) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(werte), Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function tabTitel_(id) {
  const d = google_('GET', SHEETS_API + '/' + enc_(id) + '?fields=sheets.properties.title');
  return ((d && d.sheets) || []).map(s => s.properties.title);
}

// Tab finden: gewünschter Name (Groß/klein egal). Fehlt er: bei exakt oder
// reserviertem Namen anlegen, sonst den ersten nicht reservierten Tab nehmen.
function tabAufloesen_(id, bevorzugt, exakt, titel) {
  titel = titel || tabTitel_(id);
  if (!titel.length) throw fehler_('Spreadsheet hat keine Tabs.', 400);
  const treffer = titel.filter(t => t.trim().toLowerCase() === String(bevorzugt).toLowerCase())[0];
  if (treffer) return treffer;
  if (exakt || RESERVIERTE_TABS.indexOf(bevorzugt) >= 0) {
    google_('POST', SHEETS_API + '/' + enc_(id) + ':batchUpdate', { requests: [{ addSheet: { properties: { title: bevorzugt } } }] });
    return bevorzugt;
  }
  const reserviert = RESERVIERTE_TABS.map(t => t.toLowerCase());
  return titel.filter(t => reserviert.indexOf(t.trim().toLowerCase()) < 0)[0] || titel[0];
}

function werteUrl_(id, tab) {
  return SHEETS_API + '/' + enc_(id) + '/values/' + enc_(a1_(tab))
    + '?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING';
}
function tabWerte_(id, tab) {
  return (google_('GET', werteUrl_(id, tab)) || {}).values || [];
}

function sheetLesen_(id, tab, exakt) {
  const echt = tabAufloesen_(id, tab, exakt);
  const werte = tabWerte_(id, echt);
  return { tab: echt, werte: werte, basis: basis_(werte) };
}

// Unter Sperre: Konflikt prüfen (falls basis angegeben), dann schreiben.
function mitSperre_(d, schreiben) {
  const sperre = LockService.getScriptLock();
  if (!sperre.tryLock(25000)) throw fehler_('Backend ist gerade belegt – bitte gleich noch einmal versuchen.', 503);
  try {
    const id = pflicht_(d, 'id'), tab = pflicht_(d, 'tab');
    if (d.basis) {
      const werte = tabWerte_(id, tab);
      const aktuell = basis_(werte);
      if (aktuell !== d.basis) return { konflikt: true, tab: tab, werte: werte, basis: aktuell };
    }
    schreiben(id, tab);
    return { ok: true };
  } finally {
    sperre.releaseLock();
  }
}

// Ganzen Tab schreiben (Kopfzeile + Daten) und überzählige Zeilen leeren.
// daten: { id, tab, werte: [[…]], spalten: n, basis? }
function sheetSchreiben_(d) {
  const werte = pflicht_(d, 'werte');
  return mitSperre_(d, (id, tab) => {
    google_('PUT', SHEETS_API + '/' + enc_(id) + '/values/' + enc_(a1_(tab, 'A1')) + '?valueInputOption=RAW', { values: werte });
    const bis = spalteBuchstabe_(d.spalten || (werte[0] || []).length);
    google_('POST', SHEETS_API + '/' + enc_(id) + '/values/' + enc_(a1_(tab, 'A' + (werte.length + 1) + ':' + bis + '5000')) + ':clear', {});
  });
}

// Einzelne Zeilen überschreiben (per Zeilennummer) und neue anhängen.
// daten: { id, tab, updates: [{ nr, zeile }], neu: [[…]], spalten: n, basis? }
function sheetZeilen_(d) {
  const updates = d.updates || [], neu = d.neu || [];
  return mitSperre_(d, (id, tab) => {
    const bis = spalteBuchstabe_(d.spalten);
    if (updates.length) {
      google_('POST', SHEETS_API + '/' + enc_(id) + '/values:batchUpdate', {
        valueInputOption: 'RAW',
        data: updates.map(u => ({ range: a1_(tab, 'A' + u.nr + ':' + bis + u.nr), values: [u.zeile] })),
      });
    }
    if (neu.length) {
      google_('POST', SHEETS_API + '/' + enc_(id) + '/values/' + enc_(a1_(tab, 'A1')) + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', { values: neu });
    }
  });
}

// Zeilen unten anhängen (z. B. "Gegessen"). daten: { id, tab, exakt, werte }
function sheetAnhaengen_(d) {
  const id = pflicht_(d, 'id');
  const tab = tabAufloesen_(id, pflicht_(d, 'tab'), !!d.exakt);
  const werte = d.werte || [];
  if (werte.length) {
    google_('POST', SHEETS_API + '/' + enc_(id) + '/values/' + enc_(a1_(tab, 'A1')) + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', { values: werte });
  }
  return { tab: tab };
}

// Neues Spreadsheet. daten: { titel, tabs: ['Tab1', …] } → { id }
function sheetNeu_(d) {
  const tabs = d.tabs && d.tabs.length ? d.tabs : ['Tabelle1'];
  const neu = google_('POST', SHEETS_API, {
    properties: { title: pflicht_(d, 'titel'), locale: 'de_DE' },
    sheets: tabs.map(t => ({ properties: { title: t, gridProperties: { frozenRowCount: 1 } } })),
  });
  return { id: neu.spreadsheetId };
}

/* ===== SEKTION: Drive ===== */
const ORDNER_MIME = 'application/vnd.google-apps.folder';
function driveQ_(s) { return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }

// Ordner suchen oder anlegen. daten: { name, elternId? } → { id, neu }
function driveOrdner_(d) {
  const name = pflicht_(d, 'name'), eltern = d.elternId || 'root';
  const q = "name='" + driveQ_(name) + "' and mimeType='" + ORDNER_MIME + "' and '" + driveQ_(eltern) + "' in parents and trashed=false";
  const gefunden = google_('GET', DRIVE_API + '/files?q=' + enc_(q) + '&fields=files(id,name)&spaces=drive&pageSize=10');
  if (gefunden && gefunden.files && gefunden.files.length) return { id: gefunden.files[0].id, neu: false };
  const neu = google_('POST', DRIVE_API + '/files?fields=id', { name: name, mimeType: ORDNER_MIME, parents: [eltern] });
  return { id: neu.id, neu: true };
}

// Umbenennen und/oder in einen Ordner verschieben.
// daten: { dateiId, name?, ordnerId? } → { verschoben, umbenannt }
function driveAendern_(d) {
  const id = pflicht_(d, 'dateiId');
  const datei = google_('GET', DRIVE_API + '/files/' + enc_(id) + '?fields=parents,name');
  const alt = d.ordnerId ? ((datei && datei.parents) || []).filter(p => p !== d.ordnerId) : [];
  const umbenennen = d.name && datei && datei.name !== d.name;
  if (!alt.length && !umbenennen) return { verschoben: false, umbenannt: false };
  const url = DRIVE_API + '/files/' + enc_(id) + '?fields=id'
    + (alt.length ? '&addParents=' + enc_(d.ordnerId) + '&removeParents=' + enc_(alt.join(',')) : '');
  google_('PATCH', url, umbenennen ? { name: d.name } : {});
  return { verschoben: alt.length > 0, umbenannt: !!umbenennen };
}

// Datei hochladen. daten: { name, mimeType, inhalt (Base64), ordnerId, beschreibung?, appProperties? }
// → { id, name, webViewLink }
function driveHochladen_(d) {
  const meta = {
    name: pflicht_(d, 'name'),
    mimeType: d.mimeType || 'application/octet-stream',
    parents: [pflicht_(d, 'ordnerId')],
  };
  if (d.beschreibung) meta.description = d.beschreibung;
  if (d.appProperties) meta.appProperties = d.appProperties;
  const grenze = 'ffgrenze' + Utilities.getUuid().replace(/-/g, '');
  const kopf = '--' + grenze + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n'
    + '--' + grenze + '\r\nContent-Type: ' + meta.mimeType + '\r\n\r\n';
  const ende = '\r\n--' + grenze + '--';
  const bytes = Utilities.newBlob(kopf).getBytes()
    .concat(Utilities.base64Decode(pflicht_(d, 'inhalt')))
    .concat(Utilities.newBlob(ende).getBytes());
  const res = UrlFetchApp.fetch(DRIVE_UPLOAD, {
    method: 'post',
    contentType: 'multipart/related; boundary=' + grenze,
    payload: bytes,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  });
  return auswerten_(res, DRIVE_UPLOAD);
}

/* ===== SEKTION: init – alles für den App-Start in EINEM Aufruf ===== */
// daten: {
//   kalender: { ausgewaehlt: [ids], timeMin, timeMax }   (optional; primärer Kalender immer)
//   tasks:    true                                         (optional)
//   sheets:   [{ id, tab, exakt }]                         (optional)
// }
// Antwort: {
//   konto, version,
//   kalenderListe: [calendarList-Einträge] | null, termine: { calId: [events] | { fehler } },
//   taskListen: [tasklists] | null,               tasks: { listId: [tasks] | { fehler } },
//   sheets: [{ id, tab (angefragt), ergebnis: { tab, werte, basis } } | { id, tab, fehler, status }],
//   fehler: { kalender?, tasks? }
// }
// Ein Fehler in einem Teil bricht die anderen nicht ab.
function init_(d) {
  const antwort = {
    konto: Session.getEffectiveUser().getEmail(), version: BACKEND_VERSION,
    kalenderListe: null, termine: {}, taskListen: null, tasks: {}, sheets: [], fehler: {},
  };
  const sheets = d.sheets || [];
  const sheetIds = sheets.map(s => s.id).filter((id, i, a) => id && a.indexOf(id) === i);

  // Stufe 1: Listen + Tab-Namen gleichzeitig
  const urls1 = [];
  if (d.kalender) urls1.push(CAL_API + '/users/me/calendarList?maxResults=250');
  if (d.tasks) urls1.push(TASKS_API + '/users/@me/lists?maxResults=100');
  sheetIds.forEach(id => urls1.push(SHEETS_API + '/' + enc_(id) + '?fields=sheets.properties.title'));
  const r1 = parallel_(urls1);
  let i = 0;
  if (d.kalender) {
    const r = r1[i]; const url = urls1[i++];
    try {
      if (r.fehler) throw fehler_(r.fehler, r.status);
      antwort.kalenderListe = alleSeiten_(url, r.daten);
    } catch (err) { antwort.fehler.kalender = err.message; }
  }
  if (d.tasks) {
    const r = r1[i]; const url = urls1[i++];
    try {
      if (r.fehler) throw fehler_(r.fehler, r.status);
      antwort.taskListen = alleSeiten_(url, r.daten);
    } catch (err) { antwort.fehler.tasks = err.message; }
  }
  const titelJeId = {};
  sheetIds.forEach(id => {
    const r = r1[i++];
    titelJeId[id] = r.fehler ? { fehler: r.fehler, status: r.status } : ((r.daten && r.daten.sheets) || []).map(s => s.properties.title);
  });

  // Stufe 2: Termine, Aufgaben, Tab-Inhalte gleichzeitig
  const urls2 = [], ziele = [];
  if (antwort.kalenderListe) {
    const auswahl = (d.kalender.ausgewaehlt || []);
    antwort.kalenderListe.filter(c => c.primary || auswahl.indexOf(c.id) >= 0).forEach(c => {
      urls2.push(termineUrl_(c.id, d.kalender.timeMin, d.kalender.timeMax));
      ziele.push({ art: 'termine', id: c.id });
    });
  }
  (antwort.taskListen || []).forEach(l => {
    urls2.push(tasksUrl_(l.id));
    ziele.push({ art: 'tasks', id: l.id });
  });
  sheets.forEach(s => {
    const titel = titelJeId[s.id];
    if (!titel || titel.fehler) {
      antwort.sheets.push({ id: s.id, tab: s.tab, fehler: titel ? titel.fehler : 'Sheet-ID fehlt', status: titel && titel.status });
      return;
    }
    try {
      const echt = tabAufloesen_(s.id, s.tab, !!s.exakt, titel);
      if (titel.indexOf(echt) < 0) titel.push(echt); // gerade angelegt
      urls2.push(werteUrl_(s.id, echt));
      ziele.push({ art: 'sheet', s: s, tab: echt });
    } catch (err) {
      antwort.sheets.push({ id: s.id, tab: s.tab, fehler: err.message, status: err.status });
    }
  });
  parallel_(urls2).forEach((r, k) => {
    const z = ziele[k];
    if (z.art === 'sheet') {
      if (r.fehler) antwort.sheets.push({ id: z.s.id, tab: z.s.tab, fehler: r.fehler, status: r.status });
      else {
        const werte = (r.daten && r.daten.values) || [];
        antwort.sheets.push({ id: z.s.id, tab: z.s.tab, ergebnis: { tab: z.tab, werte: werte, basis: basis_(werte) } });
      }
      return;
    }
    let wert;
    try { wert = r.fehler ? { fehler: r.fehler, status: r.status } : alleSeiten_(urls2[k], r.daten); }
    catch (err) { wert = { fehler: err.message, status: err.status }; }
    (z.art === 'termine' ? antwort.termine : antwort.tasks)[z.id] = wert;
  });
  return antwort;
}
