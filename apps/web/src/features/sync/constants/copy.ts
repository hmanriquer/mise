import { SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"

export const SYNC_FEATURE_COPY = {
  deviceRegistration: {
    title: "Registra este dispositivo",
    description:
      "Ponle un nombre para reconocerlo. Recibe una letra propia para sus folios, por ejemplo A-001.",
    label: "Nombre del dispositivo",
    defaultLabel: "Mostrador",
    submit: "Registrar como nuevo dispositivo",
    saving: "Guardando…",
    invalidLabel: `Escribe un nombre de hasta ${SHORT_TEXT_MAX_LENGTH} caracteres.`,
    failed: "No se pudo registrar el dispositivo. Revisa la conexión e inténtalo otra vez.",
    codesExhausted:
      "Ya no quedan letras libres para dispositivos. Desactiva uno en Ajustes para registrar este.",
    claim: {
      title: "¿Ya usabas Mise en este dispositivo?",
      description:
        "Si se borraron los datos del navegador, retoma su letra: los folios siguen después del último que tiene el servidor.",
      warning:
        "Hazlo solo si el otro dispositivo con esa letra ya no está en uso. Si los dos venden con la misma letra, se repiten folios.",
      use: (code: string, label: string) => `Usar como dispositivo ${code} · ${label}`,
      unavailable: "Ese dispositivo ya no está activo. Elige otro o registra este como nuevo.",
      or: "o",
    },
  },
  tickets: {
    quantity: (quantity: number, label: string) => `${quantity}× ${label}`,
    itemSeparator: ", ",
  },
} as const
