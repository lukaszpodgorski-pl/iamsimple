import React, { useState, useEffect, useCallback } from 'react'
import { X, ZoomIn, ZoomOut, Download, RotateCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface ImageViewerProps {
  isOpen: boolean
  imageUrl: string
  imageName: string
  onClose: () => void
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  isOpen,
  imageUrl,
  imageName,
  onClose
}) => {
  const { t } = useTranslation()
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setZoom(1)
      setRotation(0)
      setPosition({ x: 0, y: 0 })
    }
  }, [isOpen])

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev * 1.5, 5))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev / 1.5, 0.1))
  }, [])

  const handleRotate = useCallback(() => {
    setRotation(prev => (prev + 90) % 360)
  }, [])

  const handleDownload = useCallback(() => {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = imageName
    link.click()
  }, [imageUrl, imageName])

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn()
      } else if (e.key === '-') {
        handleZoomOut()
      } else if (e.key === 'r' || e.key === 'R') {
        handleRotate()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, handleZoomIn, handleZoomOut, handleRotate])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return // Don't allow panning at normal zoom
    
    setIsDragging(true)
    const startX = e.clientX - position.x
    const startY = e.clientY - position.y

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - startX,
        y: e.clientY - startY
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Toolbar */}
      <div 
        className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/70 rounded-lg p-2 flex gap-2 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleZoomOut}
          className="p-2 text-white hover:bg-white/20 rounded transition-colors"
          title={t('imageViewer.zoomOut', 'Zoom Out')}
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <span className="px-3 py-2 text-white text-sm font-medium min-w-[60px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="p-2 text-white hover:bg-white/20 rounded transition-colors"
          title={t('imageViewer.zoomIn', 'Zoom In')}
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <div className="w-px bg-white/30 mx-1" />
        <button
          onClick={handleRotate}
          className="p-2 text-white hover:bg-white/20 rounded transition-colors"
          title={t('imageViewer.rotate', 'Rotate')}
        >
          <RotateCw className="w-5 h-5" />
        </button>
        <button
          onClick={handleDownload}
          className="p-2 text-white hover:bg-white/20 rounded transition-colors"
          title={t('imageViewer.download', 'Download')}
        >
          <Download className="w-5 h-5" />
        </button>
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-white hover:bg-white/20 rounded-full transition-colors z-10"
        title={t('imageViewer.close', 'Close')}
      >
        <X className="w-6 h-6" />
      </button>

      {/* Image */}
      <div 
        className="relative overflow-hidden w-full h-full flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt={imageName}
          className={`max-w-none max-h-none select-none ${zoom > 1 ? 'cursor-move' : 'cursor-default'}`}
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg) translate(${position.x}px, ${position.y}px)`,
            transition: isDragging ? 'none' : 'transform 0.2s ease'
          }}
          draggable={false}
          onMouseDown={handleMouseDown}
        />
      </div>

      {/* Help text */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/70 text-sm">
        Press ESC to close • +/- to zoom • R to rotate
      </div>
    </div>
  )
}