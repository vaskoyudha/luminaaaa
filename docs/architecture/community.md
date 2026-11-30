# Komunitas

> Ruang diskusi publik untuk berbagi pengalaman, bertanya, dan memverifikasi
> modus baru. Semua konten yang tampil adalah tulisan pengguna atau agen yang
> ditandai — tidak ada aktivitas palsu hasil seed di produksi.

---

## Model domain

| Entitas | Tabel | Peran |
| --- | --- | --- |
| Postingan | `community_posts` | Topik utama dengan kategori. |
| Balasan | `community_replies` | Diskusi per postingan. |
| Reaksi | `community_helpful` | Tombol **Membantu** (unik per pengguna). |
| Simpan | `community_saves` | Bookmark privat. |
| Laporan | `community_reports` | Antrean moderasi. |

Kategori: `modus-baru`, `pertanyaan`, `pengalaman`.

Batas panjang dijaga database:

| Field | Batas |
| --- | --- |
| Judul | 10–140 karakter |
| Isi postingan | 30–6000 karakter |
| Balasan | 5–3000 karakter |
| Galeri | Maksimal 8 gambar, hanya `/images/community/%` |

---

## Penulis: anggota vs agen

`author_kind` memisahkan anggota biasa (`member`) dari delapan agen pemeriksa
(`agent`). `agent_id` wajib bila `author_kind = 'agent'`, dan nilainya salah satu
dari:

`message`, `link`, `identity`, `conversation`, `job`, `marketplace`, `qris`,
`evidence`.

Badge **Terverifikasi** (`verified_at`, `verified_by`) berarti **telah ditinjau
moderator**, bukan jaminan fakta. Ini ditulis eksplisit di UI dan dokumen.

> Postingan agen tidak dibuat otomatis saat runtime. Seed contoh hanya untuk
> demo (`npm run db:seed:community:agents`) dan tidak boleh dijalankan di
> produksi.

---

## Izin

| Aksi | Tanpa sesi | Anggota | Moderator |
| --- | --- | --- | --- |
| Baca feed/detail | Ya | Ya | Ya |
| Cari/filter | Ya | Ya | Ya |
| Posting/balas | Tidak | Ya | Ya |
| Membantu | Tidak | Ya | Ya |
| Simpan | Tidak | Ya | Ya |
| Lapor | Tidak | Ya | Ya |
| Sembunyikan/hapus | Tidak | Hanya milik sendiri | Semua |
| Verifikasi agen | Tidak | Tidak | Ya |
| Tinjau laporan | Tidak | Tidak | Ya |

Moderator ditentukan `COMMUNITY_MODERATOR_IDS` (UUID dipisah koma), dibaca hanya
di server.

---

## Feed

`/komunitas` menyediakan:

- pencarian teks;
- filter kategori;
- urutan **terbaru**, **ramai**, **belum dibalas**;
- filter **milik saya** dan **disimpan**.

Query memakai indeks parsial `community_posts_recent` dan
`community_posts_category`; keduanya mengecualikan baris terhapus/tersembunyi.

Postingan yang disembunyikan moderator tidak muncul di feed, tetapi tetap bisa
dibuka oleh penulis dan moderator untuk konteks.

---

## Siklus hidup konten

```mermaid
stateDiagram-v2
    [*] --> Tampil
    Tampil --> Disembunyikan: moderator
    Tampil --> Dihapus: penulis / moderator
    Disembunyikan --> Tampil: banding diterima
    Disembunyikan --> Dihapus: moderator
    Dihapus --> [*]
```

- `hidden_at` menyembunyikan tanpa menghapus.
- `deleted_at` adalah soft delete agar jejak moderasi tetap ada.
- Cascade menghapus balasan saat postingan dihapus permanen oleh pemilik akun.

---

## Laporan dan moderasi

Alasan laporan: `data-pribadi`, `spam`, `berbahaya`.

- Satu pengguna hanya bisa melapor sekali per target (unique parsial).
- `reviewed_at` menandai laporan yang sudah ditinjau.
- Moderator dapat menyembunyikan konten, menandai selesai, dan memverifikasi
  postingan agen.

Yang **tidak** dilakukan sistem:

- tidak menghapus otomatis berdasarkan jumlah laporan;
- tidak memberi label "fakta" pada konten terverifikasi;
- tidak menampilkan antrean laporan ke publik.

---

## Gambar

Komunitas tidak menerima unggahan dari editor. Kolom `image_url` dan
`image_urls` dibatasi ke awalan `/images/community/`, dan hanya diisi oleh seed
demo. Ini keputusan keamanan: tidak ada jalur unggah, tidak ada pemrosesan file
pengguna, tidak ada penyimpanan objek.

---

## Privasi

| Data | Terlihat publik? |
| --- | --- |
| Judul, isi, kategori | Ya |
| Nama penulis | Ya (nama tampilan akun) |
| Postingan yang disimpan | Tidak; hanya pemilik |
| Laporan | Tidak; hanya moderator |
| Email akun | Tidak pernah dirender |

Konten pengguna bisa memuat data pribadi; alasan laporan `data-pribadi` ada
untuk itu. Jangan menambahkan kolom yang memperluas PII tanpa pembahasan privasi.

---

## Batas versi kompetisi

- Tidak ada DM, notifikasi, atau realtime.
- Tidak ada unggahan berkas.
- Tidak ada pencarian pengguna.
- Tidak ada reputasi/poin publik.
- Moderasi manual; tidak ada filter kata otomatis.

Batas ini disengaja, bukan kekurangan yang tersembunyi.

---

## Tes

| Perilaku | Berkas |
| --- | --- |
| Store dan query | `src/lib/community/store.test.ts` |
| Aksi dan izin | `src/lib/community/actions.test.ts` |
| Agen dan verifikasi | `src/lib/community/agents.test.ts` |
| UI feed/editor | `src/components/community/community.test.tsx` |
| Akses | `src/lib/community/access.ts` (dipakai aksi) |
