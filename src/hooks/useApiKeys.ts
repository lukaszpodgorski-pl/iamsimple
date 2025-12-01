import { useState, useCallback } from 'react'
import { useSettingsStore } from '../store/settingsStore'

export const useApiKeys = () => {
  const saveApiKey = useSettingsStore((state) => state.saveApiKey)
  const openaiApiKey = useSettingsStore((state) => state.openaiApiKey)
  const anthropicApiKey = useSettingsStore((state) => state.anthropicApiKey)
  const openrouterApiKey = useSettingsStore((state) => state.openrouterApiKey)
  const whisperApiKey = useSettingsStore((state) => state.whisperApiKey)

  const [tempOpenAI, setTempOpenAI] = useState('')
  const [tempAnthropic, setTempAnthropic] = useState('')
  const [tempOpenRouter, setTempOpenRouter] = useState('')
  const [tempWhisperApiKey, setTempWhisperApiKey] = useState('')
  const [showOpenAI, setShowOpenAI] = useState(false)
  const [showAnthropic, setShowAnthropic] = useState(false)
  const [showOpenRouter, setShowOpenRouter] = useState(false)
  const [showWhisperApiKey, setShowWhisperApiKey] = useState(false)

  // Memoized callbacks to prevent re-renders
  const handleTempOpenAIChange = useCallback((value: string) => setTempOpenAI(value), [])
  const handleTempAnthropicChange = useCallback((value: string) => setTempAnthropic(value), [])
  const handleTempOpenRouterChange = useCallback((value: string) => setTempOpenRouter(value), [])

  const handleSaveApiKeys = async () => {
    try {
      if (tempOpenAI) await saveApiKey('openai', tempOpenAI)
      if (tempAnthropic) await saveApiKey('anthropic', tempAnthropic)
      if (tempOpenRouter) await saveApiKey('openrouter', tempOpenRouter)
      
      setTempOpenAI('')
      setTempAnthropic('')
      setTempOpenRouter('')
      
      return true
    } catch (error) {
      console.error('Failed to save API keys:', error)
      return false
    }
  }

  return {
    openaiApiKey,
    anthropicApiKey,
    openrouterApiKey,
    whisperApiKey,
    tempOpenAI,
    tempAnthropic,
    tempOpenRouter,
    tempWhisperApiKey,
    showOpenAI,
    showAnthropic,
    showOpenRouter,
    showWhisperApiKey,
    setTempOpenAI: handleTempOpenAIChange,
    setTempAnthropic: handleTempAnthropicChange,
    setTempOpenRouter: handleTempOpenRouterChange,
    setTempWhisperApiKey,
    setShowOpenAI,
    setShowAnthropic,
    setShowOpenRouter,
    setShowWhisperApiKey,
    handleSaveApiKeys
  }
}