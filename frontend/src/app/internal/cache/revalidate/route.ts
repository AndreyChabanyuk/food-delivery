import { revalidateTag } from 'next/cache'
import { createRevalidationHandler } from './revalidation-handler'

export const POST = createRevalidationHandler(process.env.REVALIDATION_SECRET, (tag) =>
  revalidateTag(tag, { expire: 0 }),
)
