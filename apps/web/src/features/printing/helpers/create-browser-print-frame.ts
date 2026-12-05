import { PRINTING_COPY } from "../constants/copy"
import { HIDDEN_PRINT_FRAME_STYLE, PRINT_FRAME_TAG } from "../constants/kiosk"
import type { CreatePrintFrame } from "../types/print-frame"

// A hidden iframe per ticket: printing it prints only the ticket, never the app around it.
export function createBrowserPrintFrameFactory(target: Document): CreatePrintFrame {
  return (html) =>
    new Promise((resolve, reject) => {
      const frame = target.createElement(PRINT_FRAME_TAG)
      frame.setAttribute("aria-hidden", "true")
      frame.tabIndex = -1
      frame.style.cssText = HIDDEN_PRINT_FRAME_STYLE
      frame.addEventListener(
        "load",
        () => {
          const view = frame.contentWindow
          if (view === null) {
            frame.remove()
            reject(new Error(PRINTING_COPY.errors.noPrintFrame))
            return
          }
          resolve({ print: () => view.print(), remove: () => frame.remove() })
        },
        { once: true },
      )
      frame.srcdoc = html
      target.body.appendChild(frame)
    })
}
