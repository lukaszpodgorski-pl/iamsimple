import { describe, it, expect, beforeEach, vi } from 'vitest'
import { SystemPromptBuilder } from '../builder'

describe('SystemPromptBuilder', () => {
  let builder: SystemPromptBuilder

  beforeEach(() => {
    vi.clearAllMocks()
    builder = new SystemPromptBuilder()
  })

  describe('constructor', () => {
    it('should initialize with default config', () => {
      const config = builder.getConfig()
      
      expect(config.assistant).toBeDefined()
      expect(config.user).toBeDefined()
      expect(config.communication).toBeDefined()
    })

    it('should merge custom config with defaults', () => {
      const customBuilder = new SystemPromptBuilder({
        assistant: {
          name: 'CustomBot',
          role: 'test assistant',
          personality: 'Test personality',
          capabilities: ['test'],
          restrictions: ['no test']
        }
      })

      const config = customBuilder.getConfig()
      expect(config.assistant.name).toBe('CustomBot')
      expect(config.assistant.role).toBe('test assistant')
    })
  })

  describe('build', () => {
    it('should generate a complete system prompt', () => {
      const prompt = builder.build()

      expect(prompt).toContain('IDENTITY AND ROLE')
      expect(prompt).toContain('TEMPORAL CONTEXT')
      expect(prompt).toContain('USER INFORMATION')
      expect(prompt).toContain('BEHAVIOR RULES')
      expect(prompt).toContain('COMMUNICATION STYLE')
    })

    it('should include current date and time', () => {
      const prompt = builder.build()

      expect(prompt).toMatch(/Today is/)
      expect(prompt).toMatch(/Current time:/)
    })

    it('should include assistant name', () => {
      const customBuilder = new SystemPromptBuilder({
        assistant: {
          name: 'TestBot',
          role: 'test',
          personality: 'test',
          capabilities: [],
          restrictions: []
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('TestBot')
    })

    it('should include user information', () => {
      const customBuilder = new SystemPromptBuilder({
        user: {
          name: 'John',
          location: 'New York',
          language: 'en',
          timezone: 'America/New_York'
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('John')
      expect(prompt).toContain('New York')
    })

    it('should format lists as bullet points', () => {
      const customBuilder = new SystemPromptBuilder({
        assistant: {
          name: 'Test',
          role: 'test',
          personality: 'test',
          capabilities: ['Cap1', 'Cap2'],
          restrictions: ['Res1']
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('- Cap1')
      expect(prompt).toContain('- Cap2')
      expect(prompt).toContain('- Res1')
    })

    it('should handle empty lists', () => {
      const customBuilder = new SystemPromptBuilder({
        assistant: {
          name: 'Test',
          role: 'test',
          personality: 'test',
          capabilities: [],
          restrictions: []
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('No specific rules')
    })

    it('should include communication style', () => {
      const customBuilder = new SystemPromptBuilder({
        communication: {
          tone: 'friendly',
          formality: 'casual',
          emojiUsage: 'moderate',
          responseLength: 'concise',
          customRules: ['Be helpful']
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('friendly')
      expect(prompt).toContain('casual')
      expect(prompt).toContain('moderate')
      expect(prompt).toContain('concise')
      expect(prompt).toContain('- Be helpful')
    })

    it('should clean multiple consecutive empty lines', () => {
      const prompt = builder.build()
      
      // Should not have more than one consecutive empty line
      expect(prompt).not.toMatch(/\n\n\n/)
    })

    it('should handle custom timezone', () => {
      const customBuilder = new SystemPromptBuilder({
        user: {
          name: 'Test',
          location: 'Tokyo',
          language: 'ja',
          timezone: 'Asia/Tokyo'
        }
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('Asia/Tokyo')
    })
  })

  describe('updateConfig', () => {
    it('should update configuration', () => {
      builder.updateConfig({
        assistant: {
          name: 'UpdatedBot',
          role: 'updated',
          personality: 'updated',
          capabilities: [],
          restrictions: []
        }
      })

      const config = builder.getConfig()
      expect(config.assistant.name).toBe('UpdatedBot')
    })

    it('should merge updates with existing config', () => {
      const initialConfig = builder.getConfig()
      const initialName = initialConfig.assistant.name

      builder.updateConfig({
        user: {
          name: 'NewUser',
          location: 'Paris',
          language: 'fr',
          timezone: 'Europe/Paris'
        }
      })

      const config = builder.getConfig()
      expect(config.assistant.name).toBe(initialName) // Should keep original
      expect(config.user.name).toBe('NewUser') // Should update
    })
  })

  describe('getConfig', () => {
    it('should return current configuration', () => {
      const config = builder.getConfig()

      expect(config).toHaveProperty('assistant')
      expect(config).toHaveProperty('user')
      expect(config).toHaveProperty('communication')
      expect(config).toHaveProperty('behaviorRules')
    })

    it('should return a copy of config', () => {
      const config1 = builder.getConfig()
      const config2 = builder.getConfig()

      expect(config1).not.toBe(config2) // Different object references
      expect(config1).toEqual(config2) // But same content
    })
  })

  describe('temporal context', () => {
    it('should log temporal data during build', () => {
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      builder.build()

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Building prompt with temporal data'),
        expect.any(Object)
      )

      consoleLogSpy.mockRestore()
    })
  })

  describe('additional instructions', () => {
    it('should include additional instructions when provided', () => {
      const customBuilder = new SystemPromptBuilder({
        additionalInstructions: 'Always verify information before responding.'
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('Always verify information before responding.')
    })

    it('should handle empty additional instructions', () => {
      const customBuilder = new SystemPromptBuilder({
        additionalInstructions: ''
      })

      const prompt = customBuilder.build()
      expect(prompt).toBeDefined()
    })
  })

  describe('domain knowledge', () => {
    it('should include domain knowledge when provided', () => {
      const customBuilder = new SystemPromptBuilder({
        domainKnowledge: 'Expert in TypeScript and React'
      })

      const prompt = customBuilder.build()
      expect(prompt).toContain('Expert in TypeScript and React')
    })
  })
})