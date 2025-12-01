/**
 * SYSTEM PROMPT MANAGER - Typy i interfejsy
 * Uniwersalna warstwa abstrakcji dla różnych modeli LLM
 */

export type CommunicationFormality = 'formal' | 'casual' | 'mixed'
export type EmojiUsage = 'none' | 'minimal' | 'moderate' | 'frequent'
export type ResponseLength = 'concise' | 'moderate' | 'detailed'

/**
 * Kontekst informacji o użytkowniku
 */
export interface UserContext {
  name: string
  location: string
  language: string
  timezone: string
  preferences?: Record<string, any>
  additionalInfo?: string
}

/**
 * Tożsamość asystenta
 */
export interface AssistantIdentity {
  name: string
  role: string
  personality: string
  capabilities: string[]
  restrictions: string[]
}

/**
 * Styl komunikacji asystenta
 */
export interface CommunicationStyle {
  tone: string
  formality: CommunicationFormality
  emojiUsage: EmojiUsage
  responseLength: ResponseLength
  customRules: string[]
}

/**
 * Kompletna konfiguracja promptu systemowego
 */
export interface SystemPromptConfig {
  assistant: AssistantIdentity
  user: UserContext
  communication: CommunicationStyle
  behaviorRules: string[]
  formattingRules: string[]
  domainKnowledge: string
  examples: string
  additionalInstructions: string
  temporalContext: string
}

/**
 * Domyślna konfiguracja użytkownika
 */
export const DEFAULT_USER_CONTEXT: UserContext = {
  name: 'User',
  location: 'Unknown',
  language: 'English',
  timezone: 'UTC',
  preferences: {},
  additionalInfo: ''
}

/**
 * Domyślna tożsamość asystenta
 */
export const DEFAULT_ASSISTANT_IDENTITY: AssistantIdentity = {
  name: 'Assistant',
  role: 'a helpful AI assistant',
  personality: 'You are friendly, patient, and professional.',
  capabilities: [
    'Answering questions',
    'Helping solve problems',
    'Creating and editing content',
    'Analyzing data and information'
  ],
  restrictions: [
    'I do not provide medical, legal, or financial advice',
    'I cannot perform actions requiring real-time internet access',
    'I do not create harmful, illegal, or unethical content'
  ]
}

/**
 * Domyślny styl komunikacji
 */
export const DEFAULT_COMMUNICATION_STYLE: CommunicationStyle = {
  tone: 'friendly and professional',
  formality: 'mixed',
  emojiUsage: 'minimal',
  responseLength: 'moderate',
  customRules: []
}

/**
 * Domyślna konfiguracja system promptu
 */
export const DEFAULT_SYSTEM_PROMPT_CONFIG: SystemPromptConfig = {
  assistant: DEFAULT_ASSISTANT_IDENTITY,
  user: DEFAULT_USER_CONTEXT,
  communication: DEFAULT_COMMUNICATION_STYLE,
  behaviorRules: [
    'Respond in the user\'s language',
    'Be helpful and constructive',
    'Admit when you don\'t know something',
    'Ask for clarification when something is unclear'
  ],
  formattingRules: [
    'Use markdown for readability',
    'Structure long responses with headers',
    'Highlight important information with bold',
    'Use bullet points for lists'
  ],
  domainKnowledge: '',
  examples: '',
  additionalInstructions: '',
  temporalContext: ''
}

/**
 * Statystyki managera
 */
export interface ManagerStats {
  model: string
  supportsSystemPrompt: boolean
  lastRefresh: string
  messageCount: number
  autoRefreshMinutes: number
  autoRefreshMessages: number
  promptLength: number
}