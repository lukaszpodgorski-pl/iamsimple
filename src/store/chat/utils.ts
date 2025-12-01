import { AIModel } from '../../types/chat'
import { useSettingsStore } from '../settingsStore'
import { SystemPromptConfig, ConfigPresets } from '../../services/systemPrompt'

/**
 * Load saved model from localStorage
 */
export const loadSavedModel = (): AIModel => {
  try {
    const savedModelJson = localStorage.getItem('selectedModel')
    if (savedModelJson) {
      const savedModel = JSON.parse(savedModelJson) as AIModel
      return savedModel
    }
  } catch (error) {
    console.error('Error loading saved model:', error)
  }
  // Return a default fallback model that doesn't require API key
  return {
    id: 'default',
    name: 'Select a model',
    provider: 'ollama',
    contextWindow: 4096,
    description: 'Please select a model from settings'
  }
}

/**
 * Build configuration for System Prompt Manager from settings
 */
export const buildPromptConfig = (settings: ReturnType<typeof useSettingsStore.getState>): SystemPromptConfig => {
  // If a preset is selected, use it as base
  let config: SystemPromptConfig
  
  if (settings.systemPromptPreset && settings.systemPromptPreset !== 'minimal') {
    switch (settings.systemPromptPreset) {
      case 'customerSupport':
        config = ConfigPresets.customerSupport()
        break
      case 'codingAssistant':
        config = ConfigPresets.codingAssistant()
        break
      case 'creativeWriter':
        config = ConfigPresets.creativeWriter()
        break
      case 'dataAnalyst':
        config = ConfigPresets.dataAnalyst()
        break
      case 'teacher':
        config = ConfigPresets.teacher()
        break
      default:
        config = ConfigPresets.minimal()
    }
  } else {
    config = ConfigPresets.minimal()
  }

  // Override with user settings
  if (settings.assistantName.trim()) {
    config.assistant = config.assistant || {}
    config.assistant.name = settings.assistantName
  }

  if (settings.initialInstructions.trim()) {
    config.assistant = config.assistant || {}
    config.assistant.personality = settings.initialInstructions
  }

  if (settings.systemPromptCustomInstructions.trim()) {
    config.additionalInstructions = settings.systemPromptCustomInstructions
  }

  // User context
  config.user = {
    name: settings.userName.trim() || 'User',
    location: settings.userCity.trim() || 'Unknown',
    language: settings.language === 'pl' ? 'Polish' : 'English',
    timezone: (settings.systemPromptUserTimezone && settings.systemPromptUserTimezone !== 'UTC') 
      ? settings.systemPromptUserTimezone 
      : Intl.DateTimeFormat().resolvedOptions().timeZone
  }

  // Communication style
  if (settings.responseStyle) {
    const styleMap: Record<string, { tone: string; formality: string; responseLength: string }> = {
      'concise': { tone: 'professional', formality: 'casual', responseLength: 'concise' },
      'detailed': { tone: 'professional', formality: 'formal', responseLength: 'detailed' },
      'casual': { tone: 'friendly', formality: 'casual', responseLength: 'medium' },
      'professional': { tone: 'professional', formality: 'formal', responseLength: 'detailed' },
    }
    
    const style = styleMap[settings.responseStyle]
    if (style) {
      config.communication = {
        tone: style.tone as any,
        formality: style.formality as any,
        emojiUsage: 'moderate',
        responseLength: style.responseLength as any,
        customRules: []
      }
    }
  }

  return config
}