import React from 'react'
import { useTranslation } from 'react-i18next'
import { MoreVertical, FileText, Archive, Trash2, Edit } from 'lucide-react'
import { Project } from '../../types/project'
import { useProjectStore } from '../../store/projectStore'
import { useState } from 'react'

interface ProjectCardProps {
  project: Project
  onClick: () => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  const { t } = useTranslation()
  const [showMenu, setShowMenu] = useState(false)
  const { updateProject, deleteProject } = useProjectStore()

  const handleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await updateProject(project.id, { archived: !project.archived })
    setShowMenu(false)
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(t('projects.confirmDelete', { name: project.name }))) {
      await deleteProject(project.id)
    }
    setShowMenu(false)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString()
  }

  return (
    <div
      onClick={onClick}
      className="relative p-4 rounded-lg border cursor-pointer transition-all group"
      style={{
        borderColor: 'var(--border-primary)',
        backgroundColor: 'var(--bg-secondary)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = project.color || 'var(--accent-primary)'
        e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-primary)'
        e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
      }}
    >
      {/* Color indicator */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
        style={{ backgroundColor: project.color || '#3b82f6' }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-2 ml-2">
        <div className="flex-1">
          <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--text-primary)' }}>
            {project.name}
          </h3>
          {project.description && (
            <p
              className="text-sm line-clamp-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              {project.description}
            </p>
          )}
        </div>

        {/* Menu button */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="p-1 rounded transition-colors opacity-0 group-hover:opacity-100"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-active)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* Dropdown menu */}
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowMenu(false)
                }}
              />
              <div
                className="absolute right-0 mt-1 w-48 rounded-lg shadow-lg border z-20"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  borderColor: 'var(--border-primary)'
                }}
              >
                <button
                  onClick={onClick}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Edit className="w-4 h-4" />
                  <span>{t('projects.edit')}</span>
                </button>
                <button
                  onClick={handleArchive}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Archive className="w-4 h-4" />
                  <span>
                    {project.archived ? t('projects.unarchive') : t('projects.archive')}
                  </span>
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left transition-colors rounded-b-lg"
                  style={{ color: 'var(--error)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t('projects.delete')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 ml-2">
        <div className="flex items-center space-x-1" style={{ color: 'var(--text-muted)' }}>
          <FileText className="w-4 h-4" />
          <span className="text-xs">{t('projects.documentsCount', { count: 0 })}</span>
        </div>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {formatDate(project.updated_at)}
        </span>
      </div>

      {project.archived && (
        <div
          className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-muted)'
          }}
        >
          {t('projects.archived')}
        </div>
      )}
    </div>
  )
}