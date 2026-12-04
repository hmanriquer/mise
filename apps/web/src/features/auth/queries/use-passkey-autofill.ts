import { useEffect } from "react"
import { useAuthDependencies } from "../providers/auth-provider"
import { usePasskeyAutofillSignIn } from "./sign-in-mutations"

// Starts conditional UI where the browser supports it: the email field then offers this
// device's passkeys. A failed or abandoned autofill stays silent; the form still works.
export function usePasskeyAutofill(): void {
  const { gateway } = useAuthDependencies()
  const { mutate } = usePasskeyAutofillSignIn()

  useEffect(() => {
    let mounted = true
    gateway.canAutofillPasskey().then((available) => {
      if (mounted && available) {
        mutate()
      }
    })
    return () => {
      mounted = false
    }
  }, [gateway, mutate])
}
