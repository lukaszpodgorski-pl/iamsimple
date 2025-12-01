import { Message } from '../types/chat'
import { apiLogger } from './apiLogger'
import { createApiErrorFromResponse, createApiErrorFromException, ApiError } from './apiErrors'
import { MCPTool, MCPToolCall, MCPToolResult } from '../types/mcp'
import { mcpService } from './mcpService'

export interface AIServiceConfig {
  provider: 'openai' | 'claude' | 'openrouter' | 'ollama'
  model: string
  apiKey?: string
  endpoint?: string
  temperature?: number
  maxTokens?: number
  caCertificate?: string
  mcpTools?: Array<MCPTool & { serverId: string }>
  enableMCPTools?: boolean
}

export interface AIResponse {
  content: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
  toolCalls?: Array<{
    id: string
    name: string
    arguments: Record<string, any>
  }>
  stopReason?: string
}

export interface ToolResult {
  toolCallId: string
  content: string
  isError?: boolean
}

class AIService {
  private abortController: AbortController | null = null

  abort() {
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
  }

  /**
   * Convert MCP tools to Claude format
   */
  private convertMCPToolsToClaude(mcpTools: Array<MCPTool & { serverId: string }>): any[] {
    return mcpTools.map(tool => ({
      name: tool.name,
      description: tool.description || `MCP tool: ${tool.name}`,
      input_schema: tool.inputSchema
    }))
  }

  /**
   * Convert MCP tools to OpenAI format
   */
  private convertMCPToolsToOpenAI(mcpTools: Array<MCPTool & { serverId: string }>): any[] {
    return mcpTools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description || `MCP tool: ${tool.name}`,
        parameters: tool.inputSchema
      }
    }))
  }

  /**
   * Execute MCP tool call
   */
  // @ts-expect-error - Method reserved for future use
  private async executeMCPToolCall(
    toolName: string,
    toolArgs: Record<string, any>,
    mcpTools: Array<MCPTool & { serverId: string }>
  ): Promise<MCPToolResult> {
    // Find the tool and its server
    const tool = mcpTools.find(t => t.name === toolName)
    if (!tool) {
      return {
        content: [{
          type: 'text',
          text: `Error: Tool ${toolName} not found`
        }],
        isError: true
      }
    }

    // Call the tool on its server
    const toolCall: MCPToolCall = {
      name: toolName,
      arguments: toolArgs
    }

    return await mcpService.callTool(tool.serverId, toolCall)
  }

  async sendMessage(
    messages: Message[],
    config: AIServiceConfig,
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    // Create new AbortController for this request
    this.abortController = new AbortController()
    
    try {
      switch (config.provider) {
        case 'openai':
          return await this.sendToOpenAI(messages, config, onChunk)
        case 'claude':
          return await this.sendToClaude(messages, config, onChunk)
        case 'openrouter':
          return await this.sendToOpenRouter(messages, config, onChunk)
        case 'ollama':
          return await this.sendToOllama(messages, config, onChunk)
        default:
          throw new Error(`Unsupported provider: ${config.provider}`)
      }
    } catch (error) {
      // Check if it's an abort error
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Generation stopped by user')
      }
      throw error
    } finally {
      this.abortController = null
    }
  }

  private decodeBase64(base64: string): string {
    try {
      return atob(base64)
    } catch (error) {
      throw new Error('Failed to decode base64 content')
    }
  }

  private formatMessageForOpenAI(message: Message) {
    if (!message.attachments || message.attachments.length === 0) {
      return {
        role: message.role,
        content: message.content
      }
    }

    // Handle messages with attachments
    let textContent = message.content
    const imageContent: any[] = []

    for (const attachment of message.attachments) {
      if (attachment.type === 'image') {
        imageContent.push({
          type: 'image_url',
          image_url: {
            url: `data:${attachment.mimeType};base64,${attachment.data}`
          }
        })
      } else if (attachment.type === 'file') {
        // Add file content as text
        try {
          const fileContent = this.decodeBase64(attachment.data)
          textContent = `File: ${attachment.name}\n\`\`\`\n${fileContent}\n\`\`\`\n\n${textContent}`
        } catch (error) {
          textContent = `File: ${attachment.name} (binary file, ${attachment.size} bytes)\n\n${textContent}`
        }
      }
    }

    // If we have images, use multi-part content
    if (imageContent.length > 0) {
      return {
        role: message.role,
        content: [
          { type: 'text', text: textContent },
          ...imageContent
        ]
      }
    }

    // Otherwise, just return text
    return {
      role: message.role,
      content: textContent
    }
  }

  private formatMessageForClaude(message: Message) {
    if (!message.attachments || message.attachments.length === 0) {
      return {
        role: message.role,
        content: message.content
      }
    }

    // Handle messages with attachments
    let textContent = message.content
    const imageContent: any[] = []

    for (const attachment of message.attachments) {
      if (attachment.type === 'image') {
        imageContent.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: attachment.mimeType,
            data: attachment.data
          }
        })
      } else if (attachment.type === 'file') {
        // Add file content as text
        try {
          const fileContent = this.decodeBase64(attachment.data)
          textContent = `File: ${attachment.name}\n\`\`\`\n${fileContent}\n\`\`\`\n\n${textContent}`
        } catch (error) {
          textContent = `File: ${attachment.name} (binary file, ${attachment.size} bytes)\n\n${textContent}`
        }
      }
    }

    // Claude always uses multi-part content when there are attachments
    if (imageContent.length > 0) {
      return {
        role: message.role,
        content: [
          ...imageContent,
          {
            type: 'text',
            text: textContent
          }
        ]
      }
    }

    return {
      role: message.role,
      content: textContent
    }
  }

  private async sendToOpenAI(
    messages: Message[],
    config: AIServiceConfig,
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    const startTime = Date.now()
    const requestData = {
      model: config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content.substring(0, 100) + '...' : '[complex content]'
      })),
      temperature: config.temperature ?? 0.7,
      max_tokens: config.maxTokens ?? 4096,
      stream: !!onChunk,
      tools: config.mcpTools && config.enableMCPTools ? `${config.mcpTools.length} MCP tools` : undefined
    }
    const logId = apiLogger.logRequest('openai', 'https://api.openai.com/v1/chat/completions', 'POST', requestData)

    try {
      const requestBody: any = {
        model: config.model,
        messages: messages.map(m => this.formatMessageForOpenAI(m)),
        temperature: config.temperature ?? 0.7,
        max_tokens: config.maxTokens ?? 4096,
        stream: !!onChunk,
        stream_options: onChunk ? { include_usage: true } : undefined
      }

      // Add MCP tools if available and enabled
      if (config.mcpTools && config.enableMCPTools && config.mcpTools.length > 0) {
        requestBody.tools = this.convertMCPToolsToOpenAI(config.mcpTools)
        console.log(`[AIService] OpenAI: Added ${config.mcpTools.length} MCP tools to request`)
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify(requestBody),
        signal: this.abortController?.signal
      })

      if (!response.ok) {
        const duration = Date.now() - startTime
        const apiError = await createApiErrorFromResponse(response, 'OpenAI')
        apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        throw apiError
      }

      if (onChunk && response.body) {
        const result = await this.handleStreamResponse(response.body, onChunk, 'openai', config)
        const duration = Date.now() - startTime
        console.log('[AIService] OpenAI stream result usage:', result.usage)
        apiLogger.logResponse(logId, response.status, response.statusText, { 
          responseLength: result.content.length,
          preview: result.content.substring(0, 200) + '...',
          usage: result.usage
        }, duration)
        return result
      } else {
        const data = await response.json()
        const duration = Date.now() - startTime
        console.log('[AIService] OpenAI non-stream response:', data)

        const message = data.choices[0].message
        
        // Check for tool calls
        if (message.tool_calls && message.tool_calls.length > 0 && config.mcpTools) {
          console.log(`[AIService] OpenAI returned ${message.tool_calls.length} tool calls`)
          
          apiLogger.logResponse(logId, response.status, response.statusText, {
            toolCalls: message.tool_calls.length,
            usage: data.usage
          }, duration)
          
          return {
            content: message.content || '',
            usage: data.usage ? {
              inputTokens: data.usage.prompt_tokens,
              outputTokens: data.usage.completion_tokens
            } : undefined,
            toolCalls: message.tool_calls.map((tc: any) => ({
              id: tc.id,
              name: tc.function.name,
              arguments: JSON.parse(tc.function.arguments)
            })),
            stopReason: data.choices[0].finish_reason
          }
        }

        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: message.content?.length || 0,
          preview: (message.content?.substring(0, 200) || '') + '...',
          usage: data.usage
        }, duration)
        
        return {
          content: message.content || '',
          usage: data.usage ? {
            inputTokens: data.usage.prompt_tokens,
            outputTokens: data.usage.completion_tokens
          } : undefined,
          stopReason: data.choices[0].finish_reason
        }
      }
    } catch (error) {
      const duration = Date.now() - startTime
      
      // If it's already an ApiError, just rethrow it
      if (error instanceof ApiError) {
        apiLogger.logError(logId, error.message, duration)
        throw error
      }
      
      // Convert to ApiError
      const apiError = createApiErrorFromException(error, 'OpenAI')
      apiLogger.logError(logId, apiError.message, duration)
      throw apiError
    }
  }

  private async sendToClaude(
    messages: Message[],
    config: AIServiceConfig,
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    const startTime = Date.now()
    
    // Claude API requires system prompt as separate parameter, not in messages array
    const systemMessage = messages.find(m => m.role === 'system')
    const userMessages = messages.filter(m => m.role !== 'system')
    
    const requestData = {
      model: config.model,
      messages: userMessages.map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content.substring(0, 100) + '...' : '[complex content]'
      })),
      temperature: config.temperature ?? 0.7,
      max_tokens: config.maxTokens ?? 4096,
      stream: !!onChunk,
      system: systemMessage ? 'System prompt present' : undefined,
      tools: config.mcpTools && config.enableMCPTools ? `${config.mcpTools.length} MCP tools` : undefined
    }
    const logId = apiLogger.logRequest('claude', 'https://api.anthropic.com/v1/messages', 'POST', requestData)

    try {
      const requestBody: any = {
        model: config.model,
        messages: userMessages.map(m => this.formatMessageForClaude(m)),
        temperature: config.temperature ?? 0.7,
        max_tokens: config.maxTokens ?? 4096,
        stream: !!onChunk
      }
      
      // Add system prompt if present
      if (systemMessage) {
        requestBody.system = systemMessage.content
      }

      // Add MCP tools if available and enabled
      if (config.mcpTools && config.enableMCPTools && config.mcpTools.length > 0) {
        requestBody.tools = this.convertMCPToolsToClaude(config.mcpTools)
        console.log(`[AIService] Claude: Added ${config.mcpTools.length} MCP tools to request`)
      }
      
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey!,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify(requestBody),
        signal: this.abortController?.signal
      })

      if (!response.ok) {
        const duration = Date.now() - startTime
        const apiError = await createApiErrorFromResponse(response, 'Claude')
        apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        throw apiError
      }

      if (onChunk && response.body) {
        const result = await this.handleStreamResponse(response.body, onChunk, 'claude', config)
        const duration = Date.now() - startTime
        console.log('[AIService] Claude stream result usage:', result.usage)
        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: result.content.length,
          preview: result.content.substring(0, 200) + '...',
          usage: result.usage
        }, duration)
        return result
      } else {
        const data = await response.json()
        const duration = Date.now() - startTime
        console.log('[AIService] Claude non-stream response:', data)
        
        // Check for tool calls
        const toolUseBlocks = data.content.filter((block: any) => block.type === 'tool_use')
        const textBlock = data.content.find((block: any) => block.type === 'text')
        
        if (toolUseBlocks.length > 0 && config.mcpTools) {
          console.log(`[AIService] Claude returned ${toolUseBlocks.length} tool calls`)
          
          apiLogger.logResponse(logId, response.status, response.statusText, {
            toolCalls: toolUseBlocks.length,
            usage: data.usage
          }, duration)
          
          return {
            content: textBlock?.text || '',
            usage: data.usage ? {
              inputTokens: data.usage.input_tokens,
              outputTokens: data.usage.output_tokens
            } : undefined,
            toolCalls: toolUseBlocks.map((block: any) => ({
              id: block.id,
              name: block.name,
              arguments: block.input
            })),
            stopReason: data.stop_reason
          }
        }
        
        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: textBlock?.text?.length || 0,
          preview: (textBlock?.text?.substring(0, 200) || '') + '...',
          usage: data.usage
        }, duration)
        
        return {
          content: textBlock?.text || '',
          usage: data.usage ? {
            inputTokens: data.usage.input_tokens,
            outputTokens: data.usage.output_tokens
          } : undefined,
          stopReason: data.stop_reason
        }
      }
    } catch (error) {
      const duration = Date.now() - startTime
      
      // If it's already an ApiError, just rethrow it
      if (error instanceof ApiError) {
        apiLogger.logError(logId, error.message, duration)
        throw error
      }
      
      // Convert to ApiError
      const apiError = createApiErrorFromException(error, 'Claude')
      apiLogger.logError(logId, apiError.message, duration)
      throw apiError
    }
  }

  private async sendToOpenRouter(
    messages: Message[],
    config: AIServiceConfig,
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    const startTime = Date.now()
    const requestData = {
      model: config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content.substring(0, 100) + '...' : '[complex content]'
      })),
      temperature: config.temperature ?? 0.7,
      max_tokens: config.maxTokens ?? 4096,
      stream: !!onChunk,
      tools: config.mcpTools && config.enableMCPTools ? `${config.mcpTools.length} MCP tools` : undefined
    }
    const logId = apiLogger.logRequest('openrouter', 'https://openrouter.ai/api/v1/chat/completions', 'POST', requestData)

    try {
      const requestBody: any = {
        model: config.model,
        messages: messages.map(m => this.formatMessageForOpenAI(m)),
        temperature: config.temperature ?? 0.7,
        max_tokens: config.maxTokens ?? 4096,
        stream: !!onChunk
      }

      // Add MCP tools if available and enabled
      if (config.mcpTools && config.enableMCPTools && config.mcpTools.length > 0) {
        requestBody.tools = this.convertMCPToolsToOpenAI(config.mcpTools)
        console.log(`[AIService] OpenRouter: Added ${config.mcpTools.length} MCP tools to request`)
      }

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
          'HTTP-Referer': 'https://iamsimple.app',
          'X-Title': 'I am Simple'
        },
        body: JSON.stringify(requestBody),
        signal: this.abortController?.signal
      })

      if (!response.ok) {
        const duration = Date.now() - startTime
        const apiError = await createApiErrorFromResponse(response, 'OpenRouter')
        apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        throw apiError
      }

      if (onChunk && response.body) {
        const result = await this.handleStreamResponse(response.body, onChunk, 'openai', config)
        const duration = Date.now() - startTime
        console.log('[AIService] OpenRouter stream result usage:', result.usage)
        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: result.content.length,
          preview: result.content.substring(0, 200) + '...',
          usage: result.usage
        }, duration)
        return result
      } else {
        const data = await response.json()
        const duration = Date.now() - startTime
        console.log('[AIService] OpenRouter non-stream response:', data)

        const message = data.choices[0].message
        
        // Check for tool calls (OpenRouter uses OpenAI format)
        if (message.tool_calls && message.tool_calls.length > 0 && config.mcpTools) {
          console.log(`[AIService] OpenRouter returned ${message.tool_calls.length} tool calls`)
          
          apiLogger.logResponse(logId, response.status, response.statusText, {
            toolCalls: message.tool_calls.length,
            usage: data.usage
          }, duration)
          
          return {
            content: message.content || '',
            usage: data.usage ? {
              inputTokens: data.usage.prompt_tokens,
              outputTokens: data.usage.completion_tokens
            } : undefined,
            toolCalls: message.tool_calls.map((tc: any) => ({
              id: tc.id,
              name: tc.function.name,
              arguments: JSON.parse(tc.function.arguments)
            })),
            stopReason: data.choices[0].finish_reason
          }
        }

        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: message.content?.length || 0,
          preview: (message.content?.substring(0, 200) || '') + '...',
          usage: data.usage
        }, duration)
        
        return {
          content: message.content || '',
          usage: data.usage ? {
            inputTokens: data.usage.prompt_tokens,
            outputTokens: data.usage.completion_tokens
          } : undefined,
          stopReason: data.choices[0].finish_reason
        }
      }
    } catch (error) {
      const duration = Date.now() - startTime
      
      // If it's already an ApiError, just rethrow it
      if (error instanceof ApiError) {
        apiLogger.logError(logId, error.message, duration)
        throw error
      }
      
      // Convert to ApiError
      const apiError = createApiErrorFromException(error, 'OpenRouter')
      apiLogger.logError(logId, apiError.message, duration)
      throw apiError
    }
  }

  private async sendToOllama(
    messages: Message[],
    config: AIServiceConfig,
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    const endpoint = config.endpoint ?? 'http://localhost:11434'
    const startTime = Date.now()
    
    // Ollama supports images with llava models and text files
    const formattedMessages = messages.map(m => {
      let content = m.content
      const msg: any = {
        role: m.role,
        content: content
      }
      
      // Handle attachments
      if (m.attachments && m.attachments.length > 0) {
        // Add images
        const images = m.attachments
          .filter(a => a.type === 'image')
          .map(a => a.data)
        
        if (images.length > 0) {
          msg.images = images
        }

        // Add file content as text
        const files = m.attachments.filter(a => a.type === 'file')
        if (files.length > 0) {
          for (const file of files) {
            try {
              const fileContent = this.decodeBase64(file.data)
              content = `File: ${file.name}\n\`\`\`\n${fileContent}\n\`\`\`\n\n${content}`
            } catch (error) {
              content = `File: ${file.name} (binary file, ${file.size} bytes)\n\n${content}`
            }
          }
          msg.content = content
        }
      }
      
      return msg
    })

    const requestData = {
      model: config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content.substring(0, 100) + '...'
      })),
      stream: !!onChunk
    }
    const logId = apiLogger.logRequest('ollama', `${endpoint}/api/chat`, 'POST', requestData)

    try {
      const response = await fetch(`${endpoint}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.model,
          messages: formattedMessages,
          stream: !!onChunk
        }),
        signal: this.abortController?.signal
      })

      if (!response.ok) {
        const duration = Date.now() - startTime
        const apiError = await createApiErrorFromResponse(response, 'Ollama')
        apiLogger.logResponse(logId, response.status, response.statusText, apiError.toJSON(), duration)
        throw apiError
      }

      if (onChunk && response.body) {
        const result = await this.handleStreamResponse(response.body, onChunk, 'ollama', config)
        const duration = Date.now() - startTime
        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: result.content.length,
          preview: result.content.substring(0, 200) + '...'
        }, duration)
        return result
      } else {
        const data = await response.json()
        const duration = Date.now() - startTime
        apiLogger.logResponse(logId, response.status, response.statusText, {
          responseLength: data.message.content.length,
          preview: data.message.content.substring(0, 200) + '...'
        }, duration)
        // Ollama doesn't provide token counts
        return {
          content: data.message.content
        }
      }
    } catch (error) {
      const duration = Date.now() - startTime
      
      // If it's already an ApiError, just rethrow it
      if (error instanceof ApiError) {
        apiLogger.logError(logId, error.message, duration)
        throw error
      }
      
      // Convert to ApiError
      const apiError = createApiErrorFromException(error, 'Ollama')
      apiLogger.logError(logId, apiError.message, duration)
      throw apiError
    }
  }

  private async handleStreamResponse(
    body: ReadableStream<Uint8Array>,
    onChunk: (chunk: string) => void,
    provider: 'openai' | 'claude' | 'ollama',
    // @ts-expect-error - Parameter reserved for future use
    config?: AIServiceConfig
  ): Promise<AIResponse> {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let fullResponse = ''
    let usage: AIResponse['usage'] | undefined
    const toolCalls: Array<{ id: string; name: string; arguments: Record<string, any> }> = []
    let currentToolUse: any = null
    let stopReason: string | undefined

    try {
      while (true) {
        // Check if aborted
        if (this.abortController?.signal.aborted) {
          reader.cancel()
          throw new Error('AbortError')
        }

        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(line => line.trim() !== '')

        for (const line of lines) {
          if (provider === 'openai' || provider === 'claude') {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue

              try {
                const parsed = JSON.parse(data)
                let content = ''

                if (provider === 'openai') {
                  content = parsed.choices?.[0]?.delta?.content ?? ''
                  // Capture usage if present (OpenAI sends it in the last chunk with stream_options)
                  if (parsed.usage) {
                    usage = {
                      inputTokens: parsed.usage.prompt_tokens,
                      outputTokens: parsed.usage.completion_tokens
                    }
                    console.log('[AIService] OpenAI stream usage captured:', usage)
                  }
                } else if (provider === 'claude') {
                  // Handle different Claude streaming events
                  if (parsed.type === 'content_block_start') {
                    // New content block starting (could be text or tool_use)
                    if (parsed.content_block?.type === 'tool_use') {
                      currentToolUse = {
                        id: parsed.content_block.id,
                        name: parsed.content_block.name,
                        input: ''
                      }
                      console.log('[AIService] Claude stream: tool_use started:', currentToolUse.name)
                    }
                  } else if (parsed.type === 'content_block_delta') {
                    if (parsed.delta?.type === 'text_delta') {
                      // Text content
                      content = parsed.delta.text ?? ''
                    } else if (parsed.delta?.type === 'input_json_delta' && currentToolUse) {
                      // Tool input being streamed
                      currentToolUse.input += parsed.delta.partial_json ?? ''
                    }
                  } else if (parsed.type === 'content_block_stop') {
                    // Content block finished
                    if (currentToolUse) {
                      try {
                        // Handle empty input (tool with no arguments)
                        const inputToParse = currentToolUse.input.trim() || '{}'
                        const parsedInput = JSON.parse(inputToParse)
                        toolCalls.push({
                          id: currentToolUse.id,
                          name: currentToolUse.name,
                          arguments: parsedInput
                        })
                        console.log('[AIService] Claude stream: tool_use completed:', currentToolUse.name, 'args:', parsedInput)
                      } catch (e) {
                        console.error('[AIService] Failed to parse tool input for', currentToolUse.name, ':', e)
                        console.error('[AIService] Partial input was:', currentToolUse.input)
                        // Add tool with empty args on parse error
                        toolCalls.push({
                          id: currentToolUse.id,
                          name: currentToolUse.name,
                          arguments: {}
                        })
                      }
                      currentToolUse = null
                    }
                  } else if (parsed.type === 'message_delta') {
                    if (parsed.usage) {
                      // Claude sends usage in message_delta event
                      usage = {
                        inputTokens: parsed.usage.input_tokens || 0,
                        outputTokens: parsed.usage.output_tokens || 0
                      }
                      console.log('[AIService] Claude stream usage captured:', usage)
                    }
                    if (parsed.delta?.stop_reason) {
                      stopReason = parsed.delta.stop_reason
                    }
                  }
                }

                if (content) {
                  fullResponse += content
                  onChunk(content)
                }
              } catch (e) {
                console.error('Error parsing stream data:', e)
              }
            }
          } else if (provider === 'ollama') {
            try {
              const parsed = JSON.parse(line)
              const content = parsed.message?.content ?? ''
              if (content) {
                fullResponse += content
                onChunk(content)
              }
            } catch (e) {
              console.error('Error parsing Ollama stream:', e)
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    console.log('[AIService] Final stream usage before return:', usage)
    console.log('[AIService] Final stream toolCalls:', toolCalls)
    
    return {
      content: fullResponse,
      usage,
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
      stopReason
    }
  }
}

export const aiService = new AIService()