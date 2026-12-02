@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem ONCE UPON AN ESCAPE v0.1.0 - standalone (Windows)
set PY=
where py >nul 2>nul && set PY=py -3
if "%PY%"=="" where python >nul 2>nul && set PY=python
if "%PY%"=="" (
  echo Python 3.10+ is required: https://www.python.org/downloads/
  pause
  exit /b 1
)
if not exist web\assets\index.json (
  echo Downloading CC0 3D assets from Poly Haven - first run only, a few minutes...
  %PY% scripts\fetch_assets.py
)
set ESCAPE_SESSION_PODS=0
set ESCAPE_LISTEN_PORT=8080
start "" http://localhost:8080/
%PY% -m server.main
pause
