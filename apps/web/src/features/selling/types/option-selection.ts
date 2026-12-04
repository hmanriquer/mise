// The chosen value id for each option group id of one product.
export type OptionSelection = Readonly<Record<string, string>>

// One value of an option group as the picker shows it.
export interface OptionChoice {
  id: string
  name: string
  // Known once every other group has a value.
  priceCents: number | null
  // That combination is not sold on this channel.
  isUnavailable: boolean
}
