import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useUpdateCheck } from '../useUpdateCheck'
import { updateService } from '../../services/updateService'

vi.mock('../../services/updateService', () => ({
  updateService: {
    checkForUpdates: vi.fn()
  }
}))

describe('useUpdateCheck', () => {
  let windowOpenSpy: any

  beforeEach(() => {
    vi.clearAllMocks()
    windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
  })

  afterEach(() => {
    windowOpenSpy.mockRestore()
  })

  it('should initialize with null updateInfo and not checking', () => {
    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    expect(result.current.updateInfo).toBeNull()
    expect(result.current.checkingUpdate).toBe(false)
  })

  it('should not check for updates when modal is closed', () => {
    renderHook(() => useUpdateCheck(false, 'info'))

    expect(updateService.checkForUpdates).not.toHaveBeenCalled()
  })

  it('should not check for updates when on different tab', () => {
    renderHook(() => useUpdateCheck(true, 'general'))

    expect(updateService.checkForUpdates).not.toHaveBeenCalled()
  })

  it('should check for updates when info tab is opened', async () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '1.2.0',
      hasUpdate: true,
      downloadUrl: 'https://example.com/download',
      releaseNotes: 'New features'
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result } = renderHook(() => useUpdateCheck(true, 'info'))

    await waitFor(() => {
      expect(result.current.updateInfo).toEqual(mockUpdateInfo)
    })

    expect(updateService.checkForUpdates).toHaveBeenCalledOnce()
  })

  it('should not check again if update info already exists', async () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '1.0.0',
      hasUpdate: false
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result, rerender } = renderHook(
      ({ isOpen, activeTab }) => useUpdateCheck(isOpen, activeTab),
      { initialProps: { isOpen: true, activeTab: 'info' } }
    )

    await waitFor(() => {
      expect(result.current.updateInfo).toEqual(mockUpdateInfo)
    })

    expect(updateService.checkForUpdates).toHaveBeenCalledOnce()

    // Rerender with same props
    rerender({ isOpen: true, activeTab: 'info' })

    // Should not call again since updateInfo exists
    expect(updateService.checkForUpdates).toHaveBeenCalledOnce()
  })

  it('should handle check for updates manually', async () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '2.0.0',
      hasUpdate: true,
      downloadUrl: 'https://example.com/v2',
      releaseNotes: 'Major update'
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    expect(result.current.checkingUpdate).toBe(false)

    await act(async () => {
      await result.current.handleCheckForUpdates()
    })

    expect(result.current.updateInfo).toEqual(mockUpdateInfo)
    expect(result.current.checkingUpdate).toBe(false)
    expect(updateService.checkForUpdates).toHaveBeenCalled()
  })

  it('should set checking state during manual check', async () => {
    let resolvePromise: any
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    vi.mocked(updateService.checkForUpdates).mockReturnValue(promise as any)

    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    act(() => {
      result.current.handleCheckForUpdates()
    })

    expect(result.current.checkingUpdate).toBe(true)

    await act(async () => {
      resolvePromise({ currentVersion: '1.0.0', latestVersion: '1.0.0', hasUpdate: false })
      await promise
    })

    expect(result.current.checkingUpdate).toBe(false)
  })

  it('should handle check for updates error', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('Network error')
    vi.mocked(updateService.checkForUpdates).mockRejectedValue(error)

    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    await act(async () => {
      await result.current.handleCheckForUpdates()
    })

    expect(result.current.checkingUpdate).toBe(false)
    expect(result.current.updateInfo).toBeNull()
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error checking for updates:', error)

    consoleErrorSpy.mockRestore()
  })

  it('should open download URL when handleDownloadUpdate is called', () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '1.2.0',
      hasUpdate: true,
      downloadUrl: 'https://example.com/download',
      releaseNotes: 'New features'
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    // Manually set updateInfo
    act(() => {
      result.current.handleCheckForUpdates()
    })

    // Wait for update info to be set, then call handleDownloadUpdate
    waitFor(() => {
      expect(result.current.updateInfo).toEqual(mockUpdateInfo)
    }).then(() => {
      act(() => {
        result.current.handleDownloadUpdate()
      })

      expect(windowOpenSpy).toHaveBeenCalledWith('https://example.com/download', '_blank')
    })
  })

  it('should not open download URL if no downloadUrl exists', async () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '1.0.0',
      hasUpdate: false
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    await act(async () => {
      await result.current.handleCheckForUpdates()
    })

    act(() => {
      result.current.handleDownloadUpdate()
    })

    expect(windowOpenSpy).not.toHaveBeenCalled()
  })

  it('should not open download URL if updateInfo is null', () => {
    const { result } = renderHook(() => useUpdateCheck(false, 'general'))

    act(() => {
      result.current.handleDownloadUpdate()
    })

    expect(windowOpenSpy).not.toHaveBeenCalled()
  })

  it('should check for updates when tab changes to info', async () => {
    const mockUpdateInfo = {
      currentVersion: '1.0.0',
      latestVersion: '1.2.0',
      hasUpdate: true,
      downloadUrl: 'https://example.com/download',
      releaseNotes: 'New features'
    }
    vi.mocked(updateService.checkForUpdates).mockResolvedValue(mockUpdateInfo)

    const { result, rerender } = renderHook(
      ({ isOpen, activeTab }) => useUpdateCheck(isOpen, activeTab),
      { initialProps: { isOpen: true, activeTab: 'general' } }
    )

    expect(updateService.checkForUpdates).not.toHaveBeenCalled()

    rerender({ isOpen: true, activeTab: 'info' })

    await waitFor(() => {
      expect(result.current.updateInfo).toEqual(mockUpdateInfo)
    })

    expect(updateService.checkForUpdates).toHaveBeenCalledOnce()
  })
})