import { pageOffset } from "@workspace/contracts"
import type { PageWindow } from "../types/page-window"

export function toPageWindow(page: number, pageSize: number): PageWindow {
  return { limit: pageSize, offset: pageOffset(page, pageSize) }
}
