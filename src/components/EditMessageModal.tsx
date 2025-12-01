import React, { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface EditMessageModalProps {
  isOpen: boolean
  initialContent: string
  onSave: (content: string) => void
  onClose: () => void
}

export const EditMessageModal: React.FC<EditMessageModalProps> = ({
  isOpen,
  initialContent,
  onSave,
  onClose
}) => {
  const { t } = useTranslation()
  const [content, setContent] = useState(initialContent)

  useEffect(() => {
    if (isOpen) {
      setContent(initialContent)
    }
  }, [isOpen, initialContent])

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        handleSave()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, content, onClose])

  const handleSave = () => {
    if (content.trim()) {
      onSave(content.trim())
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'var(--overlay-bg)' }}>
      <div className="rounded-lg w-full max-w-2xl shadow-2xl" style={{ backgroundColor: 'var(--card-bg)' }}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderBottomColor: 'var(--border-primary)' }}>
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t('messageActions.editMessage', 'Edit Message')}
          </h3>
          <button
            onClick={onClose}
            className="transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            title={t('common.close', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-48 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2"
            style={{
              borderColor: 'var(--input-border)',
              backgroundColor: 'var(--input-bg)',
              color: 'var(--input-text)'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'transparent'
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--input-border)'
              e.currentTarget.style.boxShadow = 'none'
            }}
            placeholder={t('chat.placeholder', 'Type a message...')}
            autoFocus
          />
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Press Ctrl+Enter to save
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-4 border-t" style={{ borderTopColor: 'var(--border-primary)' }}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            {t('common.cancel', 'Cancel')}
          </button>
          <button
            onClick={handleSave}
            disabled={!content.trim()}
            className="px-4 py-2 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => {
              if (content.trim()) e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
            }}
            onMouseLeave={(e) => {
              if (content.trim()) e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
            }}
          >
            <Save className="w-4 h-4" />
            {t('messageActions.saveChanges', 'Save Changes')}
          </button>
        </div>
      </div>
    </div>
  )
}