export interface MessageAttachment {
  id: string
  type: 'image' | 'file'
  name: string
  mimeType: string
  size: number
  data: string // base64 encoded data
  url?: string // optional URL for display
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  model?: string
  attachments?: MessageAttachment[]
  tokenCounts?: {
    input?: number
    output?: number
  }
}

export interface Conversation {
  id: string
  title: string
  model: string
  created_at: number
  updated_at: number
}

export interface AIModel {
  id: string
  name: string
  provider: 'openai' | 'claude' | 'openrouter' | 'ollama'
  contextWindow: number
  description?: string
}

export const AVAILABLE_MODELS: AIModel[] = []