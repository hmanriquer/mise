import type { passkeyClient } from "@better-auth/passkey/client"
import type { AuthClient } from "better-auth/client"

// Type-only, so importing the auth feature never loads Better Auth; the app root builds the
// concrete client and injects it.
export type MiseAuthClient = AuthClient<{ plugins: [ReturnType<typeof passkeyClient>] }>
