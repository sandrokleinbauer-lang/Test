# Bagger-Abenteuer

Kleines Jump-and-Run für den Fernseher: 4 Welten, 12 Level, je 3 Sterne, Modus „Leicht" (Ein-Knopf-Spiel ohne Verlieren) und „Normal". Läuft als Android-TV-App (Fire TV mit Fire OS, Android/Google TV) und in jedem modernen Browser. Installation und Steuerung stehen in [helfer/LIESMICH.txt](helfer/LIESMICH.txt).

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `src/` | Das Spiel (HTML, CSS, JavaScript ohne Bibliotheken). `levels.js` Level, `world.js` Spielregeln, `render.js`/`gfx.js` Grafik |
| `android/` | TV-Hülle: WebView, die Fernbedienung und Gamepad weiterreicht |
| `art/` | Erzeugt Grafik (Blender als Python-Modul), Figur-Rig, Musik und Geräusche |
| `helfer/` | Windows-Helfer, der die App im Heimnetz für den „Downloader" bereitstellt |
| `tools/` | Bauen und Testen |

Die Bilder der Spielfigur, alles daraus Gebaute (`dist/`, `privat/`) und der Signaturschlüssel sind **absichtlich nicht im Repository**. Sie liegen in der Projekt-Sicherung (ZIP). Zum Weiterarbeiten deren Inhalt über diesen Ordner entpacken.

## Bauen

```sh
python tools/build.py privat/tex privat/aud privat/fonts privat/rnd   # dist/web + Einzeldatei
bash tools/apk.sh                                                     # dist/Bagger-Abenteuer.apk
python tools/helfer.py                                                # helfer/Auf-den-Fernseher.bat
```

`apk.sh` braucht unter Ubuntu `aapt apksigner zipalign dalvik-exchange libandroid-23-java` und ein JDK. Updates müssen mit demselben `android/schluessel.jks` signiert sein, sonst muss die App vorher deinstalliert werden. Bei neuen Versionen `versionCode` im Manifest erhöhen.

## Testen

```sh
node tools/bot.js                    # spielt alle Level in beiden Modi durch
node tools/sterne.js                 # ist jeder Stern erreichbar?
node tools/durchlauf.js 0 1 2        # Level komplett im echten Browser
node tools/tvtest.js <ausgabeordner> # Fernbedienung, Menüs, Bewegungs-Filmstreifen
```

Schriften: Titan One und Fredoka (SIL Open Font License). Musik: eigene Melodien und gemeinfreie Kinderlieder.
