@echo off
echo.
echo ================================================
echo   IAmSimple - AI Desktop Assistant
echo ================================================
echo.
echo Starting application with tray icon...
echo.

REM Kill any existing processes on ports 5173-5175
for /L %%p in (5173,1,5175) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%p') do (
        taskkill /F /PID %%a 2>nul
    )
)

echo Cleaned up any existing processes
echo.

REM Start the application
npm run dev

pause
