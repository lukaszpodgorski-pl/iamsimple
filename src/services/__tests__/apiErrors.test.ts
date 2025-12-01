import { describe, it, expect, beforeEach } from 'vitest'
import {
  ApiError,
  ApiErrorType,
  getErrorTypeFromStatus,
  isStatusRetryable,
  getUserMessageForStatus,
  parseApiError,
  createApiErrorFromResponse,
  createApiErrorFromException
} from '../apiErrors'

describe('apiErrors', () => {
  describe('getErrorTypeFromStatus', () => {
    it('should return correct error type for status 400', () => {
      expect(getErrorTypeFromStatus(400)).toBe(ApiErrorType.INVALID_REQUEST)
    })

    it('should return correct error type for status 401', () => {
      expect(getErrorTypeFromStatus(401)).toBe(ApiErrorType.AUTHENTICATION)
    })

    it('should return correct error type for status 403', () => {
      expect(getErrorTypeFromStatus(403)).toBe(ApiErrorType.AUTHORIZATION)
    })

    it('should return correct error type for status 404', () => {
      expect(getErrorTypeFromStatus(404)).toBe(ApiErrorType.NOT_FOUND)
    })

    it('should return correct error type for status 429', () => {
      expect(getErrorTypeFromStatus(429)).toBe(ApiErrorType.RATE_LIMIT)
    })

    it('should return correct error type for status 502', () => {
      expect(getErrorTypeFromStatus(502)).toBe(ApiErrorType.BAD_GATEWAY)
    })

    it('should return correct error type for status 503', () => {
      expect(getErrorTypeFromStatus(503)).toBe(ApiErrorType.SERVICE_UNAVAILABLE)
    })

    it('should return SERVER_ERROR for 500+ status codes', () => {
      expect(getErrorTypeFromStatus(500)).toBe(ApiErrorType.SERVER_ERROR)
      expect(getErrorTypeFromStatus(504)).toBe(ApiErrorType.SERVER_ERROR)
    })

    it('should return UNKNOWN for unrecognized status codes', () => {
      expect(getErrorTypeFromStatus(418)).toBe(ApiErrorType.UNKNOWN)
    })
  })

  describe('isStatusRetryable', () => {
    it('should return true for retryable status codes', () => {
      expect(isStatusRetryable(429)).toBe(true)
      expect(isStatusRetryable(502)).toBe(true)
      expect(isStatusRetryable(503)).toBe(true)
      expect(isStatusRetryable(500)).toBe(true)
    })

    it('should return false for non-retryable status codes', () => {
      expect(isStatusRetryable(400)).toBe(false)
      expect(isStatusRetryable(401)).toBe(false)
      expect(isStatusRetryable(403)).toBe(false)
      expect(isStatusRetryable(404)).toBe(false)
    })
  })

  describe('getUserMessageForStatus', () => {
    it('should return correct message for status 400', () => {
      expect(getUserMessageForStatus(400)).toContain('Invalid request')
    })

    it('should return correct message for status 401', () => {
      expect(getUserMessageForStatus(401)).toContain('Authentication failed')
      expect(getUserMessageForStatus(401)).toContain('API key')
    })

    it('should return correct message for status 403', () => {
      expect(getUserMessageForStatus(403)).toContain('Access denied')
    })

    it('should return correct message for status 404', () => {
      expect(getUserMessageForStatus(404)).toContain('not found')
    })

    it('should return correct message for status 429', () => {
      expect(getUserMessageForStatus(429)).toContain('Rate limit')
    })

    it('should return correct message for status 502', () => {
      expect(getUserMessageForStatus(502)).toContain('Bad gateway')
    })

    it('should return correct message for status 503', () => {
      expect(getUserMessageForStatus(503)).toContain('Service unavailable')
    })

    it('should include provider name when provided', () => {
      const message = getUserMessageForStatus(401, 'OpenAI')
      expect(message).toContain('OpenAI')
    })
  })

  describe('parseApiError', () => {
    it('should parse error from response with error.message', async () => {
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ error: { message: 'Invalid API key' } })
      } as unknown as Response

      const result = await parseApiError(response, 'OpenAI')

      expect(result.type).toBe(ApiErrorType.AUTHENTICATION)
      expect(result.status).toBe(401)
      expect(result.message).toBe('Invalid API key')
      expect(result.retryable).toBe(false)
    })

    it('should parse error from response with string error', async () => {
      const response = {
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({ error: 'Invalid parameters' })
      } as unknown as Response

      const result = await parseApiError(response, 'Claude')

      expect(result.type).toBe(ApiErrorType.INVALID_REQUEST)
      expect(result.message).toBe('Invalid parameters')
    })

    it('should parse error from response with nested error.error', async () => {
      const response = {
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => ({ error: { error: 'Server error occurred' } })
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.type).toBe(ApiErrorType.SERVER_ERROR)
      expect(result.message).toBe('Server error occurred')
    })

    it('should detect quota exceeded error from message', async () => {
      const response = {
        status: 429,
        statusText: 'Too Many Requests',
        json: async () => ({ error: { message: 'You exceeded your quota' } })
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.type).toBe(ApiErrorType.QUOTA_EXCEEDED)
    })

    it('should detect model not found error from message', async () => {
      const response = {
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ error: { message: 'The model gpt-5 was not found' } })
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.type).toBe(ApiErrorType.MODEL_NOT_FOUND)
    })

    it('should detect context length exceeded error from message', async () => {
      const response = {
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({ error: { message: 'This model maximum context length is 4096 tokens' } })
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.type).toBe(ApiErrorType.CONTEXT_LENGTH_EXCEEDED)
    })

    it('should handle JSON parsing error', async () => {
      const response = {
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => { throw new Error('Invalid JSON') }
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.message).toBe('Internal Server Error')
    })

    it('should parse error from response with message field', async () => {
      const response = {
        status: 403,
        statusText: 'Forbidden',
        json: async () => ({ message: 'Access denied to resource' })
      } as unknown as Response

      const result = await parseApiError(response)

      expect(result.type).toBe(ApiErrorType.AUTHORIZATION)
      expect(result.message).toBe('Access denied to resource')
    })
  })

  describe('createApiErrorFromResponse', () => {
    it('should create ApiError from response', async () => {
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ error: { message: 'Invalid API key' } })
      } as unknown as Response

      const error = await createApiErrorFromResponse(response, 'OpenAI')

      expect(error).toBeInstanceOf(ApiError)
      expect(error.type).toBe(ApiErrorType.AUTHENTICATION)
      expect(error.status).toBe(401)
      expect(error.message).toBe('Invalid API key')
      expect(error.retryable).toBe(false)
      expect(error.userMessage).toContain('Authentication failed')
      expect(error.userMessage).toContain('OpenAI')
    })
  })

  describe('createApiErrorFromException', () => {
    it('should handle AbortError', () => {
      const error = new Error('The operation was aborted')
      error.name = 'AbortError'

      const apiError = createApiErrorFromException(error)

      expect(apiError.type).toBe(ApiErrorType.NETWORK_ERROR)
      expect(apiError.message).toBe('Request was aborted')
      expect(apiError.retryable).toBe(false)
      expect(apiError.userMessage).toContain('cancelled')
    })

    it('should handle timeout errors', () => {
      const error = new Error('Request timeout')

      const apiError = createApiErrorFromException(error, 'Claude')

      expect(apiError.type).toBe(ApiErrorType.TIMEOUT)
      expect(apiError.retryable).toBe(true)
      expect(apiError.userMessage).toContain('timeout')
      expect(apiError.userMessage).toContain('Claude')
    })

    it('should handle timeout errors with code', () => {
      const error: any = new Error('Connection timeout')
      error.code = 'ETIMEDOUT'

      const apiError = createApiErrorFromException(error)

      expect(apiError.type).toBe(ApiErrorType.TIMEOUT)
      expect(apiError.retryable).toBe(true)
    })

    it('should handle network errors', () => {
      const error = new Error('Failed to fetch')

      const apiError = createApiErrorFromException(error, 'OpenAI')

      expect(apiError.type).toBe(ApiErrorType.NETWORK_ERROR)
      expect(apiError.retryable).toBe(true)
      expect(apiError.userMessage).toContain('Network error')
      expect(apiError.userMessage).toContain('OpenAI')
    })

    it('should handle malformed JSON response', () => {
      const error = new SyntaxError('Unexpected token in JSON')

      const apiError = createApiErrorFromException(error)

      expect(apiError.type).toBe(ApiErrorType.MALFORMED_RESPONSE)
      expect(apiError.retryable).toBe(false)
      expect(apiError.userMessage).toContain('invalid response')
    })

    it('should handle unknown errors', () => {
      const error = new Error('Something went wrong')

      const apiError = createApiErrorFromException(error, 'Ollama')

      expect(apiError.type).toBe(ApiErrorType.UNKNOWN)
      expect(apiError.retryable).toBe(false)
      expect(apiError.userMessage).toContain('unexpected error')
      expect(apiError.userMessage).toContain('Ollama')
    })

    it('should handle non-Error objects', () => {
      const error = 'String error'

      const apiError = createApiErrorFromException(error)

      expect(apiError.type).toBe(ApiErrorType.UNKNOWN)
      expect(apiError.message).toBe('Unknown error occurred')
    })
  })

  describe('ApiError class', () => {
    let apiError: ApiError

    beforeEach(() => {
      apiError = new ApiError({
        type: ApiErrorType.RATE_LIMIT,
        status: 429,
        statusText: 'Too Many Requests',
        message: 'Rate limit exceeded',
        retryable: true,
        userMessage: 'Too many requests. Please try again later.'
      })
    })

    it('should create ApiError instance', () => {
      expect(apiError).toBeInstanceOf(ApiError)
      expect(apiError).toBeInstanceOf(Error)
      expect(apiError.name).toBe('ApiError')
    })

    it('should have correct properties', () => {
      expect(apiError.type).toBe(ApiErrorType.RATE_LIMIT)
      expect(apiError.status).toBe(429)
      expect(apiError.statusText).toBe('Too Many Requests')
      expect(apiError.message).toBe('Rate limit exceeded')
      expect(apiError.retryable).toBe(true)
      expect(apiError.userMessage).toBe('Too many requests. Please try again later.')
    })

    it('should have isRetryable method', () => {
      expect(apiError.isRetryable()).toBe(true)
    })

    it('should have getUserMessage method', () => {
      expect(apiError.getUserMessage()).toBe('Too many requests. Please try again later.')
    })

    it('should convert to JSON', () => {
      const json = apiError.toJSON()

      expect(json).toEqual({
        type: ApiErrorType.RATE_LIMIT,
        status: 429,
        statusText: 'Too Many Requests',
        message: 'Rate limit exceeded',
        retryable: true,
        userMessage: 'Too many requests. Please try again later.'
      })
    })

    it('should maintain stack trace', () => {
      expect(apiError.stack).toBeDefined()
    })

    it('should store original error', () => {
      const originalError = new Error('Original')
      const error = new ApiError({
        type: ApiErrorType.UNKNOWN,
        message: 'Test',
        retryable: false,
        userMessage: 'Test',
        originalError
      })

      expect(error.originalError).toBe(originalError)
    })
  })
})