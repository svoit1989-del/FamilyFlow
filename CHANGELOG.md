# Changelog FamilyFlow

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
