export interface ColorScheme {
  name: string
  isCustom: boolean
  colors: {
    // Background Colors
    bgPrimary: string
    bgSecondary: string
    bgTertiary: string
    bgHover: string
    bgActive: string
    
    // Text Colors
    textPrimary: string
    textSecondary: string
    textTertiary: string
    textMuted: string
    
    // Border Colors
    borderPrimary: string
    borderSecondary: string
    borderTertiary: string
    
    // Input/Form Colors
    inputBg: string
    inputBorder: string
    inputText: string
    inputPlaceholder: string
    
    // Dropdown/Modal Colors
    dropdownBg: string
    dropdownHover: string
    dropdownActive: string
    
    // Component specific
    cardBg: string
    cardBorder: string
    
    // Accent Colors
    accentPrimary: string
    accentPrimaryHover: string
    accentPrimaryLight: string
    
    // Scrollbar Colors
    scrollbarTrack: string
    scrollbarThumb: string
    scrollbarThumbHover: string
    
    // Code/Markdown Colors
    codeBg: string
    codeText: string
    codeBorder: string
  }
}

export const DEFAULT_LIGHT_SCHEME: ColorScheme = {
  name: 'Light',
  isCustom: false,
  colors: {
    bgPrimary: '#ffffff',
    bgSecondary: '#f9fafb',
    bgTertiary: '#f3f4f6',
    bgHover: '#e5e7eb',
    bgActive: '#d1d5db',
    
    textPrimary: '#111827',
    textSecondary: '#4b5563',
    textTertiary: '#6b7280',
    textMuted: '#9ca3af',
    
    borderPrimary: '#e5e7eb',
    borderSecondary: '#d1d5db',
    borderTertiary: '#9ca3af',
    
    inputBg: '#ffffff',
    inputBorder: '#d1d5db',
    inputText: '#111827',
    inputPlaceholder: '#9ca3af',
    
    dropdownBg: '#ffffff',
    dropdownHover: '#f3f4f6',
    dropdownActive: '#e5e7eb',
    
    cardBg: '#ffffff',
    cardBorder: '#e5e7eb',
    
    accentPrimary: '#2563eb',
    accentPrimaryHover: '#1d4ed8',
    accentPrimaryLight: '#3b82f6',
    
    scrollbarTrack: '#e5e7eb',
    scrollbarThumb: '#9ca3af',
    scrollbarThumbHover: '#6b7280',
    
    codeBg: '#f3f4f6',
    codeText: '#2563eb',
    codeBorder: '#e5e7eb',
  }
}

export const DEFAULT_DARK_SCHEME: ColorScheme = {
  name: 'Dark',
  isCustom: false,
  colors: {
    bgPrimary: '#111827',
    bgSecondary: '#1f2937',
    bgTertiary: '#374151',
    bgHover: '#4b5563',
    bgActive: '#6b7280',
    
    textPrimary: '#f3f4f6',
    textSecondary: '#d1d5db',
    textTertiary: '#9ca3af',
    textMuted: '#6b7280',
    
    borderPrimary: '#374151',
    borderSecondary: '#4b5563',
    borderTertiary: '#6b7280',
    
    inputBg: '#1f2937',
    inputBorder: '#374151',
    inputText: '#f3f4f6',
    inputPlaceholder: '#6b7280',
    
    dropdownBg: '#1f2937',
    dropdownHover: '#374151',
    dropdownActive: '#4b5563',
    
    cardBg: '#1f2937',
    cardBorder: '#374151',
    
    accentPrimary: '#2563eb',
    accentPrimaryHover: '#1d4ed8',
    accentPrimaryLight: '#3b82f6',
    
    scrollbarTrack: '#111827',
    scrollbarThumb: '#374151',
    scrollbarThumbHover: '#4b5563',
    
    codeBg: '#1f2937',
    codeText: '#60a5fa',
    codeBorder: '#374151',
  }
}