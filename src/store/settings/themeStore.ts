import { create } from 'zustand'
import { ColorScheme, DEFAULT_LIGHT_SCHEME, DEFAULT_DARK_SCHEME } from '../../types/colorScheme'
import { perfMonitor } from '../../utils/performance'

// Load/save helpers
const loadSettings = () => {
  try {
    const saved = localStorage.getItem('themeSettings')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('[ThemeStore] Error loading settings:', error)
  }
  return {
    theme: 'system' as const,
    fontSize: 'medium' as const,
    backdropBlurEnabled: true,
    customColorSchemes: [],
    activeColorSchemeLight: 'Light',
    activeColorSchemeDark: 'Dark'
  }
}

const saveSettings = (settings: Partial<ThemeSettings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('themeSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[ThemeStore] Error saving settings:', error)
  }
}

interface ThemeSettings {
  theme: 'dark' | 'light' | 'system'
  fontSize: 'small' | 'medium' | 'large'
  backdropBlurEnabled: boolean
  customColorSchemes: ColorScheme[]
  activeColorSchemeLight: string
  activeColorSchemeDark: string
}

interface ThemeState extends ThemeSettings {
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  setFontSize: (size: 'small' | 'medium' | 'large') => void
  setBackdropBlurEnabled: (enabled: boolean) => void

  // Color scheme management
  addCustomColorScheme: (scheme: ColorScheme) => void
  updateCustomColorScheme: (name: string, scheme: ColorScheme) => void
  deleteCustomColorScheme: (name: string) => void
  setActiveColorSchemeLight: (name: string) => void
  setActiveColorSchemeDark: (name: string) => void
  getActiveColorScheme: (mode: 'light' | 'dark') => ColorScheme
  exportColorSchemes: () => string
  importColorSchemes: (json: string) => boolean
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  ...loadSettings(),

  setTheme: (theme) => {
    console.log('[ThemeStore] Setting theme to:', theme)
    saveSettings({ theme })
    set({ theme })

    // Apply theme immediately to DOM
    const root = document.documentElement
    console.log('[ThemeStore] Current classes before:', root.className)

    if (theme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (systemPrefersDark) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    } else if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    console.log('[ThemeStore] Current classes after:', root.className)
    perfMonitor.logStateChange('ThemeStore', `Theme changed to ${theme}`)
  },

  setFontSize: (fontSize) => {
    saveSettings({ fontSize })
    set({ fontSize })
    perfMonitor.logStateChange('ThemeStore', `Font size changed to ${fontSize}`)
  },

  setBackdropBlurEnabled: (backdropBlurEnabled) => {
    saveSettings({ backdropBlurEnabled })
    set({ backdropBlurEnabled })
    perfMonitor.logStateChange('ThemeStore', `Backdrop blur ${backdropBlurEnabled ? 'enabled' : 'disabled'}`)
  },

  addCustomColorScheme: (scheme) => {
    const customColorSchemes = [...get().customColorSchemes, scheme]
    saveSettings({ customColorSchemes })
    set({ customColorSchemes })
    perfMonitor.logStateChange('ThemeStore', `Added custom color scheme: ${scheme.name}`)
  },

  updateCustomColorScheme: (name, scheme) => {
    const customColorSchemes = get().customColorSchemes.map(s =>
      s.name === name ? scheme : s
    )
    saveSettings({ customColorSchemes })
    set({ customColorSchemes })
    perfMonitor.logStateChange('ThemeStore', `Updated custom color scheme: ${name}`)
  },

  deleteCustomColorScheme: (name) => {
    const customColorSchemes = get().customColorSchemes.filter(s => s.name !== name)
    saveSettings({ customColorSchemes })
    set({ customColorSchemes })

    // If deleted scheme was active, reset to default
    if (get().activeColorSchemeLight === name) {
      get().setActiveColorSchemeLight('Light')
    }
    if (get().activeColorSchemeDark === name) {
      get().setActiveColorSchemeDark('Dark')
    }

    perfMonitor.logStateChange('ThemeStore', `Deleted custom color scheme: ${name}`)
  },

  setActiveColorSchemeLight: (name) => {
    saveSettings({ activeColorSchemeLight: name })
    set({ activeColorSchemeLight: name })
    perfMonitor.logStateChange('ThemeStore', `Active light color scheme set to: ${name}`)
  },

  setActiveColorSchemeDark: (name) => {
    saveSettings({ activeColorSchemeDark: name })
    set({ activeColorSchemeDark: name })
    perfMonitor.logStateChange('ThemeStore', `Active dark color scheme set to: ${name}`)
  },

  getActiveColorScheme: (mode) => {
    const state = get()
    const schemeName = mode === 'light' ? state.activeColorSchemeLight : state.activeColorSchemeDark

    // Check if it's a default scheme
    if (schemeName === 'Light') return DEFAULT_LIGHT_SCHEME
    if (schemeName === 'Dark') return DEFAULT_DARK_SCHEME

    // Check custom schemes
    const customScheme = state.customColorSchemes.find(s => s.name === schemeName)
    if (customScheme) return customScheme

    // Fallback to default
    return mode === 'light' ? DEFAULT_LIGHT_SCHEME : DEFAULT_DARK_SCHEME
  },

  exportColorSchemes: () => {
    const state = get()
    const data = {
      customColorSchemes: state.customColorSchemes,
      activeColorSchemeLight: state.activeColorSchemeLight,
      activeColorSchemeDark: state.activeColorSchemeDark,
    }
    return JSON.stringify(data, null, 2)
  },

  importColorSchemes: (json) => {
    try {
      const data = JSON.parse(json)

      if (!data.customColorSchemes || !Array.isArray(data.customColorSchemes)) {
        return false
      }

      // Validate structure
      for (const scheme of data.customColorSchemes) {
        if (!scheme.name || !scheme.colors || typeof scheme.isCustom !== 'boolean') {
          return false
        }
      }

      const customColorSchemes = data.customColorSchemes
      const activeColorSchemeLight = data.activeColorSchemeLight || get().activeColorSchemeLight
      const activeColorSchemeDark = data.activeColorSchemeDark || get().activeColorSchemeDark

      saveSettings({ customColorSchemes, activeColorSchemeLight, activeColorSchemeDark })
      set({ customColorSchemes, activeColorSchemeLight, activeColorSchemeDark })

      perfMonitor.logStateChange('ThemeStore', `Imported ${customColorSchemes.length} color schemes`)
      return true
    } catch (error) {
      console.error('[ThemeStore] Error importing color schemes:', error)
      return false
    }
  }
}))
