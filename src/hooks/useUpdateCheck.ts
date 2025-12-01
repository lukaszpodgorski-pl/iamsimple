import { useState, useEffect } from 'react'
import { updateService, UpdateInfo } from '../services/updateService'

export const useUpdateCheck = (isOpen: boolean, activeTab: string) => {
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null)
  const [checkingUpdate, setCheckingUpdate] = useState(false)

  const handleCheckForUpdates = async () => {
    setCheckingUpdate(true)
    try {
      const info = await updateService.checkForUpdates()
      setUpdateInfo(info)
    } catch (error) {
      console.error('Error checking for updates:', error)
    } finally {
      setCheckingUpdate(false)
    }
  }

  const handleDownloadUpdate = () => {
    if (updateInfo?.downloadUrl) {
      window.open(updateInfo.downloadUrl, '_blank')
    }
  }

  // Check for updates when Info tab is opened
  useEffect(() => {
    if (isOpen && activeTab === 'info' && !updateInfo && !checkingUpdate) {
      handleCheckForUpdates()
    }
  }, [isOpen, activeTab])

  return {
    updateInfo,
    checkingUpdate,
    handleCheckForUpdates,
    handleDownloadUpdate
  }
}