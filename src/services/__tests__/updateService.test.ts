import { describe, it, expect, beforeEach, vi } from 'vitest'
import { updateService } from '../updateService'

describe('updateService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  describe('checkForUpdates', () => {
    it('should return update info when new version available', async () => {
      const mockResponse = {
        version: '2.0.0',
        releaseNotes: 'New features',
        downloadUrl: 'https://example.com/download',
        publishedAt: '2024-01-01'
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.currentVersion).toBe('1.0.0')
      expect(result.latestVersion).toBe('2.0.0')
      expect(result.hasUpdate).toBe(true)
      expect(result.releaseNotes).toBe('New features')
      expect(result.downloadUrl).toBe('https://example.com/download')
    })

    it('should return no update when same version', async () => {
      const mockResponse = {
        version: '1.0.0'
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.currentVersion).toBe('1.0.0')
      expect(result.latestVersion).toBe('1.0.0')
      expect(result.hasUpdate).toBe(false)
    })

    it('should return no update when older version', async () => {
      const mockResponse = {
        version: '0.9.0'
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(false)
      expect(result.latestVersion).toBe('0.9.0')
    })

    it('should handle fetch error', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))

      const result = await updateService.checkForUpdates()

      expect(result.currentVersion).toBe('1.0.0')
      expect(result.latestVersion).toBe('1.0.0')
      expect(result.hasUpdate).toBe(false)
      expect(consoleErrorSpy).toHaveBeenCalled()

      consoleErrorSpy.mockRestore()
    })

    it('should handle non-ok response', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 404
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(false)
      expect(consoleErrorSpy).toHaveBeenCalled()

      consoleErrorSpy.mockRestore()
    })

    it('should use no-cache header', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ version: '1.0.0' })
      } as Response)

      await updateService.checkForUpdates()

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Accept': 'application/json'
          }),
          cache: 'no-cache'
        })
      )
    })
  })

  describe('getAppInfo', () => {
    it('should return app information', () => {
      const appInfo = updateService.getAppInfo()

      expect(appInfo).toHaveProperty('version')
      expect(appInfo).toHaveProperty('author')
      expect(appInfo).toHaveProperty('description')
      expect(appInfo).toHaveProperty('repository')
      expect(appInfo.version).toBe('1.0.0')
    })
  })

  describe('autoCheckForUpdates', () => {
    it('should call callback immediately', async () => {
      vi.useFakeTimers()
      const mockResponse = {
        version: '1.5.0',
        releaseNotes: 'Bug fixes'
      }

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const callback = vi.fn()
      updateService.autoCheckForUpdates(callback)

      // Wait for initial check
      await vi.waitFor(() => {
        expect(callback).toHaveBeenCalled()
      })

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          latestVersion: '1.5.0',
          hasUpdate: true
        })
      )

      vi.useRealTimers()
    })
  })

  describe('version comparison', () => {
    it('should detect patch version updates', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ version: '1.0.1' })
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(true)
    })

    it('should detect minor version updates', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ version: '1.1.0' })
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(true)
    })

    it('should detect major version updates', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ version: '2.0.0' })
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(true)
    })

    it('should handle versions with different lengths', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ version: '1.0.0.1' })
      } as Response)

      const result = await updateService.checkForUpdates()

      expect(result.hasUpdate).toBe(true)
    })
  })
})