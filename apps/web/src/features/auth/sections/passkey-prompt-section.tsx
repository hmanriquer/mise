import { useState } from "react"
import { toast } from "sonner"
import { DEVICE_PHASE, describeDevice, useDeviceIdentity } from "@/features/shared"
import { RegisterPasskeyDialog } from "../components/register-passkey-dialog"
import { AUTH_COPY } from "../constants/copy"
import { useAuthDependencies } from "../providers/auth-provider"
import { useAddPasskey } from "../queries/account-mutations"

// Shown when a signed-in device has no passkey yet: after a password sign-in, and on the
// first run after bootstrap. "Ahora no" holds until the next password sign-in.
export function PasskeyPromptSection() {
  const { memory } = useAuthDependencies()
  const identity = useDeviceIdentity()
  const addPasskey = useAddPasskey()
  const [open, setOpen] = useState(
    () => !memory.hasLocalPasskey() && !memory.isPasskeyPromptDismissed(),
  )

  const register = async () => {
    const result = await addPasskey.mutateAsync(describeDevice(identity))
    if (!result.ok) {
      toast.error(AUTH_COPY.registerPasskey.failed)
      return
    }
    toast.success(AUTH_COPY.registerPasskey.registered)
    setOpen(false)
  }

  const dismiss = () => {
    memory.dismissPasskeyPrompt()
    setOpen(false)
  }

  // The device label dialog goes first; the passkey is then named after the stored device.
  if (identity.phase !== DEVICE_PHASE.registered) {
    return null
  }

  return (
    <RegisterPasskeyDialog
      open={open}
      registering={addPasskey.isPending}
      onRegister={register}
      onDismiss={dismiss}
    />
  )
}
