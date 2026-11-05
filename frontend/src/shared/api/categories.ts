import type { CategoryDetails } from '@/shared/types/category.types'

export async function getCategories(params?: {
	limit?: number
	offset?: number
}) {
	const searchParams = new URLSearchParams()
	console.log(params)
	if (params?.limit) searchParams.set('limit', String(params.limit))
	if (params?.offset) searchParams.set('offset', String(params.offset))
	const query = searchParams.toString()

	const url = query ? `/api/categories?${query}` : '/api/categories'
	const res = await fetch(url)

	if (!res.ok) {
		throw new Error('Failed to fetch restaurants')
	}

	return res.json()
}

export async function getPopularCategories(params?: {
	limit?: number
	offset?: number
}) {
	const searchParams = new URLSearchParams()
	if (params?.limit) searchParams.set('limit', String(params.limit))
	if (params?.offset) searchParams.set('offset', String(params.offset))
	const query = searchParams.toString()
	const url = query
		? `/api/categories/popular?${query}`
		: '/api/categories/popular'
	const res = await fetch(url)

	if (!res.ok) {
		throw new Error('Failed to fetch popular categories')
	}

	return res.json()
}
export async function getCategory(slug: string): Promise<CategoryDetails> {
	const response = await fetch(`/api/categories/${encodeURIComponent(slug)}`)
	if (!response.ok) throw new Error('Не удалось загрузить категорию')
	return response.json()
}
