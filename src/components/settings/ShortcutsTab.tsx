import { useState } from 'react'
import { useSettingsStore } from '../../store/settingsStore'
import { KeyboardShortcut } from '../../types/shortcuts'
import { Keyboard, RotateCcw, AlertCircle, Check } from 'lucide-react'

export default function ShortcutsTab() {
  const {
    shortcutSettings,
    updateShortcut,
    resetShortcut,
    resetAllShortcuts,
    setAnimationsEnabled,
    setAnimationDuration
  } = useSettingsStore()

  const [editingShortcut, setEditingShortcut] = useState<string | null>(null)
  const [recordingKey, setRecordingKey] = useState<string>('')
  const [error, setError] = useState<string>('')

  const handleStartRecording = (shortcutId: string) => {
    setEditingShortcut(shortcutId)
    setRecordingKey('')
    setError('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const keys: string[] = []
    
    // Modifiers
    if (e.ctrlKey || e.metaKey) keys.push('CommandOrControl')
    if (e.altKey) keys.push('Alt')
    if (e.shiftKey) keys.push('Shift')
    
    // Main key
    const mainKey = e.key
    if (mainKey && !['Control', 'Alt', 'Shift', 'Meta'].includes(mainKey)) {
      keys.push(mainKey.length === 1 ? mainKey.toUpperCase() : mainKey)
    }

    if (keys.length > 0) {
      const shortcut = keys.join('+')
      setRecordingKey(shortcut)
    }
  }

  const handleSaveShortcut = (shortcutId: string) => {
    if (recordingKey) {
      // Check if shortcut is already used
      const existingShortcut = shortcutSettings.shortcuts.find(
        s => s.id !== shortcutId && s.currentKey === recordingKey && s.enabled
      )
      
      if (existingShortcut) {
        setError(`This shortcut is already used by "${existingShortcut.name}"`)
        return
      }

      updateShortcut(shortcutId, { currentKey: recordingKey })
      setEditingShortcut(null)
      setRecordingKey('')
      setError('')
    }
  }

  const handleCancelRecording = () => {
    setEditingShortcut(null)
    setRecordingKey('')
    setError('')
  }

  const handleToggleShortcut = (shortcutId: string, enabled: boolean) => {
    updateShortcut(shortcutId, { enabled })
  }

  const handleResetShortcut = (shortcutId: string) => {
    resetShortcut(shortcutId)
    if (editingShortcut === shortcutId) {
      setEditingShortcut(null)
      setRecordingKey('')
      setError('')
    }
  }

  const handleResetAll = () => {
    if (confirm('Are you sure you want to reset all shortcuts to defaults?')) {
      resetAllShortcuts()
      setEditingShortcut(null)
      setRecordingKey('')
      setError('')
    }
  }

  const groupedShortcuts = shortcutSettings.shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = []
    }
    acc[shortcut.category].push(shortcut)
    return acc
  }, {} as Record<string, KeyboardShortcut[]>)

  const categoryNames: Record<string, string> = {
    window: 'Window Control',
    clipboard: 'Clipboard',
    skills: 'Quick Skills'
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Keyboard Shortcuts</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Customize keyboard shortcuts for quick actions
        </p>
      </div>

      {/* Animation Settings */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-4">
        <h4 className="font-medium flex items-center gap-2">
          <Keyboard className="w-4 h-4" />
          Animation Settings
        </h4>
        
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium">Enable Animations</label>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Smooth fade in/out when showing/hiding window
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={shortcutSettings.enableAnimations}
              onChange={(e) => setAnimationsEnabled(e.target.checked)}
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {shortcutSettings.enableAnimations && (
          <div>
            <label className="text-sm font-medium">Animation Duration: {shortcutSettings.animationDuration}ms</label>
            <input
              type="range"
              min="50"
              max="500"
              step="50"
              value={shortcutSettings.animationDuration}
              onChange={(e) => setAnimationDuration(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Fast (50ms)</span>
              <span>Slow (500ms)</span>
            </div>
          </div>
        )}
      </div>

      {/* Shortcuts List */}
      <div className="space-y-6">
        {Object.entries(groupedShortcuts).map(([category, shortcuts]) => (
          <div key={category} className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 uppercase tracking-wide">
              {categoryNames[category] || category}
            </h4>
            
            <div className="space-y-2">
              {shortcuts.map((shortcut) => (
                <div
                  key={shortcut.id}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium">{shortcut.name}</h5>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={shortcut.enabled}
                            onChange={(e) => handleToggleShortcut(shortcut.id, e.target.checked)}
                          />
                          <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        {shortcut.description}
                      </p>
                      
                      {editingShortcut === shortcut.id ? (
                        <div className="space-y-2">
                          <div
                            className="px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500 rounded text-center text-sm font-mono"
                            onKeyDown={handleKeyDown}
                            tabIndex={0}
                          >
                            {recordingKey || 'Press keys...'}
                          </div>
                          
                          {error && (
                            <div className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                              <AlertCircle className="w-3 h-3" />
                              {error}
                            </div>
                          )}
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSaveShortcut(shortcut.id)}
                              disabled={!recordingKey || !!error}
                              className="flex-1 px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              Save
                            </button>
                            <button
                              onClick={handleCancelRecording}
                              className="flex-1 px-3 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <kbd className="px-2 py-1 text-xs font-mono bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded">
                            {shortcut.currentKey}
                          </kbd>
                          <button
                            onClick={() => handleStartRecording(shortcut.id)}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                            disabled={!shortcut.enabled}
                          >
                            Change
                          </button>
                          {shortcut.currentKey !== shortcut.defaultKey && (
                            <button
                              onClick={() => handleResetShortcut(shortcut.id)}
                              className="text-xs text-gray-600 dark:text-gray-400 hover:underline flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Reset
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Reset All Button */}
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleResetAll}
          className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All Shortcuts to Defaults
        </button>
      </div>
    </div>
  )
}