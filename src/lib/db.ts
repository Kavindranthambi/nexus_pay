import { openDB, DBSchema, IDBPDatabase } from 'idb';

// Define the IndexedDB Schema for Offline Storage
export interface NexusDB extends DBSchema {
  transactions: {
    key: string;
    value: {
      id: string;
      receiver: string;
      receiverName: string;
      amount: number;
      method: string;
      note?: string;
      timestamp: number;
      status: 'pending' | 'synced' | 'failed';
      encryptedPayload?: string;
      localChainProof?: {
        queuedAt: number;
        localLedgerId: string;
      };
    };
    indexes: { 'by-status': string };
  };
  // Local chain storage
  blocks: {
    key: number;
    value: {
      index: number;
      prevHash: string;
      timestamp: number;
      transactions: any[]; // Using any[] here for simplicity, should be SecureQRPayload[]
      nonce: number;
      hash: string;
    };
  };

  // Cache user state securely for offline display
  userState: {
    key: string;
    value: {
      id: string;
      balance: number;
      upiId: string;
      lastSyncedAt: number;
    };
  };

  keys: {
    key: string;
    value: {
      id: string;
      key: CryptoKey | CryptoKeyPair;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<NexusDB>>;

/**
 * Initialize the IndexedDB connection and create stores/indexes.
 */
export async function initDB() {
  if (!dbPromise) {
    dbPromise = openDB<NexusDB>('nexuspay-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('transactions')) {
          const store = db.createObjectStore('transactions', {
            keyPath: 'id',
          });
          store.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('blocks')) {
          db.createObjectStore('blocks', {
            keyPath: 'index',
          });
        }
        if (!db.objectStoreNames.contains('userState')) {
          db.createObjectStore('userState', {
            keyPath: 'id',
          });
        }
        if (!db.objectStoreNames.contains('keys')) {
          db.createObjectStore('keys', {
            keyPath: 'id',
          });
        }
      },
    });
  }
  return dbPromise;
}

/**
 * Persists a CryptoKey securely.
 */
export async function saveKey(id: string, key: CryptoKey | CryptoKeyPair) {
  const db = await initDB();
  await db.put('keys', { id, key });
}

export async function getKey(id: string) {
  const db = await initDB();
  const entry = await db.get('keys', id);
  return entry ? entry.key : null;
}

/**
 * Save an offline transaction securely.
 */
export async function saveOfflineTransaction(tx: NexusDB['transactions']['value']) {
  const db = await initDB();
  await db.put('transactions', tx);
}

/**
 * Fetch all pending transactions that need to be synced.
 */
export async function getPendingTransactions() {
  const db = await initDB();
  return db.getAllFromIndex('transactions', 'by-status', 'pending');
}

/**
 * Mark a transaction as synced successfully.
 */
export async function markTransactionSynced(id: string) {
  const db = await initDB();
  const tx = await db.get('transactions', id);
  if (tx) {
    tx.status = 'synced';
    await db.put('transactions', tx);
  }
}

/**
 * Cache user state for offline display (balance, profile).
 */
export async function cacheUserState(state: NexusDB['userState']['value']) {
  const db = await initDB();
  await db.put('userState', state);
}

export async function getCachedUserState(userId: string) {
  const db = await initDB();
  return db.get('userState', userId);
}

/**
 * Gets the most recent block from the local chain.
 */
export async function getLatestBlock() {
  const db = await initDB();
  const tx = db.transaction('blocks', 'readonly');
  const store = tx.objectStore('blocks');
  const cursor = await store.openCursor(null, 'prev');
  return cursor ? cursor.value : null;
}

/**
 * Persists a new block to the local chain.
 */
export async function saveBlock(block: NexusDB['blocks']['value']) {
  const db = await initDB();
  await db.put('blocks', block);
}

/**
 * Gets all blocks from the local chain.
 */
export async function getAllBlocks() {
  const db = await initDB();
  return db.getAll('blocks');
}
