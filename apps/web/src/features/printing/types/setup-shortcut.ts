// The two Windows shortcuts the setup steps show: silent printing, and the one that lets the owner pick the printer.
export const SETUP_SHORTCUT = {
  kioskPrinting: "kiosk_printing",
  printerChoice: "printer_choice",
} as const

export type SetupShortcut = (typeof SETUP_SHORTCUT)[keyof typeof SETUP_SHORTCUT]

export interface SetupStep {
  text: string
  shortcut?: SetupShortcut
}
