#!/usr/bin/env python3
"""Kopiert den FF-CORE-Block aus index.html zeichengleich in posteingang.html.

FF-CORE wird nur in index.html bearbeitet. Danach:  python3 tools/ffcore_abgleich.py
Der Block reicht von "/* ===== FF-CORE v… · SEKTION: Basis ===== */" bis
"/* ===== ENDE FF-CORE ===== */". In posteingang.html wird der vorhandene Block
(oder der Platzhalter "/* @@FF-CORE@@ */") ersetzt.
"""
import re, sys, pathlib

basis = pathlib.Path(__file__).resolve().parent.parent
MUSTER = re.compile(r"/\* ===== FF-CORE v[\d.]+ · SEKTION: Basis ===== \*/.*?/\* ===== ENDE FF-CORE ===== \*/", re.S)

quelle = (basis / 'index.html').read_text(encoding='utf-8')
treffer = MUSTER.findall(quelle)
if len(treffer) != 1:
    sys.exit(f'index.html: {len(treffer)} FF-CORE-Blöcke gefunden, erwartet 1')
kern = treffer[0]

for name in ['posteingang.html']:
    pfad = basis / name
    ziel = pfad.read_text(encoding='utf-8')
    if '/* @@FF-CORE@@ */' in ziel:
        neu = ziel.replace('/* @@FF-CORE@@ */', kern, 1)
    else:
        if len(MUSTER.findall(ziel)) != 1:
            sys.exit(f'{name}: FF-CORE-Block nicht eindeutig gefunden')
        neu = MUSTER.sub(lambda m: kern, ziel, count=1)
    if neu != ziel:
        pfad.write_text(neu, encoding='utf-8')
        print(f'{name}: FF-CORE aktualisiert')
    else:
        print(f'{name}: FF-CORE bereits gleich')
