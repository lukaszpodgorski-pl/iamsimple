import React from 'react'
import { Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface DragDropOverlayProps {
  isVisible: boolean
}

export const DragDropOverlay: React.FC<DragDropOverlayProps> = ({ isVisible }) => {
  const { t } = useTranslation()

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center pointer-events-none"
      style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)' }}>
      <div className="rounded-lg p-8 border-2 border-dashed text-center shadow-2xl"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--accent-primary)'
        }}>
        <Upload className="w-16 h-16 mx-auto mb-4 animate-bounce" style={{ color: 'var(--accent-primary)' }} />
        <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
          {t('dragDrop.dropFiles', 'Drop files here')}
        </h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          {t('dragDrop.supportedFormats', {
            formats: 'PNG, JPG, WebP, GIF, PDF, TXT, MD',
            defaultValue: 'Supported formats: PNG, JPG, WebP, GIF, PDF, TXT, MD'
          })}
        </p>
      </div>
    </div>
  )
}