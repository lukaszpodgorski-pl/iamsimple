import React from 'react'
import { Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface ModalFooterProps {
  onCancel: () => void
  onSave: () => void
}

export const ModalFooter: React.FC<ModalFooterProps> = ({ onCancel, onSave }) => {
  const { t } = useTranslation()
  
  return (
    <div className="flex-shrink-0 border-t px-6 py-4 flex justify-end space-x-3"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTopColor: 'var(--border-secondary)'
      }}>
      <button
        onClick={onCancel}
        className="px-4 py-2 rounded-lg transition-colors text-sm"
        style={{
          backgroundColor: 'var(--bg-tertiary)',
          color: 'var(--text-primary)'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
      >
        {t('common.cancel')}
      </button>
      <button
        onClick={onSave}
        className="px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm"
        style={{ backgroundColor: 'var(--accent-primary)' }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
      >
        <Save className="w-4 h-4" />
        <span>{t('common.save')}</span>
      </button>
    </div>
  )
}