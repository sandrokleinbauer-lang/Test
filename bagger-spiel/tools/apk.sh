#!/bin/bash
# Baut dist/Bagger-Abenteuer.apk ohne Gradle (aapt, javac, dx, apksigner aus den Ubuntu-Paketen).
# Der Schluessel liegt in android/schluessel.jks. Fuer Updates denselben behalten.
set -e; cd "$(dirname "$0")/.."; B=$(mktemp -d); J=/usr/lib/android-sdk/platforms/android-23/android.jar; unset JAVA_TOOL_OPTIONS
mkdir -p $B/assets $B/cls; cp -r dist/web $B/assets/web
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $B/cls $(find android/src -name '*.java') 2>&1 | grep -v -i warn || true
dalvik-exchange --dex --min-sdk-version=21 --output=$B/classes.dex $B/cls
aapt package -f -M android/AndroidManifest.xml -S android/res -I $J -A $B/assets -0 webp -0 mp3 -0 wav -0 woff2 -F $B/a.apk
(cd $B && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 $B/a.apk $B/b.apk
[ -f android/schluessel.jks ] || keytool -genkeypair -keystore android/schluessel.jks -storepass bagger123 -keypass bagger123 -alias bagger -keyalg RSA -keysize 2048 -validity 14000 -dname "CN=Bagger-Abenteuer" 2>/dev/null
apksigner sign --ks android/schluessel.jks --ks-pass pass:bagger123 --min-sdk-version 21 --out dist/Bagger-Abenteuer.apk $B/b.apk
rm -rf $B dist/*.idsig; apksigner verify --verbose --min-sdk-version 21 dist/Bagger-Abenteuer.apk | head -5; ls -la dist/Bagger-Abenteuer.apk
