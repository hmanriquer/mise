import { SIGN_IN_FAILURE, type SignInFailure } from "../types/auth-gateway"

export const AUTH_COPY = {
  login: {
    title: "Entrar",
    passwordTitle: "Entrar con contraseña",
    description: "Inicia sesión con la cuenta del dueño. No hay registro.",
    footnote: "Mise necesita conexión a internet solo para entrar. Después puedes vender sin red.",
  },
  passkey: {
    signIn: "Entrar con passkey",
    hint: "Usa tu huella o el PIN de este dispositivo",
    usePassword: "Usar contraseña",
  },
  password: {
    email: "Correo",
    password: "Contraseña",
    submit: "Entrar",
    invalidEmail: "Escribe un correo válido.",
    missingPassword: "Escribe tu contraseña.",
  },
  errorTitle: "No pudiste entrar",
  signingIn: "Entrando…",
  registerPasskey: {
    title: "Registra una passkey en este dispositivo",
    description:
      "La próxima vez entra con tu huella o el PIN de este dispositivo, sin escribir la contraseña.",
    register: "Registrar",
    notNow: "Ahora no",
    registering: "Registrando…",
    registered: "Passkey registrada en este dispositivo",
    failed: "No se pudo registrar la passkey. Inténtalo otra vez desde Ajustes.",
  },
  account: {
    menuLabel: "Cuenta",
    signOut: "Cerrar sesión",
    fallbackInitial: "M",
  },
  sessionExpired: {
    title: "Inicia sesión para sincronizar",
    description: "Puedes seguir vendiendo. Las ventas se sincronizan cuando vuelvas a entrar.",
    action: "Entrar",
  },
} as const

export const SIGN_IN_FAILURE_COPY: Record<SignInFailure, string> = {
  [SIGN_IN_FAILURE.passkeyFailed]: "No se pudo verificar tu passkey",
  [SIGN_IN_FAILURE.noPasskey]:
    "Este dispositivo no tiene passkey. Entra con tu contraseña y registra una en Ajustes.",
  [SIGN_IN_FAILURE.invalidCredentials]: "Correo o contraseña incorrectos",
  [SIGN_IN_FAILURE.rateLimited]: "Demasiados intentos, espera unos minutos",
  [SIGN_IN_FAILURE.unreachable]: "Sin conexión. Mise necesita internet para entrar.",
}
