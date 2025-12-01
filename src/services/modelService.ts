// Service for fetching available models from various AI providers
import { createApiErrorFromResponse, createApiErrorFromException, ApiError } from './apiErrors'

export interface ModelInfo {
  id: string
  name: string
  description?: string
}

export interface ModelFetchError {
  status: number
  statusText: string
  message: string
}

export interface ModelFetchResult {
  success: boolean
  models?: ModelInfo[]
  error?: ModelFetchError
}

/**
 * Fetch available models from OpenAI
 */
export async function fetchOpenAIModels(apiKey: string): Promise<ModelFetchResult> {
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const apiError = await createApiErrorFromResponse(response, 'OpenAI')
      return {
        success: false,
        error: {
          status: apiError.status || 0,
          statusText: apiError.statusText || 'Unknown',
          message: apiError.userMessage
        }
      }
    }

    const data = await response.json()
    
    // Filter for chat models only
    const chatModels = data.data
      .filter((model: any) => 
        model.id.includes('gpt') && 
        !model.id.includes('instruct') &&
        !model.id.includes('embedding')
      )
      .map((model: any) => ({
        id: model.id,
        name: model.id,
        description: `Created: ${new Date(model.created * 1000).toLocaleDateString()}`
      }))
      .sort((a: ModelInfo, b: ModelInfo) => b.id.localeCompare(a.id))

    return {
      success: true,
      models: chatModels
    }
  } catch (error) {
    const apiError = error instanceof ApiError ? error : createApiErrorFromException(error, 'OpenAI')
    console.error('Error fetching OpenAI models:', apiError.message)
    return {
      success: false,
      error: {
        status: apiError.status || 0,
        statusText: apiError.statusText || 'Network Error',
        message: apiError.message
      }
    }
  }
}

/**
 * Fetch available models from Anthropic
 * Note: Anthropic doesn't have a public models endpoint, so we return a static list
 */
export async function fetchAnthropicModels(_apiKey: string): Promise<ModelFetchResult> {
  // Anthropic doesn't have a models list API endpoint
  // We return the current available models as of the API documentation
  return {
    success: true,
    models: [
      {
        id: 'claude-3-5-sonnet-20241022',
        name: 'Claude 3.5 Sonnet (Latest)',
        description: 'Most intelligent model with extended context'
      },
      {
        id: 'claude-3-5-sonnet-20240620',
        name: 'Claude 3.5 Sonnet',
        description: 'Most intelligent model'
      },
      {
        id: 'claude-3-opus-20240229',
        name: 'Claude 3 Opus',
        description: 'Powerful model for highly complex tasks'
      },
      {
        id: 'claude-3-sonnet-20240229',
        name: 'Claude 3 Sonnet',
        description: 'Balance of intelligence and speed'
      },
      {
        id: 'claude-3-haiku-20240307',
        name: 'Claude 3 Haiku',
        description: 'Fastest and most compact model'
      }
    ]
  }
}

/**
 * Fetch available models from OpenRouter
 */
export async function fetchOpenRouterModels(apiKey: string): Promise<ModelFetchResult> {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const apiError = await createApiErrorFromResponse(response, 'OpenRouter')
      return {
        success: false,
        error: {
          status: apiError.status || 0,
          statusText: apiError.statusText || 'Unknown',
          message: apiError.userMessage
        }
      }
    }

    const data = await response.json()
    
    // Map OpenRouter models
    const models = data.data
      .map((model: any) => ({
        id: model.id,
        name: model.name || model.id,
        description: model.description || `Context: ${model.context_length || 'N/A'} tokens`
      }))
      .sort((a: ModelInfo, b: ModelInfo) => a.name.localeCompare(b.name))

    return {
      success: true,
      models: models
    }
  } catch (error) {
    const apiError = error instanceof ApiError ? error : createApiErrorFromException(error, 'OpenRouter')
    console.error('Error fetching OpenRouter models:', apiError.message)
    return {
      success: false,
      error: {
        status: apiError.status || 0,
        statusText: apiError.statusText || 'Network Error',
        message: apiError.message
      }
    }
  }
}

/**
 * Fetch available models from a custom OpenAI-compatible provider
 */
export async function fetchCustomProviderModels(
  baseUrl: string, 
  apiKey: string
): Promise<ModelFetchResult> {
  try {
    // Ensure baseUrl ends with /v1 or /v1/
    const normalizedUrl = baseUrl.replace(/\/$/, '')
    const modelsUrl = normalizedUrl.endsWith('/v1') 
      ? `${normalizedUrl}/models` 
      : `${normalizedUrl}/v1/models`

    const response = await fetch(modelsUrl, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const apiError = await createApiErrorFromResponse(response, 'Custom Provider')
      return {
        success: false,
        error: {
          status: apiError.status || 0,
          statusText: apiError.statusText || 'Unknown',
          message: apiError.userMessage
        }
      }
    }

    const data = await response.json()
    
    // Handle OpenAI-compatible response format
    const models = data.data
      .map((model: any) => ({
        id: model.id,
        name: model.id,
        description: model.description || (model.created ? `Created: ${new Date(model.created * 1000).toLocaleDateString()}` : undefined)
      }))
      .sort((a: ModelInfo, b: ModelInfo) => a.id.localeCompare(b.id))

    return {
      success: true,
      models: models
    }
  } catch (error) {
    const apiError = error instanceof ApiError ? error : createApiErrorFromException(error, 'Custom Provider')
    console.error('Error fetching custom provider models:', apiError.message)
    return {
      success: false,
      error: {
        status: apiError.status || 0,
        statusText: apiError.statusText || 'Network Error',
        message: apiError.message
      }
    }
  }
}