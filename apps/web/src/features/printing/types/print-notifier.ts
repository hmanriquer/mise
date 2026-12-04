// How the owner hears about printing problems (Sonner toasts in the app).
export interface PrintNotifier {
  // One notice per order, with a retry that prints only the tickets that failed.
  printFailed(folio: string, retry: () => void): void
  printDialogShown(): void
}
