import { useTranslation } from 'react-i18next'
import { FileText, BarChart3, Activity, Sparkles, Sun, Moon, Monitor } from 'lucide-react'
import React, { useMemo } from 'react'
import { Camera, Shield, Lock, AlertTriangle, Globe } from 'lucide-react'
import { TextArea } from './FormComponents'

interface GeneralTabProps {
  // Theme
  theme: 'dark' | 'light' | 'system'
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  // Initial Instructions
  tempInstructions: string
  // Language
  language: 'en' | 'pl'
  setLanguage: (language: 'en' | 'pl') => void
  
  setTempInstructions: (value: string) => void
  
  // Environment settings
  environmentEnabled: boolean
  setEnvironmentEnabled: (enabled: boolean) => void
  assistantName: string
  userName: string
  setUserName: (name: string) => void
  setAssistantName: (name: string) => void
  responseStyle: string
  setResponseStyle: (style: string) => void
  userCity: string
  setUserCity: (city: string) => void
  
  // Encryption
  encryptionEnabled: boolean
  setEncryptionEnabled: (enabled: boolean) => void
  encryptionLoading: boolean
  
  // Camera
  cameraEnabled: boolean
  setCameraEnabled: (enabled: boolean) => void
  selectedCameraId: string | null
  setSelectedCameraId: (id: string) => void
  
  // Logging and Display
  fullLogsEnabled: boolean
  setFullLogsEnabled: (enabled: boolean) => void
  showTokenInfo: boolean
  setShowTokenInfo: (enabled: boolean) => void
  showContextBar: boolean
  setShowContextBar: (enabled: boolean) => void
  
  // System Prompt
  systemPromptEnabled: boolean
  setSystemPromptEnabled: (enabled: boolean) => void
  systemPromptAutoRefresh: boolean
  setSystemPromptAutoRefresh: (enabled: boolean) => void
  systemPromptRefreshMinutes: number
  setSystemPromptRefreshMinutes: (minutes: number) => void
  systemPromptRefreshMessages: number
  setSystemPromptRefreshMessages: (messages: number) => void
  systemPromptPreset: string
  setSystemPromptPreset: (preset: string) => void
  systemPromptCustomInstructions: string
  setSystemPromptCustomInstructions: (instructions: string) => void
  cameraDevices: MediaDeviceInfo[]
  
  // Factory Reset - kept for backward compatibility but not used in this tab anymore
  handleFactoryReset: () => void
}

export const GeneralTab: React.FC<GeneralTabProps> = ({
  theme,
  setTheme,
  environmentEnabled,
  setEnvironmentEnabled,
  userName,
  setUserName,
  assistantName,
  setAssistantName,
  responseStyle,
  setResponseStyle,
  userCity,
  setUserCity,
  encryptionEnabled,
  setEncryptionEnabled,
  fullLogsEnabled,
  setFullLogsEnabled,
  showTokenInfo,
  setShowTokenInfo,
  showContextBar,
  setShowContextBar,
  encryptionLoading,
  cameraEnabled,
  setCameraEnabled,
  selectedCameraId,
  setSelectedCameraId,
  cameraDevices,
  language,
  systemPromptEnabled,
  setSystemPromptEnabled,
  systemPromptAutoRefresh,
  setSystemPromptAutoRefresh,
  systemPromptRefreshMinutes,
  setSystemPromptRefreshMinutes,
  systemPromptRefreshMessages,
  setSystemPromptRefreshMessages,
  systemPromptPreset,
  setSystemPromptPreset,
  systemPromptCustomInstructions,
  setSystemPromptCustomInstructions,
  setLanguage,
}) => {
  const { t } = useTranslation()

  // Get preset description
  const presetDescription = useMemo(() => {
    const presets: Record<string, { name: string; description: string; example: string }> = {
      minimal: {
        name: 'Minimal (Default)',
        description: 'Basic assistant with no specific specialization',
        example: 'Simple, helpful responses without specific domain focus'
      },
      customerSupport: {
        name: 'Customer Support',
        description: 'Empathetic, patient support specialist',
        example: 'Friendly tone, moderate emoji usage, concise responses focused on helping customers'
      },
      codingAssistant: {
        name: 'Coding Assistant',
        description: 'Programming expert with detailed technical responses',
        example: 'Code examples, best practices, detailed explanations, no emoji'
      },
      creativeWriter: {
        name: 'Creative Writer',
        description: 'Imaginative writing assistant',
        example: 'Inspiring tone, moderate emoji, creative suggestions and storytelling'
      },
      dataAnalyst: {
        name: 'Data Analyst',
        description: 'Analytical, fact-based data specialist',
        example: 'Precise analysis, statistical rigor, data visualizations'
      },
      teacher: {
        name: 'Teacher/Tutor',
        description: 'Patient educator adapting to student level',
        example: 'Encouraging tone, step-by-step guidance, practice problems'
      }
    }
    return presets[systemPromptPreset] || presets.minimal
  }, [systemPromptPreset])

  return (
    <div className="space-y-6">
      {/* Theme Selection Section */}
      <div>
        <h3 className="text-base font-semibold mb-3 flex items-center space-x-2">
          <Sun className="w-4 h-4" />
          <span>{t('settings.general.theme', 'Theme')}</span>
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setTheme('dark')}
            className="px-4 py-3 rounded-lg border-2 transition-colors"
            style={{
              borderColor: theme === 'dark' ? 'var(--accent-primary)' : 'var(--border-secondary)',
              backgroundColor: theme === 'dark' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
              color: theme === 'dark' ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            onMouseEnter={(e) => theme !== 'dark' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
            onMouseLeave={(e) => theme !== 'dark' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
          >
            <div className="flex flex-col items-center space-y-2">
              <Moon className="w-5 h-5" />
              <span className="font-semibold text-sm">{t('themes.dark', 'Dark')}</span>
            </div>
          </button>
          <button
            onClick={() => setTheme('light')}
            className="px-4 py-3 rounded-lg border-2 transition-colors"
            style={{
              borderColor: theme === 'light' ? 'var(--accent-primary)' : 'var(--border-secondary)',
              backgroundColor: theme === 'light' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
              color: theme === 'light' ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            onMouseEnter={(e) => theme !== 'light' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
            onMouseLeave={(e) => theme !== 'light' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
          >
            <div className="flex flex-col items-center space-y-2">
              <Sun className="w-5 h-5" />
              <span className="font-semibold text-sm">{t('themes.light', 'Light')}</span>
            </div>
          </button>
          <button
            onClick={() => setTheme('system')}
            className="px-4 py-3 rounded-lg border-2 transition-colors"
            style={{
              borderColor: theme === 'system' ? 'var(--accent-primary)' : 'var(--border-secondary)',
              backgroundColor: theme === 'system' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
              color: theme === 'system' ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            onMouseEnter={(e) => theme !== 'system' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
            onMouseLeave={(e) => theme !== 'system' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
          >
            <div className="flex flex-col items-center space-y-2">
              <Monitor className="w-5 h-5" />
              <span className="font-semibold text-sm">{t('themes.system', 'System')}</span>
            </div>
          </button>
        </div>
        <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
          {theme === 'system'
            ? 'Theme will automatically match your system preferences'
            : `Current theme: ${theme === 'dark' ? 'Dark' : 'Light'}`}
        </p>
      </div>

      {/* Language Selection Section */}
      <div>
        <h3 className="text-base font-semibold mb-3 flex items-center space-x-2">
          <Globe className="w-4 h-4" />
          <span>{t('settings.general.language')}</span>
        </h3>
        <div className="flex space-x-4">
          <button
            onClick={() => setLanguage('en')}
            className="flex-1 px-4 py-3 rounded-lg border-2 transition-colors"
            style={{
              borderColor: language === 'en' ? 'var(--accent-primary)' : 'var(--border-secondary)',
              backgroundColor: language === 'en' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
              color: language === 'en' ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            onMouseEnter={(e) => language !== 'en' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
            onMouseLeave={(e) => language !== 'en' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
          >
            <div className="font-semibold">English</div>
          </button>
          <button
            onClick={() => setLanguage('pl')}
            className="flex-1 px-4 py-3 rounded-lg border-2 transition-colors"
            style={{
              borderColor: language === 'pl' ? 'var(--accent-primary)' : 'var(--border-secondary)',
              backgroundColor: language === 'pl' ? 'var(--accent-primary-bg)' : 'var(--bg-secondary)',
              color: language === 'pl' ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            onMouseEnter={(e) => language !== 'pl' && (e.currentTarget.style.borderColor = 'var(--border-primary)')}
            onMouseLeave={(e) => language !== 'pl' && (e.currentTarget.style.borderColor = 'var(--border-secondary)')}
          >
            <div className="font-semibold">Polski</div>
          </button>
        </div>
      </div>

      {/* Environment Settings with System Prompt Manager */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>AI Context & Behavior</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Configure how the AI understands and responds to you</p>
          </div>
          <button
            onClick={() => setEnvironmentEnabled(!environmentEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: environmentEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                environmentEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {environmentEnabled && (
          <div className="space-y-4 mt-3">
            {/* Assistant Name */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Assistant Name
              </label>
              <input
                type="text"
                value={assistantName}
                onChange={(e) => setAssistantName(e.target.value)}
                placeholder="e.g., Alex, Emma, Assistant..."
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                The name you'll use to address the AI assistant
              </p>
            </div>

            {/* User Name */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Your Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g., John, Anna, User..."
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Your name that the AI will use to address you
              </p>
            </div>

            {/* Response Style */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Response Style
              </label>
              <select
                value={responseStyle}
                onChange={(e) => setResponseStyle(e.target.value)}
                className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
                <option value="technical">Technical</option>
                <option value="concise">Concise</option>
                <option value="detailed">Detailed</option>
              </select>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                How the assistant should communicate with you
              </p>
            </div>

            {/* User City */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Your Location (City)
              </label>
              <input
                type="text"
                value={userCity}
                onChange={(e) => setUserCity(e.target.value)}
                placeholder="e.g., Warsaw, London, New York..."
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Helps with location-based queries like weather, time zones, etc.
              </p>
            </div>

            {/* System Prompt Manager Integration */}
            <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-primary)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold">Advanced System Prompt</h4>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Use preset templates with auto-refresh</p>
                </div>
                <button
                  onClick={() => setSystemPromptEnabled(!systemPromptEnabled)}
                  className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                  style={{ backgroundColor: systemPromptEnabled ? 'var(--success)' : 'var(--bg-active)' }}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      systemPromptEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {systemPromptEnabled && (
                <div className="space-y-4 pl-4 border-l-2" style={{ borderLeftColor: 'var(--border-primary)' }}>
                  {/* Preset Selection */}
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Preset Template
                    </label>
                    <select
                      value={systemPromptPreset}
                      onChange={(e) => setSystemPromptPreset(e.target.value)}
                      className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'var(--input-border)',
                        color: 'var(--input-text)'
                      }}
                    >
                      <option value="minimal">Minimal (Default)</option>
                      <option value="customerSupport">Customer Support</option>
                      <option value="codingAssistant">Coding Assistant</option>
                      <option value="creativeWriter">Creative Writer</option>
                      <option value="dataAnalyst">Data Analyst</option>
                      <option value="teacher">Teacher/Tutor</option>
                    </select>
                    
                    {/* Preset Description */}
                    <div className="mt-2 border rounded-lg p-3"
                      style={{
                        backgroundColor: 'var(--card-bg)',
                        borderColor: 'var(--card-border)'
                      }}>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{presetDescription.name}</p>
                      <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>{presetDescription.description}</p>
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>Example: {presetDescription.example}</p>
                    </div>
                  </div>

                  {/* Auto-Refresh Toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">Auto-Refresh</span>
                      <p className="text-xs text-gray-400 mt-1">
                        Automatically update temporal context (date, time)
                      </p>
                    </div>
                    <button
                      onClick={() => setSystemPromptAutoRefresh(!systemPromptAutoRefresh)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        systemPromptAutoRefresh ? 'bg-green-600' : 'bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          systemPromptAutoRefresh ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {systemPromptAutoRefresh && (
                    <div className="space-y-3 pl-4 border-l-2 border-gray-700">
                      {/* Refresh Minutes */}
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">
                          Refresh Interval (minutes)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="60"
                          value={systemPromptRefreshMinutes}
                          onChange={(e) => setSystemPromptRefreshMinutes(parseInt(e.target.value) || 10)}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          How often to refresh the prompt (default: 10 minutes)
                        </p>
                      </div>

                      {/* Refresh Messages */}
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">
                          Refresh After Messages
                        </label>
                        <input
                          type="number"
                          min="5"
                          max="100"
                          value={systemPromptRefreshMessages}
                          onChange={(e) => setSystemPromptRefreshMessages(parseInt(e.target.value) || 20)}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Refresh after this many messages (default: 20)
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Custom Instructions */}
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Custom Instructions (Optional)
                    </label>
                    <TextArea
                      value={systemPromptCustomInstructions}
                      onChange={setSystemPromptCustomInstructions}
                      placeholder="Add custom instructions to override or extend the selected preset..."
                      rows={4}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your own instructions will replace the preset template
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Info about what will be included */}
            <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-3">
              <p className="text-xs text-blue-300">
                <strong>Automatically included in conversations:</strong>
                <br />
                • Current date and time
                <br />
                • Your preferred language ({language === 'en' ? 'English' : 'Polski'})
                <br />
                • Assistant name and response style
                <br />
                {userCity && `• Your location: ${userCity}`}
                {systemPromptEnabled && (
                  <>
                    <br />
                    • {presetDescription.name} preset template
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Camera Settings */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              <Camera className="w-4 h-4" />
              <span>Camera</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Enable camera for taking photos in chat</p>
          </div>
          <button
            onClick={() => setCameraEnabled(!cameraEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: cameraEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                cameraEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        
        {cameraEnabled && (
          <div className="mt-3">
            <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
              Select Camera Device
            </label>
            <select
              value={selectedCameraId || ''}
              onChange={(e) => setSelectedCameraId(e.target.value)}
              className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)'
              }}
            >
              {cameraDevices.length === 0 ? (
                <option value="">No camera devices found</option>
              ) : (
                cameraDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${device.deviceId.substring(0, 8)}`}
                  </option>
                ))
              )}
            </select>
            {cameraDevices.length === 0 && (
              <p className="text-xs mt-2" style={{ color: 'var(--warning-text)' }}>
                No camera devices detected. Please connect a camera and reload the settings.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Logging and Display Options Section */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <h3 className="text-base font-semibold mb-4">Logging and Display Options</h3>
        
        {/* Full Logs Toggle */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="text-sm font-medium">Full API Logs</span>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Save complete API requests and responses without truncation
              </p>
            </div>
            <button
              onClick={() => setFullLogsEnabled(!fullLogsEnabled)}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              style={{ backgroundColor: fullLogsEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  fullLogsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Show Token Info Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" style={{ color: 'var(--success)' }} />
                <span className="text-sm font-medium">Show Token Information</span>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Display token counts and model information for each message
              </p>
            </div>
            <button
              onClick={() => setShowTokenInfo(!showTokenInfo)}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              style={{ backgroundColor: showTokenInfo ? 'var(--success)' : 'var(--bg-active)' }}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showTokenInfo ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Show Context Bar Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4" style={{ color: 'var(--info)' }} />
                <span className="text-sm font-medium">Show Context Window Bar</span>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Display context window usage as a status bar at the top
              </p>
            </div>
            <button
              onClick={() => setShowContextBar(!showContextBar)}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              style={{ backgroundColor: showContextBar ? 'var(--info)' : 'var(--bg-active)' }}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showContextBar ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Info Box */}
        <div className="border rounded-lg p-3 mt-4"
          style={{
            backgroundColor: 'var(--info-bg-strong)',
            borderColor: 'var(--info-border)'
          }}>
          <p className="text-xs" style={{ color: 'var(--info-text)' }}>
            <strong>Note:</strong> Full logs can significantly increase storage usage. Enable only when debugging API issues.
          </p>
        </div>
      </div>

      {/* Data Encryption Section - MOVED TO BOTTOM */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>Data Encryption</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Encrypt conversation messages and attachments</p>
          </div>
          <button
            onClick={() => setEncryptionEnabled(!encryptionEnabled)}
            disabled={encryptionLoading}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{
              backgroundColor: encryptionEnabled ? 'var(--success)' : 'var(--bg-active)',
              opacity: encryptionLoading ? 0.5 : 1,
              cursor: encryptionLoading ? 'not-allowed' : 'pointer'
            }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                encryptionEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Encryption Info Box */}
        <div className="border rounded-lg p-4 space-y-3"
          style={{
            backgroundColor: 'var(--info-bg-strong)',
            borderColor: 'var(--info-border)'
          }}>
          <div className="flex items-start space-x-2">
            <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--info-text)' }} />
            <div className="text-sm" style={{ color: 'var(--info-text)' }}>
              <p className="font-semibold mb-2">How Encryption Works:</p>
              <ul className="space-y-1 text-xs">
                <li>• Uses <strong>AES-256-CBC</strong> encryption algorithm</li>
                <li>• Encryption key is derived from your machine's hostname + user data path</li>
                <li>• All messages and attachments are encrypted before saving to database</li>
                <li>• Data is automatically decrypted when reading from database</li>
                <li>• Toggling encryption will migrate all existing data automatically</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Security Warning */}
        <div className="border rounded-lg p-4 mt-3"
          style={{
            backgroundColor: 'var(--warning-bg-strong)',
            borderColor: 'var(--warning-border)'
          }}>
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--warning-text)' }} />
            <div className="text-sm" style={{ color: 'var(--warning-text)' }}>
              <p className="font-semibold mb-2">Important Security Notes:</p>
              <ul className="space-y-1 text-xs">
                <li>• Encryption key is tied to this machine - backup won't work on different computers</li>
                <li>• Reinstalling the app or changing user data location will result in data loss</li>
                <li>• This is local encryption for at-rest data protection, not end-to-end encryption</li>
                <li>• For maximum security, use full disk encryption (BitLocker, FileVault, etc.)</li>
              </ul>
            </div>
          </div>
        </div>

        {encryptionLoading && (
          <div className="mt-3 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            <p>Processing encryption migration... Please wait.</p>
          </div>
        )}
      </div>
    </div>
  )
}