// What the browser keeps between visits (her, 19 Dec 05:39): the map's resources and their drawn squares, so a
// refresh shows them at once. One small store of named values; anything failing here only means nothing is kept.

const STORE = 'kept';
let opened: Promise<IDBDatabase | null> | null = null;

function openStore(): Promise<IDBDatabase | null> {
  if (!opened) {
    opened = new Promise(done => {
      try {
        const request = indexedDB.open('state-hub', 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE);
        request.onsuccess = () => done(request.result);
        request.onerror = () => done(null);
      } catch { done(null); }
    });
  }
  return opened;
}

function asked<T>(write: boolean, ask: (store: IDBObjectStore) => IDBRequest): Promise<T | undefined> {
  return openStore().then(base => new Promise<T | undefined>(done => {
    if (!base) { done(undefined); return; }
    try {
      const request = ask(base.transaction(STORE, write ? 'readwrite' : 'readonly').objectStore(STORE));
      request.onsuccess = () => done(request.result as T);
      request.onerror = () => done(undefined);
    } catch { done(undefined); }
  }));
}

export const readKept = <T>(name: string) => asked<T>(false, store => store.get(name));
export const keep = (name: string, value: unknown) => asked<void>(true, store => store.put(value, name)).then(() => undefined);

// Everything kept under a name's start, apart from the names to keep (old squares of an older set of resources).
export function forgetKept(start: string, except: (name: string) => boolean): void {
  asked<IDBValidKey[]>(false, store => store.getAllKeys(IDBKeyRange.bound(start, start + '\uffff'))).then(names => {
    for (const name of names ?? []) if (!except(String(name))) asked<void>(true, store => store.delete(name));
  });
}
