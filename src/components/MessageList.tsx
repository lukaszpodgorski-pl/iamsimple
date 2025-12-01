import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useChatStore } from '../store/chatStore'
import { useSounds } from '../hooks/useSounds'
import Message from './Message'
import LoadingIndicator from './LoadingIndicator'

export const MessageList: React.FC = () => {
  const { t } = useTranslation()
  const messages = useChatStore((state) => state.messages)
  const isLoading = useChatStore((state) => state.isLoading)
  const streamingMessage = useChatStore((state) => state.streamingMessage)
  const { playSound } = useSounds()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  // Typewriter animation state
  const [displayedText, setDisplayedText] = useState('')
  const fullText = t('app.welcomeMessage')
  
  useEffect(() => {
    if (messages.length === 0 && !isLoading) {
      let currentIndex = 0
      setDisplayedText('')
      
      const interval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setDisplayedText(fullText.slice(0, currentIndex))
          currentIndex++
        } else {
          clearInterval(interval)
        }
      }, 50) // 50ms per character for smooth typing effect
      
      return () => clearInterval(interval)
    }
  }, [messages.length, isLoading, fullText])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingMessage])

  // Play sound when new assistant message arrives
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage.role === 'assistant') {
        playSound('message_received')
      }
    }
  }, [messages.length, playSound])

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4">
      {messages.length === 0 && !isLoading && (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            {/* Avatar Circle with pulse animation */}
            <div className="mb-8 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 rounded-full animate-ping" style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)' }}></div>
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 shadow-lg transition-transform hover:scale-105"
                  style={{
                    borderColor: 'var(--accent-primary)',
                    boxShadow: '0 0 20px rgba(37, 99, 235, 0.5)'
                  }}>
                  <img
                    src="./avatar.png"
                    alt="AI Assistant Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
            
            {/* Animated Welcome Text */}
            <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent min-h-[2rem]">
              {displayedText}
              <span className="animate-pulse">|</span>
            </h2>
            <p className="text-sm opacity-0 animate-fade-in"
              style={{
                color: 'var(--text-muted)',
                animationDelay: '2s',
                animationFillMode: 'forwards'
              }}>
              {t('app.startChatting')}
            </p>
          </div>
        </div>
      )}
      
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      
      {streamingMessage && (
        <div className="flex justify-start mb-4">
          <div className="max-w-[80%] rounded-lg px-4 py-3 border"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-secondary)'
            }}>
            <p className="whitespace-pre-wrap">{streamingMessage}</p>
          </div>
        </div>
      )}
      
      {isLoading && !streamingMessage && (
        <div className="flex justify-start mb-4">
          <div className="max-w-[80%] rounded-lg px-4 py-3 border"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              borderColor: 'var(--border-secondary)'
            }}>
            <LoadingIndicator />
          </div>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  )
}

export default MessageList