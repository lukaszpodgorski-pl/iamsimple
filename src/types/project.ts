export interface Project {
  id: string
  name: string
  description?: string
  color: string
  created_at: number
  updated_at: number
  archived: number
}

export interface ProjectDocument {
  id: string
  project_id: string
  title: string
  content: string
  order_index: number
  created_at: number
  updated_at: number
}

export interface ProjectContext {
  project: Project
  documents: ProjectDocument[]
  estimatedTokens: number
  totalDocuments: number
  includedDocuments: number
}

export interface CreateProjectData {
  name: string
  description?: string
  color?: string
}

export interface UpdateProjectData {
  name?: string
  description?: string
  color?: string
  archived?: boolean
}

export interface CreateDocumentData {
  title: string
  content?: string
}

export interface UpdateDocumentData {
  title?: string
  content?: string
}