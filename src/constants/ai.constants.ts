/**
 * AI Service Constants
 * Centralizes all magic numbers and strings used in AI services
 */

export const AI_DEFAULTS = {
  MAX_TOKENS: 4096,
  TEMPERATURE: 0.7,
  MAX_TOOL_CALLS: 5,
  REQUEST_TIMEOUT_MS: 60000,
  STREAM_TIMEOUT_MS: 120000
} as const

export const TOKEN_ESTIMATION = {
  CHARS_PER_TOKEN: 4,
  IMAGE_TOKENS_BASE: 85,
  IMAGE_TOKENS_PER_TILE: 170,
  IMAGE_TILE_SIZE: 512
} as const

export const PROVIDER_ENDPOINTS = {
  OPENAI: 'https://api.openai.com/v1',
  ANTHROPIC: 'https://api.anthropic.com/v1',
  OPENROUTER: 'https://openrouter.ai/api/v1',
  OLLAMA_DEFAULT: 'http://localhost:11434'
} as const

export const API_VERSIONS = {
  ANTHROPIC: '2023-06-01'
} as const

export const ERROR_MESSAGES = {
  UNSUPPORTED_PROVIDER: (provider: string) => `Unsupported provider: ${provider}`,
  GENERATION_STOPPED: 'Generation stopped by user',
  INVALID_RESPONSE: 'Invalid response from AI provider',
  MISSING_API_KEY: 'API key is required',
  TOOL_NOT_FOUND: (toolName: string) => `Error: Tool ${toolName} not found`,
  DECODE_BASE64_FAILED: 'Failed to decode base64 content'
} as const

export const STOP_REASONS = {
  END_TURN: 'end_turn',
  MAX_TOKENS: 'max_tokens',
  STOP_SEQUENCE: 'stop_sequence',
  TOOL_USE: 'tool_use'
} as const

export const MIME_TYPES = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  GIF: 'image/gif',
  WEBP: 'image/webp'
} as const
