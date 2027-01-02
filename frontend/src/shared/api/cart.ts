export type CartLineInput = {
  variantId: string
  quantity: number
  modifiers: string[]
  removedIngredients: string[]
  catalogVersion: number
  priceSnapshot: number
}

export type CartLine = CartLineInput & {
  price: number
  name: string
  variantName: string
  image: string | null
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/cart${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const payload = (await response.json().catch(() => ({}))) as {
    message?: string | string[]
  } & T
  if (!response.ok) {
    const message = Array.isArray(payload.message) ? payload.message[0] : payload.message
    throw new Error(message || 'Не удалось сохранить корзину')
  }
  return payload
}

export const cartApi = {
  get: () => request<CartLine[]>(''),
  merge: (items: CartLineInput[]) =>
    request<CartLine[]>('/merge', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
  replace: (items: CartLineInput[]) =>
    request<CartLine[]>('', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    }),
}
