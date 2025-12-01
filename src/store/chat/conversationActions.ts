import { StateCreator } from 'zustand'
import { ChatState } from './types'
import { electronService } from '../../services/electronService'
import { MessageAttachment } from '../../types/chat'

export const createConversationActions: StateCreator<
  ChatState,
  [],
  [],
  Pick<ChatState, 'loadConversations' | 'createConversation' | 'selectConversation' | 'deleteConversation' | 'deleteAllConversations' | 'newConversation' | 'exportAllChats' | 'getStorageSize'>
> = (set, get) => ({
  loadConversations: async () => {
    try {
      const conversations = await electronService.getConversations()
      set({ conversations })
    } catch (error) {
      console.error('Error loading conversations:', error)
    }
  },

  createConversation: async (title = 'New Chat') => {
    try {
      const { selectedModel } = get()
      const conversation = await electronService.createConversation(
        title,
        selectedModel.id
      )
      
      set((state) => ({
        conversations: [conversation, ...state.conversations],
        currentConversationId: conversation.id,
        messages: []
      }))
    } catch (error) {
      console.error('Error creating conversation:', error)
      throw error
    }
  },

  selectConversation: async (id: string) => {
    try {
      const messages = await electronService.getMessages(id)
      console.log('[ChatStore] Loaded messages:', messages.map(m => ({
        id: m.id,
        role: m.role,
        hasTokenCounts: !!m.tokenCounts,
        tokenCounts: m.tokenCounts
      })))
      set({ currentConversationId: id, messages })
    } catch (error) {
      console.error('Error selecting conversation:', error)
    }
  },

  deleteConversation: async (id: string) => {
    try {
      await electronService.deleteConversation(id)
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        currentConversationId: state.currentConversationId === id ? null : state.currentConversationId,
        messages: state.currentConversationId === id ? [] : state.messages
      }))
    } catch (error) {
      console.error('Error deleting conversation:', error)
    }
  },

  deleteAllConversations: async () => {
    try {
      const { conversations } = get()
      // Delete all conversations one by one
      for (const conversation of conversations) {
        await electronService.deleteConversation(conversation.id)
      }
      set({
        conversations: [],
        currentConversationId: null,
        messages: []
      })
    } catch (error) {
      console.error('Error deleting all conversations:', error)
      throw error
    }
  },

  newConversation: async () => {
    await get().createConversation('New Chat')
    // Reset message count in prompt manager for new conversation
    const { promptManager } = get()
    if (promptManager) {
      promptManager.resetMessageCount()
      promptManager.forceRefresh()
    }
  },

  exportAllChats: async () => {
    try {
      const { conversations } = get()
      const exportData = []

      for (const conversation of conversations) {
        const messages = await electronService.getMessages(conversation.id)
        exportData.push({
          id: conversation.id,
          title: conversation.title,
          created_at: conversation.created_at,
          model: conversation.model,
          messages: messages.map(msg => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp,
            tokenCounts: msg.tokenCounts,
            model: msg.model,
            attachments: msg.attachments?.map((att: MessageAttachment) => ({
              type: att.type,
              name: att.name,
              data: att.data, // already in base64 format
              mimeType: att.mimeType
            }))
          }))
        })
      }

      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      console.error('Error exporting chats:', error)
      throw error
    }
  },

  getStorageSize: async () => {
    try {
      const { conversations } = get()
      let totalSize = 0

      // Calculate size of conversations metadata
      totalSize += JSON.stringify(conversations).length

      // Calculate size of all messages including attachments
      for (const conversation of conversations) {
        const messages = await electronService.getMessages(conversation.id)
        totalSize += JSON.stringify(messages).length
      }

      // Convert bytes to appropriate unit
      if (totalSize < 1024) {
        return `${totalSize} B`
      } else if (totalSize < 1024 * 1024) {
        return `${(totalSize / 1024).toFixed(2)} KB`
      } else if (totalSize < 1024 * 1024 * 1024) {
        return `${(totalSize / (1024 * 1024)).toFixed(2)} MB`
      } else {
        return `${(totalSize / (1024 * 1024 * 1024)).toFixed(2)} GB`
      }
    } catch (error) {
      console.error('Error calculating storage size:', error)
      return 'Unknown'
    }
  }
})