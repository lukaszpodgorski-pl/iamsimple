export type SoundEvent =
  | 'message_sent'
  | 'message_received'
  | 'error'
  | 'message_deleted'
  | 'new_conversation'
  | 'file_attached'
  | 'recording_started'
  | 'recording_stopped'
  | 'photo_taken'

export interface SoundSettings {
  enabled: boolean
  volume: number // 0-100
  eventSounds: Record<SoundEvent, {
    enabled: boolean
    soundFile: string // filename in /sounds/
  }>
  notificationsEnabled: boolean
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  enabled: false,
  volume: 50,
  eventSounds: {
    message_sent: {
      enabled: true,
      soundFile: 'message_sent.mp3'
    },
    message_received: {
      enabled: true,
      soundFile: 'message_received.mp3'
    },
    error: {
      enabled: true,
      soundFile: 'error.mp3'
    },
    message_deleted: {
      enabled: true,
      soundFile: 'message_deleted.mp3'
    },
    new_conversation: {
      enabled: true,
      soundFile: 'new_conversation.mp3'
    },
    file_attached: {
      enabled: true,
      soundFile: 'file_attached.mp3'
    },
    recording_started: {
      enabled: true,
      soundFile: 'recording_started.mp3'
    },
    recording_stopped: {
      enabled: true,
      soundFile: 'recording_stopped.mp3'
    },
    photo_taken: {
      enabled: true,
      soundFile: 'photo_taken.mp3'
    }
  },
  notificationsEnabled: false
}