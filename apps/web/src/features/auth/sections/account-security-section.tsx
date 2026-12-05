import { PasswordChangeCard } from "../components/password-change-card"
import { SessionsCard } from "../components/sessions-card"
import { PasskeysSection } from "./passkeys-section"

// Ajustes → Seguridad (#19): passkeys, the recovery password and the owner's sessions.
export function AccountSecuritySection() {
  return (
    <div className="flex flex-col gap-4">
      <PasskeysSection />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <PasswordChangeCard />
        <SessionsCard />
      </div>
    </div>
  )
}
