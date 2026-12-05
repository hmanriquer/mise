import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS, formatCalendarDate } from "@/features/shared"
import { SECURITY_COPY } from "../../constants/security-copy"
import { describePasskeyKind, passkeyNameOf } from "../../helpers/passkey-labels"
import type { PasskeySummary } from "../../types/passkey-summary"

const COPY = SECURITY_COPY.passkeys

interface PasskeyTableProps {
  passkeys: readonly PasskeySummary[]
  localPasskeyId: string | null
  onRename: (passkey: PasskeySummary) => void
  onRevoke: (passkey: PasskeySummary) => void
}

export function PasskeyTable({ passkeys, localPasskeyId, onRename, onRevoke }: PasskeyTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{COPY.name}</TableHead>
          <TableHead>{COPY.kind}</TableHead>
          <TableHead>{COPY.created}</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">{COPY.actions}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {passkeys.map((passkey) => {
          const name = passkeyNameOf(passkey)
          return (
            <TableRow key={passkey.id} className="h-14">
              <TableCell className="font-medium">
                <span className="flex items-center gap-2">
                  {name}
                  {passkey.id === localPasskeyId ? (
                    <Badge variant="secondary">{COPY.current}</Badge>
                  ) : null}
                </span>
              </TableCell>
              <TableCell>{describePasskeyKind(passkey.aaguid)}</TableCell>
              <TableCell>{formatCalendarDate(passkey.createdAt)}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    className="min-h-11"
                    aria-label={COPY.renameNamed(name)}
                    onClick={() => onRename(passkey)}
                  >
                    {COPY.rename}
                  </Button>
                  <Button
                    variant="outline"
                    className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
                    aria-label={COPY.revokeNamed(name)}
                    onClick={() => onRevoke(passkey)}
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
  )
}
