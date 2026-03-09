import { getRestaurantBySlug } from '@/services/restaurant.service'
import { NextResponse } from 'next/server'

export async function GET(request: Request, {params}: {params: {slug: string}}){
    const restaurant = await getRestaurantBySlug(params.slug)
    return NextResponse.json(restaurant)
}