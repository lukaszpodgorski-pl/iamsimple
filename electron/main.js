const { app, BrowserWindow, globalShortcut, Tray, Menu, clipboard, screen, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const { setupDatabase } = require('./database');
const { mcpManager } = require('./mcp');
const { setupTray } = require('./tray');

let mainWindow = null;
let tray = null;
let isAnimating = false;
let isDev = false;

// Default shortcuts configuration
let shortcutsConfig = {
  'toggle-window': 'CommandOrControl+Space',
  'hide-to-tray': 'Escape',
  'paste-clipboard': 'CommandOrControl+Shift+V',
  'translate': 'CommandOrControl+Shift+T',
  'summarize': 'CommandOrControl+Shift+S',
  'fix-grammar': 'CommandOrControl+Shift+G'
};

// Animation settings
let animationSettings = {
  enabled: true,
  duration: 150 // milliseconds - faster animation
};

// Wyłącz hardware acceleration dla lepszej kompatybilności - MUSI BYĆ PRZED app.whenReady()
app.disableHardwareAcceleration();

// Single instance lock - tylko jedna instancja aplikacji
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  console.log('[MAIN] Another instance is already running, quitting...');
  app.quit();
} else {
  // Handle second instance
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      if (typeof showWindowWithAnimation === 'function') {
        showWindowWithAnimation();
      } else {
        mainWindow.show();
      }
      mainWindow.focus();
    }
  });

  console.log('[MAIN] App is initializing...');
  app.whenReady().then(() => {
    // Set isDev after app is ready
    isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
    console.log('[MAIN] Running in', isDev ? 'DEVELOPMENT' : 'PRODUCTION', 'mode');

    // Remove application menu completely
    Menu.setApplicationMenu(null);

    console.log('[MAIN] Creating window...');
    createWindow();
    console.log('[MAIN] Setting up database...');
    setupDatabase();
    loadShortcutsFromSettings();
    setupGlobalShortcuts();
    tray = setupTray(mainWindow);
    setupIPCHandlers();
  });
}

function createWindow() {
  // Get screen dimensions to position on the right
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
  
  // Assistant window
  const windowWidth = 900;
  const windowHeight = 1000;
  
  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    minWidth: 350,
    minHeight: 500,
    x: screenWidth - windowWidth, // Position on the right side
    y: screenHeight - windowHeight,
    frame: false, // Frameless window - no borders or menu
    show: false, // Start hidden in tray
    backgroundColor: '#111827',
    transparent: false,
    alwaysOnTop: true, // Assistant stays on top
    skipTaskbar: true, // Don't show in taskbar
    icon: path.join(__dirname, '../public/icons/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Load URL
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    // Don't show automatically - keep hidden in tray
    console.log('[MAIN] Window ready but staying in tray');
  });

  // Hide instead of close
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      hideWindowWithAnimation();
    }
  });
}

// Load shortcuts configuration from settings
async function loadShortcutsFromSettings() {
  try {
    const db = require('./database');
    const settings = db.getSettings('shortcutSettings');
    if (settings) {
      const parsed = JSON.parse(settings);
      if (parsed.shortcuts) {
        parsed.shortcuts.forEach(shortcut => {
          if (shortcut.enabled && shortcut.currentKey) {
            shortcutsConfig[shortcut.id] = shortcut.currentKey;
          }
        });
      }
      if (typeof parsed.enableAnimations !== 'undefined') {
        animationSettings.enabled = parsed.enableAnimations;
      }
      if (parsed.animationDuration) {
        animationSettings.duration = parsed.animationDuration;
      }
    }
  } catch (error) {
    console.log('[SHORTCUTS] Using default configuration:', error.message);
  }
}

function setupGlobalShortcuts() {
  // Unregister all shortcuts first
  globalShortcut.unregisterAll();

  // Toggle window
  if (shortcutsConfig['toggle-window']) {
    try {
      globalShortcut.register(shortcutsConfig['toggle-window'], () => {
        toggleWindow();
      });
      console.log(`[SHORTCUTS] Registered toggle-window: ${shortcutsConfig['toggle-window']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register toggle-window:', error);
    }
  }

  // Hide to tray (only when window is visible)
  if (shortcutsConfig['hide-to-tray']) {
    try {
      globalShortcut.register(shortcutsConfig['hide-to-tray'], () => {
        if (mainWindow && mainWindow.isVisible()) {
          hideWindowWithAnimation();
        }
      });
      console.log(`[SHORTCUTS] Registered hide-to-tray: ${shortcutsConfig['hide-to-tray']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register hide-to-tray:', error);
    }
  }

  // Paste from clipboard
  if (shortcutsConfig['paste-clipboard']) {
    try {
      globalShortcut.register(shortcutsConfig['paste-clipboard'], () => {
        const text = clipboard.readText();
        if (text && mainWindow) {
          if (!mainWindow.isVisible()) {
            showWindowWithAnimation();
          }
          mainWindow.webContents.send('paste-clipboard', text);
        }
      });
      console.log(`[SHORTCUTS] Registered paste-clipboard: ${shortcutsConfig['paste-clipboard']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register paste-clipboard:', error);
    }
  }

  // Translate skill
  if (shortcutsConfig['translate']) {
    try {
      globalShortcut.register(shortcutsConfig['translate'], () => {
        const selectedText = clipboard.readText('selection');
        if (selectedText && mainWindow) {
          showWindowWithAnimation();
          mainWindow.webContents.send('skill-triggered', {
            skillId: 'translate-en',
            text: selectedText,
          });
        }
      });
      console.log(`[SHORTCUTS] Registered translate: ${shortcutsConfig['translate']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register translate:', error);
    }
  }

  // Summarize skill
  if (shortcutsConfig['summarize']) {
    try {
      globalShortcut.register(shortcutsConfig['summarize'], () => {
        const selectedText = clipboard.readText('selection');
        if (selectedText && mainWindow) {
          showWindowWithAnimation();
          mainWindow.webContents.send('skill-triggered', {
            skillId: 'summarize',
            text: selectedText,
          });
        }
      });
      console.log(`[SHORTCUTS] Registered summarize: ${shortcutsConfig['summarize']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register summarize:', error);
    }
  }

  // Fix grammar skill
  if (shortcutsConfig['fix-grammar']) {
    try {
      globalShortcut.register(shortcutsConfig['fix-grammar'], () => {
        const selectedText = clipboard.readText('selection');
        if (selectedText && mainWindow) {
          showWindowWithAnimation();
          mainWindow.webContents.send('skill-triggered', {
            skillId: 'fix-grammar',
            text: selectedText,
          });
        }
      });
      console.log(`[SHORTCUTS] Registered fix-grammar: ${shortcutsConfig['fix-grammar']}`);
    } catch (error) {
      console.error('[SHORTCUTS] Failed to register fix-grammar:', error);
    }
  }
}

function showWindowWithAnimation() {
  if (!mainWindow || isAnimating) return;
  
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
  const [currentWidth, currentHeight] = mainWindow.getSize();
  
  // Target position (bottom-right corner)
  const targetX = screenWidth - currentWidth;
  const targetY = screenHeight - currentHeight;
  
  if (animationSettings.enabled) {
    isAnimating = true;
    
    // Start with window below the screen and transparent
    mainWindow.setOpacity(0);
    mainWindow.setPosition(targetX, screenHeight);
    mainWindow.show();
    
    // Combined slide-in and fade-in animation
    const steps = 15;
    const stepDuration = animationSettings.duration / steps;
    const distancePerStep = currentHeight / steps;
    let currentStep = 0;
    
    const animate = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      
      // Slide in from bottom
      const newY = screenHeight - (distancePerStep * currentStep);
      mainWindow.setPosition(targetX, Math.round(newY));
      
      // Fade in (opacity from 0 to 1)
      mainWindow.setOpacity(progress);
      
      if (currentStep >= steps) {
        clearInterval(animate);
        mainWindow.setPosition(targetX, targetY);
        mainWindow.setOpacity(1);
        isAnimating = false;
      }
    }, stepDuration);
  } else {
    mainWindow.setPosition(targetX, targetY);
    mainWindow.setOpacity(1);
    mainWindow.show();
  }
  
  mainWindow.focus();
}

function hideWindowWithAnimation() {
  if (!mainWindow || isAnimating || !mainWindow.isVisible()) return;
  
  const primaryDisplay = screen.getPrimaryDisplay();
  const { height: screenHeight } = primaryDisplay.workAreaSize;
  const [currentX] = mainWindow.getPosition();
  const [, currentHeight] = mainWindow.getSize();
  
  if (animationSettings.enabled) {
    isAnimating = true;
    
    // Combined slide-out and fade-out animation
    const steps = 15;
    const stepDuration = animationSettings.duration / steps;
    const distancePerStep = currentHeight / steps;
    let currentStep = 0;
    
    const animate = setInterval(() => {
      currentStep++;
      const progress = 1 - (currentStep / steps);
      
      // Slide out to bottom
      const currentY = screenHeight - currentHeight + (distancePerStep * currentStep);
      mainWindow.setPosition(currentX, Math.round(currentY));
      
      // Fade out (opacity from 1 to 0)
      mainWindow.setOpacity(progress);
      
      if (currentStep >= steps) {
        clearInterval(animate);
        mainWindow.hide();
        mainWindow.setOpacity(1); // Reset for next show
        isAnimating = false;
      }
    }, stepDuration);
  } else {
    mainWindow.hide();
  }
}

function toggleWindow() {
  if (!mainWindow) return;

  if (mainWindow.isVisible()) {
    hideWindowWithAnimation();
  } else {
    showWindowWithAnimation();
  }
}

function setupIPCHandlers() {
  // Shortcut management
  ipcMain.handle('update-shortcuts', async (event, newConfig) => {
    try {
      shortcutsConfig = { ...shortcutsConfig, ...newConfig };
      setupGlobalShortcuts();
      return { success: true };
    } catch (error) {
      console.error('[SHORTCUTS] Failed to update shortcuts:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('update-animation-settings', async (event, settings) => {
    try {
      animationSettings = { ...animationSettings, ...settings };
      return { success: true };
    } catch (error) {
      console.error('[SHORTCUTS] Failed to update animation settings:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('get-shortcuts-config', async () => {
    return { shortcuts: shortcutsConfig, animations: animationSettings };
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  globalShortcut.unregisterAll();
});

// Keep existing IPC Handlers from original main.js
const db = require('./database');

// Conversations
ipcMain.handle('create-conversation', async (event, { title, model }) => {
  return db.createConversation(title, model);
});

ipcMain.handle('get-conversations', async () => {
  return db.getConversations();
});

ipcMain.handle('delete-conversation', async (event, conversationId) => {
  return db.deleteConversation(conversationId);
});

// Messages
ipcMain.handle('save-message', async (event, { conversationId, role, content, attachments, tokenCounts, model }) => {
  return db.saveMessage(conversationId, role, content, attachments, tokenCounts, model);
});

ipcMain.handle('get-messages', async (event, conversationId) => {
  return db.getMessages(conversationId);
});

ipcMain.handle('update-message', async (event, { messageId, content }) => {
  return db.updateMessage(messageId, content);
});

ipcMain.handle('delete-message', async (event, messageId) => {
  return db.deleteMessage(messageId);
});

// Settings
ipcMain.handle('save-api-key', async (event, { provider, apiKey }) => {
  const encryption = require('./encryption');
  const encrypted = encryption.encrypt(apiKey);
  return db.saveApiKey(provider, encrypted);
});

ipcMain.handle('get-api-key', async (event, provider) => {
  const encryption = require('./encryption');
  const encrypted = db.getApiKey(provider);
  if (!encrypted) return null;
  return encryption.decrypt(encrypted);
});

// Encryption settings
ipcMain.handle('get-encryption-enabled', async () => {
  return db.getEncryptionEnabled();
});

ipcMain.handle('set-encryption-enabled', async (event, enabled) => {
  db.setEncryptionEnabled(enabled);
  
  // If enabling encryption, migrate existing data
  if (enabled) {
    return await db.migrateToEncryption();
  } else {
    return await db.migrateFromEncryption();
  }
});

// Clipboard
ipcMain.handle('get-clipboard', () => {
  return clipboard.readText();
});

ipcMain.handle('set-clipboard', (event, text) => {
  clipboard.writeText(text);
});

ipcMain.handle('get-clipboard-image', () => {
  const image = clipboard.readImage();
  if (image.isEmpty()) {
    return null;
  }
  
  // Convert to PNG and return as base64
  const buffer = image.toPNG();
  return {
    data: buffer.toString('base64'),
    mimeType: 'image/png'
  };
});

// Window controls
ipcMain.handle('minimize-window', () => {
  mainWindow?.minimize();
});

ipcMain.handle('maximize-window', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('close-window', () => {
  hideWindowWithAnimation();
});

// File attachments
ipcMain.handle('select-files', async (event, options = {}) => {
  const { accept = '*', multiple = true } = options;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: multiple ? ['openFile', 'multiSelections'] : ['openFile'],
    filters: [
      { name: 'All Files', extensions: ['*'] },
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] },
      { name: 'Documents', extensions: ['pdf', 'doc', 'docx', 'txt', 'md'] },
    ]
  });

  if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
    return [];
  }

  const files = [];
  for (const filePath of result.filePaths) {
    try {
      const stats = await fs.stat(filePath);
      const fileName = path.basename(filePath);
      const ext = path.extname(fileName).toLowerCase();
      
      // Determine MIME type
      let mimeType = 'application/octet-stream';
      if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg';
      else if (ext === '.png') mimeType = 'image/png';
      else if (ext === '.gif') mimeType = 'image/gif';
      else if (ext === '.webp') mimeType = 'image/webp';
      else if (ext === '.pdf') mimeType = 'application/pdf';
      else if (ext === '.txt') mimeType = 'text/plain';
      else if (ext === '.md') mimeType = 'text/markdown';

      files.push({
        path: filePath,
        name: fileName,
        size: stats.size,
        mimeType: mimeType
      });
    } catch (error) {
      console.error('Error reading file stats:', error);
    }
  }

  return files;
});

ipcMain.handle('read-file-base64', async (event, filePath) => {
  try {
    const buffer = await fs.readFile(filePath);
    return buffer.toString('base64');
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
});

// MCP (Model Context Protocol) Handlers
ipcMain.handle('mcp-connect-server', async (event, config) => {
  return await mcpManager.connectServer(config);
});

ipcMain.handle('mcp-disconnect-server', async (event, serverId) => {
  return await mcpManager.disconnectServer(serverId);
});

ipcMain.handle('mcp-disconnect-all-servers', async () => {
  return await mcpManager.disconnectAllServers();
});

ipcMain.handle('mcp-list-resources', async (event, serverId) => {
  try {
    const resources = await mcpManager.listResources(serverId);
    return { success: true, resources };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('mcp-list-tools', async (event, serverId) => {
  try {
    const tools = await mcpManager.listTools(serverId);
    return { success: true, tools };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('mcp-list-prompts', async (event, serverId) => {
  try {
    const prompts = await mcpManager.listPrompts(serverId);
    return { success: true, prompts };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('mcp-call-tool', async (event, serverId, toolCall) => {
  return await mcpManager.callTool(serverId, toolCall);
});

ipcMain.handle('mcp-read-resource', async (event, serverId, uri) => {
  return await mcpManager.readResource(serverId, uri);
});

ipcMain.handle('mcp-get-prompt', async (event, serverId, name, args) => {
  return await mcpManager.getPrompt(serverId, name, args);
});

ipcMain.handle('mcp-get-server-status', async (event, serverId) => {
  const status = mcpManager.getServerStatus(serverId);
  return { success: true, status };
});

ipcMain.handle('mcp-get-all-server-statuses', async () => {
  const statuses = mcpManager.getAllServerStatuses();
  return { success: true, statuses };
});

ipcMain.handle('mcp-get-connected-servers', async () => {
  const servers = mcpManager.getConnectedServers();
  return { success: true, servers };
});

ipcMain.handle('mcp-get-all-tools', async () => {
  const tools = mcpManager.getAllTools();
  return { success: true, tools };
});

ipcMain.handle('mcp-is-server-connected', async (event, serverId) => {
  const connected = mcpManager.isServerConnected(serverId);
  return { success: true, connected };
});

// Project Management IPC Handlers
ipcMain.handle('create-project', async (event, { name, description, color }) => {
  return db.createProject(name, description, color);
});

ipcMain.handle('get-projects', async (event, includeArchived) => {
  return db.getProjects(includeArchived);
});

ipcMain.handle('get-project', async (event, projectId) => {
  return db.getProject(projectId);
});

ipcMain.handle('update-project', async (event, { id, ...data }) => {
  return db.updateProject(id, data);
});

ipcMain.handle('delete-project', async (event, projectId) => {
  return db.deleteProject(projectId);
});

// Document Management IPC Handlers
ipcMain.handle('create-document', async (event, { projectId, title, content }) => {
  return db.createDocument(projectId, title, content);
});

ipcMain.handle('get-project-documents', async (event, projectId) => {
  return db.getProjectDocuments(projectId);
});

ipcMain.handle('get-document', async (event, documentId) => {
  return db.getDocument(documentId);
});

ipcMain.handle('update-document', async (event, { id, ...data }) => {
  return db.updateDocument(id, data);
});

ipcMain.handle('delete-document', async (event, documentId) => {
  return db.deleteDocument(documentId);
});

ipcMain.handle('reorder-documents', async (event, { projectId, documentIds }) => {
  return db.reorderDocuments(projectId, documentIds);
});

// Conversation-Project Association IPC Handlers
ipcMain.handle('attach-project-to-conversation', async (event, { conversationId, projectId }) => {
  return db.attachProjectToConversation(conversationId, projectId);
});

ipcMain.handle('detach-project-from-conversation', async (event, { conversationId, projectId }) => {
  return db.detachProjectFromConversation(conversationId, projectId);
});

ipcMain.handle('get-conversation-projects', async (event, conversationId) => {
  return db.getConversationProjects(conversationId);
});

ipcMain.handle('get-project-context', async (event, { projectId, maxTokens }) => {
  return db.getProjectContext(projectId, maxTokens);
});