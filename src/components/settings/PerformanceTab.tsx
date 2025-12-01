import React from 'react'

interface PerformanceTabProps {
  showFPSCounter: boolean
  setShowFPSCounter: (show: boolean) => void
  showFPSDetails: boolean
  setShowFPSDetails: (show: boolean) => void
  backdropBlurEnabled: boolean
  setBackdropBlurEnabled: (enabled: boolean) => void
  logOllamaApiCalls: boolean
  setLogOllamaApiCalls: (log: boolean) => void
}

export const PerformanceTab: React.FC<PerformanceTabProps> = ({
  showFPSCounter,
  setShowFPSCounter,
  showFPSDetails,
  setShowFPSDetails,
  backdropBlurEnabled,
  setBackdropBlurEnabled,
  logOllamaApiCalls,
  setLogOllamaApiCalls,
}) => {
  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-4 mb-4"
        style={{
          backgroundColor: 'var(--accent-primary-bg-subtle)',
          borderColor: 'var(--accent-primary-border)'
        }}>
        <p className="text-sm" style={{ color: 'var(--accent-primary-lighter)' }}>
          ⚡ These settings affect application performance. Use FPS counter to monitor the impact of your changes.
        </p>
      </div>

      {/* FPS Counter */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold">FPS Counter</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Display frames per second in the bottom right corner</p>
          </div>
          <button
            onClick={() => setShowFPSCounter(!showFPSCounter)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: showFPSCounter ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showFPSCounter ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
          <p>• Keyboard shortcut: <kbd className="px-2 py-1 rounded" style={{ backgroundColor: 'var(--bg-tertiary)' }}>Ctrl + Shift + F</kbd></p>
          <p>• Green (55+ FPS) = Smooth performance</p>
          <p>• Yellow/Orange = Noticeable lag</p>
          <p>• Red (&lt; 25 FPS) = Poor performance</p>
        </div>
      </div>

      {/* FPS Details */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold">FPS Details</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Show detailed statistics (Avg/Min/Max FPS)</p>
          </div>
          <button
            onClick={() => setShowFPSDetails(!showFPSDetails)}
            disabled={!showFPSCounter}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${!showFPSCounter ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{ backgroundColor: (showFPSDetails && showFPSCounter) ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showFPSDetails ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
          <p>• Keyboard shortcut: <kbd className="px-2 py-1 rounded" style={{ backgroundColor: 'var(--bg-tertiary)' }}>Ctrl + Shift + D</kbd></p>
          <p>• Shows average, minimum, and maximum FPS</p>
          <p>• Requires FPS Counter to be enabled</p>
        </div>
      </div>

      {/* Backdrop Blur */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold">Backdrop Blur</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Enable blur effect behind modal windows</p>
          </div>
          <button
            onClick={() => setBackdropBlurEnabled(!backdropBlurEnabled)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: backdropBlurEnabled ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                backdropBlurEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="border rounded-lg p-3"
          style={{
            backgroundColor: 'var(--warning-bg-strong)',
            borderColor: 'var(--warning-border)'
          }}>
          <p className="text-xs" style={{ color: 'var(--warning-text)' }}>
            ⚠️ <strong>Performance Impact:</strong> Enabling blur can reduce FPS by 15-30.
            Keep disabled for best performance.
          </p>
        </div>
      </div>

      {/* Ollama API Logging */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold">Ollama API Logging</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Log Ollama API calls (api/tags endpoints)</p>
          </div>
          <button
            onClick={() => setLogOllamaApiCalls(!logOllamaApiCalls)}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ backgroundColor: logOllamaApiCalls ? 'var(--accent-primary)' : 'var(--bg-active)' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                logOllamaApiCalls ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          <p>• When disabled, Ollama connection checks and model list requests won't be logged</p>
          <p>• Ollama chat messages are always logged</p>
          <p>• Enable this to debug Ollama connection issues</p>
        </div>
      </div>

      {/* Performance Tips */}
      <div className="pt-4 border-t" style={{ borderTopColor: 'var(--border-secondary)' }}>
        <h3 className="text-base font-semibold mb-3">Performance Tips</h3>
        <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <div className="flex items-start space-x-2">
            <span className="mt-0.5" style={{ color: 'var(--success-text)' }}>✓</span>
            <p>Keep backdrop blur disabled for +15-30 FPS improvement</p>
          </div>
          <div className="flex items-start space-x-2">
            <span className="mt-0.5" style={{ color: 'var(--success-text)' }}>✓</span>
            <p>Close unnecessary browser tabs to free up resources</p>
          </div>
          <div className="flex items-start space-x-2">
            <span className="mt-0.5" style={{ color: 'var(--success-text)' }}>✓</span>
            <p>Use Chrome/Edge for better performance than Firefox</p>
          </div>
          <div className="flex items-start space-x-2">
            <span className="mt-0.5" style={{ color: 'var(--success-text)' }}>✓</span>
            <p>Enable FPS counter to monitor performance in real-time</p>
          </div>
        </div>
      </div>
    </div>
  )
}