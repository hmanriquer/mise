import { USB_CHOOSER_CANCELLED_ERROR } from "../constants/usb"

// WebUSB rejects with DOMExceptions whose name ("NotFoundError", "SecurityError",
// "NetworkError") is what tells "cancelled" from "the OS driver holds the printer".
export function isChooserCancelled(error: unknown): boolean {
  return error instanceof Error && error.name === USB_CHOOSER_CANCELLED_ERROR
}
