import { useEffect } from 'react'
import { useSettingsStore } from '../store/settingsStore'

const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}`
    : '0 0 0'
}

export const useTheme = () => {
  const theme = useSettingsStore((state) => state.theme)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const getActiveColorScheme = useSettingsStore((state) => state.getActiveColorScheme)

  const applyColorScheme = (mode: 'light' | 'dark') => {
    const scheme = getActiveColorScheme(mode)
    const root = document.documentElement

    // Apply all colors from the scheme
    root.style.setProperty('--bg-primary', `rgb(${hexToRgb(scheme.colors.bgPrimary)})`)
    root.style.setProperty('--bg-secondary', `rgb(${hexToRgb(scheme.colors.bgSecondary)})`)
    root.style.setProperty('--bg-tertiary', `rgb(${hexToRgb(scheme.colors.bgTertiary)})`)
    root.style.setProperty('--bg-hover', `rgb(${hexToRgb(scheme.colors.bgHover)})`)
    root.style.setProperty('--bg-active', `rgb(${hexToRgb(scheme.colors.bgActive)})`)

    root.style.setProperty('--text-primary', `rgb(${hexToRgb(scheme.colors.textPrimary)})`)
    root.style.setProperty('--text-secondary', `rgb(${hexToRgb(scheme.colors.textSecondary)})`)
    root.style.setProperty('--text-tertiary', `rgb(${hexToRgb(scheme.colors.textTertiary)})`)
    root.style.setProperty('--text-muted', `rgb(${hexToRgb(scheme.colors.textMuted)})`)

    root.style.setProperty('--border-primary', `rgb(${hexToRgb(scheme.colors.borderPrimary)})`)
    root.style.setProperty('--border-secondary', `rgb(${hexToRgb(scheme.colors.borderSecondary)})`)
    root.style.setProperty('--border-tertiary', `rgb(${hexToRgb(scheme.colors.borderTertiary)})`)

    root.style.setProperty('--input-bg', `rgb(${hexToRgb(scheme.colors.inputBg)})`)
    root.style.setProperty('--input-border', `rgb(${hexToRgb(scheme.colors.inputBorder)})`)
    root.style.setProperty('--input-text', `rgb(${hexToRgb(scheme.colors.inputText)})`)
    root.style.setProperty('--input-placeholder', `rgb(${hexToRgb(scheme.colors.inputPlaceholder)})`)

    root.style.setProperty('--dropdown-bg', `rgb(${hexToRgb(scheme.colors.dropdownBg)})`)
    root.style.setProperty('--dropdown-hover', `rgb(${hexToRgb(scheme.colors.dropdownHover)})`)
    root.style.setProperty('--dropdown-active', `rgb(${hexToRgb(scheme.colors.dropdownActive)})`)

    root.style.setProperty('--card-bg', `rgb(${hexToRgb(scheme.colors.cardBg)})`)
    root.style.setProperty('--card-border', `rgb(${hexToRgb(scheme.colors.cardBorder)})`)

    root.style.setProperty('--accent-primary', `rgb(${hexToRgb(scheme.colors.accentPrimary)})`)
    root.style.setProperty('--accent-primary-hover', `rgb(${hexToRgb(scheme.colors.accentPrimaryHover)})`)
    root.style.setProperty('--accent-primary-light', `rgb(${hexToRgb(scheme.colors.accentPrimaryLight)})`)

    root.style.setProperty('--scrollbar-track', `rgb(${hexToRgb(scheme.colors.scrollbarTrack)})`)
    root.style.setProperty('--scrollbar-thumb', `rgb(${hexToRgb(scheme.colors.scrollbarThumb)})`)
    root.style.setProperty('--scrollbar-thumb-hover', `rgb(${hexToRgb(scheme.colors.scrollbarThumbHover)})`)

    root.style.setProperty('--code-bg', `rgb(${hexToRgb(scheme.colors.codeBg)})`)
    root.style.setProperty('--code-text', `rgb(${hexToRgb(scheme.colors.codeText)})`)
    root.style.setProperty('--code-border', `rgb(${hexToRgb(scheme.colors.codeBorder)})`)
  }

  const applyTheme = (selectedTheme: 'dark' | 'light' | 'system') => {
    const root = document.documentElement
    
    let isDark = false
    if (selectedTheme === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    } else {
      isDark = selectedTheme === 'dark'
    }

    if (isDark) {
      root.classList.add('dark')
      applyColorScheme('dark')
    } else {
      root.classList.remove('dark')
      applyColorScheme('light')
    }
  }

  useEffect(() => {
    applyTheme(theme)
    
    // Listen for system theme changes when in system mode
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = () => applyTheme('system')
      
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [theme])

  // Re-apply colors when color schemes change
  useEffect(() => {
    applyTheme(theme)
  }, [getActiveColorScheme])

  return { theme, setTheme, applyTheme }
}