import { useState, useEffect } from 'react'

export const useEncryption = (isOpen: boolean) => {
  const [encryptionEnabled, setEncryptionEnabledState] = useState(false)
  const [encryptionLoading, setEncryptionLoading] = useState(false)

  useEffect(() => {
    const loadEncryptionStatus = async () => {
      if (isOpen) {
        try {
          const { electronService } = await import('../services/electronService')
          const enabled = await electronService.getEncryptionEnabled()
          setEncryptionEnabledState(enabled)
        } catch (error) {
          console.error('Error loading encryption status:', error)
        }
      }
    }
    loadEncryptionStatus()
  }, [isOpen])

  const handleEncryptionToggle = async (enabled: boolean) => {
    setEncryptionLoading(true)
    try {
      const { electronService } = await import('../services/electronService')
      const result = await electronService.setEncryptionEnabled(enabled)
      setEncryptionEnabledState(enabled)
      
      if (enabled) {
        alert(`Encryption enabled successfully!\n\nEncrypted ${result.messagesEncrypted || 0} messages and ${result.attachmentsEncrypted || 0} attachments.`)
      } else {
        alert(`Encryption disabled successfully!\n\nDecrypted ${result.messagesDecrypted || 0} messages and ${result.attachmentsDecrypted || 0} attachments.`)
      }
    } catch (error) {
      console.error('Error toggling encryption:', error)
      alert('Failed to toggle encryption. Please try again.')
    } finally {
      setEncryptionLoading(false)
    }
  }

  return {
    encryptionEnabled,
    encryptionLoading,
    handleEncryptionToggle
  }
}