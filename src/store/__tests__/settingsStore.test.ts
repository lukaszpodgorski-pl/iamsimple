import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSettingsStore } from '../settingsStore';
import { DEFAULT_SETTINGS } from '../../types/settings';

// Mock electron service
vi.mock('../../services/electronService', () => ({
  electronService: {
    getApiKey: vi.fn(),
    saveApiKey: vi.fn(),
    getConversations: vi.fn(),
    createConversation: vi.fn(),
    getMessages: vi.fn(),
    saveMessage: vi.fn(),
    deleteConversation: vi.fn(),
    updateMessage: vi.fn(),
    deleteMessage: vi.fn()
  }
}));

// Mock ollama service
vi.mock('../../services/ollamaService', () => ({
  ollamaService: {
    setBaseUrl: vi.fn(),
    checkConnection: vi.fn(),
    listModels: vi.fn()
  }
}));

// Mock model service
vi.mock('../../services/modelService', () => ({
  fetchOpenAIModels: vi.fn(),
  fetchAnthropicModels: vi.fn(),
  fetchOpenRouterModels: vi.fn()
}));

// Mock i18n
vi.mock('../../i18n', () => ({
  default: {
    changeLanguage: vi.fn()
  }
}));

describe('SettingsStore', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    
    // Reset store to default state
    useSettingsStore.setState({
      ...DEFAULT_SETTINGS,
      openaiApiKey: null,
      anthropicApiKey: null,
      openrouterApiKey: null,
      ollamaEndpoint: 'http://localhost:11434',
      ollamaEnabled: false,
      ollamaStatus: 'offline',
      ollamaModels: [],
      openaiModels: [],
      anthropicModels: [],
      openrouterModels: [],
      loadingOpenAIModels: false,
      loadingAnthropicModels: false,
      loadingOpenRouterModels: false,
      openaiModelsError: null,
      anthropicModelsError: null,
      openrouterModelsError: null,
      isSettingsOpen: false,
      logOllamaApiCalls: false
    });
  });

  describe('Initial State', () => {
    it('should initialize with default settings', () => {
      const state = useSettingsStore.getState();
      expect(state.theme).toBe(DEFAULT_SETTINGS.theme);
      expect(state.fontSize).toBe(DEFAULT_SETTINGS.fontSize);
      expect(state.language).toBe(DEFAULT_SETTINGS.language);
    });

    it('should initialize with null API keys', () => {
      const state = useSettingsStore.getState();
      expect(state.openaiApiKey).toBeNull();
      expect(state.anthropicApiKey).toBeNull();
      expect(state.openrouterApiKey).toBeNull();
    });

    it('should initialize with closed settings', () => {
      const state = useSettingsStore.getState();
      expect(state.isSettingsOpen).toBe(false);
    });
  });

  describe('Theme Management', () => {
    it('should set theme to dark', () => {
      useSettingsStore.getState().setTheme('dark');
      
      const state = useSettingsStore.getState();
      expect(state.theme).toBe('dark');
      
      const stored = localStorage.getItem('appSettings');
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed.theme).toBe('dark');
    });

    it('should set theme to light', () => {
      useSettingsStore.getState().setTheme('light');
      
      const state = useSettingsStore.getState();
      expect(state.theme).toBe('light');
    });

    it('should set theme to system', () => {
      useSettingsStore.getState().setTheme('system');
      
      const state = useSettingsStore.getState();
      expect(state.theme).toBe('system');
    });

    it('should apply dark class to document when theme is dark', () => {
      const root = document.documentElement;
      root.classList.remove('dark');
      
      useSettingsStore.getState().setTheme('dark');
      
      expect(root.classList.contains('dark')).toBe(true);
    });

    it('should remove dark class when theme is light', () => {
      const root = document.documentElement;
      root.classList.add('dark');
      
      useSettingsStore.getState().setTheme('light');
      
      expect(root.classList.contains('dark')).toBe(false);
    });
  });

  describe('Font Size Management', () => {
    it('should set font size to small', () => {
      useSettingsStore.getState().setFontSize('small');
      
      const state = useSettingsStore.getState();
      expect(state.fontSize).toBe('small');
    });

    it('should set font size to medium', () => {
      useSettingsStore.getState().setFontSize('medium');
      
      const state = useSettingsStore.getState();
      expect(state.fontSize).toBe('medium');
    });

    it('should set font size to large', () => {
      useSettingsStore.getState().setFontSize('large');
      
      const state = useSettingsStore.getState();
      expect(state.fontSize).toBe('large');
    });

    it('should persist font size to localStorage', () => {
      useSettingsStore.getState().setFontSize('large');
      
      const stored = localStorage.getItem('appSettings');
      const parsed = JSON.parse(stored!);
      expect(parsed.fontSize).toBe('large');
    });
  });

  describe('Language Management', () => {
    it('should set language to Polish', async () => {
      const i18n = await import('../../i18n');
      
      useSettingsStore.getState().setLanguage('pl');
      
      const state = useSettingsStore.getState();
      expect(state.language).toBe('pl');
      expect(i18n.default.changeLanguage).toHaveBeenCalledWith('pl');
    });

    it('should set language to English', async () => {
      const i18n = await import('../../i18n');
      
      useSettingsStore.getState().setLanguage('en');
      
      const state = useSettingsStore.getState();
      expect(state.language).toBe('en');
      expect(i18n.default.changeLanguage).toHaveBeenCalledWith('en');
    });

    it('should persist language to localStorage', () => {
      useSettingsStore.getState().setLanguage('pl');
      
      const stored = localStorage.getItem('appSettings');
      const parsed = JSON.parse(stored!);
      expect(parsed.language).toBe('pl');
    });
  });

  describe('Settings Modal', () => {
    it('should toggle settings modal', () => {
      expect(useSettingsStore.getState().isSettingsOpen).toBe(false);
      
      useSettingsStore.getState().toggleSettings();
      expect(useSettingsStore.getState().isSettingsOpen).toBe(true);
      
      useSettingsStore.getState().toggleSettings();
      expect(useSettingsStore.getState().isSettingsOpen).toBe(false);
    });
  });

  describe('User Configuration', () => {
    it('should set user name', () => {
      useSettingsStore.getState().setUserName('John Doe');
      
      const state = useSettingsStore.getState();
      expect(state.userName).toBe('John Doe');
    });

    it('should set assistant name', () => {
      useSettingsStore.getState().setAssistantName('AI Helper');
      
      const state = useSettingsStore.getState();
      expect(state.assistantName).toBe('AI Helper');
    });

    it('should set user city', () => {
      useSettingsStore.getState().setUserCity('Warsaw');
      
      const state = useSettingsStore.getState();
      expect(state.userCity).toBe('Warsaw');
    });

    it('should set response style', () => {
      useSettingsStore.getState().setResponseStyle('concise');
      
      const state = useSettingsStore.getState();
      expect(state.responseStyle).toBe('concise');
    });
  });

  describe('Performance Settings', () => {
    it('should toggle backdrop blur', () => {
      useSettingsStore.getState().setBackdropBlurEnabled(true);
      expect(useSettingsStore.getState().backdropBlurEnabled).toBe(true);
      
      useSettingsStore.getState().setBackdropBlurEnabled(false);
      expect(useSettingsStore.getState().backdropBlurEnabled).toBe(false);
    });

    it('should toggle FPS counter', () => {
      useSettingsStore.getState().setShowFPSCounter(true);
      expect(useSettingsStore.getState().showFPSCounter).toBe(true);
      
      useSettingsStore.getState().setShowFPSCounter(false);
      expect(useSettingsStore.getState().showFPSCounter).toBe(false);
    });

    it('should toggle FPS details', () => {
      useSettingsStore.getState().setShowFPSDetails(true);
      expect(useSettingsStore.getState().showFPSDetails).toBe(true);
      
      useSettingsStore.getState().setShowFPSDetails(false);
      expect(useSettingsStore.getState().showFPSDetails).toBe(false);
    });
  });

  describe('Model Parameters', () => {
    it('should set temperature', () => {
      useSettingsStore.getState().setTemperature(0.8);
      
      const state = useSettingsStore.getState();
      expect(state.temperature).toBe(0.8);
    });

    it('should set max tokens', () => {
      useSettingsStore.getState().setMaxTokens(2048);
      
      const state = useSettingsStore.getState();
      expect(state.maxTokens).toBe(2048);
    });
  });

  describe('System Prompt Settings', () => {
    it('should toggle system prompt', () => {
      useSettingsStore.getState().setSystemPromptEnabled(true);
      expect(useSettingsStore.getState().systemPromptEnabled).toBe(true);
      
      useSettingsStore.getState().setSystemPromptEnabled(false);
      expect(useSettingsStore.getState().systemPromptEnabled).toBe(false);
    });

    it('should set system prompt preset', () => {
      useSettingsStore.getState().setSystemPromptPreset('codingAssistant');
      
      const state = useSettingsStore.getState();
      expect(state.systemPromptPreset).toBe('codingAssistant');
    });

    it('should set system prompt auto-refresh', () => {
      useSettingsStore.getState().setSystemPromptAutoRefresh(true);
      expect(useSettingsStore.getState().systemPromptAutoRefresh).toBe(true);
    });

    it('should set system prompt refresh minutes', () => {
      useSettingsStore.getState().setSystemPromptRefreshMinutes(30);
      
      const state = useSettingsStore.getState();
      expect(state.systemPromptRefreshMinutes).toBe(30);
    });
  });

  describe('Provider Management', () => {
    it('should toggle OpenAI provider', () => {
      useSettingsStore.getState().setOpenaiEnabled(true);
      expect(useSettingsStore.getState().openaiEnabled).toBe(true);
      
      useSettingsStore.getState().setOpenaiEnabled(false);
      expect(useSettingsStore.getState().openaiEnabled).toBe(false);
    });

    it('should toggle Anthropic provider', () => {
      useSettingsStore.getState().setAnthropicEnabled(true);
      expect(useSettingsStore.getState().anthropicEnabled).toBe(true);
      
      useSettingsStore.getState().setAnthropicEnabled(false);
      expect(useSettingsStore.getState().anthropicEnabled).toBe(false);
    });

    it('should set Ollama endpoint', () => {
      useSettingsStore.getState().setOllamaEndpoint('http://localhost:11434');
      
      const state = useSettingsStore.getState();
      expect(state.ollamaEndpoint).toBe('http://localhost:11434');
    });
  });

  describe('Feature Toggles', () => {
    it('should toggle environment enabled', () => {
      useSettingsStore.getState().setEnvironmentEnabled(true);
      expect(useSettingsStore.getState().environmentEnabled).toBe(true);
      
      useSettingsStore.getState().setEnvironmentEnabled(false);
      expect(useSettingsStore.getState().environmentEnabled).toBe(false);
    });

    it('should toggle show token info', () => {
      useSettingsStore.getState().setShowTokenInfo(true);
      expect(useSettingsStore.getState().showTokenInfo).toBe(true);
      
      useSettingsStore.getState().setShowTokenInfo(false);
      expect(useSettingsStore.getState().showTokenInfo).toBe(false);
    });

    it('should toggle show context bar', () => {
      useSettingsStore.getState().setShowContextBar(true);
      expect(useSettingsStore.getState().showContextBar).toBe(true);
      
      useSettingsStore.getState().setShowContextBar(false);
      expect(useSettingsStore.getState().showContextBar).toBe(false);
    });

    it('should toggle full logs enabled', () => {
      useSettingsStore.getState().setFullLogsEnabled(true);
      expect(useSettingsStore.getState().fullLogsEnabled).toBe(true);
      
      useSettingsStore.getState().setFullLogsEnabled(false);
      expect(useSettingsStore.getState().fullLogsEnabled).toBe(false);
    });
  });
});