import { getRestaurants } from '@/services/restaurant.service'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
    const {searchParams} = new URL(req.url)
    const restaurants = await getRestaurants()
    return NextResponse.json(restaurants)
}