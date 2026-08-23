import { NextResponse } from 'next/server'
import { createOrder } from '@/services/order.service'
import { createOrderSchema } from '@/lib/zod.scheme'


export async function POST(req: Request) {
	try {
		const body = await req.json()
		const dto = createOrderSchema.parse(body)
		const order = await createOrder(dto, body.userId)

		return NextResponse.json(order)
	} catch (e) {
		console.error(e)
		return NextResponse.json({ error: String(e) }, { status: 500 })
	}
}
