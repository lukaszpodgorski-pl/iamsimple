/**
 * Custom error types for API responses
 */

export enum ApiErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  SERVER_ERROR = 'SERVER_ERROR',
  BAD_GATEWAY = 'BAD_GATEWAY',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  INVALID_REQUEST = 'INVALID_REQUEST',
  MALFORMED_RESPONSE = 'MALFORMED_RESPONSE',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  MODEL_NOT_FOUND = 'MODEL_NOT_FOUND',
  CONTEXT_LENGTH_EXCEEDED = 'CONTEXT_LENGTH_EXCEEDED',
  UNKNOWN = 'UNKNOWN'
}

export interface ApiErrorDetails {
  type: ApiErrorType
  status?: number
  statusText?: string
  message: string
  retryable: boolean
  userMessage: string
  originalError?: any
}

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  public readonly type: ApiErrorType
  public readonly status?: number
  public readonly statusText?: string
  public readonly retryable: boolean
  public readonly userMessage: string
  public readonly originalError?: any

  constructor(details: ApiErrorDetails) {
    super(details.message)
    this.name = 'ApiError'
    this.type = details.type
    this.status = details.status
    this.statusText = details.statusText
    this.retryable = details.retryable
    this.userMessage = details.userMessage
    this.originalError = details.originalError

    // Maintains proper stack trace for where error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError)
    }
  }

  /**
   * Check if error is retryable
   */
  isRetryable(): boolean {
    return this.retryable
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage(): string {
    return this.userMessage
  }

  /**
   * Convert to JSON for logging
   */
  toJSON() {
    return {
      type: this.type,
      status: this.status,
      statusText: this.statusText,
      message: this.message,
      retryable: this.retryable,
      userMessage: this.userMessage
    }
  }
}

/**
 * Map HTTP status codes to error types
 */
export function getErrorTypeFromStatus(status: number): ApiErrorType {
  if (status === 400) return ApiErrorType.INVALID_REQUEST
  if (status === 401) return ApiErrorType.AUTHENTICATION
  if (status === 403) return ApiErrorType.AUTHORIZATION
  if (status === 404) return ApiErrorType.NOT_FOUND
  if (status === 429) return ApiErrorType.RATE_LIMIT
  if (status === 502) return ApiErrorType.BAD_GATEWAY
  if (status === 503) return ApiErrorType.SERVICE_UNAVAILABLE
  if (status >= 500) return ApiErrorType.SERVER_ERROR
  return ApiErrorType.UNKNOWN
}

/**
 * Check if HTTP status is retryable
 */
export function isStatusRetryable(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status >= 500
}

/**
 * Get user-friendly message for HTTP status
 */
export function getUserMessageForStatus(status: number, provider?: string): string {
  const providerName = provider ? ` (${provider})` : ''
  
  switch (status) {
    case 400:
      return `Invalid request${providerName}. Please check your input.`
    case 401:
      return `Authentication failed${providerName}. Please check your API key.`
    case 403:
      return `Access denied${providerName}. Your API key doesn't have permission.`
    case 404:
      return `Resource not found${providerName}. The model or endpoint may not exist.`
    case 429:
      return `Rate limit exceeded${providerName}. Please try again later.`
    case 502:
      return `Bad gateway${providerName}. The server is temporarily unavailable.`
    case 503:
      return `Service unavailable${providerName}. Please try again later.`
    default:
      if (status >= 500) {
        return `Server error${providerName}. Please try again later.`
      }
      return `Request failed${providerName} with status ${status}.`
  }
}

/**
 * Parse error from API response
 */
export async function parseApiError(
  response: Response,
  provider?: string
): Promise<ApiErrorDetails> {
  const status = response.status
  const statusText = response.statusText
  const type = getErrorTypeFromStatus(status)
  const retryable = isStatusRetryable(status)
  
  let errorMessage = statusText
  let specificType = type

  try {
    const data = await response.json()
    
    // Extract error message from various API response formats
    if (data.error) {
      if (typeof data.error === 'string') {
        errorMessage = data.error
      } else if (data.error.message) {
        errorMessage = data.error.message
      } else if (data.error.error) {
        errorMessage = data.error.error
      }
      
      // Check for specific error types in message
      const lowerMessage = errorMessage.toLowerCase()
      if (lowerMessage.includes('quota') || lowerMessage.includes('insufficient_quota')) {
        specificType = ApiErrorType.QUOTA_EXCEEDED
      } else if (lowerMessage.includes('model') && lowerMessage.includes('not found')) {
        specificType = ApiErrorType.MODEL_NOT_FOUND
      } else if (lowerMessage.includes('context length') || lowerMessage.includes('maximum context')) {
        specificType = ApiErrorType.CONTEXT_LENGTH_EXCEEDED
      }
    } else if (data.message) {
      errorMessage = data.message
    }
  } catch (e) {
    // If JSON parsing fails, use status text
    errorMessage = statusText || `HTTP ${status}`
  }

  return {
    type: specificType,
    status,
    statusText,
    message: errorMessage,
    retryable,
    userMessage: getUserMessageForStatus(status, provider)
  }
}

/**
 * Create ApiError from Response object
 */
export async function createApiErrorFromResponse(
  response: Response,
  provider?: string
): Promise<ApiError> {
  const details = await parseApiError(response, provider)
  return new ApiError(details)
}

/**
 * Create ApiError from caught error
 */
export function createApiErrorFromException(
  error: any,
  provider?: string
): ApiError {
  // Handle AbortError
  if (error.name === 'AbortError') {
    return new ApiError({
      type: ApiErrorType.NETWORK_ERROR,
      message: 'Request was aborted',
      retryable: false,
      userMessage: 'Request was cancelled.'
    })
  }

  // Handle timeout
  if (error.message?.includes('timeout') || error.code === 'ETIMEDOUT') {
    return new ApiError({
      type: ApiErrorType.TIMEOUT,
      message: error.message || 'Request timeout',
      retryable: true,
      userMessage: `Connection timeout${provider ? ` to ${provider}` : ''}. Please try again.`,
      originalError: error
    })
  }

  // Handle network errors
  const errorMsg = error.message?.toLowerCase() || ''
  if (errorMsg.includes('fetch') || errorMsg.includes('network') || errorMsg.includes('connection')) {
    return new ApiError({
      type: ApiErrorType.NETWORK_ERROR,
      message: error.message || 'Network error',
      retryable: true,
      userMessage: `Network error${provider ? ` connecting to ${provider}` : ''}. Please check your connection.`,
      originalError: error
    })
  }

  // Handle malformed response
  if (error instanceof SyntaxError || error.message?.includes('JSON')) {
    return new ApiError({
      type: ApiErrorType.MALFORMED_RESPONSE,
      message: error.message || 'Invalid JSON response',
      retryable: false,
      userMessage: `Received invalid response${provider ? ` from ${provider}` : ''}. Please try again.`,
      originalError: error
    })
  }

  // Default unknown error
  return new ApiError({
    type: ApiErrorType.UNKNOWN,
    message: error.message || 'Unknown error occurred',
    retryable: false,
    userMessage: `An unexpected error occurred${provider ? ` with ${provider}` : ''}. Please try again.`,
    originalError: error
  })
}