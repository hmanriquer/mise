import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { EXPORTS_COPY } from "../constants/copy"
import { useExportsDependencies } from "../providers/exports-provider"
import type { ExportRequest } from "../types/csv-export"

// Downloads the CSV through the API and hands it to the browser's downloads.
export function useCsvDownload() {
  const { gateway, saver } = useExportsDependencies()
  return useMutation({
    mutationFn: (request: ExportRequest) => gateway.download(request),
    onSuccess: (file) => saver.save(file),
    onError: () => {
      toast.error(EXPORTS_COPY.failed)
    },
  })
}
