import React, { useState, useEffect } from 'react'
import { Download, Trash2, Filter, ChevronDown, ChevronUp } from 'lucide-react'
import { apiLogger, ApiLog } from '../services/apiLogger'

export const ApiLogsViewer: React.FC = () => {
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [filterProvider, setFilterProvider] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [expandedLog, setExpandedLog] = useState<string | null>(null)

  useEffect(() => {
    // Load initial logs
    setLogs(apiLogger.getLogs())

    // Subscribe to log updates
    const unsubscribe = apiLogger.subscribe(setLogs)
    return () => {
      unsubscribe()
    }
  }, [])

  const filteredLogs = logs.filter(log => {
    if (filterProvider !== 'all' && log.provider !== filterProvider) return false
    if (filterType !== 'all' && log.type !== filterType) return false
    return true
  })

  const handleClearLogs = () => {
    if (confirm('Are you sure you want to clear all logs?')) {
      apiLogger.clearLogs()
    }
  }

  const handleExportLogs = () => {
    const data = apiLogger.exportLogs()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `api-logs-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const getStatusColor = (log: ApiLog) => {
    if (log.type === 'error') return 'text-red-400'
    if (log.status && log.status >= 200 && log.status < 300) return 'text-green-400'
    if (log.status && log.status >= 400) return 'text-red-400'
    return 'text-yellow-400'
  }

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'openai': return { bg: 'var(--success-bg)', color: 'var(--success-text)' }
      case 'claude': return { bg: 'var(--info-bg)', color: 'var(--info-text)' }
      case 'openrouter': return { bg: 'var(--accent-primary-bg)', color: 'var(--accent-primary)' }
      case 'ollama': return { bg: 'var(--warning-bg)', color: 'var(--warning-text)' }
      default: return { bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }
    }
  }

  return (
    <div className="space-y-4">
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">API Logs</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportLogs}
            className="p-2 rounded transition-colors"
            title="Export logs"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleClearLogs}
            className="p-2 rounded transition-colors"
            style={{ color: 'var(--error)' }}
            title="Clear logs"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-2">
        <Filter className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
        <select
          value={filterProvider}
          onChange={(e) => setFilterProvider(e.target.value)}
          className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--bg-primary)',
            borderColor: 'var(--border-primary)',
            color: 'var(--text-primary)'
          }}
        >
          <option value="all">All Providers</option>
          <option value="openai">OpenAI</option>
          <option value="claude">Claude</option>
          <option value="openrouter">OpenRouter</option>
          <option value="ollama">Ollama</option>
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--bg-primary)',
            borderColor: 'var(--border-primary)',
            color: 'var(--text-primary)'
          }}
        >
          <option value="all">All Types</option>
          <option value="request">Requests</option>
          <option value="response">Responses</option>
          <option value="error">Errors</option>
        </select>
        <span className="text-xs ml-auto" style={{ color: 'var(--text-secondary)' }}>
          {filteredLogs.length} logs
        </span>
      </div>

      {/* Logs list */}
      <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
            No logs yet. API calls will be logged here.
          </div>
        ) : (
          filteredLogs.map((log) => {
            const providerColors = getProviderColor(log.provider)
            return (
            <div
              key={log.id}
              className="border rounded-lg overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-primary)'
              }}
            >
              <button
                onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                className="w-full p-3 transition-colors text-left"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: providerColors.bg,
                          color: providerColors.color
                        }}>
                        {log.provider}
                      </span>
                      <span className={`text-xs font-mono ${getStatusColor(log)}`}>
                        {log.method}
                      </span>
                      {log.status && (
                        <span className={`text-xs font-mono ${getStatusColor(log)}`}>
                          {log.status}
                        </span>
                      )}
                      {log.duration && (
                        <span className="text-xs text-gray-500">
                          {log.duration}ms
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 truncate font-mono">
                      {log.endpoint}
                    </div>
                    {log.error && (
                      <div className="text-xs text-red-400 mt-1 truncate">
                        {log.error}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 ml-2">
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {formatTimestamp(log.timestamp)}
                    </span>
                    {expandedLog === log.id ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>
              </button>

              {expandedLog === log.id && (
                <div className="border-t p-3 space-y-3"
                  style={{
                    borderTopColor: 'var(--border-primary)',
                    backgroundColor: 'var(--bg-secondary)'
                  }}>
                  {log.requestData && (
                    <div>
                      <div className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Request:</div>
                      <pre className="text-xs p-2 rounded overflow-x-auto custom-scrollbar"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          color: 'var(--text-primary)'
                        }}>
                        {JSON.stringify(log.requestData, null, 2)}
                      </pre>
                    </div>
                  )}
                  {log.responseData && (
                    <div>
                      <div className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Response:</div>
                      <pre className="text-xs p-2 rounded overflow-x-auto custom-scrollbar"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          color: 'var(--text-primary)'
                        }}>
                        {JSON.stringify(log.responseData, null, 2)}
                      </pre>
                    </div>
                  )}
                  {log.error && (
                    <div>
                      <div className="text-xs font-semibold mb-1" style={{ color: 'var(--error)' }}>Error:</div>
                      <pre className="text-xs p-2 rounded overflow-x-auto custom-scrollbar"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          color: 'var(--error)'
                        }}>
                        {log.error}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )})
        )}
      </div>
    </div>
  )
}

export default ApiLogsViewer