import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageSquare, Trash2, Download, Trash } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import { useSettingsStore } from '../store/settingsStore'

interface ConversationsListProps {
  isOpen: boolean
  onClose: () => void
}

export const ConversationsList: React.FC<ConversationsListProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation()
  const conversations = useChatStore((state) => state.conversations)
  const currentConversationId = useChatStore((state) => state.currentConversationId)
  const selectConversation = useChatStore((state) => state.selectConversation)
  const deleteConversation = useChatStore((state) => state.deleteConversation)
  const deleteAllConversations = useChatStore((state) => state.deleteAllConversations)
  const exportAllChats = useChatStore((state) => state.exportAllChats)
  const getStorageSize = useChatStore((state) => state.getStorageSize)
  const backdropBlurEnabled = useSettingsStore((state) => state.backdropBlurEnabled)
  
  const [storageSize, setStorageSize] = useState<string>(t('conversations.calculating'))
  const [isExporting, setIsExporting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Calculate storage size when opened
  useEffect(() => {
    if (isOpen) {
      getStorageSize().then(setStorageSize)
    }
  }, [isOpen, conversations.length])

  const handleSelectConversation = async (id: string) => {
    await selectConversation(id)
    onClose()
  }

  const handleDeleteConversation = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm(t('conversations.confirmDelete'))) {
      await deleteConversation(id)
    }
  }

  const handleDeleteAll = async () => {
    if (!confirm(t('conversations.confirmDeleteAll'))) {
      return
    }
    
    setIsDeleting(true)
    try {
      await deleteAllConversations()
      setStorageSize('0 B')
    } catch (error) {
      alert(t('conversations.failedToDelete'))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const exportData = await exportAllChats()
      
      // Create blob and download
      const blob = new Blob([exportData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      alert(t('conversations.failedToExport'))
    } finally {
      setIsExporting(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Overlay with optional blur - clicking closes the modal */}
      <div
        className={`fixed inset-0 z-40 ${backdropBlurEnabled ? 'backdrop-blur-sm' : ''}`}
        style={{ backgroundColor: backdropBlurEnabled ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.8)' }}
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed left-0 top-0 bottom-0 w-80 shadow-xl z-50 flex flex-col" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        {/* Header */}
        <div className="px-4 py-3 border-b" style={{ borderBottomColor: 'var(--border-primary)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{t('conversations.title')}</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{t('conversations.clickToClose')}</p>
        </div>

        {/* Storage info and action buttons */}
        <div className="px-4 py-3 border-b space-y-2" style={{ borderBottomColor: 'var(--border-primary)' }}>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('conversations.storageUsed')} <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{storageSize}</span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              disabled={isExporting || conversations.length === 0}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-white rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isExporting || conversations.length === 0 ? 'var(--bg-active)' : 'var(--accent-primary)'
              }}
              onMouseEnter={(e) => {
                if (!isExporting && conversations.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isExporting && conversations.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
                }
              }}
              title={t('conversations.exportTitle')}
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? t('conversations.exporting') : t('conversations.exportAll')}</span>
            </button>
            
            <button
              onClick={handleDeleteAll}
              disabled={isDeleting || conversations.length === 0}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-white rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isDeleting || conversations.length === 0 ? 'var(--bg-active)' : 'var(--error)'
              }}
              onMouseEnter={(e) => {
                if (!isDeleting && conversations.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--error-hover)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isDeleting && conversations.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--error)'
                }
              }}
              title={t('conversations.deleteAllTitle')}
            >
              <Trash className="w-4 h-4" />
              <span>{isDeleting ? t('conversations.deleting') : t('conversations.deleteAll')}</span>
            </button>
          </div>
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-4" style={{ color: 'var(--text-muted)' }}>
              <MessageSquare className="w-12 h-12 mb-2 opacity-50" />
              <p className="text-center">{t('conversations.noConversations')}</p>
              <p className="text-sm text-center mt-1">{t('conversations.startNewConversation')}</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => handleSelectConversation(conversation.id)}
                  className="group relative flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors"
                  style={currentConversationId === conversation.id ? {
                    backgroundColor: 'var(--accent-primary)',
                    color: 'white'
                  } : {
                    color: 'var(--text-secondary)'
                  }}
                  onMouseEnter={(e) => {
                    if (currentConversationId !== conversation.id) {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentConversationId !== conversation.id) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
                  }}
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 flex-shrink-0" />
                      <p className="font-medium truncate">{conversation.title}</p>
                    </div>
                    <p className="text-xs mt-1" style={{
                      color: currentConversationId === conversation.id
                        ? 'rgba(255, 255, 255, 0.7)'
                        : 'var(--text-muted)'
                    }}>
                      {new Date(conversation.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => handleDeleteConversation(e, conversation.id)}
                    className="p-2 rounded-lg transition-colors flex-shrink-0"
                    style={currentConversationId === conversation.id ? {
                      color: 'white'
                    } : {
                      color: 'var(--text-secondary)',
                      opacity: 0
                    }}
                    onMouseEnter={(e) => {
                      if (currentConversationId === conversation.id) {
                        e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
                      } else {
                        e.currentTarget.style.backgroundColor = 'var(--error)'
                        e.currentTarget.style.color = 'white'
                        e.currentTarget.style.opacity = '1'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentConversationId === conversation.id) {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      } else {
                        e.currentTarget.style.backgroundColor = 'transparent'
                        e.currentTarget.style.color = 'var(--text-secondary)'
                        e.currentTarget.style.opacity = '0'
                      }
                    }}
                    title={t('conversations.deleteTitle')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default ConversationsList