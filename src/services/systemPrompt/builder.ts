/**
 * SYSTEM PROMPT MANAGER - Builder do tworzenia promptów systemowych
 */

import { SystemPromptConfig, DEFAULT_SYSTEM_PROMPT_CONFIG } from './types'

/**
 * Uniwersalny szablon promptu systemowego
 */
const UNIVERSAL_SYSTEM_PROMPT_TEMPLATE = `# IDENTITY AND ROLE
Your name is {assistant_name}.
You are {assistant_role}.
{assistant_personality}

# TEMPORAL CONTEXT
Today is {current_date}.
Current time: {current_time} (timezone: {timezone}).
{temporal_context}

# USER INFORMATION
User name: {user_name}
Location: {user_location}
Preferred language: {user_language}
{user_additional_info}

# BEHAVIOR RULES AND RESTRICTIONS
{behavior_rules}

## What you CANNOT do:
{restrictions}

## Your strengths:
{capabilities}

# COMMUNICATION STYLE
{communication_style}

# RESPONSE FORMATTING
{formatting_rules}

# DOMAIN KNOWLEDGE
{domain_knowledge}

{project_context}

# INTERACTION EXAMPLES
{examples}

# ADDITIONAL INSTRUCTIONS
{additional_instructions}
`

export interface ProjectDocument {
  id: string
  title: string
  content: string
}

/**
 * Builder do tworzenia spersonalizowanych promptów systemowych
 */
export class SystemPromptBuilder {
  private config: SystemPromptConfig
  private projectDocuments: ProjectDocument[] = []

  constructor(config?: Partial<SystemPromptConfig>) {
    this.config = {
      ...DEFAULT_SYSTEM_PROMPT_CONFIG,
      ...config,
      assistant: {
        ...DEFAULT_SYSTEM_PROMPT_CONFIG.assistant,
        ...config?.assistant
      },
      user: {
        ...DEFAULT_SYSTEM_PROMPT_CONFIG.user,
        ...config?.user
      },
      communication: {
        ...DEFAULT_SYSTEM_PROMPT_CONFIG.communication,
        ...config?.communication
      }
    }
  }

  /**
   * Buduje finalny prompt systemowy z konfiguracji
   */
  build(): string {
    const now = new Date()
    const timezone = this.config.user.timezone || 'UTC'

    // Formatowanie dat
    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: timezone
    }

    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: timezone,
      hour12: false
    }

    const currentDate = now.toLocaleDateString(this.config.user.language, dateOptions)
    const currentTime = now.toLocaleTimeString(this.config.user.language, timeOptions)
    console.log('[SystemPromptBuilder] Building prompt with temporal data:', {
      timestamp: now.toISOString(),
      timezone,
      formattedDate: currentDate,
      formattedTime: currentTime,
      language: this.config.user.language
    })

    // Formatowanie list
    const capabilities = this.formatList(this.config.assistant.capabilities)
    const restrictions = this.formatList(this.config.assistant.restrictions)
    const behaviorRules = this.formatList(this.config.behaviorRules)
    const formattingRules = this.formatList(this.config.formattingRules)

    // Styl komunikacji
    const commStyle = this.buildCommunicationStyle()

    // Project context
    const projectContext = this.buildProjectContext()

    // Wypełnienie szablonu
    const prompt = UNIVERSAL_SYSTEM_PROMPT_TEMPLATE
      .replace('{assistant_name}', this.config.assistant.name)
      .replace('{assistant_role}', this.config.assistant.role)
      .replace('{assistant_personality}', this.config.assistant.personality)
      .replace('{current_date}', currentDate)
      .replace('{current_time}', currentTime)
      .replace('{timezone}', timezone)
      .replace('{temporal_context}', this.config.temporalContext)
      .replace('{user_name}', this.config.user.name)
      .replace('{user_location}', this.config.user.location)
      .replace('{user_language}', this.config.user.language)
      .replace('{user_additional_info}', this.config.user.additionalInfo || '')
      .replace('{behavior_rules}', behaviorRules)
      .replace('{restrictions}', restrictions)
      .replace('{capabilities}', capabilities)
      .replace('{communication_style}', commStyle)
      .replace('{formatting_rules}', formattingRules)
      .replace('{domain_knowledge}', this.config.domainKnowledge)
      .replace('{project_context}', projectContext)
      .replace('{examples}', this.config.examples)
      .replace('{additional_instructions}', this.config.additionalInstructions)

    return this.cleanPrompt(prompt)
  }

  /**
   * Adds project documents to be included in the system prompt
   */
  addProjectContext(documents: ProjectDocument[]): this {
    this.projectDocuments = documents
    return this
  }

  /**
   * Clears project documents from context
   */
  clearProjectContext(): this {
    this.projectDocuments = []
    return this
  }

  /**
   * Builds the project context section
   */
  private buildProjectContext(): string {
    if (this.projectDocuments.length === 0) {
      return ''
    }

    const documentsFormatted = this.projectDocuments
      .map(doc => `## ${doc.title}\n\n${doc.content}`)
      .join('\n\n---\n\n')

    return `# PROJECT CONTEXT

The following documents provide context for this conversation:

${documentsFormatted}`
  }

  /**
   * Formatuje listę jako punkty
   */
  private formatList(items: string[]): string {
    if (!items || items.length === 0) {
      return 'No specific rules.'
    }
    return items.map(item => `- ${item}`).join('\n')
  }

  /**
   * Buduje sekcję stylu komunikacji
   */
  private buildCommunicationStyle(): string {
    const style = this.config.communication
    const parts = [
      `Tone: ${style.tone}`,
      `Formality: ${style.formality}`,
      `Emoji usage: ${style.emojiUsage}`,
      `Response length: ${style.responseLength}`
    ]

    if (style.customRules && style.customRules.length > 0) {
      parts.push('\nAdditional style rules:')
      parts.push(...style.customRules.map(rule => `- ${rule}`))
    }

    return parts.join('\n')
  }

  /**
   * Czyści prompt z nadmiarowych pustych linii
   */
  private cleanPrompt(prompt: string): string {
    const lines = prompt.split('\n')
    const cleaned: string[] = []
    let prevEmpty = false

    for (const line of lines) {
      if (line.trim()) {
        cleaned.push(line)
        prevEmpty = false
      } else if (!prevEmpty) {
        cleaned.push(line)
        prevEmpty = true
      }
    }

    return cleaned.join('\n').trim()
  }

  /**
   * Aktualizuje konfigurację
   */
  updateConfig(config: Partial<SystemPromptConfig>): void {
    this.config = {
      ...this.config,
      ...config,
      assistant: {
        ...this.config.assistant,
        ...config.assistant
      },
      user: {
        ...this.config.user,
        ...config.user
      },
      communication: {
        ...this.config.communication,
        ...config.communication
      }
    }
  }

  /**
   * Zwraca aktualną konfigurację
   */
  getConfig(): SystemPromptConfig {
    return { ...this.config }
  }
}