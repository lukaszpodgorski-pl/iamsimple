import { useCallback } from 'react'

export const useExternalLinks = () => {
  const openExternal = useCallback((url: string) => {
    // Validate URL
    try {
      const urlObj = new URL(url)
      if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
        // Use electron API if available, otherwise fallback to window.open
        const electron = (window as any).electron
        if (electron?.openExternal) {
          electron.openExternal(url)
        } else {
          window.open(url, '_blank', 'noopener,noreferrer')
        }
      }
    } catch (error) {
      console.error('Invalid URL:', url, error)
    }
  }, [])

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
      return false
    }
  }, [])

  return { openExternal, copyToClipboard }
}