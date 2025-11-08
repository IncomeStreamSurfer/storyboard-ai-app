
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import { Story, StoryContext, StoryboardFrame } from '../types';

let db: Database | null = null;
const DB_NAME = 'storyboard-ai.db';

// Function to save the database to IndexedDB
const saveDatabase = async () => {
  if (!db) return;
  const data = db.export();
  const dbFile = new File([data], DB_NAME, { type: 'application/x-sqlite3' });

  const request = indexedDB.open('sqlite-db', 1);
  request.onupgradeneeded = () => {
    const idb = request.result;
    if (!idb.objectStoreNames.contains('files')) {
      idb.createObjectStore('files');
    }
  };

  return new Promise<void>((resolve, reject) => {
    request.onsuccess = () => {
      const idb = request.result;
      const tx = idb.transaction('files', 'readwrite');
      const store = tx.objectStore('files');
      store.put(dbFile, DB_NAME);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    };
    request.onerror = () => reject(request.error);
  });
};

// Function to load the database from IndexedDB
const loadDatabase = (): Promise<Uint8Array | null> => {
  const request = indexedDB.open('sqlite-db', 1);
   request.onupgradeneeded = () => {
    const idb = request.result;
    if (!idb.objectStoreNames.contains('files')) {
      idb.createObjectStore('files');
    }
  };

  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      const idb = request.result;
      const tx = idb.transaction('files', 'readonly');
      const store = tx.objectStore('files');
      const getReq = store.get(DB_NAME);
      getReq.onsuccess = async () => {
        if (getReq.result) {
          const file: File = getReq.result;
          resolve(new Uint8Array(await file.arrayBuffer()));
        } else {
          resolve(null);
        }
      };
      getReq.onerror = () => reject(getReq.error);
    };
    request.onerror = () => reject(request.error);
  });
};

const createTables = () => {
  if (!db) return;
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      genre TEXT NOT NULL,
      style TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS storyboard_frames (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      story_id INTEGER NOT NULL,
      prompt TEXT NOT NULL,
      imageUrl TEXT NOT NULL,
      FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE
    );
  `);
};

// This function checks if the old single-story tables exist and drops them.
// This is a simple migration strategy for this specific update.
const migrateIfNeeded = () => {
    if (!db) return;
    try {
        // Check for one of the old tables.
        const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='story_context'");
        if (res.length > 0 && res[0].values.length > 0) {
            console.log("Old database schema detected. Migrating...");
            db.exec('DROP TABLE IF EXISTS story_context');
            db.exec('DROP TABLE IF EXISTS storyboard_frames');
            createTables();
        }
    } catch (e) {
        console.error("Error during migration check:", e);
    }
};


export const init = async () => {
  try {
    const wasmUrl = 'https://aistudiocdn.com/sql.js@^1.10.3/dist/sql-wasm.wasm';
    const wasmBinary = await fetch(wasmUrl).then(res => {
      if (!res.ok) {
        throw new Error(`Failed to fetch SQL.js WASM file: ${res.status} ${res.statusText}`);
      }
      return res.arrayBuffer();
    });
    
    const SQL = await initSqlJs({ wasmBinary });
    const dbData = await loadDatabase();
    
    if (dbData) {
      db = new SQL.Database(dbData);
      // Run migration check for existing users
      migrateIfNeeded();
    } else {
      db = new SQL.Database();
      createTables();
    }
    // Ensure tables exist for new users as well
    createTables();
    await saveDatabase();

  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
};


export const createStory = async (context: StoryContext): Promise<number> => {
    if (!db) throw new Error('DB not initialized');
    db.run(
        'INSERT INTO stories (title, genre, style) VALUES (?, ?, ?)',
        [context.title, context.genre, context.style]
    );
    const res = db.exec('SELECT last_insert_rowid()');
    const id = res[0].values[0][0] as number;
    await saveDatabase();
    return id;
};

export const getStories = async (): Promise<Story[]> => {
    if (!db) throw new Error('DB not initialized');
    const query = `
        SELECT
            s.id,
            s.title,
            s.genre,
            s.style,
            (SELECT f.imageUrl FROM storyboard_frames f WHERE f.story_id = s.id ORDER BY f.id ASC LIMIT 1) as previewImageUrl
        FROM stories s
        ORDER BY s.id DESC
    `;
    const res = db.exec(query);
    if (res.length === 0) {
        return [];
    }
    return res[0].values.map(([id, title, genre, style, previewImageUrl]) => ({
        id: id as number,
        title: title as string,
        genre: genre as string,
        style: style as string,
        previewImageUrl: previewImageUrl as string | null ?? undefined,
    }));
};

export const deleteStory = async (storyId: number): Promise<void> => {
    if (!db) throw new Error('DB not initialized');
    db.run('DELETE FROM stories WHERE id = ?', [storyId]);
    await saveDatabase();
};


export const addFrame = async (storyId: number, frame: Omit<StoryboardFrame, 'id' | 'isLoading'>): Promise<Omit<StoryboardFrame, 'isLoading'>> => {
  if (!db) throw new Error('DB not initialized');
  db.run('INSERT INTO storyboard_frames (story_id, prompt, imageUrl) VALUES (?, ?, ?)', [
    storyId,
    frame.prompt,
    frame.imageUrl,
  ]);
  const res = db.exec('SELECT last_insert_rowid()');
  const id = res[0].values[0][0] as number;
  await saveDatabase();
  return { ...frame, id };
};

export const getFrames = async (storyId: number): Promise<Omit<StoryboardFrame, 'isLoading'>[]> => {
  if (!db) throw new Error('DB not initialized');
  const res = db.exec('SELECT id, prompt, imageUrl FROM storyboard_frames WHERE story_id = ? ORDER BY id ASC', [storyId]);
  if (res.length === 0) {
    return [];
  }
  return res[0].values.map(([id, prompt, imageUrl]) => ({
    id: id as number,
    prompt: prompt as string,
    imageUrl: imageUrl as string,
  }));
};