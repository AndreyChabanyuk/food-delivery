import { prisma } from "@/lib/prisma"


export async function getRestaurants() {
    return prisma.restaurant.findMany({
        include: {
            category: true
        }
    })
}


export async function getRestaurantBySlug(slug: string){
    return prisma.restaurant.findUnique({
        where: { slug },
        include: {
            menuItems: {
                include: {
                    variants: {
                        include: {
                            modifiers: true
                        }
                    }
                }
            },
            reviews: true
        }
    })
}