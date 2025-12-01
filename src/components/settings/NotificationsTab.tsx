import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Volume2, VolumeX, Bell, BellOff, Play, AlertCircle } from 'lucide-react'
import { SoundEvent } from '../../types/soundSettings'

interface NotificationsTabProps {
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void
  soundVolume: number
  setSoundVolume: (volume: number) => void
  eventSounds: Record<SoundEvent, { enabled: boolean; soundFile: string }>
  setEventSoundEnabled: (event: SoundEvent, enabled: boolean) => void
  notificationsEnabled: boolean
  setNotificationsEnabled: (enabled: boolean) => void
  testPlaySound: (soundFile: string) => Promise<void>
  notificationPermission: NotificationPermission | 'unsupported'
  requestNotificationPermission: () => Promise<void>
}

export const NotificationsTab: React.FC<NotificationsTabProps> = ({
  soundEnabled,
  setSoundEnabled,
  soundVolume,
  setSoundVolume,
  eventSounds,
  setEventSoundEnabled,
  notificationsEnabled,
  setNotificationsEnabled,
  testPlaySound,
  notificationPermission,
  requestNotificationPermission,
}) => {
  const { t } = useTranslation()
  const [playingSound, setPlayingSound] = useState<string | null>(null)

  const handleTestSound = async (soundFile: string) => {
    setPlayingSound(soundFile)
    try {
      await testPlaySound(soundFile)
    } catch (error) {
      console.error('Failed to test sound:', error)
    } finally {
      setTimeout(() => setPlayingSound(null), 500)
    }
  }

  const soundEventLabels: Record<SoundEvent, string> = {
    message_sent: t('settings.notifications.events.messageSent', 'Message Sent'),
    message_received: t('settings.notifications.events.messageReceived', 'Message Received'),
    error: t('settings.notifications.events.error', 'Error Occurred'),
    message_deleted: t('settings.notifications.events.messageDeleted', 'Message Deleted'),
    new_conversation: t('settings.notifications.events.newConversation', 'New Conversation'),
    file_attached: t('settings.notifications.events.fileAttached', 'File Attached'),
    recording_started: t('settings.notifications.events.recordingStarted', 'Recording Started'),
    recording_stopped: t('settings.notifications.events.recordingStopped', 'Recording Stopped'),
    photo_taken: t('settings.notifications.events.photoTaken', 'Photo Taken'),
  }

  return (
    <div className="space-y-6">
      {/* Sound Settings Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{t('settings.notifications.soundEffects', 'Sound Effects')}</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t('settings.notifications.soundEffectsDesc', 'Play sounds for different actions')}
            </p>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: soundEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {soundEnabled && (
          <div className="space-y-4 mt-4">
            {/* Volume Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.notifications.volume', 'Volume')}
                </label>
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {soundVolume}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseInt(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--accent-primary) 0%, var(--accent-primary) ${soundVolume}%, var(--bg-active) ${soundVolume}%, var(--bg-active) 100%)`
                }}
              />
            </div>

            {/* Event Sounds */}
            <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
              <h4 className="text-sm font-semibold mb-3">
                {t('settings.notifications.eventSounds', 'Event Sounds')}
              </h4>
              <div className="space-y-3">
                {(Object.keys(eventSounds) as SoundEvent[]).map((event) => (
                  <div
                    key={event}
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ backgroundColor: 'var(--bg-secondary)' }}
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <button
                        onClick={() => setEventSoundEnabled(event, !eventSounds[event].enabled)}
                        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
                        style={{
                          backgroundColor: eventSounds[event].enabled
                            ? 'var(--accent-primary)'
                            : 'var(--bg-active)'
                        }}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            eventSounds[event].enabled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                        {soundEventLabels[event]}
                      </span>
                    </div>
                    <button
                      onClick={() => handleTestSound(eventSounds[event].soundFile)}
                      disabled={!eventSounds[event].enabled || playingSound === eventSounds[event].soundFile}
                      className="p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: 'var(--bg-tertiary)',
                        color: playingSound === eventSounds[event].soundFile
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)'
                      }}
                      title={t('settings.notifications.testSound', 'Test Sound')}
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sound Files Info */}
            <div
              className="border rounded-lg p-3 mt-4"
              style={{
                backgroundColor: 'var(--info-bg-strong)',
                borderColor: 'var(--info-border)'
              }}
            >
              <p className="text-xs" style={{ color: 'var(--info-text)' }}>
                <strong>{t('common.note', 'Note')}:</strong>{' '}
                {t(
                  'settings.notifications.soundFilesNote',
                  'Sound files should be placed in the /public/sounds/ directory. See README.md in that directory for details.'
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Notifications Section */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              <span>{t('settings.notifications.desktopNotifications', 'Desktop Notifications')}</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t(
                'settings.notifications.desktopNotificationsDesc',
                'Show desktop notifications for important events'
              )}
            </p>
          </div>
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{
              backgroundColor: notificationsEnabled ? 'var(--accent-primary)' : 'var(--bg-active)'
            }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Permission Status */}
        {notificationsEnabled && (
          <div className="mt-4 space-y-3">
            <div
              className="border rounded-lg p-4"
              style={{
                backgroundColor:
                  notificationPermission === 'granted'
                    ? 'var(--success-bg)'
                    : notificationPermission === 'denied'
                    ? 'var(--error-bg)'
                    : 'var(--warning-bg-strong)',
                borderColor:
                  notificationPermission === 'granted'
                    ? 'var(--success-border)'
                    : notificationPermission === 'denied'
                    ? 'var(--error-border)'
                    : 'var(--warning-border)'
              }}
            >
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold mb-1">
                    {notificationPermission === 'granted'
                      ? t('settings.notifications.permissionGranted', 'Notifications Enabled')
                      : notificationPermission === 'denied'
                      ? t('settings.notifications.permissionDenied', 'Notifications Blocked')
                      : notificationPermission === 'unsupported'
                      ? t('settings.notifications.permissionUnsupported', 'Not Supported')
                      : t('settings.notifications.permissionDefault', 'Permission Required')}
                  </p>
                  <p className="text-xs">
                    {notificationPermission === 'granted'
                      ? t(
                          'settings.notifications.permissionGrantedDesc',
                          'You will receive desktop notifications for important events.'
                        )
                      : notificationPermission === 'denied'
                      ? t(
                          'settings.notifications.permissionDeniedDesc',
                          'Notifications are blocked. Please enable them in your browser settings.'
                        )
                      : notificationPermission === 'unsupported'
                      ? t(
                          'settings.notifications.permissionUnsupportedDesc',
                          'Your browser does not support desktop notifications.'
                        )
                      : t(
                          'settings.notifications.permissionDefaultDesc',
                          'Click the button below to allow notifications.'
                        )}
                  </p>
                  {notificationPermission === 'default' && (
                    <button
                      onClick={requestNotificationPermission}
                      className="mt-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'white'
                      }}
                    >
                      {t('settings.notifications.requestPermission', 'Request Permission')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}