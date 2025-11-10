import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { BrowserRouter } from 'react-router-dom'
import type { PropsWithChildren } from 'react'
import { queryClient } from '../lib/queryClient'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools buttonPosition="bottom-right" />
      </QueryClientProvider>
    </BrowserRouter>
  )
}


