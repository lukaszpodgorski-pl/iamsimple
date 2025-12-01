export interface Skill {
  id: string
  name: string
  description: string
  icon: string
  prompt: string
  hotkey?: string
  category: 'text' | 'code' | 'creative' | 'utility'
}

export const DEFAULT_SKILLS: Skill[] = [
  {
    id: 'translate-en',
    name: 'Translate to English',
    description: 'Translate selected text to English',
    icon: 'languages',
    prompt: 'Translate the following text to English:\n\n{selection}',
    hotkey: 'Ctrl+Shift+T',
    category: 'text'
  },
  {
    id: 'summarize',
    name: 'Summarize',
    description: 'Create a concise summary',
    icon: 'list',
    prompt: 'Summarize the following text concisely:\n\n{selection}',
    hotkey: 'Ctrl+Shift+S',
    category: 'text'
  },
  {
    id: 'fix-grammar',
    name: 'Fix Grammar',
    description: 'Correct grammar and spelling',
    icon: 'spellcheck',
    prompt: 'Fix grammar and spelling in the following text:\n\n{selection}',
    hotkey: 'Ctrl+Shift+G',
    category: 'text'
  },
  {
    id: 'explain-code',
    name: 'Explain Code',
    description: 'Explain how code works',
    icon: 'code',
    prompt: 'Explain how this code works:\n\n{selection}',
    category: 'code'
  },
  {
    id: 'improve-writing',
    name: 'Improve Writing',
    description: 'Make text more clear and engaging',
    icon: 'pen-tool',
    prompt: 'Improve the following text to make it more clear and engaging:\n\n{selection}',
    category: 'creative'
  }
]