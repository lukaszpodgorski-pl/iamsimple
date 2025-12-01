import { create } from 'zustand'
import { electronService } from '../services/electronService'
import type { Project, ProjectDocument, CreateProjectData, UpdateProjectData, CreateDocumentData, UpdateDocumentData } from '../types/project'

interface ProjectState {
  projects: Project[]
  currentProjectId: string | null
  documents: ProjectDocument[]
  isLoading: boolean
  
  // Project CRUD
  loadProjects: (includeArchived?: boolean) => Promise<void>
  createProject: (data: CreateProjectData) => Promise<void>
  updateProject: (id: string, data: UpdateProjectData) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  setCurrentProject: (id: string | null) => void
  
  // Document CRUD
  loadDocuments: (projectId: string) => Promise<void>
  createDocument: (projectId: string, data: CreateDocumentData) => Promise<void>
  updateDocument: (id: string, data: UpdateDocumentData) => Promise<void>
  deleteDocument: (id: string) => Promise<void>
  reorderDocuments: (projectId: string, documentIds: string[]) => Promise<void>
  
  // Conversation associations
  attachProjectToConversation: (conversationId: string, projectId: string) => Promise<void>
  detachProjectFromConversation: (conversationId: string, projectId: string) => Promise<void>
  getConversationProjects: (conversationId: string) => Promise<Project[]>
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  currentProjectId: null,
  documents: [],
  isLoading: false,
  
  loadProjects: async (includeArchived = false) => {
    try {
      set({ isLoading: true })
      const projects = await electronService.getProjects(includeArchived)
      set({ projects, isLoading: false })
    } catch (error) {
      console.error('Error loading projects:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  createProject: async (data) => {
    try {
      set({ isLoading: true })
      const project = await electronService.createProject(data)
      set((state) => ({
        projects: [project, ...state.projects],
        isLoading: false
      }))
    } catch (error) {
      console.error('Error creating project:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  updateProject: async (id, data) => {
    try {
      set({ isLoading: true })
      const updatedProject = await electronService.updateProject(id, data)
      set((state) => ({
        projects: state.projects.map((p) => 
          p.id === id ? updatedProject : p
        ),
        isLoading: false
      }))
    } catch (error) {
      console.error('Error updating project:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  deleteProject: async (id) => {
    try {
      set({ isLoading: true })
      await electronService.deleteProject(id)
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
        documents: state.currentProjectId === id ? [] : state.documents,
        isLoading: false
      }))
    } catch (error) {
      console.error('Error deleting project:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  setCurrentProject: (id) => {
    set({ currentProjectId: id })
    if (id) {
      get().loadDocuments(id)
    } else {
      set({ documents: [] })
    }
  },
  
  loadDocuments: async (projectId) => {
    try {
      set({ isLoading: true })
      const documents = await electronService.getProjectDocuments(projectId)
      set({ documents, isLoading: false })
    } catch (error) {
      console.error('Error loading documents:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  createDocument: async (projectId, data) => {
    try {
      set({ isLoading: true })
      const document = await electronService.createDocument(projectId, data)
      set((state) => ({
        documents: [...state.documents, document],
        isLoading: false
      }))
    } catch (error) {
      console.error('Error creating document:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  updateDocument: async (id, data) => {
    try {
      set({ isLoading: true })
      const updatedDocument = await electronService.updateDocument(id, data)
      set((state) => ({
        documents: state.documents.map((d) => 
          d.id === id ? updatedDocument : d
        ),
        isLoading: false
      }))
    } catch (error) {
      console.error('Error updating document:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  deleteDocument: async (id) => {
    try {
      set({ isLoading: true })
      await electronService.deleteDocument(id)
      set((state) => ({
        documents: state.documents.filter((d) => d.id !== id),
        isLoading: false
      }))
    } catch (error) {
      console.error('Error deleting document:', error)
      set({ isLoading: false })
      throw error
    }
  },
  
  reorderDocuments: async (projectId, documentIds) => {
    try {
      await electronService.reorderDocuments(projectId, documentIds)
      // Reload documents to get updated order
      await get().loadDocuments(projectId)
    } catch (error) {
      console.error('Error reordering documents:', error)
      throw error
    }
  },
  
  attachProjectToConversation: async (conversationId, projectId) => {
    try {
      await electronService.attachProjectToConversation(conversationId, projectId)
    } catch (error) {
      console.error('Error attaching project to conversation:', error)
      throw error
    }
  },
  
  detachProjectFromConversation: async (conversationId, projectId) => {
    try {
      await electronService.detachProjectFromConversation(conversationId, projectId)
    } catch (error) {
      console.error('Error detaching project from conversation:', error)
      throw error
    }
  },
  
  getConversationProjects: async (conversationId) => {
    try {
      return await electronService.getConversationProjects(conversationId)
    } catch (error) {
      console.error('Error getting conversation projects:', error)
      throw error
    }
  }
}))