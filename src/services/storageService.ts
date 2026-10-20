import { GameItem, SaveState } from '../types/console';

const DB_NAME = 'novastation_db';
const DB_VERSION = 1;
const STORE_GAMES = 'custom_games';
const STORE_SAVES = 'save_states';

class StorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private initDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB não suportado'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_GAMES)) {
          db.createObjectStore(STORE_GAMES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SAVES)) {
          const saveStore = db.createObjectStore(STORE_SAVES, { keyPath: 'id' });
          saveStore.createIndex('gameId', 'gameId', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  // ---- Jogos Customizados ----
  public async getCustomGames(): Promise<GameItem[]> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_GAMES, 'readonly');
        const store = tx.objectStore(STORE_GAMES);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  public async saveCustomGame(game: GameItem): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_GAMES, 'readwrite');
      const store = tx.objectStore(STORE_GAMES);
      const req = store.put(game);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  public async deleteCustomGame(id: string): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_GAMES, 'readwrite');
      const store = tx.objectStore(STORE_GAMES);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // ---- Save States / Memory Card ----
  public async getSaveStates(gameId: string): Promise<SaveState[]> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_SAVES, 'readonly');
        const store = tx.objectStore(STORE_SAVES);
        const index = store.index('gameId');
        const req = index.getAll(gameId);
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  public async saveState(save: SaveState): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      const store = tx.objectStore(STORE_SAVES);
      const req = store.put(save);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  public async deleteSaveState(saveId: string): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      const store = tx.objectStore(STORE_SAVES);
      const req = store.delete(saveId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}

export const storageService = new StorageService();
