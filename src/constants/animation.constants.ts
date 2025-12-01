/**
 * Animation Constants
 * Used for window animations, transitions, etc.
 */

export const ANIMATION = {
  DURATION_MS: 150,
  STEPS: 15,
  FPS_TARGET: 60,
  FRAME_TIME_MS: 1000 / 60
} as const

export const TRANSITION_DURATIONS = {
  FAST: 100,
  NORMAL: 200,
  SLOW: 300
} as const
