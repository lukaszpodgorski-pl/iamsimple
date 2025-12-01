/**
 * MCP (Model Context Protocol) Service
 * Manages connections to MCP servers and facilitates communication
 * This service delegates to Electron main process via IPC
 */

import { electronService } from './electronService'
import type {
  MCPServerConfig,
  MCPServerStatus,
  MCPResource,
  MCPTool,
  MCPPrompt,
  MCPToolCall,
  MCPToolResult,
  MCPResourceContent
} from '../types/mcp'

class MCPService {
  /**
   * Connect to an MCP server
   */
  async connectServer(config: MCPServerConfig): Promise<void> {
    if (!config.enabled) {
      console.log(`[MCP] Server ${config.name} is disabled, skipping connection`)
      return
    }

    try {
      console.log(`[MCP] Connecting to server: ${config.name}`)
      const response = await electronService.mcp.connectServer(config)
      
      if (!response.success) {
        throw new Error(response.error || 'Unknown error')
      }
      
      console.log(`[MCP] Successfully connected to ${config.name}`)
    } catch (error) {
      console.error(`[MCP] Failed to connect to ${config.name}:`, error)
      throw error
    }
  }

  /**
   * Disconnect from an MCP server
   */
  async disconnectServer(serverId: string): Promise<void> {
    try {
      const response = await electronService.mcp.disconnectServer(serverId)
      
      if (!response.success) {
        throw new Error(response.error || 'Unknown error')
      }
      
      console.log(`[MCP] Disconnected from server: ${serverId}`)
    } catch (error) {
      console.error(`[MCP] Error disconnecting from ${serverId}:`, error)
      throw error
    }
  }

  /**
   * Disconnect all servers
   */
  async disconnectAllServers(): Promise<void> {
    const response = await electronService.mcp.disconnectAllServers()
    if (!response.success) {
      throw new Error('Failed to disconnect all servers')
    }
  }

  /**
   * List available resources from a server
   */
  async listResources(serverId: string): Promise<MCPResource[]> {
    try {
      const response = await electronService.mcp.listResources(serverId)
      
      if (!response.success) {
        console.error(`[MCP] Error listing resources from ${serverId}:`, response.error)
        return []
      }
      
      return response.resources || []
    } catch (error) {
      console.error(`[MCP] Error listing resources from ${serverId}:`, error)
      return []
    }
  }

  /**
   * List available tools from a server
   */
  async listTools(serverId: string): Promise<MCPTool[]> {
    try {
      const response = await electronService.mcp.listTools(serverId)
      
      if (!response.success) {
        console.error(`[MCP] Error listing tools from ${serverId}:`, response.error)
        return []
      }
      
      return response.tools || []
    } catch (error) {
      console.error(`[MCP] Error listing tools from ${serverId}:`, error)
      return []
    }
  }

  /**
   * List available prompts from a server
   */
  async listPrompts(serverId: string): Promise<MCPPrompt[]> {
    try {
      const response = await electronService.mcp.listPrompts(serverId)
      
      if (!response.success) {
        console.error(`[MCP] Error listing prompts from ${serverId}:`, response.error)
        return []
      }
      
      return response.prompts || []
    } catch (error) {
      console.error(`[MCP] Error listing prompts from ${serverId}:`, error)
      return []
    }
  }

  /**
   * Call a tool on a server
   */
  async callTool(serverId: string, toolCall: MCPToolCall): Promise<MCPToolResult> {
    try {
      console.log(`[MCP] Calling tool ${toolCall.name} on ${serverId}`)
      const response = await electronService.mcp.callTool(serverId, toolCall)

      if (!response.success && response.result) {
        return response.result
      }

      if (!response.success) {
        return {
          content: [{
            type: 'text',
            text: `Error calling tool: ${response.error || 'Unknown error'}`
          }],
          isError: true
        }
      }

      return response.result || {
        content: [{
          type: 'text',
          text: 'No result returned'
        }],
        isError: false
      }
    } catch (error) {
      console.error(`[MCP] Error calling tool ${toolCall.name}:`, error)
      return {
        content: [{
          type: 'text',
          text: `Error calling tool: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      }
    }
  }

  /**
   * Read a resource from a server
   */
  async readResource(serverId: string, uri: string): Promise<MCPResourceContent> {
    try {
      console.log(`[MCP] Reading resource ${uri} from ${serverId}`)
      const response = await electronService.mcp.readResource(serverId, uri)

      if (!response.success) {
        throw new Error(response.error || 'Unknown error')
      }

      return response.resource!
    } catch (error) {
      console.error(`[MCP] Error reading resource ${uri}:`, error)
      throw error
    }
  }

  /**
   * Get a prompt from a server
   */
  async getPrompt(serverId: string, name: string, args?: Record<string, string>): Promise<any> {
    try {
      console.log(`[MCP] Getting prompt ${name} from ${serverId}`)
      const response = await electronService.mcp.getPrompt(serverId, name, args)

      if (!response.success) {
        throw new Error(response.error || 'Unknown error')
      }

      return response.prompt
    } catch (error) {
      console.error(`[MCP] Error getting prompt ${name}:`, error)
      throw error
    }
  }

  /**
   * Get status of a server
   */
  async getServerStatus(serverId: string): Promise<MCPServerStatus | undefined> {
    const response = await electronService.mcp.getServerStatus(serverId)
    return response.status || undefined
  }

  /**
   * Get all server statuses
   */
  async getAllServerStatuses(): Promise<MCPServerStatus[]> {
    const response = await electronService.mcp.getAllServerStatuses()
    return response.statuses || []
  }

  /**
   * Get all connected servers
   */
  async getConnectedServers(): Promise<string[]> {
    const response = await electronService.mcp.getConnectedServers()
    return response.servers || []
  }

  /**
   * Get all available tools from all connected servers
   */
  async getAllTools(): Promise<Array<MCPTool & { serverId: string }>> {
    const response = await electronService.mcp.getAllTools()
    return response.tools || []
  }

  /**
   * Check if a server is connected
   */
  async isServerConnected(serverId: string): Promise<boolean> {
    const response = await electronService.mcp.isServerConnected(serverId)
    return response.connected || false
  }
}

export const mcpService = new MCPService()