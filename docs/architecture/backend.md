# Backend

> Server Lumina adalah **Next.js 16 App Router** di Node 24, dengan PostgreSQL 18
> sebagai satu-satunya penyimpanan durabel. Backend tidak pernah menghitung skor.

---

## Tiga jenis titik masuk

| Jenis | Berkas contoh | Kapan dipakai |
| --- | --- | --- |
| Server Component | `src/app/(app)/profil/page.tsx` | Render awal yang butuh sesi/data akun. |
| Server Action | `src/lib/learning/actions.ts`, `src/lib/community/actions.ts` | Mutasi ber-sesi + `revalidatePath`. |
| Route Handler | `src/app/api/**/route.ts` | Kontrak HTTP, streaming, integrasi luar. |

`cacheComponents` aktif:

- Jangan menulis `export const runtime` / `export const dynamic`.
- Halaman dinamis: `export const instant = false`.
- Handler yang butuh permintaan dinamis: `await connection()`.

---

## Autentikasi dan sesi

| Aspek | Implementasi |
| --- | --- |
| Cookie | `lumina_session`, `HttpOnly`, `SameSite=Lax`, `Secure` di produksi |
| Masa hidup | 24 jam (`SESSION_MAX_AGE = 60 * 60 * 24`) |
| Penyimpanan | `sessions.token_hash` — token mentah tidak pernah disimpan |
| Rotasi | Token baru dibuat saat login; sesi lama dicabut sesuai kebijakan |
| Metadata | `user_agent`, `client_ip`, `created_at`, `last_seen_at` |
| Pencabutan | Per perangkat; ganti password mencabut seluruh sesi lain |
| OAuth | Google dengan `state`, PKCE, `nonce`, verifikasi ID token |

Callback Google: `AUTH_URL + /api/auth/google/callback`.

Detail alur dan batas hosting: [../auth.md](../auth.md).

---

## Pembacaan body dan kuota

Semua route AI memakai dua pengaman yang sama.

```ts
const body = await readJson(request, MAX_BYTES);
const quota = await limitAI(clientKey(request));
```

| Pengaman | Perilaku | Sumber |
| --- | --- | --- |
| Batas body | `content-length` dan total chunk diperiksa; melebihi batas → `BodyTooLarge` → **413** | `src/lib/server/request.ts` |
| Kuota AI | Penghitung persisten per menit; habis → **429** `rate-limited` | `limitAI` |
| Kunci klien | `TRUST_PROXY=true` memakai `X-Lumina-Client-IP`; jika tidak, semua anonim berbagi kunci | `clientKey` |
| Deadline upstream | `upstreamAbort(request, timeout)` membatalkan panggilan model | `src/lib/server/request.ts` |

`LUMINA_AI_GLOBAL_LIMIT` default **200** permintaan/menit (Compose memakai 100).

---

## Peta route API

| Route | Metode | Auth | Tujuan |
| --- | --- | --- | --- |
| `/api/health` | GET | — | `SELECT 1` dengan deadline 2 detik; 200/503. |
| `/api/session` | GET | cookie | Ringkasan sesi aktif. |
| `/api/account` | GET | sesi | Data akun. |
| `/api/account/progress` | GET | sesi | Progres belajar/simulasi per akun. |
| `/api/auth/google` | GET | — | Mulai OAuth (state + PKCE). |
| `/api/auth/google/callback` | GET | — | Selesaikan OAuth. |
| `/api/companion/answer` | POST | kuota | Lane percakapan; JSON. |
| `/api/companion/advise` | POST | kuota | Saran langkah. |
| `/api/companion/orchestrate` | POST | kuota | Orkestrasi agen; **SSE** (`text/event-stream`). |
| `/api/companion/vision` | POST | kuota | OCR gambar → teks; tanpa field skor. |
| `/api/companion/voice` | POST | kuota | Streaming suara. |
| `/api/companion/tools/report` | POST | kuota | Draf laporan. |
| `/api/companion/tools/summary` | POST | kuota | Ringkasan temuan. |
| `/api/link/verify` | POST | kunci klien | url.vet; body hanya `{ url }`. |
| `/api/verify-link` | POST | kuota | Reputasi tautan (opt-in `VERIFY_LINK=on`). |
| `/api/verify-file` | POST | kuota | Reputasi hash SHA-256 (opt-in `VERIFY_FILE=on`). |
| `/api/loker/scan` | POST | kunci klien | Mulai pemindaian; lock advisory. |
| `/api/loker/scan/status` | GET | — | Status run; `204` bila belum ada. |
| `/api/studio/chat` | POST | allowlist UUID | Coding agent; `robots: noindex`. |

---

## Kontrak error

| Status | Arti | Contoh |
| --- | --- | --- |
| 400 | Body tidak valid | Zod menolak field/tipe. |
| 401 | Sesi tidak ada/kedaluwarsa | Cookie tidak cocok dengan hash. |
| 403 | Tidak berwenang | Bukan moderator, bukan UUID studio. |
| 413 | Body terlalu besar | Melebihi batas `readJson`. |
| 429 | Kuota habis | `rate-limited`. |
| 502 | Provider gagal | Respons tidak bisa dipakai. |
| 503 | Fitur tidak dikonfigurasi | `not-configured` untuk vision/voice. |
| 504 | Upstream timeout | Deadline panggilan model. |

Semua respons AI memakai `Cache-Control: no-store`.

---

## Streaming

`/api/companion/orchestrate` mengembalikan SSE. Klien membaca event sampai
`done`; bila koneksi diputus, `AbortSignal` diteruskan ke upstream.

Aturan:

- Event tidak boleh membawa kutipan pesan yang diperiksa.
- Skor tidak dikirim selama run berjalan; UI menahan sampai `done`.
- Deadline keseluruhan `LUMINA_ORCHESTRATOR_DEADLINE_MS` (default 120000, maks
  180000).

---

## Panggilan model

| Parameter | Nilai |
| --- | --- |
| Deadline per panggilan (`answer`) | 20 detik |
| Deadline loop klien | 45 detik |
| `MAX_TOKENS` | 800 |
| Retry | 429/5xx → `LUMINA_LLM_FALLBACK_MODEL` bila diisi |
| Reasoning effort | `LUMINA_LLM_REASONING_EFFORT` (opsional) |
| Lane egress | `LUMINA_LLM_LANES` + `LUMINA_LLM_LANE_KEY` |

Payload memakai Zod `.strict()`, sehingga field tak dikenal ditolak.

---

## Database

```ts
// src/lib/auth/database.ts
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
```

- Satu pool async per proses, maksimal lima koneksi.
- Query selalu parameterized; tidak ada string SQL dari input pengguna.
- Transaksi dipakai saat satu aksi menulis lebih dari satu tabel.
- Migrasi dijalankan terpisah (`npm run db:migrate`), bukan saat start.

---

## Server Actions

| Domain | Berkas | Contoh aksi |
| --- | --- | --- |
| Auth | `src/lib/auth/actions.ts` | masuk, daftar, keluar, ganti password |
| Belajar | `src/lib/learning/actions.ts` | simpan progres, jawab kuis, nilai ulangan |
| Komunitas | `src/lib/community/actions.ts` | posting, balas, reaksi, simpan, lapor |

Pola wajib:

1. Validasi sesi di server.
2. Validasi input dengan Zod.
3. Cek izin (pemilik/moderator).
4. Tulis, lalu `revalidatePath` pada rute yang terdampak.

---

## Variabel environment backend

Daftar lengkap: [operations.md](operations.md) dan `.env.example`.

Yang paling sering salah:

| Variabel | Salah umum | Akibat |
| --- | --- | --- |
| `DATABASE_URL` | menunjuk DB tanpa migrasi | 503 pada semua query |
| `AUTH_URL` | `http://` di produksi | OAuth gagal, cookie tidak aman |
| `TRUST_PROXY` | `true` tanpa proxy yang menimpa header | Semua anonim berbagi satu kuota |
| `LUMINA_LLM_URL` | diisi tanpa model | 503 `not-configured` |
| `TEST_DATABASE_URL` | nama database tidak berakhiran `_test` | Suite integrasi menolak jalan |
