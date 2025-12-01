@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║         AI Desktop Assistant - Build Release                 ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Sprawdź czy Node.js jest zainstalowany
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [BŁĄD] Node.js nie jest zainstalowany!
    echo Pobierz z: https://nodejs.org/
    pause
    exit /b 1
)

:: Sprawdź czy npm jest zainstalowany
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [BŁĄD] npm nie jest zainstalowany!
    pause
    exit /b 1
)

echo [INFO] Node.js version:
node --version
echo [INFO] npm version:
npm --version
echo.

:: Przejdź do katalogu skryptu
cd /d "%~dp0"

:: Sprawdź czy node_modules istnieje
if not exist "node_modules" (
    echo [1/4] Instalowanie zależności...
    call npm install
    if %errorlevel% neq 0 (
        echo [BŁĄD] npm install nie powiodło się!
        pause
        exit /b 1
    )
) else (
    echo [1/4] Zależności już zainstalowane, pomijam...
)

echo.
echo [2/4] Budowanie frontendu...
call npm run build
if %errorlevel% neq 0 (
    echo [BŁĄD] Build frontendu nie powiodło się!
    pause
    exit /b 1
)

echo.
echo [3/4] Budowanie dystrybucji Windows...
call npm run build:win
if %errorlevel% neq 0 (
    echo [BŁĄD] Build Windows nie powiodło się!
    pause
    exit /b 1
)

echo.
echo [4/4] Budowanie dystrybucji macOS...
echo [UWAGA] Build macOS na Windows może mieć ograniczenia.
echo         Dla pełnej kompatybilności, zbuduj na Mac.
call npm run build:mac
if %errorlevel% neq 0 (
    echo [OSTRZEŻENIE] Build macOS nie powiodło się.
    echo               To jest normalne na Windows - DMG wymaga macOS.
    echo               Użyj Mac do budowania wersji macOS.
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    BUILD ZAKOŃCZONY                          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo Pliki dystrybucyjne znajdują się w folderze: release\
echo.

:: Wyświetl pliki w folderze release
if exist "release" (
    echo Utworzone pliki:
    echo ─────────────────────────────────────────────────────────────
    dir /b "release\*.exe" 2>nul
    dir /b "release\*.dmg" 2>nul
    dir /b "release\*.zip" 2>nul
    echo ─────────────────────────────────────────────────────────────
)

echo.
echo Naciśnij dowolny klawisz, aby otworzyć folder release...
pause >nul
start "" "release"
