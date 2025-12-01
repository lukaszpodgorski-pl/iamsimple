import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useApiKeys } from '../useApiKeys';
import { useSettingsStore } from '../../store/settingsStore';

vi.mock('../../store/settingsStore', () => ({
  useSettingsStore: vi.fn((selector) => {
    const state = {
      saveApiKey: vi.fn().mockResolvedValue(undefined),
      openaiApiKey: 'test-openai-key',
      anthropicApiKey: 'test-anthropic-key',
      openrouterApiKey: null,
      whisperApiKey: null
    };
    return selector ? selector(state) : state;
  })
}));

describe('useApiKeys Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should return empty temp values initially', () => {
      const { result } = renderHook(() => useApiKeys());
      
      expect(result.current.tempOpenAI).toBe('');
      expect(result.current.tempAnthropic).toBe('');
      expect(result.current.tempOpenRouter).toBe('');
    });

    it('should return stored API keys', () => {
      const { result } = renderHook(() => useApiKeys());
      
      expect(result.current.openaiApiKey).toBe('test-openai-key');
      expect(result.current.anthropicApiKey).toBe('test-anthropic-key');
    });

    it('should initialize show flags as false', () => {
      const { result } = renderHook(() => useApiKeys());
      
      expect(result.current.showOpenAI).toBe(false);
      expect(result.current.showAnthropic).toBe(false);
      expect(result.current.showOpenRouter).toBe(false);
    });
  });

  describe('Temp Value Management', () => {
    it('should update temp OpenAI value', () => {
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setTempOpenAI('new-openai-key');
      });
      
      expect(result.current.tempOpenAI).toBe('new-openai-key');
    });

    it('should update temp Anthropic value', () => {
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setTempAnthropic('new-anthropic-key');
      });
      
      expect(result.current.tempAnthropic).toBe('new-anthropic-key');
    });

    it('should update temp OpenRouter value', () => {
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setTempOpenRouter('new-openrouter-key');
      });
      
      expect(result.current.tempOpenRouter).toBe('new-openrouter-key');
    });
  });

  describe('Show Flags', () => {
    it('should toggle show OpenAI flag', () => {
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setShowOpenAI(true);
      });
      
      expect(result.current.showOpenAI).toBe(true);
    });

    it('should toggle show Anthropic flag', () => {
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setShowAnthropic(true);
      });
      
      expect(result.current.showAnthropic).toBe(true);
    });
  });

  describe('Save API Keys', () => {
    it('should save all temp keys and clear them', async () => {
      const mockSaveApiKey = vi.fn().mockResolvedValue(undefined);
      
      (useSettingsStore as any).mockImplementation((selector: any) => {
        const state = {
          saveApiKey: mockSaveApiKey,
          openaiApiKey: null,
          anthropicApiKey: null,
          openrouterApiKey: null,
          whisperApiKey: null
        };
        return selector ? selector(state) : state;
      });
      
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setTempOpenAI('key1');
        result.current.setTempAnthropic('key2');
        result.current.setTempOpenRouter('key3');
      });
      
      let saveResult;
      await act(async () => {
        saveResult = await result.current.handleSaveApiKeys();
      });
      
      expect(saveResult).toBe(true);
      expect(mockSaveApiKey).toHaveBeenCalledWith('openai', 'key1');
      expect(mockSaveApiKey).toHaveBeenCalledWith('anthropic', 'key2');
      expect(mockSaveApiKey).toHaveBeenCalledWith('openrouter', 'key3');
    });

    it('should handle save errors gracefully', async () => {
      const mockSaveApiKey = vi.fn().mockRejectedValue(new Error('Save failed'));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      (useSettingsStore as any).mockImplementation((selector: any) => {
        const state = {
          saveApiKey: mockSaveApiKey,
          openaiApiKey: null,
          anthropicApiKey: null,
          openrouterApiKey: null,
          whisperApiKey: null
        };
        return selector ? selector(state) : state;
      });
      
      const { result } = renderHook(() => useApiKeys());
      
      act(() => {
        result.current.setTempOpenAI('key1');
      });
      
      let saveResult;
      await act(async () => {
        saveResult = await result.current.handleSaveApiKeys();
      });
      
      expect(saveResult).toBe(false);
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });
});