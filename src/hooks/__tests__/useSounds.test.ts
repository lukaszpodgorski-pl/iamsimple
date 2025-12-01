import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSounds } from '../useSounds'
import { soundService } from '../../services/soundService'
import { useSettingsStore } from '../../store/settingsStore'

vi.mock('../../services/soundService', () => ({
  soundService: {
    updateSettings: vi.fn(),
    playSound: vi.fn(),
    showNotification: vi.fn(),
  }
}))

describe('useSounds', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Reset store to default state
    useSettingsStore.setState({
      soundSettings: {
        enabled: true,
        volume: 50,
        notificationsEnabled: true,
        eventSounds: {
          message_sent: { enabled: true, soundFile: 'message_sent.mp3' },
          message_received: { enabled: true, soundFile: 'message_received.mp3' },
          error: { enabled: true, soundFile: 'error.mp3' },
          message_deleted: { enabled: true, soundFile: 'message_deleted.mp3' },
          new_conversation: { enabled: true, soundFile: 'new_conversation.mp3' },
          file_attached: { enabled: true, soundFile: 'file_attached.mp3' },
          recording_started: { enabled: true, soundFile: 'recording_started.mp3' },
          recording_stopped: { enabled: true, soundFile: 'recording_stopped.mp3' },
          photo_taken: { enabled: true, soundFile: 'photo_taken.mp3' },
        }
      }
    })
  })

  it('should initialize sound service with settings', () => {
    renderHook(() => useSounds())
    
    expect(soundService.updateSettings).toHaveBeenCalled()
  })

  it('should update sound service when settings change', () => {
    const { rerender } = renderHook(() => useSounds())
    
    const initialCallCount = (soundService.updateSettings as any).mock.calls.length
    
    // Change settings
    act(() => {
      useSettingsStore.setState({
        soundSettings: {
          enabled: false,
          volume: 75,
          notificationsEnabled: false,
          eventSounds: {
            message_sent: { enabled: false, soundFile: 'message_sent.mp3' },
            message_received: { enabled: true, soundFile: 'message_received.mp3' },
            error: { enabled: true, soundFile: 'error.mp3' },
            message_deleted: { enabled: true, soundFile: 'message_deleted.mp3' },
            new_conversation: { enabled: true, soundFile: 'new_conversation.mp3' },
            file_attached: { enabled: true, soundFile: 'file_attached.mp3' },
            recording_started: { enabled: true, soundFile: 'recording_started.mp3' },
            recording_stopped: { enabled: true, soundFile: 'recording_stopped.mp3' },
            photo_taken: { enabled: true, soundFile: 'photo_taken.mp3' },
          }
        }
      })
    })
    
    rerender()
    
    // Should have been called again
    expect((soundService.updateSettings as any).mock.calls.length).toBeGreaterThan(initialCallCount)
  })

  it('should play sound', async () => {
    const { result } = renderHook(() => useSounds())
    
    await act(async () => {
      await result.current.playSound('message_sent')
    })
    
    expect(soundService.playSound).toHaveBeenCalledWith('message_sent')
  })

  it('should show notification', async () => {
    const { result } = renderHook(() => useSounds())
    
    await act(async () => {
      await result.current.showNotification('Test Title', { body: 'Test Body' })
    })
    
    expect(soundService.showNotification).toHaveBeenCalledWith('Test Title', { body: 'Test Body' })
  })

  it('should notify user with sound and notification', async () => {
    const { result } = renderHook(() => useSounds())
    
    await act(async () => {
      await result.current.notifyUser('message_received', 'New Message', { body: 'You have a new message' })
    })
    
    expect(soundService.playSound).toHaveBeenCalledWith('message_received')
    expect(soundService.showNotification).toHaveBeenCalledWith('New Message', { body: 'You have a new message' })
  })

  it('should notify user with sound only when notification title not provided', async () => {
    const { result } = renderHook(() => useSounds())
    
    await act(async () => {
      await result.current.notifyUser('error')
    })
    
    expect(soundService.playSound).toHaveBeenCalledWith('error')
    expect(soundService.showNotification).not.toHaveBeenCalled()
  })

  it('should return correct enabled states', () => {
    const { result } = renderHook(() => useSounds())
    
    expect(result.current.soundEnabled).toBe(true)
    expect(result.current.notificationsEnabled).toBe(true)
  })

  it('should update enabled states when settings change', () => {
    const { result, rerender } = renderHook(() => useSounds())
    
    expect(result.current.soundEnabled).toBe(true)
    
    act(() => {
      useSettingsStore.setState({
        soundSettings: {
          enabled: false,
          volume: 50,
          notificationsEnabled: false,
          eventSounds: {
            message_sent: { enabled: true, soundFile: 'message_sent.mp3' },
            message_received: { enabled: true, soundFile: 'message_received.mp3' },
            error: { enabled: true, soundFile: 'error.mp3' },
            message_deleted: { enabled: true, soundFile: 'message_deleted.mp3' },
            new_conversation: { enabled: true, soundFile: 'new_conversation.mp3' },
            file_attached: { enabled: true, soundFile: 'file_attached.mp3' },
            recording_started: { enabled: true, soundFile: 'recording_started.mp3' },
            recording_stopped: { enabled: true, soundFile: 'recording_stopped.mp3' },
            photo_taken: { enabled: true, soundFile: 'photo_taken.mp3' },
          }
        }
      })
    })
    
    rerender()
    
    expect(result.current.soundEnabled).toBe(false)
    expect(result.current.notificationsEnabled).toBe(false)
  })
})