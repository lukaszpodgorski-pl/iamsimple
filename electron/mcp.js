/**
 * MCP (Model Context Protocol) Handler for Electron Main Process
 * Manages MCP server connections and operations in Node.js environment
 */

const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

class MCPManager {
  constructor() {
    this.clients = new Map();
    this.transports = new Map();
    this.serverStatuses = new Map();
  }

  /**
   * Connect to an MCP server
   */
  async connectServer(config) {
    if (!config.enabled) {
      console.log(`[MCP] Server ${config.name} is disabled, skipping connection`);
      return { success: false, error: 'Server is disabled' };
    }

    try {
      console.log(`[MCP] Connecting to server: ${config.name}`);
      
      // Create transport for stdio communication
      const transport = new StdioClientTransport({
        command: config.command,
        args: config.args || [],
        env: config.env || {}
      });

      // Create client
      const client = new Client({
        name: 'IAmSimple',
        version: '1.0.0'
      }, {
        capabilities: {
          roots: {
            listChanged: true
          },
          sampling: {}
        }
      });

      // Connect to server
      await client.connect(transport);

      // Store client and transport
      this.clients.set(config.id, client);
      this.transports.set(config.id, transport);

      // List available resources, tools, and prompts
      const [resources, tools, prompts] = await Promise.all([
        this.listResources(config.id),
        this.listTools(config.id),
        this.listPrompts(config.id)
      ]);

      // Update server status
      this.serverStatuses.set(config.id, {
        id: config.id,
        connected: true,
        info: {
          name: config.name,
          version: '1.0.0',
          protocolVersion: '2024-11-05'
        },
        resources,
        tools,
        prompts
      });

      console.log(`[MCP] Successfully connected to ${config.name}`);
      console.log(`[MCP] Available tools: ${tools.length}, resources: ${resources.length}, prompts: ${prompts.length}`);
      
      return { success: true, status: this.serverStatuses.get(config.id) };
    } catch (error) {
      console.error(`[MCP] Failed to connect to ${config.name}:`, error);
      this.serverStatuses.set(config.id, {
        id: config.id,
        connected: false,
        error: error.message,
        resources: [],
        tools: [],
        prompts: []
      });
      return { success: false, error: error.message };
    }
  }

  /**
   * Disconnect from an MCP server
   */
  async disconnectServer(serverId) {
    try {
      const client = this.clients.get(serverId);
      const transport = this.transports.get(serverId);

      if (client) {
        await client.close();
        this.clients.delete(serverId);
      }

      if (transport) {
        await transport.close();
        this.transports.delete(serverId);
      }

      this.serverStatuses.delete(serverId);
      console.log(`[MCP] Disconnected from server: ${serverId}`);
      return { success: true };
    } catch (error) {
      console.error(`[MCP] Error disconnecting from ${serverId}:`, error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Disconnect all servers
   */
  async disconnectAllServers() {
    const serverIds = Array.from(this.clients.keys());
    const results = await Promise.all(
      serverIds.map(id => this.disconnectServer(id))
    );
    return { success: true, results };
  }

  /**
   * List available resources from a server
   */
  async listResources(serverId) {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} not connected`);
    }

    try {
      const response = await client.listResources();
      return response.resources.map(r => ({
        uri: r.uri,
        name: r.name,
        description: r.description,
        mimeType: r.mimeType
      }));
    } catch (error) {
      // Ignore "Method not found" errors - not all servers implement resources
      if (error.code === -32601) {
        return [];
      }
      console.error(`[MCP] Error listing resources from ${serverId}:`, error);
      return [];
    }
  }

  /**
   * List available tools from a server
   */
  async listTools(serverId) {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} not connected`);
    }

    try {
      const response = await client.listTools();
      return response.tools.map(t => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema
      }));
    } catch (error) {
      console.error(`[MCP] Error listing tools from ${serverId}:`, error);
      return [];
    }
  }

  /**
   * List available prompts from a server
   */
  async listPrompts(serverId) {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} not connected`);
    }

    try {
      const response = await client.listPrompts();
      return response.prompts.map(p => ({
        name: p.name,
        description: p.description,
        arguments: p.arguments
      }));
    } catch (error) {
      // Ignore "Method not found" errors - not all servers implement prompts
      if (error.code === -32601) {
        return [];
      }
      console.error(`[MCP] Error listing prompts from ${serverId}:`, error);
      return [];
    }
  }

  /**
   * Call a tool on a server
   */
  async callTool(serverId, toolCall) {
    const client = this.clients.get(serverId);
    if (!client) {
      return {
        success: false,
        error: `Server ${serverId} not connected`
      };
    }

    try {
      console.log(`[MCP] Calling tool ${toolCall.name} on ${serverId}`);
      const response = await client.callTool({
        name: toolCall.name,
        arguments: toolCall.arguments || {}
      });

      return {
        success: true,
        result: {
          content: response.content.map(c => ({
            type: c.type,
            text: c.text,
            data: c.data,
            mimeType: c.mimeType
          })),
          isError: response.isError
        }
      };
    } catch (error) {
      console.error(`[MCP] Error calling tool ${toolCall.name}:`, error);
      return {
        success: false,
        error: error.message,
        result: {
          content: [{
            type: 'text',
            text: `Error calling tool: ${error.message}`
          }],
          isError: true
        }
      };
    }
  }

  /**
   * Read a resource from a server
   */
  async readResource(serverId, uri) {
    const client = this.clients.get(serverId);
    if (!client) {
      return {
        success: false,
        error: `Server ${serverId} not connected`
      };
    }

    try {
      console.log(`[MCP] Reading resource ${uri} from ${serverId}`);
      const response = await client.readResource({ uri });

      const content = response.contents[0];
      return {
        success: true,
        resource: {
          uri,
          mimeType: content.mimeType,
          text: content.text,
          blob: content.blob
        }
      };
    } catch (error) {
      console.error(`[MCP] Error reading resource ${uri}:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get a prompt from a server
   */
  async getPrompt(serverId, name, args) {
    const client = this.clients.get(serverId);
    if (!client) {
      return {
        success: false,
        error: `Server ${serverId} not connected`
      };
    }

    try {
      console.log(`[MCP] Getting prompt ${name} from ${serverId}`);
      const response = await client.getPrompt({
        name,
        arguments: args || {}
      });

      return {
        success: true,
        prompt: response
      };
    } catch (error) {
      console.error(`[MCP] Error getting prompt ${name}:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get status of a server
   */
  getServerStatus(serverId) {
    return this.serverStatuses.get(serverId) || null;
  }

  /**
   * Get all server statuses
   */
  getAllServerStatuses() {
    return Array.from(this.serverStatuses.values());
  }

  /**
   * Get all connected servers
   */
  getConnectedServers() {
    return Array.from(this.serverStatuses.entries())
      .filter(([_, status]) => status.connected)
      .map(([id]) => id);
  }

  /**
   * Get all available tools from all connected servers
   */
  getAllTools() {
    const tools = [];
    
    for (const [serverId, status] of this.serverStatuses.entries()) {
      if (status.connected) {
        for (const tool of status.tools) {
          tools.push({ ...tool, serverId });
        }
      }
    }
    
    return tools;
  }

  /**
   * Check if a server is connected
   */
  isServerConnected(serverId) {
    const status = this.serverStatuses.get(serverId);
    return status?.connected ?? false;
  }
}

// Create singleton instance
const mcpManager = new MCPManager();

module.exports = { mcpManager };