import { describe, it, expect } from 'vitest'
import { ManagerFactory } from '../factory'
import { SystemPromptManager } from '../manager'

describe('ManagerFactory', () => {
  describe('create', () => {
    it('should create manager for OpenAI model', () => {
      const manager = ManagerFactory.create('openai')
      
      expect(manager).toBeInstanceOf(SystemPromptManager)
      expect(manager.getStats().model).toContain('OpenAI')
    })

    it('should create manager for Claude model', () => {
      const manager = ManagerFactory.create('claude')
      
      expect(manager).toBeInstanceOf(SystemPromptManager)
      expect(manager.getStats().model).toContain('Claude')
    })

    it('should create manager for each available model type', () => {
      const modelTypes = ManagerFactory.listAvailableModels()
      
      modelTypes.forEach(type => {
        const manager = ManagerFactory.create(type)
        expect(manager).toBeInstanceOf(SystemPromptManager)
      })
    })

    it('should throw error for unknown model type', () => {
      expect(() => {
        ManagerFactory.create('unknown' as any)
      }).toThrow('Unknown model type')
    })

    it('should accept custom config', () => {
      const manager = ManagerFactory.create('openai', {
        assistant: {
          name: 'CustomBot',
          role: 'test',
          personality: 'test',
          capabilities: [],
          restrictions: []
        }
      })
      
      expect(manager).toBeInstanceOf(SystemPromptManager)
    })

    it('should accept custom refresh intervals', () => {
      const manager = ManagerFactory.create('openai', undefined, 5, 10)
      const stats = manager.getStats()
      
      expect(stats.autoRefreshMinutes).toBe(5)
      expect(stats.autoRefreshMessages).toBe(10)
    })

    it('should adjust refresh for models without system prompt support', () => {
      const manager = ManagerFactory.create('gemma', undefined, 30, 50)
      const stats = manager.getStats()
      
      // Should limit to max 15 messages for non-supporting models
      expect(stats.autoRefreshMessages).toBeLessThanOrEqual(15)
    })
  })

  describe('listAvailableModels', () => {
    it('should return array of model types', () => {
      const models = ManagerFactory.listAvailableModels()
      
      expect(Array.isArray(models)).toBe(true)
      expect(models.length).toBeGreaterThan(0)
    })

    it('should include common model types', () => {
      const models = ManagerFactory.listAvailableModels()
      
      expect(models).toContain('openai')
      expect(models).toContain('claude')
      expect(models).toContain('gemini')
      expect(models).toContain('llama')
      expect(models).toContain('universal')
    })
  })

  describe('createAdapter', () => {
    it('should create adapter for each model type', () => {
      const modelTypes = ManagerFactory.listAvailableModels()
      
      modelTypes.forEach(type => {
        const adapter = ManagerFactory.createAdapter(type)
        expect(adapter).toBeDefined()
        expect(adapter.getModelName()).toBeTruthy()
      })
    })

    it('should throw error for unknown model type', () => {
      expect(() => {
        ManagerFactory.createAdapter('invalid' as any)
      }).toThrow('Unknown model type')
    })
  })

  describe('detectModelType', () => {
    it('should detect OpenAI from provider name', () => {
      expect(ManagerFactory.detectModelType('openai')).toBe('openai')
      expect(ManagerFactory.detectModelType('OpenAI')).toBe('openai')
    })

    it('should detect OpenAI from model name', () => {
      expect(ManagerFactory.detectModelType('custom', 'gpt-4')).toBe('openai')
      expect(ManagerFactory.detectModelType('custom', 'gpt-3.5-turbo')).toBe('openai')
    })

    it('should detect Claude from provider name', () => {
      expect(ManagerFactory.detectModelType('anthropic')).toBe('claude')
      expect(ManagerFactory.detectModelType('Anthropic')).toBe('claude')
    })

    it('should detect Claude from model name', () => {
      expect(ManagerFactory.detectModelType('custom', 'claude-3-opus')).toBe('claude')
      expect(ManagerFactory.detectModelType('custom', 'claude-2')).toBe('claude')
    })

    it('should detect Gemini from provider name', () => {
      expect(ManagerFactory.detectModelType('gemini')).toBe('gemini')
    })

    it('should detect Gemini from model name', () => {
      expect(ManagerFactory.detectModelType('google', 'gemini-pro')).toBe('gemini')
    })

    it('should detect Gemma from model name', () => {
      expect(ManagerFactory.detectModelType('google', 'gemma-7b')).toBe('gemma')
    })

    it('should detect LLaMA from provider or model name', () => {
      expect(ManagerFactory.detectModelType('llama')).toBe('llama')
      expect(ManagerFactory.detectModelType('meta', 'llama-2-70b')).toBe('llama')
    })

    it('should detect Mistral from provider or model name', () => {
      expect(ManagerFactory.detectModelType('mistral')).toBe('mistral')
      expect(ManagerFactory.detectModelType('custom', 'mistral-7b')).toBe('mistral')
    })

    it('should detect Cohere from provider or model name', () => {
      expect(ManagerFactory.detectModelType('cohere')).toBe('cohere')
      expect(ManagerFactory.detectModelType('custom', 'command-r')).toBe('cohere')
    })

    it('should detect Grok from provider or model name', () => {
      expect(ManagerFactory.detectModelType('grok')).toBe('grok')
      expect(ManagerFactory.detectModelType('xai', 'grok-1')).toBe('grok')
    })

    it('should detect Ollama from provider name', () => {
      expect(ManagerFactory.detectModelType('ollama')).toBe('ollama')
    })

    it('should default to universal for unknown models', () => {
      expect(ManagerFactory.detectModelType('unknown')).toBe('universal')
      expect(ManagerFactory.detectModelType('custom', 'unknown-model')).toBe('universal')
    })

    it('should be case-insensitive', () => {
      expect(ManagerFactory.detectModelType('OPENAI')).toBe('openai')
      expect(ManagerFactory.detectModelType('AnThRoPiC')).toBe('claude')
      expect(ManagerFactory.detectModelType('custom', 'GPT-4')).toBe('openai')
    })

    it('should handle empty model name', () => {
      expect(ManagerFactory.detectModelType('openai', '')).toBe('openai')
      expect(ManagerFactory.detectModelType('unknown', '')).toBe('universal')
    })
  })
})