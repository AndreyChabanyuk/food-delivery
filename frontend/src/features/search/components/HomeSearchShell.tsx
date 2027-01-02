'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { CatalogSearchResults } from './CatalogSearchResults'
import { useCatalogSearchStore } from '../store/search.store'

export function HomeSearchShell({ children }: { children: ReactNode }) {
  const query = useCatalogSearchStore((state) => state.query)
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 350)
    return () => window.clearTimeout(timeout)
  }, [query])

  return query.trim() ? <CatalogSearchResults query={query} debouncedQuery={debouncedQuery} /> : <>{children}</>
}
