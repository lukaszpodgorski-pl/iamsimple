import React from 'react'
import { Eye, EyeOff, RefreshCw } from 'lucide-react'
import { TextInput, TextArea } from './FormComponents'
import { CustomProvider } from '../../types/settings'

interface ApiKeysTabProps {
  // OpenAI
  openaiApiKey: string | null
  tempOpenAI: string
  showOpenAI: boolean
  setTempOpenAI: (value: string) => void
  setShowOpenAI: (show: boolean) => void
  openaiEnabled: boolean
  setOpenaiEnabled: (enabled: boolean) => void
  openaiModels: Array<{id: string, name: string, description?: string}>
  loadingOpenAIModels: boolean
  openaiModel: string | null
  setOpenAIModel: (model: string | null) => void
  openaiModelsError: {status: number, statusText: string, message: string} | null
  fetchOpenAIModels: () => Promise<void>
  
  // Anthropic
  anthropicApiKey: string | null
  tempAnthropic: string
  showAnthropic: boolean
  setTempAnthropic: (value: string) => void
  setShowAnthropic: (show: boolean) => void
  anthropicEnabled: boolean
  setAnthropicEnabled: (enabled: boolean) => void
  anthropicModels: Array<{id: string, name: string, description?: string}>
  loadingAnthropicModels: boolean
  anthropicModel: string | null
  setAnthropicModel: (model: string | null) => void
  anthropicModelsError: {status: number, statusText: string, message: string} | null
  fetchAnthropicModels: () => Promise<void>
  
  // OpenRouter
  openrouterApiKey: string | null
  tempOpenRouter: string
  showOpenRouter: boolean
  setTempOpenRouter: (value: string) => void
  setShowOpenRouter: (show: boolean) => void
  openrouterEnabled: boolean
  setOpenrouterEnabled: (enabled: boolean) => void
  openrouterModels: Array<{id: string, name: string, description?: string}>
  loadingOpenRouterModels: boolean
  openrouterModel: string | null
  setOpenRouterModel: (model: string | null) => void
  
  fetchOpenRouterModels: () => Promise<void>
  
  // Ollama
  tempOllama: string
  setTempOllama: (value: string) => void
  ollamaEnabled: boolean
  ollamaStatus: 'online' | 'offline' | 'checking'
  handleOllamaToggle: () => void
  handleRefreshOllama: () => void
  
  // Custom Providers
  customProviders: CustomProvider[]
  showCustomProviderForm: boolean
  setShowCustomProviderForm: (show: boolean) => void
  editingProviderIndex: number | null
  customProviderForm: {
    name: string
    baseUrl: string
    apiKey: string
    model: string
    enabled: boolean
    useCaCertificate: boolean
    caCertificate: string
  }
  setCustomProviderForm: (form: any) => void
  showCustomProviderApiKey: boolean
  setShowCustomProviderApiKey: (show: boolean) => void
  handleAddCustomProvider: () => void
  handleToggleCustomProvider: (index: number) => void
  handleEditCustomProvider: (index: number) => void
  handleCancelCustomProviderForm: () => void
  deleteCustomProvider: (index: number) => void
}

export const ApiKeysTab: React.FC<ApiKeysTabProps> = ({
  openaiApiKey,
  tempOpenAI,
  showOpenAI,
  setTempOpenAI,
  setShowOpenAI,
  openaiEnabled,
  setOpenaiEnabled,
  openaiModels,
  loadingOpenAIModels,
  openaiModel,
  setOpenAIModel,
  openaiModelsError,
  fetchOpenAIModels,
  
  anthropicApiKey,
  tempAnthropic,
  showAnthropic,
  setTempAnthropic,
  setShowAnthropic,
  anthropicEnabled,
  setAnthropicEnabled,
  anthropicModels,
  loadingAnthropicModels,
  anthropicModel,
  setAnthropicModel,
  anthropicModelsError,
  fetchAnthropicModels,
  
  openrouterApiKey,
  tempOpenRouter,
  showOpenRouter,
  setTempOpenRouter,
  setShowOpenRouter,
  openrouterEnabled,
  setOpenrouterEnabled,
  openrouterModels,
  loadingOpenRouterModels,
  openrouterModel,
  
  setOpenRouterModel,
  fetchOpenRouterModels,
  
  tempOllama,
  setTempOllama,
  ollamaEnabled,
  ollamaStatus,
  handleOllamaToggle,
  handleRefreshOllama,
  customProviders,
  showCustomProviderForm,
  setShowCustomProviderForm,
  editingProviderIndex,
  customProviderForm,
  setCustomProviderForm,
  showCustomProviderApiKey,
  setShowCustomProviderApiKey,
  handleAddCustomProvider,
  handleEditCustomProvider,
  handleToggleCustomProvider,
  handleCancelCustomProviderForm,
  deleteCustomProvider,
}) => {
  return (
    <div className="space-y-6">
      {/* OpenAI Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">OpenAI</h3>
          <button
            onClick={() => setOpenaiEnabled(!openaiEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: openaiEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                openaiEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        {openaiEnabled && (
          <div className="space-y-2">
            <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
              API Key {openaiApiKey && '(Saved)'}
            </label>
            <div className="relative">
              <TextInput
                type={showOpenAI ? 'text' : 'password'}
                value={tempOpenAI}
                onChange={setTempOpenAI}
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
                onClick={() => setShowOpenAI(!showOpenAI)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                {showOpenAI ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Get your API key from{' '}
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: 'var(--accent-primary-lighter)' }}>
                platform.openai.com/api-keys
              </a>
            </p>
            
            {/* Model Selection for OpenAI */}
            {(openaiApiKey || tempOpenAI) && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>Model</label>
                  <button
                    onClick={fetchOpenAIModels}
                    disabled={loadingOpenAIModels || !openaiApiKey}
                    className="text-xs disabled:opacity-50"
                    style={{ color: 'var(--accent-primary-lighter)' }}
                    onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary)')}
                    onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary-lighter)')}
                    title={!openaiApiKey ? "Save API key first to fetch models" : ""}
                  >
                    {loadingOpenAIModels ? 'Loading...' : 'Fetch Models'}
                  </button>
                </div>
                <select
                  value={openaiModel || ''}
                  onChange={(e) => setOpenAIModel(e.target.value || null)}
                  className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)',
                    '--tw-ring-color': 'var(--accent-primary)'
                  } as React.CSSProperties}
                  disabled={!openaiApiKey}
                >
                  <option value="">Select a model</option>
                  {openaiModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
                {openaiModelsError && (
                  <div className="mt-2 p-2 rounded text-xs"
                    style={{
                      backgroundColor: 'var(--error-bg-strong)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: 'var(--error-border)',
                      color: 'var(--error-text)'
                    }}>
                    Error: {openaiModelsError.message}
                  </div>
                )}
                {openaiModels.length === 0 && !loadingOpenAIModels && !openaiModelsError && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {openaiApiKey ? 'Click "Fetch Models" to load available models' : 'Save API key first, then fetch models'}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="border-t" style={{ borderTopColor: 'var(--border-secondary)' }}></div>

      {/* Anthropic Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Anthropic (Claude)</h3>
          <button
            onClick={() => setAnthropicEnabled(!anthropicEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: anthropicEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                anthropicEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        {anthropicEnabled && (
          <div className="space-y-2">
            <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
              API Key {anthropicApiKey && '(Saved)'}
            </label>
            <div className="relative">
              <TextInput
                type={showAnthropic ? 'text' : 'password'}
                value={tempAnthropic}
                onChange={setTempAnthropic}
                placeholder="sk-ant-..."
                className="w-full border rounded-lg px-4 py-2 pr-12 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowAnthropic(!showAnthropic)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                {showAnthropic ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Get your API key from{' '}
              <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: 'var(--accent-primary-lighter)' }}>
                console.anthropic.com
              </a>
            </p>
            
            {/* Model Selection for Anthropic */}
            {(anthropicApiKey || tempAnthropic) && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>Model</label>
                  <button
                    onClick={fetchAnthropicModels}
                    disabled={loadingAnthropicModels || !anthropicApiKey}
                    className="text-xs disabled:opacity-50"
                    style={{ color: 'var(--accent-primary-lighter)' }}
                    onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary)')}
                    onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary-lighter)')}
                    title={!anthropicApiKey ? "Save API key first to fetch models" : ""}
                  >
                    {loadingAnthropicModels ? 'Loading...' : 'Fetch Models'}
                  </button>
                </div>
                <select
                  value={anthropicModel || ''}
                  onChange={(e) => setAnthropicModel(e.target.value || null)}
                  className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)',
                    '--tw-ring-color': 'var(--accent-primary)'
                  } as React.CSSProperties}
                  disabled={!anthropicApiKey}
                >
                  <option value="">Select a model</option>
                  {anthropicModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
                {anthropicModelsError && (
                  <div className="mt-2 p-2 rounded text-xs"
                    style={{
                      backgroundColor: 'var(--error-bg-strong)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: 'var(--error-border)',
                      color: 'var(--error-text)'
                    }}>
                    Error: {anthropicModelsError.message}
                  </div>
                )}
                {anthropicModels.length === 0 && !loadingAnthropicModels && !anthropicModelsError && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {anthropicApiKey ? 'Click "Fetch Models" to load available models' : 'Save API key first, then fetch models'}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="border-t" style={{ borderTopColor: 'var(--border-secondary)' }}></div>

      {/* OpenRouter Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">OpenRouter</h3>
          <button
            onClick={() => setOpenrouterEnabled(!openrouterEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: openrouterEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                openrouterEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        {openrouterEnabled && (
          <div className="space-y-2">
            <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
              API Key {openrouterApiKey && '(Saved)'}
            </label>
            <div className="relative">
              <TextInput
                type={showOpenRouter ? 'text' : 'password'}
                value={tempOpenRouter}
                onChange={setTempOpenRouter}
                placeholder="sk-or-..."
                className="w-full border rounded-lg px-4 py-2 pr-12 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowOpenRouter(!showOpenRouter)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                {showOpenRouter ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Get your API key from{' '}
              <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: 'var(--accent-primary-lighter)' }}>
                openrouter.ai/keys
              </a>
            </p>
            
            {/* Model Selection for OpenRouter */}
            {(openrouterApiKey || tempOpenRouter) && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>Model</label>
                  <button
                    onClick={fetchOpenRouterModels}
                    disabled={loadingOpenRouterModels || !openrouterApiKey}
                    className="text-xs disabled:opacity-50"
                    style={{ color: 'var(--accent-primary-lighter)' }}
                    onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary)')}
                    onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.color = 'var(--accent-primary-lighter)')}
                    title={!openrouterApiKey ? "Save API key first to fetch models" : ""}
                  >
                    {loadingOpenRouterModels ? 'Loading...' : 'Fetch Models'}
                  </button>
                </div>
                <select
                  value={openrouterModel || ''}
                  onChange={(e) => setOpenRouterModel(e.target.value || null)}
                  className="w-full rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)',
                    '--tw-ring-color': 'var(--accent-primary)'
                  } as React.CSSProperties}
                  disabled={!openrouterApiKey}
                >
                  <option value="">Select a model</option>
                  {openrouterModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
                {openrouterModels.length === 0 && !loadingOpenRouterModels && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {openrouterApiKey ? 'Click "Fetch Models" to load available models' : 'Save API key first, then fetch models'}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="border-t" style={{ borderTopColor: 'var(--border-secondary)' }}></div>

      {/* Ollama Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Ollama (Local)</h3>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: ollamaStatus === 'online' ? 'var(--status-online)' :
                    ollamaStatus === 'checking' ? 'var(--status-checking)' :
                    'var(--status-offline)'
                }} />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {ollamaStatus === 'online' ? 'Online' :
                 ollamaStatus === 'checking' ? 'Checking...' :
                 'Offline'}
              </span>
            </div>
            {ollamaEnabled && (
              <button
                onClick={handleRefreshOllama}
                disabled={ollamaStatus === 'checking'}
                className="p-1.5 rounded transition-colors disabled:opacity-50"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Refresh connection"
              >
                <RefreshCw className={`w-4 h-4 ${ollamaStatus === 'checking' ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              onClick={handleOllamaToggle}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              style={{ backgroundColor: ollamaEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  ollamaEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
        {ollamaEnabled && (
          <div className="space-y-2">
            <label className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
              Endpoint URL
            </label>
            <TextInput
              type="text"
              value={tempOllama}
              onChange={setTempOllama}
              placeholder="http://localhost:11434"
              className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)'
              }}
            />
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Download Ollama from{' '}
              <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: 'var(--accent-primary-lighter)' }}>
                ollama.ai
              </a>
            </p>
            {ollamaStatus === 'offline' && (
              <div className="mt-2 p-3 border rounded-lg"
                style={{
                  backgroundColor: 'var(--error-bg-strong)',
                  borderColor: 'var(--error-border)'
                }}>
                <p className="text-xs" style={{ color: 'var(--error-text)' }}>
                  Cannot connect to Ollama. Make sure Ollama is running and accessible at the specified endpoint.
                </p>
              </div>
            )}
            {ollamaStatus === 'online' && (
              <div className="mt-2 p-3 border rounded-lg"
                style={{
                  backgroundColor: 'var(--success-bg-strong)',
                  borderColor: 'var(--success-border)'
                }}>
                <p className="text-xs" style={{ color: 'var(--success-text)' }}>
                  Connected to Ollama successfully. Models will be available in the model selector.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="border-t" style={{ borderTopColor: 'var(--border-secondary)' }}></div>

      {/* Custom OpenAI-Compatible Providers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Custom Providers (OpenAI-Compatible)</h3>
          <button
            onClick={() => setShowCustomProviderForm(true)}
            className="px-3 py-1.5 rounded-lg transition-colors text-sm"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
          >
            Add Provider
          </button>
        </div>
        
        {customProviders.length > 0 && (
          <div className="space-y-2 mb-4">
            {customProviders.map((provider, index) => (
              <div key={index} className="border rounded-lg p-3"
                style={{
                  backgroundColor: 'var(--card-bg)',
                  borderColor: 'var(--card-border)'
                }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{provider.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{provider.baseUrl}</p>
                    {provider.model && (
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Model: {provider.model}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleToggleCustomProvider(index)}
                      className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                      style={{ backgroundColor: provider.enabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          provider.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                <div className="flex space-x-2 mt-2">
                  <button
                    onClick={() => handleEditCustomProvider(index)}
                    className="px-2 py-1 rounded text-xs transition-colors"
                    style={{ backgroundColor: 'var(--bg-tertiary)' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete provider "${provider.name}"?`)) {
                        deleteCustomProvider(index)
                      }
                    }}
                    className="px-2 py-1 rounded text-xs transition-colors"
                    style={{ backgroundColor: 'var(--error)' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCustomProviderForm && (
          <div className="border rounded-lg p-4 space-y-3"
            style={{
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--border-secondary)'
            }}>
            <h4 className="font-semibold text-sm mb-2">
              {editingProviderIndex !== null ? 'Edit Provider' : 'Add New Provider'}
            </h4>
            
            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Provider Name</label>
              <TextInput
                type="text"
                value={customProviderForm.name}
                onChange={(value) => setCustomProviderForm({ ...customProviderForm, name: value })}
                placeholder="My Custom Provider"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Base URL</label>
              <TextInput
                type="text"
                value={customProviderForm.baseUrl}
                onChange={(value) => setCustomProviderForm({ ...customProviderForm, baseUrl: value })}
                placeholder="https://api.example.com/v1"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>API Key</label>
              <div className="relative">
                <TextInput
                  type={showCustomProviderApiKey ? 'text' : 'password'}
                  value={customProviderForm.apiKey}
                  onChange={(value) => setCustomProviderForm({ ...customProviderForm, apiKey: value })}
                  placeholder="your-api-key"
                  className="w-full border rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowCustomProviderApiKey(!showCustomProviderApiKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded"
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {showCustomProviderApiKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Model (OpenAI format)</label>
              <TextInput
                type="text"
                value={customProviderForm.model}
                onChange={(value) => setCustomProviderForm({ ...customProviderForm, model: value })}
                placeholder="gpt-4, claude-3-opus, etc."
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-primary)'
                }}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Enter the model identifier as expected by your provider's API
              </p>
            </div>

            <div className="flex items-center justify-between py-2">
              <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>Enable Provider</label>
              <button
                onClick={() => setCustomProviderForm({ ...customProviderForm, enabled: !customProviderForm.enabled })}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                style={{ backgroundColor: customProviderForm.enabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    customProviderForm.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>Use CA Certificate</label>
              <button
                onClick={() => setCustomProviderForm({ ...customProviderForm, useCaCertificate: !customProviderForm.useCaCertificate })}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                style={{ backgroundColor: customProviderForm.useCaCertificate ? 'var(--accent-primary)' : 'var(--bg-active)' }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    customProviderForm.useCaCertificate ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {customProviderForm.useCaCertificate && (
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>CA Certificate</label>
                <TextArea
                  value={customProviderForm.caCertificate}
                  onChange={(value) => setCustomProviderForm({ ...customProviderForm, caCertificate: value })}
                  placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"
                  rows={4}
                  className="w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 resize-vertical font-mono"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)'
                  }}
                />
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  For self-signed or private PKI certificates. Paste the CA certificate in PEM format.
                </p>
              </div>
            )}

            <div className="flex space-x-2 pt-2">
              <button
                onClick={handleAddCustomProvider}
                className="flex-1 px-3 py-2 rounded-lg transition-colors text-sm"
                style={{ backgroundColor: 'var(--accent-primary)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
              >
                {editingProviderIndex !== null ? 'Update' : 'Add'}
              </button>
              <button
                onClick={handleCancelCustomProviderForm}
                className="flex-1 px-3 py-2 rounded-lg transition-colors text-sm"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
