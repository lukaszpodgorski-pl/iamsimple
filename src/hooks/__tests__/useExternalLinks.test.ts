import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useExternalLinks } from '../useExternalLinks'

describe('useExternalLinks', () => {
  let consoleErrorSpy: any
  let windowOpenSpy: any
  let mockElectron: any

  beforeEach(() => {
    vi.clearAllMocks()
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    
    // Reset window.electron
    mockElectron = {
      openExternal: vi.fn()
    }
    ;(window as any).electron = undefined
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
    windowOpenSpy.mockRestore()
    ;(window as any).electron = undefined
  })

  describe('openExternal', () => {
    it('should open https URL using electron API when available', () => {
      ;(window as any).electron = mockElectron
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('https://example.com')
      })

      expect(mockElectron.openExternal).toHaveBeenCalledWith('https://example.com')
      expect(windowOpenSpy).not.toHaveBeenCalled()
    })

    it('should open http URL using electron API when available', () => {
      ;(window as any).electron = mockElectron
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('http://example.com')
      })

      expect(mockElectron.openExternal).toHaveBeenCalledWith('http://example.com')
      expect(windowOpenSpy).not.toHaveBeenCalled()
    })

    it('should fallback to window.open when electron API is not available', () => {
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('https://example.com')
      })

      expect(windowOpenSpy).toHaveBeenCalledWith('https://example.com', '_blank', 'noopener,noreferrer')
    })

    it('should not open URL with invalid protocol', () => {
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('ftp://example.com')
      })

      expect(windowOpenSpy).not.toHaveBeenCalled()
      expect(mockElectron.openExternal).not.toHaveBeenCalled()
    })

    it('should not open URL with javascript protocol', () => {
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('javascript:alert(1)')
      })

      // javascript: protocol is invalid for URL constructor, so it won't open
      expect(windowOpenSpy).not.toHaveBeenCalled()
    })

    it('should handle invalid URL gracefully', () => {
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('not a valid url')
      })

      expect(windowOpenSpy).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalled()
    })

    it('should handle empty URL', () => {
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('')
      })

      expect(windowOpenSpy).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalled()
    })

    it('should handle URL with special characters', () => {
      ;(window as any).electron = mockElectron
      const { result } = renderHook(() => useExternalLinks())

      act(() => {
        result.current.openExternal('https://example.com/path?query=value&other=123')
      })

      expect(mockElectron.openExternal).toHaveBeenCalledWith('https://example.com/path?query=value&other=123')
    })
  })

  describe('copyToClipboard', () => {
    it('should copy text to clipboard successfully', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      const { result } = renderHook(() => useExternalLinks())

      let success: boolean = false
      await act(async () => {
        success = await result.current.copyToClipboard('test text')
      })

      expect(success).toBe(true)
      expect(writeTextMock).toHaveBeenCalledWith('test text')
    })

    it('should return false on clipboard error', async () => {
      const writeTextMock = vi.fn().mockRejectedValue(new Error('Clipboard error'))
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      const { result } = renderHook(() => useExternalLinks())

      let success: boolean = true
      await act(async () => {
        success = await result.current.copyToClipboard('test text')
      })

      expect(success).toBe(false)
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to copy to clipboard:', expect.any(Error))
    })

    it('should handle empty string', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      const { result } = renderHook(() => useExternalLinks())

      let success: boolean = false
      await act(async () => {
        success = await result.current.copyToClipboard('')
      })

      expect(success).toBe(true)
      expect(writeTextMock).toHaveBeenCalledWith('')
    })

    it('should handle multiline text', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      const { result } = renderHook(() => useExternalLinks())
      const multilineText = 'line1\nline2\nline3'

      let success: boolean = false
      await act(async () => {
        success = await result.current.copyToClipboard(multilineText)
      })

      expect(success).toBe(true)
      expect(writeTextMock).toHaveBeenCalledWith(multilineText)
    })
  })
})