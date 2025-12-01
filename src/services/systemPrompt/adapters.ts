/**
 * SYSTEM PROMPT MANAGER - Adaptery dla różnych modeli LLM
 * Każdy adapter formatuje wiadomości zgodnie z wymaganiami konkretnego modelu
 */

export interface Message {
  role: string
  content: string
}

/**
 * Abstrakcyjna klasa bazowa dla adapterów modeli
 */
export abstract class ModelAdapter {
  abstract formatMessages(
    systemPrompt: string,
    messages: Message[]
  ): any

  abstract supportsSystemPrompt(): boolean

  abstract getModelName(): string
}

/**
 * Adapter dla modeli OpenAI (GPT-4, GPT-3.5-turbo, GPT-4o)
 */
export class OpenAIAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'OpenAI (GPT-4/3.5/4o)'
  }
}

/**
 * Adapter dla modeli Anthropic Claude
 */
export class ClaudeAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): { system: string; messages: Message[] } {
    return {
      system: systemPrompt,
      messages: messages
    }
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Anthropic Claude'
  }
}

/**
 * Adapter dla Google Gemini (1.5+)
 */
export class GeminiAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): { system_instruction: string; messages: Message[] } {
    return {
      system_instruction: systemPrompt,
      messages: messages
    }
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Google Gemini'
  }
}

/**
 * Adapter dla Meta LLaMA (2, 3, 3.1, 3.2)
 */
export class LlamaAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Meta LLaMA'
  }
}

/**
 * Adapter dla Mistral AI
 */
export class MistralAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Mistral AI'
  }
}

/**
 * Adapter dla Google Gemma (BRAK natywnego system prompt)
 */
export class GemmaAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    if (!messages || messages.length === 0) {
      return [{ role: 'user', content: systemPrompt }]
    }

    // Wstrzyknij system prompt do pierwszej wiadomości użytkownika
    const firstMessage = { ...messages[0] }
    firstMessage.content = `[SYSTEM INSTRUCTIONS]\n${systemPrompt}\n\n[USER MESSAGE]\n${firstMessage.content}`

    return [firstMessage, ...messages.slice(1)]
  }

  supportsSystemPrompt(): boolean {
    return false
  }

  getModelName(): string {
    return 'Google Gemma'
  }
}

/**
 * Adapter dla Cohere Command
 */
export class CohereAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): { preamble: string; messages: Message[] } {
    return {
      preamble: systemPrompt,
      messages: messages
    }
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Cohere Command'
  }
}

/**
 * Adapter dla xAI Grok
 */
export class GrokAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'xAI Grok'
  }
}

/**
 * Adapter dla starszych modeli completion (GPT-3, Falcon, GPT-J)
 */
export class LegacyAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): string {
    let formatted = `System: ${systemPrompt}\n\n`

    for (const msg of messages) {
      const role = msg.role.charAt(0).toUpperCase() + msg.role.slice(1)
      formatted += `${role}: ${msg.content}\n`
    }

    formatted += 'Assistant:'
    return formatted
  }

  supportsSystemPrompt(): boolean {
    return false
  }

  getModelName(): string {
    return 'Legacy Completion Model'
  }
}

/**
 * Adapter dla Ollama (wspiera różne modele)
 */
export class OllamaAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Ollama'
  }
}

/**
 * Uniwersalny adapter (domyślny)
 */
export class UniversalAdapter extends ModelAdapter {
  formatMessages(systemPrompt: string, messages: Message[]): Message[] {
    return [
      { role: 'system', content: systemPrompt },
      ...messages
    ]
  }

  supportsSystemPrompt(): boolean {
    return true
  }

  getModelName(): string {
    return 'Universal'
  }
}