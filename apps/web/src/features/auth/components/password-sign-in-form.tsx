import { FingerPrintIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useForm } from "@tanstack/react-form"
import { Button } from "@workspace/ui/components/button"
import { FieldGroup } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { AUTH_COPY } from "../constants/copy"
import { usePasswordSignIn } from "../queries/sign-in-mutations"
import { usePasskeyAutofill } from "../queries/use-passkey-autofill"
import { type PasswordCredentials, passwordCredentialsSchema } from "../types/password-credentials"
import { CredentialInputField } from "./credential-input-field"
import { SignInFailureAlert } from "./sign-in-failure-alert"

const EMPTY_CREDENTIALS: PasswordCredentials = { email: "", password: "" }
// "webauthn" lets the browser offer this device's passkeys right in the email field.
const EMAIL_AUTOCOMPLETE = "username webauthn"
const PASSWORD_AUTOCOMPLETE = "current-password"

interface PasswordSignInFormProps {
  onUsePasskey: () => void
}

export function PasswordSignInForm({ onUsePasskey }: PasswordSignInFormProps) {
  const signIn = usePasswordSignIn()
  usePasskeyAutofill()
  const form = useForm({
    defaultValues: EMPTY_CREDENTIALS,
    validators: { onSubmit: passwordCredentialsSchema },
    onSubmit: async ({ value }) => {
      await signIn.mutateAsync(value)
    },
  })

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="email">
          {(field) => (
            <CredentialInputField
              id={field.name}
              label={AUTH_COPY.password.email}
              type="email"
              autoComplete={EMAIL_AUTOCOMPLETE}
              value={field.state.value}
              errors={field.state.meta.errors}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <CredentialInputField
              id={field.name}
              label={AUTH_COPY.password.password}
              type="password"
              autoComplete={PASSWORD_AUTOCOMPLETE}
              value={field.state.value}
              errors={field.state.meta.errors}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      </FieldGroup>
      <SignInFailureAlert result={signIn.data} />
      <Button type="submit" className="min-h-11 w-full" disabled={signIn.isPending}>
        {signIn.isPending ? (
          <Spinner aria-label={AUTH_COPY.signingIn} data-icon="inline-start" />
        ) : null}
        {AUTH_COPY.password.submit}
      </Button>
      <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={onUsePasskey}>
        <HugeiconsIcon icon={FingerPrintIcon} strokeWidth={2} data-icon="inline-start" />
        {AUTH_COPY.passkey.signIn}
      </Button>
    </form>
  )
}
