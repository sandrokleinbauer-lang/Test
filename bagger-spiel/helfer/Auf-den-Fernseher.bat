@echo off
title Bagger-Abenteuer auf den Fernseher bringen
cd /d "%~dp0"
set "SELBST=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:SELBST); & ([ScriptBlock]::Create($t.Substring($t.LastIndexOf('#PS'+'#')+4)))"
echo.
pause
exit /b
#PS#
# Stellt Bagger-Abenteuer.apk im Heimnetz bereit, bis das Fenster geschlossen wird.
param([string]$Datei = '', [int]$Port = 8080)
$ErrorActionPreference = 'Stop'
if (-not $Datei) { $Datei = Join-Path (Get-Location) 'Bagger-Abenteuer.apk' }
if (-not (Test-Path -LiteralPath $Datei)) { Write-Host ''; Write-Host '  Bagger-Abenteuer.apk fehlt. Bitte zuerst die ZIP-Datei entpacken (Rechtsklick, "Alle extrahieren") und dann diese Datei im neuen Ordner starten.' -ForegroundColor Red; exit 1 }
$daten = [IO.File]::ReadAllBytes($Datei)
$seite = $null; $h = Join-Path (Split-Path -Parent $Datei) 'Bagger-Abenteuer.html'; if (Test-Path -LiteralPath $h) { $seite = [IO.File]::ReadAllBytes($h) }
$srv = $null
foreach ($p in $Port..($Port + 9)) { try { $srv = New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Any), $p; $srv.Start(); $Port = $p; break } catch { $srv = $null } }
if (-not $srv) { Write-Host '  Kein freier Anschluss gefunden.' -ForegroundColor Red; exit 1 }
# Adresse des Netzwerks ermitteln, ueber das der PC nach draussen geht (es wird nichts gesendet)
$ip = '127.0.0.1'
try { $u = New-Object Net.Sockets.UdpClient; $u.Connect('192.0.2.1', 9); $ip = $u.Client.LocalEndPoint.Address.ToString(); $u.Close() } catch { }
Write-Host ''
Write-Host '  Auf dem Fernseher in der App "Downloader" diese Adresse eingeben:' -ForegroundColor Yellow
Write-Host ''
Write-Host "      ${ip}:$Port" -ForegroundColor Green
Write-Host ''
try { $andere = @([Net.Dns]::GetHostAddresses([Net.Dns]::GetHostName()) | Where-Object { $_.AddressFamily -eq 'InterNetwork' } | ForEach-Object { $_.ToString() } | Where-Object { $_ -ne $ip -and $_ -notlike '127.*' -and $_ -notlike '169.254.*' }) } catch { $andere = @() }
if ($andere.Count) { Write-Host ('  Klappt das nicht (z. B. wegen VPN), stattdessen: ' + (($andere | ForEach-Object { "${_}:$Port" }) -join '  oder  ')); Write-Host '' }
if ($seite) { Write-Host "  Ohne Installation, im Browser des Fernsehers:  ${ip}:$Port/spiel"; Write-Host '' }
Write-Host '  Fragt Windows nach der Firewall: "Zugriff zulassen" (privates Netzwerk).'
Write-Host '  Dieses Fenster offen lassen, bis das Spiel installiert ist.'
Write-Host ''
$enc = [Text.Encoding]::ASCII
while ($true) {
  $c = $srv.AcceptTcpClient()
  try {
    $c.ReceiveTimeout = 5000; $c.SendTimeout = 60000
    $s = $c.GetStream(); $buf = New-Object byte[] 4096; $kopf = ''
    while (-not $kopf.Contains("`r`n`r`n") -and $kopf.Length -lt 16384) { $n = $s.Read($buf, 0, $buf.Length); if ($n -le 0) { break }; $kopf += $enc.GetString($buf, 0, $n) }
    if ($kopf -match '^(GET|HEAD) (\S+)') {
      $nur = $Matches[1] -eq 'HEAD'
      if ($Matches[2] -eq '/favicon.ico') { $r = $enc.GetBytes("HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"); $s.Write($r, 0, $r.Length) }
      elseif ($seite -and $Matches[2] -like '/spiel*') {
        $r = $enc.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: text/html; charset=utf-8`r`nContent-Length: $($seite.Length)`r`nConnection: close`r`n`r`n")
        $s.Write($r, 0, $r.Length); if (-not $nur) { $s.Write($seite, 0, $seite.Length) }
      }
      else {
        $r = $enc.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: application/vnd.android.package-archive`r`nContent-Disposition: attachment; filename=`"Bagger-Abenteuer.apk`"`r`nContent-Length: $($daten.Length)`r`nConnection: close`r`n`r`n")
        $s.Write($r, 0, $r.Length)
        if (-not $nur) { $s.Write($daten, 0, $daten.Length); Write-Host ('  ' + (Get-Date -Format 'HH:mm:ss') + '  Spiel uebertragen.') -ForegroundColor Green }
      }
      $s.Flush()
    }
  } catch { } finally { $c.Close() }
}
