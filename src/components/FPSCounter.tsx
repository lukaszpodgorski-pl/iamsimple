import React, { useState, useEffect, useRef } from 'react'

interface FPSCounterProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  showDetails?: boolean
}

export const FPSCounter: React.FC<FPSCounterProps> = ({ 
  position = 'bottom-right',
  showDetails = false 
}) => {
  const [fps, setFps] = useState(60)
  const [avgFps, setAvgFps] = useState(60)
  const [minFps, setMinFps] = useState(60)
  const [maxFps, setMaxFps] = useState(60)
  const frameCount = useRef(0)
  const lastTime = useRef(performance.now())
  const fpsHistory = useRef<number[]>([])
  const rafId = useRef<number | undefined>(undefined)

  useEffect(() => {
    const measureFPS = () => {
      frameCount.current++
      const currentTime = performance.now()
      const elapsed = currentTime - lastTime.current

      // Update FPS every 100ms for smooth display
      if (elapsed >= 100) {
        const currentFps = Math.round((frameCount.current * 1000) / elapsed)
        setFps(currentFps)

        // Track FPS history for statistics
        fpsHistory.current.push(currentFps)
        if (fpsHistory.current.length > 60) { // Keep last 60 samples (6 seconds at 10Hz)
          fpsHistory.current.shift()
        }

        // Calculate statistics
        if (fpsHistory.current.length > 0) {
          const avg = Math.round(
            fpsHistory.current.reduce((a, b) => a + b, 0) / fpsHistory.current.length
          )
          const min = Math.min(...fpsHistory.current)
          const max = Math.max(...fpsHistory.current)
          
          setAvgFps(avg)
          setMinFps(min)
          setMaxFps(max)
        }

        frameCount.current = 0
        lastTime.current = currentTime
      }

      rafId.current = requestAnimationFrame(measureFPS)
    }

    rafId.current = requestAnimationFrame(measureFPS)

    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
      }
    }
  }, [])

  // Determine color based on FPS
  const getFpsColor = (fps: number) => {
    if (fps >= 55) return 'var(--success-text)'
    if (fps >= 40) return 'var(--warning-text)'
    if (fps >= 25) return 'var(--orange-text)'
    return 'var(--error-text)'
  }

  const getBarColor = (fps: number) => {
    if (fps >= 55) return 'var(--success)'
    if (fps >= 40) return 'var(--warning)'
    if (fps >= 25) return 'var(--orange)'
    return 'var(--error)'
  }

  const getPositionClass = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4'
      case 'top-right':
        return 'top-4 right-4'
      case 'bottom-left':
        return 'bottom-4 left-4'
      case 'bottom-right':
      default:
        return 'bottom-4 right-4'
    }
  }

  return (
    <div
      className={`fixed ${getPositionClass()} z-[9999] pointer-events-none select-none`}
      style={{ fontFamily: 'monospace' }}
    >
      <div className="backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', borderColor: 'var(--border-secondary)', borderWidth: '1px' }}>
        <div className="flex items-center space-x-2">
          <div className="text-2xl font-bold" style={{ color: getFpsColor(fps) }}>
            {fps}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>FPS</div>
        </div>
        
        {showDetails && (
          <div className="mt-2 pt-2 text-xs space-y-1" style={{ borderTopColor: 'var(--border-secondary)', borderTopWidth: '1px' }}>
            <div className="flex justify-between space-x-4">
              <span style={{ color: 'var(--text-muted)' }}>Avg:</span>
              <span style={{ color: getFpsColor(avgFps) }}>{avgFps}</span>
            </div>
            <div className="flex justify-between space-x-4">
              <span style={{ color: 'var(--text-muted)' }}>Min:</span>
              <span style={{ color: getFpsColor(minFps) }}>{minFps}</span>
            </div>
            <div className="flex justify-between space-x-4">
              <span style={{ color: 'var(--text-muted)' }}>Max:</span>
              <span style={{ color: getFpsColor(maxFps) }}>{maxFps}</span>
            </div>
          </div>
        )}
        
        {/* Visual indicator bar */}
        <div className="mt-2 h-1 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${Math.min((fps / 60) * 100, 100)}%`,
              backgroundColor: getBarColor(fps)
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default FPSCounter