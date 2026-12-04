import {
  CHANNEL,
  type Channel,
  enumValues,
  ORDER_STATUS,
  type OrderStatus,
  PAYMENT_METHOD,
  type PaymentMethod,
} from "@workspace/contracts"
import { CHANNEL_LABELS, PAYMENT_METHOD_LABELS } from "@/features/shared"
import type { FilterOption } from "../types/filter-option"
import { ORDERS_COPY } from "./copy"

// The select's value for "no filter"; the URL leaves the filter out instead.
export const ANY = "any"
export type Any = typeof ANY

const COPY = ORDERS_COPY.filters

export const CHANNEL_OPTIONS: readonly FilterOption<Channel | Any>[] = [
  { value: ANY, label: COPY.allChannels },
  ...enumValues(CHANNEL).map((channel) => ({ value: channel, label: CHANNEL_LABELS[channel] })),
]

export const PAYMENT_OPTIONS: readonly FilterOption<PaymentMethod | Any>[] = [
  { value: ANY, label: COPY.allPayments },
  ...enumValues(PAYMENT_METHOD).map((method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  })),
]

export const STATUS_OPTIONS: readonly FilterOption<OrderStatus>[] = [
  { value: ORDER_STATUS.all, label: COPY.allStatuses },
  { value: ORDER_STATUS.active, label: COPY.active },
  { value: ORDER_STATUS.voided, label: COPY.voided },
]
