import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { authDatabase, DatabaseNotConfiguredError } from "@/lib/auth/database";
import { checkPassword, hashPassword } from "@/lib/auth/password";

export interface Account {
  id: string;
  email: string;
  nama: string;
  created_at: string;
}

interface AccountRecord extends Account {
  password_hash: string | null;
  google_sub: string | null;
}

export class AuthError extends Error {}

export function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** In-memory fast circuit-breaker to reject throttled keys in 0ms without hitting DB under flood. */
const throttledKeys = new Map<string, number>();

/** Bounded single-process fallback counter used when Postgres is unconfigured or unreachable for AI routes. */
const memoryAttempts = new Map<string, { count: number; expiresAt: number }>();

const DB_FALLBACK_TTL_MS = 30_000;
let dbUnavailableUntil = 0;

function isDatabaseUnavailableError(error: unknown): boolean {
  if (error instanceof DatabaseNotConfiguredError) return true;
  if (
    typeof AggregateError !== "undefined" &&
    error instanceof AggregateError &&
    Array.isArray(error.errors)
  ) {
    if (error.errors.some(isDatabaseUnavailableError)) return true;
  }
  if (!(error instanceof Error)) return false;
  const code = (error as { code?: string }).code;
  if (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "EHOSTUNREACH" ||
    code === "42P01" ||
    code === "3D000" ||
    code === "28P01"
  ) {
    return true;
  }
  const msg = error.message.toLowerCase();
  return (
    msg.includes("database unavailable") ||
    msg.includes("connection terminated") ||
    msg.includes("timeout") ||
    msg.includes("econnrefused") ||
    msg.includes("does not exist")
  );
}

function pruneThrottledKeys(now: number) {
  if (throttledKeys.size > 2000) {
    for (const [k, expiresAt] of throttledKeys.entries()) {
      if (expiresAt <= now) throttledKeys.delete(k);
    }
    if (throttledKeys.size > 2000) {
      throttledKeys.clear();
    }
  }
}

function consumeMemoryAttempt(
  hashedKey: string,
  windowMs: number,
  now: number,
): number {
  if (memoryAttempts.size > 4000) {
    for (const [k, entry] of memoryAttempts.entries()) {
      if (entry.expiresAt <= now) memoryAttempts.delete(k);
    }
    if (memoryAttempts.size > 4000) {
      memoryAttempts.clear();
    }
  }
  const existing = memoryAttempts.get(hashedKey);
  if (!existing || existing.expiresAt <= now) {
    const next = { count: 1, expiresAt: now + windowMs };
    memoryAttempts.set(hashedKey, next);
    return next.count;
  }
  existing.count += 1;
  return existing.count;
}

/** Reset in-memory rate-limit cache (useful in tests). */
export function resetThrottledKeys(): void {
  throttledKeys.clear();
  memoryAttempts.clear();
  dbUnavailableUntil = 0;
}

/** Shared by all workers using the same database; no plaintext emails in keys. */
export async function consumeAttempt(
  key: string,
  limit = 10,
  windowMs = 900000,
): Promise<void> {
  const hashedKey = digest(key);
  const now = Date.now();

  const blockedUntil = throttledKeys.get(hashedKey);
  if (blockedUntil !== undefined) {
    if (now < blockedUntil) {
      throw new AuthError("Terlalu banyak percobaan. Coba lagi nanti.");
    }
    throttledKeys.delete(hashedKey);
  }

  const isAiKey = key.startsWith("ai:");
  let count: number;
  if (isAiKey && now < dbUnavailableUntil) {
    count = consumeMemoryAttempt(hashedKey, windowMs, now);
  } else {
    try {
      const db = authDatabase();
      const result = await db.query<{ count: number }>(
        `
    INSERT INTO auth_attempts (key, count, expires_at) VALUES ($1, 1, now() + $2 * interval '1 millisecond')
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN auth_attempts.expires_at <= now() THEN 1 ELSE auth_attempts.count + 1 END,
      expires_at = CASE WHEN auth_attempts.expires_at <= now() THEN EXCLUDED.expires_at ELSE auth_attempts.expires_at END RETURNING count`,
        [hashedKey, windowMs],
      );
      count = result.rows[0].count;
    } catch (error) {
      if (
        error instanceof DatabaseNotConfiguredError ||
        (isAiKey && isDatabaseUnavailableError(error))
      ) {
        if (isAiKey) dbUnavailableUntil = now + DB_FALLBACK_TTL_MS;
        count = consumeMemoryAttempt(hashedKey, windowMs, now);
      } else {
        throw error;
      }
    }
  }
  if (count > limit) {
    throttledKeys.set(hashedKey, now + windowMs);
    pruneThrottledKeys(now);
    throw new AuthError("Terlalu banyak percobaan. Coba lagi nanti.");
  }
}

const credentials = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

export async function registerAccount(input: {
  nama: string;
  email: string;
  password: string;
  consent: boolean;
}): Promise<Account> {
  const parsed = credentials
    .extend({
      nama: z.string().trim().min(1).max(80),
      password: z.string().min(8).max(128),
      consent: z.literal(true),
    })
    .safeParse(input);
  if (!parsed.success)
    throw new AuthError(
      "Isi nama (maks. 80 karakter), email yang valid, password 8–128 karakter, dan persetujuan.",
    );
  const { nama, email, password } = parsed.data;
  await consumeAttempt(`register:${email}`, 5);
  const passwordHash = await hashPassword(password);
  const account = {
    id: randomUUID(),
    nama,
    email,
    created_at: new Date().toISOString(),
  };
  const result = await authDatabase().query(
    `INSERT INTO users (id, nama, email, password_hash, created_at)
    VALUES ($1, $2, $3, $4, $5) ON CONFLICT(email) DO NOTHING`,
    [account.id, nama, email, passwordHash, account.created_at],
  );
  if (!result.rowCount)
    throw new AuthError(
      "Email tidak dapat didaftarkan. Jika sudah punya akun, silakan masuk dengan metode sebelumnya.",
    );
  return account;
}

export async function authenticatePassword(
  email: string,
  password: string,
): Promise<Account> {
  const parsed = credentials.safeParse({ email, password });
  if (!parsed.success) throw new AuthError("Email atau password salah.");
  await consumeAttempt(`login:${parsed.data.email}`);
  const account = (
    await authDatabase().query<AccountRecord>(
      "SELECT * FROM users WHERE email = $1",
      [parsed.data.email],
    )
  ).rows[0];
  const valid = await checkPassword(
    parsed.data.password,
    account?.password_hash,
  );
  if (!account || !valid)
    throw new AuthError(
      "Email atau password salah. Jika mendaftar lewat Google, gunakan tombol Google.",
    );
  await authDatabase().query("DELETE FROM auth_attempts WHERE key = $1", [
    digest(`login:${parsed.data.email}`),
  ]);
  return {
    id: account.id,
    nama: account.nama,
    email: account.email,
    created_at: new Date(account.created_at).toISOString(),
  };
}

/**
 * Provisions the shared demo account from server-held credentials on first use.
 * The password is never returned; callers authenticate normally afterwards.
 */
export async function ensureDemoAccount(
  email: string,
  password: string,
): Promise<Account> {
  const normalized = email.trim().toLowerCase();
  const db = authDatabase();
  const existing = (
    await db.query<AccountRecord>("SELECT * FROM users WHERE email = $1", [
      normalized,
    ])
  ).rows[0];
  if (existing)
    return {
      id: existing.id,
      nama: existing.nama,
      email: existing.email,
      created_at: new Date(existing.created_at).toISOString(),
    };
  const account: Account = {
    id: randomUUID(),
    nama: "Tamu Lumina",
    email: normalized,
    created_at: new Date().toISOString(),
  };
  const passwordHash = await hashPassword(password);
  const result = await db.query(
    `INSERT INTO users (id, nama, email, password_hash, created_at)
    VALUES ($1, $2, $3, $4, $5) ON CONFLICT(email) DO NOTHING`,
    [account.id, account.nama, account.email, passwordHash, account.created_at],
  );
  if (result.rowCount) return account;
  const concurrent = (
    await db.query<AccountRecord>("SELECT * FROM users WHERE email = $1", [
      normalized,
    ])
  ).rows[0];
  if (!concurrent) throw new AuthError("Akun demo tidak dapat disiapkan.");
  return {
    id: concurrent.id,
    nama: concurrent.nama,
    email: concurrent.email,
    created_at: new Date(concurrent.created_at).toISOString(),
  };
}

/** Only called with a Google ID token verified by google-auth-library. */
export async function googleAccount(
  sub: string,
  email: string,
  nama: string,
): Promise<Account> {
  const db = authDatabase();
  const find = async () =>
    (
      await db.query<Account>(
        "SELECT id, email, nama, created_at FROM users WHERE google_sub = $1",
        [sub],
      )
    ).rows[0];
  const existing = await find();
  if (existing)
    return {
      ...existing,
      created_at: new Date(existing.created_at).toISOString(),
    };
  const account = {
    id: randomUUID(),
    email: email.trim().toLowerCase(),
    nama: nama.slice(0, 80),
    created_at: new Date().toISOString(),
  };
  const result = await db.query(
    "INSERT INTO users (id, email, nama, google_sub, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING",
    [account.id, account.email, account.nama, sub, account.created_at],
  );
  if (!result.rowCount) {
    const concurrent = await find();
    if (concurrent)
      return {
        ...concurrent,
        created_at: new Date(concurrent.created_at).toISOString(),
      };
    throw new AuthError("google-link-required");
  }
  return account;
}

const displayName = z.string().trim().min(1).max(80);

export async function updateAccountName(
  userId: string,
  nama: string,
): Promise<Account> {
  const parsed = displayName.safeParse(nama);
  if (!parsed.success) throw new AuthError("Nama harus 1–80 karakter.");
  const row = (
    await authDatabase().query<Account>(
      `UPDATE users SET nama = $2
       WHERE id = $1
       RETURNING id, email, nama, created_at`,
      [userId, parsed.data],
    )
  ).rows[0];
  if (!row) throw new AuthError("Akun tidak ditemukan.");
  return { ...row, created_at: new Date(row.created_at).toISOString() };
}

export async function changeAccountPassword(
  userId: string,
  current: string,
  next: string,
): Promise<void> {
  const parsed = z
    .object({
      current: z.string().max(128),
      next: z.string().min(8).max(128),
    })
    .safeParse({ current, next });
  if (!parsed.success)
    throw new AuthError("Password baru harus 8–128 karakter.");

  const row = (
    await authDatabase().query<{ password_hash: string | null }>(
      "SELECT password_hash FROM users WHERE id = $1",
      [userId],
    )
  ).rows[0];
  if (!row) throw new AuthError("Akun tidak ditemukan.");
  if (!row.password_hash)
    throw new AuthError(
      "Akun ini masuk lewat Google. Password belum dapat diubah di sini.",
    );
  if (!(await checkPassword(parsed.data.current, row.password_hash)))
    throw new AuthError("Password saat ini salah.");

  await authDatabase().query(
    "UPDATE users SET password_hash = $2 WHERE id = $1",
    [userId, await hashPassword(parsed.data.next)],
  );
}
