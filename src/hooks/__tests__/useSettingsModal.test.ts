import { renderHook } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useSettingsModal } from '../useSettingsModal'
import { useSettingsStore } from '../../store/settingsStore'

describe('useSettingsModal', () => {
  beforeEach(() => {
    // Mock window.electronAPI for factoryReset
    ;(window as any).electronAPI = {
      saveApiKey: vi.fn().mockResolvedValue(undefined),
      getApiKey: vi.fn().mockResolvedValue(null)
    }
    
    // Don't call factoryReset in beforeEach as it causes errors
    // Just reset to default state
    useSettingsStore.setState({
      isSettingsOpen: false,
      theme: 'dark',
      language: 'en'
    })
  })

  afterEach(() => {
    delete (window as any).electronAPI
  })

  it('should return modal state', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.isOpen).toBeDefined()
    expect(result.current.toggleSettings).toBeTypeOf('function')
  })

  it('should return theme settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.theme).toBeDefined()
    expect(result.current.setTheme).toBeTypeOf('function')
    expect(result.current.language).toBeDefined()
    expect(result.current.setLanguage).toBeTypeOf('function')
  })

  it('should return Ollama settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.ollamaEndpoint).toBeDefined()
    expect(result.current.setOllamaEndpoint).toBeTypeOf('function')
    expect(result.current.ollamaEnabled).toBeDefined()
    expect(result.current.toggleOllamaEnabled).toBeTypeOf('function')
    expect(result.current.checkOllamaStatus).toBeTypeOf('function')
    expect(result.current.fetchOllamaModels).toBeTypeOf('function')
  })

  it('should return general settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.initialInstructions).toBeDefined()
    expect(result.current.setInitialInstructions).toBeTypeOf('function')
    expect(result.current.environmentEnabled).toBeDefined()
    expect(result.current.setEnvironmentEnabled).toBeTypeOf('function')
    expect(result.current.assistantName).toBeDefined()
    expect(result.current.setAssistantName).toBeTypeOf('function')
    expect(result.current.userName).toBeDefined()
    expect(result.current.setUserName).toBeTypeOf('function')
    expect(result.current.responseStyle).toBeDefined()
    expect(result.current.setResponseStyle).toBeTypeOf('function')
    expect(result.current.userCity).toBeDefined()
    expect(result.current.setUserCity).toBeTypeOf('function')
  })

  it('should return system prompt settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.systemPromptEnabled).toBeDefined()
    expect(result.current.setSystemPromptEnabled).toBeTypeOf('function')
    expect(result.current.systemPromptAutoRefresh).toBeDefined()
    expect(result.current.setSystemPromptAutoRefresh).toBeTypeOf('function')
    expect(result.current.systemPromptPreset).toBeDefined()
    expect(result.current.setSystemPromptPreset).toBeTypeOf('function')
  })

  it('should return performance settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.showFPSCounter).toBeDefined()
    expect(result.current.setShowFPSCounter).toBeTypeOf('function')
    expect(result.current.showFPSDetails).toBeDefined()
    expect(result.current.setShowFPSDetails).toBeTypeOf('function')
    expect(result.current.logOllamaApiCalls).toBeDefined()
    expect(result.current.setLogOllamaApiCalls).toBeTypeOf('function')
  })

  it('should return media device settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.cameraEnabled).toBeDefined()
    expect(result.current.setCameraEnabled).toBeTypeOf('function')
    expect(result.current.microphoneEnabled).toBeDefined()
    expect(result.current.setMicrophoneEnabled).toBeTypeOf('function')
    expect(result.current.selectedCameraId).toBeDefined()
    expect(result.current.setSelectedCameraId).toBeTypeOf('function')
    expect(result.current.selectedMicrophoneId).toBeDefined()
    expect(result.current.setSelectedMicrophoneId).toBeTypeOf('function')
  })

  it('should return whisper settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.whisperMode).toBeDefined()
    expect(result.current.setWhisperMode).toBeTypeOf('function')
    expect(result.current.whisperApiEndpoint).toBeDefined()
    expect(result.current.setWhisperApiEndpoint).toBeTypeOf('function')
  })

  it('should return provider settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.openaiEnabled).toBeDefined()
    expect(result.current.setOpenaiEnabled).toBeTypeOf('function')
    expect(result.current.anthropicEnabled).toBeDefined()
    expect(result.current.setAnthropicEnabled).toBeTypeOf('function')
    expect(result.current.openrouterEnabled).toBeDefined()
    expect(result.current.setOpenrouterEnabled).toBeTypeOf('function')
  })

  it('should return custom provider settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.customProviders).toBeDefined()
    expect(result.current.addCustomProvider).toBeTypeOf('function')
    expect(result.current.updateCustomProvider).toBeTypeOf('function')
    expect(result.current.deleteCustomProvider).toBeTypeOf('function')
  })

  it('should return OpenAI model settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.openaiModels).toBeDefined()
    expect(result.current.openaiModel).toBeDefined()
    expect(result.current.fetchOpenAIModels).toBeTypeOf('function')
    expect(result.current.setOpenAIModel).toBeTypeOf('function')
  })

  it('should return Anthropic model settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.anthropicModels).toBeDefined()
    expect(result.current.anthropicModel).toBeDefined()
    expect(result.current.fetchAnthropicModels).toBeTypeOf('function')
    expect(result.current.setAnthropicModel).toBeTypeOf('function')
  })

  it('should return OpenRouter model settings', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.openrouterModels).toBeDefined()
    expect(result.current.openrouterModel).toBeDefined()
    expect(result.current.fetchOpenRouterModels).toBeTypeOf('function')
    expect(result.current.setOpenRouterModel).toBeTypeOf('function')
  })

  it('should return factory reset function', () => {
    const { result } = renderHook(() => useSettingsModal())

    expect(result.current.factoryReset).toBeTypeOf('function')
  })
})