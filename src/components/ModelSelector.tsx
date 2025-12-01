import React, { useState, useMemo } from 'react'
import { ChevronDown } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import { useSettingsStore } from '../store/settingsStore'
import { AIModel } from '../types/chat'

export const ModelSelector: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const selectedModel = useChatStore((state) => state.selectedModel)
  const setSelectedModel = useChatStore((state) => state.setSelectedModel)
  const toggleSettings = useSettingsStore((state) => state.toggleSettings)
  
  const ollamaEnabled = useSettingsStore((state) => state.ollamaEnabled)
  const ollamaStatus = useSettingsStore((state) => state.ollamaStatus)
  const ollamaModels = useSettingsStore((state) => state.ollamaModels)
  
  // Get API keys and enabled states
  const openaiApiKey = useSettingsStore((state) => state.openaiApiKey)
  const anthropicApiKey = useSettingsStore((state) => state.anthropicApiKey)
  const openrouterApiKey = useSettingsStore((state) => state.openrouterApiKey)
  const openaiEnabled = useSettingsStore((state) => state.openaiEnabled)
  const anthropicEnabled = useSettingsStore((state) => state.anthropicEnabled)
  const openrouterEnabled = useSettingsStore((state) => state.openrouterEnabled)
  
  // Get selected models from settings
  const openaiModel = useSettingsStore((state) => state.openaiModel)
  const anthropicModel = useSettingsStore((state) => state.anthropicModel)
  const openrouterModel = useSettingsStore((state) => state.openrouterModel)
  const openaiModels = useSettingsStore((state) => state.openaiModels)
  const anthropicModels = useSettingsStore((state) => state.anthropicModels)
  const openrouterModels = useSettingsStore((state) => state.openrouterModels)

  // Convert Ollama models to AIModel format
  const ollamaAIModels: AIModel[] = useMemo(() => {
    if (!ollamaEnabled || ollamaStatus !== 'online') {
      return []
    }

    return ollamaModels.map(model => ({
      id: model.name,
      name: model.name.charAt(0).toUpperCase() + model.name.slice(1),
      provider: 'ollama' as const,
      contextWindow: 8192,
      description: `Local model (${(model.size / 1024 / 1024 / 1024).toFixed(1)} GB)`
    }))
  }, [ollamaEnabled, ollamaStatus, ollamaModels])

  // Combine all models - filter based on what's enabled and configured
  const allModels = useMemo(() => {
    const models: AIModel[] = []
    
    // Add OpenAI models if enabled and has API key
    if (openaiEnabled && openaiApiKey) {
      if (openaiModel && openaiModels.length > 0) {
        // If user has selected a specific model, only show that one
        const selectedOpenAIModel = openaiModels.find(m => m.id === openaiModel)
        if (selectedOpenAIModel) {
          models.push({
            id: selectedOpenAIModel.id,
            name: selectedOpenAIModel.name,
            provider: 'openai' as const,
            contextWindow: 128000,
            description: selectedOpenAIModel.description
          })
        }
      }
    }
    
    // Add Anthropic models if enabled and has API key
    if (anthropicEnabled && anthropicApiKey) {
      if (anthropicModel && anthropicModels.length > 0) {
        // If user has selected a specific model, only show that one
        const selectedAnthropicModel = anthropicModels.find(m => m.id === anthropicModel)
        if (selectedAnthropicModel) {
          models.push({
            id: selectedAnthropicModel.id,
            name: selectedAnthropicModel.name,
            provider: 'claude' as const,
            contextWindow: 200000,
            description: selectedAnthropicModel.description
          })
        }
      }
    }
    
    // Add OpenRouter models if enabled and has API key
    if (openrouterEnabled && openrouterApiKey) {
      if (openrouterModel && openrouterModels.length > 0) {
        // If user has selected a specific model, only show that one
        const selectedOpenRouterModel = openrouterModels.find(m => m.id === openrouterModel)
        if (selectedOpenRouterModel) {
          models.push({
            id: selectedOpenRouterModel.id,
            name: selectedOpenRouterModel.name,
            provider: 'openrouter' as const,
            contextWindow: 128000,
            description: selectedOpenRouterModel.description
          })
        }
      }
    }
    
    // Add Ollama models if enabled and online
    if (ollamaEnabled && ollamaStatus === 'online' && ollamaAIModels.length > 0) {
      models.push(...ollamaAIModels)
    }
    
    return models
  }, [
    openaiEnabled, openaiApiKey, openaiModel, openaiModels,
    anthropicEnabled, anthropicApiKey, anthropicModel, anthropicModels,
    openrouterEnabled, openrouterApiKey, openrouterModel, openrouterModels,
    ollamaEnabled, ollamaStatus, ollamaAIModels
  ])

  // Check if any API is configured
  const hasAnyConfiguration = useMemo(() => {
    return (openaiEnabled && openaiApiKey) ||
           (anthropicEnabled && anthropicApiKey) ||
           (openrouterEnabled && openrouterApiKey) ||
           (ollamaEnabled && ollamaStatus === 'online')
  }, [openaiEnabled, openaiApiKey, anthropicEnabled, anthropicApiKey, 
      openrouterEnabled, openrouterApiKey, ollamaEnabled, ollamaStatus])

  // Group models by provider
  const groupedModels = useMemo(() => {
    const groups: Record<string, AIModel[]> = {
      openai: [],
      claude: [],
      openrouter: [],
      ollama: []
    }

    allModels.forEach(model => {
      if (groups[model.provider]) {
        groups[model.provider].push(model)
      }
    })

    return groups
  }, [allModels])

  const handleSelectModel = (modelId: string) => {
    const model = allModels.find((m) => m.id === modelId)
    if (model) {
      setSelectedModel(model)
      setIsOpen(false)
    }
  }

  const providerNames: Record<string, string> = {
    openai: 'OpenAI',
    claude: 'Anthropic Claude',
    openrouter: 'OpenRouter',
    ollama: 'Ollama (Local)'
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-1.5 border rounded-lg transition-colors"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-secondary)'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
      >
        <span className="text-xs font-medium">
          {!hasAnyConfiguration ? 'Configure API Keys' : selectedModel.name}
        </span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-2 left-0 w-64 border rounded-lg shadow-xl z-20 max-h-96 overflow-y-auto custom-scrollbar"
            style={{
              backgroundColor: 'var(--dropdown-bg)',
              borderColor: 'var(--border-secondary)'
            }}>
            {!hasAnyConfiguration ? (
              <div className="p-4 text-center">
                <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                  No API keys configured. Please configure at least one provider in settings.
                </p>
                <button
                  onClick={() => {
                    setIsOpen(false)
                    toggleSettings()
                  }}
                  className="px-4 py-2 rounded-lg transition-colors text-sm"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
                >
                  Open Settings
                </button>
              </div>
            ) : allModels.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                  No models selected. Please select models in settings for your configured providers.
                </p>
                <button
                  onClick={() => {
                    setIsOpen(false)
                    toggleSettings()
                  }}
                  className="px-4 py-2 rounded-lg transition-colors text-sm"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
                >
                  Open Settings
                </button>
              </div>
            ) : (
              <>
                {Object.entries(groupedModels).map(([provider, models]) => {
                  if (models.length === 0) return null

                  return (
                    <div key={provider} className="border-b last:border-b-0" style={{ borderBottomColor: 'var(--border-primary)' }}>
                      <div className="px-3 py-2 text-xs font-semibold sticky top-0"
                        style={{
                          backgroundColor: 'var(--bg-secondary)',
                          color: 'var(--text-secondary)'
                        }}>
                        {providerNames[provider]}
                        {provider === 'ollama' && ollamaEnabled && ollamaStatus === 'online' && (
                          <span className="ml-2 inline-flex items-center">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-online)' }}></span>
                          </span>
                        )}
                      </div>
                      {models.map((model) => (
                        <button
                          key={model.id}
                          onClick={() => handleSelectModel(model.id)}
                          className="w-full text-left px-3 py-2 transition-colors"
                          style={selectedModel.id === model.id ? {
                            backgroundColor: 'var(--dropdown-active)'
                          } : {}}
                          onMouseEnter={(e) => {
                            if (selectedModel.id !== model.id) {
                              e.currentTarget.style.backgroundColor = 'var(--dropdown-hover)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (selectedModel.id !== model.id) {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            } else {
                              e.currentTarget.style.backgroundColor = 'var(--dropdown-active)'
                            }
                          }}
                        >
                          <div className="font-medium text-xs" style={{ color: 'var(--text-primary)' }}>{model.name}</div>
                          {model.description && (
                            <div className="text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                              {model.description}
                            </div>
                          )}
                          <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                            Context: {model.contextWindow.toLocaleString()} tokens
                          </div>
                        </button>
                      ))}
                    </div>
                  )
                })}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default ModelSelector