import type { NetworkStatusSource } from "../types/network-status"

const ONLINE_EVENT = "online"
const OFFLINE_EVENT = "offline"

export function createBrowserNetworkStatus(target: Window): NetworkStatusSource {
  return {
    isOnline: () => target.navigator.onLine,
    subscribe(onChange) {
      const handleOnline = () => onChange(true)
      const handleOffline = () => onChange(false)
      target.addEventListener(ONLINE_EVENT, handleOnline)
      target.addEventListener(OFFLINE_EVENT, handleOffline)
      return () => {
        target.removeEventListener(ONLINE_EVENT, handleOnline)
        target.removeEventListener(OFFLINE_EVENT, handleOffline)
      }
    },
  }
}
