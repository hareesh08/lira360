@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem ---------------------------------------------------------------------------
rem Lira360 web UI preview launcher (double-click friendly).
rem
rem   1. Frees the dev port: anything already listening there is killed, so a
rem      stale Vite process never silently moves the preview to another port.
rem   2. Starts Vite from the repository root (vite.config.ts serves web/).
rem   3. Waits for the server to accept connections, then opens the browser.
rem
rem Usage:  preview.bat            (port 5173)
rem         preview.bat 5180       (custom port)
rem Closing the "Lira360 preview" console window stops the dev server.
rem ---------------------------------------------------------------------------

set "PORT=5173"
if not "%~1"=="" set "PORT=%~1"
set "URL=http://localhost:%PORT%/"

for %%I in ("%~dp0..") do set "ROOT=%%~fI"

echo.
echo   Lira360 UI preview
echo   root : %ROOT%
echo   url  : %URL%
echo.

if not exist "%ROOT%\node_modules\vite\bin\vite.js" (
  echo   [preview] Dependencies are missing.
  echo   [preview] Run "npm install" in %ROOT% first.
  goto :fail
)

call :killPort %PORT%

pushd "%ROOT%"
start "Lira360 preview :%PORT%" cmd /c "npm.cmd run web -- --port %PORT% --strictPort"
popd

call :waitFor %PORT% 60
if errorlevel 1 (
  echo   [preview] No server answered on %URL%
  echo   [preview] Look at the "Lira360 preview" window for the Vite error.
  goto :fail
)

echo   [preview] Ready. Opening %URL%
start "" "%URL%"
exit /b 0

:fail
echo.
pause
exit /b 1

rem ---------------------------------------------------------------------------
rem :killPort <port> - stop whatever process is listening on the port.
rem ---------------------------------------------------------------------------
:killPort
set "TARGET_PORT=%~1"
set "HOLDER_PID="
for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort %TARGET_PORT% -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess"`) do set "HOLDER_PID=%%P"

if not defined HOLDER_PID (
  echo   [preview] Port %TARGET_PORT% is free.
  exit /b 0
)

echo   [preview] Port %TARGET_PORT% is busy - stopping PID %HOLDER_PID% ...
taskkill /F /T /PID %HOLDER_PID% >nul 2>&1

rem Wait (up to ~10s) for the OS to release the socket.
for /l %%K in (1,1,10) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Get-NetTCPConnection -LocalPort %TARGET_PORT% -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }" >nul 2>&1 && exit /b 0
  ping -n 2 127.0.0.1 >nul 2>&1
)

echo   [preview] Warning: port %TARGET_PORT% still looks busy.
exit /b 0

rem ---------------------------------------------------------------------------
rem :waitFor <port> <tries> - poll the port until it accepts TCP connections.
rem ---------------------------------------------------------------------------
:waitFor
set "WAIT_PORT=%~1"
set "WAIT_TRIES=%~2"
if not defined WAIT_TRIES set "WAIT_TRIES=60"
echo   [preview] Waiting for Vite on port %WAIT_PORT% ...

for /l %%K in (1,1,%WAIT_TRIES%) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $c = New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1', %WAIT_PORT%); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1 && exit /b 0
  ping -n 2 127.0.0.1 >nul 2>&1
)

exit /b 1
