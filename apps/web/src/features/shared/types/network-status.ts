export interface NetworkStatusSource {
  isOnline(): boolean
  subscribe(onChange: (online: boolean) => void): () => void
}
