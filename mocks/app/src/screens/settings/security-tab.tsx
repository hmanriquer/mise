import { HugeiconsIcon } from "@hugeicons/react"
import { FingerPrintIcon, Logout03Icon } from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SETTINGS_COPY } from "@/copy/settings"
import { PASSKEYS } from "@/lib/data-v2"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = SETTINGS_COPY.security

function PasskeysCard({ tablet }: { tablet: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.passkeysTitle}</CardTitle>
        <CardDescription>{COPY.passkeysDescription}</CardDescription>
        <CardAction>
          <Button className="min-h-11">
            <HugeiconsIcon
              icon={FingerPrintIcon}
              strokeWidth={2}
              data-icon="inline-start"
            />
            {COPY.addPasskey}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{COPY.name}</TableHead>
              <TableHead>{COPY.kind}</TableHead>
              <TableHead>{COPY.created}</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">{COPY.revoke}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PASSKEYS.map((passkey, index) => {
              const current = tablet ? index === 1 : index === 0
              return (
                <TableRow key={passkey.name} className="h-14">
                  <TableCell className="font-medium">
                    <span className="flex items-center gap-2">
                      {passkey.name}
                      {current ? (
                        <Badge variant="secondary">{COPY.current}</Badge>
                      ) : null}
                    </span>
                  </TableCell>
                  <TableCell>{passkey.kind}</TableCell>
                  <TableCell>{passkey.created}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" className="min-h-11">
                        {COPY.rename}
                      </Button>
                      <Button
                        variant="outline"
                        className={`min-h-11 ${DESTRUCTIVE_OUTLINE}`}
                      >
                        {COPY.revoke}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function PasswordCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.passwordTitle}</CardTitle>
        <CardDescription>{COPY.passwordDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="current-password">
              {COPY.currentPassword}
            </FieldLabel>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              className="min-h-11"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="new-password">{COPY.newPassword}</FieldLabel>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                className="min-h-11"
              />
              <FieldDescription>{COPY.newPasswordHint}</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">
                {COPY.confirmPassword}
              </FieldLabel>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                className="min-h-11"
              />
            </Field>
          </div>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end border-t">
        <Button variant="outline" className="min-h-11">
          {COPY.changePassword}
        </Button>
      </CardFooter>
    </Card>
  )
}

function SessionsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.sessionsTitle}</CardTitle>
        <CardDescription>{COPY.sessionsDescription}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="outline" className={`min-h-11 ${DESTRUCTIVE_OUTLINE}`}>
          <HugeiconsIcon
            icon={Logout03Icon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {COPY.closeAll}
        </Button>
      </CardFooter>
    </Card>
  )
}

export function SecurityTab({ tablet }: { tablet: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <PasskeysCard tablet={tablet} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <PasswordCard />
        <SessionsCard />
      </div>
    </div>
  )
}
