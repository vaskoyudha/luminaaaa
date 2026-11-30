<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lumina-lockup-light.png">
    <img src="public/brand/lumina-lockup.png" alt="Lumina" width="360">
  </picture>
</p>

<h1 align="center">Kenali penipuannya sebelum uangnya hilang.</h1>

<p align="center">
  Ruang belajar dan pemeriksa pesan untuk mengenali modus penipuan digital,<br>
  melatih keputusan, dan berbagi pengalaman bersama komunitas.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-171717?style=flat-square&logo=next.js" alt="Next.js 16.4">
  <img src="https://img.shields.io/badge/React-19.3-087EA4?style=flat-square&logo=react&logoColor=white" alt="React 19.3">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 18">
  <img src="https://img.shields.io/badge/Node.js-24-5FA04E?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/skor-deterministik-2E7D32?style=flat-square" alt="Skor deterministik">
</p>

<p align="center">
  <a href="#mengapa-lumina">Mengapa Lumina</a> ·
  <a href="#permukaan-produk">Produk</a> ·
  <a href="#arsitektur">Arsitektur</a> ·
  <a href="#cara-kerja-penilaian">Penilaian</a> ·
  <a href="#privasi-dan-batas-data">Privasi</a> ·
  <a href="#mulai-cepat">Mulai cepat</a> ·
  <a href="#konfigurasi">Konfigurasi</a> ·
  <a href="#pengujian-dan-kualitas">Pengujian</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#dokumentasi">Dokumentasi</a>
</p>

---

<p align="center">
  <img src="public/images/hero.jpg" alt="Seseorang memeriksa pesan di ponsel" width="880">
</p>

## Mengapa Lumina

Lumina dibangun untuk satu momen yang sangat spesifik: ketika seseorang
menerima pesan yang terasa mendesak, dan harus memutuskan dalam hitungan menit
apakah pesan itu asli atau jebakan.

Kebanyakan alat berhenti pada label. Lumina menjelaskan **mengapa** sebuah pesan
dinilai berisiko, **apa** yang bisa dilakukan berikutnya, dan **di mana** pola
serupa bisa dipelajari. Tiga prinsip menjaga produk ini tetap jujur:

1. **Skor tidak pernah dikarang model bahasa.** Penilaian 0–100 dihitung oleh
   mesin deterministik di perangkat. Model bahasa hanya membantu menjelaskan,
   tidak pernah menaikkan atau menurunkan skor.
2. **Pesan yang diperiksa tetap di perangkat.** Tidak ada endpoint yang menerima
   teks lengkap untuk dinilai. Server hanya menerima pertanyaan lanjutan,
   ringkasan temuan tanpa kutipan, URL yang dipilih, atau hash berkas.
3. **Setiap temuan dapat diaudit.** Sinyal membawa kutipan persis dari teks asli,
   bobot, agen yang menemukannya, dan alasan di balik keputusan tersebut.

> Bantuan mengenali risiko, bukan jaminan keamanan. Verifikasi selalu melalui
> kanal resmi.

---

## Sekilas produk

| Angka | Arti |
| --- | --- |
| **4 permukaan** | Companion, Belajar, Simulasi, dan Komunitas dalam satu akun. |
| **12 modul** | Katalog Belajar dengan anatomi modus, contoh, kuis, dan langkah pelaporan. |
| **9 skenario** | Latihan percakapan Simulasi dengan konsekuensi dan penilaian server. |
| **8 agen** | Pemeriksa deterministik yang membaca pesan sebelum skor dihitung. |
| **0 pesan** | Teks yang diperiksa tidak pernah dikirim ke server untuk dinilai. |

---

## Permukaan produk

| Permukaan | Rute | Peran |
| --- | --- | --- |
| **Companion** | `/companion`, `/agen` | Periksa pesan, baca bukti, tanyakan penjelasan, simpan riwayat. |
| **Belajar** | `/belajar`, `/belajar/[modul]`, `/belajar/latihan` | Materi terstruktur, kuis, dan pengulangan terjadwal. |
| **Simulasi** | `/simulasi`, `/simulasi/[id]` | Percakapan dengan penipu; keputusan dinilai di server. |
| **Komunitas** | `/komunitas`, `/komunitas/baru`, `/komunitas/[id]` | Diskusi publik, reaksi, simpan privat, pelaporan, moderasi. |
| **Akun** | `/masuk`, `/daftar`, `/profil` | Sesi, progres, hasil, dan aktivitas. |

Halaman operasional: `/admin` untuk peninjauan internal dan `/studio` untuk
ruang kerja agen koding yang dibatasi allowlist. Keduanya tidak diindeks mesin
pencari.

---

## Fitur utama

### Companion — periksa, pahami, bertindak

- **Skor 0–100** dengan tingkat risiko, sinyal berbobot, klasifikasi modus, dan
  1–4 langkah tindakan.
- **Kutipan bukti persis** untuk setiap sinyal, sehingga pengguna melihat bagian
  teks yang memicu temuan, bukan ringkasan samar.
- **Delapan agen pemeriksa** untuk pesan, tautan, identitas, percakapan, lowongan
  kerja, marketplace, QRIS, dan email. Masing-masing menjelaskan perannya,
  temuan, dan waktu prosesnya.
- **Peta agen** di `/agen`: setiap agen menjelaskan perannya, temuan, dan waktu
  prosesnya.
- **Penjelasan lanjutan** dalam bahasa alami dengan fallback templat ketika
  provider AI tidak dikonfigurasi.
- **Riwayat per akun** yang dapat dibuka di perangkat lain; byte lampiran tidak
  pernah disimpan di server.
- **Pemeriksaan opsional dan eksplisit**: verifikasi tautan melalui url.vet dan
  pembacaan gambar melalui vision hanya berjalan setelah pengguna memilih.

### Belajar — 12 modul terstruktur

- Setiap modul berisi anatomi modus, contoh pesan, checklist tanda bahaya, kuis
  pilihan ganda dengan pembahasan, dan langkah pelaporan.
- Progres, jawaban, dan jadwal pengulangan tersimpan per akun.
- Modul yang belum terbit ditandai **Segera** dan tidak dapat dibuka.
- Status modul diturunkan dari konten yang tersedia, bukan dari teks statis.
- Latihan mandiri menggabungkan kembali modul yang sudah dipelajari.

### Simulasi — berlatih mengambil keputusan

- Skenario percakapan dengan pilihan tindakan, konsekuensi, dan penilaian.
- Timer instruksi dapat memaksa peristiwa tertentu; status timer disimpan di
  server agar tidak dapat dimanipulasi dari klien.
- Hasil percobaan disimpan per akun, termasuk skor dan rincian keputusan.
- Skenario yang belum tersedia ditandai **Rencana**.

### Komunitas — belajar dari pengalaman orang lain

- Feed publik dengan pencarian, kategori, urutan terbaru/ramai/belum dibalas,
  serta filter postingan milik sendiri dan yang disimpan.
- Postingan, balasan, reaksi **Membantu**, penyimpanan privat, dan pelaporan.
- Moderator dapat meninjau laporan, menyembunyikan konten, dan memverifikasi
  postingan agen.
- Postingan agen ditandai jelas; badge **Terverifikasi** berarti telah ditinjau
  moderator, bukan jaminan fakta.
- Tidak ada unggahan berkas, DM, atau notifikasi email pada versi ini.

### Akun dan profil

- Daftar dan masuk dengan email/password atau Google.
- Sesi 24 jam, rotasi token saat login, dan pencabutan sesi per perangkat.
- Profil menampilkan progres Belajar, hasil Simulasi, dan aktivitas Komunitas.
- Perubahan password mencabut seluruh sesi lain.

---

## Arsitektur

```mermaid
flowchart TB
    U[Browser<br/>Companion · Belajar · Simulasi · Komunitas]

    subgraph Klien[Di dalam browser]
        UI[Antarmuka React]
        S[Mesin skor deterministik]
        UI --- S
    end

    U --> N[Next.js 16 App Router<br/>Server Components · Actions · Route Handlers]
    N --> DB[(PostgreSQL 18)]
    N -. opsional .-> LLM[Provider kompatibel OpenAI<br/>satu atau beberapa lane]
    N -. opsional .-> NET[url.vet / RDAP]
    S -. ringkasan tanpa kutipan .-> N
```

- **Next.js App Router** melayani Server Components, Server Actions, dan route
  handler API dalam satu proses Node 24.
- **PostgreSQL** adalah satu-satunya penyimpanan durabel: akun, sesi, progres,
  hasil, komunitas, metadata Companion, transkrip ternormalisasi, dan konten.
- **Mesin skor** adalah modul TypeScript murni tanpa jaringan, jam, atau
  randomness; input yang sama selalu menghasilkan keluaran yang sama.
- **Provider AI bersifat opsional.** Tanpa provider, aplikasi tetap berfungsi
  dengan jawaban templat; fitur vision dan voice dinonaktifkan.
- **Migrasi adalah satu-satunya DDL.** Aplikasi tidak pernah membuat tabel saat
  runtime.

### Batas yang tidak boleh dilanggar

| Invarian | Konsekuensi |
| --- | --- |
| Satu mesin skor | Hanya `src/lib/scoring/score.ts` yang boleh melahirkan angka 0–100. |
| Determinisme | Detektor tidak boleh memanggil jaringan, membaca jam, atau memakai randomness. |
| Privasi pesan | Teks yang diperiksa tidak boleh masuk ke payload server atau provider AI. |
| Database sebagai sumber durabel | State akun dan produk hidup di PostgreSQL, bukan di filesystem. |
| Migrasi hanya DDL | Tidak ada `CREATE TABLE` saat start; migrasi aditif dan kompatibel mundur. |
| Satu token ground per permukaan | Aplikasi memakai `.appnext`, landing memakai `.landing`, kanonik `:root`. |

Detail lengkap ada di [ringkasan arsitektur](docs/architecture/overview.md) dan
[invarian arsitektur](docs/architecture/README.md).

---

## Cara kerja penilaian

```mermaid
flowchart LR
    T[Teks asli] --> N[Normalisasi]
    N --> D[Detektor paralel]
    D --> A[Agregasi sinyal]
    A --> S[Skor 0-100]
    S --> R[Tingkat risiko]
    A --> M[Klasifikasi modus]
    S --> V[Validator kontrak]
    R --> V
    M --> V
    V --> O[Skor · sinyal · bukti · saran]
```

1. **Normalisasi** menyatukan variasi penulisan tanpa mengubah teks asli yang
   dipakai sebagai kutipan.
2. **Detektor** mencari pola: permintaan OTP, transfer ke rekening pribadi,
   tautan mencurigakan, ketidakcocokan identitas, tekanan waktu, dan lainnya.
3. **Agregasi** memberi bobot setiap sinyal, menerapkan aturan keras, dan
   menghasilkan skor bulat 0–100.
4. **Risiko** diturunkan dari skor, kecuali hard override permintaan
   OTP/PIN/password yang memaksa minimal 70.
5. **Validator kontrak** memastikan setidaknya satu sinyal, bukti berupa
   substring persis, urutan sinyal benar, dan saran terdiri dari 1–4 langkah.

| Skor | Tingkat | Warna |
| --- | --- | --- |
| 0–14 | **Bersih** | Hijau |
| 15–39 | **Risiko rendah** | Hijau |
| 40–69 | **Mencurigakan** | Kuning |
| 70–100 | **Tinggi** | Merah |

Klasifikasi modus hanya diberikan pada verdict level kecurigaan ke atas, agar
pesan sah seperti konfirmasi transfer tidak diberi nama modus penipuan.

Kontrak dan daftar detektor: [mesin skor](docs/architecture/scoring-engine.md).

---

## Companion dan orkestrasi

Companion memisahkan **penilaian** dari **penjelasan**:

- Penilaian berjalan lokal dan selesai tanpa jaringan.
- Penjelasan memakai lane server bila provider tersedia.
- Orkestrasi dapat memakai beberapa base URL model secara round-robin melalui
  `LUMINA_LLM_LANES`; tanpa lane, satu provider dipakai.
- Setiap giliran menghasilkan trace: agen, temuan, status, dan durasi. Trace
  dapat diperiksa di `/agen`.
- Ringkasan yang dikirim ke model tidak memuat teks pesan atau kutipan bukti.
- Tool server yang tersedia terbatas pada kebutuhan percakapan, seperti
  verifikasi tautan, draf laporan, dan pertanyaan klarifikasi.

Tanpa `LUMINA_LLM_URL` dan `LUMINA_LLM_MODEL`, Companion tetap dapat menjelaskan
temuan dengan templat deterministik. Ini adalah mode yang aman untuk demo offline.

Detail lane, trace, dan kontrak payload: [Companion](docs/architecture/companion.md).

---

## Privasi dan batas data

| Data | Meninggalkan perangkat? | Catatan |
| --- | --- | --- |
| Pesan yang diperiksa | **Tidak** | Dinilai di browser; teks tidak disimpan. |
| Kutipan bukti | **Tidak** | Hanya label, bobot, dan ringkasan tanpa kutipan yang dapat dikirim. |
| Riwayat percakapan | Tersimpan per akun | Transkrip ternormalisasi untuk sinkronisasi lintas perangkat; byte lampiran, blob URL, dan kunci lokal dibuang. |
| Pertanyaan lanjutan ke AI | Ya, jika AI aktif | Berisi pertanyaan pengguna dan ringkasan temuan tanpa kutipan. |
| Gambar untuk vision | Ya, jika dipilih | Dikirim ke provider untuk ekstraksi teks. |
| URL untuk verifikasi | Ya, jika dipilih | Dikirim ke url.vet; pesan dan skor tidak ikut. |
| Akun, progres, hasil, komunitas | Ya | Disimpan di PostgreSQL; postingan komunitas bersifat publik. |

Jaminan yang diuji:

- Skema payload AI memakai Zod `.strict()`, sehingga field tak dikenal ditolak.
- Payload voice dan answer tidak memiliki field pesan atau kutipan bukti.
- Skor dan risiko tidak pernah berasal dari model bahasa.
- Verifikasi tautan tidak mengubah skor deterministik.

Rincian threat model, auth, dan kontrol: lihat [backend](docs/architecture/backend.md)
dan [model data](docs/architecture/data-model.md).

---

## Teknologi

| Lapisan | Teknologi | Versi |
| --- | --- | --- |
| Framework | Next.js App Router | 16.4 |
| UI | React | 19.3 |
| Bahasa | TypeScript (strict) | 5.x |
| Styling | Tailwind CSS | 4.x |
| Komponen | shadcn/ui di atas Radix UI | — |
| Ikon dan animasi | Lucide, Motion | 1.x, 14.x |
| Validasi | Zod | 4.x |
| Database | PostgreSQL, `pg` | 18.x |
| Pengujian | Jest, React Testing Library | 30.x |
| Lint dan format | Biome | 2.4 |
| Deployment | Docker Compose + Caddy, atau systemd + nginx | — |

Dependensi lengkap: [`package.json`](package.json) dan lockfile.

---

## Struktur repositori

```text
src/
  app/                 Rute App Router, layout, dan route handler API
  components/          Shell aplikasi, UI, dan komponen per domain
  lib/
    scoring/           Mesin skor deterministik dan delapan detektor
    contracts/         Kontrak Zod yang dibekukan
    companion/         Riwayat, intent, penjelasan, attachment reader
    orchestrator/      Lane model, loop agen, flag, trace
    learning/          Modul, kuis, pengulangan, peta pola
    simulasi/          Skenario, validasi, penilaian
    community/         Store, aksi, moderasi
    auth/              Sesi, akun, password, Google OAuth
    verify/            Verifikasi tautan dan berkas
    studio/            Akses ruang kerja internal
    server/            Rate limit, klien LLM, helper request
  styles/              Token dan stylesheet global
content/               Katalog modul dan skenario (competition.json)
migrations/            Migrasi PostgreSQL bernomor
scripts/               Migrasi, seed, cleanup, impor, audit
deploy/                Caddyfile dan skrip backup
docs/                  Dokumentasi teknis dan produk
public/                Logo, gambar, dan aset publik
```

Aturan rekayasa yang mengikat ada di [AGENTS.md](AGENTS.md). Status
implementasi ringkas ada di [STATUS.md](STATUS.md).

---

## Mulai cepat

### Prasyarat

- **Node.js 24 atau lebih baru** dan npm. Node 24 dibutuhkan karena skrip
  migrasi dan seed menjalankan TypeScript secara langsung.
- **PostgreSQL 18** (versi terbaru juga dapat dipakai untuk pengembangan).
- Git.

### Instalasi lokal

```bash
git clone https://github.com/vaskoyudha/luminaaaa.git
cd luminaaaa
npm ci
```

Salin konfigurasi contoh, lalu sesuaikan `DATABASE_URL`:

```bash
cp .env.example .env.local
```

Untuk pengembangan lokal, `AUTH_URL` adalah `http://localhost:3000`. Jangan
pernah memasukkan kredensial asli ke repositori.

```bash
npm run db:migrate   # menerapkan seluruh migrasi PostgreSQL
npm run db:seed      # mengisi 12 modul dan 9 skenario
npm run dev          # menjalankan server pengembangan
```

Buka **[http://localhost:3000](http://localhost:3000)**.

Seed bersifat aditif; konten yang sudah ada tidak ditimpa. Untuk mengganti
konten tertentu secara eksplisit:

```bash
npm run db:seed -- content/competition.json --replace
```

Jika `LUMINA_DEMO_EMAIL` dan `LUMINA_DEMO_PASSWORD` diisi, akun demo dibuat saat
pertama kali dipakai.

### Docker Compose

```bash
cp .env.example .env.production
chmod 600 .env.production
# isi DOMAIN, AUTH_URL, POSTGRES_DB, POSTGRES_PASSWORD, APP_DB_PASSWORD

docker compose --env-file .env.production build app
docker compose --env-file .env.production up -d db
docker compose --env-file .env.production run --rm --no-deps app npm run db:migrate
docker compose --env-file .env.production run --rm --no-deps app npm run db:seed
docker compose --env-file .env.production up -d app proxy
curl -fsS "https://${DOMAIN}/api/health"
```

---

## Konfigurasi

Semua variabel dibaca di server kecuali yang memang publik. Referensi lengkap:
[`.env.example`](.env.example).

### Inti

| Variabel | Wajib | Kegunaan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Koneksi PostgreSQL untuk aplikasi. |
| `TEST_DATABASE_URL` | Tidak | Database integrasi; nama harus berakhiran `_test`. |
| `AUTH_URL` | Ya untuk OAuth | Origin publik kanonik; wajib HTTPS di produksi. |
| `GOOGLE_CLIENT_ID` | Tidak | Mengaktifkan masuk dengan Google. |
| `GOOGLE_CLIENT_SECRET` | Tidak | Secret OAuth Google; hanya di server. |
| `NODE_ENV` | Otomatis | `production` mengaktifkan cookie `Secure`. |
| `TRUST_PROXY` | `false` | Percaya `X-Lumina-Client-IP`; hanya di belakang proxy yang menimpa header. |

Callback Google: `AUTH_URL + /api/auth/google/callback`.

### AI dan orkestrasi

| Variabel | Bawaan | Kegunaan |
| --- | --- | --- |
| `LUMINA_LLM_URL` | — | Base URL provider kompatibel OpenAI. Kosong = mode templat. |
| `LUMINA_LLM_MODEL` | — | Nama model utama. |
| `LUMINA_LLM_KEY` | — | Bearer token provider; hanya di server. |
| `LUMINA_LLM_FALLBACK_MODEL` | — | Model cadangan saat model utama gagal. |
| `LUMINA_LLM_REASONING_EFFORT` | — | Tingkat penalaran model utama, jika didukung. |
| `LUMINA_LLM_FALLBACK_REASONING_EFFORT` | — | Tingkat penalaran model cadangan. |
| `LUMINA_LLM_LANES` | — | Daftar base URL dipisahkan koma; dipakai round-robin. |
| `LUMINA_LLM_LANE_KEY` | `LUMINA_LLM_KEY` | Kunci bersama untuk lane. |
| `LUMINA_AI_GLOBAL_LIMIT` | `200` | Batas global permintaan AI per menit. |
| `LUMINA_COMPANION_ORCHESTRATOR` | aktif | `0`/`false`/`off`/`no` mematikan orkestrasi. |
| `LUMINA_CONSENSUS_SCORE` | aktif | Skor konsensus antar-lane; dapat dimatikan. |
| `LUMINA_SEMANTIC_SECOND_OPINION` | aktif | Opini semantik kedua; dapat dimatikan. |
| `LUMINA_ORCHESTRATOR_DEADLINE_MS` | `120000` | Batas waktu orkestrasi, 10.000–180.000 ms. |

### Verifikasi dan operasi

| Variabel | Bawaan | Kegunaan |
| --- | --- | --- |
| `URLVET_API_URL` | `https://api.url.vet` | Layanan verifikasi tautan; `off` menonaktifkan. |
| `VERIFY_LINK` | `off` | Mengaktifkan pemeriksaan tautan. |
| `VERIFY_FILE` | `off` | Mengaktifkan reputasi hash berkas. |
| `LUMINA_DEMO_EMAIL` | — | Akun demo yang dibuat saat pertama dipakai. |
| `LUMINA_DEMO_PASSWORD` | — | Password akun demo; hanya dibaca di server. |
| `COMMUNITY_MODERATOR_IDS` | — | UUID akun moderator, dipisahkan koma. |
| `STUDIO_ALLOWED_IDS` | — | UUID akun yang boleh membuka `/studio`. |
| `STUDIO_APPEND_PROMPT` | — | Instruksi tambahan untuk agen Studio. |
| `STUDIO_WORKSPACE_ROOT` | — | Akar workspace yang boleh disentuh Studio. |

### Docker Compose

| Variabel | Wajib | Kegunaan |
| --- | --- | --- |
| `DOMAIN` | Ya | Alamat situs untuk Caddy. |
| `POSTGRES_DB` | Ya | Nama database. |
| `POSTGRES_PASSWORD` | Ya | Password superuser PostgreSQL. |
| `APP_DB_PASSWORD` | Ya | Password peran `lumina_app`; gunakan hex. |
| `APP_IMAGE` | `lumina:local` | Tag image rilis untuk rollback. |

Buat password terpisah dengan `openssl rand -hex 32`.

---

## Perintah npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan Next.js. |
| `npm run build` | Build produksi; juga menyiapkan symlink standalone. |
| `npm run start` | Menjalankan build produksi. |
| `npm run typecheck` | Pemeriksaan tipe `tsc --noEmit`. |
| `npm run lint` | Lint dan pemeriksaan format Biome. |
| `npm run lint:fix` | Memperbaiki lint dan format secara otomatis. |
| `npm run format` | Memformat berkas dengan Biome. |
| `npm test` | Menjalankan seluruh tes Jest. |
| `npm run test:watch` | Jest dalam mode watch. |
| `npm run test:coverage` | Jest dengan laporan cakupan. |
| `npm run audit:security` | Audit pola berisiko pada kode dan konfigurasi. |
| `npm run verify` | typecheck → lint → audit → test → build. Gerbang rilis. |
| `npm run db:migrate` | Menerapkan migrasi PostgreSQL bernomor. |
| `npm run db:seed` | Mengisi konten awal secara aditif. |
| `npm run db:seed -- FILE --replace` | Mengganti konten dari berkas tertentu. |
| `npm run db:seed:community` | Data demo Komunitas; jangan di produksi. |
| `npm run db:seed:community:agents` | Postingan agen contoh; jangan di produksi. |
| `npm run db:cleanup` | Menghapus sesi, state OAuth, dan counter kedaluwarsa. |
| `npm run db:import-sqlite` | Impor akun dari database SQLite lama. |
| `npm run wip` | Laporan pekerjaan yang sedang berjalan. |

---

## Panduan penggunaan

1. **Periksa.** Buka `/companion`, tempel pesan yang mencurigakan, lalu baca
   skor, tingkat risiko, sinyal, dan panel bukti.
2. **Pahami.** Ajukan pertanyaan lanjutan tentang temuan atau langkah
   berikutnya. Jawaban tidak mengubah skor.
3. **Telusuri agen.** Buka `/agen` untuk melihat agen mana yang menemukan apa
   dan berapa lama prosesnya.
4. **Pelajari.** Buka `/belajar`, pilih modul, dan selesaikan kuis. Masuk ke
   akun untuk menyimpan progres dan jadwal pengulangan.
5. **Berlatih.** Buka `/simulasi`, pilih skenario, ikuti percakapan, dan tinjau
   hasil di akhir.
6. **Berdiskusi.** Buka `/komunitas` untuk membaca. Masuk atau daftar untuk
   membuat postingan, membalas, menyimpan, dan melaporkan konten.
7. **Pantau.** Buka `/profil` setelah masuk untuk melihat progres dan hasil yang
   terkait dengan akun.

---

## Pengujian dan kualitas

Kualitas dijaga berlapis, bukan hanya di akhir:

| Lapisan | Cakupan |
| --- | --- |
| Unit dan properti | Kontrak, detektor skor, normalisasi, parser, validasi skenario. |
| Komponen | Composer, panel risiko, dialog, editor komunitas, navigasi responsif. |
| Integrasi | Store dan aksi dengan PostgreSQL nyata: sesi, progres, komunitas. |
| Kontrak API | 400/401/403/413/429/504, `no-store`, dan bentuk payload keluar. |
| Build | `next build` menangkap pelanggaran batas server/client dan cache. |
| Keamanan | `npm run audit:security` memeriksa pola berisiko dan konfigurasi. |

Menjalankan tes integrasi:

```bash
export TEST_DATABASE_URL="postgresql://lumina_app:PASSWORD@127.0.0.1:5432/lumina_test"
npm test
```

Nama database harus berakhiran `_test`; Jest memaksa satu worker agar data tidak
saling menimpa. Tanpa variabel ini, suite integrasi dilewati.

Gerbang rilis:

```bash
npm run verify
```

Tidak ada tes end-to-end browser di repositori; alur klik penuh diverifikasi
secara manual. Batasan ini disengaja agar suite tetap cepat dan deterministik.

---

## Deployment

Dua jalur didukung:

| Jalur | Cocok untuk | Ringkasan |
| --- | --- | --- |
| **Docker Compose + Caddy** | Deployment portabel | PostgreSQL, app, dan TLS dalam Compose. |
| **Native + systemd + nginx** | VPS yang sudah berjalan | `next start` di `127.0.0.1:3000`, nginx menangani TLS. |

### Urutan rilis yang benar

1. Backup database.
2. Build artifact dengan tag unik (commit SHA).
3. Jalankan `npm run db:migrate` sebagai langkah terpisah.
4. Ganti aplikasi tanpa build ulang saat start.
5. Verifikasi `/api/health` dan satu halaman perwakilan.
6. Pastikan penanda commit di bundle sama dengan artifact yang diuji.

Migrasi harus tetap kompatibel mundur agar rollback image tidak memerlukan
rollback skema.

### Catatan produksi

- **Sajikan `public/` dan `.next/static`.** Jika `next start` dijalankan dari
  `.next/standalone`, salin kedua direktori tersebut; jika tidak, HTML dan API
  hidup tetapi gambar serta chunk akan 404.
- **Aktifkan kompresi dan HTTP/2** di reverse proxy. HTML RSC dapat melewati
  1 MB sebelum kompresi.
- **Set `TRUST_PROXY=true`** hanya jika proxy menimpa header IP klien.
- **HTTPS wajib di produksi** agar cookie sesi `Secure` bekerja.
- **Jangan jalankan seed demo di produksi.**

### Kesehatan operasional

```bash
curl -fsS https://DOMAIN/api/health
systemctl status lumina        # native
docker compose ps              # compose
```

Log aplikasi tersedia melalui `journalctl -u lumina` atau `docker compose logs`.

---

## Dokumentasi

### Referensi arsitektur

| Dokumen | Isi |
| --- | --- |
| [Indeks arsitektur](docs/architecture/README.md) | Peta dokumen, invarian, dan aturan pemeliharaan. |
| [Ringkasan sistem](docs/architecture/overview.md) | Bentuk produk, prinsip, topologi, siklus request. |
| [Frontend](docs/architecture/frontend.md) | Rute, shell, komponen, token, rendering, aksesibilitas. |
| [Backend](docs/architecture/backend.md) | RSC, Server Actions, route handler, batas body, API. |
| [Model data](docs/architecture/data-model.md) | Tabel, constraint, indeks, migrasi, seed, retensi. |
| [Mesin skor](docs/architecture/scoring-engine.md) | Kontrak, detektor, matematika skor, validator, evaluasi. |
| [Companion](docs/architecture/companion.md) | Lane, orkestrasi, trace, bukti, vision, privasi. |
| [Belajar dan Simulasi](docs/architecture/learning-simulation.md) | Model konten, kuis, SRS, state machine, penilaian. |
| [Komunitas](docs/architecture/community.md) | Domain diskusi, izin, moderasi, verifikasi, batasan. |

### Dokumen lain

- [Indeks dokumentasi](docs/README.md)
- [Status implementasi](STATUS.md)
- [Aturan rekayasa](AGENTS.md)
- [Atribusi aset](ATTRIBUTION.md) dan [atribusi gambar](public/images/ATTRIBUTION.md)

---

## Batasan yang diketahui

- **Belum ada verifikasi email dan reset password.** Akun dibuat tanpa
  konfirmasi kepemilikan email; pemulihan dilakukan oleh operator.
- **Belum ada unggahan berkas, DM, realtime, atau notifikasi.** Komunitas
  sengaja dibatasi untuk lingkup ini.
- **Tidak ada tes end-to-end browser.** Alur klik diverifikasi manual.
- **AI bersifat opsional.** Tanpa provider, jawaban memakai templat dan fitur
  vision/voice tidak tersedia.
- **Asumsi satu host.** Rate limit, sesi, dan deployment mengasumsikan satu
  instance aplikasi.
- **Moderator dikonfigurasi lewat environment.** Belum ada tabel peran atau UI
  pemberian akses.
- **Bukan pengganti kanal resmi.** Hasil pemeriksaan adalah bantuan mengenali
  risiko, bukan jaminan bahwa pesan, tautan, atau tawaran aman.

---

## Kontribusi

1. Baca [AGENTS.md](AGENTS.md) dan dokumen arsitektur untuk area yang diubah.
2. Buat branch terpisah; jangan bekerja langsung di `main`.
3. Perubahan perilaku harus disertai tes dan pembaruan dokumen dalam commit yang
   sama.
4. Migrasi harus aditif dan kompatibel mundur.
5. Jangan mengirim pesan yang diperiksa ke provider AI atau menambah field
   sensitif ke payload keluar.
6. Jalankan `npm run verify` sebelum membuka pull request.
7. Jangan commit rahasia, `.env.local`, atau data pengguna.

---

## Atribusi

Lumina menggunakan perangkat lunak dan aset pihak ketiga berikut. Masing-masing
tetap mengikuti lisensinya sendiri.

- **Framework dan pustaka:** [Next.js](https://nextjs.org/),
  [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/),
  [shadcn/ui](https://ui.shadcn.com/), [Radix UI](https://www.radix-ui.com/),
  [Lucide](https://lucide.dev/), [Zod](https://zod.dev/),
  [node-postgres](https://node-postgres.com/), [Jest](https://jestjs.io/),
  [Testing Library](https://testing-library.com/), dan
  [Biome](https://biomejs.dev/). Versi lengkap ada di
  [`package.json`](package.json).
- **Tampilan Komunitas:** adaptasi tata letak
  [ccrsxx/twitter-clone](https://github.com/ccrsxx/twitter-clone), berlisensi
  MIT.
- **Verifikasi tautan:** [url.vet](https://github.com/urlvet/urlvet), layanan
  terpisah berlisensi AGPL-3.0; sumber data ancamannya dapat memiliki ketentuan
  tersendiri.
- **Referensi desain:** [AppNext](https://appnext.framer.website/) untuk sistem
  desain aplikasi dan aset/tampilan Powder pada landing.
- **Foto:** beberapa potret berasal dari Unsplash; sumber tiap foto dan
  lisensinya dicatat di [atribusi gambar](public/images/ATTRIBUTION.md).

---

## Lisensi

Repositori ini privat dan tidak menerbitkan lisensi open source. Hubungi pemilik
repositori untuk pertanyaan penggunaan, distribusi, atau komersialisasi.

---

<p align="center"><strong>Lumina</strong> · Kenali polanya, ambil keputusan dengan lebih yakin.</p>
