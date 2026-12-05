// With --kiosk-printing, print() hands the job to the spooler and returns at once. Without it,
// print() blocks until someone closes the dialog, which takes a person at least this long.
export const KIOSK_DIALOG_MIN_ELAPSED_MS = 1_500

// Off-screen and zero-sized: the frame only exists to be printed.
export const HIDDEN_PRINT_FRAME_STYLE = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;"
export const PRINT_FRAME_TAG = "iframe"
