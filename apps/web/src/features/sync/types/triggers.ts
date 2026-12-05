export type Unsubscribe = () => void

export interface Scheduler {
  after(delayMs: number, task: () => void): Unsubscribe
  every(intervalMs: number, task: () => void): Unsubscribe
}

// Fires when the owner comes back to the app (window focus, tab or PWA visible again).
export interface FocusSource {
  subscribe(onFocus: () => void): Unsubscribe
}
