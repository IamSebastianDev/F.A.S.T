/** Where stored entries live: loaded all at once, then written and removed one key at a time. */
export type StoreBackend = {
  load: () => Promise<Record<string, string>>
  write: (key: string, value: string) => Promise<void>
  remove: (key: string) => Promise<void>
}
