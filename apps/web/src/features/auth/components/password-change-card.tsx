import { useForm } from "@tanstack/react-form"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { FieldDescription, FieldGroup } from "@workspace/ui/components/field"
import { toast } from "sonner"
import { SECURITY_COPY } from "../constants/security-copy"
import { useChangePassword } from "../queries/security-mutations"
import { PASSWORD_CHANGE_FAILURE, type PasswordChangeFailure } from "../types/auth-gateway"
import { type PasswordChangeForm, passwordChangeFormSchema } from "../types/password-change"
import { CredentialInputField } from "./credential-input-field"

const COPY = SECURITY_COPY.password
const EMPTY_FORM: PasswordChangeForm = { currentPassword: "", newPassword: "", confirmPassword: "" }
const CURRENT_AUTOCOMPLETE = "current-password"
const NEW_AUTOCOMPLETE = "new-password"
const FIELD_IDS = {
  currentPassword: "current-password",
  newPassword: "new-password",
  confirmPassword: "confirm-password",
} as const

const FAILURE_COPY: Record<PasswordChangeFailure, string> = {
  [PASSWORD_CHANGE_FAILURE.wrongCurrentPassword]: COPY.wrongCurrent,
  [PASSWORD_CHANGE_FAILURE.failed]: COPY.failed,
}

// Needs the current password; the server then signs every other device out.
export function PasswordChangeCard() {
  const changePassword = useChangePassword()
  const form = useForm({
    defaultValues: EMPTY_FORM,
    validators: { onSubmit: passwordChangeFormSchema },
    onSubmit: async ({ value, formApi }) => {
      const result = await changePassword.mutateAsync(value)
      if (result.ok) {
        formApi.reset()
        toast.success(COPY.changed)
      }
    },
  })
  const failure = changePassword.data?.ok === false ? changePassword.data.failure : null

  return (
    <Card>
      <form
        className="flex flex-col gap-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardHeader>
          <CardTitle>{COPY.title}</CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-4">
            <form.Field name="currentPassword">
              {(field) => (
                <CredentialInputField
                  id={FIELD_IDS.currentPassword}
                  label={COPY.current}
                  type="password"
                  autoComplete={CURRENT_AUTOCOMPLETE}
                  value={field.state.value}
                  errors={field.state.meta.errors}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              )}
            </form.Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <form.Field name="newPassword">
                  {(field) => (
                    <CredentialInputField
                      id={FIELD_IDS.newPassword}
                      label={COPY.next}
                      type="password"
                      autoComplete={NEW_AUTOCOMPLETE}
                      value={field.state.value}
                      errors={field.state.meta.errors}
                      onChange={field.handleChange}
                      onBlur={field.handleBlur}
                    />
                  )}
                </form.Field>
                <FieldDescription>{COPY.nextHint}</FieldDescription>
              </div>
              <form.Field name="confirmPassword">
                {(field) => (
                  <CredentialInputField
                    id={FIELD_IDS.confirmPassword}
                    label={COPY.confirm}
                    type="password"
                    autoComplete={NEW_AUTOCOMPLETE}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                  />
                )}
              </form.Field>
            </div>
            {failure === null ? null : (
              <Alert variant="destructive">
                <AlertDescription>{FAILURE_COPY[failure]}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button
            type="submit"
            variant="outline"
            className="min-h-11"
            disabled={changePassword.isPending}
          >
            {COPY.submit}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
