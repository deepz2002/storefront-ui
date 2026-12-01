// One Idempotency-Key per checkout. It is reused while the order's contents are
// unchanged (so retrying is safe, even after a reload) and replaced when the
// email or cart changes.
const STORAGE_KEY = "shopstream.checkout";

interface Saved {
  fingerprint: string;
  key: string;
}

let memory: Saved | null = null; // used if storage is blocked

function newKey(): string {
  // randomUUID exists only on secure origins (https or localhost)
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function read(): Saved | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : memory;
  } catch {
    return memory;
  }
}

export function checkoutKey(
  email: string,
  lines: { productId: string; quantity: number }[],
): string {
  const fingerprint = JSON.stringify([
    email.trim().toLowerCase(),
    lines.map((l) => `${l.productId}x${l.quantity}`).sort(),
  ]);
  const saved = read();
  if (saved?.fingerprint === fingerprint) return saved.key;

  memory = { fingerprint, key: newKey() };
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // kept in memory only
  }
  return memory.key;
}

export function clearCheckoutKey(): void {
  memory = null;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing stored
  }
}
