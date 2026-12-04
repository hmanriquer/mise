import { createContext, useContext } from "react"
import { SHELL_LAYOUT, type ShellLayout } from "../types/shell-layout"

const ShellLayoutContext = createContext<ShellLayout>(SHELL_LAYOUT.pc)

export const ShellLayoutProvider = ShellLayoutContext

export function useShellLayout(): ShellLayout {
  return useContext(ShellLayoutContext)
}
