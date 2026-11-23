@echo off
echo ========================================================
echo  Ethiopian Technology Authority (ETA) Platform
echo ========================================================
echo.
echo NOTE: Due to Windows MAX_PATH limits, the project runs
echo       from C:\eta\ where packages are fully installed.
echo.
echo Starting Backend  (port 4000) ...
start "ETA Backend"  cmd /k "cd /d C:\eta\backend  && node src/server.js"
echo.
echo Starting Frontend (port 5173) ...
start "ETA Frontend" cmd /k "cd /d C:\eta\frontend && npx vite --host"
echo.
echo ========================================================
echo  Frontend : http://localhost:5173
echo  Backend  : http://localhost:4000
echo  API Docs : http://localhost:4000/api/docs
echo ========================================================
echo.
pause
