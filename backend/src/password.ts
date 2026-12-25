// Workers' Web Crypto accepts at most 100,000 PBKDF2 iterations. The count is stored
// with each hash so it can be raised later without breaking existing passwords.
const ITERATIONS = 100_000;

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${toHex(salt)}$${toHex(await derive(password, salt, ITERATIONS))}`;
}

/** Does the same work when there is no stored hash, so timing does not reveal which emails exist. */
export async function verifyPassword(password: string, stored: string | undefined) {
  const [, iterations, salt, hash] = (stored ?? `pbkdf2$${ITERATIONS}$${"00".repeat(16)}$${"00".repeat(32)}`).split("$");
  const same = crypto.subtle.timingSafeEqual(await derive(password, fromHex(salt), Number(iterations)), fromHex(hash));
  return same && stored !== undefined;
}

export async function hashToken(token: string) {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
}

export const newToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
