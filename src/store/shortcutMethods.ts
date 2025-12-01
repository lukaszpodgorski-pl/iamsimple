import { KeyboardShortcut, ShortcutSettings } from '../types/shortcuts'
import { perfMonitor } from '../utils/performance'

export const createShortcutMethods = (get: any, set: any, saveSettings: any) => ({
  updateShortcut: (id: string, updates: Partial<KeyboardShortcut>) => {
    const shortcutSettings = {
      ...get().shortcutSettings,
      shortcuts: get().shortcutSettings.shortcuts.map((s: KeyboardShortcut) =>
        s.id === id ? { ...s, ...updates } : s
      )
    }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', `Updated shortcut: ${id}`)
  },

  resetShortcut: (id: string) => {
    const shortcutSettings = {
      ...get().shortcutSettings,
      shortcuts: get().shortcutSettings.shortcuts.map((s: KeyboardShortcut) => {
        if (s.id === id) {
          return { ...s, currentKey: s.defaultKey }
        }
        return s
      })
    }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', `Reset shortcut: ${id}`)
  },

  resetAllShortcuts: () => {
    const shortcutSettings = {
      ...get().shortcutSettings,
      shortcuts: get().shortcutSettings.shortcuts.map((s: KeyboardShortcut) => ({
        ...s,
        currentKey: s.defaultKey
      }))
    }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', 'Reset all shortcuts to defaults')
  },

  setAnimationsEnabled: (enabled: boolean) => {
    const shortcutSettings = {
      ...get().shortcutSettings,
      enableAnimations: enabled
    }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', `Animations ${enabled ? 'enabled' : 'disabled'}`)
  },

  setAnimationDuration: (duration: number) => {
    const shortcutSettings = {
      ...get().shortcutSettings,
      animationDuration: duration
    }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', `Animation duration set to ${duration}ms`)
  },

  updateShortcutSettings: (settings: Partial<ShortcutSettings>) => {
    const shortcutSettings = { ...get().shortcutSettings, ...settings }
    saveSettings({ shortcutSettings })
    set({ shortcutSettings })
    perfMonitor.logStateChange('SettingsStore', 'Shortcut settings updated')
  }
})