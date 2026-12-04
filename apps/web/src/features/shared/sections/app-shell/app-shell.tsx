import { useShellLayout } from "../../providers/shell-layout-provider"
import { SHELL_LAYOUT } from "../../types/shell-layout"
import { PcShell } from "./pc-shell"
import { TabletShell } from "./tablet-shell"
import type { AppShellProps } from "./types"

export function AppShell(props: AppShellProps) {
  const layout = useShellLayout()
  return layout === SHELL_LAYOUT.tablet ? <TabletShell {...props} /> : <PcShell {...props} />
}
