import { useSyncExternalStore } from 'react'
import { toIso } from '../lib/dates'

/* global __BUILD_DATE__ */
// The prerendered page uses the day of the build. Once it loads, the visitor's own date takes over,
// so statuses stay right between deployments.
const noSubscribe = () => () => {}
let clientToday
const getToday = () => (clientToday ??= toIso(new Date()))
const getBuildDay = () => __BUILD_DATE__

export function useToday() {
  return useSyncExternalStore(noSubscribe, getToday, getBuildDay)
}
