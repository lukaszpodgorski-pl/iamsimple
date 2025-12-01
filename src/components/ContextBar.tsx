import React from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsStore } from '../store/settingsStore'
import { useChatStore } from '../store/chatStore'

export const ContextBar: React.FC = () => {
  const { t } = useTranslation()
  const showContextBar = useSettingsStore((state) => state.showContextBar)
  const selectedModel = useChatStore((state) => state.selectedModel)
  const messages = useChatStore((state) => state.messages)

  if (!showContextBar) return null

  // Calculate total tokens used in conversation
  const totalInputTokens = messages.reduce((sum, msg) => {
    return sum + (msg.tokenCounts?.input || 0)
  }, 0)

  const totalOutputTokens = messages.reduce((sum, msg) => {
    return sum + (msg.tokenCounts?.output || 0)
  }, 0)

  const totalTokens = totalInputTokens + totalOutputTokens
  const contextWindow = selectedModel?.contextWindow || 4096
  const usedPercentage = Math.min((totalTokens / contextWindow) * 100, 100)
  const remainingTokens = Math.max(contextWindow - totalTokens, 0)

  // Determine color based on usage
  const getColor = () => {
    if (usedPercentage >= 90) return 'var(--error)'
    if (usedPercentage >= 70) return 'var(--warning)'
    return 'var(--accent-primary)'
  }

  const getTextColor = () => {
    if (usedPercentage >= 90) return 'var(--error-text)'
    if (usedPercentage >= 70) return 'var(--warning-text)'
    return 'var(--accent-primary-lighter)'
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-secondary)', borderBottomColor: 'var(--border-primary)' }} className="border-b px-4 py-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-4">
          <span style={{ color: 'var(--text-secondary)' }}>
            {t('contextBar.contextWindow')} <span style={{ color: getTextColor() }}>{totalTokens.toLocaleString()}</span> / {contextWindow.toLocaleString()} tokens
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {t('contextBar.remaining')} <span style={{ color: getTextColor() }}>{remainingTokens.toLocaleString()}</span>
          </span>
          {selectedModel && (
            <span style={{ color: 'var(--text-muted)' }}>
              {t('contextBar.model')} {selectedModel.name}
            </span>
          )}
        </div>
        <div style={{ color: 'var(--text-secondary)' }}>
          {t('contextBar.usedPercentage', { percentage: usedPercentage.toFixed(1) })}
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="mt-2 w-full rounded-full h-1.5 overflow-hidden" style={{ backgroundColor: 'var(--bg-hover)' }}>
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${usedPercentage}%`, backgroundColor: getColor() }}
        />
      </div>
    </div>
  )
}