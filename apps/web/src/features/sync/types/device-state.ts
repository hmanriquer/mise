import { businessDateSchema, deviceCodeSchema } from "@workspace/contracts"
import { z } from "zod"

// What POST /devices gave this device, plus the label the owner chose.
export const deviceRecordSchema = z.object({
  id: z.string().min(1),
  code: deviceCodeSchema,
  label: z.string().min(1),
})

export type DeviceRecord = z.infer<typeof deviceRecordSchema>

// The last folio sequence used on a business date; a new date starts over at 1.
export const folioCounterSchema = z.object({
  businessDate: businessDateSchema,
  lastSeq: z.number().int().nonnegative(),
})

export type FolioCounter = z.infer<typeof folioCounterSchema>
