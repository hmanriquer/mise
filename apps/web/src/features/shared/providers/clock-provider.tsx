import { createContext, useContext } from "react"
import type { Clock } from "../types/clock"

export const systemClock: Clock = { now: () => Date.now() }

const ClockContext = createContext<Clock>(systemClock)

export const ClockProvider = ClockContext

export function useClock(): Clock {
  return useContext(ClockContext)
}
