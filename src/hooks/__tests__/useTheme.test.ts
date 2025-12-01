import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTheme } from '../useTheme';
import { useSettingsStore } from '../../store/settingsStore';

describe('useTheme Hook', () => {
  beforeEach(() => {
    // Clear localStorage and reset store
    localStorage.clear();
    vi.clearAllMocks();
    
    // Reset document classes
    document.documentElement.classList.remove('dark');
    
    // Reset store to default state
    useSettingsStore.setState({
      theme: 'system',
      lightColorScheme: 'default',
      darkColorScheme: 'default'
    } as any);
  });

  describe('Theme Application', () => {
    it('should apply dark theme when theme is set to dark', () => {
      useSettingsStore.setState({ theme: 'dark' } as any);
      
      renderHook(() => useTheme());
      
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should apply light theme when theme is set to light', () => {
      useSettingsStore.setState({ theme: 'light' } as any);
      
      renderHook(() => useTheme());
      
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should apply system theme based on media query', () => {
      // Mock matchMedia to return dark mode
      const matchMediaMock = vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: matchMediaMock
      });
      
      useSettingsStore.setState({ theme: 'system' } as any);
      
      renderHook(() => useTheme());
      
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('Color Scheme Variables', () => {
    it('should set CSS custom properties for colors', () => {
      useSettingsStore.setState({ theme: 'dark' } as any);
      
      renderHook(() => useTheme());
      
      const root = document.documentElement;
      const bgPrimary = root.style.getPropertyValue('--bg-primary');
      
      expect(bgPrimary).toBeTruthy();
    });

    it('should update colors when theme changes', () => {
      const { rerender } = renderHook(() => useTheme());
      
      useSettingsStore.setState({ theme: 'light' } as any);
      rerender();
      
      const root = document.documentElement;
      expect(root.style.getPropertyValue('--bg-primary')).toBeTruthy();
    });
  });

  describe('System Theme Changes', () => {
    it('should listen for system theme changes when in system mode', () => {
      const addEventListenerSpy = vi.fn();
      const removeEventListenerSpy = vi.fn();
      
      const matchMediaMock = vi.fn().mockImplementation(() => ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: addEventListenerSpy,
        removeEventListener: removeEventListenerSpy,
        dispatchEvent: vi.fn()
      }));
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: matchMediaMock
      });
      
      useSettingsStore.setState({ theme: 'system' } as any);
      
      const { unmount } = renderHook(() => useTheme());
      
      expect(addEventListenerSpy).toHaveBeenCalledWith('change', expect.any(Function));
      
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('change', expect.any(Function));
    });

    it('should not listen for system changes when theme is not system', () => {
      const addEventListenerSpy = vi.fn();
      
      const matchMediaMock = vi.fn().mockImplementation(() => ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: addEventListenerSpy,
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: matchMediaMock
      });
      
      useSettingsStore.setState({ theme: 'dark' } as any);
      
      renderHook(() => useTheme());
      
      expect(addEventListenerSpy).not.toHaveBeenCalled();
    });
  });

  describe('Return Values', () => {
    it('should return current theme', () => {
      useSettingsStore.setState({ theme: 'dark' } as any);
      
      const { result } = renderHook(() => useTheme());
      
      expect(result.current.theme).toBe('dark');
    });

    it('should return setTheme function', () => {
      const { result } = renderHook(() => useTheme());
      
      expect(typeof result.current.setTheme).toBe('function');
    });

    it('should return applyTheme function', () => {
      const { result } = renderHook(() => useTheme());
      
      expect(typeof result.current.applyTheme).toBe('function');
    });
  });
});