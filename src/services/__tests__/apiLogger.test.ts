import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiLogger } from '../apiLogger'

describe('apiLogger', () => {
  beforeEach(() => {
    apiLogger.clearLogs()
    apiLogger.setFullLogsEnabled(false)
  })

  describe('logRequest', () => {
    it('should log a request', () => {
      const id = apiLogger.logRequest('openai', '/v1/chat/completions', 'POST', { test: 'data' })

      expect(id).toBeTruthy()
      const logs = apiLogger.getLogs()
      expect(logs).toHaveLength(1)
      expect(logs[0]).toMatchObject({
        id,
        type: 'request',
        provider: 'openai',
        endpoint: '/v1/chat/completions',
        method: 'POST'
      })
    })

    it('should truncate large request data when full logs disabled', () => {
      const largeData = { content: 'x'.repeat(2000) }
      apiLogger.logRequest('openai', '/test', 'POST', largeData)

      const logs = apiLogger.getLogs()
      expect(logs[0].requestData).toHaveProperty('_truncated', true)
      expect(logs[0].requestData).toHaveProperty('_originalLength')
      expect(logs[0].requestData).toHaveProperty('_preview')
    })

    it('should not truncate data when full logs enabled', () => {
      apiLogger.setFullLogsEnabled(true)
      const largeData = { content: 'x'.repeat(2000) }
      apiLogger.logRequest('openai', '/test', 'POST', largeData)

      const logs = apiLogger.getLogs()
      expect(logs[0].requestData).toEqual(largeData)
      expect(logs[0].requestData).not.toHaveProperty('_truncated')
    })
  })

  describe('logResponse', () => {
    it('should update existing log with response data', () => {
      const id = apiLogger.logRequest('openai', '/test', 'POST')
      apiLogger.logResponse(id, 200, 'OK', { result: 'success' }, 100)

      const logs = apiLogger.getLogs()
      expect(logs[0]).toMatchObject({
        id,
        type: 'response',
        status: 200,
        statusText: 'OK',
        duration: 100
      })
      expect(logs[0].responseData).toEqual({ result: 'success' })
    })

    it('should not create new log if request not found', () => {
      apiLogger.logResponse('non-existent-id', 200, 'OK', { test: 'data' })

      const logs = apiLogger.getLogs()
      expect(logs).toHaveLength(0)
    })

    it('should truncate large response data when full logs disabled', () => {
      const id = apiLogger.logRequest('openai', '/test', 'POST')
      const largeData = { content: 'x'.repeat(2000) }
      apiLogger.logResponse(id, 200, 'OK', largeData)

      const logs = apiLogger.getLogs()
      expect(logs[0].responseData).toHaveProperty('_truncated', true)
    })
  })

  describe('logError', () => {
    it('should update existing log with error', () => {
      const id = apiLogger.logRequest('openai', '/test', 'POST')
      apiLogger.logError(id, 'Connection failed', 50)

      const logs = apiLogger.getLogs()
      expect(logs[0]).toMatchObject({
        id,
        type: 'error',
        error: 'Connection failed',
        duration: 50
      })
    })

    it('should create new error log if request not found', () => {
      apiLogger.logError('new-error-id', 'Some error')

      const logs = apiLogger.getLogs()
      expect(logs).toHaveLength(1)
      expect(logs[0]).toMatchObject({
        id: 'new-error-id',
        type: 'error',
        error: 'Some error'
      })
    })
  })

  describe('clearLogs', () => {
    it('should clear all logs', () => {
      apiLogger.logRequest('openai', '/test1', 'POST')
      apiLogger.logRequest('claude', '/test2', 'GET')

      expect(apiLogger.getLogs()).toHaveLength(2)

      apiLogger.clearLogs()

      expect(apiLogger.getLogs()).toHaveLength(0)
    })
  })

  describe('subscribe', () => {
    it('should notify listeners on new log', () => {
      const listener = vi.fn()
      const unsubscribe = apiLogger.subscribe(listener)

      apiLogger.logRequest('openai', '/test', 'POST')

      expect(listener).toHaveBeenCalled()
      expect(listener).toHaveBeenCalledWith(expect.arrayContaining([
        expect.objectContaining({ endpoint: '/test' })
      ]))

      unsubscribe()
    })

    it('should stop notifying after unsubscribe', () => {
      const listener = vi.fn()
      const unsubscribe = apiLogger.subscribe(listener)

      unsubscribe()
      apiLogger.logRequest('openai', '/test', 'POST')

      expect(listener).not.toHaveBeenCalled()
    })

    it('should notify all listeners', () => {
      const listener1 = vi.fn()
      const listener2 = vi.fn()

      apiLogger.subscribe(listener1)
      apiLogger.subscribe(listener2)

      apiLogger.logRequest('openai', '/test', 'POST')

      expect(listener1).toHaveBeenCalled()
      expect(listener2).toHaveBeenCalled()
    })
  })

  describe('exportLogs', () => {
    it('should export logs as JSON string', () => {
      apiLogger.logRequest('openai', '/test', 'POST', { data: 'test' })
      
      const exported = apiLogger.exportLogs()
      const parsed = JSON.parse(exported)

      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed).toHaveLength(1)
      expect(parsed[0]).toHaveProperty('endpoint', '/test')
    })
  })

  describe('getLogsByProvider', () => {
    it('should filter logs by provider', () => {
      apiLogger.logRequest('openai', '/test1', 'POST')
      apiLogger.logRequest('claude', '/test2', 'POST')
      apiLogger.logRequest('openai', '/test3', 'GET')

      const openaiLogs = apiLogger.getLogsByProvider('openai')
      expect(openaiLogs).toHaveLength(2)
      expect(openaiLogs.every(log => log.provider === 'openai')).toBe(true)
    })
  })

  describe('getLogsByType', () => {
    it('should filter logs by type', () => {
      const id1 = apiLogger.logRequest('openai', '/test1', 'POST')
      const id2 = apiLogger.logRequest('openai', '/test2', 'POST')
      apiLogger.logError(id1, 'Error occurred')

      const errorLogs = apiLogger.getLogsByType('error')
      expect(errorLogs).toHaveLength(1)
      expect(errorLogs[0].type).toBe('error')

      const requestLogs = apiLogger.getLogsByType('request')
      expect(requestLogs).toHaveLength(1)
      expect(requestLogs[0].id).toBe(id2)
    })
  })

  describe('max logs limit', () => {
    it('should keep only most recent logs when limit exceeded', () => {
      // Create more than 100 logs
      for (let i = 0; i < 105; i++) {
        apiLogger.logRequest('openai', `/test${i}`, 'POST')
      }

      const logs = apiLogger.getLogs()
      expect(logs).toHaveLength(100)
      // Most recent should be /test104
      expect(logs[0].endpoint).toBe('/test104')
      // Oldest should be /test5
      expect(logs[99].endpoint).toBe('/test5')
    })
  })

  describe('full logs mode', () => {
    it('should get and set full logs mode', () => {
      expect(apiLogger.getFullLogsEnabled()).toBe(false)

      apiLogger.setFullLogsEnabled(true)
      expect(apiLogger.getFullLogsEnabled()).toBe(true)

      apiLogger.setFullLogsEnabled(false)
      expect(apiLogger.getFullLogsEnabled()).toBe(false)
    })
  })
})