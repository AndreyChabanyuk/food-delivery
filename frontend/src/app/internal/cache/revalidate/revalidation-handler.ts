import { timingSafeEqual } from 'node:crypto'

const fixedTags = new Set([
  'restaurants',
  'categories',
  'catalog-search',
  'restaurants-by-category',
  'collections',
  'promotions',
])

function isAllowedTag(tag: string) {
  return (
    fixedTags.has(tag) ||
    /^restaurant:[a-z0-9-]{1,120}$/i.test(tag) ||
    /^category:[a-z0-9-]{1,120}$/i.test(tag) ||
    /^collection:[a-z0-9-]{1,120}$/i.test(tag) ||
    /^menu-item:[a-z0-9_-]{1,120}$/i.test(tag)
  )
}

function hasValidSecret(request: Request, expectedSecret: string) {
  const authorization = request.headers.get('authorization') ?? ''
  const suppliedSecret = authorization.startsWith('Bearer ') ? authorization.slice('Bearer '.length) : ''
  const expected = Buffer.from(expectedSecret)
  const supplied = Buffer.from(suppliedSecret)
  return expected.length === supplied.length && timingSafeEqual(expected, supplied)
}

function parseTags(payload: unknown): string[] | null {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('tags' in payload) ||
    !Array.isArray(payload.tags) ||
    payload.tags.length === 0 ||
    payload.tags.length > 100 ||
    !payload.tags.every((tag) => typeof tag === 'string' && tag.length <= 256 && isAllowedTag(tag))
  )
    return null
  return [...new Set(payload.tags)] as string[]
}

export function createRevalidationHandler(expectedSecret: string | undefined, invalidateTag: (tag: string) => void) {
  return async function POST(request: Request) {
    if (!expectedSecret) {
      return Response.json({ message: 'Revalidation endpoint is not configured' }, { status: 503 })
    }
    if (!hasValidSecret(request, expectedSecret)) {
      return Response.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const tags = parseTags(await request.json().catch(() => null))
    if (!tags) return Response.json({ message: 'Invalid cache tags' }, { status: 400 })

    for (const tag of tags) invalidateTag(tag)
    return Response.json({ revalidated: true, count: tags.length })
  }
}
