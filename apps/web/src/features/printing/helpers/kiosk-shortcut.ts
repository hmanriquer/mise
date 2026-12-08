// ADR 0001, "Windows setup": a dedicated profile, or --kiosk-printing is ignored while another
// Chrome window of the same profile is open.
const KIOSK_BROWSER = "chrome.exe"
const KIOSK_PROFILE_DIRECTORY = "C:\\Mise\\chrome"
const APP_PATH = "/"
const KIOSK_PRINTING_FLAG = "--kiosk-printing"

// Both shortcuts share the profile: Chrome remembers the chosen printer per profile, so the
// "Elegir impresora" shortcut only changes the printer when it opens the same profile.
function shortcutArguments(origin: string, extraFlags: readonly string[]): string {
  return [
    KIOSK_BROWSER,
    `--user-data-dir="${KIOSK_PROFILE_DIRECTORY}"`,
    ...extraFlags,
    `--app=${origin}${APP_PATH}`,
  ].join(" ")
}

// The shortcut target that opens Mise at this origin with silent printing.
export function kioskShortcutTarget(origin: string): string {
  return shortcutArguments(origin, [KIOSK_PRINTING_FLAG])
}

// Without the kiosk flag, Chrome shows its print dialog so the owner can pick the printer.
export function printerChoiceShortcutTarget(origin: string): string {
  return shortcutArguments(origin, [])
}
