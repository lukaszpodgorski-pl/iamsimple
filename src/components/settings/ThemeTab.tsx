import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsStore } from '../../store/settingsStore'
import { ColorScheme, DEFAULT_LIGHT_SCHEME, DEFAULT_DARK_SCHEME } from '../../types/colorScheme'
import { Download, Upload, Plus, Trash2, Edit2, Save, X, Palette } from 'lucide-react'

export const ThemeTab: React.FC = () => {
  const { t } = useTranslation()
  const {
    customColorSchemes,
    activeColorSchemeLight,
    activeColorSchemeDark,
    addCustomColorScheme,
    updateCustomColorScheme,
    deleteCustomColorScheme,
    setActiveColorSchemeLight,
    setActiveColorSchemeDark,
    exportColorSchemes,
    importColorSchemes,
  } = useSettingsStore()

  const [editingScheme, setEditingScheme] = useState<ColorScheme | null>(null)
  const [isCreatingNew, setIsCreatingNew] = useState(false)

  // Create new scheme based on default
  const handleCreateNew = (mode: 'light' | 'dark') => {
    const baseScheme = mode === 'light' ? DEFAULT_LIGHT_SCHEME : DEFAULT_DARK_SCHEME
    const newScheme: ColorScheme = {
      ...baseScheme,
      name: `Custom ${mode === 'light' ? 'Light' : 'Dark'} ${Date.now()}`,
      isCustom: true,
    }
    setEditingScheme(newScheme)
    setIsCreatingNew(true)
  }

  const handleSaveScheme = () => {
    if (!editingScheme) return

    if (isCreatingNew) {
      addCustomColorScheme(editingScheme)
    } else {
      updateCustomColorScheme(editingScheme.name, editingScheme)
    }

    setEditingScheme(null)
    setIsCreatingNew(false)
  }

  const handleCancelEdit = () => {
    setEditingScheme(null)
    setIsCreatingNew(false)
  }

  const handleEditScheme = (scheme: ColorScheme) => {
    setEditingScheme({ ...scheme })
    setIsCreatingNew(false)
  }

  const handleDeleteScheme = (name: string) => {
    if (confirm(t('settings.theme.deleteConfirm', { name }))) {
      deleteCustomColorScheme(name)
    }
  }

  const handleColorChange = (key: keyof ColorScheme['colors'], value: string) => {
    if (!editingScheme) return
    setEditingScheme({
      ...editingScheme,
      colors: {
        ...editingScheme.colors,
        [key]: value,
      },
    })
  }

  const handleNameChange = (name: string) => {
    if (!editingScheme) return
    setEditingScheme({
      ...editingScheme,
      name,
    })
  }

  const handleExport = () => {
    const json = exportColorSchemes()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `color-schemes-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        const success = importColorSchemes(text)
        if (success) {
          alert(t('settings.theme.importSuccess'))
        } else {
          alert(t('settings.theme.importError'))
        }
      } catch (error) {
        alert(t('settings.theme.importError'))
      }
    }
    input.click()
  }

  const allSchemes = [
    DEFAULT_LIGHT_SCHEME,
    DEFAULT_DARK_SCHEME,
    ...customColorSchemes,
  ]

  const ColorPicker: React.FC<{
    label: string
    value: string
    onChange: (value: string) => void
  }> = ({ label, value, onChange }) => (
    <div className="flex items-center gap-3 mb-3">
      <label className="flex-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 h-8 rounded cursor-pointer border"
        style={{ borderColor: 'var(--border-primary)' }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-24 px-2 py-1 rounded text-xs font-mono"
        style={{
          backgroundColor: 'var(--input-bg)',
          borderColor: 'var(--input-border)',
          color: 'var(--input-text)',
          border: '1px solid',
        }}
      />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          {t('settings.theme.title')}
        </h3>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          {t('settings.theme.description')}
        </p>
      </div>

      {/* Active Schemes Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            {t('settings.theme.lightScheme')}
          </label>
          <select
            value={activeColorSchemeLight}
            onChange={(e) => setActiveColorSchemeLight(e.target.value)}
            className="w-full px-3 py-2 rounded"
            style={{
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--input-border)',
              color: 'var(--input-text)',
              border: '1px solid',
            }}
          >
            {allSchemes.map((scheme) => (
              <option key={scheme.name} value={scheme.name}>
                {scheme.name} {scheme.isCustom ? '(Custom)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            {t('settings.theme.darkScheme')}
          </label>
          <select
            value={activeColorSchemeDark}
            onChange={(e) => setActiveColorSchemeDark(e.target.value)}
            className="w-full px-3 py-2 rounded"
            style={{
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--input-border)',
              color: 'var(--input-text)',
              border: '1px solid',
            }}
          >
            {allSchemes.map((scheme) => (
              <option key={scheme.name} value={scheme.name}>
                {scheme.name} {scheme.isCustom ? '(Custom)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Import/Export Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'white',
          }}
        >
          <Download size={16} />
          {t('settings.theme.export')}
        </button>
        <button
          onClick={handleImport}
          className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
          }}
        >
          <Upload size={16} />
          {t('settings.theme.import')}
        </button>
      </div>

      {/* Create New Scheme Buttons */}
      {!editingScheme && (
        <div className="flex gap-3">
          <button
            onClick={() => handleCreateNew('light')}
            className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            <Plus size={16} />
            {t('settings.theme.createLight')}
          </button>
          <button
            onClick={() => handleCreateNew('dark')}
            className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            <Plus size={16} />
            {t('settings.theme.createDark')}
          </button>
        </div>
      )}

      {/* Custom Schemes List */}
      {!editingScheme && customColorSchemes.length > 0 && (
        <div>
          <h4 className="text-md font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            {t('settings.theme.customSchemes')}
          </h4>
          <div className="space-y-2">
            {customColorSchemes.map((scheme) => (
              <div
                key={scheme.name}
                className="flex items-center justify-between p-3 rounded"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  borderColor: 'var(--border-primary)',
                  border: '1px solid',
                }}
              >
                <div className="flex items-center gap-3">
                  <Palette size={20} style={{ color: 'var(--text-secondary)' }} />
                  <span style={{ color: 'var(--text-primary)' }}>{scheme.name}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditScheme(scheme)}
                    className="p-2 rounded hover:bg-opacity-80 transition-colors"
                    style={{ backgroundColor: 'var(--bg-hover)' }}
                  >
                    <Edit2 size={16} style={{ color: 'var(--text-secondary)' }} />
                  </button>
                  <button
                    onClick={() => handleDeleteScheme(scheme.name)}
                    className="p-2 rounded hover:bg-opacity-80 transition-colors"
                    style={{ backgroundColor: 'var(--error-bg)' }}
                  >
                    <Trash2 size={16} style={{ color: 'var(--error)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Color Editor */}
      {editingScheme && (
        <div
          className="p-4 rounded"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-primary)',
            border: '1px solid',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isCreatingNew ? t('settings.theme.newScheme') : t('settings.theme.editScheme')}
            </h4>
            <div className="flex gap-2">
              <button
                onClick={handleSaveScheme}
                className="flex items-center gap-2 px-3 py-1.5 rounded font-medium text-sm transition-colors"
                style={{
                  backgroundColor: 'var(--success)',
                  color: 'white',
                }}
              >
                <Save size={16} />
                {t('common.save')}
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex items-center gap-2 px-3 py-1.5 rounded font-medium text-sm transition-colors"
                style={{
                  backgroundColor: 'var(--bg-hover)',
                  color: 'var(--text-primary)',
                }}
              >
                <X size={16} />
                {t('common.cancel')}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              {t('settings.theme.schemeName')}
            </label>
            <input
              type="text"
              value={editingScheme.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3 py-2 rounded"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)',
                border: '1px solid',
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Background Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.backgrounds')}
              </h5>
              <ColorPicker
                label={t('settings.theme.bgPrimary')}
                value={editingScheme.colors.bgPrimary}
                onChange={(v) => handleColorChange('bgPrimary', v)}
              />
              <ColorPicker
                label={t('settings.theme.bgSecondary')}
                value={editingScheme.colors.bgSecondary}
                onChange={(v) => handleColorChange('bgSecondary', v)}
              />
              <ColorPicker
                label={t('settings.theme.bgTertiary')}
                value={editingScheme.colors.bgTertiary}
                onChange={(v) => handleColorChange('bgTertiary', v)}
              />
              <ColorPicker
                label={t('settings.theme.bgHover')}
                value={editingScheme.colors.bgHover}
                onChange={(v) => handleColorChange('bgHover', v)}
              />
              <ColorPicker
                label={t('settings.theme.bgActive')}
                value={editingScheme.colors.bgActive}
                onChange={(v) => handleColorChange('bgActive', v)}
              />
            </div>

            {/* Text Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.textColors')}
              </h5>
              <ColorPicker
                label={t('settings.theme.textPrimary')}
                value={editingScheme.colors.textPrimary}
                onChange={(v) => handleColorChange('textPrimary', v)}
              />
              <ColorPicker
                label={t('settings.theme.textSecondary')}
                value={editingScheme.colors.textSecondary}
                onChange={(v) => handleColorChange('textSecondary', v)}
              />
              <ColorPicker
                label={t('settings.theme.textTertiary')}
                value={editingScheme.colors.textTertiary}
                onChange={(v) => handleColorChange('textTertiary', v)}
              />
              <ColorPicker
                label={t('settings.theme.textMuted')}
                value={editingScheme.colors.textMuted}
                onChange={(v) => handleColorChange('textMuted', v)}
              />
            </div>

            {/* Border Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.borders')}
              </h5>
              <ColorPicker
                label={t('settings.theme.borderPrimary')}
                value={editingScheme.colors.borderPrimary}
                onChange={(v) => handleColorChange('borderPrimary', v)}
              />
              <ColorPicker
                label={t('settings.theme.borderSecondary')}
                value={editingScheme.colors.borderSecondary}
                onChange={(v) => handleColorChange('borderSecondary', v)}
              />
              <ColorPicker
                label={t('settings.theme.borderTertiary')}
                value={editingScheme.colors.borderTertiary}
                onChange={(v) => handleColorChange('borderTertiary', v)}
              />
            </div>

            {/* Input Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.inputs')}
              </h5>
              <ColorPicker
                label={t('settings.theme.inputBg')}
                value={editingScheme.colors.inputBg}
                onChange={(v) => handleColorChange('inputBg', v)}
              />
              <ColorPicker
                label={t('settings.theme.inputBorder')}
                value={editingScheme.colors.inputBorder}
                onChange={(v) => handleColorChange('inputBorder', v)}
              />
              <ColorPicker
                label={t('settings.theme.inputText')}
                value={editingScheme.colors.inputText}
                onChange={(v) => handleColorChange('inputText', v)}
              />
              <ColorPicker
                label={t('settings.theme.inputPlaceholder')}
                value={editingScheme.colors.inputPlaceholder}
                onChange={(v) => handleColorChange('inputPlaceholder', v)}
              />
            </div>

            {/* Accent Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.accents')}
              </h5>
              <ColorPicker
                label={t('settings.theme.accentPrimary')}
                value={editingScheme.colors.accentPrimary}
                onChange={(v) => handleColorChange('accentPrimary', v)}
              />
              <ColorPicker
                label={t('settings.theme.accentPrimaryHover')}
                value={editingScheme.colors.accentPrimaryHover}
                onChange={(v) => handleColorChange('accentPrimaryHover', v)}
              />
              <ColorPicker
                label={t('settings.theme.accentPrimaryLight')}
                value={editingScheme.colors.accentPrimaryLight}
                onChange={(v) => handleColorChange('accentPrimaryLight', v)}
              />
            </div>

            {/* Code Colors */}
            <div>
              <h5 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('settings.theme.code')}
              </h5>
              <ColorPicker
                label={t('settings.theme.codeBg')}
                value={editingScheme.colors.codeBg}
                onChange={(v) => handleColorChange('codeBg', v)}
              />
              <ColorPicker
                label={t('settings.theme.codeText')}
                value={editingScheme.colors.codeText}
                onChange={(v) => handleColorChange('codeText', v)}
              />
              <ColorPicker
                label={t('settings.theme.codeBorder')}
                value={editingScheme.colors.codeBorder}
                onChange={(v) => handleColorChange('codeBorder', v)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}