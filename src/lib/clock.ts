import { useSyncExternalStore } from 'react'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

export const requestTimeZone = createIsomorphicFn()
  .server(() => {
    const { cf } = getRequest() as Request & { cf?: { timezone?: unknown } }
    return typeof cf?.timezone === 'string' ? cf.timezone : 'UTC'
  })
  .client(browserTimeZone)

const subscribe = () => () => {}

export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

export const useBrowserTimeZone = (renderedTimeZone: string) =>
  useSyncExternalStore(subscribe, browserTimeZone, () => renderedTimeZone)
