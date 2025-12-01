import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useModeStore } from '../modeStore';
import { DEFAULT_MODES } from '../../types/mode';

describe('ModeStore', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Reset store state
    useModeStore.setState({
      modes: DEFAULT_MODES,
      activeMode: DEFAULT_MODES[0],
      customModes: []
    });
  });

  describe('Initial State', () => {
    it('should initialize with default modes', () => {
      const state = useModeStore.getState();
      expect(state.modes).toEqual(DEFAULT_MODES);
      expect(state.modes.length).toBeGreaterThan(0);
    });

    it('should initialize with first default mode as active', () => {
      const state = useModeStore.getState();
      expect(state.activeMode).toEqual(DEFAULT_MODES[0]);
    });

    it('should initialize with empty custom modes', () => {
      const state = useModeStore.getState();
      expect(state.customModes).toEqual([]);
    });
  });

  describe('loadModes', () => {
    it('should load custom modes from localStorage', () => {
      const mockCustomModes = [
        {
          id: 'custom-1',
          name: 'Test Mode',
          slug: 'test-mode',
          icon: '🧪',
          prompt: 'Test prompt',
          isCustom: true
        }
      ];
      
      localStorage.setItem('customModes', JSON.stringify(mockCustomModes));
      
      useModeStore.getState().loadModes();
      
      const state = useModeStore.getState();
      expect(state.customModes).toEqual(mockCustomModes);
      expect(state.modes).toEqual([...DEFAULT_MODES, ...mockCustomModes]);
    });

    it('should handle empty localStorage gracefully', () => {
      useModeStore.getState().loadModes();
      
      const state = useModeStore.getState();
      expect(state.customModes).toEqual([]);
      expect(state.modes).toEqual(DEFAULT_MODES);
    });

    it('should handle corrupted localStorage data', () => {
      localStorage.setItem('customModes', 'invalid json');
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      useModeStore.getState().loadModes();
      
      const state = useModeStore.getState();
      expect(state.customModes).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe('setActiveMode', () => {
    it('should set active mode', () => {
      const newMode = DEFAULT_MODES[1];
      
      useModeStore.getState().setActiveMode(newMode);
      
      const state = useModeStore.getState();
      expect(state.activeMode).toEqual(newMode);
    });

    it('should update active mode multiple times', () => {
      const mode1 = DEFAULT_MODES[1];
      const mode2 = DEFAULT_MODES[2];
      
      useModeStore.getState().setActiveMode(mode1);
      expect(useModeStore.getState().activeMode).toEqual(mode1);
      
      useModeStore.getState().setActiveMode(mode2);
      expect(useModeStore.getState().activeMode).toEqual(mode2);
    });
  });

  describe('addCustomMode', () => {
    it('should add a new custom mode', () => {
      const newMode = {
        name: 'Custom Mode',
        slug: 'custom-mode',
        icon: '⚡',
        prompt: 'Custom prompt'
      };
      
      useModeStore.getState().addCustomMode(newMode);
      
      const state = useModeStore.getState();
      expect(state.customModes).toHaveLength(1);
      expect(state.customModes[0]).toMatchObject(newMode);
      expect(state.customModes[0].id).toMatch(/^custom-\d+-[a-z0-9]+$/);
      expect(state.customModes[0].isCustom).toBe(true);
    });

    it('should persist custom mode to localStorage', () => {
      const newMode = {
        name: 'Persistent Mode',
        slug: 'persistent-mode',
        icon: '💾',
        prompt: 'Persist me'
      };
      
      useModeStore.getState().addCustomMode(newMode);
      
      const stored = localStorage.getItem('customModes');
      expect(stored).toBeTruthy();
      
      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0]).toMatchObject(newMode);
    });

    it('should add custom mode to modes list', () => {
      const newMode = {
        name: 'Listed Mode',
        slug: 'listed-mode',
        icon: '📝',
        prompt: 'List me'
      };
      
      useModeStore.getState().addCustomMode(newMode);
      
      const state = useModeStore.getState();
      expect(state.modes).toHaveLength(DEFAULT_MODES.length + 1);
      expect(state.modes[state.modes.length - 1]).toMatchObject(newMode);
    });

    it('should handle errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      // Force an error by filling localStorage
      const bigData = 'x'.repeat(10 * 1024 * 1024); // 10MB
      try {
        localStorage.setItem('test', bigData);
      } catch (e) {
        // Expected to fail
      }
      
      useModeStore.getState().addCustomMode({
        name: 'Test',
        slug: 'test',
        icon: '🧪',
        prompt: 'Test'
      });
      
      consoleSpy.mockRestore();
    });
  });

  describe('updateMode', () => {
    it('should update existing custom mode', () => {
      // First add a mode
      const originalMode = {
        name: 'Original',
        slug: 'original',
        icon: '🔵',
        prompt: 'Original prompt'
      };
      
      useModeStore.getState().addCustomMode(originalMode);
      const modeId = useModeStore.getState().customModes[0].id;
      
      // Then update it
      useModeStore.getState().updateMode(modeId, {
        name: 'Updated',
        prompt: 'Updated prompt'
      });
      
      const state = useModeStore.getState();
      expect(state.customModes[0].name).toBe('Updated');
      expect(state.customModes[0].prompt).toBe('Updated prompt');
      expect(state.customModes[0].icon).toBe('🔵'); // Unchanged
    });

    it('should persist updates to localStorage', () => {
      const originalMode = {
        name: 'To Update',
        slug: 'to-update',
        icon: '🔄',
        prompt: 'Update me'
      };
      
      useModeStore.getState().addCustomMode(originalMode);
      const modeId = useModeStore.getState().customModes[0].id;
      
      useModeStore.getState().updateMode(modeId, {
        name: 'Updated'
      });
      
      const stored = localStorage.getItem('customModes');
      const parsed = JSON.parse(stored!);
      expect(parsed[0].name).toBe('Updated');
    });

    it('should not update non-existent mode', () => {
      useModeStore.getState().updateMode('non-existent', {
        name: 'Should not exist'
      });
      
      const state = useModeStore.getState();
      expect(state.customModes).toHaveLength(0);
    });
  });

  describe('deleteMode', () => {
    it('should delete custom mode', () => {
      const mode = {
        name: 'To Delete',
        slug: 'to-delete',
        icon: '🗑️',
        prompt: 'Delete me'
      };
      
      useModeStore.getState().addCustomMode(mode);
      const modeId = useModeStore.getState().customModes[0].id;
      
      useModeStore.getState().deleteMode(modeId);
      
      const state = useModeStore.getState();
      expect(state.customModes).toHaveLength(0);
      expect(state.modes).toEqual(DEFAULT_MODES);
    });

    it('should update localStorage after deletion', () => {
      const mode = {
        name: 'To Delete',
        slug: 'to-delete',
        icon: '🗑️',
        prompt: 'Delete me'
      };
      
      useModeStore.getState().addCustomMode(mode);
      const modeId = useModeStore.getState().customModes[0].id;
      
      useModeStore.getState().deleteMode(modeId);
      
      const stored = localStorage.getItem('customModes');
      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(0);
    });

    it('should handle deletion of non-existent mode', () => {
      useModeStore.getState().deleteMode('non-existent');
      
      const state = useModeStore.getState();
      expect(state.customModes).toHaveLength(0);
    });
  });
});