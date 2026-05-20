export async function getRestaurants(params?: {
    limit?: number
    offset?: number
}) {
    const searchParams = new URLSearchParams()
    if(params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.offset) searchParams.set('offset', String(params.offset))
    const url = `/api/restaurants?${searchParams.toString()}`
    const res = await fetch(url)

    if(!res.ok){
        throw new Error('Failed to fetch restaurants')
    }

    return res.json()
}