import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, FileText, Code2 } from 'lucide-react'
import { Message as MessageType } from '../types/chat'
import { FileAttachment } from './FileAttachment'
import { TokenUsage } from './TokenUsage'
import { LinkHandler } from './LinkHandler'

interface MessageProps {
  message: MessageType
}

export const Message: React.FC<MessageProps> = ({ message }) => {
  const [copied, setCopied] = useState(false)
  const [copiedRaw, setCopiedRaw] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const copyRaw = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopiedRaw(true)
    setTimeout(() => setCopiedRaw(false), 2000)
  }

  const copyCode = async () => {
    // Extract code blocks from markdown
    const codeBlockRegex = /```[\s\S]*?```/g
    const codeBlocks = message.content.match(codeBlockRegex) || []
    const codeContent = codeBlocks.map(block => 
      block.replace(/```\w*\n?/, '').replace(/```$/, '')
    ).join('\n\n')
    
    await navigator.clipboard.writeText(codeContent || message.content)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const isUser = message.role === 'user'

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className="max-w-[80%] rounded-lg px-4 py-3 relative group"
        style={isUser ? {
          backgroundColor: 'var(--accent-primary)',
          color: 'white'
        } : {
          backgroundColor: 'var(--bg-tertiary)',
          color: 'var(--text-primary)',
          borderColor: 'var(--border-secondary)',
          borderWidth: '1px'
        }}
      >
        {/* Copy buttons - only for assistant messages */}
        {!isUser && (
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={copyRaw}
              className="p-1.5 rounded transition-colors"
              style={{ backgroundColor: 'var(--bg-hover)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-active)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              title="Copy RAW"
            >
              {copiedRaw ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={copyCode}
              className="p-1.5 rounded transition-colors"
              style={{ backgroundColor: 'var(--bg-hover)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-active)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              title="Copy CODE"
            >
              {copiedCode ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Code2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}

        {/* Display attachments if present */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mb-3 space-y-2">
            {message.attachments.map((attachment) => (
              <FileAttachment
                key={attachment.id}
                attachment={attachment}
                showRemove={false}
              />
            ))}
          </div>
        )}

        {/* Display message content */}
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="markdown prose prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                a: ({ href, children }) => (
                  <LinkHandler href={href || '#'}>
                    {children}
                  </LinkHandler>
                ),
                code({ className, children }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const codeString = String(children).replace(/\n$/, '')
                  const isInline = !codeString.includes('\n')

                  return !isInline && match ? (
                    <div className="relative group">
                      <button
                        onClick={() => copyToClipboard(codeString)}
                        className="absolute top-2 right-2 p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: 'var(--bg-hover)' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-active)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                        title="Copy code"
                      >
                        {copied ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <SyntaxHighlighter
                        style={vscDarkPlus as any}
                        language={match[1]}
                        PreTag="div"
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code className={className}>
                      {children}
                    </code>
                  )
                }
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Display token counts if available */}
        <div
          className="border-t pt-2"
          style={{
            borderTopColor: isUser ? 'var(--accent-primary-light)' : 'var(--border-secondary)'
          }}
        >
          <TokenUsage
            inputTokens={message.tokenCounts?.input}
            outputTokens={message.tokenCounts?.output}
            model={message.model}
          />
        </div>
      </div>
    </div>
  )
}

export default Message