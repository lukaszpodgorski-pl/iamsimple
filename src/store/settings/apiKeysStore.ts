import { create } from 'zustand'
import { electronService } from '../../services/electronService'
import { perfMonitor } from '../../utils/performance'

interface ApiKeysState {
  openaiApiKey: string | null
  anthropicApiKey: string | null
  openrouterApiKey: string | null
  whisperApiKey: string | null

  loadApiKeys: () => Promise<void>
  saveApiKey: (provider: string, key: string) => Promise<void>
  deleteApiKey: (provider: string) => Promise<void>
  setWhisperApiKey: (key: string | null) => void
}

export const useApiKeysStore = create<ApiKeysState>((set) => ({
  openaiApiKey: null,
  anthropicApiKey: null,
  openrouterApiKey: null,
  whisperApiKey: null,

  loadApiKeys: async () => {
    await perfMonitor.measureAsync('ApiKeysStore: Load API Keys', async () => {
      try {
        const [openaiApiKey, anthropicApiKey, openrouterApiKey] = await Promise.all([
          electronService.getApiKey('openai'),
          electronService.getApiKey('anthropic'),
          electronService.getApiKey('openrouter')
        ])

        set({ openaiApiKey, anthropicApiKey, openrouterApiKey })
      } catch (error) {
        console.error('[ApiKeysStore] Error loading API keys:', error)
      }
    })
  },

  saveApiKey: async (provider: string, key: string) => {
    await perfMonitor.measureAsync(`ApiKeysStore: Save ${provider} API Key`, async () => {
      try {
        await electronService.saveApiKey(provider, key)

        if (provider === 'openai') {
          set({ openaiApiKey: key })
        } else if (provider === 'anthropic') {
          set({ anthropicApiKey: key })
        } else if (provider === 'openrouter') {
          set({ openrouterApiKey: key })
        }

        perfMonitor.logStateChange('ApiKeysStore', `${provider} API key saved`)
      } catch (error) {
        console.error(`[ApiKeysStore] Error saving ${provider} API key:`, error)
        throw error
      }
    })
  },

  deleteApiKey: async (provider: string) => {
    try {
      await electronService.saveApiKey(provider, '')

      if (provider === 'openai') {
        set({ openaiApiKey: null })
      } else if (provider === 'anthropic') {
        set({ anthropicApiKey: null })
      } else if (provider === 'openrouter') {
        set({ openrouterApiKey: null })
      }

      perfMonitor.logStateChange('ApiKeysStore', `${provider} API key deleted`)
    } catch (error) {
      console.error(`[ApiKeysStore] Error deleting ${provider} API key:`, error)
    }
  },

  setWhisperApiKey: (whisperApiKey) => {
    set({ whisperApiKey })
    perfMonitor.logStateChange('ApiKeysStore', `Whisper API key ${whisperApiKey ? 'set' : 'cleared'}`)
  }
}))
