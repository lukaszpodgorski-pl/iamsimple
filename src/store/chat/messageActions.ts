import { StateCreator } from 'zustand'
import { ChatState } from './types'
import { Message, MessageAttachment } from '../../types/chat'
import { electronService } from '../../services/electronService'
import { aiService, AIServiceConfig } from '../../services/aiService'
import { mcpService } from '../../services/mcpService'
import { useSettingsStore } from '../settingsStore'

export const createMessageActions: StateCreator<
  ChatState,
  [],
  [],
  Pick<ChatState, 'sendMessage' | 'editMessage' | 'deleteMessage' | 'regenerateMessage' | 'setSelectedModel' | 'stopGeneration' | 'clearStreamingMessage'>
> = (set, get) => ({
  sendMessage: async (content: string, apiKey: string, attachments: MessageAttachment[] = []) => {
    const { currentConversationId, selectedModel, messages, promptManager } = get()
    
    try {
      // Create conversation if none exists
      let conversationId = currentConversationId
      if (!conversationId) {
        const firstWords = content.split(' ').slice(0, 5).join(' ')
        await get().createConversation(firstWords)
        conversationId = get().currentConversationId!
      }

      // Save user message with attachments
      const userMessage = await electronService.saveMessage(
        conversationId,
        'user',
        content,
        attachments
      )
      
      set((state) => ({
        messages: [...state.messages, userMessage],
        isLoading: true,
        streamingMessage: ''
      }))

      // Get Ollama endpoint from settings if using Ollama provider
      const settings = useSettingsStore.getState()
      const ollamaEndpoint = selectedModel.provider === 'ollama'
        ? settings.ollamaEndpoint
        : undefined

      // Get projects attached to this conversation and add to prompt manager
      if (promptManager && conversationId) {
        try {
          const { useProjectStore } = await import('../projectStore')
          const projectStore = useProjectStore.getState()
          const conversationProjects = await projectStore.getConversationProjects(conversationId)
          
          if (conversationProjects.length > 0) {
            const allDocuments = []
            
            for (const project of conversationProjects) {
              await projectStore.loadDocuments(project.id)
              const projectDocs = projectStore.documents.filter(d => d.project_id === project.id)
              allDocuments.push(...projectDocs)
            }
            
            if (allDocuments.length > 0) {
              promptManager.addProjectContext(allDocuments.map(doc => ({
                id: doc.id,
                title: doc.title,
                content: doc.content
              })))
              console.log(`[ChatStore] Added ${allDocuments.length} project documents to context`)
            }
          }
        } catch (error) {
          console.error('[ChatStore] Error loading project context:', error)
        }
      }

      // Prepare messages for AI
      let messagesToSend: Message[]
      
      if (promptManager && messages.length === 0 && settings.environmentEnabled && settings.systemPromptEnabled) {
        // Use System Prompt Manager for first message
        const conversationMessages = [
          { role: 'user' as const, content: userMessage.content }
        ]
        
        // Format messages with system prompt using manager
        const formatted = promptManager.formatForAPI(conversationMessages)
        
        console.log('[ChatStore] Using System Prompt Manager:', {
          stats: promptManager.getStats(),
          formattedType: typeof formatted,
          isArray: Array.isArray(formatted)
        })
        
        // Handle different adapter return types
        let formattedMessages: any[]
        if (Array.isArray(formatted)) {
          // OpenAI, Llama, Mistral, Ollama, etc. return Message[]
          formattedMessages = formatted
        } else if (typeof formatted === 'object' && formatted !== null) {
          // Claude, Gemini, Cohere return { system/preamble: string, messages: Message[] }
          const obj = formatted as any
          if (obj.messages) {
            formattedMessages = [
              { role: 'system', content: obj.system || obj.system_instruction || obj.preamble },
              ...obj.messages
            ]
          } else {
            formattedMessages = conversationMessages
          }
        } else if (typeof formatted === 'string') {
          // Legacy models return string - wrap in single message
          formattedMessages = [{ role: 'system', content: formatted }]
        } else {
          formattedMessages = conversationMessages
        }
        
        // Convert formatted messages back to Message type
        messagesToSend = formattedMessages.map((msg: any, idx: number) => ({
          id: msg.role === 'system' ? 'system-' + Date.now() : userMessage.id,
          conversation_id: conversationId,
          role: msg.role,
          content: msg.content,
          timestamp: Date.now() - (formattedMessages.length - idx)
        }))
      } else {
        // For subsequent messages, just use conversation history
        messagesToSend = [...messages, userMessage]
      }

      // Get MCP tools if enabled
      let mcpTools: Awaited<ReturnType<typeof mcpService.getAllTools>> = []
      if (settings.mcpEnabled && settings.enableMCPTools) {
        try {
          mcpTools = await mcpService.getAllTools()
          console.log(`[ChatStore] Loaded ${mcpTools.length} MCP tools`)
        } catch (error) {
          console.error('[ChatStore] Error loading MCP tools:', error)
        }
      }

      // Prepare AI config
      const aiConfig: AIServiceConfig = {
        provider: selectedModel.provider,
        model: selectedModel.id,
        apiKey,
        endpoint: ollamaEndpoint,
        temperature: 0.7,
        maxTokens: 4096,
        mcpTools: mcpTools.length > 0 ? mcpTools : undefined,
        enableMCPTools: settings.enableMCPTools
      }

      // Call AI service with formatted messages
      let aiResponse = await aiService.sendMessage(
        messagesToSend,
        aiConfig,
        (chunk) => {
          // Update streaming message
          set((state) => ({
            streamingMessage: state.streamingMessage + chunk
          }))
        }
      )

      // Handle tool calls if present
      let toolCallCount = 0
      const maxToolCalls = settings.mcpToolsMaxCalls || 5
      
      while (aiResponse.toolCalls && aiResponse.toolCalls.length > 0 && toolCallCount < maxToolCalls) {
        console.log(`[ChatStore] Processing ${aiResponse.toolCalls.length} tool calls (attempt ${toolCallCount + 1}/${maxToolCalls})`)
        
        // Save assistant message with tool calls
        if (settings.mcpToolsShowInMessages) {
          const toolCallsMessage = await electronService.saveMessage(
            conversationId,
            'assistant',
            `🔧 Using ${aiResponse.toolCalls.length} tool(s): ${aiResponse.toolCalls.map(tc => tc.name).join(', ')}`,
            undefined,
            undefined,
            selectedModel.id
          )
          set((state) => ({
            messages: [...state.messages, toolCallsMessage]
          }))
        }

        // Execute each tool call
        const toolResults = []
        for (const toolCall of aiResponse.toolCalls) {
          try {
            console.log(`[ChatStore] Executing tool: ${toolCall.name}`, toolCall.arguments)
            
            // Find the tool to get its serverId
            const tool = mcpTools.find(t => t.name === toolCall.name)
            if (!tool) {
              toolResults.push({
                toolCallId: toolCall.id,
                content: `Error: Tool ${toolCall.name} not found`,
                isError: true
              })
              continue
            }

            // Call the tool
            const result = await mcpService.callTool(tool.serverId, {
              name: toolCall.name,
              arguments: toolCall.arguments
            })

            const resultText = result.content.map(c => c.text).join('\n')
            toolResults.push({
              toolCallId: toolCall.id,
              content: resultText,
              isError: result.isError
            })

            // Show tool result if enabled
            if (settings.mcpToolsShowInMessages) {
              const icon = result.isError ? '❌' : '✅'
              const toolResultMessage = await electronService.saveMessage(
                conversationId,
                'assistant',
                `${icon} ${toolCall.name}: ${resultText.substring(0, 200)}${resultText.length > 200 ? '...' : ''}`,
                undefined,
                undefined,
                selectedModel.id
              )
              set((state) => ({
                messages: [...state.messages, toolResultMessage]
              }))
            }
          } catch (error) {
            console.error(`[ChatStore] Error executing tool ${toolCall.name}:`, error)
            toolResults.push({
              toolCallId: toolCall.id,
              content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
              isError: true
            })
          }
        }

        // Add tool results to messages and continue conversation
        const toolResultsContent = toolResults.map(tr =>
          `Tool: ${aiResponse.toolCalls!.find(tc => tc.id === tr.toolCallId)?.name}\nResult: ${tr.content}`
        ).join('\n\n')

        const toolResultsMessage: Message = {
          id: 'tool-results-' + Date.now(),
          conversation_id: conversationId,
          role: 'user',
          content: toolResultsContent,
          timestamp: Date.now()
        }

        messagesToSend = [...messagesToSend, toolResultsMessage]
        toolCallCount++

        // Clear streaming message for next iteration
        set({ streamingMessage: '' })

        // Continue conversation with tool results
        aiResponse = await aiService.sendMessage(
          messagesToSend,
          aiConfig,
          (chunk) => {
            set((state) => ({
              streamingMessage: state.streamingMessage + chunk
            }))
          }
        )
      }

      if (toolCallCount >= maxToolCalls && aiResponse.toolCalls && aiResponse.toolCalls.length > 0) {
        console.warn(`[ChatStore] Reached maximum tool calls limit (${maxToolCalls})`)
      }

      console.log('[ChatStore] AI Response usage:', aiResponse.usage)

      // Save assistant message with token counts and model
      const tokenCounts = aiResponse.usage ? {
        input: aiResponse.usage.inputTokens,
        output: aiResponse.usage.outputTokens
      } : undefined

      console.log('[ChatStore] Token counts to save:', tokenCounts)

      const assistantMessage = await electronService.saveMessage(
        conversationId,
        'assistant',
        aiResponse.content,
        undefined, // no attachments for assistant
        tokenCounts,
        selectedModel.id // pass the model
      )

      console.log('[ChatStore] Saved assistant message:', {
        id: assistantMessage.id,
        hasTokenCounts: !!assistantMessage.tokenCounts,
        tokenCounts: assistantMessage.tokenCounts
      })

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isLoading: false,
        streamingMessage: ''
      }))
    } catch (error) {
      console.error('Error sending message:', error)
      set({ isLoading: false, streamingMessage: '' })
      throw error
    }
  },

  editMessage: async (messageId: string, newContent: string) => {
    try {
      await electronService.updateMessage(messageId, newContent)
      
      // Update local state
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.id === messageId ? { ...msg, content: newContent } : msg
        )
      }))
    } catch (error) {
      console.error('Error editing message:', error)
      throw error
    }
  },

  deleteMessage: async (messageId: string) => {
    try {
      await electronService.deleteMessage(messageId)
      
      // Update local state
      set((state) => ({
        messages: state.messages.filter((msg) => msg.id !== messageId)
      }))
    } catch (error) {
      console.error('Error deleting message:', error)
      throw error
    }
  },

  regenerateMessage: async (messageId: string, apiKey: string) => {
    const { messages, currentConversationId, selectedModel } = get()
    
    try {
      // Find the message and its index
      const messageIndex = messages.findIndex((msg) => msg.id === messageId)
      if (messageIndex === -1) return

      const message = messages[messageIndex]
      
      // Only regenerate assistant messages
      if (message.role !== 'assistant') return

      // Find the preceding user message
      let userMessageIndex = messageIndex - 1
      while (userMessageIndex >= 0 && messages[userMessageIndex].role !== 'user') {
        userMessageIndex--
      }
      
      if (userMessageIndex < 0) return

      // Delete the assistant message
      await get().deleteMessage(messageId)

      // Set loading state
      set({ isLoading: true, streamingMessage: '' })

      // Get Ollama endpoint from settings if using Ollama provider
      const settings = useSettingsStore.getState()
      const ollamaEndpoint = selectedModel.provider === 'ollama'
        ? settings.ollamaEndpoint
        : undefined

      // Prepare messages up to (but not including) the deleted assistant message
      const messagesToSend = messages.slice(0, messageIndex)

      // Call AI service
      const aiResponse = await aiService.sendMessage(
        messagesToSend,
        {
          provider: selectedModel.provider,
          model: selectedModel.id,
          apiKey,
          endpoint: ollamaEndpoint,
          temperature: 0.7,
          maxTokens: 4096
        },
        (chunk) => {
          set((state) => ({
            streamingMessage: state.streamingMessage + chunk
          }))
        }
      )

      // Save new assistant message
      const tokenCounts = aiResponse.usage ? {
        input: aiResponse.usage.inputTokens,
        output: aiResponse.usage.outputTokens
      } : undefined

      const newAssistantMessage = await electronService.saveMessage(
        currentConversationId!,
        'assistant',
        aiResponse.content,
        undefined,
        tokenCounts,
        selectedModel.id
      )

      set((state) => ({
        messages: [...state.messages, newAssistantMessage],
        isLoading: false,
        streamingMessage: ''
      }))
    } catch (error) {
      console.error('Error regenerating message:', error)
      set({ isLoading: false, streamingMessage: '' })
      throw error
    }
  },

  setSelectedModel: (model) => {
    try {
      localStorage.setItem('selectedModel', JSON.stringify(model))
    } catch (error) {
      console.error('Error saving model to localStorage:', error)
    }
    set({ selectedModel: model })
    
    // Reinitialize prompt manager for new model
    get().initializePromptManager()
  },

  stopGeneration: () => {
    aiService.abort()
    set({ isLoading: false, streamingMessage: '' })
  },

  clearStreamingMessage: () => {
    set({ streamingMessage: '' })
  }
})