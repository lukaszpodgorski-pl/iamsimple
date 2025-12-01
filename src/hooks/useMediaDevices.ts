import { useState, useEffect } from 'react'

export const useMediaDevices = (
  isOpen: boolean,
  cameraEnabled: boolean,
  microphoneEnabled: boolean,
  selectedCameraId: string | null,
  selectedMicrophoneId: string | null,
  setSelectedCameraId: (id: string) => void,
  setSelectedMicrophoneId: (id: string) => void
) => {
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([])
  const [microphoneDevices, setMicrophoneDevices] = useState<MediaDeviceInfo[]>([])

  useEffect(() => {
    const enumerateDevices = async () => {
      try {
        if (cameraEnabled || microphoneEnabled) {
          const devices = await navigator.mediaDevices.enumerateDevices()
          
          if (cameraEnabled) {
            const cameras = devices.filter(device => device.kind === 'videoinput')
            setCameraDevices(cameras)
            
            // Auto-select first camera if none selected
            if (!selectedCameraId && cameras.length > 0) {
              setSelectedCameraId(cameras[0].deviceId)
            }
          }
          
          if (microphoneEnabled) {
            const microphones = devices.filter(device => device.kind === 'audioinput')
            setMicrophoneDevices(microphones)
            
            // Auto-select first microphone if none selected
            if (!selectedMicrophoneId && microphones.length > 0) {
              setSelectedMicrophoneId(microphones[0].deviceId)
            }
          }
        }
      } catch (error) {
        console.error('Error enumerating media devices:', error)
      }
    }

    if (isOpen && (cameraEnabled || microphoneEnabled)) {
      enumerateDevices()
    }
  }, [isOpen, cameraEnabled, microphoneEnabled, selectedCameraId, selectedMicrophoneId, setSelectedCameraId, setSelectedMicrophoneId])

  return {
    cameraDevices,
    microphoneDevices
  }
}