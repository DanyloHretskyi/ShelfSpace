import { applyDemoActivity, createSeedRecords, migrateLegacyCategories } from './mockState'
import type { MockRecords, MockRepository, MockState } from './mockState'

export const DATABASE_NAME = 'ShelfSpaceDB'
const DATABASE_VERSION = 1
const STORE_NAME = 'application'
const STATE_KEY = 'state'
const ACCOUNTS_KEY = 'accounts'

export class IndexedDbMockRepository implements MockRepository {
  private connection?: Promise<IDBDatabase>

  private open(): Promise<IDBDatabase> {
    if (this.connection) return this.connection

    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      let request: IDBOpenDBRequest
      try {
        request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      } catch {
        reject(new Error('Browser storage is unavailable. Allow site storage and try again.'))
        return
      }

      let blocked = false
      request.onblocked = () => {
        blocked = true
        reject(new Error('ShelfSpace storage is busy. Close other ShelfSpace tabs and try again.'))
      }
      request.onupgradeneeded = (event) => {
        if (blocked) {
          request.transaction?.abort()
          return
        }
        if (event.oldVersion === 0) request.result.createObjectStore(STORE_NAME)
      }
      request.onerror = () => reject(new Error('Could not open ShelfSpace storage. Try refreshing the page.'))
      request.onsuccess = () => {
        const database = request.result
        if (blocked) {
          database.close()
          return
        }
        const release = () => {
          database.close()
          if (this.connection === opening) this.connection = undefined
        }
        database.onversionchange = release
        database.onclose = release
        void this.initialize(database).then(() => resolve(database), (error: unknown) => {
          release()
          reject(error)
        })
      }
    })
    this.connection = opening
    void opening.catch(() => {
      if (this.connection === opening) this.connection = undefined
    })
    return opening
  }

  private initialize(database: IDBDatabase): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const state = store.get(STATE_KEY)
      const accounts = store.get(ACCOUNTS_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(new Error('Could not initialize ShelfSpace storage. Try refreshing the page.'))
      state.onsuccess = () => {
        const existing: MockState | undefined = state.result
        if (existing === undefined) {
          store.add(createSeedRecords().state, STATE_KEY)
          return
        }
        const categoriesChanged = migrateLegacyCategories(existing)
        const activityChanged = applyDemoActivity(existing)
        if (categoriesChanged || activityChanged) store.put(existing, STATE_KEY)
      }
      accounts.onsuccess = () => {
        if (accounts.result === undefined) store.add(new Map(), ACCOUNTS_KEY)
      }
    })
  }

  read<T>(operation: (records: MockRecords) => T): Promise<T> {
    return this.run('readonly', operation)
  }

  write<T>(operation: (records: MockRecords) => T): Promise<T> {
    return this.run('readwrite', operation)
  }

  private async run<T>(mode: IDBTransactionMode, operation: (records: MockRecords) => T): Promise<T> {
    const database = await this.open()
    const failure = () => new Error(mode === 'readwrite'
      ? 'Could not save to ShelfSpace storage. Check available space and try again.'
      : 'Could not read ShelfSpace storage. Try refreshing the page.')

    return new Promise<T>((resolve, reject) => {
      let transaction: IDBTransaction
      try {
        transaction = database.transaction(STORE_NAME, mode)
      } catch {
        reject(failure())
        return
      }

      const store = transaction.objectStore(STORE_NAME)
      const state = store.get(STATE_KEY)
      const accounts = store.get(ACCOUNTS_KEY)
      let result: T
      let operationError: unknown
      transaction.oncomplete = () => resolve(result)
      transaction.onabort = () => reject(operationError ?? failure())

      // Requests in a transaction run in order. Keep mutation and writes in this callback.
      accounts.onsuccess = () => {
        if (state.result === undefined || accounts.result === undefined) {
          transaction.abort()
          return
        }
        const records: MockRecords = { state: state.result, accounts: accounts.result }
        try {
          result = operation(records)
        } catch (error) {
          operationError = error
          transaction.abort()
          return
        }
        if (mode === 'readwrite') {
          try {
            store.put(records.state, STATE_KEY)
            store.put(records.accounts, ACCOUNTS_KEY)
          } catch {
            transaction.abort()
          }
        }
      }
    })
  }
}
