import { PRINTER_PHASE, type PrinterPhase } from "@/features/shared"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../types/printer-config"
import { SETUP_SHORTCUT, type SetupShortcut, type SetupStep } from "../types/setup-shortcut"
import { TICKET_KIND, type TicketKind } from "../types/ticket-document"

// A page cannot list Windows printers for print(), so the hint names the shortcut that shows
// Chrome's dialog, where the printer is chosen (ADR 0001).
const KIOSK_SILENT_HINT =
  "Imprime sin diálogo cuando abres Mise con el acceso directo de impresión directa. El navegador no deja elegir la impresora desde aquí: para cambiarla, cierra Mise, ábrelo con el acceso directo «Elegir impresora» y toca «Imprimir prueba»."
const USB_PAIRED_HINT = "Lista. Para usar otra impresora, conéctala y toca «Cambiar impresora»."

// Ajustes → Impresora (#12) and the 58 mm preview Ajustes shares with Negocio y tickets (#19).
export const PRINTER_SETUP_COPY = {
  title: "Impresora de este dispositivo",
  description: "Cada dispositivo guarda su propia impresora.",
  adapter: "Cómo imprime",
  adapters: {
    [PRINTER_ADAPTER.kioskBrowserPrint]: "Impresión directa del navegador (Windows)",
    [PRINTER_ADAPTER.webUsb]: "USB directo · WebUSB (Android)",
  } satisfies Record<PrinterAdapter, string>,
  detected: {
    [PRINTER_ADAPTER.kioskBrowserPrint]:
      "Detectamos Windows. Cámbialo solo si la prueba no imprime.",
    [PRINTER_ADAPTER.webUsb]: "Detectamos Android. Cámbialo solo si la prueba no imprime.",
  } satisfies Record<PrinterAdapter, string>,
  badge: {
    [PRINTER_PHASE.ready]: "Lista",
    [PRINTER_PHASE.unavailable]: "Sin vincular",
    [PRINTER_PHASE.needsReconnect]: "Reconectar",
    [PRINTER_PHASE.printDialogShown]: "Con diálogo",
  } satisfies Record<PrinterPhase, string>,
  kiosk: {
    title: "Impresión directa · la impresora que elegiste en Chrome",
    hint: {
      [PRINTER_PHASE.ready]: KIOSK_SILENT_HINT,
      [PRINTER_PHASE.unavailable]: KIOSK_SILENT_HINT,
      [PRINTER_PHASE.needsReconnect]:
        "El último ticket no salió. Revisa la impresora y prueba otra vez.",
      [PRINTER_PHASE.printDialogShown]:
        "Se abrió el diálogo de impresión: elige ahí la impresora. Después cierra Mise y ábrelo con el acceso directo de impresión directa.",
    } satisfies Record<PrinterPhase, string>,
  },
  usb: {
    title: {
      [PRINTER_PHASE.ready]: "POS58 vinculada por USB",
      [PRINTER_PHASE.unavailable]: "Sin vincular",
      [PRINTER_PHASE.needsReconnect]: "Impresora desconectada",
      [PRINTER_PHASE.printDialogShown]: "POS58 vinculada por USB",
    } satisfies Record<PrinterPhase, string>,
    hint: {
      [PRINTER_PHASE.ready]: USB_PAIRED_HINT,
      [PRINTER_PHASE.unavailable]:
        "Toca y elige la POS58 en la lista que abre Chrome. Solo se hace una vez.",
      [PRINTER_PHASE.needsReconnect]: "Revisa el cable y toca «Reconectar».",
      [PRINTER_PHASE.printDialogShown]: USB_PAIRED_HINT,
    } satisfies Record<PrinterPhase, string>,
    unsupportedTitle: "Este navegador no tiene USB directo",
    unsupported:
      "Abre Mise en Chrome en la tablet Android. Aquí solo se imprime con el diálogo del navegador.",
  },
  connect: "Conectar impresora",
  reconnect: "Reconectar",
  change: "Cambiar impresora",
  test: "Imprimir prueba",
  testPrinted: "Se mandó el ticket de prueba",
  steps: {
    [PRINTER_ADAPTER.kioskBrowserPrint]: {
      title: "Pasos en Windows",
      items: [
        { text: "Conecta la impresora e instala su controlador en Windows." },
        {
          text: "Abre Mise siempre con el acceso directo de impresión directa:",
          shortcut: SETUP_SHORTCUT.kioskPrinting,
        },
        {
          text: "Para elegir o cambiar la impresora, cierra Mise y ábrelo con el acceso directo «Elegir impresora»:",
          shortcut: SETUP_SHORTCUT.printerChoice,
        },
        {
          text: "Toca «Imprimir prueba». En el diálogo elige la impresora, márgenes Ninguno, escala 100 % y sin encabezados ni pies. Imprime, cierra esa ventana y vuelve a abrir Mise con el acceso directo de impresión directa.",
        },
      ],
    },
    [PRINTER_ADAPTER.webUsb]: {
      title: "Pasos en la tablet Android",
      items: [
        {
          text: "Conecta la impresora con un adaptador USB OTG. La impresora usa su propio cargador.",
        },
        { text: "Abre Mise en Chrome (la app instalada desde Chrome también sirve)." },
        {
          text: "Toca «Conectar impresora» y elige la POS58. Mise la recuerda: si desconectas el cable, se vuelve a enlazar sola o te pide «Reconectar». Para usar otra impresora, conéctala y toca «Cambiar impresora».",
        },
      ],
    },
  } satisfies Record<PrinterAdapter, { title: string; items: readonly SetupStep[] }>,
  shortcuts: {
    [SETUP_SHORTCUT.kioskPrinting]: {
      label: "Acceso directo de impresión directa",
      copy: "Copiar acceso directo de impresión directa",
    },
    [SETUP_SHORTCUT.printerChoice]: {
      label: "Acceso directo «Elegir impresora»",
      copy: "Copiar acceso directo «Elegir impresora»",
    },
  } satisfies Record<SetupShortcut, { label: string; copy: string }>,
  copyShortcut: "Copiar",
  shortcutCopied: "Acceso directo copiado",
  preview: {
    title: "Vista previa · 58 mm",
    kindLabel: "Ticket de la vista previa",
    kinds: {
      [TICKET_KIND.customer]: "Ticket de cliente",
      [TICKET_KIND.kitchen]: "Comanda",
    } satisfies Record<TicketKind, string>,
    frameTitle: {
      [TICKET_KIND.customer]: "Vista previa del ticket de cliente",
      [TICKET_KIND.kitchen]: "Vista previa de la comanda",
    } satisfies Record<TicketKind, string>,
  },
} as const
