export interface Restaurant {
    id: string
    image: string
    name: string
    slug: string
    status: string
    
}

export type RestaurantCardData = {
    id: string
    image: string
    name: string
    slug: string
    rating: number | null
    ratingCount: number
    deliveryMinMinutes: number
    deliveryMaxMinutes: number
    tags: string[]
    cuisines: { id: string; name: string }[]
}
