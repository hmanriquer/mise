import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  DEVICES_PATH,
  deviceListResponseSchema,
  devicePath,
  deviceSummarySchema,
  revokeDevicePath,
} from "@workspace/contracts"
import { useApiClient, useDeviceIdentity } from "@/features/shared"
import { useRelabelLocalDevice } from "@/features/sync"
import { thisDeviceCodeOf } from "../helpers/device-display"

export const DEVICE_QUERY_KEYS = {
  list: ["settings", "devices"],
} as const

// Device management is online only: offline the list fails at once and says so.
const ALWAYS_RUN = "always"

export function useDevices() {
  const api = useApiClient()
  return useQuery({
    queryKey: DEVICE_QUERY_KEYS.list,
    queryFn: async ({ signal }) =>
      deviceListResponseSchema.parse(await api.get(DEVICES_PATH, { signal }).json()).devices,
    networkMode: ALWAYS_RUN,
  })
}

function useRefreshDevices() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: DEVICE_QUERY_KEYS.list })
}

interface DeviceRename {
  id: string
  label: string
}

export function useRenameDevice() {
  const api = useApiClient()
  const thisDeviceCode = thisDeviceCodeOf(useDeviceIdentity())
  const relabelLocalDevice = useRelabelLocalDevice()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async ({ id, label }: DeviceRename) => {
      const renamed = deviceSummarySchema.parse(
        await api.patch(devicePath(id), { json: { label } }).json(),
      )
      // This device also keeps its own label (shell footer, passkey names).
      if (renamed.code === thisDeviceCode) {
        await relabelLocalDevice(renamed.label)
      }
      return renamed
    },
    onSuccess: useRefreshDevices(),
  })
}

// The revoked device's next sync gets 403 device_revoked; its outbox stays on it.
export function useRevokeDevice() {
  const api = useApiClient()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (id: string) =>
      deviceSummarySchema.parse(await api.post(revokeDevicePath(id)).json()),
    onSuccess: useRefreshDevices(),
  })
}
