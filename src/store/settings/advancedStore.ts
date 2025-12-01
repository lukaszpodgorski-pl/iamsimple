import { create } from 'zustand'
import { apiLogger } from '../../services/apiLogger'
import { perfMonitor } from '../../utils/performance'
import i18n from '../../i18n'

// Load/save helpers
const loadSettings = () => {
  try {
    const saved = localStorage.getItem('advancedSettings')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('[AdvancedStore] Error loading settings:', error)
  }
  return {
    language: 'en' as const,
    temperature: 0.7,
    maxTokens: 4096,
    initialInstructions: '',
    environmentEnabled: true,
    userName: '',
    assistantName: 'Assistant',
    responseStyle: 'balanced',
    userCity: '',
    cameraEnabled: false,
    microphoneEnabled: false,
    selectedCameraId: null,
    selectedMicrophoneId: null,
    whisperMode: 'local' as const,
    whisperApiEndpoint: 'https://api.openai.com/v1',
    fullLogsEnabled: false,
    showTokenInfo: false,
    showContextBar: true,
    showFPSCounter: false,
    showFPSDetails: false,
    animationsEnabled: true,
    animationDuration: 150,
    systemPromptEnabled: true,
    systemPromptAutoRefresh: false,
    systemPromptRefreshMinutes: 30,
    systemPromptRefreshMessages: 10,
    systemPromptPreset: 'default',
    systemPromptCustomInstructions: '',
    systemPromptUserTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  }
}

const saveSettings = (settings: Partial<AdvancedSettings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('advancedSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[AdvancedStore] Error saving settings:', error)
  }
}

interface AdvancedSettings {
  language: 'en' | 'pl'
  temperature: number
  maxTokens: number
  initialInstructions: string
  environmentEnabled: boolean
  userName: string
  assistantName: string
  responseStyle: string
  userCity: string
  cameraEnabled: boolean
  microphoneEnabled: boolean
  selectedCameraId: string | null
  selectedMicrophoneId: string | null
  whisperMode: 'local' | 'api'
  whisperApiEndpoint: string
  fullLogsEnabled: boolean
  showTokenInfo: boolean
  showContextBar: boolean
  showFPSCounter: boolean
  showFPSDetails: boolean
  animationsEnabled: boolean
  animationDuration: number
  systemPromptEnabled: boolean
  systemPromptAutoRefresh: boolean
  systemPromptRefreshMinutes: number
  systemPromptRefreshMessages: number
  systemPromptPreset: string
  systemPromptCustomInstructions: string
  systemPromptUserTimezone: string
}

interface AdvancedState extends AdvancedSettings {
  showAdvancedSettings: boolean
  isSettingsOpen: boolean

  setShowAdvancedSettings: (show: boolean) => void
  toggleSettings: () => void

  // Language
  setLanguage: (language: 'en' | 'pl') => void

  // AI parameters
  setTemperature: (temp: number) => void
  setMaxTokens: (tokens: number) => void
  setInitialInstructions: (instructions: string) => void

  // Environment
  setEnvironmentEnabled: (enabled: boolean) => void
  setUserName: (name: string) => void
  setAssistantName: (name: string) => void
  setResponseStyle: (style: string) => void
  setUserCity: (city: string) => void

  // Media devices
  setCameraEnabled: (enabled: boolean) => void
  setMicrophoneEnabled: (enabled: boolean) => void
  setSelectedCameraId: (deviceId: string | null) => void
  setSelectedMicrophoneId: (deviceId: string | null) => void
  setWhisperMode: (mode: 'local' | 'api') => void
  setWhisperApiEndpoint: (endpoint: string) => void

  // Logs and debugging
  setFullLogsEnabled: (enabled: boolean) => void
  setShowTokenInfo: (enabled: boolean) => void
  setShowContextBar: (enabled: boolean) => void
  setShowFPSCounter: (enabled: boolean) => void
  setShowFPSDetails: (enabled: boolean) => void

  // Animations
  setAnimationsEnabled: (enabled: boolean) => void
  setAnimationDuration: (duration: number) => void

  // System prompt
  setSystemPromptEnabled: (enabled: boolean) => void
  setSystemPromptAutoRefresh: (enabled: boolean) => void
  setSystemPromptRefreshMinutes: (minutes: number) => void
  setSystemPromptRefreshMessages: (messages: number) => void
  setSystemPromptPreset: (preset: string) => void
  setSystemPromptCustomInstructions: (instructions: string) => void
  setSystemPromptUserTimezone: (timezone: string) => void
}

export const useAdvancedStore = create<AdvancedState>((set, get) => ({
  ...loadSettings(),
  showAdvancedSettings: false,
  isSettingsOpen: false,

  setShowAdvancedSettings: (showAdvancedSettings) => {
    set({ showAdvancedSettings })
    perfMonitor.logStateChange('AdvancedStore', `Advanced settings ${showAdvancedSettings ? 'shown' : 'hidden'}`)
  },

  toggleSettings: () => {
    const newState = !get().isSettingsOpen
    perfMonitor.logStateChange('AdvancedStore', `Settings ${newState ? 'opened' : 'closed'}`)
    set({ isSettingsOpen: newState })
  },

  setLanguage: (language) => {
    saveSettings({ language })
    set({ language })
    i18n.changeLanguage(language)
    perfMonitor.logStateChange('AdvancedStore', `Language changed to ${language}`)
  },

  setTemperature: (temperature) => {
    saveSettings({ temperature })
    set({ temperature })
    perfMonitor.logStateChange('AdvancedStore', `Temperature set to ${temperature}`)
  },

  setMaxTokens: (maxTokens) => {
    saveSettings({ maxTokens })
    set({ maxTokens })
    perfMonitor.logStateChange('AdvancedStore', `Max tokens set to ${maxTokens}`)
  },

  setInitialInstructions: (initialInstructions) => {
    saveSettings({ initialInstructions })
    set({ initialInstructions })
    perfMonitor.logStateChange('AdvancedStore', 'Initial instructions updated')
  },

  setEnvironmentEnabled: (environmentEnabled) => {
    saveSettings({ environmentEnabled })
    set({ environmentEnabled })
    perfMonitor.logStateChange('AdvancedStore', `Environment ${environmentEnabled ? 'enabled' : 'disabled'}`)
  },

  setUserName: (userName) => {
    saveSettings({ userName })
    set({ userName })
    perfMonitor.logStateChange('AdvancedStore', `User name set to ${userName}`)
  },

  setAssistantName: (assistantName) => {
    saveSettings({ assistantName })
    set({ assistantName })
    perfMonitor.logStateChange('AdvancedStore', `Assistant name set to ${assistantName}`)
  },

  setResponseStyle: (responseStyle) => {
    saveSettings({ responseStyle })
    set({ responseStyle })
    perfMonitor.logStateChange('AdvancedStore', `Response style set to ${responseStyle}`)
  },

  setUserCity: (userCity) => {
    saveSettings({ userCity })
    set({ userCity })
    perfMonitor.logStateChange('AdvancedStore', `User city set to ${userCity}`)
  },

  setCameraEnabled: (cameraEnabled) => {
    saveSettings({ cameraEnabled })
    set({ cameraEnabled })
    perfMonitor.logStateChange('AdvancedStore', `Camera ${cameraEnabled ? 'enabled' : 'disabled'}`)
  },

  setMicrophoneEnabled: (microphoneEnabled) => {
    saveSettings({ microphoneEnabled })
    set({ microphoneEnabled })
    perfMonitor.logStateChange('AdvancedStore', `Microphone ${microphoneEnabled ? 'enabled' : 'disabled'}`)
  },

  setSelectedCameraId: (selectedCameraId) => {
    saveSettings({ selectedCameraId })
    set({ selectedCameraId })
    perfMonitor.logStateChange('AdvancedStore', `Selected camera: ${selectedCameraId || 'none'}`)
  },

  setSelectedMicrophoneId: (selectedMicrophoneId) => {
    saveSettings({ selectedMicrophoneId })
    set({ selectedMicrophoneId })
    perfMonitor.logStateChange('AdvancedStore', `Selected microphone: ${selectedMicrophoneId || 'none'}`)
  },

  setWhisperMode: (whisperMode) => {
    saveSettings({ whisperMode })
    set({ whisperMode })
    perfMonitor.logStateChange('AdvancedStore', `Whisper mode changed to ${whisperMode}`)
  },

  setWhisperApiEndpoint: (whisperApiEndpoint) => {
    saveSettings({ whisperApiEndpoint })
    set({ whisperApiEndpoint })
    perfMonitor.logStateChange('AdvancedStore', `Whisper API endpoint changed to ${whisperApiEndpoint}`)
  },

  setFullLogsEnabled: (fullLogsEnabled) => {
    saveSettings({ fullLogsEnabled })
    set({ fullLogsEnabled })
    apiLogger.setFullLogsEnabled(fullLogsEnabled)
    perfMonitor.logStateChange('AdvancedStore', `Full logs ${fullLogsEnabled ? 'enabled' : 'disabled'}`)
  },

  setShowTokenInfo: (showTokenInfo) => {
    saveSettings({ showTokenInfo })
    set({ showTokenInfo })
    perfMonitor.logStateChange('AdvancedStore', `Token info ${showTokenInfo ? 'enabled' : 'disabled'}`)
  },

  setShowContextBar: (showContextBar) => {
    saveSettings({ showContextBar })
    set({ showContextBar })
    perfMonitor.logStateChange('AdvancedStore', `Context bar ${showContextBar ? 'enabled' : 'disabled'}`)
  },

  setShowFPSCounter: (showFPSCounter) => {
    saveSettings({ showFPSCounter })
    set({ showFPSCounter })
    perfMonitor.logStateChange('AdvancedStore', `FPS Counter ${showFPSCounter ? 'enabled' : 'disabled'}`)
  },

  setShowFPSDetails: (showFPSDetails) => {
    saveSettings({ showFPSDetails })
    set({ showFPSDetails })
    perfMonitor.logStateChange('AdvancedStore', `FPS Details ${showFPSDetails ? 'enabled' : 'disabled'}`)
  },

  setAnimationsEnabled: (animationsEnabled) => {
    saveSettings({ animationsEnabled })
    set({ animationsEnabled })
    perfMonitor.logStateChange('AdvancedStore', `Animations ${animationsEnabled ? 'enabled' : 'disabled'}`)
  },

  setAnimationDuration: (animationDuration) => {
    saveSettings({ animationDuration })
    set({ animationDuration })
    perfMonitor.logStateChange('AdvancedStore', `Animation duration set to ${animationDuration}ms`)
  },

  setSystemPromptEnabled: (systemPromptEnabled) => {
    saveSettings({ systemPromptEnabled })
    set({ systemPromptEnabled })
    perfMonitor.logStateChange('AdvancedStore', `System prompt ${systemPromptEnabled ? 'enabled' : 'disabled'}`)
  },

  setSystemPromptAutoRefresh: (systemPromptAutoRefresh) => {
    saveSettings({ systemPromptAutoRefresh })
    set({ systemPromptAutoRefresh })
    perfMonitor.logStateChange('AdvancedStore', `System prompt auto-refresh ${systemPromptAutoRefresh ? 'enabled' : 'disabled'}`)
  },

  setSystemPromptRefreshMinutes: (systemPromptRefreshMinutes) => {
    saveSettings({ systemPromptRefreshMinutes })
    set({ systemPromptRefreshMinutes })
    perfMonitor.logStateChange('AdvancedStore', `System prompt refresh interval set to ${systemPromptRefreshMinutes} minutes`)
  },

  setSystemPromptRefreshMessages: (systemPromptRefreshMessages) => {
    saveSettings({ systemPromptRefreshMessages })
    set({ systemPromptRefreshMessages })
    perfMonitor.logStateChange('AdvancedStore', `System prompt refresh messages set to ${systemPromptRefreshMessages}`)
  },

  setSystemPromptPreset: (systemPromptPreset) => {
    saveSettings({ systemPromptPreset })
    set({ systemPromptPreset })
    perfMonitor.logStateChange('AdvancedStore', `System prompt preset changed to ${systemPromptPreset}`)
  },

  setSystemPromptCustomInstructions: (systemPromptCustomInstructions) => {
    saveSettings({ systemPromptCustomInstructions })
    set({ systemPromptCustomInstructions })
    perfMonitor.logStateChange('AdvancedStore', 'System prompt custom instructions updated')
  },

  setSystemPromptUserTimezone: (systemPromptUserTimezone) => {
    saveSettings({ systemPromptUserTimezone })
    set({ systemPromptUserTimezone })
    perfMonitor.logStateChange('AdvancedStore', `System prompt timezone set to ${systemPromptUserTimezone}`)
  }
}))
