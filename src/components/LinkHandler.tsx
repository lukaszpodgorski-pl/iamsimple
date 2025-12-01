import React, { useState } from 'react'
import { ExternalLink, Copy, Check } from 'lucide-react'
import { useExternalLinks } from '../hooks/useExternalLinks'

interface LinkHandlerProps {
  href: string
  children: React.ReactNode
}

export const LinkHandler: React.FC<LinkHandlerProps> = ({ href, children }) => {
  const { openExternal, copyToClipboard } = useExternalLinks()
  const [copied, setCopied] = useState(false)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    openExternal(href)
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const success = await copyToClipboard(href)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <span className="relative group inline-flex items-center">
      <a
        href={href}
        onClick={handleClick}
        className="underline cursor-pointer transition-colors"
        style={{ color: 'var(--accent-primary-lighter)' }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-primary-lightest)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--accent-primary-lighter)'}
        title={`Open: ${href}`}
      >
        {children}
        <ExternalLink className="w-3 h-3 ml-1 inline" />
      </a>
      <button
        onClick={handleCopy}
        className="ml-1 p-1 opacity-0 group-hover:opacity-100 rounded transition-opacity"
        style={{ backgroundColor: 'transparent' }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        title="Copy link"
      >
        {copied ? (
          <Check className="w-3 h-3" style={{ color: 'var(--success)' }} />
        ) : (
          <Copy className="w-3 h-3" />
        )}
      </button>
    </span>
  )
}