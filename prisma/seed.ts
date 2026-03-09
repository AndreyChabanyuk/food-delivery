import { PrismaClient } from '@prisma/client'


const prisma = new PrismaClient()

async function main() {
    /* Категории */
    
    const ja = await prisma.

    const japaneseCuisise = await prisma.cuisine.create({
			data: {
				name: 'Японская кухня',
			},
		})
    const americansCuisine = await prisma.cuisine.create({
			data: {
				name: 'Японская кухня',
			},
		})



    const fastFood = await prisma.category.create({
        data: {
            name: "Fast Food"
        }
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
            name: "McDonalds",
            slug: "mcdonalds",
            image: "/restaurants/mcd.png",
            categoryId: fastFood.id
        }
    })

    /* Блюда категорий */
    const burger = await prisma.menuItem.create({
        data: {
            name: "Big Mac",
            description: "Classic McDonalds burger",
            restaurantId: mcdonalds.id
        }
    })

}