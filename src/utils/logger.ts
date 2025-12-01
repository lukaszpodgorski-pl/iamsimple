/**
 * Structured Logger
 * Replaces scattered console.log statements with a centralized logging system
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4
}

export interface LogContext {
  [key: string]: any
}

export interface LoggerConfig {
  level: LogLevel
  enableTimestamps: boolean
  enableColors: boolean
  prefix?: string
}

const DEFAULT_CONFIG: LoggerConfig = {
  level: LogLevel.INFO,
  enableTimestamps: true,
  enableColors: true
}

class Logger {
  private config: LoggerConfig
  private static instance: Logger

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  setLevel(level: LogLevel): void {
    this.config.level = level
  }

  getLevel(): LogLevel {
    return this.config.level
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.level
  }

  private formatMessage(level: string, message: string, context?: LogContext): string {
    const parts: string[] = []

    if (this.config.enableTimestamps) {
      const timestamp = new Date().toISOString()
      parts.push(`[${timestamp}]`)
    }

    if (this.config.prefix) {
      parts.push(`[${this.config.prefix}]`)
    }

    parts.push(`[${level}]`)
    parts.push(message)

    let logMessage = parts.join(' ')

    if (context && Object.keys(context).length > 0) {
      logMessage += '\n' + JSON.stringify(context, null, 2)
    }

    return logMessage
  }

  private getColor(level: LogLevel): string {
    if (!this.config.enableColors) return ''

    switch (level) {
      case LogLevel.DEBUG:
        return '\x1b[36m' // Cyan
      case LogLevel.INFO:
        return '\x1b[32m' // Green
      case LogLevel.WARN:
        return '\x1b[33m' // Yellow
      case LogLevel.ERROR:
        return '\x1b[31m' // Red
      default:
        return ''
    }
  }

  private resetColor(): string {
    return this.config.enableColors ? '\x1b[0m' : ''
  }

  debug(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return

    const formattedMessage = this.formatMessage('DEBUG', message, context)
    const color = this.getColor(LogLevel.DEBUG)
    console.debug(`${color}${formattedMessage}${this.resetColor()}`)
  }

  info(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.INFO)) return

    const formattedMessage = this.formatMessage('INFO', message, context)
    const color = this.getColor(LogLevel.INFO)
    console.log(`${color}${formattedMessage}${this.resetColor()}`)
  }

  warn(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.WARN)) return

    const formattedMessage = this.formatMessage('WARN', message, context)
    const color = this.getColor(LogLevel.WARN)
    console.warn(`${color}${formattedMessage}${this.resetColor()}`)
  }

  error(message: string, error?: Error, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.ERROR)) return

    const errorContext = {
      ...context,
      ...(error && {
        errorName: error.name,
        errorMessage: error.message,
        errorStack: error.stack
      })
    }

    const formattedMessage = this.formatMessage('ERROR', message, errorContext)
    const color = this.getColor(LogLevel.ERROR)
    console.error(`${color}${formattedMessage}${this.resetColor()}`)
  }

  /**
   * Create a child logger with a specific prefix
   */
  child(prefix: string): Logger {
    const childPrefix = this.config.prefix ? `${this.config.prefix}:${prefix}` : prefix
    return new Logger({
      ...this.config,
      prefix: childPrefix
    })
  }
}

// Export singleton instance
export const logger = Logger.getInstance()

// Export factory for creating child loggers
export function createLogger(prefix: string): Logger {
  return logger.child(prefix)
}

// Backward compatibility: export level-specific functions
export const logDebug = (message: string, context?: LogContext) => logger.debug(message, context)
export const logInfo = (message: string, context?: LogContext) => logger.info(message, context)
export const logWarn = (message: string, context?: LogContext) => logger.warn(message, context)
export const logError = (message: string, error?: Error, context?: LogContext) => logger.error(message, error, context)
