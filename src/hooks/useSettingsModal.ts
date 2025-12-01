import { useSettingsStore } from '../store/settingsStore'

export const useSettingsModal = () => {
  // Modal state
  const isOpen = useSettingsStore((state) => state.isSettingsOpen)
  const toggleSettings = useSettingsStore((state) => state.toggleSettings)
  const theme = useSettingsStore((state) => state.theme)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const language = useSettingsStore((state) => state.language)
  const showAdvancedSettings = useSettingsStore((state) => state.showAdvancedSettings)
  const setShowAdvancedSettings = useSettingsStore((state) => state.setShowAdvancedSettings)
  const setLanguage = useSettingsStore((state) => state.setLanguage)

  // Ollama settings
  const ollamaEndpoint = useSettingsStore((state) => state.ollamaEndpoint)
  const setOllamaEndpoint = useSettingsStore((state) => state.setOllamaEndpoint)
  const ollamaEnabled = useSettingsStore((state) => state.ollamaEnabled)
  const ollamaStatus = useSettingsStore((state) => state.ollamaStatus)
  const toggleOllamaEnabled = useSettingsStore((state) => state.toggleOllamaEnabled)
  const checkOllamaStatus = useSettingsStore((state) => state.checkOllamaStatus)
  const fetchOllamaModels = useSettingsStore((state) => state.fetchOllamaModels)

  // General settings
  const initialInstructions = useSettingsStore((state) => state.initialInstructions)
  const setInitialInstructions = useSettingsStore((state) => state.setInitialInstructions)
  const environmentEnabled = useSettingsStore((state) => state.environmentEnabled)
  const setEnvironmentEnabled = useSettingsStore((state) => state.setEnvironmentEnabled)
  const assistantName = useSettingsStore((state) => state.assistantName)
  const userName = useSettingsStore((state) => state.userName)
  const setUserName = useSettingsStore((state) => state.setUserName)
  const setAssistantName = useSettingsStore((state) => state.setAssistantName)
  const responseStyle = useSettingsStore((state) => state.responseStyle)
  const setResponseStyle = useSettingsStore((state) => state.setResponseStyle)
  const userCity = useSettingsStore((state) => state.userCity)
  const setUserCity = useSettingsStore((state) => state.setUserCity)
  const backdropBlurEnabled = useSettingsStore((state) => state.backdropBlurEnabled)
  const setBackdropBlurEnabled = useSettingsStore((state) => state.setBackdropBlurEnabled)
  const fullLogsEnabled = useSettingsStore((state) => state.fullLogsEnabled)
  const setFullLogsEnabled = useSettingsStore((state) => state.setFullLogsEnabled)
  const showTokenInfo = useSettingsStore((state) => state.showTokenInfo)
  const setShowTokenInfo = useSettingsStore((state) => state.setShowTokenInfo)
  const showContextBar = useSettingsStore((state) => state.showContextBar)
  
  // System Prompt settings
  const systemPromptEnabled = useSettingsStore((state) => state.systemPromptEnabled)
  const setSystemPromptEnabled = useSettingsStore((state) => state.setSystemPromptEnabled)
  const systemPromptAutoRefresh = useSettingsStore((state) => state.systemPromptAutoRefresh)
  const setSystemPromptAutoRefresh = useSettingsStore((state) => state.setSystemPromptAutoRefresh)
  const systemPromptRefreshMinutes = useSettingsStore((state) => state.systemPromptRefreshMinutes)
  const setSystemPromptRefreshMinutes = useSettingsStore((state) => state.setSystemPromptRefreshMinutes)
  const systemPromptRefreshMessages = useSettingsStore((state) => state.systemPromptRefreshMessages)
  const setSystemPromptRefreshMessages = useSettingsStore((state) => state.setSystemPromptRefreshMessages)
  const systemPromptPreset = useSettingsStore((state) => state.systemPromptPreset)
  const setSystemPromptPreset = useSettingsStore((state) => state.setSystemPromptPreset)
  const systemPromptCustomInstructions = useSettingsStore((state) => state.systemPromptCustomInstructions)
  const setSystemPromptCustomInstructions = useSettingsStore((state) => state.setSystemPromptCustomInstructions)
  const setShowContextBar = useSettingsStore((state) => state.setShowContextBar)
  
  // Performance settings
  const showFPSCounter = useSettingsStore((state) => state.showFPSCounter)
  const setShowFPSCounter = useSettingsStore((state) => state.setShowFPSCounter)
  const showFPSDetails = useSettingsStore((state) => state.showFPSDetails)
  const setShowFPSDetails = useSettingsStore((state) => state.setShowFPSDetails)
  const logOllamaApiCalls = useSettingsStore((state) => state.logOllamaApiCalls)
  const setLogOllamaApiCalls = useSettingsStore((state) => state.setLogOllamaApiCalls)

  // Media device settings
  const cameraEnabled = useSettingsStore((state) => state.cameraEnabled)
  const microphoneEnabled = useSettingsStore((state) => state.microphoneEnabled)
  const selectedCameraId = useSettingsStore((state) => state.selectedCameraId)
  const selectedMicrophoneId = useSettingsStore((state) => state.selectedMicrophoneId)
  const setCameraEnabled = useSettingsStore((state) => state.setCameraEnabled)
  const setMicrophoneEnabled = useSettingsStore((state) => state.setMicrophoneEnabled)
  const setSelectedCameraId = useSettingsStore((state) => state.setSelectedCameraId)
  const setSelectedMicrophoneId = useSettingsStore((state) => state.setSelectedMicrophoneId)

  // Whisper settings
  const whisperMode = useSettingsStore((state) => state.whisperMode)
  const whisperApiEndpoint = useSettingsStore((state) => state.whisperApiEndpoint)
  const setWhisperMode = useSettingsStore((state) => state.setWhisperMode)
  const setWhisperApiEndpoint = useSettingsStore((state) => state.setWhisperApiEndpoint)

  // Provider toggles
  const openaiEnabled = useSettingsStore((state) => state.openaiEnabled)
  const anthropicEnabled = useSettingsStore((state) => state.anthropicEnabled)
  const openrouterEnabled = useSettingsStore((state) => state.openrouterEnabled)
  const setOpenaiEnabled = useSettingsStore((state) => state.setOpenaiEnabled)
  const setAnthropicEnabled = useSettingsStore((state) => state.setAnthropicEnabled)
  const setOpenrouterEnabled = useSettingsStore((state) => state.setOpenrouterEnabled)

  // Custom providers
  const customProviders = useSettingsStore((state) => state.customProviders)
  const addCustomProvider = useSettingsStore((state) => state.addCustomProvider)
  const updateCustomProvider = useSettingsStore((state) => state.updateCustomProvider)
  const deleteCustomProvider = useSettingsStore((state) => state.deleteCustomProvider)

  // Model selection - OpenAI
  const openaiModels = useSettingsStore((state) => state.openaiModels)
  const loadingOpenAIModels = useSettingsStore((state) => state.loadingOpenAIModels)
  const openaiModel = useSettingsStore((state) => state.openaiModel)
  const openaiModelsError = useSettingsStore((state) => state.openaiModelsError)
  const fetchOpenAIModels = useSettingsStore((state) => state.fetchOpenAIModels)
  const setOpenAIModel = useSettingsStore((state) => state.setOpenAIModel)

  // Model selection - Anthropic
  const anthropicModels = useSettingsStore((state) => state.anthropicModels)
  const loadingAnthropicModels = useSettingsStore((state) => state.loadingAnthropicModels)
  const anthropicModel = useSettingsStore((state) => state.anthropicModel)
  const anthropicModelsError = useSettingsStore((state) => state.anthropicModelsError)
  const fetchAnthropicModels = useSettingsStore((state) => state.fetchAnthropicModels)
  const setAnthropicModel = useSettingsStore((state) => state.setAnthropicModel)

  // Model selection - OpenRouter
  const openrouterModels = useSettingsStore((state) => state.openrouterModels)
  const loadingOpenRouterModels = useSettingsStore((state) => state.loadingOpenRouterModels)
  const openrouterModel = useSettingsStore((state) => state.openrouterModel)
  const fetchOpenRouterModels = useSettingsStore((state) => state.fetchOpenRouterModels)
  const setOpenRouterModel = useSettingsStore((state) => state.setOpenRouterModel)

  // Sound and notifications
  const soundSettings = useSettingsStore((state) => state.soundSettings)
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled)
  const setSoundVolume = useSettingsStore((state) => state.setSoundVolume)
  const setEventSoundEnabled = useSettingsStore((state) => state.setEventSoundEnabled)
  const setEventSoundFile = useSettingsStore((state) => state.setEventSoundFile)
  const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled)
  const updateSoundSettings = useSettingsStore((state) => state.updateSoundSettings)
  const testPlaySound = useSettingsStore((state) => state.testPlaySound)

  // Factory reset
  const factoryReset = useSettingsStore((state) => state.factoryReset)

  return {
    // Modal state
    isOpen,
    toggleSettings,
    theme,
    showAdvancedSettings,
    setShowAdvancedSettings,
    setTheme,
    language,
    setLanguage,

    // Ollama
    ollamaEndpoint,
    setOllamaEndpoint,
    ollamaEnabled,
    ollamaStatus,
    toggleOllamaEnabled,
    checkOllamaStatus,
    fetchOllamaModels,

    // General
    initialInstructions,
    setInitialInstructions,
    environmentEnabled,
    setEnvironmentEnabled,
    assistantName,
    userName,
    setUserName,
    setAssistantName,
    responseStyle,
    setResponseStyle,
    userCity,
    setUserCity,
    backdropBlurEnabled,
    fullLogsEnabled,
    setFullLogsEnabled,
    showTokenInfo,
    setShowTokenInfo,
    showContextBar,
    // System Prompt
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
    setShowContextBar,
    setBackdropBlurEnabled,

    // Performance
    showFPSCounter,
    setShowFPSCounter,
    showFPSDetails,
    setShowFPSDetails,
    logOllamaApiCalls,
    setLogOllamaApiCalls,

    // Media devices
    cameraEnabled,
    microphoneEnabled,
    selectedCameraId,
    selectedMicrophoneId,
    setCameraEnabled,
    setMicrophoneEnabled,
    setSelectedCameraId,
    setSelectedMicrophoneId,

    // Whisper
    whisperMode,
    whisperApiEndpoint,
    setWhisperMode,
    setWhisperApiEndpoint,

    // Providers
    openaiEnabled,
    anthropicEnabled,
    openrouterEnabled,
    setOpenaiEnabled,
    setAnthropicEnabled,
    setOpenrouterEnabled,

    // Custom providers
    customProviders,
    addCustomProvider,
    updateCustomProvider,
    deleteCustomProvider,

    // Models
    openaiModels,
    loadingOpenAIModels,
    openaiModel,
    openaiModelsError,
    fetchOpenAIModels,
    setOpenAIModel,
    anthropicModels,
    loadingAnthropicModels,
    anthropicModel,
    anthropicModelsError,
    fetchAnthropicModels,
    setAnthropicModel,
    openrouterModels,
    loadingOpenRouterModels,
    openrouterModel,
    fetchOpenRouterModels,
    setOpenRouterModel,

    // Sound and notifications
    soundSettings,
    setSoundEnabled,
    setSoundVolume,
    setEventSoundEnabled,
    setEventSoundFile,
    setNotificationsEnabled,
    updateSoundSettings,
    testPlaySound,

    // Factory reset
    factoryReset,
  }
}