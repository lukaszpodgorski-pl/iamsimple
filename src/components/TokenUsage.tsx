import React from 'react'
import { useSettingsStore } from '../store/settingsStore'

interface TokenUsageProps {
  inputTokens?: number
  outputTokens?: number
  model?: string
  className?: string
}

export const TokenUsage: React.FC<TokenUsageProps> = ({ inputTokens, outputTokens, model, className = '' }) => {
  const showTokenInfo = useSettingsStore((state) => state.showTokenInfo)
  
  if (!showTokenInfo || (!inputTokens && !outputTokens)) {
    return null
  }

  const totalTokens = (inputTokens || 0) + (outputTokens || 0)
  
  // Extract model name in lowercase (last part after /)
  const modelName = model ? model.split('/').pop()?.toLowerCase() : undefined

  return (
    <div className={`flex items-center gap-3 text-xs mt-2 ${className}`} style={{ color: 'var(--text-muted)' }}>
      <div className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className="font-mono">
          {inputTokens !== undefined && (
            <span style={{ color: 'var(--accent-primary-lighter)' }} title="Input tokens">
              {inputTokens.toLocaleString()}
            </span>
          )}
          {inputTokens !== undefined && outputTokens !== undefined && (
            <span className="mx-1">→</span>
          )}
          {outputTokens !== undefined && (
            <span style={{ color: 'var(--success-text)' }} title="Output tokens">
              {outputTokens.toLocaleString()}
            </span>
          )}
          <span className="ml-1" style={{ color: 'var(--text-muted)' }}>
            ({totalTokens.toLocaleString()} total)
          </span>
          {modelName && (
            <span className="ml-2" style={{ color: 'var(--text-muted)' }}>
              {modelName}
            </span>
          )}
        </span>
      </div>
    </div>
  )
}

export default TokenUsage