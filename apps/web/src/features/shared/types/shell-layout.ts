import { z } from "zod"

export const SHELL_LAYOUT = {
  pc: "pc",
  tablet: "tablet",
} as const

export const shellLayoutSchema = z.enum(SHELL_LAYOUT)

export type ShellLayout = z.infer<typeof shellLayoutSchema>
