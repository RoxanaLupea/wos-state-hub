// The last read of a table or a list, kept on the device (Roxanne, 10 Dec: "Load them in the background ... It has to
// run much more smoother"). A page shows what was kept at once and reads the database again in the background.
// Kept per person, so another sign-in on the same device never sees someone else's rows. Small on purpose ("as long
// as you don't overload our phones"): a read bigger than MOST_PER_READ is not kept, and all of it stays under MOST_IN_ALL.

const PREFIX = 'sh-kept:';
const MOST_PER_READ = 400_000;
const MOST_IN_ALL = 2_000_000;
// A kept read older than this is not shown: it would show something too old to trust.
const OLDEST_SHOWN = 7 * 24 * 60 * 60 * 1000;

let keptFor = 'guest';

// Whose reads are kept: the signed-in person's id, or 'guest'.
export function keepReadsFor(personId: string | null): void {
  keptFor = personId || 'guest';
}

function storageKey(name: string): string {
  return PREFIX + keptFor + ':' + name;
}

// What was kept for this name, or undefined when nothing (or something too old) was kept.
export function keptRead<Value>(name: string): Value | undefined {
  try {
    const text = localStorage.getItem(storageKey(name));
    if (!text) return undefined;
    const kept = JSON.parse(text) as { at: number; value: Value };
    if (Date.now() - kept.at > OLDEST_SHOWN) return undefined;
    return kept.value;
  } catch { return undefined; }
}

// Keeps a fresh read. When the device is short of room, the oldest kept reads go first.
export function keepRead(name: string, value: unknown): void {
  try {
    const text = JSON.stringify({ at: Date.now(), value });
    if (text.length > MOST_PER_READ) { localStorage.removeItem(storageKey(name)); return; }
    makeRoom(storageKey(name), text.length);
    localStorage.setItem(storageKey(name), text);
  } catch { /* storage can be full or closed: the page still works, only slower */ }
}

function makeRoom(key: string, needed: number): void {
  const kept: { key: string; size: number; at: number }[] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const one = localStorage.key(index);
    if (!one || !one.startsWith(PREFIX) || one === key) continue;
    const text = localStorage.getItem(one) ?? '';
    let at = 0;
    try { at = Number((JSON.parse(text) as { at?: number }).at) || 0; } catch { /* a broken one goes first */ }
    kept.push({ key: one, size: text.length, at });
  }
  let total = kept.reduce((sum, one) => sum + one.size, 0) + needed;
  for (const one of kept.sort((left, right) => left.at - right.at)) {
    if (total <= MOST_IN_ALL) break;
    localStorage.removeItem(one.key);
    total -= one.size;
  }
}
