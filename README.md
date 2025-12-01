<p align="center">
  <img src="public/icons/icon.png" alt="IAmSimple Logo" width="128" height="128">
</p>

<h1 align="center">IAmSimple</h1>

<p align="center">
  <strong>Prosty i elegancki asystent AI na Twój pulpit</strong><br>
  <em>Simple and elegant AI assistant for your desktop</em>
</p>

<p align="center">
  <a href="#-funkcje--features">Funkcje</a> •
  <a href="#-instalacja--installation">Instalacja</a> •
  <a href="#-użycie--usage">Użycie</a> •
  <a href="#-skróty-klawiszowe--keyboard-shortcuts">Skróty</a> •
  <a href="#-technologie--tech-stack">Technologie</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey.svg" alt="Platform">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
</p>

---

## 📸 Screenshots

<p align="center">
  <img src="public/screenshots/main.png" alt="Main Window" width="600">
</p>

<p align="center">
  <img src="public/screenshots/providers.png" alt="AI Providers" width="600">
</p>

---

## 🇵🇱 Polski

### O projekcie

**IAmSimple** to nowoczesny asystent AI działający jako aplikacja desktopowa. Zaprojektowany z myślą o prostocie i wydajności, pozwala na szybki dostęp do różnych modeli AI bezpośrednio z pulpitu.

### ✨ Funkcje

- **Wielu dostawców AI** - OpenAI (GPT-4, GPT-3.5), Anthropic (Claude), OpenRouter, Ollama (lokalne modele)
- **Globalne skróty klawiszowe** - Szybki dostęp z dowolnego miejsca w systemie
- **Zarządzanie konwersacjami** - Historia rozmów z możliwością wyszukiwania
- **Projekty i dokumenty** - Organizuj kontekst dla swoich rozmów
- **Asystenci** - Twórz własnych asystentów z unikalnymi instrukcjami
- **MCP (Model Context Protocol)** - Rozszerzaj możliwości przez zewnętrzne narzędzia
- **Tryb ciemny/jasny** - Dostosuj wygląd do swoich preferencji
- **Wielojęzyczność** - Polski i angielski interfejs
- **Bezpieczne przechowywanie** - Szyfrowane klucze API
- **Śledzenie tokenów** - Monitoruj zużycie API

### 🚀 Instalacja

```bash
# Klonuj repozytorium
git clone https://github.com/user/iamsimple.git
cd iamsimple

# Zainstaluj zależności
npm install

# Uruchom w trybie deweloperskim
npm run dev
```

### 📦 Budowanie

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Wszystkie platformy
npm run build:all
```

### ⌨️ Skróty klawiszowe

| Skrót | Akcja |
|-------|-------|
| `Ctrl+Space` | Pokaż/ukryj okno |
| `Escape` | Ukryj do zasobnika |
| `Ctrl+Shift+V` | Wklej ze schowka |
| `Ctrl+Shift+T` | Tłumacz zaznaczony tekst |
| `Ctrl+Shift+S` | Podsumuj zaznaczony tekst |
| `Ctrl+Shift+G` | Popraw gramatykę |

---

## 🇬🇧 English

### About

**IAmSimple** is a modern AI assistant running as a desktop application. Designed with simplicity and efficiency in mind, it provides quick access to various AI models directly from your desktop.

### ✨ Features

- **Multiple AI Providers** - OpenAI (GPT-4, GPT-3.5), Anthropic (Claude), OpenRouter, Ollama (local models)
- **Global Keyboard Shortcuts** - Quick access from anywhere in the system
- **Conversation Management** - Chat history with search functionality
- **Projects & Documents** - Organize context for your conversations
- **Assistants** - Create custom assistants with unique instructions
- **MCP (Model Context Protocol)** - Extend capabilities through external tools
- **Dark/Light Mode** - Customize appearance to your preferences
- **Multi-language** - English and Polish interface
- **Secure Storage** - Encrypted API keys
- **Token Tracking** - Monitor API usage

### 🚀 Installation

```bash
# Clone the repository
git clone https://github.com/user/iamsimple.git
cd iamsimple

# Install dependencies
npm install

# Run in development mode
npm run dev
```

### 📦 Building

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# All platforms
npm run build:all
```

### ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Space` | Show/hide window |
| `Escape` | Hide to tray |
| `Ctrl+Shift+V` | Paste from clipboard |
| `Ctrl+Shift+T` | Translate selected text |
| `Ctrl+Shift+S` | Summarize selected text |
| `Ctrl+Shift+G` | Fix grammar |

---

## 🛠️ Technologie / Tech Stack

| Kategoria | Technologia |
|-----------|-------------|
| Framework | Electron + React 19 + TypeScript |
| Stan / State | Zustand |
| Style / Styling | Tailwind CSS 4 |
| Budowanie / Build | Vite 7 |
| Testy / Testing | Vitest + Testing Library |
| Baza danych / Database | SQLite (better-sqlite3) |
| AI SDK | OpenAI, Anthropic, MCP SDK |

## 🧪 Testowanie / Testing

```bash
# Uruchom testy / Run tests
npm test

# Testy z pokryciem / Tests with coverage
npm run test:coverage

# Testy z UI / Tests with UI
npm run test:ui
```

## 🔒 Bezpieczeństwo / Security

```bash
# Sprawdź podatności / Check vulnerabilities
npm run security:check

# Audyt zależności / Audit dependencies
npm run security:audit
```

## 📝 Licencja / License

MIT © [Łukasz Podgórski](mailto:lukasz.podgorski@aitomate.pl)

---

<p align="center">
  Made with ❤️ in Poland
</p>
