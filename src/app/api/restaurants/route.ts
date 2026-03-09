import { getRestaurants } from '@/services/restaurant.service'
import { NextResponse } from 'next/server'

export async function GET() {
    const restaurants = await getRestaurants()
    return NextResponse.json(restaurants)
}