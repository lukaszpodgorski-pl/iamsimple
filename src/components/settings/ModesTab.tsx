import React, { useState } from 'react'
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { useModeStore } from '../../store/modeStore'
import { Mode } from '../../types/mode'

export const ModesTab: React.FC = () => {
  const modes = useModeStore((state) => state.modes)
  const addCustomMode = useModeStore((state) => state.addCustomMode)
  const updateMode = useModeStore((state) => state.updateMode)
  const deleteMode = useModeStore((state) => state.deleteMode)

  const [showForm, setShowForm] = useState(false)
  const [editingMode, setEditingMode] = useState<Mode | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    prompt: '',
    icon: '💬'
  })

  const handleAddMode = () => {
    setEditingMode(null)
    setFormData({ name: '', slug: '', prompt: '', icon: '💬' })
    setShowForm(true)
  }

  const handleEditMode = (mode: Mode) => {
    if (!mode.isCustom) {
      alert('Cannot edit default modes. You can only edit custom modes.')
      return
    }
    setEditingMode(mode)
    setFormData({
      name: mode.name,
      slug: mode.slug,
      prompt: mode.prompt,
      icon: mode.icon || '💬'
    })
    setShowForm(true)
  }

  const handleSaveMode = () => {
    if (!formData.name || !formData.slug || !formData.prompt) {
      alert('Please fill in all required fields (Name, Slug, and Prompt)')
      return
    }

    // Validate slug (only alphanumeric and hyphens)
    if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      alert('Slug can only contain lowercase letters, numbers, and hyphens')
      return
    }

    if (editingMode) {
      // Update existing mode
      updateMode(editingMode.id, formData)
    } else {
      // Add new mode
      addCustomMode(formData)
    }

    setShowForm(false)
    setEditingMode(null)
    setFormData({ name: '', slug: '', prompt: '', icon: '💬' })
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingMode(null)
    setFormData({ name: '', slug: '', prompt: '', icon: '💬' })
  }

  const handleDeleteMode = (mode: Mode) => {
    if (!mode.isCustom) {
      alert('Cannot delete default modes. You can only delete custom modes.')
      return
    }

    if (confirm(`Are you sure you want to delete the mode "${mode.name}"?`)) {
      deleteMode(mode.id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Mode Management</h3>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Manage conversation modes and create custom ones
          </p>
        </div>
        {!showForm && (
          <button
            onClick={handleAddMode}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
          >
            <Plus className="w-4 h-4" />
            Add Mode
          </button>
        )}
      </div>

      {/* Mode Form */}
      {showForm && (
        <div className="border rounded-lg p-4 space-y-4"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)'
          }}>
          <div className="flex items-center justify-between">
            <h4 className="text-md font-semibold" style={{ color: 'var(--text-primary)' }}>
              {editingMode ? 'Edit Mode' : 'Add New Mode'}
            </h4>
            <button
              onClick={handleCancelForm}
              className="transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Name <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Translate to Spanish"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
                onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Slug <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase() })}
                placeholder="e.g., spanish"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
                onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Used for slash commands (e.g., /{formData.slug || 'slug'})
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Icon
              </label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="💬"
                maxLength={2}
                className="w-20 px-3 py-2 border rounded-lg text-center focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
                onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Prompt <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <textarea
                value={formData.prompt}
                onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                placeholder="e.g., Translate the following text to Spanish:\n\n{input}"
                rows={6}
                className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--input-border)',
                  color: 'var(--input-text)'
                }}
                onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Use {'{input}'} as a placeholder for user input
              </p>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={handleCancelForm}
              className="px-4 py-2 rounded-lg transition-colors"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveMode}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
            >
              <Save className="w-4 h-4" />
              {editingMode ? 'Update' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {/* Modes List */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Available Modes</h4>
        <div className="space-y-2">
          {modes.map((mode) => (
            <div
              key={mode.id}
              className="border rounded-lg p-4 flex items-start justify-between"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--card-border)'
              }}
            >
              <div className="flex items-start gap-3 flex-1">
                <span className="text-2xl">{mode.icon || '💬'}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h5 className="font-medium" style={{ color: 'var(--text-primary)' }}>{mode.name}</h5>
                    {mode.isCustom && (
                      <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--info)' }}>Custom</span>
                    )}
                  </div>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>/{mode.slug}</p>
                  <p className="text-sm mt-2 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{mode.prompt || 'No context prompt'}</p>
                </div>
              </div>
              {mode.isCustom && (
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEditMode(mode)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: 'var(--accent-primary-lighter)' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    title="Edit mode"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMode(mode)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: 'var(--error-text)' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    title="Delete mode"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}