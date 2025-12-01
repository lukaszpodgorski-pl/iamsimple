import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSkillsStore } from '../skillsStore';
import { DEFAULT_SKILLS } from '../../types/skill';

describe('SkillsStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useSkillsStore.setState({
      skills: DEFAULT_SKILLS,
      activeSkill: null,
      customSkills: []
    });
  });

  describe('Initial State', () => {
    it('should initialize with default skills', () => {
      const state = useSkillsStore.getState();
      expect(state.skills).toEqual(DEFAULT_SKILLS);
      expect(state.skills.length).toBeGreaterThan(0);
    });

    it('should initialize with no active skill', () => {
      const state = useSkillsStore.getState();
      expect(state.activeSkill).toBeNull();
    });

    it('should initialize with empty custom skills', () => {
      const state = useSkillsStore.getState();
      expect(state.customSkills).toEqual([]);
    });
  });

  describe('loadSkills', () => {
    it('should load custom skills from localStorage', () => {
      const mockCustomSkills = [
        {
          id: 'custom-1',
          name: 'Test Skill',
          description: 'Test description',
          icon: '🧪',
          prompt: 'Test prompt',
          category: 'utility' as const
        }
      ];
      
      localStorage.setItem('customSkills', JSON.stringify(mockCustomSkills));
      
      useSkillsStore.getState().loadSkills();
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toEqual(mockCustomSkills);
      expect(state.skills).toEqual([...DEFAULT_SKILLS, ...mockCustomSkills]);
    });

    it('should handle empty localStorage gracefully', () => {
      useSkillsStore.getState().loadSkills();
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toEqual([]);
      expect(state.skills).toEqual(DEFAULT_SKILLS);
    });

    it('should handle corrupted localStorage data', () => {
      localStorage.setItem('customSkills', 'invalid json');
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      useSkillsStore.getState().loadSkills();
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe('setActiveSkill', () => {
    it('should set active skill', () => {
      const skill = DEFAULT_SKILLS[0];
      
      useSkillsStore.getState().setActiveSkill(skill);
      
      const state = useSkillsStore.getState();
      expect(state.activeSkill).toEqual(skill);
    });

    it('should clear active skill when set to null', () => {
      const skill = DEFAULT_SKILLS[0];
      
      useSkillsStore.getState().setActiveSkill(skill);
      expect(useSkillsStore.getState().activeSkill).toEqual(skill);
      
      useSkillsStore.getState().setActiveSkill(null);
      expect(useSkillsStore.getState().activeSkill).toBeNull();
    });

    it('should update active skill multiple times', () => {
      const skill1 = DEFAULT_SKILLS[0];
      const skill2 = DEFAULT_SKILLS[1];
      
      useSkillsStore.getState().setActiveSkill(skill1);
      expect(useSkillsStore.getState().activeSkill).toEqual(skill1);
      
      useSkillsStore.getState().setActiveSkill(skill2);
      expect(useSkillsStore.getState().activeSkill).toEqual(skill2);
    });
  });

  describe('addCustomSkill', () => {
    it('should add a new custom skill', () => {
      const newSkill = {
        name: 'Custom Skill',
        description: 'Custom description',
        icon: '⚡',
        prompt: 'Custom prompt',
        category: 'utility' as const
      };
      
      useSkillsStore.getState().addCustomSkill(newSkill);
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toHaveLength(1);
      expect(state.customSkills[0]).toMatchObject(newSkill);
      expect(state.customSkills[0].id).toMatch(/^custom-\d+-[a-z0-9]+$/);
    });

    it('should persist custom skill to localStorage', () => {
      const newSkill = {
        name: 'Persistent Skill',
        description: 'Should persist',
        icon: '💾',
        prompt: 'Persist me',
        category: 'utility' as const
      };
      
      useSkillsStore.getState().addCustomSkill(newSkill);
      
      const stored = localStorage.getItem('customSkills');
      expect(stored).toBeTruthy();
      
      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0]).toMatchObject(newSkill);
    });

    it('should add custom skill to skills list', () => {
      const newSkill = {
        name: 'Listed Skill',
        description: 'Should be in skills',
        icon: '📝',
        prompt: 'List me',
        category: 'utility' as const
      };
      
      useSkillsStore.getState().addCustomSkill(newSkill);
      
      const state = useSkillsStore.getState();
      expect(state.skills).toHaveLength(DEFAULT_SKILLS.length + 1);
      expect(state.skills[state.skills.length - 1]).toMatchObject(newSkill);
    });

    it('should generate unique IDs for multiple skills', () => {
      useSkillsStore.getState().addCustomSkill({
        name: 'Skill 1',
        description: 'First',
        icon: '1️⃣',
        prompt: 'First',
        category: 'utility' as const
      });
      
      useSkillsStore.getState().addCustomSkill({
        name: 'Skill 2',
        description: 'Second',
        icon: '2️⃣',
        prompt: 'Second',
        category: 'utility' as const
      });
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toHaveLength(2);
      expect(state.customSkills[0].id).not.toBe(state.customSkills[1].id);
    });
  });

  describe('deleteCustomSkill', () => {
    it('should delete custom skill', () => {
      const skill = {
        name: 'To Delete',
        description: 'Will be deleted',
        icon: '🗑️',
        prompt: 'Delete me',
        category: 'utility' as const
      };
      
      useSkillsStore.getState().addCustomSkill(skill);
      const skillId = useSkillsStore.getState().customSkills[0].id;
      
      useSkillsStore.getState().deleteCustomSkill(skillId);
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toHaveLength(0);
      expect(state.skills).toEqual(DEFAULT_SKILLS);
    });

    it('should update localStorage after deletion', () => {
      const skill = {
        name: 'To Delete',
        description: 'Will be deleted',
        icon: '🗑️',
        prompt: 'Delete me',
        category: 'utility' as const
      };
      
      useSkillsStore.getState().addCustomSkill(skill);
      const skillId = useSkillsStore.getState().customSkills[0].id;
      
      useSkillsStore.getState().deleteCustomSkill(skillId);
      
      const stored = localStorage.getItem('customSkills');
      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(0);
    });

    it('should handle deletion of non-existent skill', () => {
      useSkillsStore.getState().deleteCustomSkill('non-existent');
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toHaveLength(0);
    });

    it('should delete only the specified skill', () => {
      useSkillsStore.getState().addCustomSkill({
        name: 'Skill 1',
        description: 'First',
        icon: '1️⃣',
        prompt: 'First',
        category: 'utility' as const
      });
      
      useSkillsStore.getState().addCustomSkill({
        name: 'Skill 2',
        description: 'Second',
        icon: '2️⃣',
        prompt: 'Second',
        category: 'utility' as const
      });
      
      const skillId = useSkillsStore.getState().customSkills[0].id;
      useSkillsStore.getState().deleteCustomSkill(skillId);
      
      const state = useSkillsStore.getState();
      expect(state.customSkills).toHaveLength(1);
      expect(state.customSkills[0].name).toBe('Skill 2');
    });
  });
});