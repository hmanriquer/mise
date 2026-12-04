import { OBJECT_URL_RELEASE_DELAY_MS } from "../constants/export-settings"
import type { FileSaver } from "../types/csv-export"

// A link with `download` saves the blob under the server's file name.
export function createBrowserFileSaver(target: Window): FileSaver {
  return {
    save({ fileName, blob }) {
      const url = URL.createObjectURL(blob)
      const link = target.document.createElement("a")
      link.href = url
      link.download = fileName
      link.click()
      target.setTimeout(() => URL.revokeObjectURL(url), OBJECT_URL_RELEASE_DELAY_MS)
    },
  }
}
