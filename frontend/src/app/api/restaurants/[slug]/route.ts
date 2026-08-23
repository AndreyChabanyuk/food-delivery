import { getRestaurantBySlug } from '@/services/restaurant.service'
import { NextResponse } from 'next/server'

export async function GET(
	req: Request,
	{ params }: { params: Promise<{ slug: string }> },
) {
    try{
        const { slug } = await params
        const restaurant = await getRestaurantBySlug(slug) 
        if(!restaurant){
            return NextResponse.json({error: 'Not found'}, {status: 404})
        }
        return NextResponse.json(restaurant)
    }catch(error){
        return NextResponse.json({error: String(error)}, {status: 500})
    }
}

