import { create } from 'zustand'
import { SoundSettings, SoundEvent, DEFAULT_SOUND_SETTINGS } from '../../types/soundSettings'
import { soundService } from '../../services/soundService'
import { perfMonitor } from '../../utils/performance'

// Load/save helpers
const loadSettings = (): SoundSettings => {
  try {
    const saved = localStorage.getItem('soundSettings')
    if (saved) {
      return { ...DEFAULT_SOUND_SETTINGS, ...JSON.parse(saved) }
    }
  } catch (error) {
    console.error('[SoundStore] Error loading settings:', error)
  }
  return DEFAULT_SOUND_SETTINGS
}

const saveSettings = (settings: Partial<SoundSettings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('soundSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[SoundStore] Error saving settings:', error)
  }
}

interface SoundState {
  soundSettings: SoundSettings

  setSoundEnabled: (enabled: boolean) => void
  setSoundVolume: (volume: number) => void
  setEventSoundEnabled: (event: SoundEvent, enabled: boolean) => void
  setEventSoundFile: (event: SoundEvent, soundFile: string) => void
  setNotificationsEnabled: (enabled: boolean) => void
  updateSoundSettings: (settings: Partial<SoundSettings>) => void
  testPlaySound: (soundFile: string) => Promise<void>
}

export const useSoundStore = create<SoundState>((set, get) => ({
  soundSettings: loadSettings(),

  setSoundEnabled: (enabled) => {
    const soundSettings = { ...get().soundSettings, enabled }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', `Sound ${enabled ? 'enabled' : 'disabled'}`)
  },

  setSoundVolume: (volume) => {
    const soundSettings = { ...get().soundSettings, volume }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', `Sound volume set to ${volume}`)
  },

  setEventSoundEnabled: (event, enabled) => {
    const soundSettings = {
      ...get().soundSettings,
      eventSounds: {
        ...get().soundSettings.eventSounds,
        [event]: {
          ...get().soundSettings.eventSounds[event],
          enabled
        }
      }
    }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', `Sound for ${event} ${enabled ? 'enabled' : 'disabled'}`)
  },

  setEventSoundFile: (event, soundFile) => {
    const soundSettings = {
      ...get().soundSettings,
      eventSounds: {
        ...get().soundSettings.eventSounds,
        [event]: {
          ...get().soundSettings.eventSounds[event],
          soundFile
        }
      }
    }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', `Sound file for ${event} changed to ${soundFile}`)
  },

  setNotificationsEnabled: (enabled) => {
    const soundSettings = { ...get().soundSettings, notificationsEnabled: enabled }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', `Notifications ${enabled ? 'enabled' : 'disabled'}`)
  },

  updateSoundSettings: (settings) => {
    const soundSettings = { ...get().soundSettings, ...settings }
    saveSettings(soundSettings)
    set({ soundSettings })
    soundService.updateSettings(soundSettings)
    perfMonitor.logStateChange('SoundStore', 'Sound settings updated')
  },

  testPlaySound: async (soundFile) => {
    const volume = get().soundSettings.volume
    await soundService.testPlaySound(soundFile, volume)
  }
}))
