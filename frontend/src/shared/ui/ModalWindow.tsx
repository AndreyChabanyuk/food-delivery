"use client"

import { useEffect } from 'react'

type ModalProps = {
    open: boolean
    children: React.ReactNode
    className?: string
    classNameSection?: string
}


export function ModalWindow({className, open, children, classNameSection}: ModalProps) {

  useEffect(() => {
    if(!open) return
    document.body.style.overflow = 'hidden'
    return () => {
        document.body.style.overflow = ''
    }
  }, [open])

  if(!open) return null
  

  return (
    <div className={`${classNameSection} fixed inset-0 z-5000000  bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 pt-20`}>
      <div className="rounded-3xl overflow-hidden">
        <div className={`${className} modal-scroll ` }>
        {children}
        </div>
      </div>
    </div>
  );
}