import { BUSINESS_PROFILE } from "@/lib/data-v2"
import { cn } from "@/lib/utils"

/**
 * 58 mm paper preview. Mirrors production's ticket builders (TICKET_CHARS_PER_LINE = 32,
 * large text = double width, 16 per line). Production renders this with toHtml58mm(doc);
 * the mock only imitates it.
 */
const CHARS = 32
const SEPARATOR = "-".repeat(CHARS)

type Line = { text: string; large?: boolean; bold?: boolean; center?: boolean }

function pair(label: string, value: string, bold = false): Line {
  const gap = Math.max(1, CHARS - label.length - value.length)
  return { text: label + " ".repeat(gap) + value, bold }
}

function customerLines(footer: string): Line[] {
  return [
    { text: BUSINESS_PROFILE.name, large: true, bold: true, center: true },
    { text: BUSINESS_PROFILE.tagline, center: true },
    { text: BUSINESS_PROFILE.header, center: true },
    { text: SEPARATOR },
    { text: "Folio: A-042", bold: true },
    { text: "Fecha: 20/11/2026 21:14" },
    { text: "Canal: Mostrador" },
    { text: "Cliente: Mariana" },
    { text: SEPARATOR },
    pair("1 x Banderilla", "$40.00"),
    { text: "  Sencilla · Queso" },
    pair("1 x Papas a la francesa", "$45.00"),
    { text: SEPARATOR },
    pair("TOTAL", "$85.00", true),
    { text: "Pago: Efectivo" },
    pair("Recibido", "$100.00"),
    pair("Cambio", "$15.00"),
    { text: SEPARATOR },
    { text: footer, center: true },
    { text: "Este ticket no es un comprobante fiscal", center: true },
  ]
}

function kitchenLines(): Line[] {
  return [
    { text: "COMANDA", bold: true, center: true },
    { text: "A-042", large: true, bold: true, center: true },
    { text: "MOSTRADOR", large: true, center: true },
    { text: "Cliente: Mariana" },
    { text: "Hora: 21:14" },
    { text: SEPARATOR },
    { text: "1 x Banderilla", large: true, bold: true },
    { text: "  Sencilla · Queso" },
    { text: "1 x Papas a la francesa", large: true, bold: true },
    { text: SEPARATOR },
    { text: "Nota: Una sin chile" },
  ]
}

export function TicketPreview({
  kind,
  footer = BUSINESS_PROFILE.footer,
  className,
}: {
  kind: "customer" | "kitchen"
  footer?: string
  className?: string
}) {
  const lines = kind === "customer" ? customerLines(footer) : kitchenLines()
  return (
    <div
      role="img"
      aria-label={
        kind === "customer"
          ? "Vista previa del ticket de cliente"
          : "Vista previa de la comanda"
      }
      className={cn(
        "mx-auto w-fit rounded-md bg-white px-3 py-4 font-mono text-[11px] leading-[1.35] text-neutral-900 shadow-sm ring-1 ring-foreground/10",
        className
      )}
    >
      <div style={{ width: `${CHARS}ch` }}>
        {lines.map((line, index) => (
          <p
            key={index}
            className={cn(
              "break-words whitespace-pre-wrap",
              line.large && "text-[22px] leading-tight",
              line.bold && "font-bold",
              line.center && "text-center"
            )}
          >
            {line.text}
          </p>
        ))}
      </div>
    </div>
  )
}
