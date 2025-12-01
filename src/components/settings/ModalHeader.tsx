import React from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface ModalHeaderProps {
  onClose: () => void
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ onClose }) => {
  const { t } = useTranslation()
  
  return (
    <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderBottomColor: 'var(--border-secondary)'
      }}>
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{t('settings.title')}</h2>
      <button
        onClick={onClose}
        className="p-2 rounded-lg transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  )
}