import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Plus, Search, Archive, FolderOpen } from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'
import { ProjectCard } from '.'
import { ProjectEditor } from '.'

interface ProjectsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation()
  const [searchQuery, setSearchQuery] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const { projects, loadProjects } = useProjectStore()

  useEffect(() => {
    if (isOpen) {
      loadProjects()
    }
  }, [isOpen, loadProjects])

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesArchived = showArchived ? true : !project.archived
    return matchesSearch && matchesArchived
  })

  const handleCreateProject = () => {
    setIsCreating(true)
    setSelectedProjectId(null)
  }

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId)
    setIsCreating(false)
  }

  const handleEditorClose = () => {
    setSelectedProjectId(null)
    setIsCreating(false)
    loadProjects()
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 w-96 z-50 flex flex-col shadow-2xl"
        style={{ backgroundColor: 'var(--bg-primary)', borderLeft: '1px solid var(--border-primary)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 border-b"
          style={{ borderBottomColor: 'var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
        >
          <div className="flex items-center space-x-2">
            <FolderOpen className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t('projects.title')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg transition-colors"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title={t('common.close')}
          >
            <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="p-4 space-y-3" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('projects.searchPlaceholder')}
              className="w-full pl-10 pr-3 py-2 rounded-lg border transition-colors"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)'
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleCreateProject}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'white'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary)')}
            >
              <Plus className="w-4 h-4" />
              <span>{t('projects.newProject')}</span>
            </button>

            <button
              onClick={() => setShowArchived(!showArchived)}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors"
              style={{
                borderColor: showArchived ? 'var(--accent-primary)' : 'var(--border-primary)',
                backgroundColor: showArchived ? 'var(--accent-primary-light)' : 'transparent',
                color: showArchived ? 'var(--accent-primary)' : 'var(--text-secondary)'
              }}
            >
              <Archive className="w-4 h-4" />
              <span>{t('projects.showArchived')}</span>
            </button>
          </div>
        </div>

        {/* Projects List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full space-y-3">
              <FolderOpen className="w-16 h-16" style={{ color: 'var(--text-muted)' }} />
              <p className="text-center" style={{ color: 'var(--text-muted)' }}>
                {searchQuery
                  ? t('projects.noProjectsFound')
                  : t('projects.noProjects')}
              </p>
              {!searchQuery && (
                <button
                  onClick={handleCreateProject}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'white'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary)')}
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('projects.createFirst')}</span>
                </button>
              )}
            </div>
          ) : (
            filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => handleProjectSelect(project.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Project Editor Modal */}
      {(selectedProjectId || isCreating) && (
        <ProjectEditor
          projectId={selectedProjectId}
          onClose={handleEditorClose}
        />
      )}
    </>
  )
}