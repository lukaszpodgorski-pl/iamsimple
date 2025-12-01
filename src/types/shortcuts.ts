export interface KeyboardShortcut {
  id: string
  name: string
  description: string
  defaultKey: string
  currentKey: string
  enabled: boolean
  category: 'window' | 'clipboard' | 'skills'
}

export interface ShortcutSettings {
  shortcuts: KeyboardShortcut[]
  enableAnimations: boolean
  animationDuration: number // in milliseconds
}

export const DEFAULT_SHORTCUTS: KeyboardShortcut[] = [
  {
    id: 'toggle-window',
    name: 'Show/Hide Window',
    description: 'Toggle application window visibility from tray',
    defaultKey: 'CommandOrControl+Space',
    currentKey: 'CommandOrControl+Space',
    enabled: true,
    category: 'window'
  },
  {
    id: 'hide-to-tray',
    name: 'Hide to Tray',
    description: 'Hide application to system tray',
    defaultKey: 'Escape',
    currentKey: 'Escape',
    enabled: true,
    category: 'window'
  },
  {
    id: 'paste-clipboard',
    name: 'Paste from Clipboard',
    description: 'Paste clipboard content into chat input',
    defaultKey: 'CommandOrControl+Shift+V',
    currentKey: 'CommandOrControl+Shift+V',
    enabled: true,
    category: 'clipboard'
  },
  {
    id: 'translate',
    name: 'Translate Text',
    description: 'Translate selected text to English',
    defaultKey: 'CommandOrControl+Shift+T',
    currentKey: 'CommandOrControl+Shift+T',
    enabled: true,
    category: 'skills'
  },
  {
    id: 'summarize',
    name: 'Summarize Text',
    description: 'Summarize selected text',
    defaultKey: 'CommandOrControl+Shift+S',
    currentKey: 'CommandOrControl+Shift+S',
    enabled: true,
    category: 'skills'
  },
  {
    id: 'fix-grammar',
    name: 'Fix Grammar',
    description: 'Fix grammar in selected text',
    defaultKey: 'CommandOrControl+Shift+G',
    currentKey: 'CommandOrControl+Shift+G',
    enabled: true,
    category: 'skills'
  }
]

export const DEFAULT_SHORTCUT_SETTINGS: ShortcutSettings = {
  shortcuts: DEFAULT_SHORTCUTS,
  enableAnimations: true,
  animationDuration: 200
}