import { SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"

export const SYNC_FEATURE_COPY = {
  deviceRegistration: {
    title: "Registra este dispositivo",
    description:
      "Ponle un nombre para reconocerlo. Recibe una letra propia para sus folios, por ejemplo A-001.",
    label: "Nombre del dispositivo",
    defaultLabel: "Mostrador",
    submit: "Guardar",
    saving: "Guardando…",
    invalidLabel: `Escribe un nombre de hasta ${SHORT_TEXT_MAX_LENGTH} caracteres.`,
    failed: "No se pudo registrar el dispositivo. Revisa la conexión e inténtalo otra vez.",
    codesExhausted:
      "Ya no quedan letras libres para dispositivos. Desactiva uno en Ajustes para registrar este.",
  },
  tickets: {
    quantity: (quantity: number, label: string) => `${quantity}× ${label}`,
    itemSeparator: ", ",
  },
} as const
