import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useChatStore } from '../chatStore';

// Mock electron service
vi.mock('../../services/electronService', () => ({
  electronService: {
    getConversations: vi.fn().mockResolvedValue([]),
    createConversation: vi.fn().mockImplementation((title) => Promise.resolve({
      id: 'conv-1',
      title: title || 'New Chat',
      created_at: Date.now(),
      model: 'test-model'
    })),
    getMessages: vi.fn().mockResolvedValue([]),
    saveMessage: vi.fn().mockImplementation((convId, role, content) => Promise.resolve({
      id: `msg-${Date.now()}`,
      conversation_id: convId,
      role,
      content,
      timestamp: Date.now()
    })),
    deleteConversation: vi.fn().mockResolvedValue(undefined),
    updateMessage: vi.fn().mockResolvedValue(undefined),
    deleteMessage: vi.fn().mockResolvedValue(undefined)
  }
}));

// Mock AI service
vi.mock('../../services/aiService', () => ({
  aiService: {
    sendMessage: vi.fn().mockResolvedValue({
      content: 'AI response',
      usage: {
        inputTokens: 10,
        outputTokens: 20
      }
    }),
    abort: vi.fn()
  }
}));

// Mock settings store
vi.mock('../settingsStore', () => ({
  useSettingsStore: {
    getState: vi.fn().mockReturnValue({
      ollamaEndpoint: 'http://localhost:11434',
      environmentEnabled: true,
      systemPromptEnabled: true
    })
  }
}));

describe('ChatStore', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    
    // Reset store to initial state
    useChatStore.setState({
      conversations: [],
      currentConversationId: null,
      messages: [],
      isLoading: false,
      selectedModel: {
        id: 'default',
        name: 'Select a model',
        provider: 'ollama',
        contextWindow: 4096,
        description: 'Please select a model from settings'
      },
      streamingMessage: '',
      promptManager: null
    });
  });

  describe('Initial State', () => {
    it('should initialize with empty conversations', () => {
      const state = useChatStore.getState();
      expect(state.conversations).toEqual([]);
    });

    it('should initialize with no current conversation', () => {
      const state = useChatStore.getState();
      expect(state.currentConversationId).toBeNull();
    });

    it('should initialize with empty messages', () => {
      const state = useChatStore.getState();
      expect(state.messages).toEqual([]);
    });

    it('should initialize with not loading', () => {
      const state = useChatStore.getState();
      expect(state.isLoading).toBe(false);
    });

    it('should initialize with default model', () => {
      const state = useChatStore.getState();
      expect(state.selectedModel).toBeDefined();
      expect(state.selectedModel.id).toBe('default');
    });
  });

  describe('loadConversations', () => {
    it('should load conversations from electron service', async () => {
      const mockConversations = [
        { id: '1', title: 'Chat 1', created_at: Date.now(), updated_at: Date.now(), model: 'test' },
        { id: '2', title: 'Chat 2', created_at: Date.now(), updated_at: Date.now(), model: 'test' }
      ];
      
      const { electronService } = await import('../../services/electronService');
      vi.mocked(electronService.getConversations).mockResolvedValue(mockConversations);
      
      await useChatStore.getState().loadConversations();
      
      const state = useChatStore.getState();
      expect(state.conversations).toEqual(mockConversations);
    });

    it('should handle errors gracefully', async () => {
      const { electronService } = await import('../../services/electronService');
      vi.mocked(electronService.getConversations).mockRejectedValue(new Error('Failed'));
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      await useChatStore.getState().loadConversations();
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('createConversation', () => {
    it('should create a new conversation', async () => {
      await useChatStore.getState().createConversation('Test Chat');
      
      const state = useChatStore.getState();
      expect(state.conversations).toHaveLength(1);
      expect(state.conversations[0].title).toBe('Test Chat');
      expect(state.currentConversationId).toBe('conv-1');
    });

    it('should create conversation with default title', async () => {
      await useChatStore.getState().createConversation();
      
      const state = useChatStore.getState();
      expect(state.conversations[0].title).toBe('New Chat');
    });

    it('should set current conversation to new conversation', async () => {
      await useChatStore.getState().createConversation('Test');
      
      const state = useChatStore.getState();
      expect(state.currentConversationId).toBe('conv-1');
    });

    it('should clear messages when creating new conversation', async () => {
      // Set some messages first
      useChatStore.setState({
        messages: [
          { id: '1', conversation_id: 'old', role: 'user', content: 'test', timestamp: Date.now() }
        ]
      });
      
      await useChatStore.getState().createConversation('Test');
      
      const state = useChatStore.getState();
      expect(state.messages).toEqual([]);
    });
  });

  describe('selectConversation', () => {
    it('should load messages for selected conversation', async () => {
      const mockMessages = [
        { id: '1', conversation_id: 'conv-1', role: 'user' as const, content: 'Hello', timestamp: Date.now() },
        { id: '2', conversation_id: 'conv-1', role: 'assistant' as const, content: 'Hi', timestamp: Date.now() }
      ];
      
      const { electronService } = await import('../../services/electronService');
      vi.mocked(electronService.getMessages).mockResolvedValue(mockMessages);
      
      await useChatStore.getState().selectConversation('conv-1');
      
      const state = useChatStore.getState();
      expect(state.currentConversationId).toBe('conv-1');
      expect(state.messages).toEqual(mockMessages);
    });

    it('should handle errors when loading messages', async () => {
      const { electronService } = await import('../../services/electronService');
      vi.mocked(electronService.getMessages).mockRejectedValue(new Error('Failed'));
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      await useChatStore.getState().selectConversation('conv-1');
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('deleteConversation', () => {
    it('should delete conversation from list', async () => {
      // Setup initial conversations
      useChatStore.setState({
        conversations: [
          { id: 'conv-1', title: 'Chat 1', created_at: Date.now(), updated_at: Date.now(), model: 'test' },
          { id: 'conv-2', title: 'Chat 2', created_at: Date.now(), updated_at: Date.now(), model: 'test' }
        ]
      });
      
      await useChatStore.getState().deleteConversation('conv-1');
      
      const state = useChatStore.getState();
      expect(state.conversations).toHaveLength(1);
      expect(state.conversations[0].id).toBe('conv-2');
    });

    it('should clear current conversation if deleted', async () => {
      useChatStore.setState({
        conversations: [
          { id: 'conv-1', title: 'Chat 1', created_at: Date.now(), updated_at: Date.now(), model: 'test' }
        ],
        currentConversationId: 'conv-1'
      });
      
      await useChatStore.getState().deleteConversation('conv-1');
      
      const state = useChatStore.getState();
      expect(state.currentConversationId).toBeNull();
      expect(state.messages).toEqual([]);
    });

    it('should not affect current conversation if different conversation deleted', async () => {
      useChatStore.setState({
        conversations: [
          { id: 'conv-1', title: 'Chat 1', created_at: Date.now(), updated_at: Date.now(), model: 'test' },
          { id: 'conv-2', title: 'Chat 2', created_at: Date.now(), updated_at: Date.now(), model: 'test' }
        ],
        currentConversationId: 'conv-1',
        messages: [
          { id: '1', conversation_id: 'conv-1', role: 'user', content: 'test', timestamp: Date.now() }
        ]
      });
      
      await useChatStore.getState().deleteConversation('conv-2');
      
      const state = useChatStore.getState();
      expect(state.currentConversationId).toBe('conv-1');
      expect(state.messages).toHaveLength(1);
    });
  });

  describe('setSelectedModel', () => {
    it('should set selected model and save to localStorage', () => {
      const newModel = {
        id: 'gpt-4',
        name: 'GPT-4',
        provider: 'openai' as const,
        contextWindow: 8192,
        description: 'OpenAI GPT-4'
      };
      
      useChatStore.getState().setSelectedModel(newModel);
      
      const state = useChatStore.getState();
      expect(state.selectedModel).toEqual(newModel);
      
      const stored = localStorage.getItem('selectedModel');
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed).toEqual(newModel);
    });

    it('should handle localStorage errors gracefully', () => {
      const newModel = {
        id: 'test',
        name: 'Test',
        provider: 'ollama' as const,
        contextWindow: 4096,
        description: 'Test model'
      };
      
      // Mock localStorage.setItem to throw
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage full');
      });
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      useChatStore.getState().setSelectedModel(newModel);
      
      const state = useChatStore.getState();
      expect(state.selectedModel).toEqual(newModel);
      expect(consoleSpy).toHaveBeenCalled();
      
      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe('stopGeneration', () => {
    it('should abort AI service and clear loading state', async () => {
      const { aiService } = await import('../../services/aiService');
      
      useChatStore.setState({
        isLoading: true,
        streamingMessage: 'partial response'
      });
      
      useChatStore.getState().stopGeneration();
      
      const state = useChatStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.streamingMessage).toBe('');
      expect(aiService.abort).toHaveBeenCalled();
    });
  });

  describe('clearStreamingMessage', () => {
    it('should clear streaming message', () => {
      useChatStore.setState({
        streamingMessage: 'some message'
      });
      
      useChatStore.getState().clearStreamingMessage();
      
      const state = useChatStore.getState();
      expect(state.streamingMessage).toBe('');
    });
  });

  describe('newConversation', () => {
    it('should create a new conversation', async () => {
      await useChatStore.getState().newConversation();
      
      const state = useChatStore.getState();
      expect(state.conversations).toHaveLength(1);
      expect(state.currentConversationId).toBe('conv-1');
    });
  });
});