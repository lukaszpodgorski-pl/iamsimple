const { contextBridge, ipcRenderer, shell } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Conversations
  createConversation: (title, model) =>
    ipcRenderer.invoke('create-conversation', { title, model }),
  getConversations: () => ipcRenderer.invoke('get-conversations'),
  deleteConversation: (conversationId) =>
    ipcRenderer.invoke('delete-conversation', conversationId),

  // Messages
  saveMessage: (conversationId, role, content, attachments, tokenCounts, model) =>
    ipcRenderer.invoke('save-message', { conversationId, role, content, attachments, tokenCounts, model }),
  getMessages: (conversationId) => ipcRenderer.invoke('get-messages', conversationId),
  updateMessage: (messageId, content) =>
    ipcRenderer.invoke('update-message', { messageId, content }),
  deleteMessage: (messageId) =>
    ipcRenderer.invoke('delete-message', messageId),

  // Settings
  saveApiKey: (provider, apiKey) =>
    ipcRenderer.invoke('save-api-key', { provider, apiKey }),
  getEncryptionEnabled: () => ipcRenderer.invoke('get-encryption-enabled'),
  setEncryptionEnabled: (enabled) => ipcRenderer.invoke('set-encryption-enabled', enabled),
  getApiKey: (provider) => ipcRenderer.invoke('get-api-key', provider),

  // Clipboard
  getClipboard: () => ipcRenderer.invoke('get-clipboard'),
  getClipboardImage: () => ipcRenderer.invoke('get-clipboard-image'),
  setClipboard: (text) => ipcRenderer.invoke('set-clipboard', text),

  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),

  // Skill triggers
  onSkillTriggered: (callback) => {
    ipcRenderer.on('skill-triggered', (event, data) => callback(data));
  },

  // File attachments
  selectFiles: (options) => ipcRenderer.invoke('select-files', options),

  // Project Management
  createProject: (data) => ipcRenderer.invoke('create-project', data),
  getProjects: (includeArchived) => ipcRenderer.invoke('get-projects', includeArchived),
  getProject: (projectId) => ipcRenderer.invoke('get-project', projectId),
  updateProject: (id, data) => ipcRenderer.invoke('update-project', { id, ...data }),
  deleteProject: (projectId) => ipcRenderer.invoke('delete-project', projectId),

  // Document Management
  createDocument: (data) => ipcRenderer.invoke('create-document', data),
  getProjectDocuments: (projectId) => ipcRenderer.invoke('get-project-documents', projectId),
  getDocument: (documentId) => ipcRenderer.invoke('get-document', documentId),
  updateDocument: (id, data) => ipcRenderer.invoke('update-document', { id, ...data }),
  deleteDocument: (documentId) => ipcRenderer.invoke('delete-document', documentId),
  reorderDocuments: (data) => ipcRenderer.invoke('reorder-documents', data),

  // Conversation-Project Associations
  attachProjectToConversation: (data) => ipcRenderer.invoke('attach-project-to-conversation', data),
  detachProjectFromConversation: (data) => ipcRenderer.invoke('detach-project-from-conversation', data),
  getConversationProjects: (conversationId) => ipcRenderer.invoke('get-conversation-projects', conversationId),
  getProjectContext: (data) => ipcRenderer.invoke('get-project-context', data),
  readFileAsBase64: (filePath) => ipcRenderer.invoke('read-file-base64', filePath),

  // External links
  openExternal: (url) => shell.openExternal(url),
  // MCP (Model Context Protocol)
  mcp: {
    connectServer: (config) => ipcRenderer.invoke('mcp-connect-server', config),
    disconnectServer: (serverId) => ipcRenderer.invoke('mcp-disconnect-server', serverId),
    disconnectAllServers: () => ipcRenderer.invoke('mcp-disconnect-all-servers'),
    listResources: (serverId) => ipcRenderer.invoke('mcp-list-resources', serverId),
    listTools: (serverId) => ipcRenderer.invoke('mcp-list-tools', serverId),
    listPrompts: (serverId) => ipcRenderer.invoke('mcp-list-prompts', serverId),
    callTool: (serverId, toolCall) => ipcRenderer.invoke('mcp-call-tool', serverId, toolCall),
    readResource: (serverId, uri) => ipcRenderer.invoke('mcp-read-resource', serverId, uri),
    getPrompt: (serverId, name, args) => ipcRenderer.invoke('mcp-get-prompt', serverId, name, args),
    getServerStatus: (serverId) => ipcRenderer.invoke('mcp-get-server-status', serverId),
    getAllServerStatuses: () => ipcRenderer.invoke('mcp-get-all-server-statuses'),
    getConnectedServers: () => ipcRenderer.invoke('mcp-get-connected-servers'),
    getAllTools: () => ipcRenderer.invoke('mcp-get-all-tools'),
    isServerConnected: (serverId) => ipcRenderer.invoke('mcp-is-server-connected', serverId),
  },

  
  // Platform info
  platform: process.platform,
});