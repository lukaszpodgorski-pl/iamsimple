export interface ApiLog {
  id: string
  timestamp: number
  type: 'request' | 'response' | 'error'
  provider: 'openai' | 'claude' | 'openrouter' | 'ollama'
  endpoint: string
  method: string
  status?: number
  statusText?: string
  requestData?: any
  responseData?: any
  error?: string
  duration?: number
}

class ApiLoggerService {
  private logs: ApiLog[] = []
  private maxLogs = 100
  private listeners: Set<(logs: ApiLog[]) => void> = new Set()
  private fullLogsEnabled = false

  /**
   * Set full logs mode
   */
  setFullLogsEnabled(enabled: boolean) {
    this.fullLogsEnabled = enabled
  }

  /**
   * Get full logs mode status
   */
  getFullLogsEnabled(): boolean {
    return this.fullLogsEnabled
  }

  /**
   * Truncate large data if full logs are disabled
   */
  private processData(data: any): any {
    if (this.fullLogsEnabled || !data) {
      return data
    }

    const MAX_LENGTH = 1000
    const dataStr = JSON.stringify(data)
    
    if (dataStr.length > MAX_LENGTH) {
      return {
        _truncated: true,
        _originalLength: dataStr.length,
        _preview: dataStr.substring(0, MAX_LENGTH) + '...'
      }
    }
    
    return data
  }

  /**
   * Log an API request
   */
  logRequest(
    provider: ApiLog['provider'],
    endpoint: string,
    method: string,
    requestData?: any
  ): string {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const log: ApiLog = {
      id,
      timestamp: Date.now(),
      type: 'request',
      provider,
      endpoint,
      method,
      requestData: this.processData(requestData)
    }

    this.addLog(log)
    return id
  }

  /**
   * Log an API response
   */
  logResponse(
    id: string,
    status: number,
    statusText: string,
    responseData?: any,
    duration?: number
  ) {
    const existingLog = this.logs.find(log => log.id === id)
    if (existingLog) {
      existingLog.type = 'response'
      existingLog.status = status
      existingLog.statusText = statusText
      existingLog.responseData = this.processData(responseData)
      existingLog.duration = duration
      this.notifyListeners()
    }
  }

  /**
   * Log an API error
   */
  logError(
    id: string,
    error: string,
    duration?: number
  ) {
    const existingLog = this.logs.find(log => log.id === id)
    if (existingLog) {
      existingLog.type = 'error'
      existingLog.error = error
      existingLog.duration = duration
      this.notifyListeners()
    } else {
      // Create new error log if request wasn't logged
      const log: ApiLog = {
        id,
        timestamp: Date.now(),
        type: 'error',
        provider: 'openai' as any, // Default, should be overridden
        endpoint: 'unknown',
        method: 'unknown',
        error,
        duration
      }
      this.addLog(log)
    }
  }

  /**
   * Add log to the list
   */
  private addLog(log: ApiLog) {
    this.logs.unshift(log)
    
    // Keep only the most recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs)
    }

    this.notifyListeners()
  }

  /**
   * Get all logs
   */
  getLogs(): ApiLog[] {
    return [...this.logs]
  }

  /**
   * Clear all logs
   */
  clearLogs() {
    this.logs = []
    this.notifyListeners()
  }

  /**
   * Subscribe to log updates
   */
  subscribe(listener: (logs: ApiLog[]) => void) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Notify all listeners
   */
  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.logs]))
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }

  /**
   * Get logs filtered by provider
   */
  getLogsByProvider(provider: ApiLog['provider']): ApiLog[] {
    return this.logs.filter(log => log.provider === provider)
  }

  /**
   * Get logs filtered by type
   */
  getLogsByType(type: ApiLog['type']): ApiLog[] {
    return this.logs.filter(log => log.type === type)
  }
}

export const apiLogger = new ApiLoggerService()