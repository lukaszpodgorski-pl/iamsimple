import { create } from 'zustand'
import { Mode, DEFAULT_MODES } from '../types/mode'

interface ModeState {
  modes: Mode[]
  activeMode: Mode
  customModes: Mode[]
  
  loadModes: () => void
  setActiveMode: (mode: Mode) => void
  addCustomMode: (mode: Omit<Mode, 'id' | 'isCustom'>) => void
  updateMode: (modeId: string, updates: Partial<Mode>) => void
  deleteMode: (modeId: string) => void
}

export const useModeStore = create<ModeState>((set, get) => ({
  modes: DEFAULT_MODES,
  activeMode: DEFAULT_MODES[0], // Default to 'Czat'
  customModes: [],

  loadModes: () => {
    try {
      // Load custom modes from localStorage
      const stored = localStorage.getItem('customModes')
      if (stored) {
        const customModes = JSON.parse(stored)
        set({ customModes, modes: [...DEFAULT_MODES, ...customModes] })
      }
    } catch (error) {
      console.error('Error loading custom modes:', error)
      // Keep default state on error
      set({ customModes: [], modes: DEFAULT_MODES })
    }
  },

  setActiveMode: (mode) => set({ activeMode: mode }),

  addCustomMode: (modeData) => {
    try {
      const newMode: Mode = {
        ...modeData,
        id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isCustom: true
      }
      
      const customModes = [...get().customModes, newMode]
      localStorage.setItem('customModes', JSON.stringify(customModes))
      
      set({
        customModes,
        modes: [...DEFAULT_MODES, ...customModes]
      })
    } catch (error) {
      console.error('Error adding custom mode:', error)
    }
  },

  updateMode: (modeId, updates) => {
    try {
      const customModes = get().customModes.map(mode => 
        mode.id === modeId ? { ...mode, ...updates } : mode
      )
      localStorage.setItem('customModes', JSON.stringify(customModes))
      
      set({
        customModes,
        modes: [...DEFAULT_MODES, ...customModes]
      })
    } catch (error) {
      console.error('Error updating mode:', error)
    }
  },

  deleteMode: (modeId) => {
    try {
      const customModes = get().customModes.filter(m => m.id !== modeId)
      localStorage.setItem('customModes', JSON.stringify(customModes))
      
      set({
        customModes,
        modes: [...DEFAULT_MODES, ...customModes]
      })
    } catch (error) {
      console.error('Error deleting mode:', error)
    }
  }
}))