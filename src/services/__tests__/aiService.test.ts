import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { aiService } from '../aiService';
import { Message } from '../../types/chat';

// Mock fetch globally
global.fetch = vi.fn();

describe('AIService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    aiService.abort();
  });

  describe('OpenAI Provider', () => {
    it('should send message to OpenAI API', async () => {
      const mockResponse = {
        choices: [{ message: { content: 'AI response' } }],
        usage: { prompt_tokens: 10, completion_tokens: 20 }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      const result = await aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4',
        apiKey: 'test-key'
      });

      expect(result.content).toBe('AI response');
      expect(result.usage).toEqual({
        inputTokens: 10,
        outputTokens: 20
      });
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-key'
          })
        })
      );
    });

    it('should handle OpenAI API errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ error: { message: 'Invalid API key' } })
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      await expect(aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4',
        apiKey: 'invalid-key'
      })).rejects.toThrow('Invalid API key');
    });

    it('should handle streaming responses from OpenAI', async () => {
      const chunks = ['Hello', ' ', 'World'];
      const receivedChunks: string[] = [];

      const mockStream = new ReadableStream({
        start(controller) {
          chunks.forEach(chunk => {
            controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({
              choices: [{ delta: { content: chunk } }]
            })}\n\n`));
          });
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
          controller.close();
        }
      });

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        body: mockStream
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      const result = await aiService.sendMessage(
        messages,
        { provider: 'openai', model: 'gpt-4', apiKey: 'test-key' },
        (chunk) => receivedChunks.push(chunk)
      );

      expect(result.content).toBe('Hello World');
      expect(receivedChunks).toEqual(chunks);
    });
  });

  describe('Claude Provider', () => {
    it('should send message to Claude API', async () => {
      const mockResponse = {
        content: [{ type: 'text', text: 'Claude response' }],
        usage: { input_tokens: 15, output_tokens: 25 }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      const result = await aiService.sendMessage(messages, {
        provider: 'claude',
        model: 'claude-3-opus',
        apiKey: 'test-key'
      });

      expect(result.content).toBe('Claude response');
      expect(result.usage).toEqual({
        inputTokens: 15,
        outputTokens: 25
      });
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.anthropic.com/v1/messages',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'x-api-key': 'test-key'
          })
        })
      );
    });

    it('should handle system messages separately for Claude', async () => {
      const mockResponse = {
        content: [{ text: 'Response' }],
        usage: { input_tokens: 10, output_tokens: 10 }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'system', content: 'You are helpful', timestamp: Date.now() },
        { id: '2', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      await aiService.sendMessage(messages, {
        provider: 'claude',
        model: 'claude-3-opus',
        apiKey: 'test-key'
      });

      const callArgs = (global.fetch as any).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      
      expect(body.system).toBe('You are helpful');
      expect(body.messages).toHaveLength(1);
      expect(body.messages[0].role).toBe('user');
    });
  });

  describe('Ollama Provider', () => {
    it('should send message to Ollama API', async () => {
      const mockResponse = {
        message: { content: 'Ollama response' }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      const result = await aiService.sendMessage(messages, {
        provider: 'ollama',
        model: 'llama2',
        endpoint: 'http://localhost:11434'
      });

      expect(result.content).toBe('Ollama response');
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/chat',
        expect.objectContaining({
          method: 'POST'
        })
      );
    });

    it('should use default endpoint if not provided', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: { content: 'Response' } })
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      await aiService.sendMessage(messages, {
        provider: 'ollama',
        model: 'llama2'
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/chat',
        expect.any(Object)
      );
    });
  });

  describe('Abort Functionality', () => {
    it('should have abort method', () => {
      expect(typeof aiService.abort).toBe('function');
      
      // Test that abort can be called without error
      expect(() => aiService.abort()).not.toThrow();
    });
  });

  describe('Attachment Handling', () => {
    it('should format image attachments for OpenAI', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Response' } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 }
        })
      });

      const messages: Message[] = [
        {
          id: '1',
          conversation_id: 'conv-1',
          role: 'user',
          content: 'What is this?',
          timestamp: Date.now(),
          attachments: [{
            id: 'att-1',
            type: 'image',
            name: 'test.png',
            mimeType: 'image/png',
            size: 1024,
            data: 'base64data'
          }]
        }
      ];

      await aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4-vision',
        apiKey: 'test-key'
      });

      const callArgs = (global.fetch as any).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      
      expect(body.messages[0].content).toBeInstanceOf(Array);
      expect(body.messages[0].content).toContainEqual(
        expect.objectContaining({
          type: 'image_url'
        })
      );
    });

    it('should format file attachments as text', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Response' } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 }
        })
      });

      const fileContent = 'Hello, World!';
      const base64Content = btoa(fileContent);

      const messages: Message[] = [
        {
          id: '1',
          conversation_id: 'conv-1',
          role: 'user',
          content: 'Check this file',
          timestamp: Date.now(),
          attachments: [{
            id: 'att-1',
            type: 'file',
            name: 'test.txt',
            mimeType: 'text/plain',
            size: fileContent.length,
            data: base64Content
          }]
        }
      ];

      await aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4',
        apiKey: 'test-key'
      });

      const callArgs = (global.fetch as any).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      
      expect(body.messages[0].content).toContain('test.txt');
      expect(body.messages[0].content).toContain(fileContent);
    });
  });

  describe('Temperature and MaxTokens', () => {
    it('should use custom temperature and maxTokens', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Response' } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 }
        })
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      await aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4',
        apiKey: 'test-key',
        temperature: 0.5,
        maxTokens: 2048
      });

      const callArgs = (global.fetch as any).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      
      expect(body.temperature).toBe(0.5);
      expect(body.max_tokens).toBe(2048);
    });

    it('should use default temperature and maxTokens if not provided', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Response' } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 }
        })
      });

      const messages: Message[] = [
        { id: '1', conversation_id: 'conv-1', role: 'user', content: 'Hello', timestamp: Date.now() }
      ];

      await aiService.sendMessage(messages, {
        provider: 'openai',
        model: 'gpt-4',
        apiKey: 'test-key'
      });

      const callArgs = (global.fetch as any).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      
      expect(body.temperature).toBe(0.7);
      expect(body.max_tokens).toBe(4096);
    });
  });
});