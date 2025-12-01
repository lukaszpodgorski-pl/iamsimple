import { create } from 'zustand'
import { CustomProvider } from '../../types/settings'
import { ModelInfo, fetchOpenAIModels, fetchAnthropicModels, fetchOpenRouterModels, ModelFetchError } from '../../services/modelService'
import { ollamaService, OllamaModel } from '../../services/ollamaService'
import { perfMonitor } from '../../utils/performance'

// Load/save helpers
const loadSettings = () => {
  try {
    const saved = localStorage.getItem('providerSettings')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('[ProviderStore] Error loading settings:', error)
  }
  return {
    openaiEnabled: true,
    anthropicEnabled: true,
    openrouterEnabled: false,
    ollamaEnabled: false,
    ollamaEndpoint: 'http://localhost:11434',
    openaiModel: null,
    anthropicModel: null,
    openrouterModel: null,
    customProviders: [],
    logOllamaApiCalls: false
  }
}

const saveSettings = (settings: Partial<ProviderSettings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('providerSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[ProviderStore] Error saving settings:', error)
  }
}

interface ProviderSettings {
  openaiEnabled: boolean
  anthropicEnabled: boolean
  openrouterEnabled: boolean
  ollamaEnabled: boolean
  ollamaEndpoint: string
  openaiModel: string | null
  anthropicModel: string | null
  openrouterModel: string | null
  customProviders: CustomProvider[]
  logOllamaApiCalls: boolean
}

interface ProviderState extends ProviderSettings {
  // Model lists
  openaiModels: ModelInfo[]
  anthropicModels: ModelInfo[]
  openrouterModels: ModelInfo[]
  ollamaModels: OllamaModel[]

  // Loading states
  loadingOpenAIModels: boolean
  loadingAnthropicModels: boolean
  loadingOpenRouterModels: boolean

  // Error states
  openaiModelsError: ModelFetchError | null
  anthropicModelsError: ModelFetchError | null
  openrouterModelsError: ModelFetchError | null

  // Ollama status
  ollamaStatus: 'online' | 'offline' | 'checking'

  // Provider enable/disable
  setOpenaiEnabled: (enabled: boolean) => void
  setAnthropicEnabled: (enabled: boolean) => void
  setOpenrouterEnabled: (enabled: boolean) => void
  toggleOllamaEnabled: () => Promise<void>

  // Model selection
  setOpenAIModel: (model: string | null) => void
  setAnthropicModel: (model: string | null) => void
  setOpenRouterModel: (model: string | null) => void

  // Model fetching
  fetchOpenAIModels: (apiKey: string) => Promise<void>
  fetchAnthropicModels: (apiKey: string) => Promise<void>
  fetchOpenRouterModels: (apiKey: string) => Promise<void>

  // Ollama
  setOllamaEndpoint: (endpoint: string) => void
  checkOllamaStatus: () => Promise<void>
  fetchOllamaModels: () => Promise<void>
  setLogOllamaApiCalls: (enabled: boolean) => void

  // Custom providers
  addCustomProvider: (provider: CustomProvider) => void
  updateCustomProvider: (index: number, provider: CustomProvider) => void
  deleteCustomProvider: (index: number) => void
}

export const useProviderStore = create<ProviderState>((set, get) => ({
  ...loadSettings(),

  // Model lists
  openaiModels: [],
  anthropicModels: [],
  openrouterModels: [],
  ollamaModels: [],

  // Loading states
  loadingOpenAIModels: false,
  loadingAnthropicModels: false,
  loadingOpenRouterModels: false,

  // Error states
  openaiModelsError: null,
  anthropicModelsError: null,
  openrouterModelsError: null,

  // Ollama status
  ollamaStatus: 'offline',

  setOpenaiEnabled: (openaiEnabled) => {
    saveSettings({ openaiEnabled })
    set({ openaiEnabled })
    perfMonitor.logStateChange('ProviderStore', `OpenAI provider ${openaiEnabled ? 'enabled' : 'disabled'}`)
  },

  setAnthropicEnabled: (anthropicEnabled) => {
    saveSettings({ anthropicEnabled })
    set({ anthropicEnabled })
    perfMonitor.logStateChange('ProviderStore', `Anthropic provider ${anthropicEnabled ? 'enabled' : 'disabled'}`)
  },

  setOpenrouterEnabled: (openrouterEnabled) => {
    saveSettings({ openrouterEnabled })
    set({ openrouterEnabled })
    perfMonitor.logStateChange('ProviderStore', `OpenRouter provider ${openrouterEnabled ? 'enabled' : 'disabled'}`)
  },

  toggleOllamaEnabled: async () => {
    const currentState = get().ollamaEnabled
    const newState = !currentState

    await perfMonitor.measureAsync(`ProviderStore: Toggle Ollama ${newState ? 'ON' : 'OFF'}`, async () => {
      saveSettings({ ollamaEnabled: newState })
      set({ ollamaEnabled: newState })

      if (newState) {
        await get().checkOllamaStatus()
        if (get().ollamaStatus === 'online') {
          await get().fetchOllamaModels()
        }
      } else {
        set({ ollamaModels: [], ollamaStatus: 'offline' })
      }
    })
  },

  setOpenAIModel: (openaiModel) => {
    saveSettings({ openaiModel })
    set({ openaiModel })
    perfMonitor.logStateChange('ProviderStore', `OpenAI model set to ${openaiModel || 'none'}`)
  },

  setAnthropicModel: (anthropicModel) => {
    saveSettings({ anthropicModel })
    set({ anthropicModel })
    perfMonitor.logStateChange('ProviderStore', `Anthropic model set to ${anthropicModel || 'none'}`)
  },

  setOpenRouterModel: (openrouterModel) => {
    saveSettings({ openrouterModel })
    set({ openrouterModel })
    perfMonitor.logStateChange('ProviderStore', `OpenRouter model set to ${openrouterModel || 'none'}`)
  },

  fetchOpenAIModels: async (apiKey: string) => {
    if (!apiKey) {
      console.warn('[ProviderStore] No OpenAI API key available')
      return
    }

    set({ loadingOpenAIModels: true, openaiModelsError: null })
    try {
      const result = await fetchOpenAIModels(apiKey)

      if (result.success && result.models) {
        const currentModel = get().openaiModel
        if (!currentModel && result.models.length > 0) {
          get().setOpenAIModel(result.models[0].id)
        }
        set({ openaiModels: result.models, openaiModelsError: null })
        perfMonitor.logStateChange('ProviderStore', `Fetched ${result.models.length} OpenAI models`)
      } else if (result.error) {
        set({ openaiModels: [], openaiModelsError: result.error })
        perfMonitor.logStateChange('ProviderStore', `Failed to fetch OpenAI models: ${result.error.message}`)
      }
    } catch (error) {
      console.error('[ProviderStore] Error fetching OpenAI models:', error)
      set({
        openaiModels: [],
        openaiModelsError: {
          status: 0,
          statusText: 'Network Error',
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      })
    } finally {
      set({ loadingOpenAIModels: false })
    }
  },

  fetchAnthropicModels: async (apiKey: string) => {
    if (!apiKey) {
      console.warn('[ProviderStore] No Anthropic API key available')
      return
    }

    set({ loadingAnthropicModels: true, anthropicModelsError: null })
    try {
      const result = await fetchAnthropicModels(apiKey)

      if (result.success && result.models) {
        const currentModel = get().anthropicModel
        if (!currentModel && result.models.length > 0) {
          get().setAnthropicModel(result.models[0].id)
        }
        set({ anthropicModels: result.models, anthropicModelsError: null })
        perfMonitor.logStateChange('ProviderStore', `Fetched ${result.models.length} Anthropic models`)
      } else if (result.error) {
        set({ anthropicModels: [], anthropicModelsError: result.error })
        perfMonitor.logStateChange('ProviderStore', `Failed to fetch Anthropic models: ${result.error.message}`)
      }
    } catch (error) {
      console.error('[ProviderStore] Error fetching Anthropic models:', error)
      set({
        anthropicModels: [],
        anthropicModelsError: {
          status: 0,
          statusText: 'Network Error',
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      })
    } finally {
      set({ loadingAnthropicModels: false })
    }
  },

  fetchOpenRouterModels: async (apiKey: string) => {
    if (!apiKey) {
      console.warn('[ProviderStore] No OpenRouter API key available')
      return
    }

    set({ loadingOpenRouterModels: true, openrouterModelsError: null })
    try {
      const result = await fetchOpenRouterModels(apiKey)

      if (result.success && result.models) {
        const currentModel = get().openrouterModel
        if (!currentModel && result.models.length > 0) {
          get().setOpenRouterModel(result.models[0].id)
        }
        set({ openrouterModels: result.models, openrouterModelsError: null })
        perfMonitor.logStateChange('ProviderStore', `Fetched ${result.models.length} OpenRouter models`)
      } else if (result.error) {
        set({ openrouterModels: [], openrouterModelsError: result.error })
        perfMonitor.logStateChange('ProviderStore', `Failed to fetch OpenRouter models: ${result.error.message}`)
      }
    } catch (error) {
      console.error('[ProviderStore] Error fetching OpenRouter models:', error)
      set({
        openrouterModels: [],
        openrouterModelsError: {
          status: 0,
          statusText: 'Network Error',
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      })
    } finally {
      set({ loadingOpenRouterModels: false })
    }
  },

  setOllamaEndpoint: (ollamaEndpoint) => {
    perfMonitor.logStateChange('ProviderStore', `Ollama endpoint changed to ${ollamaEndpoint}`)
    saveSettings({ ollamaEndpoint })
    ollamaService.setBaseUrl(ollamaEndpoint)
    set({ ollamaEndpoint })
  },

  checkOllamaStatus: async () => {
    await perfMonitor.measureAsync('ProviderStore: Check Ollama Status', async () => {
      set({ ollamaStatus: 'checking' })

      const endpoint = get().ollamaEndpoint
      ollamaService.setBaseUrl(endpoint)

      const isOnline = await ollamaService.checkConnection()
      set({ ollamaStatus: isOnline ? 'online' : 'offline' })

      perfMonitor.logStateChange('ProviderStore', `Ollama status: ${isOnline ? 'online' : 'offline'}`)
    })
  },

  fetchOllamaModels: async () => {
    await perfMonitor.measureAsync('ProviderStore: Fetch Ollama Models', async () => {
      try {
        const endpoint = get().ollamaEndpoint
        ollamaService.setBaseUrl(endpoint)

        const models = await ollamaService.listModels()
        set({ ollamaModels: models })

        perfMonitor.logStateChange('ProviderStore', `Fetched ${models.length} Ollama models`)
      } catch (error) {
        console.error('[ProviderStore] Error fetching Ollama models:', error)
        set({ ollamaModels: [] })
      }
    })
  },

  setLogOllamaApiCalls: (logOllamaApiCalls) => {
    saveSettings({ logOllamaApiCalls })
    set({ logOllamaApiCalls })
    perfMonitor.logStateChange('ProviderStore', `Ollama API calls logging ${logOllamaApiCalls ? 'enabled' : 'disabled'}`)
  },

  addCustomProvider: (provider) => {
    const customProviders = [...get().customProviders, provider]
    saveSettings({ customProviders })
    set({ customProviders })
    perfMonitor.logStateChange('ProviderStore', `Added custom provider: ${provider.name}`)
  },

  updateCustomProvider: (index, provider) => {
    const customProviders = [...get().customProviders]
    customProviders[index] = provider
    saveSettings({ customProviders })
    set({ customProviders })
    perfMonitor.logStateChange('ProviderStore', `Updated custom provider: ${provider.name}`)
  },

  deleteCustomProvider: (index) => {
    const customProviders = get().customProviders.filter((_, i) => i !== index)
    saveSettings({ customProviders })
    set({ customProviders })
    perfMonitor.logStateChange('ProviderStore', `Deleted custom provider at index ${index}`)
  }
}))
