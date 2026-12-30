# Changelog FamilyFlow

## 1.18.0 – Essen Phase E4: Wochenplan in der App
- Schalter „Wochenplan aus: Trello / App“ (Essen → Woche oder Familie → Essen), gilt für alle Geräte. Es zählt immer nur eine Quelle für Plan und Einkauf. Beim Umstellen werden die Mahlzeiten ab heute aus Trello übernommen, Trello selbst bleibt unverändert.
- Zwei Wochen, wischbar. Mahlzeiten aus Rezepten, Resten, Gefriergut oder als Freitext; Portionen, Tag und Mahlzeit änderbar; „Entfällt“; Vorwoche kopieren; „Einplanen“ im Rezept.
- Vorschläge mit den bisherigen Regeln auf Basis der App-Rezepte, je Tag austauschbar. Belegte Abende werden nie überschrieben.
- „Gegessen“ zieht die geplanten Portionen genau einmal ab, umgerechnet über den Artikelstamm. Vergangene, nicht abgehakte Mahlzeiten werden erfragt.
- Einkauf im App-Betrieb: Bedarf aller geplanten Mahlzeiten ab heute bis Ende nächster Woche abzüglich Vorrat.
- Startseite ab Mittwoch: „Nächste Woche: X von 7 Abendessen offen“. Standardportionen einstellbar.
- Fix: Gericht- und Artikelnamen werden auf Startseite und Einkaufsliste nur noch als Text ausgegeben.

## 1.17.1 – Rezept aus freiem Text, Foto oder Screenshot
- „Rezept einfügen“ nimmt jetzt auch frei getippten oder kopierten Rezepttext an. Das Textfeld steht oben im Fenster und wird nicht mehr von der Tastatur verdeckt.
- Foto aufnehmen oder Bild wählen: Text wird auf dem Gerät gelesen (Tesseract wie im Posteingang), das Bild wird weder gespeichert noch verschickt.
- Freier Text landet zur Kontrolle in der Rezeptmaske, gespeichert wird erst dort. Unsichere Zeilen werden aufgelistet.
- Auch über „+ Rezept“ → „Aus Text oder Bild ausfüllen“ erreichbar. Der Weg über ChatGPT oder Claude bleibt.

## 1.17.0 – Essen Phase E3: Rezepte aus ChatGPT oder Claude übernehmen
- Essen → Rezepte → „Rezept aus ChatGPT oder Claude einfügen“: Prompt kopieren (mit erlaubten Einheiten, Tags und Artikelnamen), Antwort einfügen, prüfen, Vorschau, speichern.
- Format `familyflow-rezept-1`, ergänzt um die freiwilligen Felder `werkzeug` und `quelle`. Text und Code-Markierungen um das JSON stören nicht; Fehler werden verständlich gemeldet und nichts wird gespeichert.
- Unbekannte Zutaten: neu anlegen oder vorhandenem Artikel zuordnen (wird als Synonym gemerkt). Unklare Mengen und Einheiten werden markiert.
- Fix: „Stk“ wird beim Trello-Import als Einheit „Stück“ erkannt (bisher Teil des Artikelnamens).

## 1.16.0 – Essen Phase E2: Rezepte und Artikel verwalten
- Bereich „Essen“ mit den Reitern Woche, Rezepte, Artikel und Prüfliste.
- Rezepte: Suche (auch nach Zutaten), Filter nach Mahlzeit und Tags, Sortierung „lange nicht gegessen“ (berechnet aus „Gegessen“ und bisherigem Pool über den Titel).
- Rezeptdetail: Portionen per − / + umrechnen, Vorratsstatus je Zutat (● da, ▲ fehlt, ○ Menge prüfen).
- Rezeptmaske: anlegen, bearbeiten, ausblenden. Unbekannte Artikel werden erst nach Rückfrage angelegt.
- Artikel: anlegen, bearbeiten, ausblenden, Synonyme, Umrechnungen (EL/TL/Stück/Packung), Dubletten zusammenführen. Beim Umbenennen bleibt der alte Name als Synonym.
- Wochenplan, Vorschläge und Einkauf laufen unverändert über Trello.

## 1.15.0 – Essen Phase E1: Sheet, Artikelstamm und Trello-Import
- Neue Karte „Essen: Rezepte & Artikel“ unter Familie: legt das Google Sheet „FamilyManager – Essen“ mit den Tabs Artikel, Rezepte, Zutaten und Wochenplan an oder verbindet ein vorhandenes. Die ID steht in den Stammdaten (`EssenSheetID`) und gilt so auf allen Geräten.
- Import der Trello-Liste „Hauptgerichte“ mit Vorschau und Abfrage der Basisportionen. Trello wird nur gelesen. Schon importierte Karten (`TrelloID`) werden nie doppelt angelegt oder überschrieben; IDs leiten sich aus Karte bzw. Artikelname ab.
- Prüfliste: unsichere Zeilen (Zutat oder Zubereitung), mögliche Artikel-Dubletten, Artikel ohne passenden Vorratsnamen (Vorschlag antippen → Synonym).
- Rezeptansicht zum Vergleichen (nur lesen, Basisportionen änderbar).
- Backup: „auch ins Sheet“ umfasst jetzt Essen, sofern das Backup diese Daten enthält.
- Tab „Rezepte“ hat zusätzlich zum Konzept die Spalte `Werkzeug` (für die Vorschlagslogik in E4).
- Wochenplan, Vorschläge und Einkauf laufen unverändert über Trello.

## 1.14.1 – Fix: Folgeaufgaben zählen als Geräte-Nutzung
- Abgehakte Folgeaufgaben aus Regeln (z. B. „Trockner starten“) zählten nicht für Nutzung und Lauf-Zähler: Sie sind keine echten Aufgaben, ihre Haken lagen nur auf dem Gerät und verfielen nach 30 Tagen.
- Neu: dauerhaftes Nutzungs-Protokoll (`ff_geraet_nutzung`). Abhaken trägt ein, Aufheben entfernt. Dashboard, Lauf-Zähler und Nutzungsstatistik zählen echte Aufgaben und Folgeaufgaben zusammen.
- Synchronisiert über den neuen Tab „Nutzung“ im Wartung-Sheet (wird automatisch angelegt), damit alle Geräte gleich zählen.
- Einmalig übernommen: Folgeaufgaben, die in den letzten 30 Tagen auf diesem Gerät abgehakt wurden.

## 1.14.0 – Wartung: Übersicht (Dashboard)
- Die Wartung hat zwei Reiter: „Übersicht“ (öffnet sich zuerst) und „Aufgaben“ (die bisherige Liste mit Gerätefilter).
- Kennzahlen oben: überfällige und bald fällige Aufgaben, Anzahl Geräte, Kosten des laufenden Jahres aus den Ereignissen (nur wenn vorhanden).
- Eine Kachel je Gerät mit Ampel (rot = überfällig bzw. Läufe erreicht, gelb = bald/heute fällig, grün = ok, grau = kein Wartungsplan), sortiert nach Dringlichkeit:
  - „Nächste“: die dringendste Aufgabe und wann sie fällig ist.
  - „Nutzung“: bei Lauf-Wartungen „x von y Läufen“ mit Balken, sonst gezählte Nutzungen seit der letzten Wartung und Ø pro Woche.
  - Fußzeile: weitere Aufgaben, Anzahl Ereignisse, zuletzt gewartet.
- Kachel antippen → Reiter „Aufgaben“, gefiltert auf das Gerät.
- „+ Aufgabe“/„+ Ereignis“ belegen das Gerät nur noch im Reiter „Aufgaben“ mit dem Filter vor.

## 1.13.0 – Wartung: außerplanmäßige Ereignisse
- Neuer Knopf „+ Ereignis“ in der Wartung: erfasst, was nicht im Wartungsplan steht (Teil getauscht, etwas aufgefüllt, repariert …) mit Gerät, Art (Austausch/Auffüllen/Reparatur/Reinigung/Sonstiges), Was, Datum, Menge, Kosten und Notiz. Vorschläge für Gerät und frühere Ereignisse des Geräts (übernimmt auch die Art).
- Passt ein Ereignis zu einer geplanten Aufgabe desselben Geräts (z. B. „Regeneriersalz nachgefüllt“ ↔ „Salz auffüllen“), zeigt die Maske das an und fragt beim Speichern, ob es als erledigte Wartung zählt. Dann startet Zähler bzw. nächste Fälligkeit ab dem Datum; ein nachgetragenes älteres Datum landet nur im Verlauf. Beim Löschen eines verknüpften Ereignisses wird gefragt, ob es auch aus dem Verlauf der Aufgabe entfernt werden soll.
- Je Gerät ein aufklappbarer „Geräte-Verlauf“: Ereignisse und erledigte Plan-Wartungen zusammen, neueste zuerst, mit Kostensumme; Ereignis antippen → bearbeiten. Geräte ganz ohne Plan-Aufgaben erscheinen ebenfalls (auch im Gerätefilter).
- Synchronisiert über den neuen Tab „Protokoll“ im Wartung-Sheet (wird automatisch angelegt; Spalten ID, Datum, Gerät, Art, Was, Menge, Kosten, Notiz, WartungID, ZuletztGeändert).

## 1.12.1 – Fix: Wäsche-Kette mit eigenen Regeln
- Umstellung der Wäsche-Regeln erkennt die Regeln jetzt am Inhalt statt an der ID (Regeln aus dem Sheet haben andere IDs/Texte, z. B. „Wäsche aufhängen“). Auslöser für zusammenlegen/aufräumen = die tatsächlichen Alternativen der Trockner-Regel, Versatz 0.
- Kette: Eine Regel greift innerhalb einer Kette nicht erneut (bei breitem Auslöser wie „wäsche“ erschien sonst „Trockner starten“ als Folge von „Wäsche aufhängen“).

## 1.12.0 – Folgeaufgaben als Kette
- Abgehakte Folgeaufgaben lösen selbst Regeln aus: Wäsche waschen → Trockner starten / Wäscheständer → Wäsche zusammenlegen + Wäsche aufräumen (direkt nach dem Abhaken).
- Auslöser können Alternativen haben („trockner starten | wäscheständer“); Regelliste zeigt „Wenn „A“ oder „B“ erledigt“.
- Gespeicherte Standardregeln „zusammenlegen/aufräumen“ werden einmalig umgestellt (bisher: Tag nach dem Waschen).

## 1.11.1 – Fix: abgehakte Folgeaufgabe verschwand
- War „Wäsche waschen“ an einem früheren Tag erledigt, verschwand „Trockner starten“ nach dem Abhaken komplett statt unter „Erledigt heute“ zu landen (dort ließ es sich auch nicht mehr aufheben). Der Abhaktag wird jetzt gemerkt (`ff_regel_erledigt_am`); gilt auch für Auftau-Aufgaben.

## 1.11.0 – Essensvorschläge ohne Beeren, Wäscheständer als Alternative
- Beeren (Beerenmischung, Blaubeeren, Erdbeeren, Himbeeren …) gehören ins Müsli und werden nicht mehr als Essen oder schnelle Alternative vorgeschlagen (`KEINE_MAHLZEIT_BEGRIFFE`).
- Folgeaufgaben können Alternativen haben (Inhalt mit „|“ trennen). „Wäsche waschen“ → „Trockner starten“ oder „Wäsche auf den Wäscheständer hängen“; wird eine abgehakt, verschwindet die andere. Gespeicherte Standardregel wird einmalig ergänzt.

## 1.10.0 – Posteingang: mehrere Termine je Dokument, Drive-Ordner nach Typ
- Erkennung findet alle (künftigen) Termine eines Dokuments mit Titel und Uhrzeit (auch „jeweils 16 Uhr“ und reine Datumslisten unter einer Überschrift); ab zwei Terminen Typ „Termin“ mit Terminliste.
- Ein Eintrag, mehrere Kalendertermine: neue Spalte `Termine` (JSON mit Titel, Datum, Uhrzeit, Kalenderverweis). Maske mit Terminliste (bearbeiten, ✕ entfernen, „+ weiterer Termin“); Änderungen, Entfernen und Typwechsel werden im Kalender nachgezogen.
- Liste zeigt „📅 n Termine“ und sortiert nach dem nächsten Termin; „Erledigt“ erst nach dem letzten Termin.
- Belege in Drive unter `FamilyManager/Posteingang/JJJJ/{Typ}`; bei Änderung von Typ, Titel oder Partner wird der Beleg verschoben und umbenannt (nur im eigenen Drive).

## 1.9.0 – Posteingang: Belege in Google Drive (P5)
- Fotos/Screenshots werden beim Speichern als JPEG (Qualität 0,8, max. 2.000 px) in „FamilyManager/Posteingang/JJJJ“ abgelegt; Dateiname `JJJJ-MM-TT_Typ_Partner_Titel.jpg`, Link in `BelegLink`.
- Recht `drive.file` (nur eigene Dateien der App), wird erst beim Tippen auf „Drive freigeben“ angefragt – wer die Ablage nicht nutzt, muss nicht neu zustimmen.
- Upload-Warteschlange: Bild bis zum Upload in der IndexedDB (nie localStorage); offline oder bei Fehlern wird beim Abgleich bzw. sobald online wiederholt, ohne Doppel-Dateien. Fehler im Fehlerlog, Zeile „Belege (Drive)“ im Sync-Panel.
- „Beleg öffnen“ in der Maske, 📎 in der Liste.
- Einstellungen: Karte „Belege (Google Drive)“ mit Schalter (je Gerät abschaltbar), Ordner-Link und Freigabe des Ordners für ein anderes Google-Konto.
- FF-CORE 1.5: Zusatzrechte nur bei Bedarf (`ff_scope_extra`), stille Erneuerung fragt sie mit an; abgelehnte werden nicht weiter angefragt.

## 1.8.0 – Posteingang: Foto/Screenshot + Texterkennung (P4)
- Neu-Reiter: „Foto aufnehmen“ (Kamera) und „Bild wählen“ (Galerie/Screenshot).
- Bild wird auf dem Gerät vorbereitet (max. 2.000 px, Ausrichtung, Graustufen, Kontrast) und mit Tesseract (Deutsch) gelesen; Fortschritt sichtbar, „Drehen“ in 90°-Schritten.
- Erkannter Text läuft durch die Erkennung aus P3 in die Bestätigungsmaske; Quelle Foto/Screenshot, Rohtext editierbar, „Erkennung wiederholen“ ergänzt nur leere bzw. „erkannt“-Felder.
- Texterkennung wird beim ersten Foto einmalig geladen (ca. 5 MB) und danach vom Service Worker offline bereitgehalten (eigener Speicher, bleibt bei Updates erhalten).
- Bild nur im Arbeitsspeicher, keine Ablage (folgt mit P5).
- Service Worker v4.

## 1.7.0 – 05.12.2026 · Phase P3: Erkennung (Regeln + Lernen)
- Beim Erfassen per Text füllt der Posteingang die Maske vor: Datum (24.12.2026, 24.12.26, 24.12., „3. Juli“, mit Wochentag, heute/morgen/übermorgen; ohne Jahr → nächstes Vorkommen), Uhrzeit (17 Uhr, 17:30, 17.30 Uhr, „von 15 bis 18 Uhr“), Frist („zahlbar bis“, „fällig am“, „bis zum“, „spätestens“), Betrag („Gesamtbetrag/zu zahlen“ bevorzugt, sonst der größte), IBAN (mit Prüfsumme), Rechnungs-/Kundennummer → Verwendungszweck, Betreff → Titel. Rechnungsdatum u. Ä. wird nicht als Termin genommen.
- Partner über Name und Suchbegriffe (Groß-/Kleinschreibung und Umlaute egal; Domain, Mailadresse, IBAN, Nummern), Person über Name oder `@Kürzel`.
- Typvorschlag: Vorgabe zum Partner (bzw. zu IBAN/Domain) → Standardtyp des Partners → Stichwort-Vorgaben (Datum + Uhrzeit zählen zusätzlich für „Termin“) → sonst Termin bei Uhrzeit, ansonsten Info.
- Vorgeschlagene Felder tragen die Markierung „erkannt“ (Quelle beim Antippen/Darüberfahren); eigene Änderung entfernt sie. Partner von Hand gewählt → Typ/Person werden für diesen Partner neu vorgeschlagen.
- Lernen: Weicht beim Bestätigen Typ oder Person vom Vorschlag für den Partner ab, entsteht bzw. ändert sich eine Vorgabe „Partner“ (Herkunft Gelernt, Treffer +1) im Stammdaten-Reiter „Vorgaben“. Bei von Hand gewähltem Partner werden Absender-Domain/-Adresse und IBAN als Suchbegriffe gemerkt.
- Unbekannter Absender („Von:“-Zeile, Briefkopf) → Hinweis „Als Partner anlegen“ mit vorausgefülltem Namen und Domain.
- Unbearbeitete Einträge: Beim Öffnen werden nur leere Felder aus dem erfassten Text ergänzt.

## 1.6.0 – 04.12.2026 · Phase P2: Aktionen (FF-CORE 1.4)
- Posteingang legt beim Übernehmen automatisch an: Termin → Kalendereintrag (mit Uhrzeit 1 Stunde, sonst ganztägig); Zahlung → Aufgabe „Bezahlen: {Partner} {Betrag}“ fällig zur Frist; Besorgung → Aufgabe fällig zur Frist bzw. Datum − 2 Tage; Geburtstag → ganztägiger Termin + Aufgabe „Geschenk besorgen“ 7 Tage vorher; Info → nichts.
- Kalender: Partner (Standard-Kalender) → Person (Kalender, dessen Bezeichnung/Verwendung den Namen enthält) → Standardkalender aus den Stammdaten → Hauptkalender. In der Maske sichtbar und änderbar.
- Aufgaben landen in der Liste „Posteingang“ in Google Tasks, die die App je Google-Konto selbst anlegt (Listen lassen sich in Google nicht teilen). Notiz mit Betrag, Verwendungszweck, `@Kürzel` der Person und „Posteingang-ID“.
- Verweise in `AktionRef`/`AktionRef2`; angelegt wird nur, wenn der Verweis leer ist (kein Doppelanlegen). Fehlt etwas, steht „⚠ nicht in Google“ am Eintrag und „Jetzt anlegen“ in der Maske; offline Bestätigtes wird beim nächsten Abgleich nachgeholt.
- Bearbeiten ändert Termin/Aufgabe mit (Titel, Datum, Uhrzeit, Frist, Betrag …). Typ gewechselt → auf Rückfrage alt löschen und neu anlegen. Verwerfen fragt, ob Termin/Aufgabe auch gelöscht werden sollen.
- Rückkopplung beim Abgleich: Aufgabe in Google Tasks abgehakt → „Bezahlt“ bzw. „Erledigt“; im Posteingang erledigt/wieder geöffnet → Aufgabe abgehakt/geöffnet; Termin/Geburtstag vorbei → „Erledigt“.
- Neues Google-Recht „Termine anlegen“ (calendar.events). Google fragt einmal neu nach Zustimmung; fehlt das Recht, zeigt ⚙ „Google neu verbinden“.
- Sync-Schicht: Ändert sich ein Eintrag lokal, während er gerade ins Sheet geschrieben wird, entsteht kein Schein-Konflikt „auf zwei Geräten geändert“ mehr.
- Posteingang: Zähler am Reiter „Eingang“ verschwindet bei 0.

## 1.5.0 – 03.12.2026 · Phase P1: Posteingang-Gerüst (FF-CORE 1.3)
- Neue Seite `posteingang.html` mit Zurück-Link zum FamilyManager, Reitern Eingang · Neu · Archiv und ⚙ für Einstellungen und „Sync & Fehlerlog“.
- Erfassen per Texteingabe → Bestätigungsmaske (Typ, Titel, Person, Partner, Datum, Uhrzeit, Frist, Betrag, Verwendungszweck, Notiz, erfasster Text) mit Auswahl aus den Stammdaten; neuer Partner direkt aus der Maske anlegbar (landet in den Stammdaten).
- „Übernehmen“ → Zugeordnet (Info → direkt Abgelegt), „Später“ → Unbearbeitet.
- Eingang gruppiert nach Unbearbeitet · Fällig diese Woche · Offen · Erledigt/Bezahlt, sortiert nach Frist bzw. Datum; Filter nach Typ und Person. Archiv mit Abgelegt und Verworfen.
- Statuswechsel per Knopf: Erledigt bzw. Bezahlt (bei Zahlungen), Ablegen, Verwerfen, Wieder öffnen.
- Sheet „Posteingang“ (Tab „Eingang“, 22 Spalten) wird auf Knopfdruck angelegt oder ein vorhandenes verbunden; die ID steht in den Stammdaten (Konfiguration → `PosteingangSheetID`) und gilt so auf allen Geräten. Abgleich zeilenweise über die FF-CORE-Sync-Schicht.
- FF-CORE 1.3 als eigenständiger Block, zeichengleich in beiden Dateien (`tools/ffcore_abgleich.py` kopiert ihn). Beim Start wird die Kern-Version beider Apps verglichen, Abweichungen stehen im Fehlerlog.
- Abgebrochene Anfragen beim Seitenwechsel landen nicht mehr als Fehler im Log.
- FamilyFlow-Startseite: Verknüpfung „Posteingang“ mit Anzahl unbearbeiteter Einträge.
- Service Worker v3: `posteingang.html` und Icons im Offline-Speicher; jede Seite wird unter ihrer eigenen Adresse gespeichert.

## 1.4.0 – 02.12.2026 · Phase S3: Bestehende Module an die Stammdaten anbinden
- Vorrat: Lagerort-Vorschläge (Anlegen, Umlagern, Nachschub-Paare) und die Reihenfolge der Lagerort-Blöcke kommen aus den Stammdaten. Inaktive Lagerorte werden nicht mehr vorgeschlagen.
- Einmalige Übernahme der Lagerorte (Standardorte, alle im Vorrat benutzten, Nachschub-Paare) in die Stammdaten; Merker `LagerorteUebernommen` in der Konfiguration verhindert eine zweite Übernahme.
- Frei eingetippte neue Lagerorte werden automatisch in die Stammdaten aufgenommen.
- Lagerort in den Stammdaten umbenannt → auf Rückfrage auch alle Vorrat-Einträge und Nachschub-Paare umbenennen.
- Vorrat-Sheet unverändert (Spalten A–N, Lagerort weiter als Klartext).
- Aufgaben: Titel antippen → „Wer kümmert sich?“. Bei Google-Aufgaben steht die Zuordnung als `@Kürzel` in der Notiz (Struktur von Google Tasks unverändert), App-eigene Aufgaben merken sie direkt. Name als farbiges Schild an der Aufgabe.
- Kürzel für Personen mit gleichem Namensanfang eindeutig (z. B. P1/P2).
- Wartung unverändert.

## 1.3.0 – 02.12.2026 · Phase S2: Stammdaten-Pflege (FF-CORE 1.2)
- Neue Ansicht „Stammdaten“ (Familie → Stammdaten → „✎ Stammdaten bearbeiten“ oder Zeile antippen) mit Reitern Personen, Partner, Kalender, Lagerorte, Auswahllisten, Vorgaben.
- Liste mit Suche, „Inaktive zeigen“, Gruppierung bei Auswahllisten und Vorgaben; Eingabemaske je Reiter, Aktiv-Haken statt Löschen.
- Auswahlfelder zeigen nur aktive Einträge; ein bereits gesetzter, inzwischen inaktiver Wert bleibt mit „(inaktiv)“ sichtbar.
- Kalender: Auswahl aus den eigenen Google-Kalendern, genau ein Standardkalender. Tab „Kalender“ um Spalte `Aktiv` ergänzt (wird beim nächsten Abgleich automatisch nachgetragen).
- Doppelte aktive Einträge werden verhindert; Kürzel für neue Personen automatisch; geänderte vorbelegte Vorgaben werden zu „Manuell“; neue Auswahllisten anlegbar.
- Sync-Schicht: Fehlt eine Spalte in einer vorhandenen Kopfzeile, bleibt sie leer statt den Wert einer anderen Spalte zu übernehmen.
- Startnamen ohne Stammdaten neutral („Person 1/2“) – keine Namen mehr im Code.

## 1.2.0 – 01.12.2026 · Phase S1: Stammdaten-Sheet, Loader & Einrichtungslink (FF-CORE 1.1)
- Neue Karte „Stammdaten“ unter Familie: „Neu einrichten“ legt das Google Sheet „FamilyManager – Stammdaten“ mit den Tabs Konfiguration, Personen, Partner, Kalender, Lagerorte, Auswahllisten, Vorgaben und Kategorien (vorbereitet) an.
- Startwerte: Auswahllisten PartnerTyp (11) und EingangTyp (5), 29 Stichwort-Vorgaben für die Erkennung (Zahlung, Besorgung, Geburtstag, Termin). Alles im Sheet änderbar.
- Personen: Die bisherige lokale Liste wird mit gleicher ID und Farbe übernommen; FamilyFlow liest Personen danach aus den Stammdaten (auf beiden Geräten gleich). Inaktive Personen verschwinden aus der Auswahl, bleiben aber im Sheet.
- Konfiguration enthält die IDs von Vorrat- und Wartung-Sheet; Änderungen im Sheets-Dialog werden dort nachgezogen.
- Einrichtungslink (`?setup=<ID>`) für das zweite Gerät: verbindet Stammdaten, Vorrat und Wartung in einem Schritt. Falsche Sheets oder fehlende Freigabe werden erkannt und gemeldet.
- Sync-Schicht: frei wählbare ID-Spalte, feste Tab-Namen (kein Ausweichen auf den ersten Tab), Sheet-Wechsel wird erkannt. Stammdaten erscheinen im Sync-Status als eine Zeile.
- Backup sichert jetzt auch die Stammdaten (`sd_*`).

## 1.1.0 – 01.12.2026 · Stabilisierung Schritt 3: zentrale Sync-Schicht (FF-CORE 1.0)
- Neue tabellen-agnostische Sync-Schicht (`registriereSyncBereich`): Sheet-ID, Tab und Spalten werden als Parameter übergeben. Vorrat, Wartung und Regeln laufen über dieselbe Funktion.
- Zeilenweiser Abgleich per `ID`; bei Änderungen auf zwei Geräten gewinnt der neuere `ZuletztGeändert`. Den Zeitstempel setzt nur noch die Sync-Schicht, und zwar zum Zeitpunkt der Änderung.
- Nur geänderte Zeilen werden geschrieben, neue angehängt. Vor jedem Schreiben wird geprüft, ob ein anderes Gerät dazwischen geschrieben hat.
- Dauerhafte Warteschlange je Bereich (`ff_sync_q_*`): Offline-Änderungen überleben einen Neustart und werden automatisch nachgereicht (wieder online / jede Minute).
- Neue Karte „Sync & Fehlerlog“ unter Familie: Status je Bereich, Konflikte und Fehler (auch Google Kalender/Tasks und Skriptfehler), Log kopieren/leeren, Versionsanzeige.
- Zahlen werden unabhängig vom Gebietsschema des Sheets gelesen (vorher konnte „1,5“ als 1 gelesen werden).
- Zeilen ohne ID im Sheet (von Hand eingetragen) bekommen automatisch eine ID.
- Vorrat-Sheet: Spalten A–N unverändert.
- PWA-Manifest `manifest.webmanifest` + Icons ergänzt (fehlte, Service Worker konnte sich nicht installieren).
