import React from 'react'

// Memoized input component to prevent unnecessary re-renders
export const TextInput = React.memo(({
  type,
  value,
  onChange,
  placeholder,
  disabled,
  className,
  style
}: {
  type?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
}) => {
  return (
    <input
      type={type || 'text'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={className}
      style={style}
    />
  )
})

// Memoized textarea component
export const TextArea = React.memo(({
  value,
  onChange,
  placeholder,
  rows,
  className,
  style
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  className?: string
  style?: React.CSSProperties
}) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={className}
      style={style}
    />
  )
})