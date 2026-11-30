# Model data

> PostgreSQL 18 adalah satu-satunya penyimpanan durabel. Skema berubah **hanya**
> lewat `migrations/*.sql`; aplikasi tidak pernah membuat tabel saat runtime.

---

## Aturan skema

1. **Satu migrasi satu perubahan bermakna.** Berkas dinomori `NNN_nama.sql` dan
   dijalankan berurutan oleh `scripts/migrate.mjs`.
2. **Aditif dan kompatibel mundur.** Jangan menghapus kolom atau tabel dalam
   jendela rilis yang sama; rollback image tidak boleh memaksa rollback skema.
3. **Constraint adalah dokumentasi yang tidak bisa bohong.** Batas panjang,
   enum, dan `CHECK` menjaga invarian di database, bukan hanya di Zod.
4. **Cascade mengikuti kepemilikan.** Baris milik akun ikut terhapus saat akun
   dihapus; konten komunitas memakai `ON DELETE CASCADE` untuk pemiliknya.
5. **Tidak ada PII yang tidak perlu.** Pesan yang diperiksa tidak pernah masuk
   tabel; transkrip Companion disanitasi.

---

## Peta tabel

| Domain | Tabel |
| --- | --- |
| Auth | `users`, `sessions`, `oauth_states`, `auth_attempts` |
| Lowongan | `loker_scan_runs`, `loker_postings`, `loker_domain_cache` |
| Belajar | `learning_modules`, `learning_progress`, `learning_reviews`, `learning_attempts` |
| Simulasi | `simulation_scenarios`, `simulation_results`, `simulation_intrusion_timers` |
| Komunitas | `community_posts`, `community_replies`, `community_helpful`, `community_reports`, `community_saves` |
| Companion | `companion_conversations`, `agent_runs` |

---

## Auth

### `users`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key. |
| `email` | `text` | `UNIQUE`, `CHECK (email = lower(email))`. |
| `nama` | `text` | Nama tampilan. |
| `password_hash` | `text` | Nullable untuk akun Google-only. |
| `google_sub` | `text` | `UNIQUE`, nullable. |
| `created_at` | `timestamptz` | Wajib. |

### `sessions`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `token_hash` | `text` | Primary key; token mentah tidak disimpan. |
| `user_id` | `uuid` | FK `users(id) ON DELETE CASCADE`. |
| `expires_at` | `timestamptz` | Wajib; indeks `sessions_expiry`. |
| `user_agent` | `text` | Nullable; diisi migrasi 006. |
| `client_ip` | `text` | Nullable; diisi migrasi 006. |
| `created_at` | `timestamptz` | Default `now()`. |
| `last_seen_at` | `timestamptz` | Default `now()`. |

Indeks: `sessions_expiry`, `sessions_user`.

### `oauth_states`

`state_hash` (PK), `verifier`, `nonce`, `intent` (`masuk`/`daftar`),
`expires_at`. Indeks `oauth_states_expiry`. Melindungi OAuth dari CSRF dan
replay.

### `auth_attempts`

`key` (PK), `count`, `expires_at`. Penghitung percobaan login persisten; selaras
dengan pembatasan di aplikasi.

---

## Lowongan

### `loker_scan_runs`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | `bigserial` | PK. |
| `started_at`, `finished_at` | `timestamptz` | Waktu run. |
| `status` | `text` | `running` / `ok` / `failed`. |
| `found`, `added`, `dropped` | `int` | Statistik. |
| `provider_errors` | `jsonb` | Array error per provider. |
| `exit_code` | `int` | Kode keluar subprocess. |
| `triggered_by` | `text` | `prewarm` atau manual. |

### `loker_postings`

Kunci utama `url_key`. Kolom inti: `run_id`, `title`, `company`, `location`,
`salary_min/max`, `salary_currency`, `tags text[]`, `description`, `apply_url`,
`source`, `posted_at`, `company_email`, `domain_age_days`, `employer_known`.

Dua verdict disimpan berdampingan:

| Kelompok | Kolom |
| --- | --- |
| Sentinel | `sentinel_status`, `sentinel_flags text[]`, `trust_score`, `trust_level` |
| Lumina | `lumina_score`, `lumina_risk`, `lumina_signals jsonb` |

Indeks: `loker_postings_posted_at_idx`, `loker_postings_sentinel_idx`,
`loker_postings_tags_idx` (GIN).

> **Migrasi 005:** `company_email` dan `domain_age_days` menjadi nullable karena
> papan lowongan tidak selalu menerbitkannya. Nilai null berarti "tanpa sinyal
> identitas", bukan "bersih".

### `loker_domain_cache`

`domain` (PK), `age_days`, `status` (`ok`/`unknown`/`error`), `checked_at`.
Menghindari query RDAP berulang.

---

## Belajar

### `learning_modules`

| Kolom | Aturan |
| --- | --- |
| `no` | PK, `CHECK (no BETWEEN 1 AND 99)`. |
| `metadata` | `jsonb` object; `CHECK ((metadata->>'no')::int = no)`. |
| `content` | `jsonb` object atau null; `no` di dalamnya harus cocok. |
| `updated_at` | Default `now()`. |

Modul tanpa `content` adalah "Segera", bukan stub kosong.

### `learning_progress`

PK gabungan `(user_id, module_no)`. Kolom: `answers jsonb`, `score`, `total`,
`missed_patterns text[]`, `completed_at`, `updated_at`.

Constraint: `score >= 0`, `total > 0`, `score <= total`.

### `learning_reviews`

PK `(user_id, pattern_id)`. Kolom: `box` (0–4), `due_at`, `last_seen_at`,
`correct`, `wrong`. Indeks `learning_reviews_due (user_id, due_at)`.

Interval kotak: **1, 3, 7, 14, 30 hari** (`REVIEW_INTERVALS_DAYS`).

### `learning_attempts`

`id uuid` (default `gen_random_uuid()`), `user_id`, `module_no`, `score`,
`total`, `kind` (`quiz`/`review`), `answers jsonb`, `created_at`. Indeks
`learning_attempts_account (user_id, created_at DESC)`.

---

## Simulasi

### `simulation_scenarios`

`id text` PK, `module_no` FK, `payload jsonb`, `updated_at`.
Constraint: `payload->'scenario'->'scenario'->>'id' = id`.

### `simulation_results`

`attempt_id uuid` PK, `user_id`, `scenario_id`, `mode` (`santai`/`tantangan`),
`outcome` (`success`/`recovery`/`compromised`/`failed`), `decisions jsonb`,
`finished_at`. Indeks `simulation_results_user (user_id, finished_at DESC)`.

### `simulation_intrusion_timers`

`attempt_id` PK, `user_id`, `scenario_id`, `started_at`. Hanya waktu terima
server yang dipercaya saat menerima kegagalan berbasis timer.

---

## Komunitas

### `community_posts`

| Kolom | Aturan |
| --- | --- |
| `id` | `uuid` PK. |
| `author_id` | FK `users(id) ON DELETE CASCADE`. |
| `category` | `modus-baru` / `pertanyaan` / `pengalaman`. |
| `title` | Panjang 10–140. |
| `body` | Panjang 30–6000. |
| `source_url` | Nullable. |
| `image_url` | Nullable; harus `/images/community/%`. |
| `image_urls` | `text[]`, maksimal 8; entri lokal. |
| `author_kind` | `member` / `agent` (default `member`). |
| `agent_id` | Salah satu dari delapan agen; wajib bila `author_kind='agent'`. |
| `verified_at`, `verified_by` | Verifikasi moderator. |
| `created_at`, `updated_at`, `deleted_at`, `hidden_at` | Siklus hidup. |

Indeks: `community_posts_recent`, `community_posts_category`,
`community_posts_verified`. Keduanya parsial (`deleted_at IS NULL AND hidden_at IS NULL`).

### `community_replies`

`id`, `post_id`, `author_id`, `body` (5–3000), timestamp, `deleted_at`,
`hidden_at`. Indeks `community_replies_post (post_id, created_at, id)`.

### `community_helpful`

PK `(post_id, user_id)`. Reaksi "Membantu"; tidak ada counter publik terpisah.

### `community_reports`

`id bigint identity`, `reporter_id`, `post_id` **atau** `reply_id` (tepat satu),
`reason` (`data-pribadi`/`spam`/`berbahaya`), `created_at`, `reviewed_at`.

Unique parsial mencegah laporan ganda per pengguna per target.

### `community_saves`

PK `(post_id, user_id)`, `created_at`. Privat; hanya filter feed pemilik yang
membacanya.

---

## Companion

### `companion_conversations`

| Kolom | Aturan |
| --- | --- |
| `id` | `uuid` PK. |
| `user_id` | FK `users(id) ON DELETE CASCADE`. |
| `title` | Panjang 1–140. |
| `turns` | `>= 0`. |
| `risk` | `bersih`/`rendah`/`mencurigakan`/`tinggi` atau null. |
| `transcript` | `jsonb` array; default `[]`. |
| `created_at`, `updated_at`, `deleted_at` | Siklus hidup. |

Indeks `companion_conversations_recent
(user_id, updated_at DESC, id DESC) WHERE deleted_at IS NULL`.

> **Migrasi 013** menambahkan `transcript`. Komentar kolom menegaskan: array
> giliran yang disanitasi; **tanpa byte lampiran, blob URL, atau kunci OCR
> lokal**. Lampiran hanya menyimpan nama, ukuran, dan MIME.

### `agent_runs`

| Kolom | Aturan |
| --- | --- |
| `id` | `bigserial` PK. |
| `user_id` | FK cascade. |
| `run_id` | `text` dari klien. |
| `modus` | `^[a-z0-9-]{1,64}$`. |
| `band` | Empat band risiko. |
| `planner_source` | `model` / `fallback`. |
| `agents` | `jsonb` array ringkasan agen. |
| `total_ms` | `>= 0`. |
| `created_at` | Default `now()`. |

Indeks `agent_runs_latest (user_id, id DESC)`. **Tidak menyimpan teks pesan atau
kutipan bukti** — lihat [security-privacy.md](security-privacy.md).

---

## Retensi dan pembersihan

`npm run db:cleanup` menghapus data kedaluwarsa:

| Data | Alasan |
| --- | --- |
| `sessions` kedaluwarsa | Tidak ada gunanya menyimpan token mati. |
| `oauth_states` kedaluwarsa | State OAuth hanya hidup menit. |
| `auth_attempts` kedaluwarsa | Penghitung lama tidak relevan. |
| `simulation_intrusion_timers` lama | Timer yang tidak pernah selesai. |

Tidak ada job yang menghapus postingan atau progres pengguna; penghapusan
komunitas memakai soft delete (`deleted_at`) agar moderator bisa meninjau.

---

## Seed

| Perintah | Sumber | Sifat |
| --- | --- | --- |
| `npm run db:migrate` | `migrations/*.sql` | Wajib sebelum app. |
| `npm run db:seed` | `content/competition.json` | Aditif; `--replace` menimpa baris bernama. |
| `npm run db:seed:community` | Data demo | Jangan di produksi. |
| `npm run db:seed:community:agents` | Postingan agen contoh | Jangan di produksi. |

Materi tidak ditulis langsung ke tabel. Ubah JSON, lalu seed.
