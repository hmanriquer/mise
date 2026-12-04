import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { useState } from "react"
import { z } from "zod"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import { sampleTicketHtml } from "../../helpers/sample-ticket"
import { TICKET_KIND, type TicketKind } from "../../types/ticket-document"
import type { TicketProfile } from "../../types/ticket-profile"
import { TicketPaper } from "./ticket-paper"

const COPY = PRINTER_SETUP_COPY.preview
const KINDS = Object.values(TICKET_KIND)
const ticketKindSchema = z.enum(TICKET_KIND)
const FLUSH_SPACING = 0

interface TicketPreviewCardProps {
  // The texts to preview: the saved profile, or the one being edited.
  profile: TicketProfile
  initialKind: TicketKind
}

// The sample sale through the real builders and the real 58 mm HTML renderer.
export function TicketPreviewCard({ profile, initialKind }: TicketPreviewCardProps) {
  const [kind, setKind] = useState(initialKind)

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ToggleGroup
          aria-label={COPY.kindLabel}
          variant="outline"
          spacing={FLUSH_SPACING}
          value={[kind]}
          onValueChange={(values) => {
            // Pressing the shown ticket again empties the group; it stays shown.
            const picked = ticketKindSchema.safeParse(values[0])
            if (picked.success) {
              setKind(picked.data)
            }
          }}
          className="w-full"
        >
          {KINDS.map((value) => (
            <ToggleGroupItem key={value} value={value} className="min-h-11 flex-1">
              {COPY.kinds[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex justify-center rounded-2xl bg-muted py-3">
          <TicketPaper html={sampleTicketHtml(kind, profile)} title={COPY.frameTitle[kind]} />
        </div>
      </CardContent>
    </Card>
  )
}
