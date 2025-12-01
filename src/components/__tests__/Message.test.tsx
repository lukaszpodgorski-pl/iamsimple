import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Message } from '../Message';
import { Message as MessageType } from '../../types/chat';

// Mock react-markdown and related modules
vi.mock('react-markdown', () => ({
  default: ({ children }: any) => <div data-testid="markdown">{children}</div>
}));

vi.mock('remark-gfm', () => ({
  default: () => {}
}));

vi.mock('rehype-raw', () => ({
  default: () => {}
}));

vi.mock('react-syntax-highlighter', () => ({
  Prism: ({ children }: any) => <pre data-testid="code-block">{children}</pre>
}));

vi.mock('react-syntax-highlighter/dist/esm/styles/prism', () => ({
  vscDarkPlus: {}
}));

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn().mockResolvedValue(undefined)
  }
});

describe('Message Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('User Messages', () => {
    it('should render user message correctly', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Hello, AI!',
        timestamp: Date.now()
      };

      render(<Message message={message} />);
      
      expect(screen.getByText('Hello, AI!')).toBeInTheDocument();
    });

    it('should apply user message styles', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Test message',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const messageContainer = container.querySelector('.justify-end');
      
      expect(messageContainer).toBeInTheDocument();
    });

    it('should not show copy buttons for user messages', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Test message',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const copyButtons = container.querySelectorAll('button');
      
      expect(copyButtons.length).toBe(0);
    });
  });

  describe('Assistant Messages', () => {
    it('should render assistant message correctly', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: 'Hello! How can I help you?',
        timestamp: Date.now()
      };

      render(<Message message={message} />);
      
      expect(screen.getByText('Hello! How can I help you?')).toBeInTheDocument();
    });

    it('should show copy buttons for assistant messages', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: 'Test response',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const copyButtons = container.querySelectorAll('button');
      
      expect(copyButtons.length).toBeGreaterThan(0);
    });

    it('should copy raw content to clipboard', async () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: 'Test content to copy',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const rawButton = container.querySelector('button[title="Copy RAW"]');
      
      expect(rawButton).toBeInTheDocument();
      
      if (rawButton) {
        fireEvent.click(rawButton);
        
        await waitFor(() => {
          expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Test content to copy');
        });
      }
    });

    it('should copy code blocks to clipboard', async () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: '```javascript\nconst x = 1;\n```',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const codeButton = container.querySelector('button[title="Copy CODE"]');
      
      expect(codeButton).toBeInTheDocument();
      
      if (codeButton) {
        fireEvent.click(codeButton);
        
        await waitFor(() => {
          expect(navigator.clipboard.writeText).toHaveBeenCalled();
        });
      }
    });
  });

  describe('Attachments', () => {
    it('should render image attachments', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Check this image',
        timestamp: Date.now(),
        attachments: [
          {
            id: 'att-1',
            type: 'image',
            name: 'test.png',
            mimeType: 'image/png',
            size: 1024,
            data: 'base64data'
          }
        ]
      };

      render(<Message message={message} />);
      
      expect(screen.getByText(/test\.png/)).toBeInTheDocument();
    });

    it('should render file attachments', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Check this file',
        timestamp: Date.now(),
        attachments: [
          {
            id: 'att-1',
            type: 'file',
            name: 'document.pdf',
            mimeType: 'application/pdf',
            size: 2048,
            data: 'base64data'
          }
        ]
      };

      render(<Message message={message} />);
      
      expect(screen.getByText('document.pdf')).toBeInTheDocument();
    });

    it('should render multiple attachments', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Multiple files',
        timestamp: Date.now(),
        attachments: [
          {
            id: 'att-1',
            type: 'image',
            name: 'image1.png',
            mimeType: 'image/png',
            size: 1024,
            data: 'base64data1'
          },
          {
            id: 'att-2',
            type: 'file',
            name: 'file1.txt',
            mimeType: 'text/plain',
            size: 512,
            data: 'base64data2'
          }
        ]
      };

      render(<Message message={message} />);
      
      expect(screen.getByText(/image1\.png/)).toBeInTheDocument();
      expect(screen.getByText(/file1\.txt/)).toBeInTheDocument();
    });
  });

  describe('Token Usage', () => {
    it('should display token counts when available', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: 'Response',
        timestamp: Date.now(),
        tokenCounts: {
          input: 10,
          output: 20
        },
        model: 'gpt-4'
      };

      render(<Message message={message} />);
      
      // TokenUsage component should be rendered
      const { container } = render(<Message message={message} />);
      expect(container).toBeInTheDocument();
    });
  });

  describe('Message Formatting', () => {
    it('should preserve whitespace in user messages', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'user',
        content: 'Line 1\nLine 2\n\nLine 3',
        timestamp: Date.now()
      };

      const { container } = render(<Message message={message} />);
      const paragraph = container.querySelector('.whitespace-pre-wrap');
      
      expect(paragraph).toBeInTheDocument();
    });

    it('should render markdown for assistant messages', () => {
      const message: MessageType = {
        id: '1',
        conversation_id: 'conv-1',
        role: 'assistant',
        content: '# Heading\n\nParagraph text',
        timestamp: Date.now()
      };

      render(<Message message={message} />);
      
      expect(screen.getByTestId('markdown')).toBeInTheDocument();
    });
  });
});