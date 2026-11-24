import { prisma } from '@/lib/prisma'

export async function getCategories(params?: {
	limit?: number 
	offset?: number
}) {
	
    const categories = await prisma.category.findMany({
			take: params?.limit,
			skip: params?.offset,
			distinct: ['name'],
			orderBy: {
				name: 'asc',
			},
			include: {
				menuCategories: {
					include: {
						menu: {
							include: {
								restaurant: true,
							},
						},
					},
				},
			},
		})
	return categories.map(category => ({
		id: category.id,
		name: category.name,
		slug: category.slug,
		image: category.menuCategories[0]?.image,
		restaurantsCount: new Set(category.menuCategories.map(mc => mc.menu.restaurantId)).size,
	}))
}