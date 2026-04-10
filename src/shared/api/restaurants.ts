export async function getRestaurants() {
    const res = await fetch('/api/restaurants')
    
    if(!res.ok){
        throw new Error('Failed to fetch restaurants')
    }

    return res.json()
}