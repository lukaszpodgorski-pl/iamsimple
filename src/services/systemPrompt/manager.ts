/**
 * SYSTEM PROMPT MANAGER - Główny manager z auto-refresh
 * Zarządza promptami systemowymi z automatycznym odświeżaniem kontekstu czasowego
 */

import { SystemPromptConfig, ManagerStats } from './types'
import { SystemPromptBuilder } from './builder'
import { ModelAdapter, Message } from './adapters'

/**
 * Główny manager do zarządzania promptami systemowymi
 */
export class SystemPromptManager {
  private adapter: ModelAdapter
  private builder: SystemPromptBuilder
  private autoRefreshMinutes: number
  private autoRefreshMessages: number
  private lastRefresh: Date
  private messageCount: number
  private currentSystemPrompt: string

  constructor(
    adapter: ModelAdapter,
    config?: Partial<SystemPromptConfig>,
    autoRefreshMinutes: number = 10,
    autoRefreshMessages: number = 20
  ) {
    this.adapter = adapter
    this.builder = new SystemPromptBuilder(config)
    this.autoRefreshMinutes = autoRefreshMinutes
    this.autoRefreshMessages = autoRefreshMessages
    this.lastRefresh = new Date()
    this.messageCount = 0
    this.currentSystemPrompt = this.builder.build()

    console.log(`✓ SystemPromptManager initialized for: ${this.adapter.getModelName()}`)
    console.log(`✓ Auto-refresh: every ${autoRefreshMinutes} min or ${autoRefreshMessages} messages`)
  }

  /**
   * Sprawdza czy należy odświeżyć prompt systemowy
   */
  private shouldRefresh(): boolean {
    // Dla modeli ze wsparciem system prompt - tylko czas
    if (this.adapter.supportsSystemPrompt()) {
      const timeElapsed = (Date.now() - this.lastRefresh.getTime()) / (1000 * 60)
      return timeElapsed >= this.autoRefreshMinutes
    }

    // Dla modeli bez wsparcia - czas LUB liczba wiadomości
    const timeElapsed = (Date.now() - this.lastRefresh.getTime()) / (1000 * 60)
    return (
      timeElapsed >= this.autoRefreshMinutes ||
      this.messageCount >= this.autoRefreshMessages
    )
  }

  /**
   * Odświeża prompt systemowy z aktualnym czasem
   */
  refreshSystemPrompt(): void {
    this.currentSystemPrompt = this.builder.build()
    this.lastRefresh = new Date()
    this.messageCount = 0
    console.log(`🔄 System prompt refreshed at ${new Date().toLocaleTimeString()}`)
  }

  /**
   * Formatuje wiadomości dla API modelu z automatycznym odświeżaniem
   */
  formatForAPI(messages: Message[]): any {
    // Sprawdź czy trzeba odświeżyć
    if (this.shouldRefresh()) {
      this.refreshSystemPrompt()
    }

    // Inkrementuj licznik wiadomości
    this.messageCount += messages.filter(m => m.role === 'user').length

    console.log('[SystemPromptManager] Formatting messages:', {
      shouldRefresh: this.shouldRefresh(),
      messageCount: this.messageCount,
      lastRefresh: this.lastRefresh.toISOString(),
      currentPromptPreview: this.currentSystemPrompt.substring(0, 200) + '...'
    })

    // Log pełnego promptu do debugowania przy pierwszej wiadomości
    if (this.messageCount === 1) {
      console.log('[SystemPromptManager] FULL SYSTEM PROMPT:\n', this.currentSystemPrompt)
    }

    // Formatuj przez adapter
    return this.adapter.formatMessages(this.currentSystemPrompt, messages)
  }

  /**
   * Aktualizuje konfigurację i wymusza odświeżenie promptu
   */
  updateConfig(config: Partial<SystemPromptConfig>): void {
    this.builder.updateConfig(config)
    this.refreshSystemPrompt()
    console.log('✓ Configuration updated')
  }

  /**
   * Zwraca aktualny prompt systemowy (do debugowania)
   */
  getCurrentPrompt(): string {
    return this.currentSystemPrompt
  }

  /**
   * Zwraca statystyki managera
   */
  getStats(): ManagerStats {
    return {
      model: this.adapter.getModelName(),
      supportsSystemPrompt: this.adapter.supportsSystemPrompt(),
      lastRefresh: this.lastRefresh.toISOString(),
      messageCount: this.messageCount,
      autoRefreshMinutes: this.autoRefreshMinutes,
      autoRefreshMessages: this.autoRefreshMessages,
      promptLength: this.currentSystemPrompt.length
    }
  }

  /**
   * Zmienia adapter modelu
   */
  setAdapter(adapter: ModelAdapter): void {
    this.adapter = adapter
    console.log(`✓ Adapter changed to: ${adapter.getModelName()}`)
  }

  /**
   * Ustawia interwał auto-refresh
   */
  setAutoRefreshMinutes(minutes: number): void {
    this.autoRefreshMinutes = minutes
    console.log(`✓ Auto-refresh interval set to ${minutes} minutes`)
  }

  /**
   * Ustawia liczbę wiadomości dla auto-refresh
   */
  setAutoRefreshMessages(count: number): void {
    this.autoRefreshMessages = count
    console.log(`✓ Auto-refresh message count set to ${count}`)
  }

  /**
   * Resetuje licznik wiadomości
   */
  resetMessageCount(): void {
    this.messageCount = 0
  }

  /**
   * Wymusza odświeżenie promptu
   */
  forceRefresh(): void {
    this.refreshSystemPrompt()
  }
  /**
   * Adds project documents to the system prompt context
   */
  addProjectContext(documents: Array<{ id: string; title: string; content: string }>): void {
    this.builder.addProjectContext(documents)
    this.refreshSystemPrompt()
    console.log(`✓ Added ${documents.length} project documents to context`)
  }

  /**
   * Clears project documents from the system prompt context
   */
  clearProjectContext(): void {
    this.builder.clearProjectContext()
    this.refreshSystemPrompt()
    console.log('✓ Cleared project context')
  }
}