# FLISAT-Malstation

Umbau der IKEA-Wandaufbewahrung FLISAT (70 × 9 × 16 cm) zur Malstation: links die Papierrolle auf der vorhandenen Rundstange mit Abreißleiste, rechts drei Stiftebecher.
Alle Teile werden gesteckt oder geklemmt, ins Regal wird nichts neu gebohrt.

![Vorschau](vorschau.png)

3D-Modell mit Bauanleitung (Tab „Build it“): https://claude.ai/artifact/3LGkcTtvmJwiK26WZTKZFT

## Reihenfolge

Jede Platte wird **einmal** gedruckt.

| Schritt | Datei | Inhalt | Filament ca. |
|---|---|---|---|
| 1 | `1_Probescheibe_zuerst_drucken.3mf` | 5-mm-Scheibe vom Halter | 23 g |
| – | **Am Regal testen und zwei Maße prüfen**, siehe unten | | |
| 2 | `2_Halter_und_Fingerschutz.3mf` | linker und rechter Halter, 2 Fingerschutzplatten | 162 g |
| 3 | `3_Abreissleiste.3mf` | 1 Abreißleiste, liegt diagonal | 273 g |
| 4 | `4_Stiftebecher.3mf` | 3 Becher, je 105,5 mm breit | 248 g |
| 5 | `5_Trennwand.3mf` | 1 Trennwand mit Klemmring | 92 g |

In `export/` liegt jedes Teil einzeln als STL (schon richtig gedreht) und als STEP, die Probescheibe nur als STL. Alles einmal drucken.
Die beiden Halter sind verschieden: Der linke hat oben einen Pfosten, er ist der linke Anschlag für die Rolle.

![Druckplatten](druckplatten.png)

### Test mit der Probescheibe

Von vorn über die Bodenkante schieben, einmal links und einmal in der Mitte.

- [ ] Die Nase rastet hinter der Kante ein.
- [ ] Nach oben und unten höchstens 0,5 mm Spiel.

Zu stramm oder zu locker: nicht weiterdrucken, erst das Maß im Modell anpassen.

### Vor Platte 2 und 5 nachmessen

Diese zwei Maße stammen nur aus Fotos. Weicht eins um mehr als 1 mm ab, erst das Modell anpassen.

| Maß | Im Modell | Betrifft |
|---|---|---|
| Oberkante der vorderen Bodenkante bis Unterseite der Rundstange | 73,7 mm | linker Halter |
| Dicke der Rückwand | 15 mm | Trennwand |

### Papierrolle

Die Rolle läuft direkt auf der Rundstange, ohne Rollenlager und ohne Bremse. Am Regal ausprobiert: Innenmaß gut 26 mm, passt und bleibt stehen.
Neue Rollen brauchen eine Papphülse mit mindestens 26 mm Innenmaß und dürfen höchstens 30 cm breit sein.
Rechts stoppt der Klemmring der Trennwand die Rolle, links der Pfosten am Halter. Dazwischen hat sie 2 mm Spiel.

## Sonst noch nötig

- 1 × Spanplattenschraube Senkkopf 3,5 × 16 mm (Klemmring der Trennwand)
- 2 × Spanplattenschraube 3 × 25 mm (nur zum späteren Abnehmen der Leiste)
- Schleifpapier Körnung 240, Malerkrepp

---

## Druckparameter Bambu Lab P2S (Bambu Studio)

### Kurzfazit

**PETG** auf der **Textured PEI Plate**, Basisprofil **0.20mm Standard @BBL P2S**, **ohne Stützen**. Die Lage der Teile nicht ändern.
Kein PLA für Halter und Leiste: Es bricht spröder, und die Rechenwerte gelten nur für PETG.

### Ausrichtung

- Die 3MF-Dateien öffnen, die Teile liegen schon richtig. Nicht automatisch ausrichten oder anordnen.
- **Halter** liegen flach auf der Seite. Andersherum reißen sie zwischen den Schichten.
- **Abreißleiste** passt nur schräg auf die Platte. Sie liegt von hinten links nach vorn rechts, damit die Ecke vorn links frei bleibt. Dort haben mehrere Bambu-Drucker eine Sperrzone.

### Einstellungen pro Teil

Die Werte stecken in den 3MF-Dateien. Bitte vor dem Slicen prüfen, denn ohne sie sind die belasteten Teile zu schwach: **Prozess (Process) → Objekte (Objects)**, unter dem Teil beim Höhenbereich (Height range). Bei den STL- und STEP-Dateien von Hand setzen.

| Teil | Wandschleifen (Wall loops) | Fülldichte (Sparse infill density) | Schichthöhe |
|---|---|---|---|
| **Halter, Abreißleiste, Trennwand**, Probescheibe | **6** | **100 %** | 0,2 mm |
| Fingerschutz | 4 | 20 % | 0,2 mm |
| Stiftebecher | 3 | 15 % | 0,2 mm |

### Weitere Abweichungen vom Profil

| Parameter | Wert | Wo in Bambu Studio | Warum |
|---|---|---|---|
| Stützen aktivieren (Enable support) | **aus** | Stützen (Support) | nicht nötig |
| Elefantenfuß-Kompensation (Elephant foot compensation) | 0,15 mm | Qualität (Quality) → Präzision | Halter und Probescheibe sollen auch unten passen |
| Brim-Typ / Breite (Brim type / width) | Außen, 5 mm, **nur Abreißleiste** | Sonstiges (Others) | langes, massives PETG-Teil, Ecken heben sich sonst leicht ab |

Probescheibe und Halter mit **denselben Einstellungen und demselben Filament** drucken, sonst sagt der Test nichts aus.
Bei glatter PEI-Platte Klebestift als Trennmittel auftragen. Feuchtes PETG vorher trocknen.

### Checkliste in der Vorschau (nach „Platte slicen / Slice plate“)

- [ ] Halter, Leiste und Trennwand sind durchgehend gefüllt
- [ ] Keine Stützen sichtbar
- [ ] Abreißleiste liegt mit Brim ganz auf der Platte
- [ ] Filamentmenge passt ungefähr zur Tabelle oben

### Speichern

**Datei → Projekt speichern (Save project)**, zum Beispiel als `FLISAT_Halter_PETG_0.20.3mf`.

---

## Sicherheit

Alle Festigkeitswerte sind berechnet, gebaut und belastet wurde noch nichts. Vor der Benutzung sollte jemand mit Fachkenntnis den Aufbau prüfen.

- **Die Leiste ist kein Haltegriff.** Das Kind darf sich nicht daran hochziehen. Tut es das, die Leiste abnehmen.
- **Traglast:** Laut Suchergebnissen gibt IKEA für das Regal 5 kg an, bitte in der IKEA-Anleitung prüfen. Die Malstation wiegt davon schon etwa 2,5 kg.
- **Zugprobe:** Vor dem ersten Benutzen langsam bis etwa 25 kg an der Leiste ziehen, nach unten und nach vorn. Kind aus dem Raum, Tisch leer, nicht unter dem Regal stehen. Danach Wandschrauben, Dübel und die Fugen zwischen Boden und Seitenteilen prüfen.
- **Abnehmen der Leiste:** Immer zuerst die Rundstange herausnehmen, der Pfosten am linken Halter greift hinter sie.
- **Schwächster Punkt:** Zieht jemand mit gut 21 kg an der Unterkante eines Halters nach vorn, bleibt rechnerisch nur Faktor 1,9 (Ziel 3). Ein schlecht gedruckter Halter könnte schon bei etwa 13 kg brechen.
- **Kleine Schrauben** und Stiftkappen sind verschluckbar, außer Reichweite aufheben.
- Alle Kanten und Zähne nach dem Druck glatt schleifen. Teile mit Rissen sofort ersetzen.

## Maße

Am Regal gemessen: Innenbreite 665 mm, Rundstange Ø 25 mm, Rückwand bis Stange 54 mm, Bodenkante vorn 18,8 mm hoch und 17,5–17,85 mm breit, Vertiefung 42 mm breit und 9,7 mm tief, Wand bis Vorderkante 79 mm.
Nur aus Fotos: siehe „Vor Platte 2 und 5 nachmessen“.
