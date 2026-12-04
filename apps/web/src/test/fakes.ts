import type { CatalogResponse } from "@workspace/contracts"
import { vi } from "vitest"
import {
  type AuthGateway,
  createLocalDeviceAuthMemory,
  type DeviceAuthMemory,
  type OwnerProfile,
  type SessionCheck,
} from "@/features/auth"
import type { CatalogDependencies } from "@/features/catalog"
import type { Clock, NetworkStatusSource } from "@/features/shared"

const OK = { ok: true } as const
export const FAKE_PASSKEY_ID = "passkey-added-here"

export function buildOwner(overrides: Partial<OwnerProfile> = {}): OwnerProfile {
  return { name: "Dueña Ejemplo", email: "correo@ejemplo.com", ...overrides }
}

export function authenticatedAs(owner: OwnerProfile): SessionCheck {
  return { state: "authenticated", owner }
}

// Each call gets its own spies; override any method per test.
export function createFakeAuthGateway(overrides: Partial<AuthGateway> = {}): AuthGateway {
  return {
    checkSession: vi.fn(async () => authenticatedAs(buildOwner())),
    signInWithPasskey: vi.fn(async () => OK),
    canAutofillPasskey: vi.fn(async () => false),
    signInWithPasskeyAutofill: vi.fn(async () => OK),
    signInWithPassword: vi.fn(async () => OK),
    addPasskey: vi.fn(async () => ({ ok: true, passkeyId: FAKE_PASSKEY_ID }) as const),
    signOut: vi.fn(async () => undefined),
    listPasskeys: vi.fn(async () => []),
    renamePasskey: vi.fn(async () => undefined),
    deletePasskey: vi.fn(async () => undefined),
    changePassword: vi.fn(async () => OK),
    ...overrides,
  }
}

export function createMemoryStorage(): Storage {
  const entries = new Map<string, string>()
  return {
    get length() {
      return entries.size
    },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => {
      entries.delete(key)
    },
    setItem: (key, value) => {
      entries.set(key, value)
    },
  }
}

export function createTestDeviceAuthMemory(): DeviceAuthMemory {
  return createLocalDeviceAuthMemory(createMemoryStorage())
}

export function createFakeNetwork(online: boolean): NetworkStatusSource {
  return { isOnline: () => online, subscribe: () => () => undefined }
}

export function fixedClock(epochMs: number): Clock {
  return { now: () => epochMs }
}

const STORED_CATALOG_ETAG = '"stored"'

// A device that already stored `catalog` and is offline, so selling reads only the snapshot.
export function createStoredCatalog(catalog: CatalogResponse | null): CatalogDependencies {
  const snapshot = catalog === null ? null : { etag: STORED_CATALOG_ETAG, catalog }
  return {
    store: { read: async () => snapshot, save: async () => undefined },
    gateway: {
      fetch: async () => {
        throw new Error("An offline device never fetches the catalog")
      },
    },
    network: createFakeNetwork(false),
  }
}
