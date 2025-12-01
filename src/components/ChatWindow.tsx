import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Settings, Minimize, Maximize2, X, Plus, History, FolderOpen } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import { useSettingsStore } from '../store/settingsStore'
import { useSounds } from '../hooks/useSounds'
import { electronService } from '../services/electronService'
import MessageList from './MessageList'
import InputArea from './InputArea'
import { ContextBar } from './ContextBar'
import ModelSelector from './ModelSelector'

import { SettingsModal } from './SettingsModal'
import ConversationsList from './ConversationsList'
import { ProjectsPanel, ProjectSelector, ContextIndicator } from './projects'

export const ChatWindow: React.FC = () => {
  const { t } = useTranslation()
  const [showConversations, setShowConversations] = useState(false)
  const [showProjects, setShowProjects] = useState(false)
  const loadConversations = useChatStore((state) => state.loadConversations)
  const newConversation = useChatStore((state) => state.newConversation)
  const loadApiKeys = useSettingsStore((state) => state.loadApiKeys)
  const { playSound } = useSounds()
  const handleNewConversation = async () => {
    await newConversation()
    playSound('new_conversation')
  }

  const toggleSettings = useSettingsStore((state) => state.toggleSettings)

  useEffect(() => {
    loadConversations()
    loadApiKeys()
  }, [loadConversations, loadApiKeys])

  const handleMinimize = () => {
    electronService.minimizeWindow()
  }

  const handleMaximize = () => {
    electronService.maximizeWindow()
  }

  const handleClose = () => {
    electronService.closeWindow()
  }

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header - Draggable region for frameless window */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{
          WebkitAppRegion: 'drag',
          borderBottomColor: 'var(--border-primary)',
          backgroundColor: 'var(--bg-secondary)'
        } as React.CSSProperties}
      >
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {t('app.title')}
          </h1>
          <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
            <ModelSelector />
          </div>
        </div>

        <div
          className="flex items-center space-x-2"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <button
            onClick={() => setShowConversations(true)}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.conversationHistory')}
          >
            <History className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowProjects(true)}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('projects.title')}
          >
            <FolderOpen className="w-5 h-5" />
          </button>
          <button
            onClick={handleNewConversation}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.newConversation')}
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            onClick={toggleSettings}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.settings')}
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleMinimize}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.minimize')}
          >
            <Minimize className="w-5 h-5" />
          </button>
          <button
            onClick={handleMaximize}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.maximize')}
          >
            <Maximize2 className="w-5 h-5" />
          </button>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={t('window.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Context Window Bar */}
      <ContextBar />

      {/* Messages Area */}
      <MessageList />

      {/* Project Selector and Context Indicator */}
      <div className="px-4 py-2 border-t" style={{ borderTopColor: 'var(--border-primary)' }}>
        <div className="flex items-center justify-between">
          <ProjectSelector />
          <ContextIndicator />
        </div>
      </div>

      {/* Input Area */}
      <InputArea />

      {/* Settings Modal */}
      <SettingsModal />

      {/* Conversations List Sidebar */}
      <ConversationsList 
        isOpen={showConversations} 
        onClose={() => setShowConversations(false)} 
      />

      {/* Projects Panel Sidebar */}
      <ProjectsPanel 
        isOpen={showProjects} 
        onClose={() => setShowProjects(false)} 
      />
    </div>
  )
}

export default ChatWindow