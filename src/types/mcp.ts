/**
 * MCP (Model Context Protocol) types and interfaces
 * Based on the MCP specification from modelcontextprotocol.io
 */

export interface MCPServerConfig {
  id: string
  name: string
  command: string // e.g., "python" or "node"
  args: string[] // e.g., ["server.py"] or ["server.js"]
  env?: Record<string, string> // Environment variables
  enabled: boolean
  description?: string
}

export interface MCPResource {
  uri: string
  name: string
  description?: string
  mimeType?: string
}

export interface MCPTool {
  name: string
  description?: string
  inputSchema: {
    type: string
    properties?: Record<string, any>
    required?: string[]
  }
}

export interface MCPPrompt {
  name: string
  description?: string
  arguments?: Array<{
    name: string
    description?: string
    required?: boolean
  }>
}

export interface MCPServerCapabilities {
  resources?: {
    subscribe?: boolean
    listChanged?: boolean
  }
  tools?: {
    listChanged?: boolean
  }
  prompts?: {
    listChanged?: boolean
  }
}

export interface MCPServerInfo {
  name: string
  version: string
  protocolVersion?: string
  capabilities?: MCPServerCapabilities
}

export interface MCPServerStatus {
  id: string
  connected: boolean
  error?: string
  info?: MCPServerInfo
  resources: MCPResource[]
  tools: MCPTool[]
  prompts: MCPPrompt[]
}

export interface MCPToolCall {
  name: string
  arguments: Record<string, any>
}

export interface MCPToolResult {
  content: Array<{
    type: 'text' | 'image' | 'resource'
    text?: string
    data?: string
    mimeType?: string
  }>
  isError?: boolean
}

export interface MCPResourceContent {
  uri: string
  mimeType?: string
  text?: string
  blob?: string
}