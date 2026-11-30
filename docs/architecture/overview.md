# Ringkasan sistem

> Lumina membantu orang Indonesia **mengenali penipuan sebelum uang hilang**.
> Penilaian risiko dihitung deterministik di perangkat; model bahasa hanya
> membantu menjelaskan.

---

## Satu aplikasi, empat permukaan

| Permukaan | Rute | Peran | Sumber data |
| --- | --- | --- | --- |
| **Companion** | `/companion` | Periksa pesan, tanyakan penjelasan, lanjutkan kasus. | Teks di perangkat + mesin skor |
| **Belajar** | `/belajar` | 12 modul, kuis, latihan campuran, pengulangan. | PostgreSQL (`learning_*`) |
| **Simulasi** | `/simulasi` | Percakapan dengan penipu, keputusan dinilai server. | PostgreSQL (`simulation_*`) |
| **Komunitas** | `/komunitas` | Diskusi publik, laporan, moderasi. | PostgreSQL (`community_*`) |

Permukaan pendukung: `/agen` (ringkasan pemeriksaan terakhir), `/profil`
(progres akun), `/loker` melalui tool Companion (pencarian lowongan), `/admin`
(workbench kurikulum), `/studio` (coding agent dengan allowlist).

---

## Prinsip yang membentuk arsitektur

1. **Determinisme di atas kecerdasan.** Angka lahir dari aturan yang bisa diuji;
   bahasa hanya membungkusnya.
2. **Privasi sebagai bentuk data.** Skema payload adalah pengaman: jika sebuah
   field tidak ada di Zod, ia tidak bisa dikirim.
3. **Kejujuran yang terlihat.** Agen yang tidak menemukan apa pun diam; konten
   yang belum jadi ditandai; angka akurasi berasal dari korpus.
4. **Satu host, satu database.** Lock advisory, direktori pemindaian lokal, dan
   pool proses mengasumsikan satu instance aplikasi.
5. **Degradasi anggun.** Tanpa provider AI, produk tetap berfungsi dengan
   templat; tanpa jaringan, pemeriksaan tetap berjalan.

---

## Topologi

```mermaid
flowchart TB
    U[Browser]
    U -->|HTTPS| C[Caddy<br/>TLS, reverse proxy]
    C --> N[Next.js 16<br/>standalone, Node 24]

    subgraph App["Proses aplikasi"]
        N --> RSC[Server Components]
        N --> ACT[Server Actions]
        N --> API[Route Handlers]
    end

    RSC --> DB[(PostgreSQL 18)]
    ACT --> DB
    API --> DB

    API -.->|opsional| LLM[Provider LLM<br/>OpenAI-compatible]
    API -.->|opsional| VET[url.vet]
    API -.->|crawl| BOARDS[Papan lowongan]
    API -.->|RDAP| RDAP[Registry]

    subgraph Device["Perangkat"]
        ENG[Mesin skor deterministik]
        CHAT[Transcript lokal]
    end
    U --- ENG
    U --- CHAT
```

Komponen runtime:

| Komponen | Peran | Catatan |
| --- | --- | --- |
| Caddy | TLS otomatis, reverse proxy | Hanya Caddy yang membuka 80/443. |
| Next.js | RSC, actions, API, streaming | `output: "standalone"`, non-root UID 1001. |
| PostgreSQL | Satu-satunya state durabel | Pool maksimal 5 koneksi per proses. |
| Provider LLM | Penjelasan, orkestrasi agen | Opsional; absen = mode templat. |
| url.vet | Verifikasi tautan opt-in | Hanya URL yang dikirim. |

---

## Siklus hidup request

### Render halaman

1. Caddy meneruskan request ke Next.js.
2. Server Component membaca sesi dari cookie `lumina_session` (hash token, bukan
   token mentah).
3. Query PostgreSQL mengambil progres atau konten yang relevan.
4. HTML dan RSC payload dikirim. Komponen klien mengambil alih interaksi.

Pembaca sesi di layout dibungkus `Suspense` (`NavWithSession`) agar rute tidak
seluruhnya menjadi dinamis.

### Pemeriksaan pesan

1. Pengguna menempel teks. **Tidak ada request jaringan.**
2. `scoreText()` menjalankan detektor di browser.
3. UI menampilkan skor, band, sinyal, kutipan bukti, dan 1–4 langkah.
4. Jika pengguna bertanya, klien mengirim pertanyaan + digest temuan tanpa
   kutipan ke `/api/companion/answer`.
5. Jawaban model tidak pernah mengubah skor.

### Mutasi berakun

1. Server Action atau route handler memvalidasi sesi.
2. Body dibaca dengan batas ukuran eksplisit (`readJson`), lalu divalidasi Zod.
3. Query ditulis dalam transaksi bila menyentuh lebih dari satu tabel.
4. `revalidatePath` menyegarkan RSC yang terdampak.

---

## Peta modul

| Direktori | Tanggung jawab |
| --- | --- |
| `src/lib/scoring/` | Mesin deterministik, detektor, normalisasi, validator, eval. |
| `src/lib/contracts/` | Skema Zod beku untuk score, evidence, answer, agent-run, report. |
| `src/lib/orchestrator/` | Planner → spesialis → synthesizer, konsensus, runtime subagen. |
| `src/lib/agents/` | Identitas delapan agen pemeriksa, dipakai semua permukaan. |
| `src/lib/companion/` | Routing giliran, intent, balasan, riwayat, klien tool. |
| `src/lib/evidence/` | Bundle bukti, ekstraksi, timeline, narasi. |
| `src/lib/learning/` | Path, ulangan, latihan, tutor, validasi. |
| `src/lib/simulasi/` | Katalog, skenario, validasi, jam. |
| `src/lib/community/` | Store, aksi, akses, skema. |
| `src/lib/loker/` | Bridge scanner, adapter papan, audit, verdict, store. |
| `src/lib/auth/` | Database, akun, password, Google, sesi, maintenance. |
| `src/lib/server/` | Kuota AI, pembaca body berbatas, URL guard. |
| `src/lib/verify/` | Reputasi tautan/berkas, forensik gambar, kripto. |
| `src/lib/studio/` | Akses, loop, tool coding agent. |

---

## Penyimpanan

```mermaid
erDiagram
    users ||--o{ sessions : punya
    users ||--o{ learning_progress : punya
    users ||--o{ learning_reviews : punya
    users ||--o{ simulation_results : punya
    users ||--o{ community_posts : menulis
    users ||--o{ community_replies : menulis
    users ||--o{ companion_conversations : memiliki
    users ||--o{ agent_runs : menjalankan
    learning_modules ||--o{ learning_progress : dirujuk
    learning_modules ||--o{ simulation_scenarios : menaungi
    simulation_scenarios ||--o{ simulation_results : dirujuk
    community_posts ||--o{ community_replies : berisi
    community_posts ||--o{ community_helpful : reaksi
    community_posts ||--o{ community_reports : dilaporkan
```

Detail kolom dan constraint: [data-model.md](data-model.md).

---

## Layanan eksternal dan degradasi

| Layanan | Dipakai untuk | Jika mati |
| --- | --- | --- |
| Provider LLM | Jawaban, orkestrasi, vision, voice | Fallback templat (`reply.ts`); vision/voice 503 `not-configured`. |
| url.vet | Verifikasi tautan opt-in | Hasil `unknown`; skor tidak berubah. |
| Papan lowongan | Pemindaian korpus | Korpus lama tetap dipakai; status run `failed` tercatat. |
| RDAP/registry | Umur domain lowongan | `domain_age_days` null; Sentinel menganggap "tanpa sinyal". |
| Google OAuth | Masuk dengan Google | Login email/password tetap berjalan. |

Tidak ada layanan eksternal yang menjadi syarat untuk memeriksa pesan.

---

## Mode gagal yang disengaja

| Situasi | Perilaku | Alasan |
| --- | --- | --- |
| DB tidak merespons | `/api/health` 503 dalam 2 detik | Health bukan cek provider AI. |
| Body terlalu besar | 413 sebelum parse | Mencegah memori habis. |
| Kuota AI habis | 429 `rate-limited` | Batas global persisten. |
| Sesi kedaluwarsa | 401, cookie dibersihkan | Token hash tidak cocok. |
| Provider mengembalikan 429/5xx | Retry ke model fallback bila dikonfigurasi | Menjaga percakapan tetap jalan. |
| Orchestrator melewati deadline | Turn selesai dengan hasil yang ada | Deadline 120 s (maks 180 s). |
| Korpus lowongan kosong | Kartu kosong, bukan lowongan palsu | Kejujuran data. |

---

## Kesehatan dan observabilitas

- **`GET /api/health`** — `SELECT 1` dengan deadline 2 detik, `Cache-Control:
  no-store`. Hijau berarti database terjangkau, bukan provider AI hidup.
- **`GET /api/loker/scan/status`** — status run pemindaian; `204` bila belum ada.
- **Log container** — `json-file`, rotasi 10 MB × 5.
- **Berkas run pemindaian** — di `LOKER_SCAN_DATA_DIR`, bukan database.

---

## Non-goal

- Bukan pengganti verifikasi resmi. Hasil adalah bantuan mengenali risiko.
- Bukan multi-tenant terdistribusi. Satu host, satu database, satu pool.
- Bukan platform unggah berkas. Komunitas tidak menerima gambar dari editor.
- Bukan layanan realtime. Tidak ada DM, notifikasi, atau presensi.
- Bukan penjamin keamanan lowongan. Panggilan dan chat setelah melamar tidak
  terlihat pemindai.
