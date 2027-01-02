import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createRevalidationHandler } from './revalidation-handler'

describe('Next cache revalidation endpoint', () => {
  it('rejects requests without the shared secret', async () => {
    const handler = createRevalidationHandler('secret', () => assert.fail('must not invalidate'))
    const response = await handler(
      new Request('http://localhost/internal/cache/revalidate', {
        method: 'POST',
        body: JSON.stringify({ tags: ['restaurants'] }),
      }),
    )
    assert.equal(response.status, 401)
  })

  it('rejects tags outside the catalog allowlist', async () => {
    const handler = createRevalidationHandler('secret', () => assert.fail('must not invalidate'))
    const response = await handler(
      new Request('http://localhost/internal/cache/revalidate', {
        method: 'POST',
        headers: {
          authorization: 'Bearer secret',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ tags: ['private:users'] }),
      }),
    )
    assert.equal(response.status, 400)
  })

  it('invalidates each approved tag once', async () => {
    const tags: string[] = []
    const handler = createRevalidationHandler('secret', (tag) => tags.push(tag))
    const response = await handler(
      new Request('http://localhost/internal/cache/revalidate', {
        method: 'POST',
        headers: {
          authorization: 'Bearer secret',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          tags: ['restaurants', 'restaurant:dodo-pizza', 'restaurants'],
        }),
      }),
    )
    assert.equal(response.status, 200)
    assert.deepEqual(tags, ['restaurants', 'restaurant:dodo-pizza'])
  })
})
