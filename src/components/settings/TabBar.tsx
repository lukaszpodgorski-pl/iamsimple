import React from 'react'
import { LucideIcon, ChevronDown, ChevronUp } from 'lucide-react'

export type TabType = 'api-keys' | 'general' | 'shortcuts' | 'assistants' | 'mcp' | 'notifications' | 'theme' | 'modes' | 'performance' | 'logs' | 'info'

interface Tab {
  id: TabType
  label: string
  icon: LucideIcon
  isAdvanced?: boolean
}

interface TabBarProps {
  tabs: Tab[]
  activeTab: TabType
  onTabChange: (tab: TabType) => void
  showAdvancedSettings: boolean
  onToggleAdvanced: () => void
}

export const TabBar: React.FC<TabBarProps> = ({ 
  tabs, 
  activeTab, 
  onTabChange, 
  showAdvancedSettings,
  onToggleAdvanced 
}) => {
  const visibleTabs = showAdvancedSettings 
    ? tabs 
    : tabs.filter(tab => !tab.isAdvanced)

  const hasAdvancedTabs = tabs.some(tab => tab.isAdvanced)

  return (
    <div className="flex-shrink-0 border-b"
      style={{
        borderBottomColor: 'var(--border-secondary)',
        backgroundColor: 'var(--bg-secondary)'
      }}>
      <div className="flex items-center justify-between px-6">
        <div className="flex space-x-1 overflow-x-auto custom-scrollbar flex-1">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap"
                style={{
                  borderBottomColor: activeTab === tab.id ? 'var(--accent-primary)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--accent-primary)' : 'var(--text-secondary)'
                }}
                onMouseEnter={(e) => activeTab !== tab.id && (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={(e) => activeTab !== tab.id && (e.currentTarget.style.color = 'var(--text-secondary)')}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
        
        {hasAdvancedTabs && (
          <button
            onClick={onToggleAdvanced}
            className="flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ml-2 rounded"
            style={{
              color: 'var(--text-secondary)',
              backgroundColor: showAdvancedSettings ? 'var(--bg-tertiary)' : 'transparent'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-primary)'
              if (!showAdvancedSettings) {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)'
              if (!showAdvancedSettings) {
                e.currentTarget.style.backgroundColor = 'transparent'
              }
            }}
            title={showAdvancedSettings ? 'Hide advanced settings' : 'Show advanced settings'}
          >
            {showAdvancedSettings ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>Hide Advanced</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>Show Advanced</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}