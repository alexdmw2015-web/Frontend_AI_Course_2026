import { useCallback, useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useAsyncState<T>(initialData: T | null = null) {
  const [state, setState] = useState<AsyncState<T>>({
    data: initialData,
    loading: false,
    error: null,
  })

  const run = useCallback(async (promise: Promise<T>) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await promise
      setState({ data, loading: false, error: null })
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setState((prev) => ({ ...prev, loading: false, error: message }))
      throw err
    }
  }, [])

  const setData = useCallback((data: T | null) => {
    setState((prev) => ({ ...prev, data }))
  }, [])

  return { ...state, run, setData }
}

export function useAsyncEffect<T>(
  fetcher: () => Promise<T>,
  deps: unknown[],
) {
  const { data, loading, error, run } = useAsyncState<T>()

  useEffect(() => {
    run(fetcher()).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const refetch = useCallback(() => run(fetcher()), [fetcher, run])

  return { data, loading, error, refetch }
}
