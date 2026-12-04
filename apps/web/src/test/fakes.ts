import { vi } from "vitest"
import {
  type AuthGateway,
  createLocalDeviceAuthMemory,
  type DeviceAuthMemory,
  type OwnerProfile,
  type SessionCheck,
} from "@/features/auth"
import type { Clock, NetworkStatusSource } from "@/features/shared"

const OK = { ok: true } as const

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
    addPasskey: vi.fn(async () => OK),
    signOut: vi.fn(async () => undefined),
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
