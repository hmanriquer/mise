import type { Dexie, Table } from "dexie"

// Rows are stored as written and parsed with zod on every read, so a row from an older
// version or a broken write can never reach the app typed as valid.
export interface KeyedRow {
  key: string
  value: unknown
}

export interface MiseDatabase {
  dexie: Dexie
  catalogSnapshot: Table<KeyedRow, string>
  outbox: Table<unknown, string>
  localOrders: Table<unknown, string>
  deviceState: Table<KeyedRow, string>
  // Filled by printer setup (#12).
  printerConfig: Table<KeyedRow, string>
}

const TABLE = {
  catalogSnapshot: "catalogSnapshot",
  outbox: "outbox",
  localOrders: "localOrders",
  deviceState: "deviceState",
  printerConfig: "printerConfig",
} as const

// Dexie's schema syntax: the primary key first, then the indexed fields. A change to it is a
// new version below, never an edit of an old one.
const SCHEMA_VERSIONS = [
  {
    version: 1,
    stores: {
      [TABLE.catalogSnapshot]: "key",
      [TABLE.outbox]: "id",
      [TABLE.localOrders]: "id, businessDate",
      [TABLE.deviceState]: "key",
      [TABLE.printerConfig]: "key",
    },
  },
] as const

// Takes the Dexie instance from the composition root, so only it (and Dexie's own tests)
// load Dexie at runtime.
export function defineMiseDatabase(dexie: Dexie): MiseDatabase {
  for (const { version, stores } of SCHEMA_VERSIONS) {
    dexie.version(version).stores(stores)
  }
  return {
    dexie,
    catalogSnapshot: dexie.table(TABLE.catalogSnapshot),
    outbox: dexie.table(TABLE.outbox),
    localOrders: dexie.table(TABLE.localOrders),
    deviceState: dexie.table(TABLE.deviceState),
    printerConfig: dexie.table(TABLE.printerConfig),
  }
}
