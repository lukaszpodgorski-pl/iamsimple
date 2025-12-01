import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useEncryption } from '../useEncryption'

// Mock the electronService
vi.mock('../../services/electronService', () => ({
  electronService: {
    getEncryptionEnabled: vi.fn(),
    setEncryptionEnabled: vi.fn()
  }
}))

describe('useEncryption', () => {
  let alertSpy: any
  
  beforeEach(() => {
    vi.clearAllMocks()
    alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  afterEach(() => {
    alertSpy.mockRestore()
  })

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useEncryption(false))

    expect(result.current.encryptionEnabled).toBe(false)
    expect(result.current.encryptionLoading).toBe(false)
  })

  it('should load encryption status when isOpen is true', async () => {
    const { electronService } = await import('../../services/electronService')
    vi.mocked(electronService.getEncryptionEnabled).mockResolvedValue(true)

    const { result } = renderHook(() => useEncryption(true))

    await waitFor(() => {
      expect(result.current.encryptionEnabled).toBe(true)
    })

    expect(electronService.getEncryptionEnabled).toHaveBeenCalled()
  })

  it('should not load encryption status when isOpen is false', async () => {
    const { electronService } = await import('../../services/electronService')
    vi.mocked(electronService.getEncryptionEnabled).mockResolvedValue(true)

    renderHook(() => useEncryption(false))

    expect(electronService.getEncryptionEnabled).not.toHaveBeenCalled()
  })

  it('should handle encryption status loading error', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { electronService } = await import('../../services/electronService')
    const error = new Error('Failed to load')
    vi.mocked(electronService.getEncryptionEnabled).mockRejectedValue(error)

    const { result } = renderHook(() => useEncryption(true))

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading encryption status:', error)
    })

    expect(result.current.encryptionEnabled).toBe(false)
    
    consoleErrorSpy.mockRestore()
  })

  it('should enable encryption successfully', async () => {
    const { electronService } = await import('../../services/electronService')
    vi.mocked(electronService.setEncryptionEnabled).mockResolvedValue({
      messagesEncrypted: 10,
      attachmentsEncrypted: 5
    })

    const { result } = renderHook(() => useEncryption(false))

    await act(async () => {
      await result.current.handleEncryptionToggle(true)
    })

    expect(result.current.encryptionEnabled).toBe(true)
    expect(result.current.encryptionLoading).toBe(false)
    expect(electronService.setEncryptionEnabled).toHaveBeenCalledWith(true)
    expect(alertSpy).toHaveBeenCalledWith(
      'Encryption enabled successfully!\n\nEncrypted 10 messages and 5 attachments.'
    )
  })

  it('should disable encryption successfully', async () => {
    const { electronService } = await import('../../services/electronService')
    vi.mocked(electronService.setEncryptionEnabled).mockResolvedValue({
      messagesDecrypted: 8,
      attachmentsDecrypted: 3
    })

    const { result } = renderHook(() => useEncryption(false))

    await act(async () => {
      await result.current.handleEncryptionToggle(false)
    })

    expect(result.current.encryptionEnabled).toBe(false)
    expect(result.current.encryptionLoading).toBe(false)
    expect(electronService.setEncryptionEnabled).toHaveBeenCalledWith(false)
    expect(alertSpy).toHaveBeenCalledWith(
      'Encryption disabled successfully!\n\nDecrypted 8 messages and 3 attachments.'
    )
  })

  it('should set loading state during encryption toggle', async () => {
    const { electronService } = await import('../../services/electronService')
    let resolvePromise: any
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    vi.mocked(electronService.setEncryptionEnabled).mockReturnValue(promise as any)

    const { result } = renderHook(() => useEncryption(false))

    act(() => {
      result.current.handleEncryptionToggle(true)
    })

    expect(result.current.encryptionLoading).toBe(true)

    await act(async () => {
      resolvePromise({ messagesEncrypted: 5, attachmentsEncrypted: 2 })
      await promise
    })

    expect(result.current.encryptionLoading).toBe(false)
  })

  it('should handle encryption toggle error', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { electronService } = await import('../../services/electronService')
    const error = new Error('Encryption failed')
    vi.mocked(electronService.setEncryptionEnabled).mockRejectedValue(error)

    const { result } = renderHook(() => useEncryption(false))

    await act(async () => {
      await result.current.handleEncryptionToggle(true)
    })

    expect(result.current.encryptionLoading).toBe(false)
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error toggling encryption:', error)
    expect(alertSpy).toHaveBeenCalledWith('Failed to toggle encryption. Please try again.')
    
    consoleErrorSpy.mockRestore()
  })

  it('should handle encryption result with zero counts', async () => {
    const { electronService } = await import('../../services/electronService')
    vi.mocked(electronService.setEncryptionEnabled).mockResolvedValue({})

    const { result } = renderHook(() => useEncryption(false))

    await act(async () => {
      await result.current.handleEncryptionToggle(true)
    })

    expect(alertSpy).toHaveBeenCalledWith(
      'Encryption enabled successfully!\n\nEncrypted 0 messages and 0 attachments.'
    )
  })
})