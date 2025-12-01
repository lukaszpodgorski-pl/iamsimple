import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import ChatWindow from './components/ChatWindow'
import FPSCounter from './components/FPSCounter'
import { useChatStore } from './store/chatStore'
import { useAssistantStore } from './store/assistantStore'
import { useModeStore } from './store/modeStore'
import { useSettingsStore } from './store/settingsStore'
import { electronService } from './services/electronService'
import { ollamaService } from './services/ollamaService'
import { DEFAULT_SKILLS } from './types/skill'
import { perfMonitor } from './utils/performance'
import { useTheme } from './hooks/useTheme'
import './i18n'

function App() {
  const { t } = useTranslation()
  
  // Initialize theme
  useTheme()
  
  const loadConversations = useChatStore((state) => state.loadConversations)
  const loadAssistants = useAssistantStore((state) => state.loadAssistants)
  const loadModes = useModeStore((state) => state.loadModes)
  const loadApiKeys = useSettingsStore((state) => state.loadApiKeys)
  const sendMessage = useChatStore((state) => state.sendMessage)
  const initializePromptManager = useChatStore((state) => state.initializePromptManager)
  const selectedModel = useChatStore((state) => state.selectedModel)
  const openaiApiKey = useSettingsStore((state) => state.openaiApiKey)
  const anthropicApiKey = useSettingsStore((state) => state.anthropicApiKey)
  const ollamaEnabled = useSettingsStore((state) => state.ollamaEnabled)
  const checkOllamaStatus = useSettingsStore((state) => state.checkOllamaStatus)
  const fetchOllamaModels = useSettingsStore((state) => state.fetchOllamaModels)
  const mcpEnabled = useSettingsStore((state) => state.mcpEnabled)
  const connectAllMcpServers = useSettingsStore((state) => state.connectAllMcpServers)
  
  // Get FPS counter settings from store
  const showFPSCounter = useSettingsStore((state) => state.showFPSCounter)
  const setShowFPSCounter = useSettingsStore((state) => state.setShowFPSCounter)
  const showFPSDetails = useSettingsStore((state) => state.showFPSDetails)
  const setShowFPSDetails = useSettingsStore((state) => state.setShowFPSDetails)
  // Initialize i18n with saved language
  useEffect(() => {
    const language = useSettingsStore.getState().language
    import('./i18n').then((i18n) => {
      i18n.default.changeLanguage(language)
    })
  }, [])

  useEffect(() => {
    const initApp = async () => {
      console.log('🚀 App initialization started')
      
      // Load conversations and API keys
      await perfMonitor.measureAsync('App: Load Conversations', () => loadConversations())
      loadAssistants()
      loadModes()
      await perfMonitor.measureAsync('App: Load API Keys', () => loadApiKeys())

      // Initialize Ollama endpoint from settings BEFORE checking status
      const ollamaEndpoint = useSettingsStore.getState().ollamaEndpoint
      if (ollamaEndpoint) {
        console.log(`🔧 Setting Ollama endpoint to: ${ollamaEndpoint}`)
        ollamaService.setBaseUrl(ollamaEndpoint)
      }

      // Check Ollama status on startup if enabled
      if (ollamaEnabled) {
        console.log('🔍 Ollama is enabled, checking status...')
        await perfMonitor.measureAsync('App: Initial Ollama Check', async () => {
          await checkOllamaStatus()
          // If Ollama is online, fetch models
          const status = useSettingsStore.getState().ollamaStatus
          if (status === 'online') {
            console.log('✅ Ollama is online, fetching models...')
            await fetchOllamaModels()
          } else {
            console.log('❌ Ollama is offline')
          }
        })
      }

      // Initialize System Prompt Manager only if BOTH environment and system prompt are enabled
      const environmentEnabled = useSettingsStore.getState().environmentEnabled
      const systemPromptEnabled = useSettingsStore.getState().systemPromptEnabled
      console.log('[App] environmentEnabled:', environmentEnabled, 'systemPromptEnabled:', systemPromptEnabled)
      
      if (environmentEnabled && systemPromptEnabled) {
        console.log('🔧 Initializing System Prompt Manager...')
        initializePromptManager()
      } else {
        console.log('⏭️  System Prompt Manager disabled, skipping initialization')
      }

      // Connect MCP servers if enabled
      if (mcpEnabled) {
        console.log('🔌 MCP is enabled, connecting to servers...')
        await perfMonitor.measureAsync('App: Connect MCP Servers', async () => {
          await connectAllMcpServers()
          console.log('✅ MCP servers connected')
        })
      } else {
        console.log('⏭️  MCP disabled, skipping server connections')
      }

      console.log('✅ App initialization complete')
    }

    initApp()

    // Listen for skill triggers from global hotkeys
    electronService.onSkillTriggered(async ({ skillId, text }) => {
      const skill = DEFAULT_SKILLS.find((s) => s.id === skillId)
      if (!skill) return

      // Replace {selection} with actual text
      const prompt = skill.prompt.replace('{selection}', text)

      // Get appropriate API key
      const apiKey =
        selectedModel.provider === 'openai' ? openaiApiKey : anthropicApiKey

      if (!apiKey) {
        alert(t('errors.apiKeyMissing'))
        return
      }

      // Send message
      await sendMessage(prompt, apiKey)
    })

    // Global keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+F to toggle FPS counter
      if (e.ctrlKey && e.shiftKey && e.key === 'F') {
        e.preventDefault()
        setShowFPSCounter(!showFPSCounter)
        console.log(`FPS Counter: ${!showFPSCounter ? 'Enabled' : 'Disabled'}`)
      }
      // Ctrl+Shift+D to toggle FPS details
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault()
        setShowFPSDetails(!showFPSDetails)
        console.log(`FPS Details: ${!showFPSDetails ? 'Enabled' : 'Disabled'}`)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showFPSCounter, showFPSDetails, t])

  return (
    <div className="h-screen">
      <ChatWindow />
      {showFPSCounter && <FPSCounter showDetails={showFPSDetails} position="bottom-right" />}
    </div>
  )
}

export default App