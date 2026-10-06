export type LoginData = { email: string; password: string }
export type RegistrationData = { fullName: string; email: string; password: string }
export type ConfirmRegistrationData = { email: string; code: string }
export type CurrentUser = { id: string; name: string | null; email: string }

async function readResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({})) as { message?: string | string[] } & T
  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error('Ошибка сервера. Попробуйте позже.')
    }
    const message = Array.isArray(body.message) ? body.message[0] : body.message
    throw new Error(message ?? 'Не удалось выполнить запрос')
  }
  return body
}

export async function login(data: LoginData): Promise<{ success: boolean; user: CurrentUser }> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  })
  return readResponse(response)
}

export async function register(data: RegistrationData): Promise<{ success: boolean; message: string }> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return readResponse(response)
}

export async function confirmRegistration(data: ConfirmRegistrationData): Promise<{ success: boolean; message: string }> {
  const response = await fetch('/api/auth/confirm-registration', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return readResponse(response)
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const response = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
  if (response.status === 401) return null
  const user = await readResponse<CurrentUser | null>(response)
  if (!user || typeof user.id !== 'string' || typeof user.email !== 'string') return null
  return user
}

export async function logout(): Promise<{ success: boolean }> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  })
  return readResponse(response)
}
