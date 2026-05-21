import { getRestaurants } from '@/services/restaurant.service'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
    const {searchParams} = new URL(req.url)
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined
    const offset = searchParams.get('offset') ? Number(searchParams.get('offset')) : undefined

    const restaurants = await getRestaurants({limit, offset})
    return NextResponse.json(restaurants)
}