import { PrismaClient } from '@prisma/client'


const prisma = new PrismaClient()

async function main() {
	/* Кухни */
	const japaneseCuisine = await prisma.cuisine.create({
		data: {
			name: 'Японская кухня',
		},
	})
	const americanCuisine = await prisma.cuisine.create({
		data: {
			name: 'Американская кухня',
		},
	})
	const georgianCuisine = await prisma.cuisine.create({
		data: {
			name: 'Грузинская кухня',
		},
	})
	const italianCuisine = await prisma.cuisine.create({
		data: {
			name: 'Итальянская кухня',
		},
	})
	/* Рестораны */

	const mcdonalds = await prisma.restaurant.create({
		data: {
			name: 'McDonalds',
			slug: 'mcdonalds',
			image: 'mcdonalds image',
			cuisines: {
				connect: [{ id: americanCuisine.id }],
			},
		},
	})
	const dodoPizza = await prisma.restaurant.create({
		data: {
			name: 'Dodo Pizza',
			slug: 'dodo-pizza',
			image: 'dodopizza image',
			cuisines: {
				connect: [{ id: italianCuisine.id }],
			},
		},
	})
	const tanuki = await prisma.restaurant.create({
		data: {
			name: 'Тануки',
			slug: 'tanuki',
			image: 'tanuki image',
			cuisines: {
				connect: [{ id: japaneseCuisine.id }],
			},
		},
	})

	const hinkaliPoint = await prisma.restaurant.create({
		data: {
			name: 'Хинкали Point',
			slug: 'hinkali-point',
			image: 'hinkali image',
			cuisines: {
				connect: [{ id: georgianCuisine.id }],
			},
		},
	})
	/* Время работы */

	await prisma.restaurantHours.createMany({
		data: [
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 1,
				openTime: '09:00',
				closeTime: '00:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 2,
				openTime: '09:00',
				closeTime: '00:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 3,
				openTime: '09:00',
				closeTime: '00:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 4,
				openTime: '09:00',
				closeTime: '00:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 5,
				openTime: '09:00',
				closeTime: '00:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 6,
				openTime: '10:00',
				closeTime: '02:00',
			},
			{
				restaurantId: mcdonalds.id,
				dayOfWeek: 7,
				openTime: '10:00',
				closeTime: '02:00',
			},
		],
	})
	await prisma.restaurantHours.createMany({
		data: [
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 1,
				openTime: '09:00',
				closeTime: '22:00',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 2,
				openTime: '09:00',
				closeTime: '22:00',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 3,
				openTime: '09:00',
				closeTime: '22:00',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 4,
				openTime: '09:00',
				closeTime: '22:00',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 5,
				openTime: '09:00',
				closeTime: '22:00',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 6,
				openTime: '09:00',
				closeTime: '23:30',
			},
			{
				restaurantId: dodoPizza.id,
				dayOfWeek: 7,
				openTime: '09:00',
				closeTime: '23:30',
			},
		],
	})
	await prisma.restaurantHours.createMany({
		data: [
			{
				restaurantId: tanuki.id,
				dayOfWeek: 1,
				openTime: '09:00',
				closeTime: '23:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 2,
				openTime: '09:00',
				closeTime: '23:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 3,
				openTime: '09:00',
				closeTime: '23:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 4,
				openTime: '09:00',
				closeTime: '23:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 5,
				openTime: '09:00',
				closeTime: '23:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 6,
				openTime: '10:00',
				closeTime: '00:00',
			},
			{
				restaurantId: tanuki.id,
				dayOfWeek: 7,
				openTime: '10:00',
				closeTime: '00:00',
			},
		],
	})
	await prisma.restaurantHours.createMany({
		data: [
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 1,
				openTime: '10:00',
				closeTime: '22:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 2,
				openTime: '10:00',
				closeTime: '22:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 3,
				openTime: '10:00',
				closeTime: '22:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 4,
				openTime: '10:00',
				closeTime: '22:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 5,
				openTime: '10:00',
				closeTime: '22:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 6,
				openTime: '11:00',
				closeTime: '00:00',
			},
			{
				restaurantId: hinkaliPoint.id,
				dayOfWeek: 7,
				openTime: '11:00',
				closeTime: '00:00',
			},
		],
	})

	/* Меню */

	// Основное меню
	const mcMenu = await prisma.menu.create({
		data: {
			name: "Основное меню",
			restaurantId: mcdonalds.id
		}
	})
	const tanukiMenu = await prisma.menu.create({
		data: {
			name: 'Основное меню',
			restaurantId: tanuki.id,
		},
	})
	const hinkaliMenu = await prisma.menu.create({
		data: {
			name: 'Основное меню',
			restaurantId: hinkaliPoint.id,
		},
	})
	const dodoMenu = await prisma.menu.create({
		data: {
			name: 'Основное меню',
			restaurantId: dodoPizza.id,
		},
	})


	/* Меню категории */
	/* Бургеры напитки соусы десерты завтраки */
	// 2. Десерты

	const deserts = await prisma.menu.createMany({
		data: [
			{
				name: 'Завтраки',
				restaurantId: mcdonalds.id,
			},
			{
				name: 'Завтраки',
				restaurantId: tanuki.id,
			},
			{
				name: 'Завтраки',
				restaurantId: dodoPizza.id,
			},
		],
	})

	// 3. Основное меню

	const deserts = await prisma.menu.createMany({
		data: [
			{
				name: 'Завтраки',
				restaurantId: mcdonalds.id,
			},
			{
				name: 'Завтраки',
				restaurantId: tanuki.id,
			},
			{
				name: 'Завтраки',
				restaurantId: dodoPizza.id,
			},
		],
	})

	// 4. Напитки

	const deserts = await prisma.menu.createMany({
		data: [
			{
				name: 'Завтраки',
				restaurantId: mcdonalds.id,
			},
			{
				name: 'Завтраки',
				restaurantId: tanuki.id,
			},
			{
				name: 'Завтраки',
				restaurantId: dodoPizza.id,
			},
		],
	})

	// 5. Соуса

	const deserts = await prisma.menu.createMany({
		data: [
			{
				name: 'Завтраки',
				restaurantId: mcdonalds.id,
			},
			{
				name: 'Завтраки',
				restaurantId: tanuki.id,
			},
			{
				name: 'Завтраки',
				restaurantId: dodoPizza.id,
			},
		],
	})

	const pizza = await prisma.category.create({
		data: {
			name: 'Pizza',
		},
	})
	const pasta = await prisma.category.create({
		data: {
			name: 'Pasta',
		},
	})
	const salads = await prisma.category.create({
		data: {
			name: 'Salads',
		},
	})
	const rolls = await prisma.category.create({
		data: {
			name: 'Rolls',
		},
	})
	const ramen = await prisma.category.create({
		data: {
			name: 'Ramen',
		},
	})
	const wok = await prisma.category.create({
		data: {
			name: 'Wok',
		},
	})
	const drinks = await prisma.category.create({
		data: {
			name: 'Drinks',
		},
	})

	/* Рестораны */
	const mcdonalds = await prisma.restaurant.create({
		data: {
			name: 'McDonalds',
			slug: 'mcdonalds',
			image: '/restaurants/mcd.png',
			categoryId: fastFood.id,
		},
	})

	/* Блюда категорий */
	const burger = await prisma.menuItem.create({
		data: {
			name: 'Big Mac',
			description: 'Classic McDonalds burger',
			restaurantId: mcdonalds.id,
		},
	})
}