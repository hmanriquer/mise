import {
  type OrderDetail,
  type OrderLine,
  type OrderSummary,
  orderFlagSchema,
} from "@workspace/contracts"
import { z } from "zod"
import type { OrderDetailRow, OrderSummaryRow } from "../types/order-rows"

const storedFlagsSchema = z.array(orderFlagSchema)

function parseFlags(flags: string): OrderSummary["flags"] {
  return storedFlagsSchema.parse(JSON.parse(flags))
}

export function toOrderSummary(row: OrderSummaryRow): OrderSummary {
  return { ...row, flags: parseFlags(row.flags) }
}

export function toOrderDetail(row: OrderDetailRow, lines: OrderLine[]): OrderDetail {
  return { ...row, flags: parseFlags(row.flags), items: lines }
}
