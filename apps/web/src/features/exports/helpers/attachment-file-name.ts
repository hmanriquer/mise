const CONTENT_DISPOSITION = "content-disposition"
// The API sends ASCII names in quotes, e.g. attachment; filename="pedidos_2026-11-01_2026-11-30.csv".
const QUOTED_FILE_NAME = /filename="([^"]+)"/

export function attachmentFileName(headers: Headers, fallback: string): string {
  const match = QUOTED_FILE_NAME.exec(headers.get(CONTENT_DISPOSITION) ?? "")
  return match?.[1] ?? fallback
}
