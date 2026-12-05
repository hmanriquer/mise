const TEXT_ENTRY_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"])
const OVERLAY_SELECTOR = '[role="dialog"], [role="alertdialog"]'

// A key typed into a note belongs to the note, and one pressed in an open dialog belongs to
// that dialog, not to the screen behind it.
export function acceptsShortcut(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return true
  }
  const isTyping = target.isContentEditable || TEXT_ENTRY_TAGS.has(target.tagName)
  return !isTyping && target.closest(OVERLAY_SELECTOR) === null
}
