# Dokumentasi Lumina

> **Kenali penipuannya sebelum uangnya hilang.**
> Lumina adalah ruang kerja untuk memeriksa pesan mencurigakan, memahami modus,
> berlatih mengambil keputusan, dan berbagi pengalaman — dengan penilaian risiko
> yang deterministik dan dapat diaudit.

Repositori ini punya satu aturan dokumentasi: **dokumen menjelaskan perilaku
yang benar-benar berjalan di kode, bukan rencana yang belum dipasang.** Jika
keduanya berbeda, kode menang dan dokumen harus diperbaiki di PR yang sama.

---

## Peta dokumentasi

### Arsitektur

| Dokumen | Pertanyaan yang dijawab |
| --- | --- |
| [Indeks arsitektur](architecture/README.md) | Dari mana mulai, invarian apa yang mengikat, bagaimana memelihara dokumen. |
| [Ringkasan sistem](architecture/overview.md) | Bentuk produk, topologi, siklus hidup request, batas kepercayaan. |
| [Frontend](architecture/frontend.md) | Rute, shell, komposisi komponen, token, rendering, aksesibilitas. |
| [Backend](architecture/backend.md) | RSC, Server Actions, route handler, auth, batas body, kuota. |
| [Model data](architecture/data-model.md) | Semua tabel, constraint, indeks, migrasi, seed, retensi. |
| [Mesin skor](architecture/scoring-engine.md) | Kontrak, sembilan detektor, matematika skor, validator, evaluasi. |
| [Companion](architecture/companion.md) | Routing lane, orkestrasi agen, trace, bukti, voice/vision, privasi. |
| [Belajar dan Simulasi](architecture/learning-simulation.md) | Model konten, kuis, SRS, state machine, penilaian server. |
| [Komunitas](architecture/community.md) | Domain diskusi, izin, moderasi, verifikasi, batasan. |
| [Pemindai lowongan](architecture/loker.md) | Pipeline crawl, adapter, dua verdict, lock, penjadwalan. |
| [Keamanan dan privasi](architecture/security-privacy.md) | Threat model, auth, otorisasi, rate limit, batas data. |
| [Operasi](architecture/operations.md) | Build, deploy, migrasi, backup, restore, rollback, observasi. |
| [Pengujian](architecture/testing.md) | Lapisan tes, database integrasi, gerbang rilis. |
| [Keputusan](architecture/decisions.md) | ADR ringkas dan konsekuensinya. |
| [Glosarium](architecture/glossary.md) | Istilah produk dan penipuan yang dipakai di kode. |

### Produk, fitur, dan panduan

| Dokumen | Isi |
| --- | --- |
| [Rencana produk](plan.md) | Sumber kebenaran produk: prinsip, permukaan, ruang lingkup, non-goal. |
| [Autentikasi](auth.md) | Email/password, Google OAuth, sesi, pencabutan, batas hosting. |
| [Database Belajar](learning-database.md) | Materi, kuis, progres, ulangan, hasil simulasi di PostgreSQL. |
| [Komunitas](community.md) | Aturan ruang diskusi, peran, moderasi, dan batas lomba. |
| [Verifikasi tautan](link-verification.md) | url.vet, reputasi tautan/berkas, apa yang dikirim dan tidak. |
| [Pencarian lowongan](loker-tool.md) | Dua verdict, pipeline, filter, dan arti tiap label. |
| [Panduan lowongan](loker-tool-guide.md) | Cara membaca kartu lowongan tanpa salah paham. |
| [Orkestrasi agen](agent-orchestration.md) | Planner, spesialis, synthesizer, konsensus, deadline. |
| [Routing Companion](companion-routing.md) | Kapan giliran diperiksa, dijawab, atau diberi tool. |
| [Template laporan](report-template.md) | Kanal pelaporan, kontak terverifikasi, batas formulir lintas-origin. |
| [Deployment](deploy.md) | Docker Compose, systemd/native, TLS, backup, rollback, cutover. |
| [Sistem desain AppNext](design-system/appnext.md) | Palet terukur, tipografi, radius, bayangan, aturan token. |
| [Eksekusi 10 November](plans/execution-2026-11-10.md) | Apa yang dipasang dan apa yang sengaja ditunda. |

---

## Jalur baca

### Kontributor baru

1. [Ringkasan sistem](architecture/overview.md) — bentuk besar dan batasnya.
2. [Frontend](architecture/frontend.md) dan [Backend](architecture/backend.md) —
   bagaimana satu klik berjalan dari komponen ke database.
3. [Model data](architecture/data-model.md) — bentuk data yang tidak boleh
   ditebak.
4. [Mesin skor](architecture/scoring-engine.md) — inti produk yang tidak boleh
   diubah tanpa bukti.
5. [Pengujian](architecture/testing.md) — cara membuktikan perubahan.

### Peninjau desain dan produk

1. [Rencana produk](plan.md)
2. [Sistem desain AppNext](design-system/appnext.md)
3. [Companion](architecture/companion.md) dan [Belajar dan Simulasi](architecture/learning-simulation.md)
4. [Komunitas](architecture/community.md)

### Operator dan rilis

1. [Operasi](architecture/operations.md)
2. [Deployment](deploy.md)
3. [Keamanan dan privasi](architecture/security-privacy.md)
4. [Pengujian](architecture/testing.md)

### Peninjau keamanan

1. [Keamanan dan privasi](architecture/security-privacy.md)
2. [Model data](architecture/data-model.md)
3. [Verifikasi tautan](link-verification.md)
4. [Autentikasi](auth.md)

---

## Invarian yang mengikat seluruh dokumen

Invarian ini bukan preferensi. Melanggarnya berarti produk berbohong kepada
pengguna.

1. **Skor deterministik.** Skor, risiko, dan sinyal dihitung mesin TypeScript
   murni tanpa I/O, jam, atau randomness. Model bahasa hanya menjelaskan.
2. **Skor engine tetap terlihat.** Konsensus agen boleh menetapkan skor akhir
   hanya setelah dua agen berbeda sepakat pada pola yang sama dan mengutip bukti;
   angka engine tetap ditampilkan beserta asal skornya.
3. **Pesan yang diperiksa tidak meninggalkan perangkat.** Yang boleh keluar
   hanyalah pertanyaan pengguna, digest temuan tanpa kutipan, URL yang dipilih
   eksplisit, dan hash berkas.
4. **Migrasi adalah satu-satunya DDL.** Aplikasi tidak pernah membuat tabel saat
   runtime. Migrasi harus kompatibel mundur agar rollback image tidak butuh
   rollback skema.
5. **Bukti adalah substring persis.** Setiap sinyal membawa kutipan dari teks
   asli; validator menolak bukti yang tidak cocok.
6. **Tidak ada agen yang mengarang.** Agen yang tidak menemukan apa pun memilih
   diam dan menyebut alasannya, bukan mengisi panel dengan tebakan.
7. **Konten yang belum jadi ditandai.** Modul berstatus "Segera", level simulasi
   "Rencana"; tidak ada stub yang dimainkan seolah selesai.
8. **Satu token ground per permukaan.** `--lumina-*` kanonik, `.appnext` untuk
   aplikasi, `.landing[data-theme]` untuk marketing. Jangan mencampur hex lokal.

---

## Konvensi penulisan

- **Bahasa:** Indonesia untuk dokumen produk dan arsitektur; identifier kode,
  nama berkas, nama kolom, dan istilah teknis tetap dalam bentuk aslinya.
- **Rujukan kode:** tulis path lengkap dengan `file:line` bila menunjuk baris
  tertentu, misalnya `src/lib/scoring/score.ts:647`.
- **Diagram:** Mermaid di dalam blok berpagar. Jangan memakai gambar yang tidak
  bisa di-diff.
- **Status:** gunakan kata **aktif**, **opsional**, **dimatikan**, **rencana**.
  Jangan memakai "sudah" tanpa bukti di kode atau tes.
- **Angka:** angka evaluasi berasal dari `runEval()`, bukan dari proposal. Sertakan
  tanggal pengukuran dan ukuran korpus.
- **Tanpa emoji** di dokumen teknis. Ikon hanya di UI.

---

## Memelihara dokumentasi

Dokumentasi adalah bagian dari definisi selesai.

| Perubahan kode | Dokumen yang wajib ikut berubah |
| --- | --- |
| Migrasi baru | [Model data](architecture/data-model.md), [Operasi](architecture/operations.md) |
| Detektor atau bobot skor | [Mesin skor](architecture/scoring-engine.md), angka evaluasi |
| Route atau kontrak API | [Backend](architecture/backend.md) |
| Token atau komponen desain | [Sistem desain](design-system/appnext.md), [Frontend](architecture/frontend.md) |
| Variabel environment | [Operasi](architecture/operations.md), [Deployment](deploy.md) |
| Alur agen | [Orkestrasi agen](agent-orchestration.md), [Companion](architecture/companion.md) |
| Perubahan privasi | [Keamanan dan privasi](architecture/security-privacy.md) |

Checklist PR dokumentasi:

- [ ] Setiap tautan relatif menunjuk berkas yang ada.
- [ ] Setiap perintah yang ditulis benar-benar ada di `package.json`.
- [ ] Setiap tabel/kolom cocok dengan `migrations/`.
- [ ] Tidak ada klaim akurasi tanpa tanggal dan ukuran korpus.
- [ ] Tidak ada rahasia, token, atau kredensial di contoh.

> **Catatan kejujuran.** Dokumen ini sengaja menandai batas yang diketahui:
> verifikasi email belum ada, tidak ada tes end-to-end browser, korpus lowongan
> bukan indeks live, dan "aman dilamar" bukan jaminan. Batas yang ditulis adalah
> fitur, bukan cacat yang disembunyikan.
