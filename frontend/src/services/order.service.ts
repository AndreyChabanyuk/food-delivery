import { prisma } from '@/lib/prisma'
import { CreateOrderDto } from '@/lib/zod.scheme'
import { Prisma } from '@prisma/client'



type VariantWithDetails = Prisma.MenuItemVariantGetPayload<{
    include: {
        menuItem: { include: { category: { include: { menu: true } } } }
        modifierGroups: { include: { modifiers: true } }
    }
}>

type PreparedItem = {
    variant: VariantWithDetails
    quantity: number
    itemTotal: number
    selectedModifiers: ModifierType[]
}

type ModifierType = Prisma.ModifierGetPayload<object>

export async function createOrder(dto: CreateOrderDto, userId: string) {
	/* 1. idempotency check - защита от двойного списания денег при случайном двойном клике на заказ оформить*/
	if (dto.idempotencyKey) {
		const existing = await prisma.order.findUnique({
			where: { idempotencyKey: dto.idempotencyKey },
		})

		if (existing) return existing
	}

	/* 2 Транзакция */

	return prisma.$transaction(async tx => {
		let totalPrice = 0
		const preparedItems: PreparedItem[] = []

		/* 2.1 Получаем первый ресторан из items */
		if (!dto.items?.length) {
			throw new Error('Нет в наличии данных о ресторане')
		}
		const firstVariant = await tx.menuItemVariant.findUnique({
			where: { id: dto.items[0].variantId },
			include: {
				menuItem: {
					include: {
						category: {
							include: {
								menu: true,
							},
						},
					},
				},
			},
		})

		if (!firstVariant) throw new Error('Variant not found')

		const restaurantId = firstVariant.menuItem.category.menu.restaurantId
		/* 3. Обрабатываем все items */
		for (const item of dto.items) {
			/* 3.1 Получаем variant */
			const variant = await tx.menuItemVariant.findUnique({
				where: { id: item.variantId },
				include: {
					menuItem: {
						include: {
							category: {
								include: {
									menu: true,
								},
							},
						},
					},
					modifierGroups: {
						include: {
							modifiers: true,
						},
					},
				},
			})

			if (!variant) throw new Error('Variant not found')

			const currentRestaurantId = variant.menuItem.category.menu.restaurantId
			if (currentRestaurantId !== restaurantId) {
				throw new Error('Items must be from one restaurant')
			}

			let modifiersPrice = 0
			/*  */
			let selectedModifiers: ModifierType[] = []

			if (item.modifierIds?.length) {
				const allModifiers = variant.modifierGroups.flatMap(g => g.modifiers)

				selectedModifiers = allModifiers.filter(m =>
					item.modifierIds?.includes(m.id),
				)

				if (selectedModifiers.length !== item.modifierIds.length) {
					throw new Error('Some modifiers not found')
				}

				for (const group of variant.modifierGroups) {
					const selected = selectedModifiers.filter(m => m.groupId === group.id)

					if (
						selected.length < group.minSelect ||
						selected.length > group.maxSelect
					) {
						throw new Error(`Invalid modifiers count for group ${group.name}`)
					}
				}

				modifiersPrice = selectedModifiers.reduce((sum, m) => sum + m.price, 0)
			}

			const itemTotal = (variant.price + modifiersPrice) * item.quantity
			totalPrice += itemTotal

			preparedItems.push({
				variant,
				quantity: item.quantity,
				itemTotal,
				selectedModifiers,
			})
		}
		/* 4 - создаем заказ */
		const order = await tx.order.create({
			data: {
				restaurantId,
				totalPrice,
				userId,
				idempotencyKey: dto.idempotencyKey || null,
			},
		})
		/* 5 - создаем items */
		for (const item of preparedItems) {
			if (item.quantity <= 0) {
				throw new Error('Неверное значение количества')
			}
			const orderItem = await tx.orderItem.create({
				data: {
					orderId: order.id,
					variantId: item.variant.id,
					quantity: item.quantity,
					price: item.itemTotal,
					itemName: item.variant.menuItem.name,
					variantName: item.variant.name,
				},
			})
			if (item.selectedModifiers.length) {
				await tx.orderItemModifier.createMany({
					data: item.selectedModifiers.map(m => ({
						orderItemId: orderItem.id,
						modifierId: m.id,
						name: m.name,
						price: m.price,
					})),
				})
			}
		}
		return order
	})
}
