import "server-only";
import { createSign } from "node:crypto";

/**
 * Minimal Google Sheets REST client using a service account.
 * Implemented with Node's crypto + fetch (no googleapis dependency) to keep
 * the serverless bundle small. Credentials never leave the server.
 */

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_API = "https://sheets.googleapis.com/v4/spreadsheets";
// Note: fetches here deliberately set no `cache` option. Caching is handled one level up
// with unstable_cache (lib/properties.ts); "no-store" would force pages to render dynamically.
export const SCOPE_READONLY = "https://www.googleapis.com/auth/spreadsheets.readonly";
export const SCOPE_READWRITE = "https://www.googleapis.com/auth/spreadsheets";

export class SheetsConfigError extends Error {}
export class SheetsRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

function credentials() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  let key = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !key) throw new SheetsConfigError("Google service account credentials are not configured.");
  // Env vars usually store the key with literal "\n" sequences and sometimes wrapping quotes.
  key = key.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  if (!key.includes("BEGIN PRIVATE KEY")) throw new SheetsConfigError("GOOGLE_PRIVATE_KEY is not a valid PEM private key.");
  return { email, key };
}

export function isSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() && process.env.GOOGLE_PRIVATE_KEY?.trim() && process.env.GOOGLE_SHEET_ID?.trim(),
  );
}

const base64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

const tokenCache = new Map<string, { token: string; expiresAt: number }>();
const pendingTokens = new Map<string, Promise<string>>();

/** Access token per scope, cached until shortly before expiry; parallel callers share one request. */
async function getAccessToken(scope: string): Promise<string> {
  const cached = tokenCache.get(scope);
  if (cached && cached.expiresAt - 60_000 > Date.now()) return cached.token;
  const pending = pendingTokens.get(scope);
  if (pending) return pending;
  const request = requestAccessToken(scope).finally(() => pendingTokens.delete(scope));
  pendingTokens.set(scope, request);
  return request;
}

async function requestAccessToken(scope: string): Promise<string> {
  const { email, key } = credentials();
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(JSON.stringify({ iss: email, scope, aud: TOKEN_URL, iat: now, exp: now + 3600 }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = signer.sign(key).toString("base64url");

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new SheetsRequestError(`Google auth failed (${res.status})`, res.status);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache.set(scope, { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 });
  return data.access_token;
}

async function sheetsFetch(url: string, scope: string, init: RequestInit = {}): Promise<Response> {
  const token = await getAccessToken(scope);
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    let detail = "";
    try {
      const body = (await res.json()) as { error?: { message?: string } };
      detail = body.error?.message ?? "";
    } catch {
      /* ignore */
    }
    throw new SheetsRequestError(`Google Sheets request failed (${res.status}) ${detail}`.trim(), res.status);
  }
  return res;
}

/** Read a whole tab (or A1 range) as a 2-D string array. */
export async function readRange(spreadsheetId: string, range: string, scope = SCOPE_READONLY): Promise<string[][]> {
  const url = `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS`;
  const res = await sheetsFetch(url, scope);
  const data = (await res.json()) as { values?: unknown[][] };
  return (data.values ?? []).map((row) => row.map((c) => (c == null ? "" : String(c))));
}

/** Append one row to a tab. Returns the A1 range that was written (e.g. Inquiries!A12:N12). */
export async function appendRow(spreadsheetId: string, tab: string, row: (string | number)[]): Promise<string | undefined> {
  const url = `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${tab}!A1`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
  const res = await sheetsFetch(url, SCOPE_READWRITE, { method: "POST", body: JSON.stringify({ values: [row] }) });
  const data = (await res.json()) as { updates?: { updatedRange?: string } };
  return data.updates?.updatedRange;
}

/** Overwrite a range, e.g. "Inquiries!K5:N5". */
export async function updateRange(spreadsheetId: string, range: string, values: (string | number)[][]): Promise<void> {
  const url = `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=RAW`;
  await sheetsFetch(url, SCOPE_READWRITE, { method: "PUT", body: JSON.stringify({ values }) });
}
