import { createInMemoryStores } from "./support/in-memory-stores"
import { describeOfflineStoresContract } from "./support/offline-stores-contract"

// The fake other tests use behaves like the Dexie stores.
describeOfflineStoresContract("in-memory", () => createInMemoryStores())
