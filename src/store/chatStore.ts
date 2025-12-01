import { create } from 'zustand'
import { ChatState } from './chat/types'
import { loadSavedModel } from './chat/utils'
import { createPromptActions } from './chat/promptActions'
import { createConversationActions } from './chat/conversationActions'
import { createMessageActions } from './chat/messageActions'

export const useChatStore = create<ChatState>((set, get) => ({
  // Initial state
  conversations: [],
  currentConversationId: null,
  messages: [],
  isLoading: false,
  selectedModel: loadSavedModel(),
  streamingMessage: '',
  promptManager: null,

  // Prompt Manager actions
  ...createPromptActions(set, get, {} as any),

  // Conversation actions
  ...createConversationActions(set, get, {} as any),

  // Message actions
  ...createMessageActions(set, get, {} as any)
}))