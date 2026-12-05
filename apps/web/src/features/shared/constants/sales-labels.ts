import { CHANNEL, type Channel, PAYMENT_METHOD, type PaymentMethod } from "@workspace/contracts"

export const CHANNEL_LABELS: Record<Channel, string> = {
  [CHANNEL.counter]: "Mostrador",
  [CHANNEL.didiFood]: "DiDi Food",
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PAYMENT_METHOD.cash]: "Efectivo",
  [PAYMENT_METHOD.cardTerminal]: "Terminal propia",
  [PAYMENT_METHOD.didiFood]: "DiDi Food",
}
