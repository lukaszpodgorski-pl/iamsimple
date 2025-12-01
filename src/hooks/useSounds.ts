import { useEffect } from 'react'
import { useSettingsStore } from '../store/settingsStore'
import { soundService } from '../services/soundService'
import { SoundEvent } from '../types/soundSettings'

/**
 * Hook to easily play sounds and show notifications throughout the app
 */
export const useSounds = () => {
  const soundSettings = useSettingsStore((state) => state.soundSettings)

  // Initialize sound service when settings change
  useEffect(() => {
    soundService.updateSettings(soundSettings)
  }, [soundSettings])

  /**
   * Play a sound for a specific event
   */
  const playSound = async (event: SoundEvent) => {
    await soundService.playSound(event)
  }

  /**
   * Show a desktop notification
   */
  const showNotification = async (title: string, options?: NotificationOptions) => {
    await soundService.showNotification(title, options)
  }

  /**
   * Combined: Play sound and show notification
   */
  const notifyUser = async (
    event: SoundEvent,
    notificationTitle?: string,
    notificationOptions?: NotificationOptions
  ) => {
    // Play sound
    await playSound(event)
    
    // Show notification if title is provided
    if (notificationTitle) {
      await showNotification(notificationTitle, notificationOptions)
    }
  }

  return {
    playSound,
    showNotification,
    notifyUser,
    soundEnabled: soundSettings.enabled,
    notificationsEnabled: soundSettings.notificationsEnabled,
  }
}