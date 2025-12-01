/**
 * SYSTEM PROMPT MANAGER - Główny plik eksportujący
 * Uniwersalna warstwa abstrakcji dla różnych modeli LLM
 */

// Typy i interfejsy
export type {
  UserContext,
  AssistantIdentity,
  CommunicationStyle,
  SystemPromptConfig,
  ManagerStats,
  CommunicationFormality,
  EmojiUsage,
  ResponseLength
} from './types'

export {
  DEFAULT_USER_CONTEXT,
  DEFAULT_ASSISTANT_IDENTITY,
  DEFAULT_COMMUNICATION_STYLE,
  DEFAULT_SYSTEM_PROMPT_CONFIG
} from './types'

// Adaptery
export {
  ModelAdapter,
  OpenAIAdapter,
  ClaudeAdapter,
  GeminiAdapter,
  LlamaAdapter,
  MistralAdapter,
  GemmaAdapter,
  CohereAdapter,
  GrokAdapter,
  LegacyAdapter,
  OllamaAdapter,
  UniversalAdapter
} from './adapters'

export type { Message } from './adapters'

// Builder
export { SystemPromptBuilder } from './builder'

// Manager
export { SystemPromptManager } from './manager'

// Factory
export { ManagerFactory } from './factory'
export type { ModelType } from './factory'

// Presety
export { ConfigPresets } from './presets'