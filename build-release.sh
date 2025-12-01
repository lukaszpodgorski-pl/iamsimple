#!/bin/bash

set -e

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║         AI Desktop Assistant - Build Release                 ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Kolory
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Sprawdź czy Node.js jest zainstalowany
if ! command -v node &> /dev/null; then
    echo -e "${RED}[BŁĄD] Node.js nie jest zainstalowany!${NC}"
    echo "Zainstaluj przez: brew install node"
    exit 1
fi

# Sprawdź czy npm jest zainstalowany
if ! command -v npm &> /dev/null; then
    echo -e "${RED}[BŁĄD] npm nie jest zainstalowany!${NC}"
    exit 1
fi

echo "[INFO] Node.js version: $(node --version)"
echo "[INFO] npm version: $(npm --version)"
echo ""

# Przejdź do katalogu skryptu
cd "$(dirname "$0")"

# Sprawdź czy node_modules istnieje
if [ ! -d "node_modules" ]; then
    echo "[1/4] Instalowanie zależności..."
    npm install
else
    echo "[1/4] Zależności już zainstalowane, pomijam..."
fi

echo ""
echo "[2/4] Budowanie frontendu..."
npm run build

echo ""
echo "[3/4] Budowanie dystrybucji macOS..."
npm run build:mac

echo ""
echo "[4/4] Budowanie dystrybucji Windows..."
echo -e "${YELLOW}[UWAGA] Build Windows na macOS może mieć ograniczenia.${NC}"
npm run build:win || {
    echo -e "${YELLOW}[OSTRZEŻENIE] Build Windows nie powiodło się.${NC}"
    echo "              Użyj Windows do budowania wersji Windows."
}

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    BUILD ZAKOŃCZONY                          ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "Pliki dystrybucyjne znajdują się w folderze: release/"
echo ""

# Wyświetl pliki w folderze release
if [ -d "release" ]; then
    echo "Utworzone pliki:"
    echo "─────────────────────────────────────────────────────────────"
    ls -lh release/*.exe 2>/dev/null || true
    ls -lh release/*.dmg 2>/dev/null || true
    ls -lh release/*.zip 2>/dev/null || true
    echo "─────────────────────────────────────────────────────────────"
fi

echo ""
echo -e "${GREEN}Gotowe!${NC} Otwórz folder release/ aby zobaczyć pliki."

# Na macOS otwórz folder
if [[ "$OSTYPE" == "darwin"* ]]; then
    open release/
fi
