'use client'

import LoginIcon from '@/shared/ui/icons/LoginIcon'
import Link from 'next/link'


export default function AuthButton() {
    return (
       <Link href="/authorization/login" className="flex items-center gap-5 bg-secondBackground text-white p-6 rounded-4xl">
            <LoginIcon />
            <p>Авторизация/Регистрация</p>
       </Link>
    )
}
