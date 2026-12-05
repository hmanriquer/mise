import type { FocusSource, Scheduler } from "../types/triggers"

const FOCUS_EVENT = "focus"
const VISIBILITY_EVENT = "visibilitychange"
const VISIBLE_STATE = "visible"

// The global timers, so tests drive it with Vitest's fake timers.
export const timerScheduler: Scheduler = {
  after(delayMs, task) {
    const handle = setTimeout(task, delayMs)
    return () => clearTimeout(handle)
  },
  every(intervalMs, task) {
    const handle = setInterval(task, intervalMs)
    return () => clearInterval(handle)
  },
}

export function createBrowserFocusSource(target: Window): FocusSource {
  return {
    subscribe(onFocus) {
      const handleVisibility = () => {
        if (target.document.visibilityState === VISIBLE_STATE) {
          onFocus()
        }
      }
      target.addEventListener(FOCUS_EVENT, onFocus)
      target.document.addEventListener(VISIBILITY_EVENT, handleVisibility)
      return () => {
        target.removeEventListener(FOCUS_EVENT, onFocus)
        target.document.removeEventListener(VISIBILITY_EVENT, handleVisibility)
      }
    },
  }
}
