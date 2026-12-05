import { useNavigate } from "@tanstack/react-router"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { ROUTES } from "@/features/shared"
import { LoginBrand } from "../components/login-brand"
import { PasskeySignInPanel } from "../components/passkey-sign-in-panel"
import { PasswordSignInForm } from "../components/password-sign-in-form"
import { AUTH_COPY } from "../constants/copy"
import { LOGIN_MODE, type LoginMode, PASSWORD_MODE_FLAG } from "../types/login-search"

export function LoginSection({ mode }: { mode: LoginMode }) {
  const navigate = useNavigate()
  const showPassword = () =>
    navigate({ to: ROUTES.login, search: { password: PASSWORD_MODE_FLAG } })
  const showPasskey = () => navigate({ to: ROUTES.login, search: {} })
  const passwordMode = mode === LOGIN_MODE.password

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-6 py-10">
      <main className="flex w-full max-w-sm flex-col items-center gap-8">
        <LoginBrand />
        <Card className="w-full">
          <CardHeader>
            <CardTitle>
              {passwordMode ? AUTH_COPY.login.passwordTitle : AUTH_COPY.login.title}
            </CardTitle>
            <CardDescription>{AUTH_COPY.login.description}</CardDescription>
          </CardHeader>
          <CardContent>
            {passwordMode ? (
              <PasswordSignInForm onUsePasskey={showPasskey} />
            ) : (
              <PasskeySignInPanel onUsePassword={showPassword} />
            )}
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground">{AUTH_COPY.login.footnote}</p>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
