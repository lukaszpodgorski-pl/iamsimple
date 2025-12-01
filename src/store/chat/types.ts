import { Conversation, Message, AIModel, MessageAttachment } from '../../types/chat'
import { SystemPromptManager } from '../../services/systemPrompt'

export interface ChatState {
  conversations: Conversation[]
  currentConversationId: string | null
  messages: Message[]
  isLoading: boolean
  selectedModel: AIModel
  streamingMessage: string
  promptManager: SystemPromptManager | null
  
  loadConversations: () => Promise<void>
  createConversation: (title?: string) => Promise<void>
  selectConversation: (id: string) => Promise<void>
  deleteConversation: (id: string) => Promise<void>
  deleteAllConversations: () => Promise<void>
  sendMessage: (content: string, apiKey: string, attachments?: MessageAttachment[]) => Promise<void>
  editMessage: (messageId: string, newContent: string) => Promise<void>
  deleteMessage: (messageId: string) => Promise<void>
  regenerateMessage: (messageId: string, apiKey: string) => Promise<void>
  setSelectedModel: (model: AIModel) => void
  stopGeneration: () => void
  newConversation: () => Promise<void>
  clearStreamingMessage: () => void
  exportAllChats: () => Promise<string>
  getStorageSize: () => Promise<string>
  initializePromptManager: () => void
  updatePromptManager: () => void
}