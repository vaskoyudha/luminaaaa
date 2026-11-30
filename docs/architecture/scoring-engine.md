# Mesin skor

> **Skor adalah kebenaran produk.** Ia deterministik, bisa diaudit, dan tidak
> pernah berasal dari model bahasa.

Mesin berada di `src/lib/scoring/`. Satu-satunya fungsi yang menghasilkan angka
adalah `scoreText()` (`src/lib/scoring/score.ts:647`).

---

## Kontrak

```ts
// src/lib/contracts/score.ts (ringkas)
type Signal = {
  label: string;
  weight: number;        // 0..1
  evidence: string;      // substring persis dari teks
  agent: AgentId;
  ruleId?: string;
};

type ScoreResult = {
  score: number;         // 0..100 bulat
  risk: "bersih" | "rendah" | "mencurigakan" | "tinggi";
  signals: Signal[];
  modus: string;         // id modus atau "tidak-dikenali"
  advice: string[];      // 1..4 langkah
};
```

`scoreWithTrace()` mengembalikan `TracedScore`, yaitu hasil plus jejak per
detektor. Jejak dipakai panel bukti; ia tidak mengubah verdict.

---

## Pipeline

```mermaid
flowchart LR
    T[Teks] --> N[Normalisasi + peta span]
    N --> D1[Injection]
    N --> D2[Email]
    N --> D3[Message + Fingerprint]
    N --> D4[Link]
    N --> D5[Identity]
    N --> D6[Conversation]
    N --> D7[Job]
    N --> D8[Marketplace]
    N --> D9[QRIS]
    D1 --> A[Akumulasi]
    D2 --> A
    D3 --> A
    D4 --> A
    D5 --> A
    D6 --> A
    D7 --> A
    D8 --> A
    D9 --> A
    A --> M[Klasifikasi modus]
    A --> V[Validator]
    M --> V
    V --> R[ScoreResult]
```

Urutan detektor dideklarasikan di `src/lib/scoring/detector-ids.ts` dan dipakai
UI; mesin memakai `DETECTOR_RUN_ORDER` yang dibandingkan oleh tes agar keduanya
tidak melenceng.

| Detektor | Fokus | Catatan |
| --- | --- | --- |
| `injection` | Instruksi untuk mengabaikan aturan, prompt injection. | Dijalankan lebih dulu. |
| `email` | Header, pengirim, permintaan pembayaran lewat email. | Termasuk BEC. |
| `message` | Aturan pesan inti + fingerprint. | Aturan paling banyak. |
| `link` | Tautan mencurigakan, IP literal, punycode, homoglyph. | Mengekstrak URL dulu. |
| `identity` | Ketidakcocokan identitas, otoritas palsu. | Bergerbang konteks. |
| `conversation` | Kombinasi vektor bahaya lintas giliran. | Butuh `turns` sebelumnya. |
| `job` | Lowongan tugas berbayar, deposit. | |
| `marketplace` | Transaksi di luar marketplace, DP. | |
| `qris` | Stiker QR, permintaan scan. | |

> `evidence` bukan detektor skor; ia agen yang menyusun bundel bukti untuk panel
> dan laporan.

---

## Matematika skor

Sinyal digabung dengan **probabilistic OR**, bukan penjumlahan:

```text
sisa = Π (1 - wᵢ)          untuk setiap bobot sinyal
skor = round((1 - sisa) × 100)
```

Konsekuensi:

- Sinyal independen saling memperkuat tanpa melewati 100.
- Sinyal duplikat dengan label sama dibuang, menyisakan bobot terbesar
  (`dedupe`).
- Bobot 0.6 saja memberi 60 (`mencurigakan`), bukan 60 + bobot lain.
- Bobot 1.0 memaksa 100.

### Band risiko

| Skor | Risiko |
| --- | --- |
| 0–19 | `bersih` |
| 20–39 | `rendah` |
| 40–69 | `mencurigakan` |
| 70–100 | `tinggi` |

### Hard rules

`HARD_RULES` di `src/lib/scoring/message.ts` dapat memaksa band tinggi, misalnya
permintaan OTP/PIN/password. Hard rule tidak boleh dipakai untuk menaikkan skor
pesan biasa.

### Klasifikasi modus

`classifyModus()` memetakan aturan dan konteks ke 12 modus:

`apk-whatsapp`, `fake-call`, `investasi-bodong`, `jual-beli-palsu`,
`love-scam`, `lowongan-tugas-berbayar`, `musiman-catut-institusi`,
`phishing-tautan`, `pinjol-fiktif`, `quishing-qris`, `social-engineering`,
`undian-hadiah-palsu`.

Aturan khusus menang atas kata kunci umum (mis. permintaan seed phrase crypto →
`investasi-bodong`, bukan "sosial").

### Saran

`adviceFor()` mengembalikan **1–4 langkah**. Aturan spesifik menang; jika tidak
ada, dipakai saran per modus; fallback terakhir untuk modus tak dikenal.

---

## Normalisasi dan bukti

`normalizeWithMap()` menyatukan variasi penulisan (leetspeak, spasi, unicode)
sambil menyimpan peta span ke teks asli. Karena itu `evidence` selalu substring
persis dari **teks asli**, bukan teks normalisasi.

Validator (`src/lib/scoring/validate.ts`) menegaskan:

1. Minimal satu sinyal.
2. Setiap `evidence` adalah substring persis.
3. Urutan sinyal mengikuti urutan detektor.
4. `advice` terdiri dari 1–4 langkah.
5. Sinyal sejenis digabung; bukti dinyatakan **cukup**, **tipis**, atau
   **bertentangan**.

Validator tidak menaikkan skor. Ia menahan keyakinan palsu: kasus dengan satu
mekanisme lemah di bawah 39 disebut `tipis`.

---

## Determinisme

Mesin tidak boleh:

- memanggil jaringan;
- membaca jam atau `Date.now()`;
- memakai `Math.random()`;
- membaca environment.

Tes determinisme menjalankan input yang sama dua kali dan membandingkan keluaran
secara struktural. Detektor yang butuh waktu atau I/O harus dipisah ke
`src/lib/verify/` dan hasilnya masuk sebagai `extraSignals`.

---

## Skor konsensus

`authorScore()` (`src/lib/scoring/score.ts:510`) adalah satu-satunya jalur
alternatif. Aturannya:

1. Minimal **dua agen berbeda** sepakat pada pola yang sama.
2. Masing-masing mengutip bukti yang lolos validasi laporan.
3. Baru setelah itu Lumina boleh menetapkan skor akhir.
4. **Skor engine tetap ditampilkan**, dan `source` menandai asal angka.

Permintaan OTP/PIN/password tetap memaksa band tinggi. Model tidak boleh
mengarang sinyal. Fitur ini aktif secara default dan dapat dimatikan dengan
`LUMINA_CONSENSUS_SCORE=0`.

---

## Opini kedua semantik

`LUMINA_SEMANTIC_SECOND_OPINION` (default aktif) menjalankan satu panggilan model
kedua **hanya bila skor engine di bawah 40**. Opini ini:

- tidak pernah menurunkan atau mengganti skor resmi;
- hanya boleh menambah sinyal yang punya kutipan persis;
- tidak berjalan bila skor sudah tinggi.

Matikan dengan `LUMINA_SEMANTIC_SECOND_OPINION=0`.

---

## Evaluasi

Klaim akurasi berasal dari `runEval()` (`src/lib/scoring/eval.ts`) pada korpus
120 kasus (60 scam / 60 sah), bukan dari proposal.

| Ukuran | Korpus 57 (8 Nov) | Korpus 120 (10 Nov) | Target |
| --- | --- | --- | --- |
| Scam tertangkap (`mencurigakan`/`tinggi`) | 29/29 | **60/60** | ≥ 90% |
| Scam langsung `tinggi` | 25/29 | **49/60** | — |
| False positive pada pesan sah | 0/28 | **0/60** | ≤ 5% |
| Klasifikasi modus benar | 25/29 | **56/56** | ≥ 85% |
| CPU terlambat per kasus | < 50 ms | **< 1 ms** | < 50 ms |

Batas yang diakui: sebelas scam berhenti di `mencurigakan`, bukan `tinggi`;
verifikasi jaringan (RDAP, blocklist, reputasi hash) tidak diukur karena mati
secara bawaan.

Menjalankan evaluasi:

```bash
npm test -- src/lib/scoring/score.bench.test.ts
npm test -- src/lib/scoring/eval.test.ts
```

---

## Menambah atau mengubah detektor

Checklist wajib:

- [ ] Tambahkan/ubah aturan di berkas detektor, bukan di `score.ts`.
- [ ] `ruleId` stabil dan unik; dipakai saran dan tes.
- [ ] Bukti menunjuk substring asli (bukan hasil normalisasi).
- [ ] Tambahkan kasus scam **dan** kasus sah yang mirip (near-miss).
- [ ] Perbarui `detector-ids.ts` bila urutan berubah; tes akan menangkap drift.
- [ ] Jalankan `runEval()` dan catat angka baru beserta tanggal.
- [ ] Perbarui [../README.md](../../README.md) bila angka publik berubah.

> **Jangan** menaikkan bobot hanya untuk mengejar satu contoh. Perbaiki gerbang
> konteks, lalu ukur ulang seluruh korpus.
