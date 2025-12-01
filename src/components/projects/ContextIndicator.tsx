import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, AlertTriangle } from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'
import { useChatStore } from '../../store/chatStore'

export const ContextIndicator: React.FC = () => {
  const { t } = useTranslation()
  const [tokenCount, setTokenCount] = useState(0)
  const [showDetails, setShowDetails] = useState(false)

  const { getConversationProjects } = useProjectStore()
  const { currentConversationId, selectedModel } = useChatStore()

  useEffect(() => {
    const calculateTokens = async () => {
      if (!currentConversationId) {
        setTokenCount(0)
        return
      }

      const projects = await getConversationProjects(currentConversationId)
      
      // Rough estimation: 1 token ≈ 4 characters
      let totalChars = 0
      for (const project of projects) {
        await useProjectStore.getState().loadDocuments(project.id)
        useProjectStore.getState().documents.forEach(doc => {
          totalChars += doc.title.length + doc.content.length
        })
      }

      setTokenCount(Math.ceil(totalChars / 4))
    }

    calculateTokens()
  }, [currentConversationId, getConversationProjects])

  if (tokenCount === 0) return null

  const contextWindow = selectedModel.contextWindow || 4096
  const percentageUsed = (tokenCount / contextWindow) * 100
  const isWarning = percentageUsed > 50
  const isDanger = percentageUsed > 75

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="flex items-center space-x-2 px-3 py-1 rounded-lg border transition-colors text-sm"
        style={{
          borderColor: isDanger ? 'var(--error)' : isWarning ? '#f59e0b' : 'var(--border-primary)',
          backgroundColor: isDanger ? 'rgba(239, 68, 68, 0.1)' : isWarning ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
          color: isDanger ? 'var(--error)' : isWarning ? '#f59e0b' : 'var(--text-secondary)'
        }}
      >
        {(isWarning || isDanger) && <AlertTriangle className="w-4 h-4" />}
        <FileText className="w-4 h-4" />
        <span>{t('projects.contextTokens')}: ~{tokenCount.toLocaleString()}</span>
        <span className="text-xs">({percentageUsed.toFixed(1)}%)</span>
      </button>

      {/* Details Tooltip */}
      {showDetails && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDetails(false)}
          />
          <div
            className="absolute left-0 mt-2 w-80 p-4 rounded-lg shadow-xl border z-20"
            style={{
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--border-primary)'
            }}
          >
            <h4 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              {t('projects.contextUsage')}
            </h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>{t('projects.projectContext')}:</span>
                <span className="font-mono">~{tokenCount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>{t('projects.contextWindow')}:</span>
                <span className="font-mono">{contextWindow.toLocaleString()}</span>
              </div>
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>{t('projects.remaining')}:</span>
                <span className="font-mono">{(contextWindow - tokenCount).toLocaleString()}</span>
              </div>

              {/* Progress bar */}
              <div className="mt-3">
                <div 
                  className="h-2 rounded-full"
                  style={{ backgroundColor: 'var(--bg-tertiary)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(percentageUsed, 100)}%`,
                      backgroundColor: isDanger ? 'var(--error)' : isWarning ? '#f59e0b' : 'var(--accent-primary)'
                    }}
                  />
                </div>
              </div>

              {isDanger && (
                <div 
                  className="mt-3 p-2 rounded text-xs"
                  style={{ 
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--error)'
                  }}
                >
                  {t('projects.contextWarning')}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}