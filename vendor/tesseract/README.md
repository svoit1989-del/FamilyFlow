# Tesseract.js 7.0.0 (Texterkennung für den Posteingang)

Unverändert aus dem npm-Paket `tesseract.js@7.0.0` (`dist/`), Lizenz Apache-2.0 (siehe LICENSE).
Hier liegen nur Haupt- und Worker-Skript, damit der Worker unter derselben Adresse läuft und
vom Service Worker erfasst wird. Erkennungs-Engine (`tesseract.js-core@7.0.0`) und Sprachpaket
(`@tesseract.js-data/deu@1.0.0`, 4.0.0_best_int) werden beim ersten Foto vom CDN geladen und
vom Service Worker für offline gespeichert.
