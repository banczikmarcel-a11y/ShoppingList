export const AUTH_COOKIE_NAME = "shoppinglist_session";
export const AUTH_LOCALSTORAGE_KEY = "shoppinglist.session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;

export type SessionUser = {
  userId: string;
  email: string;
  displayName: string | null;
};

export type AuthSession = {
  user: SessionUser;
  expiresAt: number;
};

function getSessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!secret) {
    throw new Error(
      "Chyba auth nastavenia. Doplnte AUTH_SESSION_SECRET do .env.local.",
    );
  }

  return secret;
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function encodeBase64Url(value: string) {
  return bytesToBase64Url(new TextEncoder().encode(value));
}

function decodeBase64Url(value: string) {
  return new TextDecoder().decode(base64UrlToBytes(value));
}

async function importSessionKey() {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signValue(value: string) {
  const key = await importSessionKey();
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );

  return bytesToBase64Url(new Uint8Array(signature));
}

export async function createSessionToken(user: SessionUser) {
  const session: AuthSession = {
    user,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };

  const payload = encodeBase64Url(JSON.stringify(session));
  const signature = await signValue(payload);

  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string) {
  const [payload, signature] = token.split(".");

  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = await signValue(payload);

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const session = JSON.parse(decodeBase64Url(payload)) as AuthSession;

    if (session.expiresAt <= Date.now()) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}
