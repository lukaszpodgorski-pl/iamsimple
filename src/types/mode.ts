export interface Mode {
  id: string
  name: string
  slug: string
  prompt: string
  icon?: string
  isCustom?: boolean
}

export const DEFAULT_MODES: Mode[] = [
  {
    id: 'chat',
    name: 'Czat',
    slug: 'chat',
    prompt: '',
    icon: '💬'
  },
  {
    id: 'translate',
    name: 'Translate',
    slug: 'translate',
    prompt: 'Translate the following text to English:\n\n{input}',
    icon: '🌐'
  },
  {
    id: 'summarize',
    name: 'Summarize',
    slug: 'summarize',
    prompt: 'Summarize the following text concisely:\n\n{input}',
    icon: '📝'
  },
  {
    id: 'fix-grammar',
    name: 'Fix Grammar',
    slug: 'grammar',
    prompt: 'Fix grammar and spelling in the following text:\n\n{input}',
    icon: '✍️'
  },
  {
    id: 'explain-code',
    name: 'Explain Code',
    slug: 'explain',
    prompt: 'Explain how this code works:\n\n{input}',
    icon: '💻'
  },
  {
    id: 'improve-text',
    name: 'Improve Text',
    slug: 'improve',
    prompt: 'Improve the following text to make it more clear and engaging:\n\n{input}',
    icon: '✨'
  }
]