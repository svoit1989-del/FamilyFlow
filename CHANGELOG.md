# Changelog FamilyFlow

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
