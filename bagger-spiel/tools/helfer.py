"""Baut helfer/Auf-den-Fernseher.bat aus helfer/server.ps1 (eine Datei, per Doppelklick startbar)."""
import pathlib
H = pathlib.Path(__file__).resolve().parent.parent / 'helfer'
ps = (H / 'server.ps1').read_text(encoding='ascii')
bat = '''@echo off
title Bagger-Abenteuer auf den Fernseher bringen
cd /d "%~dp0"
set "SELBST=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:SELBST); & ([ScriptBlock]::Create($t.Substring($t.LastIndexOf('#PS'+'#')+4)))"
echo.
pause
exit /b
#PS#
'''
assert '#PS#' not in ps
(H / 'Auf-den-Fernseher.bat').write_bytes((bat + ps).replace('\n', '\r\n').encode('ascii'))
