/**
 * Unified Settings Store - Backward Compatibility Layer
 *
 * This file provides backward compatibility with the old monolithic settingsStore.
 * It re-exports the original store structure but internally uses specialized stores.
 *
 * MIGRATION GUIDE:
 * The old useSettingsStore() still works for backward compatibility.
 * For new code, consider using individual stores:
 *   - useApiKeysStore() for API keys
 *   - useThemeStore() for theme/appearance
 *   - useProviderStore() for AI providers
 *   - useSoundStore() for sounds/notifications
 *   - useMcpStore() for MCP servers
 *   - useAdvancedStore() for advanced settings
 */

import { create } from 'zustand'
import { Settings, DEFAULT_SETTINGS, CustomProvider } from '../types/settings'
import { ColorScheme } from '../types/colorScheme'
import { SoundSettings, SoundEvent } from '../types/soundSettings'
import { MCPServerConfig, MCPServerStatus } from '../types/mcp'
import { electronService } from '../services/electronService'
import { createShortcutMethods } from './shortcutMethods'
import { OllamaModel } from '../services/ollamaService'
import { perfMonitor } from '../utils/performance'
import type { ModelFetchError } from '../services/modelService'
import { ModelInfo } from '../services/modelService'
import i18n from '../i18n'
import { apiLogger } from '../services/apiLogger'

// Import specialized stores for internal use
import { useApiKeysStore } from './settings/apiKeysStore'
import { useThemeStore } from './settings/themeStore'
import { useProviderStore } from './settings/providerStore'
import { useSoundStore } from './settings/soundStore'
import { useMcpStore } from './settings/mcpStore'
import { useAdvancedStore } from './settings/advancedStore'

interface SettingsState extends Settings {
  openaiApiKey: string | null
  anthropicApiKey: string | null
  openrouterApiKey: string | null
  ollamaEndpoint: string
  ollamaEnabled: boolean
  ollamaStatus: 'online' | 'offline' | 'checking'
  ollamaModels: OllamaModel[]
  openaiModels: ModelInfo[]
  anthropicModels: ModelInfo[]
  openrouterModels: ModelInfo[]
  loadingOpenAIModels: boolean
  openaiModelsError: ModelFetchError | null
  anthropicModelsError: ModelFetchError | null
  openrouterModelsError: ModelFetchError | null
  loadingAnthropicModels: boolean
  loadingOpenRouterModels: boolean
  showAdvancedSettings: boolean
  isSettingsOpen: boolean
  logOllamaApiCalls: boolean
  mcpServerStatuses: MCPServerStatus[]

  setShowAdvancedSettings: (show: boolean) => void
  loadApiKeys: () => Promise<void>
  saveApiKey: (provider: string, key: string) => Promise<void>
  deleteApiKey: (provider: string) => Promise<void>
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  setFontSize: (size: 'small' | 'medium' | 'large') => void
  setTemperature: (temp: number) => void
  setMaxTokens: (tokens: number) => void
  setInitialInstructions: (instructions: string) => void
  setEnvironmentEnabled: (enabled: boolean) => void
  setUserName: (name: string) => void
  setAssistantName: (name: string) => void
  setResponseStyle: (style: string) => void
  setUserCity: (city: string) => void
  setBackdropBlurEnabled: (enabled: boolean) => void
  setShowFPSCounter: (enabled: boolean) => void
  setShowFPSDetails: (enabled: boolean) => void
  setLanguage: (language: 'en' | 'pl') => void
  toggleSettings: () => void
  setOllamaEndpoint: (endpoint: string) => void
  toggleOllamaEnabled: () => Promise<void>
  checkOllamaStatus: () => Promise<void>
  fetchOllamaModels: () => Promise<void>
  setLogOllamaApiCalls: (enabled: boolean) => void
  setCameraEnabled: (enabled: boolean) => void
  setMicrophoneEnabled: (enabled: boolean) => void
  setSelectedCameraId: (deviceId: string | null) => void
  setSelectedMicrophoneId: (deviceId: string | null) => void
  setWhisperMode: (mode: 'local' | 'api') => void
  setWhisperApiKey: (key: string | null) => void
  setWhisperApiEndpoint: (endpoint: string) => void
  setOpenaiEnabled: (enabled: boolean) => void
  setAnthropicEnabled: (enabled: boolean) => void
  setOpenrouterEnabled: (enabled: boolean) => void
  addCustomProvider: (provider: CustomProvider) => void
  updateCustomProvider: (index: number, provider: CustomProvider) => void
  deleteCustomProvider: (index: number) => void
  fetchOpenAIModels: () => Promise<void>
  fetchAnthropicModels: () => Promise<void>
  fetchOpenRouterModels: () => Promise<void>
  setOpenAIModel: (model: string | null) => void
  setAnthropicModel: (model: string | null) => void
  setOpenRouterModel: (model: string | null) => void
  setFullLogsEnabled: (enabled: boolean) => void
  setShowTokenInfo: (enabled: boolean) => void
  setShowContextBar: (enabled: boolean) => void
  setSystemPromptEnabled: (enabled: boolean) => void
  setSystemPromptAutoRefresh: (enabled: boolean) => void
  setSystemPromptRefreshMinutes: (minutes: number) => void
  setSystemPromptRefreshMessages: (messages: number) => void
  setSystemPromptPreset: (preset: string) => void
  setSystemPromptCustomInstructions: (instructions: string) => void
  setSystemPromptUserTimezone: (timezone: string) => void
  factoryReset: () => Promise<void>
  // Color scheme management
  addCustomColorScheme: (scheme: ColorScheme) => void
  updateCustomColorScheme: (name: string, scheme: ColorScheme) => void
  deleteCustomColorScheme: (name: string) => void
  setActiveColorSchemeLight: (name: string) => void
  setActiveColorSchemeDark: (name: string) => void
  getActiveColorScheme: (mode: 'light' | 'dark') => ColorScheme
  exportColorSchemes: () => string
  importColorSchemes: (json: string) => boolean
  // Sound and notifications
  setSoundEnabled: (enabled: boolean) => void
  setSoundVolume: (volume: number) => void
  setEventSoundEnabled: (event: SoundEvent, enabled: boolean) => void
  setEventSoundFile: (event: SoundEvent, soundFile: string) => void
  setNotificationsEnabled: (enabled: boolean) => void
  updateSoundSettings: (settings: Partial<SoundSettings>) => void
  testPlaySound: (soundFile: string) => Promise<void>
  // MCP server management
  setMcpEnabled: (enabled: boolean) => void
  addMcpServer: (server: MCPServerConfig) => void
  updateMcpServer: (id: string, server: MCPServerConfig) => void
  deleteMcpServer: (id: string) => void
  connectMcpServer: (id: string) => Promise<void>
  disconnectMcpServer: (id: string) => Promise<void>
  connectAllMcpServers: () => Promise<void>
  disconnectAllMcpServers: () => Promise<void>
  refreshMcpServerStatuses: () => void
  // MCP Tools settings
  setEnableMCPTools: (enabled: boolean) => void
  setMcpToolsMaxCalls: (maxCalls: number) => void
  setMcpToolsShowInMessages: (show: boolean) => void
  // Shortcut methods
  updateShortcut: (id: string, updates: Partial<any>) => void
  resetShortcut: (id: string) => void
  resetAllShortcuts: () => void
  setAnimationsEnabled: (enabled: boolean) => void
  setAnimationDuration: (duration: number) => void
  updateShortcutSettings: (settings: Partial<any>) => void
}

// Load settings from localStorage
const loadSettings = (): Settings => {
  try {
    const saved = localStorage.getItem('appSettings')
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
    }
  } catch (error) {
    console.error('[SettingsStore] Error loading settings:', error)
  }
  return DEFAULT_SETTINGS
}

// Save settings to localStorage
const saveSettings = (settings: Partial<Settings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('appSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[SettingsStore] Error saving settings:', error)
  }
}

/**
 * Main settings store - delegates to specialized stores where appropriate
 * This maintains backward compatibility while using the new modular architecture
 */
export const useSettingsStore = create<SettingsState>((set, get) => {
  // Create shortcut methods
  const shortcuts = createShortcutMethods(get, set, saveSettings)

  return {
    ...loadSettings(),
    openaiApiKey: null,
    anthropicApiKey: null,
    openrouterApiKey: null,
    ollamaEndpoint: loadSettings().ollamaEndpoint || 'http://localhost:11434',
    ollamaEnabled: false,
    ollamaStatus: 'offline',
    ...shortcuts,
    ollamaModels: [],
    openaiModels: [],
    anthropicModels: [],
    openrouterModels: [],
    loadingOpenAIModels: false,
    loadingAnthropicModels: false,
    openaiModelsError: null,
    anthropicModelsError: null,
    openrouterModelsError: null,
    loadingOpenRouterModels: false,
    showAdvancedSettings: false,
    isSettingsOpen: false,
    logOllamaApiCalls: false,
    mcpServerStatuses: [],

    loadApiKeys: async () => {
      await useApiKeysStore.getState().loadApiKeys()
      const apiKeys = useApiKeysStore.getState()
      set({
        openaiApiKey: apiKeys.openaiApiKey,
        anthropicApiKey: apiKeys.anthropicApiKey,
        openrouterApiKey: apiKeys.openrouterApiKey
      })

      // Fetch models
      const state = get()
      const modelFetchPromises: Promise<void>[] = []

      if (apiKeys.openaiApiKey && state.openaiEnabled) {
        modelFetchPromises.push(get().fetchOpenAIModels())
      }
      if (apiKeys.anthropicApiKey && state.anthropicEnabled) {
        modelFetchPromises.push(get().fetchAnthropicModels())
      }
      if (apiKeys.openrouterApiKey && state.openrouterEnabled) {
        modelFetchPromises.push(get().fetchOpenRouterModels())
      }

      if (modelFetchPromises.length > 0) {
        await Promise.all(modelFetchPromises)
      }
    },

    saveApiKey: async (provider: string, key: string) => {
      await useApiKeysStore.getState().saveApiKey(provider, key)
      const apiKeys = useApiKeysStore.getState()

      if (provider === 'openai') {
        set({ openaiApiKey: apiKeys.openaiApiKey })
        if (key) await get().fetchOpenAIModels()
      } else if (provider === 'anthropic') {
        set({ anthropicApiKey: apiKeys.anthropicApiKey })
        if (key) await get().fetchAnthropicModels()
      } else if (provider === 'openrouter') {
        set({ openrouterApiKey: apiKeys.openrouterApiKey })
        if (key) await get().fetchOpenRouterModels()
      }
    },

    deleteApiKey: async (provider: string) => {
      await useApiKeysStore.getState().deleteApiKey(provider)
      const apiKeys = useApiKeysStore.getState()

      if (provider === 'openai') {
        set({ openaiApiKey: apiKeys.openaiApiKey })
      } else if (provider === 'anthropic') {
        set({ anthropicApiKey: apiKeys.anthropicApiKey })
      } else if (provider === 'openrouter') {
        set({ openrouterApiKey: apiKeys.openrouterApiKey })
      }
    },

    setTheme: (theme) => {
      useThemeStore.getState().setTheme(theme)
      saveSettings({ theme })
      set({ theme })
    },

    setFontSize: (fontSize) => {
      useThemeStore.getState().setFontSize(fontSize)
      saveSettings({ fontSize })
      set({ fontSize })
    },

    setTemperature: (temperature) => {
      saveSettings({ temperature })
      set({ temperature })
    },

    setMaxTokens: (maxTokens) => {
      saveSettings({ maxTokens })
      set({ maxTokens })
    },

    setInitialInstructions: (initialInstructions) => {
      saveSettings({ initialInstructions })
      set({ initialInstructions })
    },

    setEnvironmentEnabled: (environmentEnabled) => {
      saveSettings({ environmentEnabled })
      set({ environmentEnabled })
    },

    setAssistantName: (assistantName) => {
      saveSettings({ assistantName })
      set({ assistantName })
    },

    setUserName: (userName) => {
      saveSettings({ userName })
      set({ userName })
    },

    setResponseStyle: (responseStyle) => {
      saveSettings({ responseStyle })
      set({ responseStyle })
    },

    setUserCity: (userCity) => {
      saveSettings({ userCity })
      set({ userCity })
    },

    setBackdropBlurEnabled: (backdropBlurEnabled) => {
      useThemeStore.getState().setBackdropBlurEnabled(backdropBlurEnabled)
      saveSettings({ backdropBlurEnabled })
      set({ backdropBlurEnabled })
    },

    setShowFPSCounter: (showFPSCounter) => {
      saveSettings({ showFPSCounter })
      set({ showFPSCounter })
    },

    setShowFPSDetails: (showFPSDetails) => {
      saveSettings({ showFPSDetails })
      set({ showFPSDetails })
    },

    setLanguage: (language) => {
      saveSettings({ language })
      set({ language })
      i18n.changeLanguage(language)
    },

    toggleSettings: () => {
      set((state) => ({ isSettingsOpen: !state.isSettingsOpen }))
    },

    setOllamaEndpoint: (ollamaEndpoint) => {
      useProviderStore.getState().setOllamaEndpoint(ollamaEndpoint)
      saveSettings({ ollamaEndpoint })
      set({ ollamaEndpoint })
    },

    setShowAdvancedSettings: (showAdvancedSettings) => {
      set({ showAdvancedSettings })
    },

    toggleOllamaEnabled: async () => {
      await useProviderStore.getState().toggleOllamaEnabled()
      const provider = useProviderStore.getState()
      set({
        ollamaEnabled: provider.ollamaEnabled,
        ollamaStatus: provider.ollamaStatus,
        ollamaModels: provider.ollamaModels
      })
    },

    checkOllamaStatus: async () => {
      await useProviderStore.getState().checkOllamaStatus()
      const provider = useProviderStore.getState()
      set({ ollamaStatus: provider.ollamaStatus })
    },

    fetchOllamaModels: async () => {
      await useProviderStore.getState().fetchOllamaModels()
      const provider = useProviderStore.getState()
      set({ ollamaModels: provider.ollamaModels })
    },

    setLogOllamaApiCalls: (logOllamaApiCalls) => {
      useProviderStore.getState().setLogOllamaApiCalls(logOllamaApiCalls)
      set({ logOllamaApiCalls })
    },

    setCameraEnabled: (cameraEnabled) => {
      saveSettings({ cameraEnabled })
      set({ cameraEnabled })
    },

    setMicrophoneEnabled: (microphoneEnabled) => {
      saveSettings({ microphoneEnabled })
      set({ microphoneEnabled })
    },

    setSelectedCameraId: (selectedCameraId) => {
      saveSettings({ selectedCameraId })
      set({ selectedCameraId })
    },

    setSelectedMicrophoneId: (selectedMicrophoneId) => {
      saveSettings({ selectedMicrophoneId })
      set({ selectedMicrophoneId })
    },

    setWhisperMode: (whisperMode) => {
      saveSettings({ whisperMode })
      set({ whisperMode })
    },

    setWhisperApiKey: (whisperApiKey) => {
      useApiKeysStore.getState().setWhisperApiKey(whisperApiKey)
      saveSettings({ whisperApiKey })
      set({ whisperApiKey })
    },

    setWhisperApiEndpoint: (whisperApiEndpoint) => {
      saveSettings({ whisperApiEndpoint })
      set({ whisperApiEndpoint })
    },

    setOpenaiEnabled: (openaiEnabled) => {
      useProviderStore.getState().setOpenaiEnabled(openaiEnabled)
      saveSettings({ openaiEnabled })
      set({ openaiEnabled })
    },

    setAnthropicEnabled: (anthropicEnabled) => {
      useProviderStore.getState().setAnthropicEnabled(anthropicEnabled)
      saveSettings({ anthropicEnabled })
      set({ anthropicEnabled })
    },

    setOpenrouterEnabled: (openrouterEnabled) => {
      useProviderStore.getState().setOpenrouterEnabled(openrouterEnabled)
      saveSettings({ openrouterEnabled })
      set({ openrouterEnabled })
    },

    addCustomProvider: (provider) => {
      useProviderStore.getState().addCustomProvider(provider)
      const providerState = useProviderStore.getState()
      saveSettings({ customProviders: providerState.customProviders })
      set({ customProviders: providerState.customProviders })
    },

    updateCustomProvider: (index, provider) => {
      useProviderStore.getState().updateCustomProvider(index, provider)
      const providerState = useProviderStore.getState()
      saveSettings({ customProviders: providerState.customProviders })
      set({ customProviders: providerState.customProviders })
    },

    deleteCustomProvider: (index) => {
      useProviderStore.getState().deleteCustomProvider(index)
      const providerState = useProviderStore.getState()
      saveSettings({ customProviders: providerState.customProviders })
      set({ customProviders: providerState.customProviders })
    },

    fetchOpenAIModels: async () => {
      const apiKey = get().openaiApiKey
      if (!apiKey) return

      await useProviderStore.getState().fetchOpenAIModels(apiKey)
      const provider = useProviderStore.getState()
      set({
        openaiModels: provider.openaiModels,
        openaiModelsError: provider.openaiModelsError,
        loadingOpenAIModels: provider.loadingOpenAIModels
      })
    },

    fetchAnthropicModels: async () => {
      const apiKey = get().anthropicApiKey
      if (!apiKey) return

      await useProviderStore.getState().fetchAnthropicModels(apiKey)
      const provider = useProviderStore.getState()
      set({
        anthropicModels: provider.anthropicModels,
        anthropicModelsError: provider.anthropicModelsError,
        loadingAnthropicModels: provider.loadingAnthropicModels
      })
    },

    fetchOpenRouterModels: async () => {
      const apiKey = get().openrouterApiKey
      if (!apiKey) return

      await useProviderStore.getState().fetchOpenRouterModels(apiKey)
      const provider = useProviderStore.getState()
      set({
        openrouterModels: provider.openrouterModels,
        openrouterModelsError: provider.openrouterModelsError,
        loadingOpenRouterModels: provider.loadingOpenRouterModels
      })
    },

    setOpenAIModel: (openaiModel) => {
      useProviderStore.getState().setOpenAIModel(openaiModel)
      saveSettings({ openaiModel })
      set({ openaiModel })
    },

    setAnthropicModel: (anthropicModel) => {
      useProviderStore.getState().setAnthropicModel(anthropicModel)
      saveSettings({ anthropicModel })
      set({ anthropicModel })
    },

    setOpenRouterModel: (openrouterModel) => {
      useProviderStore.getState().setOpenRouterModel(openrouterModel)
      saveSettings({ openrouterModel })
      set({ openrouterModel })
    },

    setFullLogsEnabled: (fullLogsEnabled) => {
      saveSettings({ fullLogsEnabled })
      set({ fullLogsEnabled })
      apiLogger.setFullLogsEnabled(fullLogsEnabled)
    },

    setShowTokenInfo: (showTokenInfo) => {
      saveSettings({ showTokenInfo })
      set({ showTokenInfo })
    },

    setShowContextBar: (showContextBar) => {
      saveSettings({ showContextBar })
      set({ showContextBar })
    },

    setSystemPromptEnabled: (systemPromptEnabled) => {
      saveSettings({ systemPromptEnabled })
      set({ systemPromptEnabled })
    },

    setSystemPromptAutoRefresh: (systemPromptAutoRefresh) => {
      saveSettings({ systemPromptAutoRefresh })
      set({ systemPromptAutoRefresh })
    },

    setSystemPromptRefreshMinutes: (systemPromptRefreshMinutes) => {
      saveSettings({ systemPromptRefreshMinutes })
      set({ systemPromptRefreshMinutes })
    },

    setSystemPromptRefreshMessages: (systemPromptRefreshMessages) => {
      saveSettings({ systemPromptRefreshMessages })
      set({ systemPromptRefreshMessages })
    },

    setSystemPromptPreset: (systemPromptPreset) => {
      saveSettings({ systemPromptPreset })
      set({ systemPromptPreset })
    },

    setSystemPromptCustomInstructions: (systemPromptCustomInstructions) => {
      saveSettings({ systemPromptCustomInstructions })
      set({ systemPromptCustomInstructions })
    },

    setSystemPromptUserTimezone: (systemPromptUserTimezone) => {
      saveSettings({ systemPromptUserTimezone })
      set({ systemPromptUserTimezone })
    },

    // Color scheme management - delegate to themeStore
    addCustomColorScheme: (scheme) => {
      useThemeStore.getState().addCustomColorScheme(scheme)
      const theme = useThemeStore.getState()
      saveSettings({ customColorSchemes: theme.customColorSchemes })
      set({ customColorSchemes: theme.customColorSchemes })
    },

    updateCustomColorScheme: (name, scheme) => {
      useThemeStore.getState().updateCustomColorScheme(name, scheme)
      const theme = useThemeStore.getState()
      saveSettings({ customColorSchemes: theme.customColorSchemes })
      set({ customColorSchemes: theme.customColorSchemes })
    },

    deleteCustomColorScheme: (name) => {
      useThemeStore.getState().deleteCustomColorScheme(name)
      const theme = useThemeStore.getState()
      saveSettings({
        customColorSchemes: theme.customColorSchemes,
        activeColorSchemeLight: theme.activeColorSchemeLight,
        activeColorSchemeDark: theme.activeColorSchemeDark
      })
      set({
        customColorSchemes: theme.customColorSchemes,
        activeColorSchemeLight: theme.activeColorSchemeLight,
        activeColorSchemeDark: theme.activeColorSchemeDark
      })
    },

    setActiveColorSchemeLight: (name) => {
      useThemeStore.getState().setActiveColorSchemeLight(name)
      saveSettings({ activeColorSchemeLight: name })
      set({ activeColorSchemeLight: name })
    },

    setActiveColorSchemeDark: (name) => {
      useThemeStore.getState().setActiveColorSchemeDark(name)
      saveSettings({ activeColorSchemeDark: name })
      set({ activeColorSchemeDark: name })
    },

    getActiveColorScheme: (mode) => {
      return useThemeStore.getState().getActiveColorScheme(mode)
    },

    exportColorSchemes: () => {
      return useThemeStore.getState().exportColorSchemes()
    },

    importColorSchemes: (json) => {
      const result = useThemeStore.getState().importColorSchemes(json)
      if (result) {
        const theme = useThemeStore.getState()
        saveSettings({
          customColorSchemes: theme.customColorSchemes,
          activeColorSchemeLight: theme.activeColorSchemeLight,
          activeColorSchemeDark: theme.activeColorSchemeDark
        })
        set({
          customColorSchemes: theme.customColorSchemes,
          activeColorSchemeLight: theme.activeColorSchemeLight,
          activeColorSchemeDark: theme.activeColorSchemeDark
        })
      }
      return result
    },

    // Sound and notifications - delegate to soundStore
    setSoundEnabled: (enabled) => {
      useSoundStore.getState().setSoundEnabled(enabled)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    setSoundVolume: (volume) => {
      useSoundStore.getState().setSoundVolume(volume)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    setEventSoundEnabled: (event, enabled) => {
      useSoundStore.getState().setEventSoundEnabled(event, enabled)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    setEventSoundFile: (event, soundFile) => {
      useSoundStore.getState().setEventSoundFile(event, soundFile)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    setNotificationsEnabled: (enabled) => {
      useSoundStore.getState().setNotificationsEnabled(enabled)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    updateSoundSettings: (settings) => {
      useSoundStore.getState().updateSoundSettings(settings)
      const sound = useSoundStore.getState()
      saveSettings({ soundSettings: sound.soundSettings })
      set({ soundSettings: sound.soundSettings })
    },

    testPlaySound: async (soundFile) => {
      await useSoundStore.getState().testPlaySound(soundFile)
    },

    factoryReset: async () => {
      await perfMonitor.measureAsync('SettingsStore: Factory Reset', async () => {
        try {
          // Clear localStorage
          localStorage.removeItem('appSettings')
          localStorage.removeItem('selectedModel')
          localStorage.removeItem('ollamaEnabled')
          localStorage.removeItem('logOllamaApiCalls')
          localStorage.removeItem('themeSettings')
          localStorage.removeItem('providerSettings')
          localStorage.removeItem('soundSettings')
          localStorage.removeItem('mcpSettings')
          localStorage.removeItem('advancedSettings')

          // Clear API keys
          await electronService.saveApiKey('openai', '')
          await electronService.saveApiKey('anthropic', '')
          await electronService.saveApiKey('openrouter', '')

          // Reset state to defaults
          set({
            ...DEFAULT_SETTINGS,
            openaiApiKey: null,
            anthropicApiKey: null,
            openrouterApiKey: null,
            ollamaEndpoint: 'http://localhost:11434',
            ollamaEnabled: false,
            ollamaStatus: 'offline',
            ollamaModels: [],
            openaiModels: [],
            anthropicModels: [],
            openrouterModels: [],
            loadingOpenAIModels: false,
            loadingAnthropicModels: false,
            loadingOpenRouterModels: false,
            showAdvancedSettings: false,
            openaiModelsError: null,
            anthropicModelsError: null,
            openrouterModelsError: null,
            logOllamaApiCalls: false
          })

          window.location.reload()
        } catch (error) {
          console.error('[SettingsStore] Error performing factory reset:', error)
          throw error
        }
      })
    },

    // MCP server management - delegate to mcpStore
    setMcpEnabled: (mcpEnabled) => {
      useMcpStore.getState().setMcpEnabled(mcpEnabled)
      saveSettings({ mcpEnabled })
      set({ mcpEnabled })
    },

    addMcpServer: (server) => {
      useMcpStore.getState().addMcpServer(server)
      const mcp = useMcpStore.getState()
      saveSettings({ mcpServers: mcp.mcpServers })
      set({ mcpServers: mcp.mcpServers })
    },

    updateMcpServer: (id, server) => {
      useMcpStore.getState().updateMcpServer(id, server)
      const mcp = useMcpStore.getState()
      saveSettings({ mcpServers: mcp.mcpServers })
      set({ mcpServers: mcp.mcpServers })
    },

    deleteMcpServer: (id) => {
      useMcpStore.getState().deleteMcpServer(id)
      const mcp = useMcpStore.getState()
      saveSettings({ mcpServers: mcp.mcpServers })
      set({ mcpServers: mcp.mcpServers })
    },

    connectMcpServer: async (id) => {
      await useMcpStore.getState().connectMcpServer(id)
    },

    disconnectMcpServer: async (id) => {
      await useMcpStore.getState().disconnectMcpServer(id)
    },

    connectAllMcpServers: async () => {
      await useMcpStore.getState().connectAllMcpServers()
    },

    disconnectAllMcpServers: async () => {
      await useMcpStore.getState().disconnectAllMcpServers()
    },

    refreshMcpServerStatuses: async () => {
      await useMcpStore.getState().refreshMcpServerStatuses()
      const mcp = useMcpStore.getState()
      set({ mcpServerStatuses: mcp.mcpServerStatuses })
    },

    setEnableMCPTools: (enableMCPTools) => {
      useMcpStore.getState().setEnableMCPTools(enableMCPTools)
      saveSettings({ enableMCPTools })
      set({ enableMCPTools })
    },

    setMcpToolsMaxCalls: (mcpToolsMaxCalls) => {
      useMcpStore.getState().setMcpToolsMaxCalls(mcpToolsMaxCalls)
      saveSettings({ mcpToolsMaxCalls })
      set({ mcpToolsMaxCalls })
    },

    setMcpToolsShowInMessages: (mcpToolsShowInMessages) => {
      useMcpStore.getState().setMcpToolsShowInMessages(mcpToolsShowInMessages)
      saveSettings({ mcpToolsShowInMessages })
      set({ mcpToolsShowInMessages })
    }
  }
})

// Export specialized stores for direct use in new code
export {
  useApiKeysStore,
  useThemeStore,
  useProviderStore,
  useSoundStore,
  useMcpStore,
  useAdvancedStore
}
