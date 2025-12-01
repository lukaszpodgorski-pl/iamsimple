/**
 * SYSTEM PROMPT MANAGER - Factory Pattern dla łatwego tworzenia managerów
 */

import { SystemPromptManager } from './manager'
import { SystemPromptConfig } from './types'
import {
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

export type ModelType =
  | 'openai'
  | 'claude'
  | 'gemini'
  | 'llama'
  | 'mistral'
  | 'gemma'
  | 'cohere'
  | 'grok'
  | 'legacy'
  | 'ollama'
  | 'universal'

/**
 * Factory do łatwego tworzenia managerów dla różnych modeli
 */
export class ManagerFactory {
  private static readonly ADAPTERS: Record<ModelType, new () => ModelAdapter> = {
    openai: OpenAIAdapter,
    claude: ClaudeAdapter,
    gemini: GeminiAdapter,
    llama: LlamaAdapter,
    mistral: MistralAdapter,
    gemma: GemmaAdapter,
    cohere: CohereAdapter,
    grok: GrokAdapter,
    legacy: LegacyAdapter,
    ollama: OllamaAdapter,
    universal: UniversalAdapter
  }

  /**
   * Tworzy managera dla określonego typu modelu
   */
  static create(
    modelType: ModelType,
    config?: Partial<SystemPromptConfig>,
    autoRefreshMinutes: number = 10,
    autoRefreshMessages: number = 20
  ): SystemPromptManager {
    const AdapterClass = this.ADAPTERS[modelType]

    if (!AdapterClass) {
      const available = this.listAvailableModels().join(', ')
      throw new Error(
        `Unknown model type: '${modelType}'. Available: ${available}`
      )
    }

    const adapter = new AdapterClass()

    // Dla modeli bez system prompt, częstsze odświeżanie
    if (!adapter.supportsSystemPrompt()) {
      autoRefreshMessages = Math.min(autoRefreshMessages, 15)
    }

    return new SystemPromptManager(
      adapter,
      config,
      autoRefreshMinutes,
      autoRefreshMessages
    )
  }

  /**
   * Zwraca listę dostępnych typów modeli
   */
  static listAvailableModels(): ModelType[] {
    return Object.keys(this.ADAPTERS) as ModelType[]
  }

  /**
   * Tworzy adapter dla określonego typu modelu
   */
  static createAdapter(modelType: ModelType): ModelAdapter {
    const AdapterClass = this.ADAPTERS[modelType]

    if (!AdapterClass) {
      throw new Error(`Unknown model type: '${modelType}'`)
    }

    return new AdapterClass()
  }

  /**
   * Wykrywa typ modelu na podstawie nazwy providera lub modelu
   */
  static detectModelType(provider: string, modelName?: string): ModelType {
    const lowerProvider = provider.toLowerCase()
    const lowerModel = modelName?.toLowerCase() || ''

    // OpenAI
    if (lowerProvider.includes('openai') || lowerModel.includes('gpt')) {
      return 'openai'
    }

    // Anthropic
    if (lowerProvider.includes('anthropic') || lowerModel.includes('claude')) {
      return 'claude'
    }

    // Google Gemini
    if (lowerProvider.includes('gemini') || lowerModel.includes('gemini')) {
      return 'gemini'
    }

    // Google Gemma
    if (lowerProvider.includes('gemma') || lowerModel.includes('gemma')) {
      return 'gemma'
    }

    // Ollama (check before LLaMA since 'ollama' contains 'llama')
    if (lowerProvider.includes('ollama')) {
      return 'ollama'
    }

    // Meta LLaMA
    if (lowerProvider.includes('llama') || lowerModel.includes('llama')) {
      return 'llama'
    }

    // Mistral
    if (lowerProvider.includes('mistral') || lowerModel.includes('mistral')) {
      return 'mistral'
    }

    // Cohere
    if (lowerProvider.includes('cohere') || lowerModel.includes('command')) {
      return 'cohere'
    }

    // xAI Grok
    if (lowerProvider.includes('grok') || lowerModel.includes('grok')) {
      return 'grok'
    }

    // Default to universal
    return 'universal'
  }
}