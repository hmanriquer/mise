import { Logout03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDestructiveDialog, DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { SECURITY_COPY } from "../constants/security-copy"
import { useRevokeAllSessions } from "../queries/security-mutations"

const COPY = SECURITY_COPY.sessions

// «Cerrar todas las sesiones»: every device, this one too, signs in again.
export function SessionsCard() {
  const revokeAll = useRevokeAllSessions()
  const [confirming, setConfirming] = useState(false)

  const confirm = () => revokeAll.mutate(undefined, { onError: () => toast.error(COPY.failed) })

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button
          variant="outline"
          className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
          onClick={() => setConfirming(true)}
        >
          <HugeiconsIcon icon={Logout03Icon} strokeWidth={2} data-icon="inline-start" />
          {COPY.closeAll}
        </Button>
      </CardFooter>
      <ConfirmDestructiveDialog
        open={confirming}
        title={COPY.dialogTitle}
        description={COPY.dialogDescription}
        confirmLabel={COPY.confirm}
        cancelLabel={COPY.cancel}
        pending={revokeAll.isPending}
        onConfirm={confirm}
        onCancel={() => setConfirming(false)}
      />
    </Card>
  )
}
