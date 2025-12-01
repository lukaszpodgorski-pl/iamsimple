import React, { useState, useEffect, useRef } from 'react'
import { Download, Trash2, Filter, Activity } from 'lucide-react'
import { apiLogger, ApiLog } from '../services/apiLogger'
import { useSettingsStore } from '../store/settingsStore'

export const LogsTab: React.FC = () => {
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [filterProvider, setFilterProvider] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const logsEndRef = useRef<HTMLDivElement>(null)
  
  const logOllamaApiCalls = useSettingsStore((state) => state.logOllamaApiCalls)
  const setLogOllamaApiCalls = useSettingsStore((state) => state.setLogOllamaApiCalls)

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

  const formatLogEntry = (log: ApiLog): string => {
    const timestamp = formatTimestamp(log.timestamp)
    const status = log.status ? ` [${log.status}]` : ''
    const duration = log.duration ? ` (${log.duration}ms)` : ''
    let entry = `[${timestamp}] [${log.provider.toUpperCase()}] ${log.method} ${log.endpoint}${status}${duration}\n`

    if (log.requestData) {
      entry += `  Request: ${JSON.stringify(log.requestData)}\n`
    }

    if (log.responseData) {
      entry += `  Response: ${JSON.stringify(log.responseData)}\n`
    }

    if (log.error) {
      entry += `  Error: ${log.error}\n`
    }

    return entry
  }

  const getLogText = (): string => {
    return filteredLogs.map(formatLogEntry).join('\n')
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header with controls */}
      <div className="flex items-center justify-between px-4 py-3 border-b"
        style={{
          borderBottomColor: 'var(--border-primary)',
          backgroundColor: 'var(--bg-secondary)'
        }}>
        <h3 className="text-base font-semibold">API Logs</h3>
        <div className="flex items-center space-x-2">
          {/* Diagnostic Data Toggle */}
          <div className="flex items-center space-x-2 mr-2">
            <Activity className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Diagnostics</span>
            <button
              onClick={() => setLogOllamaApiCalls(!logOllamaApiCalls)}
              className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              style={{ backgroundColor: logOllamaApiCalls ? 'var(--accent-primary)' : 'var(--bg-active)' }}
              title="Enable/disable diagnostic data logging"
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  logOllamaApiCalls ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <div className="w-px h-6" style={{ backgroundColor: 'var(--border-secondary)' }} />
          <Filter className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <select
            value={filterProvider}
            onChange={(e) => setFilterProvider(e.target.value)}
            className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--input-border)',
              color: 'var(--input-text)'
            }}
            onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
            onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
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
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--input-border)',
              color: 'var(--input-text)'
            }}
            onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
            onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
          >
            <option value="all">All Types</option>
            <option value="request">Requests</option>
            <option value="response">Responses</option>
            <option value="error">Errors</option>
          </select>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {filteredLogs.length} logs
          </span>
          <button
            onClick={handleExportLogs}
            className="p-2 rounded transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title="Export logs"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleClearLogs}
            className="p-2 rounded transition-colors"
            style={{ color: 'var(--error-text)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title="Clear logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logs display area */}
      <div className="flex-1 overflow-auto px-4 py-3 custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm" style={{ color: 'var(--text-muted)' }}>
            No logs yet. API calls will be logged here.
          </div>
        ) : (
          <pre className="text-xs font-mono whitespace-pre-wrap break-words" style={{ color: 'var(--text-secondary)' }}>
            {getLogText()}
          </pre>
        )}
        <div ref={logsEndRef} />
      </div>
    </div>
  )
}

export default LogsTab