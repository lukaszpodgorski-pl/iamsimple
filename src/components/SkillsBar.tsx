import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Languages, List, CheckCheck, Code, PenTool } from 'lucide-react'
import { useSkillsStore } from '../store/skillsStore'
import { useChatStore } from '../store/chatStore'
import { DEFAULT_SKILLS } from '../types/skill'

const iconMap: Record<string, React.ReactNode> = {
  'languages': <Languages className="w-4 h-4" />,
  'list': <List className="w-4 h-4" />,
  'spellcheck': <CheckCheck className="w-4 h-4" />,
  'code': <Code className="w-4 h-4" />,
  'pen-tool': <PenTool className="w-4 h-4" />
}

export const SkillsBar: React.FC = () => {
  const { t } = useTranslation()
  const setActiveSkill = useSkillsStore((state) => state.setActiveSkill)
  const messages = useChatStore((state) => state.messages)

  // Calculate total tokens from all messages in current conversation
  const tokenStats = useMemo(() => {
    let totalInput = 0
    let totalOutput = 0

    messages.forEach(message => {
      if (message.tokenCounts) {
        totalInput += message.tokenCounts.input || 0
        totalOutput += message.tokenCounts.output || 0
      }
    })

    return { totalInput, totalOutput, total: totalInput + totalOutput }
  }, [messages])

  return (
    <div className="border-b px-4 py-2" style={{ borderBottomColor: 'var(--border-primary)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar">
          <span className="text-sm whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{t('skillsBar.quickSkills')}</span>
          {DEFAULT_SKILLS.map((skill) => (
            <button
              key={skill.id}
              onClick={() => setActiveSkill(skill)}
              className="flex items-center space-x-1 px-3 py-1.5 border rounded-lg transition-colors whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-secondary)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
              title={`${skill.description}${skill.hotkey ? ` (${skill.hotkey})` : ''}`}
            >
              {iconMap[skill.icon]}
              <span className="text-xs">{skill.name}</span>
            </button>
          ))}
        </div>

        {/* Token usage display */}
        {tokenStats.total > 0 && (
          <div className="flex items-center gap-4 text-xs font-mono ml-4 whitespace-nowrap">
            <div className="flex items-center gap-1">
              <span style={{ color: 'var(--text-muted)' }}>{t('skillsBar.input')}</span>
              <span className="font-semibold" style={{ color: 'var(--accent-primary-lighter)' }}>
                {tokenStats.totalInput.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span style={{ color: 'var(--text-muted)' }}>{t('skillsBar.output')}</span>
              <span className="font-semibold" style={{ color: 'var(--success-text)' }}>
                {tokenStats.totalOutput.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1 border-l pl-4" style={{ borderLeftColor: 'var(--border-secondary)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{t('skillsBar.total')}</span>
              <span className="font-semibold" style={{ color: 'var(--info-text)' }}>
                {tokenStats.total.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SkillsBar