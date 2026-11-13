@echo off
title EVHAM // Siber ve Kesinti Istihbarat Terminali
echo ========================================================
echo   EVHAM // CYBER THREAT & OUTAGE INTELLIGENCE TERMINAL
echo ========================================================
echo.
echo Sunucu ve Modern Arayuz Baslatiliyor...
echo.
echo Tarayici aciliyor: http://localhost:5000
start http://localhost:5000
echo.

node server/index.js

pause
