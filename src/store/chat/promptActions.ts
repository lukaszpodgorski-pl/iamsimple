import { StateCreator } from 'zustand'
import { ChatState } from './types'
import { useSettingsStore } from '../settingsStore'
import { ManagerFactory } from '../../services/systemPrompt'
import { buildPromptConfig } from './utils'

export const createPromptActions: StateCreator<ChatState, [], [], Pick<ChatState, 'initializePromptManager' | 'updatePromptManager'>> = (set, get) => ({
  initializePromptManager: () => {
    const { selectedModel } = get()
    const settings = useSettingsStore.getState()

    // Only initialize if system prompt is enabled
    if (!settings.systemPromptEnabled) {
      set({ promptManager: null })
      return
    }

    try {
      // Detect model type from provider
      const modelType = ManagerFactory.detectModelType(
        selectedModel.provider,
        selectedModel.id
      )

      // Build configuration
      const config = buildPromptConfig(settings)

      // Create manager with auto-refresh settings
      const autoRefreshMinutes = settings.systemPromptAutoRefresh
        ? settings.systemPromptRefreshMinutes
        : 0

      const autoRefreshMessages = settings.systemPromptAutoRefresh
        ? settings.systemPromptRefreshMessages
        : 0

      const manager = ManagerFactory.create(
        modelType,
        config,
        autoRefreshMinutes,
        autoRefreshMessages
      )

      set({ promptManager: manager })
      console.log('[ChatStore] System Prompt Manager initialized:', {
        modelType,
        preset: settings.systemPromptPreset,
        autoRefreshMinutes,
        autoRefreshMessages
      })
    } catch (error) {
      console.error('[ChatStore] Error initializing System Prompt Manager:', error)
      set({ promptManager: null })
    }
  },

  updatePromptManager: () => {
    const settings = useSettingsStore.getState()
    const { promptManager } = get()

    // If system prompt is disabled, clear manager
    if (!settings.systemPromptEnabled) {
      set({ promptManager: null })
      return
    }

    // If manager exists, update its configuration
    if (promptManager) {
      const config = buildPromptConfig(settings)
      promptManager.updateConfig(config)
      console.log('[ChatStore] System Prompt Manager configuration updated')
    } else {
      // Initialize if it doesn't exist
      get().initializePromptManager()
    }
  }
})