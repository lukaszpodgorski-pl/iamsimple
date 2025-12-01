export interface UpdateInfo {
  currentVersion: string
  latestVersion: string
  hasUpdate: boolean
  releaseNotes?: string
  downloadUrl?: string
  publishedAt?: string
}

export interface AppInfo {
  version: string
  author: string
  description: string
  repository: string
}

const APP_INFO: AppInfo = {
  version: '2.0.0',
  author: 'Łukasz Podgórski',
  description: 'I am Simple - AI Assistant',
  repository: 'https://github.com/lukaszpodgorski-pl/iamsimple',
}

class UpdateService {
  private readonly UPDATE_URLS = [
    'https://iamsimple.pl/version.json',
    'https://lukaszpodgorski.pl/iamsimple/version.json',
  ]
  private readonly CHECK_INTERVAL = 3600000 // 1 hour

  private async fetchWithFallback(): Promise<Response> {
    for (const url of this.UPDATE_URLS) {
      try {
        const response = await fetch(url, {
          headers: {
            'Accept': 'application/json',
          },
          cache: 'no-cache',
        })
        if (response.ok) {
          return response
        }
      } catch (error) {
        console.warn(`Update check failed for ${url}, trying next...`)
      }
    }
    throw new Error('All update URLs failed')
  }

  async checkForUpdates(): Promise<UpdateInfo> {
    try {
      const response = await this.fetchWithFallback()
      const data = await response.json()
      const latestVersion = data.version || APP_INFO.version
      const hasUpdate = this.compareVersions(APP_INFO.version, latestVersion) < 0

      return {
        currentVersion: APP_INFO.version,
        latestVersion,
        hasUpdate,
        releaseNotes: data.releaseNotes,
        downloadUrl: data.downloadUrl,
        publishedAt: data.publishedAt,
      }
    } catch (error) {
      console.error('Error checking for updates:', error)
      return {
        currentVersion: APP_INFO.version,
        latestVersion: APP_INFO.version,
        hasUpdate: false,
      }
    }
  }

  private compareVersions(v1: string, v2: string): number {
    const parts1 = v1.split('.').map(Number)
    const parts2 = v2.split('.').map(Number)

    for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
      const part1 = parts1[i] || 0
      const part2 = parts2[i] || 0

      if (part1 < part2) return -1
      if (part1 > part2) return 1
    }

    return 0
  }

  getAppInfo(): AppInfo {
    return APP_INFO
  }

  async autoCheckForUpdates(callback: (updateInfo: UpdateInfo) => void): Promise<void> {
    // Check immediately
    const updateInfo = await this.checkForUpdates()
    callback(updateInfo)

    // Check periodically
    setInterval(async () => {
      const updateInfo = await this.checkForUpdates()
      callback(updateInfo)
    }, this.CHECK_INTERVAL)
  }
}

export const updateService = new UpdateService()