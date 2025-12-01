import { create } from 'zustand'
import { Assistant, DEFAULT_ASSISTANTS, CreateAssistantInput, DEFAULT_LLM_SETTINGS } from '../types/assistant'

interface AssistantState {
  assistants: Assistant[]
  activeAssistant: Assistant | null
  customAssistants: Assistant[]
  
  loadAssistants: () => void
  setActiveAssistant: (assistant: Assistant | null) => void
  addCustomAssistant: (assistant: CreateAssistantInput) => void
  updateAssistant: (assistantId: string, updates: Partial<Assistant>) => void
  deleteAssistant: (assistantId: string) => void
  getAssistantById: (assistantId: string) => Assistant | undefined
}

export const useAssistantStore = create<AssistantState>((set, get) => ({
  assistants: DEFAULT_ASSISTANTS,
  activeAssistant: null, // No assistant active by default (uses global settings)
  customAssistants: [],

  loadAssistants: () => {
    try {
      // Load custom assistants from localStorage
      const stored = localStorage.getItem('customAssistants')
      if (stored) {
        const customAssistants = JSON.parse(stored)
        set({ customAssistants, assistants: [...DEFAULT_ASSISTANTS, ...customAssistants] })
      }
      
      // Load active assistant ID if any
      const activeAssistantId = localStorage.getItem('activeAssistantId')
      if (activeAssistantId) {
        const allAssistants = [...DEFAULT_ASSISTANTS, ...(stored ? JSON.parse(stored) : [])]
        const activeAssistant = allAssistants.find(a => a.id === activeAssistantId)
        if (activeAssistant) {
          set({ activeAssistant })
        }
      }
    } catch (error) {
      console.error('Error loading custom assistants:', error)
      // Keep default state on error
      set({ customAssistants: [], assistants: DEFAULT_ASSISTANTS, activeAssistant: null })
    }
  },

  setActiveAssistant: (assistant) => {
    set({ activeAssistant: assistant })
    // Save to localStorage
    if (assistant) {
      localStorage.setItem('activeAssistantId', assistant.id)
    } else {
      localStorage.removeItem('activeAssistantId')
    }
  },

  addCustomAssistant: (assistantData) => {
    try {
      const newAssistant: Assistant = {
        ...assistantData,
        id: `assistant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isCustom: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        llmSettings: assistantData.llmSettings || DEFAULT_LLM_SETTINGS
      }
      
      const customAssistants = [...get().customAssistants, newAssistant]
      localStorage.setItem('customAssistants', JSON.stringify(customAssistants))
      
      set({
        customAssistants,
        assistants: [...DEFAULT_ASSISTANTS, ...customAssistants]
      })
      
      return newAssistant
    } catch (error) {
      console.error('Error adding custom assistant:', error)
      return null
    }
  },

  updateAssistant: (assistantId, updates) => {
    try {
      const customAssistants = get().customAssistants.map(assistant => 
        assistant.id === assistantId 
          ? { ...assistant, ...updates, updatedAt: Date.now() } 
          : assistant
      )
      localStorage.setItem('customAssistants', JSON.stringify(customAssistants))
      
      const allAssistants = [...DEFAULT_ASSISTANTS, ...customAssistants]
      
      set({
        customAssistants,
        assistants: allAssistants
      })
      
      // Update active assistant if it's the one being updated
      const activeAssistant = get().activeAssistant
      if (activeAssistant && activeAssistant.id === assistantId) {
        const updatedAssistant = allAssistants.find(a => a.id === assistantId)
        if (updatedAssistant) {
          set({ activeAssistant: updatedAssistant })
        }
      }
    } catch (error) {
      console.error('Error updating assistant:', error)
    }
  },

  deleteAssistant: (assistantId) => {
    try {
      const customAssistants = get().customAssistants.filter(a => a.id !== assistantId)
      localStorage.setItem('customAssistants', JSON.stringify(customAssistants))
      
      set({
        customAssistants,
        assistants: [...DEFAULT_ASSISTANTS, ...customAssistants]
      })
      
      // Clear active assistant if it was deleted
      const activeAssistant = get().activeAssistant
      if (activeAssistant && activeAssistant.id === assistantId) {
        set({ activeAssistant: null })
        localStorage.removeItem('activeAssistantId')
      }
    } catch (error) {
      console.error('Error deleting assistant:', error)
    }
  },

  getAssistantById: (assistantId) => {
    return get().assistants.find(a => a.id === assistantId)
  }
}))