// ADR 0001, "Windows setup": a dedicated profile, or --kiosk-printing is ignored while another
// Chrome window of the same profile is open.
const KIOSK_BROWSER = "chrome.exe"
const KIOSK_PROFILE_DIRECTORY = "C:\\Mise\\chrome"
const APP_PATH = "/"

// The shortcut target that opens Mise at this origin with silent printing.
export function kioskShortcutTarget(origin: string): string {
  return [
    KIOSK_BROWSER,
    `--user-data-dir="${KIOSK_PROFILE_DIRECTORY}"`,
    "--kiosk-printing",
    `--app=${origin}${APP_PATH}`,
  ].join(" ")
}
