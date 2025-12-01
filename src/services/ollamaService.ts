import { apiLogger } from './apiLogger'
import { useSettingsStore } from '../store/settingsStore'
import { createApiErrorFromResponse, createApiErrorFromException, ApiError } from './apiErrors'

export interface OllamaModel {
  name: string
  model: string
  modified_at: string
  size: number
  digest: string
  details?: {
    format?: string
    family?: string
    parameter_size?: string
    quantization_level?: string
  }
}

export interface OllamaListResponse {
  models: OllamaModel[]
}

export class OllamaService {
  private baseUrl: string

  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl
  }

  setBaseUrl(url: string) {
    this.baseUrl = url
  }

  /**
   * Check if Ollama API calls should be logged
   */
  private shouldLog(): boolean {
    return useSettingsStore.getState().logOllamaApiCalls
  }

  /**
   * Check if Ollama is running and accessible
   */
  async checkConnection(): Promise<boolean> {
    const startTime = Date.now()
    const logId = this.shouldLog() ? apiLogger.logRequest('ollama', `${this.baseUrl}/api/tags`, 'GET') : ''

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      const duration = Date.now() - startTime

      if (this.shouldLog() && logId) {
        if (response.ok) {
          apiLogger.logResponse(logId, response.status, response.statusText, { connected: true }, duration)
        } else {
          apiLogger.logResponse(logId, response.status, response.statusText, null, duration)
        }
      }

      return response.ok
    } catch (error) {
      const duration = Date.now() - startTime
      
      // Convert to ApiError for better error handling
      const apiError = error instanceof ApiError ? error : createApiErrorFromException(error, 'Ollama')
      
      if (this.shouldLog() && logId) {
        apiLogger.logError(logId, `Connection check failed: ${apiError.message}`, duration)
      }
      console.error('Ollama connection check failed:', apiError.message)
      return false
    }
  }

  /**
   * Fetch list of available models from Ollama
   */
  async listModels(): Promise<OllamaModel[]> {
    const startTime = Date.now()
    const logId = this.shouldLog() ? apiLogger.logRequest('ollama', `${this.baseUrl}/api/tags`, 'GET') : ''

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      const duration = Date.now() - startTime

      if (!response.ok) {
        const apiError = await createApiErrorFromResponse(response, 'Ollama')
        if (this.shouldLog() && logId) {
          apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        }
        throw apiError
      }

      const data: OllamaListResponse = await response.json()
      if (this.shouldLog() && logId) {
        apiLogger.logResponse(
          logId, 
          response.status, 
          response.statusText, 
          { modelCount: data.models?.length || 0, models: data.models?.map(m => m.name) },
          duration
        )
      }
      
      return data.models || []
    } catch (error) {
      const duration = Date.now() - startTime
      
      // Convert to ApiError for better error handling
      const apiError = error instanceof ApiError ? error : createApiErrorFromException(error, 'Ollama')
      
      if (this.shouldLog() && logId) {
        apiLogger.logError(logId, `Failed to list models: ${apiError.message}`, duration)
      }
      console.error('Failed to list Ollama models:', apiError.message)
      return []
    }
  }

  /**
   * Send a chat message to Ollama
   */
  async chat(
    model: string,
    messages: Array<{ role: string; content: string }>,
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const startTime = Date.now()
    const requestData = {
      model,
      messages: messages.map(m => ({ role: m.role, content: m.content.substring(0, 100) + (m.content.length > 100 ? '...' : '') })),
      stream: true
    }
    const logId = apiLogger.logRequest('ollama', `${this.baseUrl}/api/chat`, 'POST', requestData)

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
      })

      if (!response.ok) {
        const duration = Date.now() - startTime
        const apiError = await createApiErrorFromResponse(response, 'Ollama')
        apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        throw apiError
      }

      const reader = response.body?.getReader()
      if (!reader) {
        const duration = Date.now() - startTime
        const apiError = createApiErrorFromException(new Error('No response body'), 'Ollama')
        apiLogger.logError(logId, apiError.message, duration)
        throw apiError
      }

      const decoder = new TextDecoder()
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(line => line.trim())

        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.message?.content) {
              fullResponse += data.message.content
              if (onChunk) {
                onChunk(data.message.content)
              }
            }
          } catch (e) {
            // Skip invalid JSON lines
          }
        }
      }

      const duration = Date.now() - startTime
      apiLogger.logResponse(
        logId,
        response.status,
        response.statusText,
        { 
          responseLength: fullResponse.length,
          preview: fullResponse.substring(0, 200) + (fullResponse.length > 200 ? '...' : '')
        },
        duration
      )

      return fullResponse
    } catch (error) {
      const duration = Date.now() - startTime
      
      // If it's already an ApiError, just rethrow it
      if (error instanceof ApiError) {
        apiLogger.logError(logId, error.message, duration)
        console.error('Ollama chat error:', error.message)
        throw error
      }
      
      // Convert to ApiError
      const apiError = createApiErrorFromException(error, 'Ollama')
      apiLogger.logError(logId, `Chat request failed: ${apiError.message}`, duration)
      console.error('Ollama chat error:', apiError.message)
      throw apiError
    }
  }
}

export const ollamaService = new OllamaService()