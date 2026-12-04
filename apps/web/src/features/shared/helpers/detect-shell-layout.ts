import { type ShellLayout, shellLayoutSchema } from "../types/shell-layout"
import { resolveShellLayout } from "./resolve-shell-layout"

const SHELL_OVERRIDE_PARAM = "shell"
const SHELL_OVERRIDE_STORAGE_KEY = "mise.shell-layout"
const TOUCH_FIRST_QUERY = "(pointer: coarse)"

// A `?shell=pc|tablet` visit is remembered on the device, so later navigations keep it.
function readOverride(target: Window): ShellLayout | undefined {
  const fromUrl = new URLSearchParams(target.location.search).get(SHELL_OVERRIDE_PARAM)
  const parsedUrl = shellLayoutSchema.safeParse(fromUrl)
  if (parsedUrl.success) {
    target.localStorage.setItem(SHELL_OVERRIDE_STORAGE_KEY, parsedUrl.data)
    return parsedUrl.data
  }
  return shellLayoutSchema.safeParse(target.localStorage.getItem(SHELL_OVERRIDE_STORAGE_KEY)).data
}

export function detectShellLayout(target: Window): ShellLayout {
  return resolveShellLayout({
    override: readOverride(target),
    touchFirst: target.matchMedia(TOUCH_FIRST_QUERY).matches,
  })
}
