// WebUSB rejects with DOMExceptions whose name ("NotFoundError", "SecurityError",
// "NetworkError") is what the spike log needs to record.
export function toErrorDetail(error: unknown) {
  if (error instanceof Error) {
    return { name: error.name, message: error.message }
  }
  return { name: typeof error, message: String(error) }
}
