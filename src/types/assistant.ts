export interface AssistantLLMSettings {
  temperature: number
  maxTokens: number
  topP: number
  frequencyPenalty: number
  presencePenalty: number
}

export interface AssistantModel {
  provider: 'openai' | 'anthropic' | 'openrouter' | 'ollama' | 'custom'
  modelName: string
  customProviderId?: string // for custom providers
}

export interface Assistant {
  id: string
  name: string
  slug: string
  icon?: string
  isCustom: boolean
  
  // Model configuration
  model: AssistantModel
  
  // LLM Settings (independent from global settings)
  llmSettings: AssistantLLMSettings
  
  // AI Context & Behavior (independent from global system prompt)
  aiContext: string // Custom instructions/system prompt for this assistant
  
  // Role and response structure
  role: string // What role the assistant should play
  responseStructure: string // How the assistant should structure responses
  
  // Optional: can inherit from mode prompt
  basePrompt?: string
  
  createdAt: number
  updatedAt: number
}

export const DEFAULT_LLM_SETTINGS: AssistantLLMSettings = {
  temperature: 0.7,
  maxTokens: 4096,
  topP: 1.0,
  frequencyPenalty: 0.0,
  presencePenalty: 0.0
}

export const DEFAULT_ASSISTANTS: Assistant[] = [
  {
    id: 'default-assistant',
    name: 'Default Assistant',
    slug: 'default',
    icon: '🤖',
    isCustom: false,
    model: {
      provider: 'openai',
      modelName: 'gpt-4'
    },
    llmSettings: DEFAULT_LLM_SETTINGS,
    aiContext: '',
    role: 'You are a helpful AI assistant.',
    responseStructure: 'Respond naturally and conversationally.',
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
]

// Helper type for creating new assistants
export type CreateAssistantInput = Omit<Assistant, 'id' | 'createdAt' | 'updatedAt'>