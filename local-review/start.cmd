@echo off
setlocal
cd /d "%~dp0"
if not exist "%LOCALAPPDATA%\MariaViVi\preview\node_modules\playwright-core\package.json" (
  call npm install --prefix "%LOCALAPPDATA%\MariaViVi\preview" --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
  if errorlevel 1 goto failed
)
node preview.cjs
if not errorlevel 1 exit /b
:failed
pause
