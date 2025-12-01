import React, { useState } from 'react'
import { MessageAttachment } from '../types/chat'
import { FileText, X } from 'lucide-react'
import { ImageViewer } from './ImageViewer'

interface FileAttachmentProps {
  attachment: MessageAttachment
  onRemove?: () => void
  showRemove?: boolean
}

export const FileAttachment: React.FC<FileAttachmentProps> = ({ 
  attachment, 
  onRemove,
  showRemove = false 
}) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const isImage = attachment.type === 'image'

  const [showImageViewer, setShowImageViewer] = useState(false)

  if (isImage) {
    return (
      <>
        <div className="relative inline-block group">
          <img
            src={`data:${attachment.mimeType};base64,${attachment.data}`}
            alt={attachment.name}
            className="max-w-xs max-h-64 rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
            style={{ borderColor: 'var(--border-secondary)' }}
            onClick={() => setShowImageViewer(true)}
          />
        {showRemove && onRemove && (
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ backgroundColor: 'var(--error)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        )}
          <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {attachment.name} ({formatFileSize(attachment.size)})
          </div>
        </div>

        <ImageViewer
          isOpen={showImageViewer}
          imageUrl={`data:${attachment.mimeType};base64,${attachment.data}`}
          imageName={attachment.name}
          onClose={() => setShowImageViewer(false)}
        />
      </>
    )
  }

  // File attachment
  return (
    <div className="flex items-center gap-2 border rounded-lg p-3 max-w-xs group relative"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-secondary)'
      }}>
      <FileText className="w-8 h-8 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>{attachment.name}</div>
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{formatFileSize(attachment.size)}</div>
      </div>
      {showRemove && onRemove && (
        <button
          onClick={onRemove}
          className="transition-colors"
          style={{ color: 'var(--error)' }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--error-light)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--error)'}
          title="Remove attachment"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

export default FileAttachment