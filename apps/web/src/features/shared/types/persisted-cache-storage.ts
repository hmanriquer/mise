// Where the query cache is saved between visits: IndexedDB in the browser, a Map in tests.
export interface PersistedCacheStorage {
  getItem(key: string): Promise<string | null | undefined>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}
