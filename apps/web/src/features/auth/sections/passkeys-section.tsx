import { useState } from "react"
import { toast } from "sonner"
import { describeDevice, RenameDialog, useDeviceIdentity } from "@/features/shared"
import { PasskeyTable } from "../components/passkeys/passkey-table"
import { PasskeysCard } from "../components/passkeys/passkeys-card"
import { RevokePasskeyDialog } from "../components/passkeys/revoke-passkey-dialog"
import { SECURITY_COPY } from "../constants/security-copy"
import { passkeyNameOf } from "../helpers/passkey-labels"
import { useAddPasskey } from "../queries/account-mutations"
import {
  useDeletePasskey,
  useLocalPasskeyId,
  usePasskeys,
  useRenamePasskey,
} from "../queries/passkey-queries"
import type { PasskeySummary } from "../types/passkey-summary"

const LAST_PASSKEY_COUNT = 1

// The owner's passkeys on every device: add one here, rename one, revoke one.
export function PasskeysSection() {
  const passkeys = usePasskeys()
  const localPasskeyId = useLocalPasskeyId()
  const identity = useDeviceIdentity()
  const addPasskey = useAddPasskey()
  const renamePasskey = useRenamePasskey()
  const deletePasskey = useDeletePasskey()
  const [renaming, setRenaming] = useState<PasskeySummary | null>(null)
  const [revoking, setRevoking] = useState<PasskeySummary | null>(null)
  const isLastPasskey = passkeys.data?.length === LAST_PASSKEY_COUNT

  const add = async () => {
    const result = await addPasskey.mutateAsync(describeDevice(identity))
    if (result.ok) {
      toast.success(SECURITY_COPY.passkeys.added)
      return
    }
    toast.error(SECURITY_COPY.passkeys.addFailed)
  }

  const rename = (name: string) => {
    if (renaming === null) {
      return
    }
    renamePasskey.mutate(
      { id: renaming.id, name },
      {
        onSuccess: () => {
          setRenaming(null)
          toast.success(SECURITY_COPY.renameDialog.saved)
        },
        onError: () => toast.error(SECURITY_COPY.renameDialog.failed),
      },
    )
  }

  const revoke = () => {
    if (revoking === null) {
      return
    }
    deletePasskey.mutate(
      { id: revoking.id, confirmLastPasskey: isLastPasskey },
      {
        onSuccess: () => {
          setRevoking(null)
          toast.success(SECURITY_COPY.revokeDialog.revoked)
        },
        onError: () => toast.error(SECURITY_COPY.revokeDialog.failed),
      },
    )
  }

  return (
    <>
      <PasskeysCard
        passkeys={passkeys.data}
        loadFailed={passkeys.isError}
        adding={addPasskey.isPending}
        onAdd={() => void add()}
        onRetry={() => void passkeys.refetch()}
      >
        <PasskeyTable
          passkeys={passkeys.data ?? []}
          localPasskeyId={localPasskeyId}
          onRename={setRenaming}
          onRevoke={setRevoking}
        />
      </PasskeysCard>
      <RenameDialog
        copy={SECURITY_COPY.renameDialog}
        currentName={renaming === null ? null : passkeyNameOf(renaming)}
        saving={renamePasskey.isPending}
        onSave={rename}
        onCancel={() => setRenaming(null)}
      />
      <RevokePasskeyDialog
        passkeyName={revoking === null ? null : passkeyNameOf(revoking)}
        isLastPasskey={isLastPasskey}
        revoking={deletePasskey.isPending}
        onConfirm={revoke}
        onCancel={() => setRevoking(null)}
      />
    </>
  )
}
