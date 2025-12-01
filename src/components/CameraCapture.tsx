import React, { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Camera, X, RotateCw } from 'lucide-react'
import { useSettingsStore } from '../store/settingsStore'

interface CameraCaptureProps {
  isOpen: boolean
  onClose: () => void
  onCapture: (imageData: string) => void
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ isOpen, onClose, onCapture }) => {
  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string>('')
  const [isCapturing, setIsCapturing] = useState(false)
  
  const selectedCameraId = useSettingsStore((state) => state.selectedCameraId)
  const cameraEnabled = useSettingsStore((state) => state.cameraEnabled)

  useEffect(() => {
    if (isOpen && cameraEnabled) {
      startCamera()
    }

    return () => {
      stopCamera()
    }
  }, [isOpen, cameraEnabled, selectedCameraId])

  const startCamera = async () => {
    try {
      setError('')
      
      const constraints: MediaStreamConstraints = {
        video: selectedCameraId 
          ? { deviceId: { exact: selectedCameraId } }
          : { facingMode: 'user' },
        audio: false
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
      setStream(mediaStream)

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      console.error('Error accessing camera:', err)
      setError(t('camera.error'))
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return

    setIsCapturing(true)
    
    const video = videoRef.current
    const canvas = canvasRef.current
    
    // Set canvas size to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw video frame to canvas
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      // Convert to base64
      const imageData = canvas.toDataURL('image/png')
      
      // Extract base64 data (remove data:image/png;base64, prefix)
      const base64Data = imageData.split(',')[1]
      
      // Pass to parent
      onCapture(base64Data)
      
      // Close modal
      handleClose()
    }
    
    setIsCapturing(false)
  }

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  const handleRetry = () => {
    stopCamera()
    startCamera()
  }

  if (!isOpen) return null

  if (!cameraEnabled) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }} onClick={handleClose} />
        <div className="relative border rounded-lg shadow-2xl p-6 max-w-md"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--border-secondary)'
          }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{t('camera.disabled')}</h3>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg"
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            {t('camera.disabledMessage')}
          </p>
          <button
            onClick={handleClose}
            className="mt-4 w-full px-4 py-2 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-primary)'}
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.9)' }} onClick={handleClose} />
      <div className="relative border rounded-lg shadow-2xl w-full max-w-2xl m-4"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--border-secondary)'
        }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderBottomColor: 'var(--border-primary)' }}>
          <h3 className="text-lg font-bold flex items-center space-x-2" style={{ color: 'var(--text-primary)' }}>
            <Camera className="w-5 h-5" />
            <span>{t('camera.title')}</span>
          </h3>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Preview */}
        <div className="p-6">
          {error ? (
            <div className="border rounded-lg p-4 mb-4"
              style={{
                backgroundColor: 'var(--error-bg-strong)',
                borderColor: 'var(--error-border)'
              }}>
              <p className="text-sm" style={{ color: 'var(--error-text)' }}>{error}</p>
              <button
                onClick={handleRetry}
                className="mt-3 flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm"
                style={{ backgroundColor: 'var(--error)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--error-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
              >
                <RotateCw className="w-4 h-4" />
                <span>{t('camera.retry')}</span>
              </button>
            </div>
          ) : (
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {!stream && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div style={{ color: 'var(--text-muted)' }}>{t('camera.startingCamera')}</div>
                </div>
              )}
            </div>
          )}

          {/* Hidden canvas for capturing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t" style={{ borderTopColor: 'var(--border-primary)' }}>
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg transition-colors text-sm"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={capturePhoto}
            disabled={!stream || isCapturing}
            className="px-4 py-2 text-white rounded-lg transition-colors flex items-center space-x-2 text-sm disabled:cursor-not-allowed"
            style={{
              backgroundColor: (!stream || isCapturing) ? 'var(--bg-active)' : 'var(--accent-primary)'
            }}
            onMouseEnter={(e) => {
              if (stream && !isCapturing) {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)'
              }
            }}
            onMouseLeave={(e) => {
              if (stream && !isCapturing) {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary)'
              }
            }}
          >
            <Camera className="w-4 h-4" />
            <span>{isCapturing ? t('camera.capturing') : t('camera.takePhoto')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CameraCapture