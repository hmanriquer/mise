import { type SyntheticEvent, useState } from "react"
import {
  HTML_TICKET_PAPER_WIDTH_MM,
  HTML_TICKET_PRINTABLE_WIDTH_MM,
} from "../../constants/html-ticket"

// Before the document loads; replaced by its real height.
const INITIAL_HEIGHT_PX = 0

function documentHeightOf(event: SyntheticEvent<HTMLIFrameElement>): number {
  return event.currentTarget.contentDocument?.documentElement.scrollHeight ?? INITIAL_HEIGHT_PX
}

interface TicketPaperProps {
  // The exact 58 mm HTML the Windows PC prints (toHtml58mm).
  html: string
  title: string
}

// The ticket on a strip of paper: the printed HTML itself, in a frame as tall as the ticket.
export function TicketPaper({ html, title }: TicketPaperProps) {
  const [heightPx, setHeightPx] = useState(INITIAL_HEIGHT_PX)

  return (
    <div
      className="flex justify-center rounded-lg bg-white py-3 shadow-sm ring-1 ring-border"
      style={{ width: `${HTML_TICKET_PAPER_WIDTH_MM}mm` }}
    >
      <iframe
        title={title}
        srcDoc={html}
        className="border-0"
        style={{ width: `${HTML_TICKET_PRINTABLE_WIDTH_MM}mm`, height: heightPx }}
        onLoad={(event) => setHeightPx(documentHeightOf(event))}
      />
    </div>
  )
}
