// Performance profiling utility
import React from 'react'

interface PerformanceEntry {
  name: string
  startTime: number
  duration?: number
  metadata?: Record<string, any>
}

class PerformanceMonitor {
  private entries: Map<string, PerformanceEntry> = new Map()
  private isEnabled: boolean = true

  enable() {
    this.isEnabled = true
    console.log('🔍 Performance monitoring enabled')
  }

  disable() {
    this.isEnabled = false
    console.log('🔍 Performance monitoring disabled')
  }

  start(name: string, metadata?: Record<string, any>) {
    if (!this.isEnabled) return

    this.entries.set(name, {
      name,
      startTime: performance.now(),
      metadata
    })
  }

  end(name: string) {
    if (!this.isEnabled) return

    const entry = this.entries.get(name)
    if (!entry) {
      console.warn(`⚠️ No start entry found for: ${name}`)
      return
    }

    const duration = performance.now() - entry.startTime
    entry.duration = duration

    // Color code based on duration
    let color = '#4CAF50' // green - fast (< 16ms)
    let icon = '✅'
    
    if (duration > 100) {
      color = '#f44336' // red - very slow
      icon = '🔴'
    } else if (duration > 50) {
      color = '#FF9800' // orange - slow
      icon = '🟠'
    } else if (duration > 16) {
      color = '#FFEB3B' // yellow - noticeable
      icon = '🟡'
    }

    console.log(
      `%c${icon} ${name}%c ${duration.toFixed(2)}ms`,
      `color: ${color}; font-weight: bold`,
      `color: ${color}`,
      entry.metadata || ''
    )

    this.entries.delete(name)
  }

  measure<T>(name: string, fn: () => T, metadata?: Record<string, any>): T {
    this.start(name, metadata)
    try {
      const result = fn()
      this.end(name)
      return result
    } catch (error) {
      this.end(name)
      throw error
    }
  }

  async measureAsync<T>(
    name: string,
    fn: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    this.start(name, metadata)
    try {
      const result = await fn()
      this.end(name)
      return result
    } catch (error) {
      this.end(name)
      throw error
    }
  }

  logComponentRender(componentName: string, props?: any) {
    if (!this.isEnabled) return
    
    console.log(
      `%c🎨 ${componentName} rendered`,
      'color: #2196F3; font-weight: bold',
      props ? { props } : ''
    )
  }

  logStateChange(storeName: string, change: string) {
    if (!this.isEnabled) return
    
    console.log(
      `%c🔄 ${storeName}`,
      'color: #9C27B0; font-weight: bold',
      change
    )
  }

  summary() {
    if (this.entries.size > 0) {
      console.warn('⚠️ Unfinished performance measurements:', 
        Array.from(this.entries.keys()))
    }
  }
}

export const perfMonitor = new PerformanceMonitor()

// React component performance wrapper
export function withPerformance<P extends object>(
  Component: React.ComponentType<P>,
  displayName?: string
): React.ComponentType<P> {
  const name = displayName || Component.displayName || Component.name || 'Component'
  
  return (props: P) => {
    const startTime = performance.now()
    
    React.useEffect(() => {
      const renderTime = performance.now() - startTime
      perfMonitor.logComponentRender(name, { renderTime: renderTime.toFixed(2) + 'ms' })
    }, [])

    return React.createElement(Component, props)
  }
}