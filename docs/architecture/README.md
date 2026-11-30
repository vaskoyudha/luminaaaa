# Arsitektur Lumina

Dokumen ini adalah pintu masuk ke arsitektur teknis. Ia menjelaskan **bentuk
sistem, batas yang tidak boleh dilanggar, dan urutan membaca** — bukan tutorial
framework.

---

## Peta dokumen

| Lapisan | Dokumen | Fokus |
| --- | --- | --- |
| Sistem | [overview.md](overview.md) | Topologi, permukaan, siklus request, batas kepercayaan. |
| Presentasi | [frontend.md](frontend.md) | Route group, shell, komponen, token, rendering. |
| Aplikasi | [backend.md](backend.md) | RSC, Server Actions, route handler, auth, kuota. |
| Data | [data-model.md](data-model.md) | Skema PostgreSQL, constraint, indeks, retensi. |
| Domain | [scoring-engine.md](scoring-engine.md) | Determinisme skor, detektor, validator, evaluasi. |
| Domain | [companion.md](companion.md) | Lane, orkestrasi, trace, bukti, privasi. |
| Domain | [learning-simulation.md](learning-simulation.md) | Konten, kuis, SRS, state machine. |
| Domain | [community.md](community.md) | Diskusi, izin, moderasi, verifikasi. |
| Domain | [loker.md](loker.md) | Crawl, adapter, dua verdict, lock. |
| Lintas | [security-privacy.md](security-privacy.md) | Threat model dan kontrol. |
| Lintas | [operations.md](operations.md) | Build, deploy, migrasi, backup, rollback. |
| Lintas | [testing.md](testing.md) | Lapisan tes dan gerbang rilis. |
| Sejarah | [decisions.md](decisions.md) | ADR dan konsekuensinya. |
| Bahasa | [glossary.md](glossary.md) | Istilah yang dipakai kode dan UI. |

---

## Invarian arsitektur

Invarian berikut lebih kuat daripada preferensi implementasi. Setiap perubahan
yang menyentuhnya harus disertai alasan tertulis dan tes.

### 1. Satu mesin skor

`src/lib/scoring/score.ts` adalah satu-satunya tempat angka 0–100 lahir. Tidak
ada komponen, route, atau agen yang boleh menghitung, menambah, atau mengurangi
skor. Agen hanya mengusulkan sinyal dan kutipan; validator memutuskan apakah
usulan itu sah.

### 2. Determinisme

Mesin skor tidak boleh memanggil jaringan, membaca jam, atau memakai randomness.
Input yang sama menghasilkan keluaran yang sama, di perangkat mana pun, tanpa
provider AI. Tes determinisme menjaga properti ini.

### 3. Privasi pesan

Pesan yang diperiksa hidup di memori perangkat. Server hanya menerima:

- pertanyaan atau riwayat obrolan pengguna;
- digest temuan tanpa kutipan dan tanpa teks pesan;
- URL yang dipilih eksplisit untuk diperiksa;
- hash SHA-256 berkas;
- teks hasil OCR dari gambar, yang kembali masuk ke `scoreText()`.

### 4. Database sebagai satu-satunya penyimpanan durabel

Akun, sesi, progres, hasil, komunitas, metadata Companion, transkrip
ternormalisasi, dan korpus lowongan berada di PostgreSQL. Tidak ada state
durabel di filesystem kecuali data pemindai lowongan (`LOKER_SCAN_DATA_DIR`) dan
draf kurikulum admin di perangkat.

### 5. Migrasi sebagai satu-satunya DDL

`migrations/*.sql` dijalankan `scripts/migrate.mjs`. Aplikasi tidak membuat tabel
saat start. Migrasi aditif dan kompatibel mundur; rollback image tidak boleh
memaksa rollback skema.

### 6. Satu token ground per permukaan

| Permukaan | Ground | Definisi |
| --- | --- | --- |
| Aplikasi `(app)`, `(chat)`, `admin`, `studio`, auth | `.appnext` (dipasang sekali di `<body>`) | `src/styles/appnext-tokens.css` |
| Landing marketing | `.landing[data-theme]` | `src/styles/landing-tokens.css` |
| Kanonik | `:root { --lumina-* }` | `src/app/globals.css` |

### 7. Route group tidak mengubah URL

`(marketing)`, `(app)`, dan `(chat)` hanya mengelompokkan layout. `/` dilayani
`(marketing)/page.tsx`; tidak boleh ada `(app)/page.tsx` karena akan bertabrakan.

---

## Siklus hidup satu request

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant N as Next.js (Node 24)
    participant D as PostgreSQL
    participant A as Provider AI (opsional)

    B->>N: GET /companion (RSC)
    N->>D: baca sesi + progres
    D-->>N: baris
    N-->>B: HTML + RSC payload
    Note over B: Mesin skor berjalan di browser
    B->>N: POST /api/companion/answer
    N->>N: validasi body + kuota
    N->>A: pertanyaan + digest tanpa kutipan
    A-->>N: jawaban
    N-->>B: JSON ketat
    B->>N: Server Action (simpan progres)
    N->>D: tulis per akun
    D-->>N: ok
    N-->>B: revalidate
```

Tiga bentuk komunikasi dipakai sesuai kebutuhan:

| Bentuk | Kapan | Contoh |
| --- | --- | --- |
| Server Component | Render awal yang butuh data akun | `/belajar`, `/profil` |
| Server Action | Mutasi yang butuh sesi dan revalidasi | simpan progres, posting komunitas |
| Route Handler | Kontrak HTTP eksplisit, streaming, atau integrasi luar | `/api/companion/*`, `/api/health` |

---

## Batas kepercayaan

```mermaid
flowchart LR
    subgraph Device["Perangkat pengguna (tepercaya untuk pesan)"]
        UI[Komponen React]
        Engine[Mesin skor]
        Local[Riwayat lokal]
    end

    subgraph Server["Server (tepercaya untuk akun)"]
        RSC[Server Component / Action]
        API[Route Handler]
        PG[(PostgreSQL)]
    end

    subgraph External["Pihak ketiga (tidak tepercaya)"]
        LLM[Provider LLM]
        URLVET[url.vet]
        BOARDS[Papan lowongan]
    end

    UI --> Engine
    Engine --> UI
    UI -->|pertanyaan + digest| API
    UI -->|URL eksplisit| API
    API -->|teks tanpa kutipan| LLM
    API -->|URL| URLVET
    RSC --> PG
    API --> PG
    API -->|crawl| BOARDS
```

Aturan yang mengikat batas ini ada di [security-privacy.md](security-privacy.md).

---

## Urutan membaca kode

Untuk memahami alur lengkap satu pemeriksaan:

1. `src/components/companion/companion-chat.tsx` — komposisi percakapan.
2. `src/lib/companion/turn.ts` — keputusan lane.
3. `src/lib/scoring/score.ts` — mesin dan urutan detektor.
4. `src/lib/scoring/validate.ts` — kecukupan bukti.
5. `src/app/api/companion/answer/route.ts` — batas server dan prompt.
6. `src/lib/orchestrator/loop.ts` — orkestrasi agen bila aktif.
7. `src/lib/contracts/agent-run.ts` — bentuk trace yang dirender UI.

Untuk memahami penyimpanan:

1. `migrations/` — bentuk tabel.
2. `src/lib/auth/database.ts` — pool.
3. `src/lib/learning/store.ts` dan `src/lib/community/store.ts` — pola query.

---

## Aturan pemeliharaan

- **Jangan menulis dokumen yang mendahului kode.** Tandai rencana sebagai
  rencana, dan tautkan ke status implementasinya.
- **Perbarui tabel data saat migrasi berubah.** Nama kolom yang salah lebih
  berbahaya daripada tidak ada dokumen.
- **Sertakan tanggal untuk setiap angka evaluasi.** Angka tanpa konteks menjadi
  klaim pemasaran.
- **Diagram harus bisa dirender Mermaid.** Jangan memakai sintaks pseudo.
- **Rujuk tes sebagai bukti.** Jika sebuah perilaku penting, sebut berkas tes
  yang menjaganya.
