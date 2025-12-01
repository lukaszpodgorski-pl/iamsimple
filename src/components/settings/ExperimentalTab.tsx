import { useTranslation } from 'react-i18next'
import React from 'react'
import { Mic, Eye, EyeOff } from 'lucide-react'
import { TextInput } from './FormComponents'

interface ExperimentalTabProps {
  // Microphone
  microphoneEnabled: boolean
  setMicrophoneEnabled: (enabled: boolean) => void
  selectedMicrophoneId: string | null
  setSelectedMicrophoneId: (id: string) => void
  microphoneDevices: MediaDeviceInfo[]
  
  // Whisper
  whisperMode: 'local' | 'api'
  setWhisperMode: (mode: 'local' | 'api') => void
  whisperApiKey: string | null
  tempWhisperApiKey: string
  setTempWhisperApiKey: (value: string) => void
  showWhisperApiKey: boolean
  setShowWhisperApiKey: (show: boolean) => void
  whisperApiEndpoint: string
  setWhisperApiEndpoint: (value: string) => void
}

export const ExperimentalTab: React.FC<ExperimentalTabProps> = ({
  microphoneEnabled,
  setMicrophoneEnabled,
  selectedMicrophoneId,
  setSelectedMicrophoneId,
  microphoneDevices,
  whisperMode,
  setWhisperMode,
  whisperApiKey,
  tempWhisperApiKey,
  setTempWhisperApiKey,
  showWhisperApiKey,
  setShowWhisperApiKey,
  whisperApiEndpoint,
  setWhisperApiEndpoint,
}) => {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      {/* Info section */}
      <div className="border rounded-lg p-4"
        style={{
          backgroundColor: 'var(--warning-bg-strong)',
          borderColor: 'var(--warning-border)'
        }}>
        <p className="text-sm" style={{ color: 'var(--warning-text)' }}>
          <strong>{t('settings.experimental.warning')}:</strong> {t('settings.experimental.description')}
        </p>
      </div>

      {/* Microphone Settings */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              <Mic className="w-4 h-4" />
              <span>{t('settings.general.microphone')}</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{t('settings.general.microphoneDesc')}</p>
          </div>
          <button
            onClick={() => setMicrophoneEnabled(!microphoneEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: microphoneEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                microphoneEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        
        {microphoneEnabled && (
          <div className="mt-3">
            <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
              {t('settings.general.selectMicrophone')}
            </label>
            <select
              value={selectedMicrophoneId || ''}
              onChange={(e) => setSelectedMicrophoneId(e.target.value)}
              className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)'
              }}
            >
              {microphoneDevices.length === 0 ? (
                <option value="">{t('settings.general.noMicrophoneDevices')}</option>
              ) : (
                microphoneDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Microphone ${device.deviceId.substring(0, 8)}`}
                  </option>
                ))
              )}
            </select>
            {microphoneDevices.length === 0 && (
              <p className="text-xs mt-2" style={{ color: 'var(--warning-text)' }}>
                {t('settings.general.noMicrophoneWarning')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Whisper Transcription Settings */}
      {microphoneEnabled && (
        <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
          <h3 className="text-base font-semibold mb-3">{t('settings.general.whisperTitle')}</h3>
          
          {/* Whisper Mode Selection */}
          <div className="mb-4">
            <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
              {t('settings.general.transcriptionMode')}
            </label>
            <div className="flex space-x-4">
              <button
                onClick={() => setWhisperMode('local')}
                className="flex-1 px-4 py-3 rounded-lg border-2 transition-colors"
                style={{
                  borderColor: whisperMode === 'local' ? 'var(--accent-primary)' : 'var(--border-secondary)',
                  backgroundColor: whisperMode === 'local' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
                  color: whisperMode === 'local' ? 'var(--accent-primary)' : 'var(--text-secondary)'
                }}
                onMouseEnter={(e) => whisperMode !== 'local' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
                onMouseLeave={(e) => whisperMode !== 'local' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
              >
                <div className="font-semibold">{t('settings.general.localWhisper')}</div>
                <div className="text-xs mt-1">{t('settings.general.localWhisperDesc')}</div>
              </button>
              <button
                onClick={() => setWhisperMode('api')}
                className="flex-1 px-4 py-3 rounded-lg border-2 transition-colors"
                style={{
                  borderColor: whisperMode === 'api' ? 'var(--accent-primary)' : 'var(--border-secondary)',
                  backgroundColor: whisperMode === 'api' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
                  color: whisperMode === 'api' ? 'var(--accent-primary)' : 'var(--text-secondary)'
                }}
                onMouseEnter={(e) => whisperMode !== 'api' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
                onMouseLeave={(e) => whisperMode !== 'api' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
              >
                <div className="font-semibold">{t('settings.general.apiMode')}</div>
                <div className="text-xs mt-1">{t('settings.general.apiModeDesc')}</div>
              </button>
            </div>
          </div>

          {/* API Settings (shown only when API mode is selected) */}
          {whisperMode === 'api' && (
            <>
              <div className="mb-4">
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.general.whisperApiKey')} {whisperApiKey && `(${t('common.saved')})`}
                </label>
                <div className="relative">
                  <TextInput
                    type={showWhisperApiKey ? 'text' : 'password'}
                    value={tempWhisperApiKey}
                    onChange={setTempWhisperApiKey}
                    placeholder="sk-..."
                    className="w-full border rounded-lg px-4 py-2 pr-12 text-sm focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--input-bg)',
                      borderColor: 'var(--input-border)',
                      color: 'var(--input-text)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowWhisperApiKey(!showWhisperApiKey)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded"
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {showWhisperApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  {t('settings.general.whisperApiKeyDesc')}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.general.apiEndpoint')}
                </label>
                <TextInput
                  type="text"
                  value={whisperApiEndpoint}
                  onChange={setWhisperApiEndpoint}
                  placeholder="https://api.openai.com/v1/audio/transcriptions"
                  className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)'
                  }}
                />
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  {t('settings.general.apiEndpointDesc')}
                </p>
              </div>
            </>
          )}

          {whisperMode === 'local' && (
            <div className="border rounded-lg p-3"
              style={{
                backgroundColor: 'var(--warning-bg-strong)',
                borderColor: 'var(--warning-border)'
              }}>
              <p className="text-xs" style={{ color: 'var(--warning-text)' }}>
                <strong>{t('common.note')}:</strong> {t('settings.general.localWhisperNote')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}