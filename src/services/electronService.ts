import { MessageAttachment } from '../types/chat'
import type { MCPServerConfig, MCPServerStatus, MCPResource, MCPTool, MCPPrompt, MCPToolCall, MCPToolResult, MCPResourceContent } from '../types/mcp'
import type { Project, ProjectDocument, ProjectContext, CreateProjectData, UpdateProjectData, CreateDocumentData, UpdateDocumentData } from '../types/project'

// Type definitions
interface ElectronAPI {
  createConversation: (title: string, model: string) => Promise<any>;
  getConversations: () => Promise<any[]>;
  deleteConversation: (id: string) => Promise<void>;
  saveMessage: (conversationId: string, role: string, content: string, attachments?: MessageAttachment[], tokenCounts?: { input?: number; output?: number }, model?: string) => Promise<any>;
  getMessages: (conversationId: string) => Promise<any[]>;
  updateMessage: (messageId: string, content: string) => Promise<any>;
  deleteMessage: (messageId: string) => Promise<void>;
  saveApiKey: (provider: string, apiKey: string) => Promise<void>;
  getApiKey: (provider: string) => Promise<string | null>;
  getClipboard: () => Promise<string>;
  setClipboard: (text: string) => Promise<void>;
  getClipboardImage: () => Promise<{ data: string; mimeType: string } | null>;
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  onSkillTriggered: (callback: (data: any) => void) => void;
  getEncryptionEnabled: () => Promise<boolean>;
  setEncryptionEnabled: (enabled: boolean) => Promise<{ messagesEncrypted?: number; attachmentsEncrypted?: number; messagesDecrypted?: number; attachmentsDecrypted?: number }>;
  selectFiles: (options?: { accept?: string; multiple?: boolean }) => Promise<{ path: string; name: string; size: number; mimeType: string }[]>;
  readFileAsBase64: (filePath: string) => Promise<string>;
  // Project management
  createProject: (data: CreateProjectData) => Promise<Project>;
  getProjects: (includeArchived?: boolean) => Promise<Project[]>;
  getProject: (projectId: string) => Promise<Project>;
  updateProject: (id: string, data: UpdateProjectData) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<{ id: string }>;
  // Document management
  createDocument: (data: { projectId: string; title: string; content?: string }) => Promise<ProjectDocument>;
  getProjectDocuments: (projectId: string) => Promise<ProjectDocument[]>;
  getDocument: (documentId: string) => Promise<ProjectDocument | null>;
  updateDocument: (id: string, data: UpdateDocumentData) => Promise<ProjectDocument>;
  deleteDocument: (documentId: string) => Promise<{ id: string }>;
  reorderDocuments: (data: { projectId: string; documentIds: string[] }) => Promise<{ success: boolean }>;
  // Conversation-project associations
  attachProjectToConversation: (data: { conversationId: string; projectId: string }) => Promise<{ conversation_id: string; project_id: string; attached_at: number }>;
  detachProjectFromConversation: (data: { conversationId: string; projectId: string }) => Promise<{ conversation_id: string; project_id: string }>;
  getConversationProjects: (conversationId: string) => Promise<Project[]>;
  getProjectContext: (data: { projectId: string; maxTokens?: number }) => Promise<ProjectContext>;
  mcp: {
    connectServer: (config: MCPServerConfig) => Promise<{ success: boolean; status?: MCPServerStatus; error?: string }>;
    disconnectServer: (serverId: string) => Promise<{ success: boolean; error?: string }>;
    disconnectAllServers: () => Promise<{ success: boolean; results: any[] }>;
    listResources: (serverId: string) => Promise<{ success: boolean; resources?: MCPResource[]; error?: string }>;
    listTools: (serverId: string) => Promise<{ success: boolean; tools?: MCPTool[]; error?: string }>;
    listPrompts: (serverId: string) => Promise<{ success: boolean; prompts?: MCPPrompt[]; error?: string }>;
    callTool: (serverId: string, toolCall: MCPToolCall) => Promise<{ success: boolean; result?: MCPToolResult; error?: string }>;
    readResource: (serverId: string, uri: string) => Promise<{ success: boolean; resource?: MCPResourceContent; error?: string }>;
    getPrompt: (serverId: string, name: string, args?: Record<string, string>) => Promise<{ success: boolean; prompt?: any; error?: string }>;
    getServerStatus: (serverId: string) => Promise<{ success: boolean; status: MCPServerStatus | null }>;
    getAllServerStatuses: () => Promise<{ success: boolean; statuses: MCPServerStatus[] }>;
    getConnectedServers: () => Promise<{ success: boolean; servers: string[] }>;
    getAllTools: () => Promise<{ success: boolean; tools: Array<MCPTool & { serverId: string }> }>;
    isServerConnected: (serverId: string) => Promise<{ success: boolean; connected: boolean }>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export const electronService = {
  // Conversations
  async createConversation(title: string, model: string) {
    return window.electronAPI.createConversation(title, model);
  },

  async getConversations() {
    return window.electronAPI.getConversations();
  },

  async deleteConversation(id: string) {
    return window.electronAPI.deleteConversation(id);
  },

  // Messages
  async saveMessage(conversationId: string, role: string, content: string, attachments?: MessageAttachment[], tokenCounts?: { input?: number; output?: number }, model?: string) {
    return window.electronAPI.saveMessage(conversationId, role, content, attachments, tokenCounts, model);
  },

  async getMessages(conversationId: string) {
    return window.electronAPI.getMessages(conversationId);
  },

  async updateMessage(messageId: string, content: string) {
    return window.electronAPI.updateMessage(messageId, content);
  },

  async deleteMessage(messageId: string) {
    return window.electronAPI.deleteMessage(messageId);
  },

  // API Keys
  async saveApiKey(provider: string, apiKey: string) {
    return window.electronAPI.saveApiKey(provider, apiKey);
  },

  async getApiKey(provider: string) {
    return window.electronAPI.getApiKey(provider);
  },

  // Clipboard
  async getClipboard() {
    return window.electronAPI.getClipboard();
  },

  async setClipboard(text: string) {
    return window.electronAPI.setClipboard(text);
  },

  async getClipboardImage() {
    return window.electronAPI.getClipboardImage();
  },

  // Window controls
  async minimizeWindow() {
    return window.electronAPI.minimizeWindow();
  },

  async maximizeWindow() {
    return window.electronAPI.maximizeWindow();
  },

  async closeWindow() {
    return window.electronAPI.closeWindow();
  },

  // Skills
  onSkillTriggered(callback: (data: any) => void) {
    window.electronAPI.onSkillTriggered(callback);
  },

  // File attachments
  async selectFiles(options?: { accept?: string; multiple?: boolean }) {
    return window.electronAPI.selectFiles(options);
  },

  // Encryption settings
  async getEncryptionEnabled() {
    return window.electronAPI.getEncryptionEnabled();
  },

  async setEncryptionEnabled(enabled: boolean) {
    return window.electronAPI.setEncryptionEnabled(enabled);
  },

  async readFileAsBase64(filePath: string) {
    return window.electronAPI.readFileAsBase64(filePath);
  },

  // Project Management
  async createProject(data: CreateProjectData): Promise<Project> {
    return window.electronAPI.createProject(data);
  },

  async getProjects(includeArchived = false): Promise<Project[]> {
    return window.electronAPI.getProjects(includeArchived);
  },

  async getProject(projectId: string): Promise<Project> {
    return window.electronAPI.getProject(projectId);
  },

  async updateProject(id: string, data: UpdateProjectData): Promise<Project> {
    return window.electronAPI.updateProject(id, data);
  },

  async deleteProject(projectId: string): Promise<{ id: string }> {
    return window.electronAPI.deleteProject(projectId);
  },

  // Document Management
  async createDocument(projectId: string, data: CreateDocumentData): Promise<ProjectDocument> {
    return window.electronAPI.createDocument({ projectId, ...data });
  },

  async getProjectDocuments(projectId: string): Promise<ProjectDocument[]> {
    return window.electronAPI.getProjectDocuments(projectId);
  },

  async getDocument(documentId: string): Promise<ProjectDocument | null> {
    return window.electronAPI.getDocument(documentId);
  },

  async updateDocument(id: string, data: UpdateDocumentData): Promise<ProjectDocument> {
    return window.electronAPI.updateDocument(id, data);
  },

  async deleteDocument(documentId: string): Promise<{ id: string }> {
    return window.electronAPI.deleteDocument(documentId);
  },

  async reorderDocuments(projectId: string, documentIds: string[]): Promise<{ success: boolean }> {
    return window.electronAPI.reorderDocuments({ projectId, documentIds });
  },

  // Conversation-Project Associations
  async attachProjectToConversation(conversationId: string, projectId: string) {
    return window.electronAPI.attachProjectToConversation({ conversationId, projectId });
  },

  async detachProjectFromConversation(conversationId: string, projectId: string) {
    return window.electronAPI.detachProjectFromConversation({ conversationId, projectId });
  },

  async getConversationProjects(conversationId: string): Promise<Project[]> {
    return window.electronAPI.getConversationProjects(conversationId);
  },

  async getProjectContext(projectId: string, maxTokens?: number): Promise<ProjectContext> {
    return window.electronAPI.getProjectContext({ projectId, maxTokens });
  },

  // MCP (Model Context Protocol)
  mcp: {
    async connectServer(config: MCPServerConfig) {
      return window.electronAPI.mcp.connectServer(config);
    },

    async disconnectServer(serverId: string) {
      return window.electronAPI.mcp.disconnectServer(serverId);
    },

    async disconnectAllServers() {
      return window.electronAPI.mcp.disconnectAllServers();
    },

    async listResources(serverId: string) {
      return window.electronAPI.mcp.listResources(serverId);
    },

    async listTools(serverId: string) {
      return window.electronAPI.mcp.listTools(serverId);
    },

    async listPrompts(serverId: string) {
      return window.electronAPI.mcp.listPrompts(serverId);
    },

    async callTool(serverId: string, toolCall: MCPToolCall) {
      return window.electronAPI.mcp.callTool(serverId, toolCall);
    },

    async readResource(serverId: string, uri: string) {
      return window.electronAPI.mcp.readResource(serverId, uri);
    },

    async getPrompt(serverId: string, name: string, args?: Record<string, string>) {
      return window.electronAPI.mcp.getPrompt(serverId, name, args);
    },

    async getServerStatus(serverId: string) {
      return window.electronAPI.mcp.getServerStatus(serverId);
    },

    async getAllServerStatuses() {
      return window.electronAPI.mcp.getAllServerStatuses();
    },

    async getConnectedServers() {
      return window.electronAPI.mcp.getConnectedServers();
    },

    async getAllTools() {
      return window.electronAPI.mcp.getAllTools();
    },

    async isServerConnected(serverId: string) {
      return window.electronAPI.mcp.isServerConnected(serverId);
    },
  },
};