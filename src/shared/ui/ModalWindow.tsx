"use client"

import { useEffect } from 'react'

type ModalProps = {
    open: boolean
    children: React.ReactNode
}


export function ModalWindow({open, children}: ModalProps) {

  useEffect(() => {
    if(!open) return
    document.body.style.overflow = 'hidden'
    return () => {
        document.body.style.overflow = ''
    }
  }, [open])

  if(!open) return null
  

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div>
        {children}
      </div>
    </div>
  );
}