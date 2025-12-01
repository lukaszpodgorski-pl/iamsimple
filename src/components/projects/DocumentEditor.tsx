import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Save, Eye, Code, Type } from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface DocumentEditorProps {
  projectId: string
  documentId: string | null
  onClose: () => void
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  projectId,
  documentId,
  onClose
}) => {
  const { t } = useTranslation()
  const { documents, createDocument, updateDocument } = useProjectStore()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [wordCount, setWordCount] = useState(0)

  const document = documentId ? documents.find((d) => d.id === documentId) : null
  const isNewDocument = !documentId

  useEffect(() => {
    if (document) {
      setTitle(document.title)
      setContent(document.content)
      updateCounts(document.content)
    }
  }, [document])

  const updateCounts = (text: string) => {
    setCharCount(text.length)
    const words = text.trim().split(/\s+/).filter(Boolean)
    setWordCount(words.length)
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value
    setContent(newContent)
    updateCounts(newContent)
  }

  const handleSave = async () => {
    if (!title.trim()) {
      alert(t('projects.titleRequired'))
      return
    }

    setIsSaving(true)
    try {
      if (isNewDocument) {
        await createDocument(projectId, { title, content })
      } else if (documentId) {
        await updateDocument(documentId, { title, content })
      }
      onClose()
    } catch (error) {
      console.error('Failed to save document:', error)
      alert(t('projects.documentSaveFailed'))
    } finally {
      setIsSaving(false)
    }
  }

  // Estimate token count (rough approximation: 1 token ≈ 4 characters)
  const estimatedTokens = Math.ceil(charCount / 4)

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-[60]"
        onClick={onClose}
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Modal */}
      <div
        className="fixed inset-0 flex items-center justify-center z-[60] p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div
          className="w-full max-w-6xl max-h-[90vh] flex flex-col rounded-lg shadow-2xl"
          style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-primary)' }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderBottomColor: 'var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="flex-1 mr-4">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                {t('projects.documentTitle')}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('projects.documentTitle')}
                className="w-full px-3 py-2 rounded-lg border transition-colors"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
              />
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors"
                style={{
                  borderColor: showPreview ? 'var(--accent-primary)' : 'var(--border-primary)',
                  backgroundColor: showPreview ? 'var(--accent-primary-light)' : 'transparent',
                  color: showPreview ? 'var(--accent-primary)' : 'var(--text-secondary)'
                }}
              >
                {showPreview ? <Eye className="w-4 h-4" /> : <Code className="w-4 h-4" />}
                <span>{showPreview ? t('projects.preview') : t('projects.edit')}</span>
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded-lg transition-colors"
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>
          </div>

          {/* Editor/Preview */}
          <div className="flex-1 overflow-hidden flex">
            {!showPreview ? (
              /* Editor */
              <textarea
                value={content}
                onChange={handleContentChange}
                placeholder={t('projects.documentContentPlaceholder')}
                className="flex-1 p-6 resize-none outline-none font-mono text-sm"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              />
            ) : (
              /* Preview */
              <div
                className="flex-1 p-6 overflow-y-auto prose prose-sm max-w-none"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ node, ...props }: any) => (
                      <h1 style={{ color: 'var(--text-primary)' }} {...props} />
                    ),
                    h2: ({ node, ...props }: any) => (
                      <h2 style={{ color: 'var(--text-primary)' }} {...props} />
                    ),
                    h3: ({ node, ...props }: any) => (
                      <h3 style={{ color: 'var(--text-primary)' }} {...props} />
                    ),
                    p: ({ node, ...props }: any) => (
                      <p style={{ color: 'var(--text-secondary)' }} {...props} />
                    ),
                    code: ({ node, ...props }: any) => {
                      const inline = !props.className
                      return (
                        <code
                          style={{
                            backgroundColor: 'var(--code-bg)',
                            color: 'var(--code-text)',
                            padding: inline ? '0.2em 0.4em' : '1em',
                            borderRadius: '0.25rem',
                            display: inline ? 'inline' : 'block'
                          }}
                          {...props}
                        />
                      )
                    },
                    pre: ({ node, ...props }: any) => (
                      <pre
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          padding: '1em',
                          borderRadius: '0.5rem',
                          overflow: 'auto'
                        }}
                        {...props}
                      />
                    ),
                    a: ({ node, ...props }: any) => (
                      <a style={{ color: 'var(--accent-primary)' }} {...props} />
                    ),
                    blockquote: ({ node, ...props }: any) => (
                      <blockquote
                        style={{
                          borderLeftColor: 'var(--border-primary)',
                          color: 'var(--text-secondary)'
                        }}
                        {...props}
                      />
                    )
                  }}
                >
                  {content || t('projects.noContentPreview')}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-between px-6 py-4 border-t"
            style={{ borderTopColor: 'var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="flex items-center space-x-4 text-sm" style={{ color: 'var(--text-muted)' }}>
              <div className="flex items-center space-x-1">
                <Type className="w-4 h-4" />
                <span>
                  {t('projects.characters')}: {charCount}
                </span>
              </div>
              <span>|</span>
              <span>
                {t('projects.words')}: {wordCount}
              </span>
              <span>|</span>
              <span>
                {t('projects.estimatedTokens')}: ~{estimatedTokens}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg border transition-colors"
                style={{
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-primary)'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: isSaving ? 'var(--bg-tertiary)' : 'var(--accent-primary)',
                  color: 'white',
                  opacity: isSaving ? 0.6 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isSaving) e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
                }}
                onMouseLeave={(e) => {
                  if (!isSaving) e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
                }}
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? t('common.saving') : t('common.save')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}