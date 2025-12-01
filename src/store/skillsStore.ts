import { create } from 'zustand'
import { Skill, DEFAULT_SKILLS } from '../types/skill'

interface SkillsState {
  skills: Skill[]
  activeSkill: Skill | null
  customSkills: Skill[]
  
  loadSkills: () => void
  setActiveSkill: (skill: Skill | null) => void
  addCustomSkill: (skill: Omit<Skill, 'id'>) => void
  deleteCustomSkill: (skillId: string) => void
}

export const useSkillsStore = create<SkillsState>((set, get) => ({
  skills: DEFAULT_SKILLS,
  activeSkill: null,
  customSkills: [],

  loadSkills: () => {
    try {
      // Load custom skills from localStorage
      const stored = localStorage.getItem('customSkills')
      if (stored) {
        const customSkills = JSON.parse(stored)
        set({ customSkills, skills: [...DEFAULT_SKILLS, ...customSkills] })
      }
    } catch (error) {
      console.error('Error loading custom skills:', error)
      // Keep default state on error
      set({ customSkills: [], skills: DEFAULT_SKILLS })
    }
  },

  setActiveSkill: (skill) => set({ activeSkill: skill }),

  addCustomSkill: (skillData) => {
    try {
      const newSkill: Skill = {
        ...skillData,
        id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }
      
      const customSkills = [...get().customSkills, newSkill]
      localStorage.setItem('customSkills', JSON.stringify(customSkills))
      
      set({
        customSkills,
        skills: [...DEFAULT_SKILLS, ...customSkills]
      })
    } catch (error) {
      console.error('Error adding custom skill:', error)
    }
  },

  deleteCustomSkill: (skillId) => {
    try {
      const customSkills = get().customSkills.filter(s => s.id !== skillId)
      localStorage.setItem('customSkills', JSON.stringify(customSkills))
      
      set({
        customSkills,
        skills: [...DEFAULT_SKILLS, ...customSkills]
      })
    } catch (error) {
      console.error('Error deleting custom skill:', error)
    }
  }
}))