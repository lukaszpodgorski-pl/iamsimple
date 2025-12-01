import React from 'react'
import { Download, CheckCircle, AlertCircle, Globe, RefreshCw, Mic, Eye, EyeOff, Trash2 } from 'lucide-react'
import { UpdateInfo } from '../../services/updateService'
import { useTranslation } from 'react-i18next'
import { TextInput } from './FormComponents'

interface InfoTabProps {
  appInfo: {
    version: string
    author: string
    description: string
    repository: string
  }
  updateInfo: UpdateInfo | null
  checkingUpdate: boolean
  handleCheckForUpdates: () => void
  handleDownloadUpdate: () => void
  // Experimental features
  microphoneEnabled: boolean
  setMicrophoneEnabled: (enabled: boolean) => void
  selectedMicrophoneId: string | null
  setSelectedMicrophoneId: (id: string) => void
  microphoneDevices: MediaDeviceInfo[]
  whisperMode: 'local' | 'api'
  setWhisperMode: (mode: 'local' | 'api') => void
  whisperApiKey: string | null
  tempWhisperApiKey: string
  setTempWhisperApiKey: (value: string) => void
  showWhisperApiKey: boolean
  setShowWhisperApiKey: (show: boolean) => void
  whisperApiEndpoint: string
  setWhisperApiEndpoint: (value: string) => void
  // Factory reset
  handleFactoryReset: () => void
}

export const InfoTab: React.FC<InfoTabProps> = ({
  appInfo,
  updateInfo,
  checkingUpdate,
  handleCheckForUpdates,
  handleDownloadUpdate,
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
  handleFactoryReset,
}) => {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      {/* App Information */}
      <div>
        <h3 className="text-base font-semibold mb-3">Application Information</h3>
        <div className="border rounded-lg p-4 space-y-3"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)'
          }}>
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Version</span>
            <span className="text-sm font-mono" style={{ color: 'var(--text-primary)' }}>{appInfo.version}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Author</span>
            <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{appInfo.author}</span>
          </div>
          <div className="border-t pt-3" style={{ borderTopColor: 'var(--border-secondary)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{appInfo.description}</p>
          </div>
        </div>
      </div>

      {/* Updates Section */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Updates</h3>
          <button
            onClick={handleCheckForUpdates}
            disabled={checkingUpdate}
            className="px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-2 text-sm disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => {
              if (!checkingUpdate) e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
            }}
            onMouseLeave={(e) => {
              if (!checkingUpdate) e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
            }}
          >
            <RefreshCw className={`w-4 h-4 ${checkingUpdate ? 'animate-spin' : ''}`} />
            <span>{checkingUpdate ? 'Checking...' : 'Check for Updates'}</span>
          </button>
        </div>

        {updateInfo && (
          <div className={`p-4 rounded-lg border ${
            updateInfo.hasUpdate
              ? 'bg-blue-900/20 border-blue-700'
              : 'bg-green-900/20 border-green-700'
          }`}>
            {updateInfo.hasUpdate ? (
              <>
                <div className="flex items-start space-x-3 mb-3">
                  <Download className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-blue-300 mb-1">
                      New version available: {updateInfo.latestVersion}
                    </h4>
                    <p className="text-sm text-blue-200 mb-2">
                      Current version: {updateInfo.currentVersion}
                    </p>
                    {updateInfo.releaseNotes && (
                      <div className="mt-3 p-3 bg-gray-800/50 rounded border border-gray-700">
                        <p className="text-xs font-semibold text-gray-300 mb-2">Release Notes:</p>
                        <p className="text-xs text-gray-400 whitespace-pre-wrap">{updateInfo.releaseNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
                {updateInfo.downloadUrl && (
                  <button
                    onClick={handleDownloadUpdate}
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Update</span>
                  </button>
                )}
              </>
            ) : (
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-green-300 mb-1">
                    You're up to date!
                  </h4>
                  <p className="text-sm text-green-200">
                    Version {updateInfo.currentVersion} is the latest version.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {!updateInfo && !checkingUpdate && (
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gray-400">
                  Click "Check for Updates" to see if a new version is available.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Repository & Website */}
      <div className="pt-4 border-t border-gray-700">
        <h3 className="text-base font-semibold mb-3">Website</h3>
        <a
          href={appInfo.repository}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-2 text-blue-400 hover:text-blue-300 text-sm"
        >
          <Globe className="w-4 h-4" />
          <span>{appInfo.repository}</span>
        </a>
      </div>

      {/* Legal Links */}
      <div className="pt-4 border-t border-gray-700">
        <h3 className="text-base font-semibold mb-3">Legal</h3>
        <div className="space-y-2">
          <a
            href="https://lukaszpodgorski.pl/iamsimple/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-blue-400 hover:text-blue-300"
          >
            Terms of Service
          </a>
          <a
            href="https://lukaszpodgorski.pl/iamsimple/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-blue-400 hover:text-blue-300"
          >
            Privacy Policy
          </a>
        </div>
      </div>

      {/* Update Info */}
      <div className="pt-4 border-t border-gray-700">
        <h3 className="text-base font-semibold mb-3">About Updates</h3>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-2 text-sm text-gray-400">
          <p>• Updates are checked automatically every hour</p>
          <p>• You will be notified when a new version is available</p>
          <p>• Click "Download Update" to get the latest version</p>
          <p>• After downloading, close the app and run the installer</p>
        </div>
      </div>

      {/* Experimental Features */}
      <div className="pt-4 border-t border-gray-700">
        <h3 className="text-base font-semibold mb-3">Experimental Features</h3>
        
        {/* Info section */}
        <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-300">
            <strong>{t('settings.experimental.warning')}:</strong> {t('settings.experimental.description')}
          </p>
        </div>

        {/* Microphone Settings */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-semibold flex items-center space-x-2">
                <Mic className="w-4 h-4" />
                <span>{t('settings.general.microphone')}</span>
              </h4>
              <p className="text-xs text-gray-400 mt-1">{t('settings.general.microphoneDesc')}</p>
            </div>
            <button
              onClick={() => setMicrophoneEnabled(!microphoneEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                microphoneEnabled ? 'bg-blue-600' : 'bg-gray-600'
              }`}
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
              <label className="block text-xs text-gray-400 mb-2">
                {t('settings.general.selectMicrophone')}
              </label>
              <select
                value={selectedMicrophoneId || ''}
                onChange={(e) => setSelectedMicrophoneId(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <p className="text-xs text-yellow-400 mt-2">
                  {t('settings.general.noMicrophoneWarning')}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Whisper Transcription Settings */}
        {microphoneEnabled && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold mb-3">{t('settings.general.whisperTitle')}</h4>
            
            {/* Whisper Mode Selection */}
            <div className="mb-4">
              <label className="block text-xs text-gray-400 mb-2">
                {t('settings.general.transcriptionMode')}
              </label>
              <div className="flex space-x-4">
                <button
                  onClick={() => setWhisperMode('local')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                    whisperMode === 'local'
                      ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                      : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <div className="font-semibold text-sm">{t('settings.general.localWhisper')}</div>
                  <div className="text-xs mt-1">{t('settings.general.localWhisperDesc')}</div>
                </button>
                <button
                  onClick={() => setWhisperMode('api')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                    whisperMode === 'api'
                      ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                      : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <div className="font-semibold text-sm">{t('settings.general.apiMode')}</div>
                  <div className="text-xs mt-1">{t('settings.general.apiModeDesc')}</div>
                </button>
              </div>
            </div>

            {/* API Settings (shown only when API mode is selected) */}
            {whisperMode === 'api' && (
              <>
                <div className="mb-4">
                  <label className="block text-xs text-gray-400 mb-2">
                    {t('settings.general.whisperApiKey')} {whisperApiKey && `(${t('common.saved')})`}
                  </label>
                  <div className="relative">
                    <TextInput
                      type={showWhisperApiKey ? 'text' : 'password'}
                      value={tempWhisperApiKey}
                      onChange={setTempWhisperApiKey}
                      placeholder="sk-..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 pr-12 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWhisperApiKey(!showWhisperApiKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-700 rounded"
                    >
                      {showWhisperApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {t('settings.general.whisperApiKeyDesc')}
                  </p>
                </div>

                <div className="mb-4">
                  <label className="block text-xs text-gray-400 mb-2">
                    {t('settings.general.apiEndpoint')}
                  </label>
                  <TextInput
                    type="text"
                    value={whisperApiEndpoint}
                    onChange={setWhisperApiEndpoint}
                    placeholder="https://api.openai.com/v1/audio/transcriptions"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    {t('settings.general.apiEndpointDesc')}
                  </p>
                </div>
              </>
            )}

            {whisperMode === 'local' && (
              <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3">
                <p className="text-xs text-yellow-300">
                  <strong>{t('common.note')}:</strong> {t('settings.general.localWhisperNote')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Factory Reset */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--error-text)' }}>Danger Zone</h3>
        <div className="border rounded-lg p-4"
          style={{
            backgroundColor: 'var(--error-bg-strong)',
            borderColor: 'var(--error-border)'
          }}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold mb-1" style={{ color: 'var(--error-lighter)' }}>Factory Reset</h4>
              <p className="text-sm mb-3" style={{ color: 'var(--error-lightest)' }}>
                {t('settings.general.factoryResetDesc')}
              </p>
            </div>
          </div>
          <button
            onClick={handleFactoryReset}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm"
            style={{ backgroundColor: 'var(--error)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
          >
            <Trash2 className="w-4 h-4" />
            <span>{t('settings.general.factoryReset')}</span>
          </button>
        </div>
      </div>

      {/* Copyright */}
      <div className="pt-4 border-t text-center" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          © 2025 {appInfo.author}. All rights reserved.
        </p>
      </div>
    </div>
  )
}