import { ColorScheme } from './colorScheme'
import { SoundSettings, DEFAULT_SOUND_SETTINGS } from './soundSettings'
import { MCPServerConfig } from './mcp'
import { ShortcutSettings, DEFAULT_SHORTCUT_SETTINGS } from './shortcuts'

export interface CustomProvider {
  name: string
  baseUrl: string
  apiKey: string
  model: string
  enabled: boolean
  useCaCertificate: boolean
  caCertificate?: string
}

export interface Settings {
  theme: 'dark' | 'light' | 'system'
  fontSize: 'small' | 'medium' | 'large'
  temperature: number
  maxTokens: number
  initialInstructions: string
  // Environment settings
  environmentEnabled: boolean
  userName: string
  assistantName: string
  responseStyle: string
  userCity: string
  backdropBlurEnabled: boolean
  showFPSCounter: boolean
  showFPSDetails: boolean
  cameraEnabled: boolean
  microphoneEnabled: boolean
  selectedCameraId: string | null
  selectedMicrophoneId: string | null
  whisperMode: 'local' | 'api'
  whisperApiKey: string | null
  whisperApiEndpoint: string
  language: 'en' | 'pl'
  // Ollama endpoint
  ollamaEndpoint: string
  // Selected models for each provider
  openaiModel: string | null
  anthropicModel: string | null
  openrouterModel: string | null
  // Provider enable/disable flags
  openaiEnabled: boolean
  anthropicEnabled: boolean
  openrouterEnabled: boolean
  // Custom OpenAI-compatible providers
  customProviders: CustomProvider[]
  // Logging and display options
  fullLogsEnabled: boolean
  showTokenInfo: boolean
  // System Prompt configuration
  systemPromptEnabled: boolean
  systemPromptAutoRefresh: boolean
  systemPromptRefreshMinutes: number
  systemPromptRefreshMessages: number
  systemPromptPreset: string
  systemPromptCustomInstructions: string
  systemPromptUserTimezone: string
  showContextBar: boolean
  // Color customization
  customColorSchemes: ColorScheme[]
  activeColorSchemeLight: string
  activeColorSchemeDark: string
  // Sound and notifications
  soundSettings: SoundSettings
  // MCP servers
  mcpServers: MCPServerConfig[]
  mcpEnabled: boolean
  // MCP Tools integration
  enableMCPTools: boolean
  mcpToolsMaxCalls: number
  // Keyboard shortcuts
  shortcutSettings: ShortcutSettings
  showAdvancedSettings: boolean
  mcpToolsShowInMessages: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  fontSize: 'medium',
  temperature: 0.7,
  maxTokens: 4096,
  initialInstructions: '',
  environmentEnabled: false,
  assistantName: 'Assistant',
  userName: '',
  responseStyle: 'professional',
  userCity: '',
  backdropBlurEnabled: false,
  showFPSCounter: false,
  showFPSDetails: false,
  cameraEnabled: false,
  whisperMode: 'local',
  whisperApiKey: null,
  whisperApiEndpoint: 'https://api.openai.com/v1/audio/transcriptions',
  microphoneEnabled: false,
  selectedCameraId: null,
  selectedMicrophoneId: null,
  language: 'en',
  // Ollama endpoint
  ollamaEndpoint: 'http://localhost:11434',
  // Provider enable/disable flags - all disabled by default
  openaiEnabled: false,
  anthropicEnabled: false,
  // Selected models - null by default
  openaiModel: null,
  anthropicModel: null,
  openrouterModel: null,
  openrouterEnabled: false,
  // Custom providers - empty by default
  customProviders: [],
  // Logging and display options - disabled by default
  fullLogsEnabled: false,
  showTokenInfo: false,
  // System Prompt configuration - disabled by default
  systemPromptEnabled: false,
  systemPromptAutoRefresh: true,
  systemPromptRefreshMinutes: 10,
  systemPromptRefreshMessages: 20,
  systemPromptPreset: 'minimal',
  systemPromptCustomInstructions: '',
  systemPromptUserTimezone: '',
  showContextBar: true,
  // Color customization
  customColorSchemes: [],
  activeColorSchemeLight: 'Light',
  activeColorSchemeDark: 'Dark',
  // Sound and notifications
  soundSettings: DEFAULT_SOUND_SETTINGS,
  // MCP servers
  mcpServers: [],
  mcpEnabled: false,
  // MCP Tools integration
  enableMCPTools: true,
  mcpToolsMaxCalls: 5,
  // Keyboard shortcuts
  showAdvancedSettings: false,
  shortcutSettings: DEFAULT_SHORTCUT_SETTINGS,
  mcpToolsShowInMessages: true,
}