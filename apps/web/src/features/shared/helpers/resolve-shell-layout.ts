import { SHELL_LAYOUT, type ShellLayout } from "../types/shell-layout"

interface ShellLayoutSignals {
  override: ShellLayout | undefined
  touchFirst: boolean
}

// The tablet is 1280 px wide, past the shadcn sidebar's 768 px mobile breakpoint, so width
// cannot tell it apart from the PC. A coarse primary pointer can: the Android tablet is
// touch-first and the Windows PC uses a mouse. `?shell=` overrides it on a device.
export function resolveShellLayout({ override, touchFirst }: ShellLayoutSignals): ShellLayout {
  if (override !== undefined) {
    return override
  }
  return touchFirst ? SHELL_LAYOUT.tablet : SHELL_LAYOUT.pc
}
