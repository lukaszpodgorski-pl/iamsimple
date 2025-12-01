import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FolderOpen, X, Check } from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'
import { useChatStore } from '../../store/chatStore'

export const ProjectSelector: React.FC = () => {
  const { t } = useTranslation()
  const [showDropdown, setShowDropdown] = useState(false)
  const [attachedProjects, setAttachedProjects] = useState<string[]>([])

  const { projects, loadProjects, attachProjectToConversation, detachProjectFromConversation, getConversationProjects } = useProjectStore()
  const { currentConversationId, conversations } = useChatStore()
  const currentConversation = conversations.find(c => c.id === currentConversationId)

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  useEffect(() => {
    const loadAttachedProjects = async () => {
      if (currentConversation?.id) {
        const attached = await getConversationProjects(currentConversation.id)
        setAttachedProjects(attached.map(p => p.id))
      }
    }
    loadAttachedProjects()
  }, [currentConversation, getConversationProjects])

  const handleToggleProject = async (projectId: string) => {
    if (!currentConversation?.id) return

    if (attachedProjects.includes(projectId)) {
      await detachProjectFromConversation(currentConversation.id, projectId)
      setAttachedProjects(attachedProjects.filter(id => id !== projectId))
    } else {
      await attachProjectToConversation(currentConversation.id, projectId)
      setAttachedProjects([...attachedProjects, projectId])
    }
  }

  const handleRemoveProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!currentConversation?.id) return
    
    await detachProjectFromConversation(currentConversation.id, projectId)
    setAttachedProjects(attachedProjects.filter(id => id !== projectId))
  }

  const activeProjects = projects.filter(p => attachedProjects.includes(p.id))
  const availableProjects = projects.filter(p => !p.archived)

  if (!currentConversation) return null

  return (
    <div className="relative">
      {/* Active Projects Display */}
      {activeProjects.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {activeProjects.map((project) => (
            <div
              key={project.id}
              className="flex items-center space-x-2 px-3 py-1 rounded-full text-sm border transition-colors group"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: project.color || 'var(--border-primary)',
                color: 'var(--text-primary)'
              }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: project.color || '#3b82f6' }}
              />
              <span>{project.name}</span>
              <button
                onClick={(e) => handleRemoveProject(project.id, e)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--error)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Selector Button */}
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors"
          style={{
            borderColor: activeProjects.length > 0 ? 'var(--accent-primary)' : 'var(--border-primary)',
            backgroundColor: activeProjects.length > 0 ? 'var(--accent-primary-light)' : 'transparent',
            color: activeProjects.length > 0 ? 'var(--accent-primary)' : 'var(--text-secondary)'
          }}
        >
          <FolderOpen className="w-4 h-4" />
          <span>
            {activeProjects.length > 0
              ? t('projects.activeCount', { count: activeProjects.length })
              : t('projects.attachProject')}
          </span>
        </button>

        {/* Dropdown Menu */}
        {showDropdown && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowDropdown(false)}
            />
            <div
              className="absolute left-0 mt-2 w-72 max-h-96 overflow-y-auto rounded-lg shadow-xl border z-20"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-primary)'
              }}
            >
              {availableProjects.length === 0 ? (
                <div className="p-4 text-center" style={{ color: 'var(--text-muted)' }}>
                  {t('projects.noProjectsAvailable')}
                </div>
              ) : (
                <div className="py-2">
                  {availableProjects.map((project) => {
                    const isAttached = attachedProjects.includes(project.id)
                    return (
                      <button
                        key={project.id}
                        onClick={() => handleToggleProject(project.id)}
                        className="w-full flex items-center justify-between px-4 py-2 transition-colors"
                        style={{ color: 'var(--text-primary)' }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: project.color || '#3b82f6' }}
                          />
                          <div className="text-left flex-1">
                            <div className="font-medium">{project.name}</div>
                            {project.description && (
                              <div
                                className="text-xs line-clamp-1"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {project.description}
                              </div>
                            )}
                          </div>
                        </div>
                        {isAttached && (
                          <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}