import { IMaskInput } from 'react-imask'
import type { InputHTMLAttributes } from 'react'

type PhoneInputProps = {
  className?: string
  placeholder?: string
  error: string | undefined
  value?: string
  onChange: (value: string) => void
  name?: string
  onBlur?: () => void
  autoComplete?: string
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
  required?: boolean
}

export default function PhoneInput({
  className,
  placeholder,
  error,
  value,
  onChange,
  name,
  onBlur,
  autoComplete,
  inputMode = 'tel',
  required,
}: PhoneInputProps) {
  return (
    <div>
      <IMaskInput
        mask="+7 (000) 000-00-00"
        name={name}
        lazy={false}
        unmask
        value={value}
        onAccept={(nextValue: string) => onChange(nextValue)}
        onBlur={onBlur}
        type="tel"
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error && name ? `${name}-error` : undefined}
        className={`block w-full ${className} ${error ? 'border-red-500' : 'border-gray-500'}`}
        placeholder={placeholder}
      />
      {error && (
        <p id={name ? `${name}-error` : undefined} role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}
