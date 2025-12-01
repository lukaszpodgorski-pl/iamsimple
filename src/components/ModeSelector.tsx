import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { useModeStore } from '../store/modeStore'
import { Mode } from '../types/mode'

interface ModeSelectorProps {
  onSlashCommand?: (mode: Mode) => void
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ onSlashCommand }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const modes = useModeStore((state) => state.modes)
  const activeMode = useModeStore((state) => state.activeMode)
  const setActiveMode = useModeStore((state) => state.setActiveMode)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleModeSelect = (mode: Mode) => {
    setActiveMode(mode)
    setIsOpen(false)
    if (onSlashCommand) {
      onSlashCommand(mode)
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 border rounded-lg transition-colors min-w-[120px]"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-secondary)'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
      >
        <span className="text-lg">{activeMode.icon || '💬'}</span>
        <span className="text-sm flex-1 text-left">{activeMode.name}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-64 border rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto custom-scrollbar"
          style={{
            backgroundColor: 'var(--dropdown-bg)',
            borderColor: 'var(--border-secondary)'
          }}>
          <div className="p-2">
            <div className="text-xs px-2 py-1 font-semibold" style={{ color: 'var(--text-secondary)' }}>SELECT MODE</div>
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => handleModeSelect(mode)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                style={activeMode.id === mode.id ? {
                  backgroundColor: 'var(--accent-primary)',
                  color: 'white'
                } : {
                  color: 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  if (activeMode.id !== mode.id) {
                    e.currentTarget.style.backgroundColor = 'var(--dropdown-hover)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeMode.id !== mode.id) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }
                }}
              >
                <span className="text-lg">{mode.icon || '💬'}</span>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium">{mode.name}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>/{mode.slug}</div>
                </div>
                {mode.isCustom && (
                  <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--info)' }}>Custom</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ModeSelector