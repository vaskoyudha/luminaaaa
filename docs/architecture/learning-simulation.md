# Belajar dan Simulasi

> Dua permukaan yang mengubah pengetahuan menjadi kebiasaan: **Belajar** memberi
> materi dan ulangan, **Simulasi** menguji keputusan di bawah tekanan. Keduanya
> menyimpan progres per akun di PostgreSQL.

---

## Model konten

Konten tidak ditulis langsung ke tabel. Sumbernya JSON, lalu di-seed.

| Sumber | Isi |
| --- | --- |
| `content/competition.json` | Bundle modul, kuis, dan skenario awal. |
| `src/data/modul-01.ts` … `modul-12.ts` | Definisi modul untuk tipe dan seed. |
| `src/data/kurikulum.ts` | Katalog dan status ketersediaan. |
| `src/data/patterns.ts` | Taksonomi pola (24 pola). |
| `src/lib/content/schema.ts` | Skema Zod yang memvalidasi bundle. |

Tabel:

- `learning_modules` — `no`, `metadata jsonb`, `content jsonb`.
- `simulation_scenarios` — `id`, `module_no`, `payload jsonb`.

Aturan kejujuran:

- Modul tanpa `content` berstatus **Segera**, bukan halaman kosong.
- Level simulasi yang belum jadi ditandai **Rencana**, tidak dimainkan seolah
  selesai.

---

## Belajar

### Katalog dan modul

`/belajar` menampilkan katalog dari database; `/belajar/[modul]` merender isi
modul. Status "lengkap" diturunkan dari konten yang tersedia, bukan teks statis.

Setiap modul berisi:

- anatomi modus;
- contoh pesan;
- checklist tanda bahaya;
- kuis pilihan ganda dengan pembahasan;
- langkah pelaporan.

### Jalur belajar

`nextStep()` (`src/lib/learning/path.ts`) memilih satu langkah berikutnya dengan
prioritas:

1. **review** — pola yang sudah jatuh tempo.
2. **remediation** — pola yang sering salah.
3. **module** — modul berikutnya yang siap.
4. **practice** — latihan campuran.
5. **done** — tidak ada yang mendesak.

Langkah membawa `reason` yang bisa dibaca pengguna, bukan skor samar.

### Pengulangan berjarak

`src/lib/learning/review.ts`:

| Kotak | Interval |
| --- | --- |
| 0 | 1 hari |
| 1 | 3 hari |
| 2 | 7 hari |
| 3 | 14 hari |
| 4 | 30 hari |

- Jawaban benar menaikkan kotak (maksimal 4).
- Jawaban salah mengembalikan ke kotak 0.
- `dueDate()` memakai aritmetika kalender UTC agar tanggal jatuh tempo sama di
  semua perangkat.
- Riwayat benar/salah dihitung kumulatif per pola.

Data: `learning_reviews` (PK `user_id, pattern_id`) dan `learning_attempts`
(`kind = quiz | review`).

### Penilaian kuis

Kuis dinilai **ulang di server** saat disimpan. Klien boleh menampilkan umpan
balik, tetapi progres hanya diterima bila `score <= total`, `total > 0`, dan
jawaban cocok dengan kunci modul.

### Latihan campuran

`/belajar/latihan` menarik soal dari beberapa modul, dengan fokus opsional pada
satu pola (`?pola=`). Hasilnya masuk ke `learning_attempts` dan memperbarui
kotak ulangan.

### Tutor

`src/lib/learning/tutor.ts` menyusun konteks dan fallback untuk pertanyaan tentang
materi. Tutor tidak mengubah progres; ia hanya menjelaskan.

---

## Simulasi

### Katalog dan skenario

`/simulasi` menampilkan skenario yang tersedia; `/simulasi/[id]` menjalankan
runner. Setiap skenario divalidasi terhadap skema kontrak sebelum bisa dimainkan.

| Elemen | Arti |
| --- | --- |
| `mode` | `santai` atau `tantangan`. |
| `outcome` | `success`, `recovery`, `compromised`, `failed`. |
| `decisions` | Pilihan pengguna beserta konsekuensinya. |
| Timer intrusi | Batas waktu yang dipaksakan server. |

### Otoritas server

- Timer dimulai dan dicatat server (`simulation_intrusion_timers`).
- Kegagalan berbasis timer hanya diterima bila waktu terima server masuk akal.
- Hasil disimpan per percobaan (`attempt_id`), bukan menimpa hasil lama.

### Alur runner

```mermaid
stateDiagram-v2
    [*] --> Intro
    Intro --> Chat: mulai
    Chat --> Choice: node keputusan
    Choice --> Chat: konsekuensi
    Chat --> Result: selesai / timer habis
    Result --> [*]: simpan attempt
```

Runner memakai komponen chat simulasi (`src/components/simulasi/chat/*`) dengan
gaya percakapan; bukan pesan asli pengguna.

---

## Progres per akun

| Endpoint | Isi |
| --- | --- |
| `GET /api/account/progress` | Progres belajar, ulangan, hasil simulasi. |
| `GET /api/account` | Ringkasan akun. |

Komponen klien memakai `account-progress-context.tsx` agar beberapa panel tidak
meminta data yang sama berulang kali.

Tanpa sesi, progres tidak tersimpan; halaman tetap bisa dibaca, tetapi tidak ada
riwayat.

---

## Batas yang diketahui

- Hanya sebagian skenario yang playable; sisanya "Rencana".
- Tidak ada unggahan atau sertifikat.
- Penguasaan tidak dinyatakan sebagai persentase karangan; profil menampilkan
  bukti (modul selesai, kotak ulangan, percobaan).
- Timer tidak bisa dipercepat atau dimanipulasi dari klien.

---

## Tes

| Perilaku | Berkas |
| --- | --- |
| Jalur dan prioritas langkah | `src/lib/learning/path.test.ts` |
| Interval dan penjadwalan ulangan | `src/lib/learning/review.test.ts` |
| Validasi konten | `src/lib/content/schema.test.ts` |
| Kuis di komponen | `src/components/belajar/quiz.test.tsx` |
| Runner simulasi | `src/app/(chat)/simulasi/[id]/Runner.test.tsx` |
| Validasi skenario | `src/lib/simulasi/validate.test.ts` |
