'use client'

import { forwardRef, useState, type InputHTMLAttributes } from 'react'

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  error?: string
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ className = '', error, ...props }, ref) {
    const [visible, setVisible] = useState(false)

    return (
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative">
          <input
            {...props}
            ref={ref}
            type={visible ? 'text' : 'password'}
            className={`${className} pr-12 ${error ? 'border-red-500' : 'border-gray-500'}`}
          />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            onClick={() => setVisible((current) => !current)}
            className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-secondary"
          >
            {visible ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.4 9.5 6.5a1.2 1.2 0 010 1A11.7 11.7 0 0118.8 16M6.2 6.2a12 12 0 00-3.7 5.3 1.2 1.2 0 000 1C3.5 14.6 7 19 12 19a10 10 0 003.2-.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            )}
          </button>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    )
  },
)

PasswordInput.displayName = 'PasswordInput'

export default PasswordInput


