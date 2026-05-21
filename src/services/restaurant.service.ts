import { prisma } from '@/lib/prisma'

export async function getRestaurants(params?: {
	limit?: number 
	offset?: number
}) {
	return prisma.restaurant.findMany({
		take: params?.limit,
		skip: params?.offset,
		include: {
			cuisines: true,
		},
	})
}

/* Restaurant
 └── menus
      └── categories
           └── items
                └── variants
                     └── modifierGroups
                          └── modifiers */

                          
export async function getRestaurantBySlug(slug: string) {
	return prisma.restaurant.findUnique({
		where: { slug },
		include: {
			menus: {
				include: {
					categories: {
						include: {
							items: {
								include: {
									variants: {
										include: {
											modifierGroups: {
												include: {
													modifiers: true,
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
	})
}
