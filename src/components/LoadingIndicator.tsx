import React from 'react'
import { useTranslation } from 'react-i18next'

export const LoadingIndicator: React.FC = () => {
  const { t } = useTranslation()
  
  return (
    <div className="flex items-center space-x-2" style={{ color: 'var(--text-muted)' }}>
      <span className="text-sm">{t('chat.aiThinking')}</span>
      <div className="typing-indicator flex space-x-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--text-muted)' }}></span>
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--text-muted)' }}></span>
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--text-muted)' }}></span>
      </div>
    </div>
  )
}

export default LoadingIndicator