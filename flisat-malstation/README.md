# FLISAT-Malstation

Umbau der IKEA-Wandaufbewahrung FLISAT (70 × 9 × 16 cm) zur Malstation: links die Papierrolle auf der vorhandenen Rundstange mit Abreißleiste, rechts drei Stiftebecher.
Alle Teile werden gesteckt oder geklemmt, ins Regal wird nichts neu gebohrt.

![Vorschau](vorschau.png)

3D-Modell mit Bauanleitung (Tab „Build it“): https://claude.ai/artifact/3LGkcTtvmJwiK26WZTKZFT

## Reihenfolge

Jede Datei wird **einmal** gedruckt. Alles aus **PETG** (Grau oder Schwarz ist egal), nur die Becher aus **PLA** in beliebigen Farben.

| Schritt | Datei | Inhalt | Filament ca. |
|---|---|---|---|
| 1 | `1_Probescheibe_zuerst_drucken.3mf` | 5-mm-Scheibe vom Halter | 23 g |
| – | **Am Regal testen und zwei Maße prüfen**, siehe unten | | |
| 2 | `2_Halter_und_Fingerschutz.3mf` | linker und rechter Halter, 2 Fingerschutzplatten | 162 g |
| 3 | `3_Abreissleiste.3mf` | 1 Abreißleiste, liegt diagonal | 273 g |
| 4 | `4a_Becher_Buntstifte_PLA.3mf` | 1 Becher, 105,5 mm breit | 92 g **PLA** |
|  | `4b_Becher_Filzstifte_PLA.3mf` | 1 Becher, 105,5 mm breit | 92 g **PLA** |
|  | `4c_Becher_Wachsmaler_PLA.3mf` | 1 Schale, 105,5 mm breit | 60 g **PLA** |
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

Halter, Fingerschutz, Leiste und Trennwand aus **PETG**, die Stiftebecher aus **PLA**. Alles auf der **Textured PEI Plate**, Basisprofil **0.20mm Standard @BBL P2S**, **ohne Stützen**. Die Lage der Teile nicht ändern.
Kein PLA für Halter, Leiste und Trennwand: Es bricht spröder, und die Rechenwerte gelten nur für PETG. Die Becher tragen nichts, dort ist PLA in Ordnung.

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

### Stiftebecher in PLA

| Parameter | Wert | Wo in Bambu Studio | Warum |
|---|---|---|---|
| Filament | Preset der eigenen Rolle, z. B. *Bambu PLA Basic* oder *Generic PLA* | linke Leiste → Filament | Die Datei legt das Filament nicht fest. Steht dort noch PETG, wird viel zu heiß gedruckt. Temperaturen und Kühlung aus dem Preset übernehmen. |
| Nahtposition (Seam position) | Hinten (Back) | Qualität (Quality) → Naht (Seam) | Vorderseite mit dem Symbol bleibt sauber |
| Stützen aktivieren (Enable support) | **aus** | Stützen (Support) | nicht nötig |
| Brim-Typ (Brim type) | kein Brim | Sonstiges (Others) | breite Standfläche, PLA verzieht sich kaum |

- Jeder Becher hat eine eigene Datei, damit jeder seine eigene Farbe bekommt. Drei Farben auf einer Platte würden in fast jeder Schicht einen Filamentwechsel kosten.
- Bei P2S und PLA hilft es, Tür oder Deckel etwas zu öffnen, wenn der Raum warm ist.
- PLA wird ab etwa 55 °C weich: nicht in die Spülmaschine und nicht in ein heißes Auto.

### Checkliste in der Vorschau (nach „Platte slicen / Slice plate“)

- [ ] Halter, Leiste und Trennwand sind durchgehend gefüllt
- [ ] Keine Stützen sichtbar
- [ ] Richtiges Filament gewählt: Becher PLA, alles andere PETG
- [ ] Abreißleiste liegt mit Brim ganz auf der Platte
- [ ] Filamentmenge passt ungefähr zur Tabelle oben

### Speichern

**Datei → Projekt speichern (Save project)**, zum Beispiel als `FLISAT_Halter_PETG_0.20.3mf` oder `FLISAT_Becher_Buntstifte_PLA_0.20.3mf`.

---

## Sicherheit

Alle Festigkeitswerte sind berechnet, gebaut und belastet wurde noch nichts. Vor der Benutzung sollte jemand mit Fachkenntnis den Aufbau prüfen.

- **Die Leiste ist kein Haltegriff.** Das Kind darf sich nicht daran hochziehen. Tut es das, die Leiste abnehmen.
- **Traglast:** Laut Suchergebnissen gibt IKEA für das Regal 5 kg an, bitte in der IKEA-Anleitung prüfen. Die Malstation wiegt davon schon gut 1 kg, ohne Stifte.
- **Zugprobe:** Vor dem ersten Benutzen langsam bis etwa 25 kg an der Leiste ziehen, nach unten und nach vorn. Kind aus dem Raum, Tisch leer, nicht unter dem Regal stehen. Danach Wandschrauben, Dübel und die Fugen zwischen Boden und Seitenteilen prüfen.
- **Abnehmen der Leiste:** Immer zuerst die Rundstange herausnehmen, der Pfosten am linken Halter greift hinter sie.
- **Schwächster Punkt:** Zieht jemand mit gut 21 kg an der Unterkante eines Halters nach vorn, bleibt rechnerisch nur Faktor 1,9 (Ziel 3). Ein schlecht gedruckter Halter könnte schon bei etwa 13 kg brechen.
- **Kleine Schrauben** und Stiftkappen sind verschluckbar, außer Reichweite aufheben.
- Alle Kanten und Zähne nach dem Druck glatt schleifen. Teile mit Rissen sofort ersetzen.

## Maße

Am Regal gemessen: Innenbreite 665 mm, Rundstange Ø 25 mm, Rückwand bis Stange 54 mm, Bodenkante vorn 18,8 mm hoch und 17,5–17,85 mm breit, Vertiefung 42 mm breit und 9,7 mm tief, Wand bis Vorderkante 79 mm.
Nur aus Fotos: siehe „Vor Platte 2 und 5 nachmessen“.
