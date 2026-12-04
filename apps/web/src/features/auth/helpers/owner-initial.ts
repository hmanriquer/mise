import { AUTH_COPY } from "../constants/copy"

const FIRST_LETTER = /\p{L}/u
const INITIAL_LOCALE = "es-MX"

export function ownerInitial(name: string): string {
  const letter = name.match(FIRST_LETTER)?.[0] ?? AUTH_COPY.account.fallbackInitial
  return letter.toLocaleUpperCase(INITIAL_LOCALE)
}
