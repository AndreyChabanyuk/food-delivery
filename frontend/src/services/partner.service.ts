import { prisma } from '@/lib/prisma'

type PartnerRequestDto = {
    restaurant: string
    owner: string
    phone: string
    email: string
    description: string
    agreement?: boolean
}


export async function createPartner(dto: PartnerRequestDto) {
	/* 1. idempotency check - защита от двойного списания денег при случайном двойном клике на заказ оформить*/
        console.log(dto)
		const existing = await prisma.partnerRequest.create({
			data: { ...dto, phone: `+7${dto.phone}` }
		})
        console.log(existing)
		if (existing) return existing
}
