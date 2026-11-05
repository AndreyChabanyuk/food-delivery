import type { MenuItemDetails } from '@/shared/types/menu.types'

export async function getRestaurants(params?: {
    limit?: number
    offset?: number
}) {
    const searchParams = new URLSearchParams()
    if(params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.offset) searchParams.set('offset', String(params.offset))
    const query = searchParams.toString()

    const url = query ? `/api/restaurants?${query}` : '/api/restaurants'
    const res = await fetch(url)
    console.log(res)
    if(!res.ok){
        throw new Error('Failed to fetch restaurants')
    }

    return res.json()
}
export async function getMenuItem(restaurantSlug: string, itemId: string): Promise<MenuItemDetails> {
	const response = await fetch(`/api/restaurants/${encodeURIComponent(restaurantSlug)}/menu-items/${encodeURIComponent(itemId)}`)
	if (!response.ok) throw new Error('Не удалось загрузить блюдо')
	return response.json()
}
