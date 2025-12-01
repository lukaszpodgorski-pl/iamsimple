import { describe, it, expect, beforeEach, vi } from 'vitest'
import { 
  fetchOpenAIModels, 
  fetchAnthropicModels, 
  fetchOpenRouterModels,
  fetchCustomProviderModels 
} from '../modelService'

describe('modelService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  describe('fetchOpenAIModels', () => {
    it('should fetch and filter OpenAI models successfully', async () => {
      const mockResponse = {
        data: [
          { id: 'gpt-4-turbo', created: 1677649963 },
          { id: 'gpt-3.5-turbo', created: 1677610602 },
          { id: 'text-embedding-ada-002', created: 1671217299 },
          { id: 'gpt-3.5-turbo-instruct', created: 1677610602 }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockResponse
      } as Response)

      const result = await fetchOpenAIModels('test-api-key')

      expect(result.success).toBe(true)
      expect(result.models).toHaveLength(2) // Only chat models, not embeddings or instruct
      expect(result.models?.every(m => m.id.includes('gpt'))).toBe(true)
      expect(result.models?.every(m => !m.id.includes('embedding'))).toBe(true)
      expect(result.models?.every(m => !m.id.includes('instruct'))).toBe(true)
    })

    it('should sort models by id in descending order', async () => {
      const mockResponse = {
        data: [
          { id: 'gpt-3.5-turbo', created: 1677610602 },
          { id: 'gpt-4-turbo', created: 1677649963 }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchOpenAIModels('test-api-key')

      expect(result.models?.[0].id).toBe('gpt-4-turbo')
      expect(result.models?.[1].id).toBe('gpt-3.5-turbo')
    })

    it('should handle API error response', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      } as Response)

      const result = await fetchOpenAIModels('invalid-key')

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.error?.status).toBe(401)
      expect(result.error?.statusText).toBe('Unauthorized')
    })

    it('should handle network error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      const result = await fetchOpenAIModels('test-api-key')

      expect(result.success).toBe(false)
      expect(result.error?.message).toContain('Network error')
      
      consoleErrorSpy.mockRestore()
    })

    it('should send correct headers', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ data: [] })
      } as Response)

      await fetchOpenAIModels('test-api-key')

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/models',
        expect.objectContaining({
          headers: {
            'Authorization': 'Bearer test-api-key',
            'Content-Type': 'application/json'
          }
        })
      )
    })
  })

  describe('fetchAnthropicModels', () => {
    it('should return static list of Anthropic models', async () => {
      const result = await fetchAnthropicModels('test-api-key')

      expect(result.success).toBe(true)
      expect(result.models).toBeDefined()
      expect(result.models!.length).toBeGreaterThan(0)
      expect(result.models?.some(m => m.id.includes('claude'))).toBe(true)
    })

    it('should include latest Claude 3.5 Sonnet model', async () => {
      const result = await fetchAnthropicModels('test-api-key')

      expect(result.models?.some(m => m.id === 'claude-3-5-sonnet-20241022')).toBe(true)
    })

    it('should include model descriptions', async () => {
      const result = await fetchAnthropicModels('test-api-key')

      expect(result.models?.every(m => m.description)).toBe(true)
    })
  })

  describe('fetchOpenRouterModels', () => {
    it('should fetch OpenRouter models successfully', async () => {
      const mockResponse = {
        data: [
          { 
            id: 'openai/gpt-4', 
            name: 'GPT-4', 
            description: 'Latest GPT-4',
            context_length: 8192
          },
          { 
            id: 'anthropic/claude-3', 
            name: 'Claude 3',
            context_length: 200000
          }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchOpenRouterModels('test-api-key')

      expect(result.success).toBe(true)
      expect(result.models).toHaveLength(2)
      expect(result.models?.[0]).toHaveProperty('id')
      expect(result.models?.[0]).toHaveProperty('name')
      expect(result.models?.[0]).toHaveProperty('description')
    })

    it('should sort models by name', async () => {
      const mockResponse = {
        data: [
          { id: 'b-model', name: 'Model B' },
          { id: 'a-model', name: 'Model A' }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchOpenRouterModels('test-api-key')

      expect(result.models?.[0].name).toBe('Model A')
      expect(result.models?.[1].name).toBe('Model B')
    })

    it('should handle missing description with context length', async () => {
      const mockResponse = {
        data: [
          { id: 'test-model', name: 'Test Model', context_length: 4096 }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchOpenRouterModels('test-api-key')

      expect(result.models?.[0].description).toContain('4096')
    })

    it('should handle API error', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 403,
        statusText: 'Forbidden'
      } as Response)

      const result = await fetchOpenRouterModels('invalid-key')

      expect(result.success).toBe(false)
      expect(result.error?.status).toBe(403)
    })

    it('should handle network error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      const result = await fetchOpenRouterModels('test-api-key')

      expect(result.success).toBe(false)
      expect(result.error?.statusText).toBe('Network Error')
      
      consoleErrorSpy.mockRestore()
    })
  })

  describe('fetchCustomProviderModels', () => {
    it('should fetch models from custom provider', async () => {
      const mockResponse = {
        data: [
          { id: 'custom-model-1', created: 1677649963 },
          { id: 'custom-model-2', created: 1677610602 }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchCustomProviderModels('https://api.custom.com/v1', 'test-key')

      expect(result.success).toBe(true)
      expect(result.models).toHaveLength(2)
    })

    it('should normalize URL with /v1 suffix', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ data: [] })
      } as Response)

      await fetchCustomProviderModels('https://api.custom.com/v1', 'test-key')

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.custom.com/v1/models',
        expect.anything()
      )
    })

    it('should normalize URL without /v1 suffix', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ data: [] })
      } as Response)

      await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.custom.com/v1/models',
        expect.anything()
      )
    })

    it('should handle trailing slash in URL', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ data: [] })
      } as Response)

      await fetchCustomProviderModels('https://api.custom.com/', 'test-key')

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.custom.com/v1/models',
        expect.anything()
      )
    })

    it('should handle model with description', async () => {
      const mockResponse = {
        data: [
          { id: 'model-1', description: 'Test model' }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(result.models?.[0].description).toBe('Test model')
    })

    it('should handle model with created timestamp', async () => {
      const mockResponse = {
        data: [
          { id: 'model-1', created: 1677649963 }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(result.models?.[0].description).toContain('Created:')
    })

    it('should sort models by id', async () => {
      const mockResponse = {
        data: [
          { id: 'model-b' },
          { id: 'model-a' }
        ]
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(result.models?.[0].id).toBe('model-a')
      expect(result.models?.[1].id).toBe('model-b')
    })

    it('should handle API error', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      const result = await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(result.success).toBe(false)
      expect(result.error?.status).toBe(500)
    })

    it('should handle network error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Connection refused'))

      const result = await fetchCustomProviderModels('https://api.custom.com', 'test-key')

      expect(result.success).toBe(false)
      expect(result.error?.message).toContain('Connection refused')
      
      consoleErrorSpy.mockRestore()
    })
  })
})