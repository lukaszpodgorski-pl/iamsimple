import { create } from 'zustand'
import { MCPServerConfig, MCPServerStatus } from '../../types/mcp'
import { mcpService } from '../../services/mcpService'
import { perfMonitor } from '../../utils/performance'

// Load/save helpers
const loadSettings = () => {
  try {
    const saved = localStorage.getItem('mcpSettings')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('[McpStore] Error loading settings:', error)
  }
  return {
    mcpEnabled: false,
    mcpServers: [],
    enableMCPTools: false,
    mcpToolsMaxCalls: 5,
    mcpToolsShowInMessages: true
  }
}

const saveSettings = (settings: Partial<McpSettings>) => {
  try {
    const current = loadSettings()
    const updated = { ...current, ...settings }
    localStorage.setItem('mcpSettings', JSON.stringify(updated))
  } catch (error) {
    console.error('[McpStore] Error saving settings:', error)
  }
}

interface McpSettings {
  mcpEnabled: boolean
  mcpServers: MCPServerConfig[]
  enableMCPTools: boolean
  mcpToolsMaxCalls: number
  mcpToolsShowInMessages: boolean
}

interface McpState extends McpSettings {
  mcpServerStatuses: MCPServerStatus[]

  // MCP server management
  setMcpEnabled: (enabled: boolean) => void
  addMcpServer: (server: MCPServerConfig) => void
  updateMcpServer: (id: string, server: MCPServerConfig) => void
  deleteMcpServer: (id: string) => void
  connectMcpServer: (id: string) => Promise<void>
  disconnectMcpServer: (id: string) => Promise<void>
  connectAllMcpServers: () => Promise<void>
  disconnectAllMcpServers: () => Promise<void>
  refreshMcpServerStatuses: () => Promise<void>

  // MCP Tools settings
  setEnableMCPTools: (enabled: boolean) => void
  setMcpToolsMaxCalls: (maxCalls: number) => void
  setMcpToolsShowInMessages: (show: boolean) => void
}

export const useMcpStore = create<McpState>((set, get) => ({
  ...loadSettings(),
  mcpServerStatuses: [],

  setMcpEnabled: (mcpEnabled) => {
    saveSettings({ mcpEnabled })
    set({ mcpEnabled })
    perfMonitor.logStateChange('McpStore', `MCP ${mcpEnabled ? 'enabled' : 'disabled'}`)

    if (mcpEnabled) {
      get().connectAllMcpServers()
    } else {
      get().disconnectAllMcpServers()
    }
  },

  addMcpServer: (server) => {
    const mcpServers = [...get().mcpServers, server]
    saveSettings({ mcpServers })
    set({ mcpServers })
    perfMonitor.logStateChange('McpStore', `Added MCP server: ${server.name}`)

    if (get().mcpEnabled && server.enabled) {
      get().connectMcpServer(server.id)
    }
  },

  updateMcpServer: (id, server) => {
    const mcpServers = get().mcpServers.map(s => s.id === id ? server : s)
    saveSettings({ mcpServers })
    set({ mcpServers })
    perfMonitor.logStateChange('McpStore', `Updated MCP server: ${server.name}`)

    mcpService.isServerConnected(id).then((wasConnected) => {
      if (wasConnected) {
        get().disconnectMcpServer(id).then(() => {
          if (server.enabled && get().mcpEnabled) {
            get().connectMcpServer(id)
          }
        })
      } else if (server.enabled && get().mcpEnabled) {
        get().connectMcpServer(id)
      }
    })
  },

  deleteMcpServer: (id) => {
    const mcpServers = get().mcpServers.filter(s => s.id !== id)
    saveSettings({ mcpServers })
    set({ mcpServers })
    perfMonitor.logStateChange('McpStore', `Deleted MCP server: ${id}`)

    mcpService.isServerConnected(id).then((isConnected) => {
      if (isConnected) {
        get().disconnectMcpServer(id)
      }
    })
  },

  connectMcpServer: async (id) => {
    const server = get().mcpServers.find(s => s.id === id)
    if (!server) {
      console.error(`[McpStore] Server ${id} not found`)
      return
    }

    try {
      await mcpService.connectServer(server)
      await get().refreshMcpServerStatuses()
      perfMonitor.logStateChange('McpStore', `Connected to MCP server: ${server.name}`)
    } catch (error) {
      console.error(`[McpStore] Failed to connect to ${server.name}:`, error)
      await get().refreshMcpServerStatuses()
    }
  },

  disconnectMcpServer: async (id) => {
    try {
      await mcpService.disconnectServer(id)
      await get().refreshMcpServerStatuses()
      perfMonitor.logStateChange('McpStore', `Disconnected from MCP server: ${id}`)
    } catch (error) {
      console.error(`[McpStore] Failed to disconnect from ${id}:`, error)
    }
  },

  connectAllMcpServers: async () => {
    const servers = get().mcpServers.filter(s => s.enabled)
    await Promise.all(servers.map(s => get().connectMcpServer(s.id)))
    perfMonitor.logStateChange('McpStore', `Connected to ${servers.length} MCP servers`)
  },

  disconnectAllMcpServers: async () => {
    await mcpService.disconnectAllServers()
    await get().refreshMcpServerStatuses()
    perfMonitor.logStateChange('McpStore', 'Disconnected all MCP servers')
  },

  refreshMcpServerStatuses: async () => {
    const mcpServerStatuses = await mcpService.getAllServerStatuses()
    set({ mcpServerStatuses })
  },

  setEnableMCPTools: (enableMCPTools) => {
    saveSettings({ enableMCPTools })
    set({ enableMCPTools })
    perfMonitor.logStateChange('McpStore', `MCP Tools ${enableMCPTools ? 'enabled' : 'disabled'}`)
  },

  setMcpToolsMaxCalls: (mcpToolsMaxCalls) => {
    saveSettings({ mcpToolsMaxCalls })
    set({ mcpToolsMaxCalls })
    perfMonitor.logStateChange('McpStore', `MCP Tools max calls set to ${mcpToolsMaxCalls}`)
  },

  setMcpToolsShowInMessages: (mcpToolsShowInMessages) => {
    saveSettings({ mcpToolsShowInMessages })
    set({ mcpToolsShowInMessages })
    perfMonitor.logStateChange('McpStore', `MCP Tools show in messages ${mcpToolsShowInMessages ? 'enabled' : 'disabled'}`)
  }
}))
