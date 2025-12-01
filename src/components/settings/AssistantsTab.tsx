
import React, { useState } from 'react'
import { Plus, Edit2, Trash2, Save, X, Bot, Settings, MessageSquare, User } from 'lucide-react'
import { useAssistantStore } from '../../store/assistantStore'
import { useSettingsStore } from '../../store/settingsStore'
import { Assistant, DEFAULT_LLM_SETTINGS } from '../../types/assistant'
import { useTranslation } from 'react-i18next'

export const AssistantsTab: React.FC = () => {
  const { t } = useTranslation()
  const assistants = useAssistantStore((state) => state.assistants)
  const activeAssistant = useAssistantStore((state) => state.activeAssistant)
  const addCustomAssistant = useAssistantStore((state) => state.addCustomAssistant)
  const updateAssistant = useAssistantStore((state) => state.updateAssistant)
  const deleteAssistant = useAssistantStore((state) => state.deleteAssistant)
  const setActiveAssistant = useAssistantStore((state) => state.setActiveAssistant)

  // Get settings store for provider info
  const customProviders = useSettingsStore((state) => state.customProviders)
  const openaiEnabled = useSettingsStore((state) => state.openaiEnabled)
  const anthropicEnabled = useSettingsStore((state) => state.anthropicEnabled)
  const openrouterEnabled = useSettingsStore((state) => state.openrouterEnabled)
  const ollamaEnabled = useSettingsStore((state) => state.ollamaEnabled)

  const [showForm, setShowForm] = useState(false)
  const [editingAssistant, setEditingAssistant] = useState<Assistant | null>(null)
  const [expandedSection, setExpandedSection] = useState<'model' | 'llm' | 'context' | 'role' | null>('model')
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '🤖',
    model: {
      provider: 'openai' as 'openai' | 'anthropic' | 'openrouter' | 'ollama' | 'custom',
      modelName: '',
      customProviderId: '' as string | undefined
    },
    llmSettings: { ...DEFAULT_LLM_SETTINGS },
    aiContext: '',
    role: '',
    responseStructure: '',
    basePrompt: ''
  })

  const handleAddAssistant = () => {
    setEditingAssistant(null)
    setFormData({
      name: '',
      slug: '',
      icon: '🤖',
      model: {
        provider: 'openai',
        modelName: '',
        customProviderId: undefined
      },
      llmSettings: { ...DEFAULT_LLM_SETTINGS },
      aiContext: '',
      role: 'You are a helpful AI assistant.',
      responseStructure: 'Respond naturally and conversationally.',
      basePrompt: ''
    })
    setShowForm(true)
    setExpandedSection('model')
  }

  const handleEditAssistant = (assistant: Assistant) => {
    if (!assistant.isCustom) {
      alert('Cannot edit default assistants. You can only edit custom assistants.')
      return
    }
    setEditingAssistant(assistant)
    setFormData({
      name: assistant.name,
      slug: assistant.slug,
      icon: assistant.icon || '🤖',
      model: { 
        provider: assistant.model.provider,
        modelName: assistant.model.modelName,
        customProviderId: assistant.model.customProviderId
      },
      llmSettings: { ...assistant.llmSettings },
      aiContext: assistant.aiContext,
      role: assistant.role,
      responseStructure: assistant.responseStructure,
      basePrompt: assistant.basePrompt || ''
    })
    setShowForm(true)
    setExpandedSection('model')
  }

  const handleSaveAssistant = () => {
    if (!formData.name || !formData.slug || !formData.model.modelName) {
      alert('Please fill in all required fields (Name, Slug, and Model)')
      return
    }

    // Validate slug (only alphanumeric and hyphens)
    if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      alert('Slug can only contain lowercase letters, numbers, and hyphens')
      return
    }

    if (editingAssistant) {
      // Update existing assistant
      updateAssistant(editingAssistant.id, {
        name: formData.name,
        slug: formData.slug,
        icon: formData.icon,
        model: formData.model,
        llmSettings: formData.llmSettings,
        aiContext: formData.aiContext,
        role: formData.role,
        responseStructure: formData.responseStructure,
        basePrompt: formData.basePrompt
      })
    } else {
      // Add new assistant
      addCustomAssistant({
        name: formData.name,
        slug: formData.slug,
        icon: formData.icon,
        isCustom: true,
        model: formData.model,
        llmSettings: formData.llmSettings,
        aiContext: formData.aiContext,
        role: formData.role,
        responseStructure: formData.responseStructure,
        basePrompt: formData.basePrompt
      })
    }

    handleCancelForm()
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingAssistant(null)
    setExpandedSection('model')
  }

  const handleDeleteAssistant = (assistant: Assistant) => {
    if (!assistant.isCustom) {
      alert('Cannot delete default assistants. You can only delete custom assistants.')
      return
    }

    if (confirm(`Are you sure you want to delete the assistant "${assistant.name}"?`)) {
      deleteAssistant(assistant.id)
    }
  }

  const handleActivateAssistant = (assistant: Assistant) => {
    if (activeAssistant?.id === assistant.id) {
      setActiveAssistant(null) // Deactivate
    } else {
      setActiveAssistant(assistant)
    }
  }

  const toggleSection = (section: typeof expandedSection) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  // Get available providers
  const availableProviders = [
    { value: 'openai', label: 'OpenAI', enabled: openaiEnabled },
    { value: 'anthropic', label: 'Anthropic', enabled: anthropicEnabled },
    { value: 'openrouter', label: 'OpenRouter', enabled: openrouterEnabled },
    { value: 'ollama', label: 'Ollama', enabled: ollamaEnabled },
    ...customProviders.filter(p => p.enabled).map(p => ({ value: 'custom', label: p.name, enabled: true, providerId: p.name }))
  ].filter(p => p.enabled)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t('settings.assistants.title', 'Assistant Management')}
          </h3>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {t('settings.assistants.description', 'Create specialized assistants with custom models, LLM settings, and behavior')}
          </p>
        </div>
        {!showForm && (
          <button
            onClick={handleAddAssistant}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
          >
            <Plus className="w-4 h-4" />
            {t('settings.assistants.add', 'Add Assistant')}
          </button>
        )}
      </div>

      {/* Current Active Assistant Info */}
      {activeAssistant && !showForm && (
        <div className="border rounded-lg p-4" style={{ backgroundColor: 'var(--info-bg)', borderColor: 'var(--info-border)' }}>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5" style={{ color: 'var(--info)' }} />
            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
              Active Assistant: {activeAssistant.icon} {activeAssistant.name}
            </span>
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            This assistant will override global AI settings
          </p>
        </div>
      )}

      {/* Assistant Form */}
      {showForm && (
        <div className="border rounded-lg p-4 space-y-4"
          style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}>
          
          {/* Form Header */}
          <div className="flex items-center justify-between">
            <h4 className="text-md font-semibold" style={{ color: 'var(--text-primary)' }}>
              {editingAssistant ? t('settings.assistants.edit', 'Edit Assistant') : t('settings.assistants.new', 'New Assistant')}
            </h4>
            <button onClick={handleCancelForm} className="transition-colors" style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Basic Info */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.assistants.name', 'Name')} <span style={{ color: 'var(--error)' }}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Code Expert"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.assistants.slug', 'Slug')} <span style={{ color: 'var(--error)' }}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase() })}
                  placeholder="e.g., code-expert"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                {t('settings.assistants.icon', 'Icon')}
              </label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="🤖"
                maxLength={2}
                className="w-20 px-3 py-2 border rounded-lg text-center focus:outline-none focus:ring-2"
                style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
              />
            </div>
          </div>

          {/* Model Configuration Section */}
          <div className="border rounded-lg" style={{ borderColor: 'var(--border-secondary)' }}>
            <button
              onClick={() => toggleSection('model')}
              className="w-full flex items-center justify-between p-3 hover:bg-opacity-50 transition-colors"
              style={{ backgroundColor: expandedSection === 'model' ? 'var(--bg-hover)' : 'transparent' }}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {t('settings.assistants.modelConfig', 'Model Configuration')}
                </span>
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>{expandedSection === 'model' ? '−' : '+'}</span>
            </button>
            
            {expandedSection === 'model' && (
              <div className="p-3 space-y-3 border-t" style={{ borderColor: 'var(--border-secondary)' }}>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.provider', 'Provider')} <span style={{ color: 'var(--error)' }}>*</span>
                  </label>
                  <select
                    value={formData.model.provider}
                    onChange={(e) => setFormData({
                      ...formData,
                      model: { ...formData.model, provider: e.target.value as any, modelName: '' }
                    })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  >
                    {availableProviders.map((p, idx) => (
                      <option key={`${p.value}-${idx}`} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.model', 'Model')} <span style={{ color: 'var(--error)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.model.modelName}
                    onChange={(e) => setFormData({
                      ...formData,
                      model: { ...formData.model, modelName: e.target.value }
                    })}
                    placeholder="e.g., gpt-4, claude-3-opus-20240229"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* LLM Settings Section */}
          <div className="border rounded-lg" style={{ borderColor: 'var(--border-secondary)' }}>
            <button
              onClick={() => toggleSection('llm')}
              className="w-full flex items-center justify-between p-3 hover:bg-opacity-50 transition-colors"
              style={{ backgroundColor: expandedSection === 'llm' ? 'var(--bg-hover)' : 'transparent' }}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {t('settings.assistants.llmSettings', 'LLM Settings')}
                </span>
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>{expandedSection === 'llm' ? '−' : '+'}</span>
            </button>
            
            {expandedSection === 'llm' && (
              <div className="p-3 space-y-3 border-t" style={{ borderColor: 'var(--border-secondary)' }}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Temperature: {formData.llmSettings.temperature}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={formData.llmSettings.temperature}
                      onChange={(e) => setFormData({
                        ...formData,
                        llmSettings: { ...formData.llmSettings, temperature: parseFloat(e.target.value) }
                      })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Max Tokens
                    </label>
                    <input
                      type="number"
                      value={formData.llmSettings.maxTokens}
                      onChange={(e) => setFormData({
                        ...formData,
                        llmSettings: { ...formData.llmSettings, maxTokens: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                      style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Top P: {formData.llmSettings.topP}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={formData.llmSettings.topP}
                      onChange={(e) => setFormData({
                        ...formData,
                        llmSettings: { ...formData.llmSettings, topP: parseFloat(e.target.value) }
                      })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Frequency Penalty: {formData.llmSettings.frequencyPenalty}
                    </label>
                    <input
                      type="range"
                      min="-2"
                      max="2"
                      step="0.1"
                      value={formData.llmSettings.frequencyPenalty}
                      onChange={(e) => setFormData({
                        ...formData,
                        llmSettings: { ...formData.llmSettings, frequencyPenalty: parseFloat(e.target.value) }
                      })}
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Presence Penalty: {formData.llmSettings.presencePenalty}
                  </label>
                  <input
                    type="range"
                    min="-2"
                    max="2"
                    step="0.1"
                    value={formData.llmSettings.presencePenalty}
                    onChange={(e) => setFormData({
                      ...formData,
                      llmSettings: { ...formData.llmSettings, presencePenalty: parseFloat(e.target.value) }
                    })}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* AI Context & Behavior Section */}
          <div className="border rounded-lg" style={{ borderColor: 'var(--border-secondary)' }}>
            <button
              onClick={() => toggleSection('context')}
              className="w-full flex items-center justify-between p-3 hover:bg-opacity-50 transition-colors"
              style={{ backgroundColor: expandedSection === 'context' ? 'var(--bg-hover)' : 'transparent' }}
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {t('settings.assistants.aiContext', 'AI Context & Behavior')}
                </span>
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>{expandedSection === 'context' ? '−' : '+'}</span>
            </button>
            
            {expandedSection === 'context' && (
              <div className="p-3 space-y-3 border-t" style={{ borderColor: 'var(--border-secondary)' }}>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.customInstructions', 'Custom Instructions / System Prompt')}
                  </label>
                  <textarea
                    value={formData.aiContext}
                    onChange={(e) => setFormData({ ...formData, aiContext: e.target.value })}
                    placeholder="e.g., You are an expert software engineer specialized in Python and machine learning..."
                    rows={4}
                    className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    This will override the global system prompt when this assistant is active
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Role & Response Structure Section */}
          <div className="border rounded-lg" style={{ borderColor: 'var(--border-secondary)' }}>
            <button
              onClick={() => toggleSection('role')}
              className="w-full flex items-center justify-between p-3 hover:bg-opacity-50 transition-colors"
              style={{ backgroundColor: expandedSection === 'role' ? 'var(--bg-hover)' : 'transparent' }}
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {t('settings.assistants.roleStructure', 'Role & Response Structure')}
                </span>
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>{expandedSection === 'role' ? '−' : '+'}</span>
            </button>
            
            {expandedSection === 'role' && (
              <div className="p-3 space-y-3 border-t" style={{ borderColor: 'var(--border-secondary)' }}>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.role', 'Role')}
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g., You are a helpful AI assistant"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.responseStructure', 'Response Structure')}
                  </label>
                  <textarea
                    value={formData.responseStructure}
                    onChange={(e) => setFormData({ ...formData, responseStructure: e.target.value })}
                    placeholder="e.g., Always structure your responses with: 1. Summary, 2. Detailed Explanation, 3. Examples"
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('settings.assistants.basePrompt', 'Base Prompt (Optional)')}
                  </label>
                  <textarea
                    value={formData.basePrompt}
                    onChange={(e) => setFormData({ ...formData, basePrompt: e.target.value })}
                    placeholder="e.g., Additional context or base prompt to prepend to every conversation"
                    rows={2}
                    className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2"
                    style={{ backgroundColor: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--input-text)' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={handleCancelForm}
              className="px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button
              onClick={handleSaveAssistant}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
            >
              <Save className="w-4 h-4" />
              {editingAssistant ? t('common.update', 'Update') : t('common.save', 'Save')}
            </button>
          </div>
        </div>
      )}

      {/* Assistants List */}
      {!showForm && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('settings.assistants.available', 'Available Assistants')}
          </h4>
          <div className="space-y-2">
            {assistants.map((assistant) => (
              <div
                key={assistant.id}
                className={`border rounded-lg p-4 flex items-start justify-between transition-all ${
                  activeAssistant?.id === assistant.id ? 'ring-2' : ''
                }`}
                style={{
                  backgroundColor: 'var(--card-bg)',
                  borderColor: activeAssistant?.id === assistant.id ? 'var(--accent-primary)' : 'var(--card-border)'
                }}
              >
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl">{assistant.icon || '🤖'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="font-medium" style={{ color: 'var(--text-primary)' }}>{assistant.name}</h5>
                      {assistant.isCustom && (
                        <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--info)' }}>
                          Custom
                        </span>
                      )}
                      {activeAssistant?.id === assistant.id && (
                        <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--success)', color: 'white' }}>
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                      /{assistant.slug} • {assistant.model.provider} / {assistant.model.modelName}
                    </p>
                    <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                      {assistant.role}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleActivateAssistant(assistant)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      activeAssistant?.id === assistant.id ? 'font-medium' : ''
                    }`}
                    style={{
                      backgroundColor: activeAssistant?.id === assistant.id ? 'var(--success)' : 'var(--accent-primary)',
                      color: 'white'
                    }}
                    title={activeAssistant?.id === assistant.id ? 'Deactivate assistant' : 'Activate assistant'}
                  >
                    {activeAssistant?.id === assistant.id ? 'Active' : 'Activate'}
                  </button>
                  {assistant.isCustom && (
                    <>
                      <button
                        onClick={() => handleEditAssistant(assistant)}
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: 'var(--accent-primary-lighter)' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        title="Edit assistant"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAssistant(assistant)}
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: 'var(--error-text)' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        title="Delete assistant"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}