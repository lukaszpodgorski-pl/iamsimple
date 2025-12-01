import React, { useState, useEffect, useCallback } from 'react'
import { Key, Settings as SettingsIcon, Zap, FileText, Info, Layers, Palette, Bell, ServerCog, Keyboard, Bot } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { soundService } from '../services/soundService'
import LogsTab from './LogsTab'
import { perfMonitor } from '../utils/performance'
import { updateService } from '../services/updateService'
import { useChatStore } from '../store/chatStore'
import { ApiKeysTab } from './settings/ApiKeysTab'
import { GeneralTab } from './settings/GeneralTab'
import { PerformanceTab } from './settings/PerformanceTab'
import { InfoTab } from './settings/InfoTab'
import { ModesTab } from './settings/ModesTab'
import { AssistantsTab } from './settings/AssistantsTab'
import { ThemeTab } from './settings/ThemeTab'
import { NotificationsTab } from './settings/NotificationsTab'
import ShortcutsTab from './settings/ShortcutsTab'
import { MCPTab } from './settings/MCPTab'
import { TabBar, TabType } from './settings/TabBar'
import { ModalHeader } from './settings/ModalHeader'
import { ModalFooter } from './settings/ModalFooter'
import { useEncryption } from '../hooks/useEncryption'
import { useMediaDevices } from '../hooks/useMediaDevices'
import { useUpdateCheck } from '../hooks/useUpdateCheck'
import { useApiKeys } from '../hooks/useApiKeys'
import { useSettingsModal } from '../hooks/useSettingsModal'

export const SettingsModal: React.FC = () => {
  const { t } = useTranslation()
  // Use the custom hook for all store selections
  const store = useSettingsModal()

  const [activeTab, setActiveTab] = useState<TabType>('api-keys')
  const [tempOllama, setTempOllama] = useState(store.ollamaEndpoint)
  const [tempInstructions, setTempInstructions] = useState(store.initialInstructions)
  const [tempUserName, setTempUserName] = useState(store.userName)
  const [tempAssistantName, setTempAssistantName] = useState(store.assistantName)
  const [tempResponseStyle, setTempResponseStyle] = useState(store.responseStyle)
  const [tempUserCity, setTempUserCity] = useState(store.userCity)
  const [showCustomProviderForm, setShowCustomProviderForm] = useState(false)
  const [editingProviderIndex, setEditingProviderIndex] = useState<number | null>(null)
  const [customProviderForm, setCustomProviderForm] = useState({
    name: '',
    baseUrl: '',
    apiKey: '',
    model: '',
    enabled: true,
    useCaCertificate: false,
    caCertificate: ''
  })
  const [showCustomProviderApiKey, setShowCustomProviderApiKey] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(
    soundService.getNotificationPermission()
  )

  // Use custom hooks
  const { encryptionEnabled, encryptionLoading, handleEncryptionToggle } = useEncryption(store.isOpen)
  const { cameraDevices, microphoneDevices } = useMediaDevices(
    store.isOpen,
    store.cameraEnabled,
    store.microphoneEnabled,
    store.selectedCameraId,
    store.selectedMicrophoneId,
    store.setSelectedCameraId,
    store.setSelectedMicrophoneId
  )
  const { updateInfo, checkingUpdate, handleCheckForUpdates, handleDownloadUpdate } = useUpdateCheck(store.isOpen, activeTab)
  const {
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
    setTempOpenAI,
    setTempAnthropic,
    setTempOpenRouter,
    setTempWhisperApiKey,
    setShowOpenAI,
    setShowAnthropic,
    setShowOpenRouter,
    setShowWhisperApiKey,
    handleSaveApiKeys
  } = useApiKeys()

  // Memoized callbacks to prevent re-renders
  const handleTempOllamaChange = useCallback((value: string) => setTempOllama(value), [])
  const handleTempInstructionsChange = useCallback((value: string) => setTempInstructions(value), [])

  // Check Ollama status on mount if enabled - only once
  useEffect(() => {
    if (store.isOpen && store.ollamaEnabled) {
      perfMonitor.measureAsync('SettingsModal: Check Ollama Status', () => store.checkOllamaStatus())
    }
  }, [store.isOpen])

  // Initialize sound service with settings
  useEffect(() => {
    if (store.isOpen) {
      soundService.initialize(store.soundSettings)
    }
  }, [store.isOpen, store.soundSettings])

  const handleSave = async () => {
    await perfMonitor.measureAsync('SettingsModal: Save Settings', async () => {
      try {
        await handleSaveApiKeys()
        if (tempOllama !== store.ollamaEndpoint) store.setOllamaEndpoint(tempOllama)
        if (tempInstructions !== store.initialInstructions) store.setInitialInstructions(tempInstructions)
        if (tempAssistantName !== store.assistantName) store.setAssistantName(tempAssistantName)
        if (tempUserName !== store.userName) store.setUserName(tempUserName)
        if (tempResponseStyle !== store.responseStyle) store.setResponseStyle(tempResponseStyle)
        
        // Update System Prompt Manager when settings change
        const updatePromptManager = useChatStore.getState().updatePromptManager
        updatePromptManager()
        if (tempUserCity !== store.userCity) store.setUserCity(tempUserCity)
      } catch (error) {
        alert(t('settings.saveFailed'))
      }
    })
  }

  const handleFactoryReset = async () => {
    if (confirm(t('settings.general.factoryResetConfirm'))) {
      try {
        await perfMonitor.measureAsync('SettingsModal: Factory Reset', () => store.factoryReset())
      } catch (error) {
        alert(t('settings.general.factoryResetFailed'))
      }
    }
  }

  const handleOllamaToggle = async () => {
    await perfMonitor.measureAsync('SettingsModal: Toggle Ollama', () => store.toggleOllamaEnabled())
  }

  const handleAddCustomProvider = () => {
    if (!customProviderForm.name || !customProviderForm.baseUrl || !customProviderForm.apiKey || !customProviderForm.model) {
      alert(t('settings.apiKeys.customProvider') + ': ' + t('common.error'))
      return
    }
    
    if (editingProviderIndex !== null) {
      store.updateCustomProvider(editingProviderIndex, customProviderForm)
      setEditingProviderIndex(null)
    } else {
      store.addCustomProvider(customProviderForm)
    }
    
    setCustomProviderForm({ name: '', baseUrl: '', apiKey: '', model: '', enabled: true, useCaCertificate: false, caCertificate: '' })
    setShowCustomProviderForm(false)
    setShowCustomProviderApiKey(false)
  }

  const handleEditCustomProvider = (index: number) => {
    const provider = store.customProviders[index]
    setCustomProviderForm({
      name: provider.name,
      baseUrl: provider.baseUrl,
      apiKey: provider.apiKey,
      model: provider.model,
      enabled: provider.enabled,
      useCaCertificate: provider.useCaCertificate,
      caCertificate: provider.caCertificate || ''
    })
    setEditingProviderIndex(index)
    setShowCustomProviderForm(true)
  }

  const handleCancelCustomProviderForm = () => {
    setCustomProviderForm({ name: '', baseUrl: '', apiKey: '', model: '', enabled: true, useCaCertificate: false, caCertificate: '' })
    setEditingProviderIndex(null)
    setShowCustomProviderForm(false)
    setShowCustomProviderApiKey(false)
  }

  const handleToggleCustomProvider = (index: number) => {
    const provider = store.customProviders[index]
    const updatedProvider = { ...provider, enabled: !provider.enabled }
    store.updateCustomProvider(index, updatedProvider)
  }

  const handleRefreshOllama = async () => {
    await perfMonitor.measureAsync('SettingsModal: Refresh Ollama', async () => {
      await store.checkOllamaStatus()
      if (store.ollamaStatus === 'online') {
        await store.fetchOllamaModels()
      }
    })
  }

  // Wrapper functions to handle fetching models with temporary API keys
  const handleFetchOpenAIModels = async () => {
    const keyToUse = tempOpenAI || openaiApiKey
    if (!keyToUse) return
    
    await store.fetchOpenAIModels()
    
    // Auto-select first model if none selected
    if (store.openaiModels.length === 0) {
      setTimeout(() => {
        const models = store.openaiModels
        if (models.length > 0 && !store.openaiModel) {
          store.setOpenAIModel(models[0].id)
        }
      }, 100)
    }
  }

  const handleFetchAnthropicModels = async () => {
    const keyToUse = tempAnthropic || anthropicApiKey
    if (!keyToUse) return
    
    await store.fetchAnthropicModels()
    
    // Auto-select first model if none selected
    if (store.anthropicModels.length === 0) {
      setTimeout(() => {
        const models = store.anthropicModels
        if (models.length > 0 && !store.anthropicModel) {
          store.setAnthropicModel(models[0].id)
        }
      }, 100)
    }
  }

  const handleFetchOpenRouterModels = async () => {
    const keyToUse = tempOpenRouter || openrouterApiKey
    if (!keyToUse) return
    
    await store.fetchOpenRouterModels()
    
    // Auto-select first model if none selected
    if (store.openrouterModels.length === 0) {
      setTimeout(() => {
        const models = store.openrouterModels
        if (models.length > 0 && !store.openrouterModel) {
          store.setOpenRouterModel(models[0].id)
        }
      }, 100)
    }
  }

  const handleRequestNotificationPermission = async () => {
    const permission = await soundService.requestNotificationPermission()
    setNotificationPermission(permission)
  }

  const handleToggleAdvanced = () => {
    store.setShowAdvancedSettings(!store.showAdvancedSettings)
  }

  if (!store.isOpen) return null

  const tabs = [
    // Basic settings (always visible)
    { id: 'api-keys' as TabType, label: 'Providers', icon: Key, isAdvanced: false },
    { id: 'general' as TabType, label: t('settings.tabs.general'), icon: SettingsIcon, isAdvanced: false },
    { id: 'theme' as TabType, label: t('settings.tabs.theme'), icon: Palette, isAdvanced: false },
    { id: 'shortcuts' as TabType, label: 'Shortcuts', icon: Keyboard, isAdvanced: false },
    // Advanced settings (hidden by default)
    { id: 'assistants' as TabType, label: t('settings.tabs.assistants', 'Assistants'), icon: Bot, isAdvanced: true },
    { id: 'mcp' as TabType, label: t('settings.tabs.mcp', 'MCP Servers'), icon: ServerCog, isAdvanced: true },
    { id: 'modes' as TabType, label: t('settings.tabs.modes'), icon: Layers, isAdvanced: true },
    { id: 'notifications' as TabType, label: t('settings.tabs.notifications'), icon: Bell, isAdvanced: true },
    { id: 'performance' as TabType, label: t('settings.tabs.performance'), icon: Zap, isAdvanced: true },
    { id: 'logs' as TabType, label: t('settings.tabs.logs'), icon: FileText, isAdvanced: true },
    { id: 'info' as TabType, label: t('settings.tabs.info'), icon: Info, isAdvanced: true },
  ]

  const appInfo = updateService.getAppInfo()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Background with optional blur */}
      <div
        className={`absolute inset-0 ${store.backdropBlurEnabled ? 'backdrop-blur-sm' : ''}`}
        style={{ backgroundColor: store.backdropBlurEnabled ? 'var(--overlay-backdrop)' : 'var(--overlay-bg)' }}
        onClick={store.toggleSettings}
      />
      <div className="relative border rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col m-4"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-primary)'
        }}>
        {/* Header */}
        <ModalHeader onClose={store.toggleSettings} />

        {/* Tabs */}
        <TabBar 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabChange={setActiveTab}
          showAdvancedSettings={store.showAdvancedSettings}
          onToggleAdvanced={handleToggleAdvanced}
        />

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          {/* API Keys Tab */}
          {activeTab === 'api-keys' && (
            <ApiKeysTab
              openaiApiKey={openaiApiKey}
              tempOpenAI={tempOpenAI}
              showOpenAI={showOpenAI}
              setTempOpenAI={setTempOpenAI}
              setShowOpenAI={setShowOpenAI}
              openaiEnabled={store.openaiEnabled}
              openaiModels={store.openaiModels}
              loadingOpenAIModels={store.loadingOpenAIModels}
              openaiModel={store.openaiModel}
              setOpenAIModel={store.setOpenAIModel}
              openaiModelsError={store.openaiModelsError}
              fetchOpenAIModels={handleFetchOpenAIModels}
              setOpenaiEnabled={store.setOpenaiEnabled}
              anthropicModels={store.anthropicModels}
              loadingAnthropicModels={store.loadingAnthropicModels}
              anthropicModel={store.anthropicModel}
              setAnthropicModel={store.setAnthropicModel}
              anthropicModelsError={store.anthropicModelsError}
              fetchAnthropicModels={handleFetchAnthropicModels}
              anthropicApiKey={anthropicApiKey}
              tempAnthropic={tempAnthropic}
              showAnthropic={showAnthropic}
              setTempAnthropic={setTempAnthropic}
              setShowAnthropic={setShowAnthropic}
              anthropicEnabled={store.anthropicEnabled}
              openrouterModels={store.openrouterModels}
              loadingOpenRouterModels={store.loadingOpenRouterModels}
              openrouterModel={store.openrouterModel}
              setOpenRouterModel={store.setOpenRouterModel}
              fetchOpenRouterModels={handleFetchOpenRouterModels}
              setAnthropicEnabled={store.setAnthropicEnabled}
              openrouterApiKey={openrouterApiKey}
              tempOpenRouter={tempOpenRouter}
              showOpenRouter={showOpenRouter}
              setTempOpenRouter={setTempOpenRouter}
              setShowOpenRouter={setShowOpenRouter}
              openrouterEnabled={store.openrouterEnabled}
              setOpenrouterEnabled={store.setOpenrouterEnabled}
              tempOllama={tempOllama}
              setTempOllama={handleTempOllamaChange}
              ollamaEnabled={store.ollamaEnabled}
              ollamaStatus={store.ollamaStatus}
              handleOllamaToggle={handleOllamaToggle}
              handleRefreshOllama={handleRefreshOllama}
              customProviders={store.customProviders}
              showCustomProviderForm={showCustomProviderForm}
              setShowCustomProviderForm={setShowCustomProviderForm}
              editingProviderIndex={editingProviderIndex}
              customProviderForm={customProviderForm}
              setCustomProviderForm={setCustomProviderForm}
              showCustomProviderApiKey={showCustomProviderApiKey}
              setShowCustomProviderApiKey={setShowCustomProviderApiKey}
              handleAddCustomProvider={handleAddCustomProvider}
              handleEditCustomProvider={handleEditCustomProvider}
              handleCancelCustomProviderForm={handleCancelCustomProviderForm}
              handleToggleCustomProvider={handleToggleCustomProvider}
              deleteCustomProvider={store.deleteCustomProvider}
            />
          )}

          {/* Shortcuts Tab */}
          {activeTab === 'shortcuts' && <ShortcutsTab />}

          {/* General Tab */}
          {activeTab === 'general' && (
            <GeneralTab
              theme={store.theme}
              setTheme={store.setTheme}
              tempInstructions={tempInstructions}
              setTempInstructions={handleTempInstructionsChange}
              environmentEnabled={store.environmentEnabled}
              setEnvironmentEnabled={store.setEnvironmentEnabled}
              assistantName={tempAssistantName}
              setAssistantName={setTempAssistantName}
              userName={tempUserName}
              setUserName={setTempUserName}
              responseStyle={tempResponseStyle}
              setResponseStyle={setTempResponseStyle}
              userCity={tempUserCity}
              setUserCity={setTempUserCity}
              encryptionEnabled={encryptionEnabled}
              setEncryptionEnabled={handleEncryptionToggle}
              encryptionLoading={encryptionLoading}
              cameraEnabled={store.cameraEnabled}
              setCameraEnabled={store.setCameraEnabled}
              selectedCameraId={store.selectedCameraId}
              setSelectedCameraId={store.setSelectedCameraId}
              cameraDevices={cameraDevices}
              language={store.language}
              fullLogsEnabled={store.fullLogsEnabled}
              setFullLogsEnabled={store.setFullLogsEnabled}
              showTokenInfo={store.showTokenInfo}
              setShowTokenInfo={store.setShowTokenInfo}
              showContextBar={store.showContextBar}
              systemPromptEnabled={store.systemPromptEnabled}
              setSystemPromptEnabled={store.setSystemPromptEnabled}
              systemPromptAutoRefresh={store.systemPromptAutoRefresh}
              setSystemPromptAutoRefresh={store.setSystemPromptAutoRefresh}
              systemPromptRefreshMinutes={store.systemPromptRefreshMinutes}
              setSystemPromptRefreshMinutes={store.setSystemPromptRefreshMinutes}
              systemPromptRefreshMessages={store.systemPromptRefreshMessages}
              setSystemPromptRefreshMessages={store.setSystemPromptRefreshMessages}
              systemPromptPreset={store.systemPromptPreset}
              setSystemPromptPreset={store.setSystemPromptPreset}
              systemPromptCustomInstructions={store.systemPromptCustomInstructions}
              setSystemPromptCustomInstructions={store.setSystemPromptCustomInstructions}
              setShowContextBar={store.setShowContextBar}
              setLanguage={store.setLanguage}
              handleFactoryReset={handleFactoryReset}
            />
          )}

          {/* Assistants Tab */}
          {activeTab === 'assistants' && <AssistantsTab />}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <NotificationsTab
              soundEnabled={store.soundSettings.enabled}
              setSoundEnabled={store.setSoundEnabled}
              soundVolume={store.soundSettings.volume}
              setSoundVolume={store.setSoundVolume}
              eventSounds={store.soundSettings.eventSounds}
              setEventSoundEnabled={store.setEventSoundEnabled}
              notificationsEnabled={store.soundSettings.notificationsEnabled}
              setNotificationsEnabled={store.setNotificationsEnabled}
              testPlaySound={store.testPlaySound}
              notificationPermission={notificationPermission}
              requestNotificationPermission={handleRequestNotificationPermission}
            />
          )}

          {/* MCP Tab */}
          {activeTab === 'mcp' && <MCPTab />}

          {/* Theme Tab */}
          {activeTab === 'theme' && <ThemeTab />}

          {/* Modes Tab */}
          {activeTab === 'modes' && <ModesTab />}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <PerformanceTab
              showFPSCounter={store.showFPSCounter}
              setShowFPSCounter={store.setShowFPSCounter}
              showFPSDetails={store.showFPSDetails}
              setShowFPSDetails={store.setShowFPSDetails}
              backdropBlurEnabled={store.backdropBlurEnabled}
              setBackdropBlurEnabled={store.setBackdropBlurEnabled}
              logOllamaApiCalls={store.logOllamaApiCalls}
              setLogOllamaApiCalls={store.setLogOllamaApiCalls}
            />
          )}

          {/* Logs Tab */}
          {activeTab === 'logs' && (
            <div className="-m-6 h-full">
              <LogsTab />
            </div>
          )}

          {/* Info Tab */}
          {activeTab === 'info' && (
            <InfoTab
              appInfo={appInfo}
              updateInfo={updateInfo}
              checkingUpdate={checkingUpdate}
              handleCheckForUpdates={handleCheckForUpdates}
              handleDownloadUpdate={handleDownloadUpdate}
              microphoneEnabled={store.microphoneEnabled}
              setMicrophoneEnabled={store.setMicrophoneEnabled}
              selectedMicrophoneId={store.selectedMicrophoneId}
              setSelectedMicrophoneId={store.setSelectedMicrophoneId}
              microphoneDevices={microphoneDevices}
              whisperMode={store.whisperMode}
              setWhisperMode={store.setWhisperMode}
              whisperApiKey={whisperApiKey}
              tempWhisperApiKey={tempWhisperApiKey}
              setTempWhisperApiKey={setTempWhisperApiKey}
              showWhisperApiKey={showWhisperApiKey}
              setShowWhisperApiKey={setShowWhisperApiKey}
              whisperApiEndpoint={store.whisperApiEndpoint}
              setWhisperApiEndpoint={store.setWhisperApiEndpoint}
              handleFactoryReset={handleFactoryReset}
            />
          )}
        </div>

        {/* Footer */}
        <ModalFooter onCancel={store.toggleSettings} onSave={handleSave} />
      </div>
    </div>
  )
}

export default SettingsModal
