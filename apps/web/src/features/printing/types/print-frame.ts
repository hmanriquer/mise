// A loaded, hidden document holding one ticket, ready for the browser's print().
export interface PrintFrame {
  print(): void
  remove(): void
}

export type CreatePrintFrame = (html: string) => Promise<PrintFrame>
