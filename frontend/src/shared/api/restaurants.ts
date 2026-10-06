export async function getRestaurants(params?: {
    limit?: number
    offset?: number
}) {
    const searchParams = new URLSearchParams()
    console.log(params)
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