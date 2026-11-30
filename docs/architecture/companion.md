# Companion

> Companion adalah pintu masuk produk: **periksa, pahami, bertindak**. Ia
> menyatukan mesin skor deterministik, panel bukti, orkestrasi agen opsional, dan
> percakapan yang tidak pernah mengirim pesan asli ke server.

---

## Lane percakapan

Routing diputuskan deterministik di `src/lib/companion/turn.ts` **sebelum**
scoring. Ini mencegah cerita atau pertanyaan diperlakukan sebagai pesan scam.

| Lane | Pemicu | Yang terjadi |
| --- | --- | --- |
| `periksa` | Teks yang tampak seperti pesan/tautan/lowongan. | Jalankan engine, tampilkan kartu skor + panel bukti. |
| `tanya` | Pertanyaan tentang temuan atau istilah. | Jawaban tanpa kartu skor; skor tidak berubah. |
| `lanjutan` | Permintaan langkah berikutnya atas temuan sebelumnya. | Saran, tanpa menghitung ulang. |
| `obrolan` | Sapaan/cerita tanpa pesan untuk diperiksa. | Jawaban empatik; tidak ada trace agen. |
| `job-search` | Permintaan eksplisit mencari lowongan. | Tool lowongan; bukan pemeriksaan pesan. |
| `report` | Permintaan draf laporan. | Tool laporan + kanal resmi. |

Riwayat percakapan diteruskan lintas lane, tetapi **giliran yang pernah
diperiksa difilter** dari riwayat yang dikirim ke model.

---

## Orkestrasi agen

Aktif secara default (`LUMINA_COMPANION_ORCHESTRATOR`). Bila dimatikan, Companion
kembali ke satu panggilan suara.

```mermaid
sequenceDiagram
    autonumber
    participant C as Klien
    participant O as Orchestrator
    participant P as Planner
    participant S as Spesialis (paralel)
    participant Y as Synthesizer
    participant E as Engine

    C->>E: skor deterministik (lokal)
    C->>O: POST /api/companion/orchestrate (SSE)
    O->>P: rencana pemeriksaan
    P-->>O: agen yang relevan
    par
        O->>S: Message / Link / Identity / …
    end
    S-->>O: temuan + kutipan
    O->>E: validasi sinyal
    O->>Y: sintesis bahasa
    Y-->>C: event stream
    C->>C: tampilkan setelah `done`
```

Delapan spesialis (`src/lib/orchestrator/agents.ts`):

| Agen | Fokus |
| --- | --- |
| Message Agent | Aturan pesan inti, desakan, permintaan rahasia. |
| Link Agent | Tautan, domain, homoglyph, punycode. |
| Identity Agent | Ketidakcocokan identitas, otoritas palsu. |
| Conversation Agent | Kombinasi vektor lintas giliran. |
| Lowongan Agent | Lowongan tugas berbayar, deposit. |
| Marketplace Agent | Transaksi di luar marketplace. |
| QRIS Agent | Stiker QR, permintaan scan. |
| Evidence Agent | Bundel bukti dan timeline. |

Struktur trace dan label fase: `src/lib/contracts/agent-run.ts` (`STAGE_LABEL`).
Label termasuk Injection Agent, Email Agent, Validator, Verifikasi lanjutan,
Rencana verifikasi, delapan spesialis, Scoring Orchestrator, Penyusun bahasa, dan
Pencari Lowongan.

### Deadline dan kegagalan

| Kendali | Nilai |
| --- | --- |
| Deadline seluruh run | `LUMINA_ORCHESTRATOR_DEADLINE_MS` (default 120000, maks 180000) |
| Perilaku saat deadline | Turn selesai dengan hasil yang sudah ada; agen yang belum selesai ditandai |
| Planner gagal | `planner_source = fallback`; agen inti tetap berjalan |
| Provider 429/5xx | Retry ke `LUMINA_LLM_FALLBACK_MODEL` bila dikonfigurasi |

---

## Panel bukti

Panel hanya mencetak temuan engine dan temuan agen yang lolos validasi.

- **Kutipan persis.** Sorotan menghubungkan temuan ke substring teks asli.
- **Cakupan.** Setiap detektor menyatakan diperiksa, dilewati, atau tidak
  menemukan apa pun beserta alasannya.
- **Tanpa label "belum aktif".** Agen yang tidak melapor menyebut `dilewati`.
- **Skor ditahan.** Selama run berjalan, panel menampilkan "Agen sedang
  memeriksa" tanpa angka; hasil muncul setelah `done`.

Komponen utama: `agent-run.tsx`, `panel-ledger-view.tsx`, `process-trace.tsx`,
`signal-panel.tsx`.

---

## Tool

| Tool | Kontrak | Efek samping |
| --- | --- | --- |
| `summary` | Ringkasan temuan | Tidak mengubah skor. |
| `report` | Draf laporan + kanal | Tidak mengirim apa pun; pengguna memilih kanal. |
| `check_link` | Verifikasi satu URL | Hanya URL yang dikirim ke url.vet. |
| `job_search` | Pencarian korpus lowongan | Hanya membaca korpus. |

Kontrak tool ada di `src/lib/contracts/tool.ts`. Tool dipanggil hanya atas
permintaan eksplisit; `job_search` tidak berjalan pada pemeriksaan biasa.

---

## Vision

`POST /api/companion/vision` adalah **satu-satunya route yang menerima piksel**.
Ia hanya menyalin teks dari gambar.

- Kontrak tidak punya field `score`, `risk`, atau `signal`.
- Hasil OCR kembali masuk ke `scoreText()` di perangkat.
- Maksimal tiga gambar per pesan.
- Gambar tidak disimpan.

## Voice

`POST /api/companion/voice` memakai streaming dan membawa temuan. Skema payload
tidak punya field pesan asli atau kutipan bukti. Route ini dipisah dari `answer`
agar tes streaming tidak saling mengganggu.

---

## Riwayat dan privasi

| Data | Disimpan? | Catatan |
| --- | --- | --- |
| Metadata percakapan | Ya, per akun | Judul, jumlah giliran, risiko terakhir, waktu. |
| Transkrip ternormalisasi | Ya (migrasi 013) | Array giliran yang disanitasi; dipakai agar percakapan lintas perangkat konsisten. |
| Byte lampiran | **Tidak** | Hanya nama, ukuran, dan MIME. |
| Kutipan pesan yang diperiksa | **Tidak** | Tidak pernah masuk server. |
| Blob URL / kunci OCR lokal | **Tidak** | Dilarang oleh komentar kolom. |

Membuka riwayat di perangkat lain memulihkan transkrip ternormalisasi, bukan
file asli. Lampiran harus dipilih ulang.

---

## Menambah lane atau agen

Checklist:

- [ ] Lane baru punya aturan routing deterministik dan tes.
- [ ] Agen baru punya `SpecialistSpec` dengan prompt, label, dan bukti.
- [ ] Stage baru bersifat aditif di `StageId`.
- [ ] Panel bukti tetap menampilkan setiap agen yang berjalan.
- [ ] Perbarui [../agent-orchestration.md](../agent-orchestration.md) dan
      [../companion-routing.md](../companion-routing.md).
