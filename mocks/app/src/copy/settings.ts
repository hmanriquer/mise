/** es-MX copy for /ajustes. Production: features/settings/constants/copy.ts (printer part in features/printing). */
export const SETTINGS_COPY = {
  title: "Ajustes",
  tabs: {
    business: "Negocio y tickets",
    printer: "Impresora",
    devices: "Dispositivos",
    security: "Seguridad",
  },
  business: {
    title: "Negocio",
    description:
      "Nombre, lema y textos del ticket de cliente. El cambio sale en el siguiente ticket impreso.",
    name: "Nombre del negocio",
    tagline: "Lema",
  },
  tickets: {
    header: "Encabezado",
    headerHint: "Debajo del lema. Opcional.",
    footer: "Pie",
    footerHint: "Antes de la leyenda fiscal. Opcional.",
    printCustomer: "Imprimir ticket de cliente en Mostrador",
    printCustomerHint:
      "Sale después de la comanda. DiDi Food siempre imprime solo la comanda.",
    save: "Guardar cambios",
  },
  preview: {
    title: "Vista previa · 58 mm",
    customer: "Ticket de cliente",
    kitchen: "Comanda",
  },
  printer: {
    title: "Impresora de este dispositivo",
    description: "Cada dispositivo guarda su propia impresora.",
    status: "Estado",
    ready: "Lista",
    notPaired: "Sin vincular",
    adapter: "Cómo imprime",
    adapters: {
      kiosk: "Impresión directa del navegador (Windows)",
      webUsb: "USB directo · WebUSB (Android)",
    },
    detectedWindows:
      "Detectamos Windows. Cámbialo solo si la prueba no imprime.",
    detectedAndroid:
      "Detectamos Android. Cámbialo solo si la prueba no imprime.",
    windowsPrinter: "POS58 · impresora predeterminada de Windows",
    windowsPrinterHint: "Último ticket sin diálogo: hoy, 21:14",
    connect: "Conectar impresora",
    connectHint:
      "Toca y elige la POS58 en la lista que abre Chrome. Solo se hace una vez.",
    reconnect: "Reconectar",
    test: "Imprimir prueba",
    stepsWindowsTitle: "Pasos en Windows",
    stepsWindows: [
      "Instala el controlador de la POS58 y márcala como impresora predeterminada. Apaga «Permitir que Windows administre mi impresora predeterminada».",
      "Abre Mise siempre con el acceso directo de impresión directa:",
      "La primera vez, imprime una prueba a mano desde ese perfil: márgenes Ninguno, escala 100 %, sin encabezados ni pies.",
    ],
    shortcut:
      'chrome.exe --user-data-dir="C:\\Mise\\chrome" --kiosk-printing --app=https://…',
    copyShortcut: "Copiar",
    stepsAndroidTitle: "Pasos en la tablet Android",
    stepsAndroid: [
      "Conecta la impresora con un adaptador USB OTG. La impresora usa su propio cargador.",
      "Abre Mise en Chrome (la app instalada desde Chrome también sirve).",
      "Toca «Conectar impresora» y elige la POS58. Mise la recuerda: si desconectas el cable, se vuelve a enlazar sola o te pide «Reconectar».",
    ],
    guide: "Ver la guía completa",
  },
  devices: {
    thisDevice: "Este dispositivo",
    thisDeviceDescription: "El código va al inicio de cada folio (A-042).",
    label: "Nombre",
    code: "Código",
    lastSync: "Última sincronización",
    saveLabel: "Guardar nombre",
    listTitle: "Dispositivos",
    listDescription:
      "Un dispositivo desactivado ya no sincroniza. Lo que tenga en cola se queda guardado en él.",
    current: "Este dispositivo",
    rename: "Renombrar",
    revoke: "Desactivar",
    revokedBadge: "Desactivado",
    lastSyncShort: (value: string) => `Última sincronización: ${value}`,
    revokeDialogTitle: (code: string) => `¿Desactivar el dispositivo ${code}?`,
    revokeDialogBody:
      "Su siguiente sincronización fallará con «Este dispositivo fue desactivado». Sus ventas en cola no se pierden: se quedan en ese dispositivo hasta que lo registres otra vez.",
  },
  security: {
    passkeysTitle: "Passkeys",
    passkeysDescription:
      "Entras con la huella, la cara o el PIN de cada dispositivo.",
    addPasskey: "Agregar passkey en este dispositivo",
    name: "Nombre",
    created: "Creada",
    kind: "Tipo",
    current: "Este dispositivo",
    rename: "Renombrar",
    revoke: "Revocar",
    lastPasskeyWarning:
      "Es tu última passkey. Solo podrás entrar con tu contraseña.",
    passwordTitle: "Contraseña de recuperación",
    passwordDescription:
      "Para entrar cuando no tengas una passkey a la mano. Al cambiarla se cierran las demás sesiones.",
    currentPassword: "Contraseña actual",
    newPassword: "Nueva contraseña",
    newPasswordHint: "Al menos 12 caracteres.",
    confirmPassword: "Repite la nueva contraseña",
    changePassword: "Cambiar contraseña",
    sessionsTitle: "Sesiones",
    sessionsDescription:
      "Tendrás que volver a entrar en la PC y en la tablet. Las ventas en cola no se pierden.",
    closeAll: "Cerrar todas las sesiones",
  },
} as const
