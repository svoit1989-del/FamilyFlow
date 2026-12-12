# Google-Verbindung über Apps Script – Einrichtung

Ab FamilyFlow 2.0 meldet sich die App nicht mehr selbst bei Google an. Bisher
lief die Anmeldung nach einer Stunde ab, und du musstest dich mehrmals am Tag
neu anmelden. Jetzt läuft ein kleines **Google Apps Script** in deinem
Google-Konto. Die App schickt ihm ihre Anfragen, und das Skript liest und
schreibt Kalender, Tasks, Sheets und Drive für sie. Eine Anmeldung, die
abläuft, gibt es nicht mehr.

```
FamilyFlow / Posteingang ──(Web-App-URL + Schlüssel)──▶ Apps Script (dein Konto) ──▶ Kalender · Tasks · Sheets · Drive
```

Zeitbedarf: etwa 10 Minuten, nur einmal. Danach trägst du auf jedem Gerät
einmal die URL und den Schlüssel ein.

---

## Schritt 1 – Projekt anlegen

1. Öffne <https://script.google.com>. Melde dich dabei **mit dem Google-Konto
   an, dem der Kalender, die Aufgaben und die Sheets gehören**.
2. Klicke auf **Neues Projekt**.
3. Klicke oben links auf „Unbenanntes Projekt“ und benenne es um, z. B. in
   **FamilyFlow Backend**.

## Schritt 2 – Code und Manifest einfügen

1. Im Editor ist die Datei **Code.gs** geöffnet. Lösche ihren Inhalt komplett.
   Füge dann den Inhalt von [`apps-script/Code.gs`](Code.gs) aus diesem Repo ein.
2. Öffne links das **Zahnrad (Projekteinstellungen)**. Setze dort den Haken bei
   **„Manifestdatei ‚appsscript.json‘ im Editor anzeigen“**.
3. Geh zurück zum **Editor (`< >`)**. Öffne die Datei **appsscript.json** und
   ersetze ihren Inhalt durch [`apps-script/appsscript.json`](appsscript.json).
4. Speichere mit **💾** oder Strg+S.

> Das Manifest schaltet automatisch die Dienste Calendar, Tasks, Sheets und
> Drive frei und legt die nötigen Berechtigungen fest. Links unter „Dienste“
> sollten danach diese vier Einträge stehen.

## Schritt 3 – Geheimen Schlüssel erzeugen

1. Wähle oben in der Funktionsauswahl **`schluesselErzeugen`** aus und klicke auf
   **▶ Ausführen**.
2. Beim ersten Mal fragt Google nach Berechtigungen:
   - Klicke auf **Berechtigungen prüfen** und wähle dein Konto.
   - Es erscheint „Google hat diese App nicht überprüft“. Das ist normal, denn
     es ist dein eigenes Skript. Klicke auf **Erweitert** und dann auf **Zu
     FamilyFlow Backend wechseln (unsicher)**.
   - Klicke auf **Zulassen**. Wenn einzelne Häkchen angeboten werden, setze
     alle.
3. Unten im **Ausführungsprotokoll** steht jetzt
   `Neuer Schlüssel …: 3f9a…`. Kopiere diesen Schlüssel. Du brauchst ihn in
   Schritt 6.

Der Schlüssel steht danach unter **Projekteinstellungen → Skripteigenschaften →
`SCHLUESSEL`**. Dort findest du ihn wieder, wenn du ihn noch einmal brauchst.

> ⚠️ Der Schlüssel gehört **niemals** ins Repo, in einen Chat oder in eine
> Mail. Mit Web-App-URL und Schlüssel kann jeder auf deinen Kalender, deine
> Aufgaben, Sheets und dein Drive zugreifen.

## Schritt 4 – Selbsttest

1. Wähle die Funktion **`selbsttest`** aus und klicke auf **▶ Ausführen**.
2. Im Protokoll muss bei allen Punkten ✓ stehen:
   ```
   Konto: du@gmail.com
   ✓ Kalender
   ✓ Tasks
   ✓ Drive
   ✓ Sheets
   ✓ Schlüssel gesetzt
   ```
   Der Selbsttest legt kurz ein Test-Sheet an und löscht es gleich wieder.
   Steht irgendwo ✗, hilft die Tabelle „Fehlerbehebung“ unten.

## Schritt 5 – Als Web-App bereitstellen

1. Klicke oben rechts auf **Bereitstellen → Neue Bereitstellung**.
2. Wähle über das Zahnrad neben „Typ auswählen“ den Typ **Web-App**.
3. Stelle ein:
   - Beschreibung: z. B. `FamilyFlow 1.0.0`
   - **Ausführen als: Ich (du@gmail.com)**
   - **Zugriff: Jeder**. Gemeint ist die Option ohne „mit Google-Konto“.
     Geschützt ist die Web-App über den Schlüssel.
4. Klicke auf **Bereitstellen**. Kopiere die **Web-App-URL**. Sie sieht so aus:
   `https://script.google.com/macros/s/AKfy…/exec`

## Schritt 6 – In der App eintragen (auf jedem Gerät einmal)

1. Öffne FamilyFlow und gehe zu **Familie → Verbindungen → 🔑 Google-Verbindung**.
2. Füge die **Web-App-URL** und den **Schlüssel** ein und tippe auf **Speichern**.
3. Die App testet die Verbindung sofort. Erwartet wird:
   **„Verbunden ✓ (du@gmail.com)“**. Danach lädt sie Termine, Aufgaben und
   alle Sheets.

Der Posteingang liegt unter derselben Adresse und übernimmt die Eintragung
automatisch. Dort findest du sie unter ⚙ → Google-Verbindung, mit dem Knopf
„Verbindung testen“.

URL und Schlüssel liegen nur im Speicher des Geräts (localStorage). Sie
stehen nicht im Code, gehen nicht ins Backup und werden nirgendwohin
übertragen außer an deine Web-App.

## Schritt 7 – Kalender anderer Google-Konten

Früher ließen sich weitere Google-Konten separat anmelden, unter „+ Weiteres
Google-Konto“. Diese Anmeldung lief ebenfalls nach einer Stunde ab und ist
entfallen. Das Skript sieht alle Kalender, die **für dein Konto freigegeben**
sind:

1. Öffne im **anderen** Konto Google Kalender im Browser. Gehe beim Kalender
   auf **⋮ → Einstellungen und Freigabe → Für bestimmte Personen freigeben**.
2. Trage dein Konto ein, mit „Alle Termindetails sehen“. Wenn der Posteingang
   dort Termine anlegen soll, wähle „Änderungen an Terminen vornehmen“.
3. In deinem Konto die Einladung annehmen. Danach erscheint der Kalender in
   FamilyFlow unter **Familie → Kalender** und lässt sich anhaken.

Die bisherige Auswahl wurde beim Update übernommen. Ein früher separat
angemeldeter Kalender ist schon angehakt und zählt weiter als 2. Person. Er
erscheint wieder, sobald er freigegeben ist.

### Wenn auf einem Gerät ein anderes Google-Konto genutzt wird

Alle Geräte, die **deine** Web-App eintragen, arbeiten in deinem Konto. Neue
Aufgaben landen in deinen Google Tasks, Belege in deinem Drive. Soll ein
Gerät weiter im eigenen Konto arbeiten (eigene Aufgabenliste „Posteingang“,
eigener Belege-Ordner), dann richtet die zweite Person die Schritte 1–5 in
**ihrem** Konto ein. Auf ihrem Gerät trägt sie ihre eigene URL und ihren
eigenen Schlüssel ein. Die gemeinsamen Sheets müssen dafür für beide Konten
freigegeben sein. Das sind sie schon, wenn ihr sie bisher gemeinsam nutzt.

---

## Später: Skript aktualisieren

Wenn sich `Code.gs` im Repo ändert:

1. Ersetze den Code im Editor und speichere.
2. Klicke auf **Bereitstellen → Bereitstellungen verwalten → ✏️ (Bearbeiten)**.
3. Wähle bei **Version** den Eintrag **Neue Version** und klicke auf
   **Bereitstellen**.

So bleibt die **URL gleich**, und auf den Geräten musst du nichts ändern.
Wählst du dagegen „Neue Bereitstellung“, entsteht eine neue URL, die du dann
überall neu eintragen müsstest.

## Schlüssel wechseln (falls er in falsche Hände geraten ist)

1. Führe `schluesselErzeugen` erneut aus. Der alte Schlüssel gilt danach sofort
   nicht mehr.
2. Trage den neuen Schlüssel auf allen Geräten unter **Google-Verbindung** ein.

---

## Testen nach dem Einrichten

- [ ] „Verbindung testen“ zeigt „Verbunden ✓ (dein Konto)“.
- [ ] Startseite: die heutigen Termine und Aufgaben sind da.
- [ ] Eine Aufgabe abhaken. Sie ist danach auch in Google Tasks erledigt.
- [ ] „Heute“-Schnellaufgabe anlegen. Sie erscheint in Google Tasks.
- [ ] Vorrat: eine Menge ändern. Die Änderung steht nach wenigen Sekunden im
      Sheet (Spalten A–L unverändert).
- [ ] Wartung: etwas als erledigt markieren. Es steht danach im Wartung-Sheet.
- [ ] Familie → Sync & Fehlerlog: alles ✓, keine roten Einträge.
- [ ] Posteingang: einen Termin bestätigen. Er erscheint im Kalender.
- [ ] Posteingang: ein Foto speichern. Der Beleg liegt danach in Drive unter
      `FamilyManager/Posteingang/JJJJ/Typ`.
- [ ] Nach 2 Stunden ist keine neue Anmeldung nötig 🎉

## Fehlerbehebung

| Meldung in der App | Ursache | Lösung |
|---|---|---|
| Google-Verbindung fehlgeschlagen: **Schlüssel falsch** | Der Schlüssel in der App passt nicht zur Skripteigenschaft. | Schlüssel neu kopieren (Projekteinstellungen → Skripteigenschaften) und eintragen. |
| … **unerwartete Antwort** – ist die Web-App mit Zugriff „Jeder“ bereitgestellt? | Google zeigt statt der Antwort eine Anmeldeseite. | Unter Bereitstellungen verwalten prüfen: „Ausführen als: Ich“ und „Zugriff: Jeder“. URL muss auf `/exec` enden. |
| … **Server nicht erreichbar** / Zeitüberschreitung | Das Gerät ist offline, oder Google ist gerade langsam. | Später erneut versuchen. Änderungen bleiben in der Warteschlange und werden automatisch nachgereicht. |
| Im Apps Script fehlt die Skripteigenschaft SCHLUESSEL | Schritt 3 wurde nicht ausgeführt. | `schluesselErzeugen` ausführen. |
| Die Google … API ist im Apps-Script-Projekt nicht aktiviert | Ein Dienst fehlt. | Links bei „Dienste +“ Calendar, Tasks, Sheets und Drive hinzufügen (oder das Manifest erneut einfügen). Danach neue Version bereitstellen. |
| Berechtigung für … fehlt | Die Berechtigungen sind nach einer Code-Änderung nicht bestätigt. | `selbsttest` ausführen, zustimmen, neue Version bereitstellen. |
| Kein Zugriff (Google Sheets) | Das Sheet gehört einem anderen Konto und ist nicht freigegeben. | Das Sheet in Google für dein Konto freigeben (Bearbeiter). |
| Kalender fehlt in der Auswahl | Der Kalender ist nicht für dein Konto freigegeben. | Siehe Schritt 7. |

Ausführungsprotokolle mit Fehlerdetails findest du im Apps-Script-Editor
links unter **Ausführungen**.

---

## Für Entwickler: Schnittstelle

`POST <Web-App-URL>` mit Body (als `text/plain`, damit keine CORS-Vorabanfrage
nötig ist):

```json
{ "schluessel": "…", "aktion": "kalender.termine", "daten": { … } }
```

Antwort: `{ "ok": true, "daten": … }` oder `{ "ok": false, "fehler": "Text", "status": 404 }`.
In der App ruft man das über `api(aktion, daten)` auf. Die Funktion steht in
FF-CORE, Sektion „Google-Verbindung (api)“. Bei einem Fehler wirft sie einen
`Error` mit `.status`. Bei Verbindungsproblemen ist zusätzlich `.offline` bzw.
`.verbindung` gesetzt.

| Aktion | daten | Antwort |
|---|---|---|
| `ping` | – | `{ version, konto, zeit }` |
| `init` | `{ kalender: { ausgewaehlt, timeMin, timeMax }, tasks: true, sheets: [{ id, tab, exakt }] }` | alles für den App-Start in **einem** Aufruf (siehe Kommentar in Code.gs) |
| `kalender.liste` | – | calendarList-Einträge |
| `kalender.termine` | `{ kalender: [ids], timeMin, timeMax }` | `{ kalenderId: [events] \| { fehler } }` |
| `kalender.anlegen` / `kalender.aendern` / `kalender.loeschen` | `{ kalenderId, terminId?, termin? }` | Event |
| `tasks.listen` / `tasks.listeAnlegen` | – / `{ titel }` | Listen / Liste |
| `tasks.laden` | `{ listen: [ids] }` | `{ listeId: [tasks] \| { fehler } }` |
| `tasks.anlegen` / `tasks.aktualisieren` / `tasks.loeschen` | `{ listeId, aufgabeId?, aufgabe? / aenderung? }` | Task |
| `sheet.tabs` | `{ id }` | Tab-Namen |
| `sheet.lesen` | `{ id, tab, exakt }` | `{ tab, werte, basis }` |
| `sheet.schreiben` | `{ id, tab, werte, spalten, basis? }` | `{ ok }` oder `{ konflikt, tab, werte, basis }` |
| `sheet.zeilen` | `{ id, tab, updates: [{ nr, zeile }], neu, spalten, basis? }` | wie `sheet.schreiben` |
| `sheet.anhaengen` | `{ id, tab, exakt, werte }` | `{ tab }` |
| `sheet.neu` | `{ titel, tabs }` | `{ id }` |
| `drive.ordner` | `{ name, elternId }` | `{ id, neu }` |
| `drive.datei` / `drive.suchen` | `{ dateiId }` / `{ q }` | Datei / Dateien |
| `drive.aendern` | `{ dateiId, name, ordnerId }` | `{ verschoben, umbenannt }` |
| `drive.hochladen` | `{ name, mimeType, inhalt (Base64), ordnerId, beschreibung, appProperties }` | `{ id, name, webViewLink }` |
| `drive.freigeben` | `{ dateiId, email, rolle }` | – |

**Konfliktprüfung (`basis`):** `sheet.lesen` liefert eine Prüfsumme des
gelesenen Tab-Inhalts mit. Schreibende Aufrufe schicken sie als `basis` mit.
Das Skript prüft dann unter Sperre, ob der Tab inzwischen von einem anderen
Gerät geändert wurde. In diesem Fall schreibt es nicht, sondern liefert den
aktuellen Inhalt zurück. Die Sync-Schicht (FF-CORE) führt dann neu zusammen.
Nach welcher Regel sie zusammenführt (neuerer `ZuletztGeändert` gewinnt usw.),
ist unverändert geblieben.
