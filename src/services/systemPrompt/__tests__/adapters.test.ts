import { describe, it, expect } from 'vitest'
import {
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
} from '../adapters'

describe('Adapters', () => {
  const systemPrompt = 'You are a helpful assistant'
  const messages = [
    { role: 'user', content: 'Hello' },
    { role: 'assistant', content: 'Hi there!' }
  ]

  describe('OpenAIAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new OpenAIAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
      expect(result.slice(1)).toEqual(messages)
    })

    it('should support system prompt', () => {
      const adapter = new OpenAIAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })

    it('should return model name', () => {
      const adapter = new OpenAIAdapter()
      expect(adapter.getModelName()).toContain('OpenAI')
    })
  })

  describe('ClaudeAdapter', () => {
    it('should format messages with separate system field', () => {
      const adapter = new ClaudeAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result).toHaveProperty('system', systemPrompt)
      expect(result).toHaveProperty('messages', messages)
    })

    it('should support system prompt', () => {
      const adapter = new ClaudeAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })

    it('should return model name', () => {
      const adapter = new ClaudeAdapter()
      expect(adapter.getModelName()).toContain('Claude')
    })
  })

  describe('GeminiAdapter', () => {
    it('should format messages with system_instruction field', () => {
      const adapter = new GeminiAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result).toHaveProperty('system_instruction', systemPrompt)
      expect(result).toHaveProperty('messages', messages)
    })

    it('should support system prompt', () => {
      const adapter = new GeminiAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('LlamaAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new LlamaAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
      expect(result.slice(1)).toEqual(messages)
    })

    it('should support system prompt', () => {
      const adapter = new LlamaAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('MistralAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new MistralAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
    })

    it('should support system prompt', () => {
      const adapter = new MistralAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('GemmaAdapter', () => {
    it('should inject system prompt into first user message', () => {
      const adapter = new GemmaAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0].content).toContain('[SYSTEM INSTRUCTIONS]')
      expect(result[0].content).toContain(systemPrompt)
      expect(result[0].content).toContain('[USER MESSAGE]')
      expect(result[0].content).toContain(messages[0].content)
    })

    it('should handle empty messages array', () => {
      const adapter = new GemmaAdapter()
      const result = adapter.formatMessages(systemPrompt, [])

      expect(result).toHaveLength(1)
      expect(result[0]).toEqual({ role: 'user', content: systemPrompt })
    })

    it('should not support native system prompt', () => {
      const adapter = new GemmaAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(false)
    })

    it('should preserve subsequent messages', () => {
      const adapter = new GemmaAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result.slice(1)).toEqual(messages.slice(1))
    })
  })

  describe('CohereAdapter', () => {
    it('should format messages with preamble field', () => {
      const adapter = new CohereAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result).toHaveProperty('preamble', systemPrompt)
      expect(result).toHaveProperty('messages', messages)
    })

    it('should support system prompt', () => {
      const adapter = new CohereAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('GrokAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new GrokAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
    })

    it('should support system prompt', () => {
      const adapter = new GrokAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('LegacyAdapter', () => {
    it('should format as completion-style string', () => {
      const adapter = new LegacyAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(typeof result).toBe('string')
      expect(result).toContain('System:')
      expect(result).toContain(systemPrompt)
      expect(result).toContain('User:')
      expect(result).toContain('Assistant:')
    })

    it('should capitalize role names', () => {
      const adapter = new LegacyAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result).toContain('User:')
      expect(result).toContain('Assistant:')
      expect(result).not.toContain('user:')
      expect(result).not.toContain('assistant:')
    })

    it('should not support native system prompt', () => {
      const adapter = new LegacyAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(false)
    })

    it('should end with Assistant prompt', () => {
      const adapter = new LegacyAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result).toMatch(/Assistant:\s*$/)
    })
  })

  describe('OllamaAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new OllamaAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
    })

    it('should support system prompt', () => {
      const adapter = new OllamaAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })
  })

  describe('UniversalAdapter', () => {
    it('should format messages with system role', () => {
      const adapter = new UniversalAdapter()
      const result = adapter.formatMessages(systemPrompt, messages)

      expect(result[0]).toEqual({ role: 'system', content: systemPrompt })
    })

    it('should support system prompt', () => {
      const adapter = new UniversalAdapter()
      expect(adapter.supportsSystemPrompt()).toBe(true)
    })

    it('should return Universal as model name', () => {
      const adapter = new UniversalAdapter()
      expect(adapter.getModelName()).toBe('Universal')
    })
  })
})