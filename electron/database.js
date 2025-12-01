const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');
const encryption = require('./encryption');
const fs = require('fs');

let db = null;

function setupDatabase() {
  console.log('[DATABASE] Starting database setup...');
  
  try {
    const userDataPath = app.getPath('userData');
    console.log('[DATABASE] User data path:', userDataPath);
    
    const dbPath = path.join(userDataPath, 'database.db');
    console.log('[DATABASE] Database path:', dbPath);

    // Ensure directory exists
    fs.mkdirSync(userDataPath, { recursive: true });
    console.log('[DATABASE] Directory created/verified');

    db = new Database(dbPath);
    console.log('[DATABASE] Database instance created successfully');

    console.log('[DATABASE] Creating tables...');
    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        model TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        model TEXT,
        token_input INTEGER,
        token_output INTEGER,
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS message_attachments (
        id TEXT PRIMARY KEY,
        message_id TEXT NOT NULL,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        data TEXT NOT NULL,
        FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS api_keys (
        provider TEXT PRIMARY KEY,
        encrypted_key TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        color TEXT DEFAULT '#3b82f6',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        archived INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS project_documents (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        order_index INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        is_encrypted INTEGER DEFAULT 0,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS conversation_projects (
        conversation_id TEXT NOT NULL,
        project_id TEXT NOT NULL,
        attached_at INTEGER NOT NULL,
        PRIMARY KEY (conversation_id, project_id),
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_messages_conversation 
      ON messages(conversation_id);
      
      CREATE INDEX IF NOT EXISTS idx_attachments_message 
      ON message_attachments(message_id);

      CREATE INDEX IF NOT EXISTS idx_documents_project 
      ON project_documents(project_id);
      
      CREATE INDEX IF NOT EXISTS idx_conv_projects_conv 
      ON conversation_projects(conversation_id);
      
      CREATE INDEX IF NOT EXISTS idx_conv_projects_proj 
      ON conversation_projects(project_id);
    `);

    // Add token columns to existing messages table if they don't exist
    try {
      db.exec(`
        ALTER TABLE messages ADD COLUMN token_input INTEGER;
      `);
      console.log('[DATABASE] Added token_input column');
    } catch (e) {
      // Column might already exist, ignore error
    }

    try {
      db.exec(`
        ALTER TABLE messages ADD COLUMN token_output INTEGER;
      `);
      console.log('[DATABASE] Added token_output column');
    } catch (e) {
      // Column might already exist, ignore error
    }

    // Add model column to existing messages table if it doesn't exist
    try {
      db.exec(`
        ALTER TABLE messages ADD COLUMN model TEXT;
      `);
      console.log('[DATABASE] Added model column');
    } catch (e) {
      // Column might already exist, ignore error
    }

    // Add is_encrypted column to messages table if it doesn't exist
    try {
      db.exec(`
        ALTER TABLE messages ADD COLUMN is_encrypted INTEGER DEFAULT 0;
      `);
      console.log('[DATABASE] Added is_encrypted column to messages');
    } catch (e) {
      // Column might already exist, ignore error
    }

    // Add is_encrypted column to message_attachments table if it doesn't exist
    try {
      db.exec(`
        ALTER TABLE message_attachments ADD COLUMN is_encrypted INTEGER DEFAULT 0;
      `);
      console.log('[DATABASE] Added is_encrypted column to message_attachments');
    } catch (e) {
      // Column might already exist, ignore error
    }

    console.log('[DATABASE] Tables created successfully');
    console.log('[DATABASE] Database setup completed. DB instance is:', db !== null ? 'VALID' : 'NULL');
    return db;
  } catch (error) {
    console.error('[DATABASE] Error during setup:', error);
    console.error('[DATABASE] Stack trace:', error.stack);
    throw error;
  }
}

function createConversation(title, model) {
  console.log('[DATABASE] createConversation called. DB is:', db !== null ? 'VALID' : 'NULL');
  if (!db) {
    console.error('[DATABASE] Database not initialized! Call setupDatabase() first.');
    throw new Error('Database not initialized');
  }
  
  const id = generateId();
  const now = Date.now();

  const stmt = db.prepare(`
    INSERT INTO conversations (id, title, model, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, title, model, now, now);

  return { id, title, model, created_at: now, updated_at: now };
}

function getConversations() {
  if (!db) {
    console.error('[DATABASE] Database not initialized in getConversations!');
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    SELECT * FROM conversations 
    ORDER BY updated_at DESC
  `);

  return stmt.all();
}

function deleteConversation(conversationId) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in deleteConversation!');
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('DELETE FROM conversations WHERE id = ?');
  stmt.run(conversationId);
}

function saveMessage(conversationId, role, content, attachments = [], tokenCounts = null, model = null) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in saveMessage!');
    throw new Error('Database not initialized');
  }
  
  const id = generateId();
  const timestamp = Date.now();
  const encryptionEnabled = getEncryptionEnabled();

  // Encrypt content if encryption is enabled
  const storedContent = encryptionEnabled ? encryption.encrypt(content) : content;

  // Insert message with token counts, model, and encryption flag
  const stmt = db.prepare(`
    INSERT INTO messages (id, conversation_id, role, content, timestamp, model, token_input, token_output, is_encrypted)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id, 
    conversationId, 
    role, 
    storedContent, 
    timestamp,
    model || null,
    tokenCounts?.input || null,
    tokenCounts?.output || null,
    encryptionEnabled ? 1 : 0
  );

  // Insert attachments if any
  const savedAttachments = [];
  if (attachments && attachments.length > 0) {
    const attachmentStmt = db.prepare(`
      INSERT INTO message_attachments (id, message_id, type, name, mime_type, size, data, is_encrypted)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const attachment of attachments) {
      const attachmentId = generateId();
      const storedData = encryptionEnabled ? encryption.encrypt(attachment.data) : attachment.data;
      
      attachmentStmt.run(
        attachmentId,
        id,
        attachment.type,
        attachment.name,
        attachment.mimeType,
        attachment.size,
        storedData,
        encryptionEnabled ? 1 : 0
      );
      savedAttachments.push({
        id: attachmentId,
        type: attachment.type,
        name: attachment.name,
        mimeType: attachment.mimeType,
        size: attachment.size,
        data: attachment.data // Return original unencrypted data
      });
    }
  }

  // Update conversation updated_at
  const updateStmt = db.prepare(`
    UPDATE conversations SET updated_at = ? WHERE id = ?
  `);
  updateStmt.run(timestamp, conversationId);

  const messageResult = { 
    id, 
    conversation_id: conversationId, 
    role, 
    content, // Return original unencrypted content
    timestamp,
    model: model || undefined,
    attachments: savedAttachments.length > 0 ? savedAttachments : undefined
  };

  // Add token counts if provided
  if (tokenCounts) {
    messageResult.tokenCounts = {
      input: tokenCounts.input,
      output: tokenCounts.output
    };
  }

  return messageResult;
}

function getMessages(conversationId) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in getMessages!');
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    SELECT * FROM messages 
    WHERE conversation_id = ?
    ORDER BY timestamp ASC
  `);

  const messages = stmt.all(conversationId);

  // Get attachments for each message
  const attachmentStmt = db.prepare(`
    SELECT * FROM message_attachments
    WHERE message_id = ?
  `);

  return messages.map(message => {
    const attachments = attachmentStmt.all(message.id);
    
    // Decrypt content if encrypted
    const content = message.is_encrypted ? encryption.decrypt(message.content) : message.content;
    
    const result = {
      ...message,
      content, // Use decrypted content
      model: message.model || undefined,
      attachments: attachments.length > 0 ? attachments.map(att => {
        // Decrypt attachment data if encrypted
        const data = att.is_encrypted ? encryption.decrypt(att.data) : att.data;
        return {
          id: att.id,
          type: att.type,
          name: att.name,
          mimeType: att.mime_type,
          size: att.size,
          data
        };
      }) : undefined
    };

    // Add token counts if present
    if (message.token_input !== null || message.token_output !== null) {
      result.tokenCounts = {
        input: message.token_input,
        output: message.token_output
      };
    }

    return result;
  });
}

function updateMessage(messageId, newContent) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in updateMessage!');
    throw new Error('Database not initialized');
  }
  
  const encryptionEnabled = getEncryptionEnabled();
  const storedContent = encryptionEnabled ? encryption.encrypt(newContent) : newContent;
  
  const stmt = db.prepare(`
    UPDATE messages
    SET content = ?, is_encrypted = ?
    WHERE id = ?
  `);

  stmt.run(storedContent, encryptionEnabled ? 1 : 0, messageId);
  
  // Update the conversation's updated_at timestamp
  const message = db.prepare('SELECT conversation_id FROM messages WHERE id = ?').get(messageId);
  if (message) {
    const updateConvStmt = db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?');
    updateConvStmt.run(Date.now(), message.conversation_id);
  }
  
  return { id: messageId, content: newContent };
}

function deleteMessage(messageId) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in deleteMessage!');
    throw new Error('Database not initialized');
  }
  
  // Get conversation_id before deleting
  const message = db.prepare('SELECT conversation_id FROM messages WHERE id = ?').get(messageId);
  
  // Delete message (attachments will be deleted automatically due to CASCADE)
  const stmt = db.prepare('DELETE FROM messages WHERE id = ?');
  stmt.run(messageId);
  
  // Update the conversation's updated_at timestamp
  if (message) {
    const updateConvStmt = db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?');
    updateConvStmt.run(Date.now(), message.conversation_id);
  }
  
  return { id: messageId };
}

function saveApiKey(provider, encryptedKey) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in saveApiKey!');
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO api_keys (provider, encrypted_key)
    VALUES (?, ?)
  `);

  stmt.run(provider, encryptedKey);
}

function getApiKey(provider) {
  if (!db) {
    console.error('[DATABASE] Database not initialized in getApiKey!');
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    SELECT encrypted_key FROM api_keys WHERE provider = ?
  `);

  const row = stmt.get(provider);
  return row ? row.encrypted_key : null;
}

// Encryption settings management
function getEncryptionEnabled() {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const row = stmt.get('encryption_enabled');
  return row ? row.value === 'true' : false;
}

function setEncryptionEnabled(enabled) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO settings (key, value)
    VALUES (?, ?)
  `);
  
  stmt.run('encryption_enabled', enabled ? 'true' : 'false');
}

// Migrate existing data to encrypted format
async function migrateToEncryption() {
  if (!db) {
    throw new Error('Database not initialized');
  }

  console.log('[DATABASE] Starting encryption migration...');
  
  try {
    // Get all unencrypted messages
    const messages = db.prepare('SELECT * FROM messages WHERE is_encrypted = 0').all();
    
    console.log(`[DATABASE] Encrypting ${messages.length} messages...`);
    
    const updateStmt = db.prepare(`
      UPDATE messages 
      SET content = ?, is_encrypted = 1 
      WHERE id = ?
    `);
    
    for (const message of messages) {
      const encryptedContent = encryption.encrypt(message.content);
      updateStmt.run(encryptedContent, message.id);
    }
    
    // Get all unencrypted attachments
    const attachments = db.prepare('SELECT * FROM message_attachments WHERE is_encrypted = 0').all();
    
    console.log(`[DATABASE] Encrypting ${attachments.length} attachments...`);
    
    const updateAttStmt = db.prepare(`
      UPDATE message_attachments 
      SET data = ?, is_encrypted = 1 
      WHERE id = ?
    `);
    
    for (const attachment of attachments) {
      const encryptedData = encryption.encrypt(attachment.data);
      updateAttStmt.run(encryptedData, attachment.id);
    }
    
    console.log('[DATABASE] Encryption migration completed successfully');
    return { messagesEncrypted: messages.length, attachmentsEncrypted: attachments.length };
  } catch (error) {
    console.error('[DATABASE] Error during encryption migration:', error);
    throw error;
  }
}

// Decrypt existing encrypted data (reverse migration)
async function migrateFromEncryption() {
  if (!db) {
    throw new Error('Database not initialized');
  }

  console.log('[DATABASE] Starting decryption migration...');
  
  try {
    // Get all encrypted messages
    const messages = db.prepare('SELECT * FROM messages WHERE is_encrypted = 1').all();
    
    console.log(`[DATABASE] Decrypting ${messages.length} messages...`);
    
    const updateStmt = db.prepare(`
      UPDATE messages 
      SET content = ?, is_encrypted = 0 
      WHERE id = ?
    `);
    
    for (const message of messages) {
      try {
        const decryptedContent = encryption.decrypt(message.content);
        updateStmt.run(decryptedContent, message.id);
      } catch (error) {
        console.error(`[DATABASE] Failed to decrypt message ${message.id}:`, error);
      }
    }
    
    // Get all encrypted attachments
    const attachments = db.prepare('SELECT * FROM message_attachments WHERE is_encrypted = 1').all();
    
    console.log(`[DATABASE] Decrypting ${attachments.length} attachments...`);
    
    const updateAttStmt = db.prepare(`
      UPDATE message_attachments 
      SET data = ?, is_encrypted = 0 
      WHERE id = ?
    `);
    
    for (const attachment of attachments) {
      try {
        const decryptedData = encryption.decrypt(attachment.data);
        updateAttStmt.run(decryptedData, attachment.id);
      } catch (error) {
        console.error(`[DATABASE] Failed to decrypt attachment ${attachment.id}:`, error);
      }
    }
    
    console.log('[DATABASE] Decryption migration completed successfully');
    return { messagesDecrypted: messages.length, attachmentsDecrypted: attachments.length };
  } catch (error) {
    console.error('[DATABASE] Error during decryption migration:', error);
    throw error;
  }
}

// ===== PROJECT MANAGEMENT FUNCTIONS =====

function createProject(name, description = '', color = '#3b82f6') {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const id = generateId();
  const now = Date.now();
  
  const stmt = db.prepare(`
    INSERT INTO projects (id, name, description, color, created_at, updated_at, archived)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `);
  
  stmt.run(id, name, description, color, now, now);
  
  return { id, name, description, color, created_at: now, updated_at: now, archived: 0 };
}

function getProjects(includeArchived = false) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const query = includeArchived
    ? 'SELECT * FROM projects ORDER BY updated_at DESC'
    : 'SELECT * FROM projects WHERE archived = 0 ORDER BY updated_at DESC';
  
  const stmt = db.prepare(query);
  return stmt.all();
}

function getProject(projectId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('SELECT * FROM projects WHERE id = ?');
  return stmt.get(projectId);
}

function updateProject(projectId, data) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const { name, description, color, archived } = data;
  const now = Date.now();
  
  const updates = [];
  const values = [];
  
  if (name !== undefined) {
    updates.push('name = ?');
    values.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }
  if (color !== undefined) {
    updates.push('color = ?');
    values.push(color);
  }
  if (archived !== undefined) {
    updates.push('archived = ?');
    values.push(archived ? 1 : 0);
  }
  
  updates.push('updated_at = ?');
  values.push(now);
  values.push(projectId);
  
  const stmt = db.prepare(`
    UPDATE projects 
    SET ${updates.join(', ')}
    WHERE id = ?
  `);
  
  stmt.run(...values);
  return getProject(projectId);
}

function deleteProject(projectId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('DELETE FROM projects WHERE id = ?');
  stmt.run(projectId);
  return { id: projectId };
}

// ===== PROJECT DOCUMENTS FUNCTIONS =====

function createDocument(projectId, title, content = '') {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const id = generateId();
  const now = Date.now();
  const encryptionEnabled = getEncryptionEnabled();
  
  // Get the highest order_index for this project
  const maxOrderStmt = db.prepare('SELECT MAX(order_index) as max_order FROM project_documents WHERE project_id = ?');
  const maxOrderResult = maxOrderStmt.get(projectId);
  const orderIndex = (maxOrderResult?.max_order ?? -1) + 1;
  
  const storedContent = encryptionEnabled ? encryption.encrypt(content) : content;
  
  const stmt = db.prepare(`
    INSERT INTO project_documents (id, project_id, title, content, order_index, created_at, updated_at, is_encrypted)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(id, projectId, title, storedContent, orderIndex, now, now, encryptionEnabled ? 1 : 0);
  
  // Update project updated_at
  db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, projectId);
  
  return { 
    id, 
    project_id: projectId, 
    title, 
    content, 
    order_index: orderIndex,
    created_at: now, 
    updated_at: now 
  };
}

function getProjectDocuments(projectId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    SELECT * FROM project_documents 
    WHERE project_id = ?
    ORDER BY order_index ASC
  `);
  
  const documents = stmt.all(projectId);
  
  return documents.map(doc => ({
    id: doc.id,
    project_id: doc.project_id,
    title: doc.title,
    content: doc.is_encrypted ? encryption.decrypt(doc.content) : doc.content,
    order_index: doc.order_index,
    created_at: doc.created_at,
    updated_at: doc.updated_at
  }));
}

function getDocument(documentId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('SELECT * FROM project_documents WHERE id = ?');
  const doc = stmt.get(documentId);
  
  if (!doc) return null;
  
  return {
    id: doc.id,
    project_id: doc.project_id,
    title: doc.title,
    content: doc.is_encrypted ? encryption.decrypt(doc.content) : doc.content,
    order_index: doc.order_index,
    created_at: doc.created_at,
    updated_at: doc.updated_at
  };
}

function updateDocument(documentId, data) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const { title, content } = data;
  const now = Date.now();
  const encryptionEnabled = getEncryptionEnabled();
  
  const updates = [];
  const values = [];
  
  if (title !== undefined) {
    updates.push('title = ?');
    values.push(title);
  }
  if (content !== undefined) {
    updates.push('content = ?');
    updates.push('is_encrypted = ?');
    values.push(encryptionEnabled ? encryption.encrypt(content) : content);
    values.push(encryptionEnabled ? 1 : 0);
  }
  
  updates.push('updated_at = ?');
  values.push(now);
  values.push(documentId);
  
  const stmt = db.prepare(`
    UPDATE project_documents 
    SET ${updates.join(', ')}
    WHERE id = ?
  `);
  
  stmt.run(...values);
  
  // Update project updated_at
  const doc = db.prepare('SELECT project_id FROM project_documents WHERE id = ?').get(documentId);
  if (doc) {
    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, doc.project_id);
  }
  
  return getDocument(documentId);
}

function deleteDocument(documentId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  // Get project_id before deleting
  const doc = db.prepare('SELECT project_id FROM project_documents WHERE id = ?').get(documentId);
  
  const stmt = db.prepare('DELETE FROM project_documents WHERE id = ?');
  stmt.run(documentId);
  
  // Update project updated_at
  if (doc) {
    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(Date.now(), doc.project_id);
  }
  
  return { id: documentId };
}

function reorderDocuments(projectId, documentIds) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('UPDATE project_documents SET order_index = ? WHERE id = ?');
  
  documentIds.forEach((docId, index) => {
    stmt.run(index, docId);
  });
  
  // Update project updated_at
  db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(Date.now(), projectId);
  
  return { success: true };
}

// ===== CONVERSATION-PROJECT ASSOCIATION FUNCTIONS =====

function attachProjectToConversation(conversationId, projectId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const now = Date.now();
  
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO conversation_projects (conversation_id, project_id, attached_at)
    VALUES (?, ?, ?)
  `);
  
  stmt.run(conversationId, projectId, now);
  return { conversation_id: conversationId, project_id: projectId, attached_at: now };
}

function detachProjectFromConversation(conversationId, projectId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    DELETE FROM conversation_projects 
    WHERE conversation_id = ? AND project_id = ?
  `);
  
  stmt.run(conversationId, projectId);
  return { conversation_id: conversationId, project_id: projectId };
}

function getConversationProjects(conversationId) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(`
    SELECT p.* FROM projects p
    INNER JOIN conversation_projects cp ON p.id = cp.project_id
    WHERE cp.conversation_id = ?
    ORDER BY cp.attached_at DESC
  `);
  
  return stmt.all(conversationId);
}

function getProjectContext(projectId, maxTokens = null) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const project = getProject(projectId);
  if (!project) {
    throw new Error('Project not found');
  }
  
  const documents = getProjectDocuments(projectId);
  
  // Simple token estimation: ~4 characters per token
  let totalChars = 0;
  const includedDocuments = [];
  
  for (const doc of documents) {
    const docChars = doc.content.length;
    
    if (maxTokens) {
      const estimatedTokens = Math.ceil((totalChars + docChars) / 4);
      if (estimatedTokens > maxTokens) {
        break;
      }
    }
    
    totalChars += docChars;
    includedDocuments.push(doc);
  }
  
  return {
    project,
    documents: includedDocuments,
    estimatedTokens: Math.ceil(totalChars / 4),
    totalDocuments: documents.length,
    includedDocuments: includedDocuments.length
  };
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getSettings(key) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const row = stmt.get(key);
  return row ? row.value : null;
}

module.exports = {
  setupDatabase,
  createConversation,
  getConversations,
  deleteConversation,
  saveMessage,
  updateMessage,
  deleteMessage,
  getMessages,
  saveApiKey,
  getApiKey,
  getEncryptionEnabled,
  setEncryptionEnabled,
  migrateToEncryption,
  migrateFromEncryption,
  getSettings,
  // Project management
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  // Document management
  createDocument,
  getProjectDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  reorderDocuments,
  // Conversation-project associations
  attachProjectToConversation,
  detachProjectFromConversation,
  getConversationProjects,
  getProjectContext,
};