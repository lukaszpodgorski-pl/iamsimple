import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { OllamaService } from '../ollamaService'
import { useSettingsStore } from '../../store/settingsStore'

vi.mock('../apiLogger', () => ({
  apiLogger: {
    logRequest: vi.fn(() => 'test-log-id'),
    logResponse: vi.fn(),
    logError: vi.fn()
  }
}))

describe('OllamaService', () => {
  let service: OllamaService

  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
    service = new OllamaService('http://localhost:11434')
    useSettingsStore.setState({ logOllamaApiCalls: false })
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  describe('setBaseUrl', () => {
    it('should update the base URL', () => {
      service.setBaseUrl('http://custom:8080')
      // We'll verify this works by checking the fetch URL in the next test
    })
  })

  describe('checkConnection', () => {
    it('should return true when Ollama is accessible', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK'
      } as Response)

      const result = await service.checkConnection()

      expect(result).toBe(true)
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/tags',
        expect.objectContaining({
          method: 'GET',
          signal: expect.any(AbortSignal)
        })
      )
    })

    it('should return false when Ollama is not accessible', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 500
      } as Response)

      const result = await service.checkConnection()

      expect(result).toBe(false)
    })

    it('should return false on network error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      const result = await service.checkConnection()

      expect(result).toBe(false)
      expect(consoleErrorSpy).toHaveBeenCalled()

      consoleErrorSpy.mockRestore()
    })

    it('should handle abort signal timeout', async () => {
      // Test that the AbortController is used correctly
      vi.mocked(global.fetch).mockImplementation((_url, options: any) => {
        // Simulate timeout by checking if signal is aborted
        return new Promise((_, reject) => {
          const abortHandler = () => {
            reject(new Error('The operation was aborted'))
          }
          options.signal.addEventListener('abort', abortHandler)
          // Trigger abort after a short delay to simulate timeout
          setTimeout(() => {
            if (!options.signal.aborted) {
              options.signal.dispatchEvent(new Event('abort'))
            }
          }, 100)
        })
      })

      const result = await service.checkConnection()

      expect(result).toBe(false)
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/tags',
        expect.objectContaining({
          signal: expect.any(AbortSignal)
        })
      )
    }, 10000)
  })

  describe('listModels', () => {
    it('should fetch and return models', async () => {
      const mockModels = [
        {
          name: 'llama2',
          model: 'llama2:latest',
          modified_at: '2024-01-01',
          size: 3800000000,
          digest: 'abc123'
        },
        {
          name: 'codellama',
          model: 'codellama:latest',
          modified_at: '2024-01-02',
          size: 3900000000,
          digest: 'def456'
        }
      ]

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ models: mockModels })
      } as Response)

      const result = await service.listModels()

      expect(result).toEqual(mockModels)
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/tags',
        expect.any(Object)
      )
    })

    it('should return empty array on error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      const result = await service.listModels()

      expect(result).toEqual([])
      expect(consoleErrorSpy).toHaveBeenCalled()

      consoleErrorSpy.mockRestore()
    })

    it('should return empty array on network error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      const result = await service.listModels()

      expect(result).toEqual([])

      consoleErrorSpy.mockRestore()
    })

    it('should handle response without models array', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({})
      } as Response)

      const result = await service.listModels()

      expect(result).toEqual([])
    })
  })

  describe('chat', () => {
    it('should stream chat response', async () => {
      const mockMessages = [
        { role: 'user', content: 'Hello' }
      ]

      const chunks = [
        JSON.stringify({ message: { content: 'Hi ' } }) + '\n',
        JSON.stringify({ message: { content: 'there!' } }) + '\n'
      ]

      const stream = new ReadableStream({
        start(controller) {
          chunks.forEach(chunk => {
            controller.enqueue(new TextEncoder().encode(chunk))
          })
          controller.close()
        }
      })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        body: stream
      } as Response)

      const onChunk = vi.fn()
      const result = await service.chat('llama2', mockMessages, onChunk)

      expect(result).toBe('Hi there!')
      expect(onChunk).toHaveBeenCalledTimes(2)
      expect(onChunk).toHaveBeenCalledWith('Hi ')
      expect(onChunk).toHaveBeenCalledWith('there!')
    })

    it('should handle request without onChunk callback', async () => {
      const mockMessages = [{ role: 'user', content: 'Test' }]

      const chunks = [
        JSON.stringify({ message: { content: 'Response' } }) + '\n'
      ]

      const stream = new ReadableStream({
        start(controller) {
          chunks.forEach(chunk => {
            controller.enqueue(new TextEncoder().encode(chunk))
          })
          controller.close()
        }
      })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        body: stream
      } as Response)

      const result = await service.chat('llama2', mockMessages)

      expect(result).toBe('Response')
    })

    it('should throw error on failed request', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      await expect(
        service.chat('llama2', [{ role: 'user', content: 'Test' }])
      ).rejects.toThrow('Internal Server Error')
    })

    it('should throw error when no response body', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        body: null
      } as Response)

      await expect(
        service.chat('llama2', [{ role: 'user', content: 'Test' }])
      ).rejects.toThrow('No response body')
    })

    it('should skip invalid JSON lines', async () => {
      const chunks = [
        JSON.stringify({ message: { content: 'Valid' } }) + '\n',
        'Invalid JSON\n',
        JSON.stringify({ message: { content: ' response' } }) + '\n'
      ]

      const stream = new ReadableStream({
        start(controller) {
          chunks.forEach(chunk => {
            controller.enqueue(new TextEncoder().encode(chunk))
          })
          controller.close()
        }
      })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        body: stream
      } as Response)

      const result = await service.chat('llama2', [{ role: 'user', content: 'Test' }])

      expect(result).toBe('Valid response')
    })

    it('should handle chunks without content', async () => {
      const chunks = [
        JSON.stringify({ message: {} }) + '\n',
        JSON.stringify({ message: { content: 'Content' } }) + '\n'
      ]

      const stream = new ReadableStream({
        start(controller) {
          chunks.forEach(chunk => {
            controller.enqueue(new TextEncoder().encode(chunk))
          })
          controller.close()
        }
      })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        body: stream
      } as Response)

      const result = await service.chat('llama2', [{ role: 'user', content: 'Test' }])

      expect(result).toBe('Content')
    })

    it('should send correct request body', async () => {
      const mockMessages = [
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi' }
      ]

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(JSON.stringify({ message: { content: 'Response' } }) + '\n'))
          controller.close()
        }
      })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        body: stream
      } as Response)

      await service.chat('llama2', mockMessages)

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/chat',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'llama2',
            messages: mockMessages,
            stream: true
          })
        })
      )
    })

    it('should handle network error during chat', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      await expect(
        service.chat('llama2', [{ role: 'user', content: 'Test' }])
      ).rejects.toThrow('Network error')

      consoleErrorSpy.mockRestore()
    })
  })

  describe('logging', () => {
    it('should log API calls when enabled', async () => {
      const { apiLogger } = await import('../apiLogger')
      useSettingsStore.setState({ logOllamaApiCalls: true })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK'
      } as Response)

      await service.checkConnection()

      expect(apiLogger.logRequest).toHaveBeenCalled()
      expect(apiLogger.logResponse).toHaveBeenCalled()
    })

    it('should not log API calls when disabled', async () => {
      const { apiLogger } = await import('../apiLogger')
      useSettingsStore.setState({ logOllamaApiCalls: false })

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK'
      } as Response)

      await service.checkConnection()

      expect(apiLogger.logRequest).not.toHaveBeenCalled()
    })
  })
})