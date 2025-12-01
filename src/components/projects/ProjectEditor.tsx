import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Save, Plus, GripVertical } from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'

import { DocumentEditor } from '.'

interface ProjectEditorProps {
  projectId: string | null
  onClose: () => void
}

const DEFAULT_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // green
  '#06b6d4', // cyan
  '#6366f1', // indigo
  '#ef4444'  // red
]

export const ProjectEditor: React.FC<ProjectEditorProps> = ({ projectId, onClose }) => {
  const { t } = useTranslation()
  const {
    projects,
    documents,
    createProject,
    updateProject,
    loadDocuments,
    createDocument: _createDocument,
    deleteDocument
  } = useProjectStore()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(DEFAULT_COLORS[0])
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null)
  const [isCreatingDocument, setIsCreatingDocument] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const project = projectId ? projects.find((p) => p.id === projectId) : null
  const isNewProject = !projectId

  useEffect(() => {
    if (project) {
      setName(project.name)
      setDescription(project.description || '')
      setColor(project.color || DEFAULT_COLORS[0])
      loadDocuments(project.id)
    }
  }, [project, loadDocuments])

  const handleSave = async () => {
    if (!name.trim()) {
      alert(t('projects.nameRequired'))
      return
    }

    setIsSaving(true)
    try {
      if (isNewProject) {
        await createProject({ name, description, color })
      } else if (projectId) {
        await updateProject(projectId, { name, description, color })
      }
      onClose()
    } catch (error) {
      console.error('Failed to save project:', error)
      alert(t('projects.saveFailed'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCreateDocument = () => {
    setIsCreatingDocument(true)
    setSelectedDocumentId(null)
  }

  const handleDocumentSelect = (documentId: string) => {
    setSelectedDocumentId(documentId)
    setIsCreatingDocument(false)
  }

  const handleDocumentEditorClose = () => {
    setSelectedDocumentId(null)
    setIsCreatingDocument(false)
    if (projectId) {
      loadDocuments(projectId)
    }
  }

  const handleDeleteDocument = async (documentId: string) => {
    if (confirm(t('projects.confirmDeleteDocument'))) {
      await deleteDocument(documentId)
      if (projectId) {
        loadDocuments(projectId)
      }
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Modal */}
      <div
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div
          className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-lg shadow-2xl"
          style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-primary)' }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderBottomColor: 'var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isNewProject ? t('projects.newProject') : t('projects.editProject')}
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg transition-colors"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Project Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  {t('projects.projectName')}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('projects.projectNamePlaceholder')}
                  className="w-full px-3 py-2 rounded-lg border transition-colors"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)'
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  {t('projects.description')}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('projects.descriptionPlaceholder')}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border transition-colors resize-none"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderColor: 'var(--input-border)',
                    color: 'var(--input-text)'
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  {t('projects.color')}
                </label>
                <div className="flex items-center space-x-2">
                  {DEFAULT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className="w-8 h-8 rounded-full border-2 transition-all"
                      style={{
                        backgroundColor: c,
                        borderColor: color === c ? 'var(--text-primary)' : 'transparent',
                        transform: color === c ? 'scale(1.1)' : 'scale(1)'
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Documents Section (only for existing projects) */}
            {!isNewProject && project && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {t('projects.documents')}
                  </h3>
                  <button
                    onClick={handleCreateDocument}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'white'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary)')}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('projects.newDocument')}</span>
                  </button>
                </div>

                {documents.length === 0 ? (
                  <div
                    className="text-center py-8 rounded-lg border-2 border-dashed"
                    style={{ borderColor: 'var(--border-secondary)', color: 'var(--text-muted)' }}
                  >
                    <p>{t('projects.noDocuments')}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => handleDocumentSelect(doc.id)}
                        className="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors group"
                        style={{
                          borderColor: 'var(--border-primary)',
                          backgroundColor: 'var(--bg-secondary)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
                        }}
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          <GripVertical className="w-4 h-4 opacity-0 group-hover:opacity-50" style={{ color: 'var(--text-muted)' }} />
                          <span style={{ color: 'var(--text-primary)' }}>{doc.title}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteDocument(doc.id)
                          }}
                          className="px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ color: 'var(--error)' }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-active)')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          {t('common.delete')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-end space-x-3 px-6 py-4 border-t"
            style={{ borderTopColor: 'var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
          >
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

      {/* Document Editor Modal */}
      {!isNewProject && project && (selectedDocumentId || isCreatingDocument) && (
        <DocumentEditor
          projectId={project.id}
          documentId={selectedDocumentId}
          onClose={handleDocumentEditorClose}
        />
      )}
    </>
  )
}