import React, { useState, useRef, useEffect } from 'react'
import { Send, Paperclip, Image, Square, Camera, Mic } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import { useSettingsStore } from '../store/settingsStore'
import { useModeStore } from '../store/modeStore'
import { electronService } from '../services/electronService'
import { MessageAttachment } from '../types/chat'
import { Mode } from '../types/mode'
import { FileAttachment } from './FileAttachment'
import { CameraCapture } from './CameraCapture'
import { DragDropOverlay } from './DragDropOverlay'
import { useDragDrop } from '../hooks/useDragDrop'
import { useSounds } from '../hooks/useSounds'
import ModeSelector from './ModeSelector'

export const InputArea: React.FC = () => {
  const [input, setInput] = useState('')
  const [attachments, setAttachments] = useState<MessageAttachment[]>([])
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [showSlashCommands, setShowSlashCommands] = useState(false)
  const [slashFilteredModes, setSlashFilteredModes] = useState<Mode[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const slashMenuRef = useRef<HTMLDivElement>(null)
  
  const sendMessage = useChatStore((state) => state.sendMessage)
  const stopGeneration = useChatStore((state) => state.stopGeneration)
  const isLoading = useChatStore((state) => state.isLoading)
  const selectedModel = useChatStore((state) => state.selectedModel)
  const openaiApiKey = useSettingsStore((state) => state.openaiApiKey)
  const anthropicApiKey = useSettingsStore((state) => state.anthropicApiKey)
  const openrouterApiKey = useSettingsStore((state) => state.openrouterApiKey)
  const cameraEnabled = useSettingsStore((state) => state.cameraEnabled)
  const microphoneEnabled = useSettingsStore((state) => state.microphoneEnabled)
  const selectedMicrophoneId = useSettingsStore((state) => state.selectedMicrophoneId)
  
  const modes = useModeStore((state) => state.modes)
  const activeMode = useModeStore((state) => state.activeMode)
  const { playSound } = useSounds()

  const setActiveMode = useModeStore((state) => state.setActiveMode)

  const getApiKey = () => {
    if (selectedModel.provider === 'openai') return openaiApiKey
    if (selectedModel.provider === 'claude') return anthropicApiKey
    if (selectedModel.provider === 'openrouter') return openrouterApiKey
    if (selectedModel.provider === 'ollama') return '' // Ollama doesn't need API key
    return null
  }

  // Handle slash command detection
  useEffect(() => {
    if (input.startsWith('/')) {
      const searchTerm = input.slice(1).toLowerCase()
      const filtered = modes.filter(mode => 
        mode.slug.toLowerCase().includes(searchTerm) ||
        mode.name.toLowerCase().includes(searchTerm)
      )
      setSlashFilteredModes(filtered)
      setShowSlashCommands(filtered.length > 0)
    } else {
      setShowSlashCommands(false)
    }
  }, [input, modes])

  // Close slash commands on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (slashMenuRef.current && !slashMenuRef.current.contains(event.target as Node)) {
        setShowSlashCommands(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSlashCommandSelect = (mode: Mode) => {
    setActiveMode(mode)
    setInput('')
    setShowSlashCommands(false)
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }

  const handleFileSelect = async (type: 'file' | 'image') => {
    try {
      const options = type === 'image' 
        ? { accept: 'image/*', multiple: true }
        : { accept: '*', multiple: true }
      
      const files = await electronService.selectFiles(options)
      
      if (files.length === 0) return

      const newAttachments: MessageAttachment[] = []

      for (const file of files) {
        try {
          const base64Data = await electronService.readFileAsBase64(file.path)
          
          const attachmentType = file.mimeType.startsWith('image/') ? 'image' : 'file'
          
          newAttachments.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2),
            type: attachmentType,
            name: file.name,
            mimeType: file.mimeType,
            size: file.size,
            data: base64Data
          })
        } catch (error) {
          console.error('Error reading file:', error)
          alert(`Failed to read file: ${file.name}`)
        }
      }

      playSound('file_attached')
      setAttachments([...attachments, ...newAttachments])
    } catch (error) {
      console.error('Error selecting files:', error)
      alert('Failed to select files')
    }
  }

  const handlePaste = async (e: React.ClipboardEvent) => {
    // Check if there's an image in the clipboard
    try {
      const clipboardImage = await electronService.getClipboardImage()
      
      if (clipboardImage) {
        e.preventDefault() // Prevent default paste behavior
        
        // Create attachment from clipboard image
        const newAttachment: MessageAttachment = {
          id: Date.now().toString() + Math.random().toString(36).substr(2),
          type: 'image',
          name: `clipboard-image-${Date.now()}.png`,
          mimeType: clipboardImage.mimeType,
          size: Math.round((clipboardImage.data.length * 3) / 4), // Approximate size from base64
          data: clipboardImage.data
        }
        
        setAttachments([...attachments, newAttachment])
      }
    } catch (error) {
      console.error('Error handling paste:', error)
    }
  }

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter(att => att.id !== id))
  }

  const handleFilesDropped = async (files: File[]) => {
    const newAttachments: MessageAttachment[] = []

    for (const file of files) {
      try {
        // Read file as base64
        const reader = new FileReader()
        const base64Data = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string
            resolve(result.split(',')[1]) // Remove data URL prefix
          }
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
        
        const attachmentType = file.type.startsWith('image/') ? 'image' : 'file'
        
        newAttachments.push({
          id: Date.now().toString() + Math.random().toString(36).substr(2),
          type: attachmentType,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          data: base64Data
        })
      } catch (error) {
        console.error('Error reading file:', error)
        alert(`Failed to read file: ${file.name}`)
      }
    }

    setAttachments([...attachments, ...newAttachments])
  }

  const { isDragging, dragHandlers } = useDragDrop(handleFilesDropped)

  const handleCameraCapture = (base64Data: string) => {
    // Create attachment from captured photo
    const newAttachment: MessageAttachment = {
      id: Date.now().toString() + Math.random().toString(36).substr(2),
      type: 'image',
      name: `camera-photo-${Date.now()}.png`,
      mimeType: 'image/png',
      size: Math.round((base64Data.length * 3) / 4), // Approximate size from base64
      data: base64Data
    }
    
    setAttachments([...attachments, newAttachment])
    playSound('photo_taken')
    setIsCameraOpen(false)
  }

  const handleStartRecording = async () => {
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedMicrophoneId 
          ? { deviceId: { exact: selectedMicrophoneId } }
          : true
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        
        // Convert blob to base64
        const reader = new FileReader()
        reader.readAsDataURL(audioBlob)
        reader.onloadend = async () => {
          const base64Audio = reader.result as string
          const base64Data = base64Audio.split(',')[1]
          
          // TODO: Transcribe audio using Whisper
          // For now, just add as attachment
          const newAttachment: MessageAttachment = {
            id: Date.now().toString() + Math.random().toString(36).substr(2),
            type: 'file',
            name: `voice-recording-${Date.now()}.webm`,
            mimeType: 'audio/webm',
            size: audioBlob.size,
            data: base64Data
          }
          
          setAttachments([...attachments, newAttachment])
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      playSound('recording_started')
      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Failed to start recording. Please check microphone permissions.')
    }
  }

  const handleStopRecording = () => {
      playSound('recording_stopped')
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!input.trim() && attachments.length === 0) || isLoading) return

    const apiKey = getApiKey()
    if (!apiKey && selectedModel.provider !== 'ollama') {
      alert('Please set your API key in settings')
      return
    }

    try {
      // Apply mode context if not in chat mode
      let finalMessage = input.trim() || 'Analyze this'
      if (activeMode.id !== 'chat' && activeMode.prompt) {
        finalMessage = activeMode.prompt.replace('{input}', input.trim() || 'Analyze this')
      }

      playSound('message_sent')
      await sendMessage(finalMessage, apiKey || '', attachments)
      setInput('')
      setAttachments([])
      playSound('error')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    } catch (error) {
      console.error('Error sending message:', error)
      if (selectedModel.provider === 'ollama') {
        alert('Failed to send message. Make sure Ollama is running and the model is installed.')
      } else {
        alert('Failed to send message. Please check your API key and try again.')
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading && !showSlashCommands) {
      e.preventDefault()
      handleSubmit(e)
    } else if (e.key === 'Tab' && showSlashCommands && slashFilteredModes.length === 1) {
      e.preventDefault()
      handleSlashCommandSelect(slashFilteredModes[0])
    } else if (e.key === 'Escape' && showSlashCommands) {
      setShowSlashCommands(false)
    } else if (e.key === 'ArrowDown' && showSlashCommands) {
      e.preventDefault()
      // TODO: Navigate through slash command suggestions
    } else if (e.key === 'ArrowUp' && showSlashCommands) {
      e.preventDefault()
      // TODO: Navigate through slash command suggestions
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isLoading])

  return (
    <>
      <form onSubmit={handleSubmit} className="border-t p-4 relative" style={{ borderTopColor: 'var(--border-primary)' }} {...dragHandlers}>
        <DragDropOverlay isVisible={isDragging} />
        {/* Slash Commands Menu */}
        {showSlashCommands && (
          <div
            ref={slashMenuRef}
            className="absolute bottom-full left-4 mb-2 w-80 border rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto custom-scrollbar"
            style={{
              backgroundColor: 'var(--dropdown-bg)',
              borderColor: 'var(--border-secondary)'
            }}
          >
            <div className="p-2">
              <div className="text-xs px-2 py-1 font-semibold" style={{ color: 'var(--text-muted)' }}>SLASH COMMANDS</div>
              {slashFilteredModes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleSlashCommandSelect(mode)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--dropdown-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span className="text-lg">{mode.icon || '💬'}</span>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium">{mode.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>/{mode.slug}</div>
                  </div>
                  {mode.isCustom && (
                    <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--info)' }}>Custom</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachments.map((attachment) => (
              <FileAttachment
                key={attachment.id}
                attachment={attachment}
                onRemove={() => handleRemoveAttachment(attachment.id)}
                showRemove={true}
              />
            ))}
          </div>
        )}

        <div className="flex items-end space-x-2">
          {/* Mode Selector */}
          <ModeSelector onSlashCommand={handleSlashCommandSelect} />

          {/* Attach buttons */}
          <div className="flex gap-1">
            {cameraEnabled && (
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                disabled={isLoading}
                className="rounded-lg p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: isLoading ? 'var(--bg-tertiary)' : 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
                }}
                title="Take photo with camera"
              >
                <Camera className="w-5 h-5" />
              </button>
            )}
            {microphoneEnabled && (
              <button
                type="button"
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={isLoading}
                className={`rounded-lg p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isRecording ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: isRecording ? 'var(--error)' : (isLoading ? 'var(--bg-tertiary)' : 'var(--bg-tertiary)'),
                  color: isRecording ? 'white' : 'var(--text-secondary)'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = isRecording ? 'var(--error-hover)' : 'var(--bg-hover)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = isRecording ? 'var(--error)' : 'var(--bg-tertiary)'
                  }
                }}
                title={isRecording ? "Stop recording" : "Start recording"}
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleFileSelect('image')}
              disabled={isLoading}
              className="rounded-lg p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading ? 'var(--bg-tertiary)' : 'var(--bg-tertiary)',
                color: 'var(--text-secondary)'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
              }}
              onMouseLeave={(e) => {
                if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
              }}
              title="Attach image"
            >
              <Image className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleFileSelect('file')}
              disabled={isLoading}
              className="rounded-lg p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading ? 'var(--bg-tertiary)' : 'var(--bg-tertiary)',
                color: 'var(--text-secondary)'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-hover)'
              }}
              onMouseLeave={(e) => {
                if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
              }}
              title="Attach file"
            >
              <Paperclip className="w-5 h-5" />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Type your message, use / for commands... (Enter to send, Shift+Enter for new line)"
            className="flex-1 border rounded-lg px-4 py-3 resize-none max-h-40 overflow-y-auto custom-scrollbar"
            style={{
              backgroundColor: 'var(--input-bg)',
              borderColor: 'var(--input-border)',
              color: 'var(--input-text)'
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = 'none'
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-primary-light)'
              e.currentTarget.style.borderColor = 'transparent'
            }}
            onBlur={(e) => {
              e.currentTarget.style.boxShadow = 'none'
              e.currentTarget.style.borderColor = 'var(--input-border)'
            }}
            rows={1}
          />
          
          {/* Send or Stop button */}
          {isLoading ? (
            <button
              type="button"
              onClick={stopGeneration}
              className="text-white rounded-lg p-3 transition-colors"
              style={{ backgroundColor: 'var(--error)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
              title="Stop generation"
            >
              <Square className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() && attachments.length === 0}
              className="text-white rounded-lg p-3 transition-colors disabled:cursor-not-allowed"
              style={{
                backgroundColor: (!input.trim() && attachments.length === 0) ? 'var(--bg-active)' : 'var(--accent-primary)'
              }}
              onMouseEnter={(e) => {
                if (input.trim() || attachments.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
                }
              }}
              onMouseLeave={(e) => {
                if (input.trim() || attachments.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
                }
              }}
              title="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>
      </form>

      {/* Camera Capture Modal */}
      <CameraCapture
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </>
  )
}

export default InputArea