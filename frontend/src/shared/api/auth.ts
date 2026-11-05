export type LoginData = { identifier: string; password: string }
export type RegistrationData = { fullName: string; email: string; phone: string; password: string }
export type ConfirmRegistrationData = { email: string; code: string }
export type RequestPasswordResetData = { email: string }
export type ResetPasswordData = { token: string; password: string }
export type CurrentUser = { id: string; name: string | null; email: string; phone: string | null; avatarUrl: string | null; role: 'USER' | 'ADMIN'; restaurantStaff: { id: string; role: 'MANAGER' | 'KITCHEN'; restaurant: { id: string; name: string } }[]; courierId: string | null }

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

export async function requestPasswordReset(data: RequestPasswordResetData): Promise<{ success: boolean; message: string }> {
  const response = await fetch('/api/auth/password-reset/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return readResponse(response)
}

export async function resetPassword(data: ResetPasswordData): Promise<{ success: boolean; message: string }> {
  const response = await fetch('/api/auth/password-reset/confirm', {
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

export async function uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await fetch('/api/auth/me/avatar', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
  return readResponse(response)
}

export async function deleteAvatar(): Promise<{ avatarUrl: null }> {
  const response = await fetch('/api/auth/me/avatar', {
    method: 'DELETE',
    credentials: 'include',
  })
  return readResponse(response)
}

export async function logout(): Promise<{ success: boolean }> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  })
  return readResponse(response)
}
