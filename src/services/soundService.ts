import { SoundEvent, SoundSettings } from '../types/soundSettings'

class SoundService {
  private audioCache: Map<string, HTMLAudioElement> = new Map()
  private settings: SoundSettings | null = null

  /**
   * Initialize the sound service with settings
   */
  initialize(settings: SoundSettings) {
    this.settings = settings
  }

  /**
   * Update settings
   */
  updateSettings(settings: SoundSettings) {
    this.settings = settings
  }

  /**
   * Preload a sound file
   */
  private async preloadSound(soundFile: string): Promise<HTMLAudioElement> {
    if (this.audioCache.has(soundFile)) {
      return this.audioCache.get(soundFile)!
    }

    const audio = new Audio(`/sounds/${soundFile}`)
    audio.preload = 'auto'
    
    return new Promise((resolve, reject) => {
      audio.addEventListener('canplaythrough', () => {
        this.audioCache.set(soundFile, audio)
        resolve(audio)
      }, { once: true })
      
      audio.addEventListener('error', (e) => {
        console.error(`Failed to load sound: ${soundFile}`, e)
        reject(e)
      }, { once: true })
      
      audio.load()
    })
  }

  /**
   * Play a sound for a specific event
   */
  async playSound(event: SoundEvent): Promise<void> {
    if (!this.settings?.enabled) {
      return
    }

    const eventConfig = this.settings.eventSounds[event]
    if (!eventConfig?.enabled) {
      return
    }

    try {
      let audio = this.audioCache.get(eventConfig.soundFile)
      
      if (!audio) {
        audio = await this.preloadSound(eventConfig.soundFile)
      }

      // Clone the audio to allow overlapping plays
      const audioClone = audio.cloneNode(true) as HTMLAudioElement
      audioClone.volume = this.settings.volume / 100
      
      await audioClone.play()
    } catch (error) {
      console.error(`Failed to play sound for event: ${event}`, error)
    }
  }

  /**
   * Show a desktop notification
   */
  async showNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (!this.settings?.notificationsEnabled) {
      return
    }

    // Check if notifications are supported
    if (!('Notification' in window)) {
      console.warn('Browser does not support notifications')
      return
    }

    // Request permission if not granted
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }

    // Show notification if permission granted
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          icon: '/icons/icon.png',
          badge: '/icons/icon.png',
          ...options
        })
      } catch (error) {
        console.error('Failed to show notification:', error)
      }
    }
  }

  /**
   * Request notification permission
   */
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied'
    }

    if (Notification.permission === 'default') {
      return await Notification.requestPermission()
    }

    return Notification.permission
  }

  /**
   * Get current notification permission
   */
  getNotificationPermission(): NotificationPermission | 'unsupported' {
    if (!('Notification' in window)) {
      return 'unsupported'
    }
    return Notification.permission
  }

  /**
   * Preload all enabled sounds
   */
  async preloadAllSounds(): Promise<void> {
    if (!this.settings?.enabled) {
      return
    }

    const soundFiles = new Set<string>()
    Object.values(this.settings.eventSounds).forEach(config => {
      if (config.enabled) {
        soundFiles.add(config.soundFile)
      }
    })

    const promises = Array.from(soundFiles).map(soundFile =>
      this.preloadSound(soundFile).catch(err => {
        console.warn(`Failed to preload sound: ${soundFile}`, err)
      })
    )

    await Promise.allSettled(promises)
  }

  /**
   * Clear audio cache
   */
  clearCache(): void {
    this.audioCache.clear()
  }

  /**
   * Test play a sound (for settings preview)
   */
  async testPlaySound(soundFile: string, volume: number): Promise<void> {
    try {
      const audio = new Audio(`/sounds/${soundFile}`)
      audio.volume = volume / 100
      await audio.play()
    } catch (error) {
      console.error(`Failed to test play sound: ${soundFile}`, error)
      throw error
    }
  }
}

export const soundService = new SoundService()