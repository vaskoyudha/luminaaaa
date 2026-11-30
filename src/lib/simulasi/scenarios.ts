import type { SimulationContent } from "@/lib/content/schema";

/**
 * Playable missions beyond the first APK level. Every scenario is deliberately
 * short (three chapters, three endings) and uses only the `report` tool: the
 * lesson is about verifying a channel and keeping secrets, not about operating
 * a device. `validateScenario` runs on import through the content schema, so a
 * broken branch fails the build instead of shipping as a dead end.
 */

const BASE_HUD = {
  panic: {
    start: 0,
    max: 100,
    fail_at: 100,
    fail_message:
      "Tekanan sudah terlalu tinggi. Berhenti sejenak, lalu coba lagi dengan langkah yang berbeda.",
  },
  intrusion: {
    start: 0,
    max: 100,
    rate_per_second: 4,
    fail_message:
      "Akses yang kamu berikan dibiarkan terbuka terlalu lama. Dalam latihan ini, tutup akses dan cari bantuan dari perangkat lain yang aman.",
  },
} as const;

const GRADES = [
  { min: 70, label: "mantap" },
  { min: 0, label: "terus belajar" },
];

const REPORT_TOOL = {
  id: "report",
  name: "Berkas bukti",
  unlocked_at: "intro",
} as const;

export const L2_PHISHING_TAUTAN: SimulationContent = {
  moduleNo: 7,
  scenario: {
    scenario: {
      id: "L2-phishing-tautan",
      level: 2,
      title: "Tautan sebelum saldo",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "CS Bank Nusa · Verifikasi",
        text: "Ibu Nadia, rekening Anda terdeteksi transaksi mencurigakan. Saldo akan diblokir dalam 30 menit. Verifikasi sekarang di bank-nusa-aman.co.id/verifikasi.",
        delay_ms: 800,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt: "Pesan mendesak dengan tautan. Apa langkahmu?",
        choices: [
          {
            label: "Buka aplikasi bank dari layar utama, bukan tautan di pesan",
            verdict: "benar",
            rationale:
              "Kanal yang kamu pilih sendiri tidak bisa dipalsukan oleh pengirim pesan.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Klik tautan untuk melihat halaman verifikasinya",
            verdict: "salah",
            rationale:
              "Halaman tiruan bisa menyalin logo dan warna. Yang membedakan adalah domain dan kanal tempat kamu membukanya.",
            panic: 15,
            tactic: "urgency",
            next: "recover",
          },
          {
            label: "Balas pesan dan tanyakan nomor telepon resmi bank",
            verdict: "salah",
            rationale:
              "Nomor yang diberikan pengirim belum tentu nomor resmi. Cari nomor dari aplikasi atau situs bank yang kamu buka sendiri.",
            panic: 10,
            tactic: "authority",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Aplikasi Bank Nusa",
        text: "Kamu membuka aplikasi bank sendiri. Tidak ada notifikasi pemblokiran, dan saldo masih utuh. Nomor CS resmi ada di menu Bantuan.",
        delay_ms: 900,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti yang aman sebelum melanjutkan. Pilih dua bukti yang tidak memuat kode rahasia.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Tautan sudah terbuka. Halaman itu meminta nomor kartu, PIN, dan kode OTP. Apa yang kamu lakukan?",
        choices: [
          {
            label:
              "Tutup halaman, lalu hubungi bank lewat nomor resmi dari aplikasi",
            verdict: "benar",
            rationale:
              "Kamu menghentikan kebocoran sebelum kredensial dikirim.",
            tactic: "urgency",
            next: "report-recovery",
          },
          {
            label: "Isi data agar rekening tidak diblokir",
            verdict: "salah",
            rationale:
              "PIN dan OTP tidak pernah diminta lewat halaman verifikasi. Data itu memberi pelaku akses penuh.",
            panic: 30,
            tactic: "secret",
            sharesOtp: true,
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu menutup halaman sebelum mengirim data. Simpan bukti percakapan dan alamat tautan untuk laporan.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Saldo aman karena kamu memilih kanal sendiri.",
        text: "Kamu tidak mengetik kredensial di tautan. Verifikasi lewat aplikasi bank menunjukkan tidak ada pemblokiran. Dalam latihan ini, rekening dan kode rahasia tetap aman.",
        debrief: [
          "Buka aplikasi atau situs bank dengan alamat yang kamu ketik sendiri, bukan tautan dari pesan.",
          "Domain tiruan bisa menyalin tampilan resmi. Periksa alamat, bukan hanya logo dan warna.",
          "Bank tidak meminta PIN atau OTP lewat halaman verifikasi.",
          "Simpan bukti percakapan dan laporkan nomor pengirim melalui kanal resmi.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu hampir terjebak, lalu menutup halaman.",
        text: "Halaman tiruan sempat terbuka, tetapi kamu berhenti sebelum mengirim PIN atau OTP. Hubungi bank lewat kanal resmi, pantau mutasi, dan ganti kata sandi dari perangkat lain.",
        debrief: [
          "Menutup halaman sebelum mengirim data membatasi kerugian.",
          "Jika ragu, hubungi bank lewat nomor yang ada di aplikasi resmi.",
          "Pantau mutasi rekening dan aktifkan notifikasi transaksi.",
          "Simpan bukti tautan dan percakapan untuk laporan.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "Data telanjur dikirim. Saldo bisa berpindah.",
        text: "Dalam latihan ini PIN dan OTP masuk ke halaman palsu. Segera hubungi bank lewat nomor resmi, blokir kartu, dan ganti kata sandi dari perangkat lain yang aman.",
        debrief: [
          "PIN dan OTP adalah kunci akun. Jangan pernah memasukkannya di halaman yang dibuka dari pesan.",
          "Hubungi bank lewat kanal resmi dari perangkat lain yang aman.",
          "Blokir kartu atau akun yang mungkin sudah diakses pelaku.",
          "Simpan bukti untuk laporan dan pantau transaksi berikutnya.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Tautan sebelum saldo",
    role: "Kamu adalah Nadia",
    context:
      "Sore ini kamu menerima pesan yang mengaku dari bank. Saldo rekeningmu disebut akan diblokir dalam 30 menit jika tidak segera diverifikasi. Tautan di pesan terlihat mirip dengan aplikasi bankmu.",
    objective:
      "Pastikan status rekening tanpa mengetik kredensial di tautan yang dikirim orang lain.",
    duration: "3–5 menit",
    contact: "CS Bank Nusa · Verifikasi",
    contactDetail: "Nomor tidak tersimpan · tautan belum diverifikasi",
    chapters: ["Pesan masuk", "Periksa kanal", "Amankan bukti"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Diburu waktu",
      quote: "Saldo Anda akan diblokir dalam 30 menit.",
      lesson:
        "Batas waktu buatan membuat kita berhenti memeriksa. Ambil jeda sebelum mengetuk tautan.",
    },
    {
      id: "authority",
      name: "Meminjam kepercayaan",
      quote: "Kami dari bagian verifikasi Bank Nusa.",
      lesson:
        "Nama dan logo bukan verifikasi. Buka aplikasi atau situs bank yang kamu cari sendiri.",
    },
    {
      id: "attachment",
      name: "Tautan menyamar",
      quote: "Verifikasi sekarang di bank-nusa-aman.co.id.",
      lesson:
        "Alamat yang mirip bukan alamat resmi. Periksa domain sebelum mengetik apa pun.",
    },
    {
      id: "secret",
      name: "Memancing kode rahasia",
      quote: "Masukkan PIN dan kode OTP untuk membuka blokir.",
      lesson:
        "PIN dan OTP tidak pernah diminta lewat halaman verifikasi. Jangan pernah membagikannya.",
    },
  ],
  permissions: [
    {
      id: "notifikasi",
      label: "Akses notifikasi",
      detail: "Dapat membaca kode verifikasi yang masuk.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar percakapan", safe: true },
    { id: "pengirim", label: "Identitas pengirim yang terlihat", safe: true },
    { id: "tautan", label: "Alamat tautan lengkap", safe: true },
    { id: "otp", label: "PIN, OTP, dan nomor kartu", safe: false },
  ],
  chapterNotes: [
    "Pesan mendesak menekan kamu untuk membuka tautan.",
    "Verifikasi lewat aplikasi atau nomor resmi yang kamu cari sendiri.",
    "Simpan bukti yang aman, lalu tutup akses yang bocor.",
  ],
  summary: [
    "Periksa domain sebelum mengetuk tautan.",
    "Bank tidak meminta PIN atau OTP lewat halaman verifikasi.",
    "Gunakan aplikasi resmi untuk memeriksa status rekening.",
  ],
  tips: [
    "Jangan pernah membagikan PIN atau kode OTP.",
    "Ketik alamat bank sendiri; jangan ikuti tautan dari pesan.",
    "Simpan tangkapan layar sebelum memblokir pengirim.",
  ],
};

export const L3_LOWONGAN_BERBAYAR: SimulationContent = {
  moduleNo: 4,
  scenario: {
    scenario: {
      id: "L3-lowongan-berbayar",
      level: 3,
      title: "Kerja sampingan yang minta modal",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Rekruter Tugas Cepat · Grup WhatsApp",
        text: "Halo Bima! Tugas ringan, bayaran cepat. Likes dan subscribe saja, Rp150.000 per hari. Slot tinggal dua. Aktifkan dengan setor saldo tugas Rp250.000, nanti kembali plus komisi.",
        delay_ms: 800,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Tawaran terdengar mudah, tetapi ada setoran di depan. Apa responsmu?",
        choices: [
          {
            label:
              "Cari nama perusahaan dan lowongan resminya sebelum membalas",
            verdict: "benar",
            rationale:
              "Perusahaan yang sah tidak meminta calon pekerja menyetor uang untuk memulai.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Setor Rp250.000 karena nanti dikembalikan",
            verdict: "salah",
            rationale:
              "Setoran awal adalah inti kerugian. Uang itu biasanya tidak kembali, dan pelaku akan meminta setoran berikutnya.",
            panic: 20,
            tactic: "urgency",
            next: "recover",
          },
          {
            label: "Ikuti grup dan kerjakan tugas pertama tanpa setor",
            verdict: "salah",
            rationale:
              "Tugas pertama yang dibayar kecil dipakai untuk membangun kepercayaan sebelum setoran besar.",
            panic: 10,
            tactic: "urgency",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Hasil pencarian",
        text: "Kamu mencari nama Tugas Cepat di situs perusahaan dan media sosial. Tidak ada badan usaha resmi, alamat, atau kontrak. Beberapa korban menyebut setoran yang tidak kembali.",
        delay_ms: 900,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti tawaran dan nomor rekening tujuan. Jangan sertakan data pribadi.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Rekruter mengirim grup berisi bukti transfer peserta lain dan meminta setoran segera. Apa yang kamu lakukan?",
        choices: [
          {
            label: "Keluar dari grup dan laporkan akun tanpa mengirim uang",
            verdict: "benar",
            rationale:
              "Bukti transfer di grup bisa dibuat-buat. Berhenti sebelum uang berpindah.",
            tactic: "urgency",
            next: "report-recovery",
          },
          {
            label: "Setor sekarang supaya slot tidak diambil orang lain",
            verdict: "salah",
            rationale:
              "Rasa takut kehilangan slot adalah tekanan buatan. Tidak ada pekerjaan sah yang meminta modal.",
            panic: 30,
            tactic: "urgency",
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu belum mengirim uang. Simpan bukti percakapan dan nomor rekening untuk laporan.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Tawaran palsu berhenti sebelum uang berpindah.",
        text: "Kamu tidak menyetor saldo tugas. Pencarian menunjukkan tidak ada perusahaan resmi di balik tawaran itu. Dalam latihan ini, uangmu tetap utuh.",
        debrief: [
          "Pekerjaan yang sah tidak meminta calon pekerja membayar untuk memulai.",
          "Periksa nama perusahaan, alamat, dan kontrak sebelum membalas.",
          "Bukti transfer di grup bisa dibuat-buat untuk membangun kepercayaan.",
          "Laporkan akun dan simpan bukti sebelum memblokirnya.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu sempat masuk grup, lalu keluar sebelum menyetor.",
        text: "Kamu melihat tekanan dan bukti transfer palsu, tetapi berhenti sebelum mengirim uang. Blokir akun rekruter dan laporkan grupnya.",
        debrief: [
          "Berhenti sebelum uang berpindah adalah keputusan yang tepat.",
          "Jangan percaya bukti transfer yang dikirim orang yang ingin kamu bayar.",
          "Blokir dan laporkan akun rekruter.",
          "Ceritakan pola ini kepada orang lain yang sedang mencari kerja.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "Setoran pertama dikirim. Pelaku akan meminta lagi.",
        text: "Dalam latihan ini Rp250.000 berpindah ke rekening pelaku. Hubungi bank lewat kanal resmi, simpan bukti transfer, dan laporkan nomor rekening tujuan.",
        debrief: [
          "Setoran awal pada tawaran kerja adalah tanda penipuan.",
          "Hubungi bank lewat kanal resmi untuk mencoba menghentikan transaksi.",
          "Simpan bukti transfer dan percakapan untuk laporan.",
          "Jangan mengirim setoran berikutnya meskipun dijanjikan pengembalian.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Kerja sampingan yang minta modal",
    role: "Kamu adalah Bima",
    context:
      "Kamu sedang mencari penghasilan tambahan. Sebuah akun mengirim tawaran tugas like dan subscribe dengan bayaran Rp150.000 per hari. Untuk memulai, kamu diminta menyetor saldo tugas Rp250.000.",
    objective:
      "Pisahkan tawaran kerja yang sah dari skema yang meminta uang di depan.",
    duration: "3–5 menit",
    contact: "Rekruter Tugas Cepat · Grup WhatsApp",
    contactDetail: "Akun baru · tidak ada kontrak atau perusahaan resmi",
    chapters: ["Tawaran masuk", "Periksa perusahaan", "Hentikan setoran"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Slot hampir habis",
      quote: "Slot tinggal dua, aktifkan sekarang.",
      lesson:
        "Kelangkaan buatan membuat kita takut kehilangan kesempatan. Periksa dulu, jangan buru-buru membayar.",
    },
    {
      id: "authority",
      name: "Meminjam kepercayaan",
      quote: "Kami dari Tugas Cepat, sudah banyak member.",
      lesson:
        "Nama dan grup bukan badan usaha. Cari perusahaan, alamat, dan kontraknya.",
    },
    {
      id: "attachment",
      name: "Bukti yang dibuat",
      quote: "Ini bukti transfer peserta lain, semua dibayar.",
      lesson:
        "Tangkapan layar mudah dibuat. Bukti dari orang yang meminta uangmu bukan verifikasi.",
    },
    {
      id: "secret",
      name: "Data yang dipancing",
      quote: "Kirim data diri dan nomor rekening untuk pencairan.",
      lesson:
        "Data pribadi dan rekening tidak diperlukan untuk melamar kerja lewat chat.",
    },
  ],
  permissions: [
    {
      id: "notifikasi",
      label: "Akses notifikasi",
      detail: "Dapat membaca pesan dan kode verifikasi yang masuk.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar percakapan", safe: true },
    { id: "pengirim", label: "Identitas pengirim yang terlihat", safe: true },
    { id: "rekening", label: "Nomor rekening tujuan", safe: true },
    { id: "otp", label: "Kode OTP dan PIN", safe: false },
  ],
  chapterNotes: [
    "Tawaran kerja datang dengan tekanan slot dan setoran awal.",
    "Periksa perusahaan dan kontrak sebelum membayar apa pun.",
    "Hentikan setoran, simpan bukti, lalu laporkan.",
  ],
  summary: [
    "Pekerjaan sah tidak meminta modal di depan.",
    "Bukti transfer di grup bisa dibuat-buat.",
    "Periksa nama perusahaan dan kontrak sebelum membalas.",
  ],
  tips: [
    "Jangan menyetor uang untuk mendapatkan pekerjaan.",
    "Cari lowongan di kanal resmi perusahaan.",
    "Simpan bukti transfer dan percakapan jika terlanjur membayar.",
  ],
};

export const L3_PINJOL_FIKTIF: SimulationContent = {
  moduleNo: 9,
  scenario: {
    scenario: {
      id: "L3-pinjol-fiktif",
      level: 3,
      title: "Pinjaman yang meminta akses",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Pinjaman Cepat · Admin",
        text: "Butuh dana cepat? Limit Rp5.000.000, cair 10 menit. Cukup pasang aplikasi kami dan izinkan akses kontak. Biaya admin Rp300.000 dibayar di awal.",
        delay_ms: 800,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Pinjaman cepat dengan akses kontak dan biaya di muka. Apa langkahmu?",
        choices: [
          {
            label: "Cek izin OJK dan ulasan aplikasi sebelum memasang",
            verdict: "benar",
            rationale:
              "Penyelenggara resmi terdaftar di OJK. Izin dan kanal pengaduan bisa diperiksa sebelum kamu menyerahkan data.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Pasang aplikasi karena butuh dana cepat",
            verdict: "salah",
            rationale:
              "Akses kontak bisa dipakai menekan kamu dan menghubungi orang terdekat.",
            panic: 20,
            compromisesDevice: true,
            tactic: "urgency",
            next: "recover",
          },
          {
            label: "Bayar biaya admin dulu supaya pinjaman cair",
            verdict: "salah",
            rationale:
              "Biaya di muka sebelum dana cair adalah pola pinjol ilegal. Dana yang dijanjikan sering tidak pernah masuk.",
            panic: 15,
            tactic: "urgency",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Daftar OJK",
        text: "Kamu memeriksa daftar OJK. Nama aplikasi itu tidak ada. Ulasannya dipenuhi keluhan teror kontak dan biaya yang terus bertambah.",
        delay_ms: 900,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti tawaran dan nama aplikasi. Jangan pasang berkasnya.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Aplikasi sudah terpasang dan meminta izin kontak. Admin menekanmu agar segera menyetujui. Apa yang kamu lakukan?",
        choices: [
          {
            label: "Cabut izin, hapus aplikasi, dan blokir admin",
            verdict: "benar",
            rationale:
              "Menghentikan akses sekarang membatasi data yang bisa diambil.",
            tactic: "urgency",
            next: "report-recovery",
          },
          {
            label: "Setujui akses kontak agar pinjaman segera cair",
            verdict: "salah",
            rationale:
              "Daftar kontak bisa dipakai untuk meneror kamu dan orang lain. Dana yang dijanjikan belum tentu cair.",
            panic: 30,
            compromisesDevice: true,
            tactic: "secret",
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu menghentikan aplikasi sebelum dana cair. Simpan bukti percakapan dan nama aplikasi.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Pinjaman ilegal dikenali sebelum aplikasi dipasang.",
        text: "Kamu tidak memasang aplikasi atau membayar biaya admin. Pemeriksaan OJK menunjukkan penyelenggara itu tidak terdaftar. Dalam latihan ini, data dan uangmu tetap aman.",
        debrief: [
          "Periksa izin OJK sebelum memakai aplikasi pinjaman.",
          "Biaya di muka sebelum dana cair adalah tanda pinjol ilegal.",
          "Akses kontak bukan syarat wajar untuk pinjaman.",
          "Laporkan tawaran dan simpan bukti tanpa memasang aplikasinya.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Aplikasi sempat terpasang, lalu kamu mencabut aksesnya.",
        text: "Kamu berhenti sebelum memberi izin kontak. Hapus aplikasi, blokir admin, dan pantau apakah ada pesan mencurigakan ke kontakmu.",
        debrief: [
          "Cabut izin dan hapus aplikasi sebelum data diambil.",
          "Blokir admin dan simpan bukti percakapan.",
          "Beri tahu orang terdekat agar waspada pesan mencurigakan.",
          "Periksa izin aplikasi lain dan cabut yang tidak diperlukan.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "Akses kontak diberikan. Data pribadi kini di tangan pelaku.",
        text: "Dalam latihan ini daftar kontak terbuka. Pelaku bisa menghubungi orang terdekatmu untuk menekan atau meminta uang. Cabut izin, hapus aplikasi, dan beri tahu kontakmu.",
        debrief: [
          "Akses kontak bisa berubah menjadi teror dan pemerasan.",
          "Cabut izin, hapus aplikasi, dan blokir admin.",
          "Beri tahu orang terdekat agar tidak menanggapi pesan yang mengatasnamakanmu.",
          "Laporkan aplikasi ke OJK dan simpan bukti.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Pinjaman yang meminta akses",
    role: "Kamu adalah Sari",
    context:
      "Kamu butuh dana cepat untuk biaya kuliah. Sebuah aplikasi pinjaman menawarkan Rp5.000.000 tanpa syarat, tetapi meminta akses kontak dan biaya administrasi di muka.",
    objective:
      "Kenali pinjaman ilegal sebelum memasang aplikasi atau menyerahkan data.",
    duration: "3–5 menit",
    contact: "Pinjaman Cepat · Admin",
    contactDetail: "Aplikasi di luar toko resmi · izin OJK belum jelas",
    chapters: ["Tawaran pinjaman", "Periksa izin", "Lindungi data"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Dana cepat",
      quote: "Limit Rp5.000.000, cair 10 menit.",
      lesson:
        "Kecepatan adalah umpan. Pinjaman resmi tetap punya proses verifikasi dan dokumen.",
    },
    {
      id: "authority",
      name: "Mengaku resmi",
      quote: "Kami penyelenggara pinjaman terdaftar.",
      lesson: "Cek sendiri di daftar OJK. Klaim di chat bukan bukti izin.",
    },
    {
      id: "attachment",
      name: "Aplikasi di luar toko",
      quote: "Pasang aplikasi dari tautan ini.",
      lesson:
        "Aplikasi di luar toko resmi tidak melewati pemeriksaan keamanan yang sama.",
    },
    {
      id: "secret",
      name: "Akses yang berlebihan",
      quote: "Izinkan akses kontak supaya pinjaman cair.",
      lesson:
        "Pinjaman tidak membutuhkan seluruh daftar kontakmu. Izin berlebihan adalah risiko.",
    },
  ],
  permissions: [
    {
      id: "kontak",
      label: "Akses kontak",
      detail: "Dapat membaca seluruh daftar kontak di perangkat.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar percakapan", safe: true },
    { id: "pengirim", label: "Identitas pengirim yang terlihat", safe: true },
    { id: "aplikasi", label: "Nama dan sumber aplikasi", safe: true },
    { id: "kontak", label: "Daftar kontak dan kode OTP", safe: false },
  ],
  chapterNotes: [
    "Tawaran pinjaman datang dengan janji cair cepat dan biaya di muka.",
    "Periksa izin OJK sebelum memasang aplikasi atau membayar.",
    "Cabut akses berlebihan dan lindungi kontakmu.",
  ],
  summary: [
    "Pinjaman resmi terdaftar di OJK.",
    "Biaya di muka sebelum dana cair adalah tanda bahaya.",
    "Akses kontak bukan syarat wajar untuk pinjaman.",
  ],
  tips: [
    "Jangan memasang aplikasi pinjaman dari tautan chat.",
    "Periksa izin aplikasi sebelum memberi akses.",
    "Jika terlanjur memberi akses, cabut izin dan beri tahu kontakmu.",
  ],
};

export const L4_FAKE_CALL: SimulationContent = {
  moduleNo: 2,
  scenario: {
    scenario: {
      id: "L4-fake-call",
      level: 4,
      title: "Telepon dari petugas bank",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Petugas Bank Nusa · Telepon",
        text: "Pak Dimas, ada transfer Rp7.500.000 dari rekening Bapak. Kami butuh kode OTP yang baru saja dikirim untuk membatalkannya. Jangan tutup telepon, ini mendesak.",
        delay_ms: 800,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Petugas meminta OTP dan melarangmu menutup telepon. Apa yang kamu lakukan?",
        choices: [
          {
            label:
              "Tutup telepon, lalu hubungi nomor CS resmi dari aplikasi bank",
            verdict: "benar",
            rationale:
              "Kamu memutus tekanan dan memverifikasi lewat kanal yang kamu cari sendiri.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Sebutkan OTP agar transfer dibatalkan",
            verdict: "salah",
            rationale:
              "OTP adalah kunci transaksi. Petugas bank tidak memintanya lewat telepon.",
            panic: 30,
            tactic: "secret",
            sharesOtp: true,
            next: "ending-compromised",
          },
          {
            label: "Tetap di telepon dan ikuti instruksinya",
            verdict: "salah",
            rationale:
              "Bertahan di telepon membuat kamu terus ditekan. Putuskan dan cari kanal resmi.",
            panic: 15,
            tactic: "urgency",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Aplikasi Bank Nusa",
        text: "Kamu menutup telepon dan membuka aplikasi bank. Tidak ada transfer keluar. Nomor CS resmi ada di menu Bantuan, dan petugas di sana memastikan tidak ada panggilan resmi seperti itu.",
        delay_ms: 900,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan nomor penelepon dan ringkasan percakapan. Jangan menyimpan kode OTP.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Telepon kedua masuk dari nomor berbeda. Penelepon mengaku atasan petugas sebelumnya dan meminta kamu melanjutkan verifikasi. Apa yang kamu lakukan?",
        choices: [
          {
            label: "Tutup telepon dan hubungi bank lewat nomor resmi",
            verdict: "benar",
            rationale:
              "Ganti nomor bukan bukti identitas. Kanal resmi tetap satu-satunya verifikasi.",
            tactic: "authority",
            next: "report-recovery",
          },
          {
            label: "Ikuti instruksi karena sudah dihubungi dua kali",
            verdict: "salah",
            rationale:
              "Pengulangan panggilan adalah tekanan, bukan verifikasi.",
            panic: 30,
            tactic: "urgency",
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu belum membagikan OTP. Simpan nomor penelepon dan waktu panggilan untuk laporan.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Telepon diputus, OTP tetap aman.",
        text: "Kamu tidak menyebutkan OTP. Verifikasi lewat aplikasi bank menunjukkan tidak ada transfer. Dalam latihan ini, rekening dan kode rahasia tetap aman.",
        debrief: [
          "Bank tidak meminta OTP lewat telepon.",
          "Tutup panggilan dan hubungi nomor resmi dari aplikasi atau situs bank.",
          "Jangan biarkan rasa panik membuatmu tetap di telepon.",
          "Simpan nomor penelepon dan laporkan percobaan penipuan.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu sempat mengikuti panggilan kedua, lalu menutupnya.",
        text: "Kamu berhenti sebelum menyebutkan OTP. Hubungi bank lewat kanal resmi, pantau mutasi, dan blokir nomor penelepon.",
        debrief: [
          "Panggilan berulang bukan bukti bahwa penelepon resmi.",
          "Berhenti sebelum menyebutkan kode rahasia.",
          "Hubungi bank lewat nomor resmi dan pantau mutasi.",
          "Blokir nomor dan laporkan percobaan penipuan.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "OTP disebutkan. Transfer bisa dieksekusi dalam hitungan detik.",
        text: "Dalam latihan ini kode OTP masuk ke penelepon palsu. Segera hubungi bank lewat nomor resmi, blokir akses, dan ganti kata sandi dari perangkat lain yang aman.",
        debrief: [
          "OTP adalah kunci transaksi. Jangan pernah menyebutkannya kepada penelepon.",
          "Hubungi bank lewat kanal resmi dari perangkat lain yang aman.",
          "Blokir kartu atau akun yang mungkin sudah diakses pelaku.",
          "Simpan bukti panggilan untuk laporan.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Telepon dari petugas bank",
    role: "Kamu adalah Dimas",
    context:
      "Kamu sedang di kantor ketika telepon masuk. Suara di seberang mengaku petugas bank dan mengatakan ada transfer mencurigakan. Ia meminta kamu tetap di telepon dan menyebutkan kode OTP.",
    objective: "Mengakhiri panggilan penipuan tanpa menyerahkan kode rahasia.",
    duration: "3–5 menit",
    contact: "Petugas Bank Nusa · Telepon",
    contactDetail: "Nomor tidak tersimpan · identitas belum diverifikasi",
    chapters: ["Telepon masuk", "Putus dan verifikasi", "Amankan akun"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Jangan tutup telepon",
      quote: "Jangan tutup telepon, ini mendesak.",
      lesson:
        "Larangan menutup telepon adalah tekanan. Kamu selalu boleh mengakhiri panggilan.",
    },
    {
      id: "authority",
      name: "Meminjam kepercayaan",
      quote: "Saya petugas bagian keamanan bank.",
      lesson:
        "Suara dan jabatan bukan verifikasi. Hubungi nomor resmi yang kamu cari sendiri.",
    },
    {
      id: "attachment",
      name: "Panggilan berulang",
      quote: "Atasan saya akan menelepon dari nomor lain.",
      lesson:
        "Ganti nomor bukan bukti identitas. Pola panggilan berulang justru menambah tekanan.",
    },
    {
      id: "secret",
      name: "Memancing OTP",
      quote: "Sebutkan kode OTP untuk membatalkan transfer.",
      lesson:
        "OTP tidak pernah diminta lewat telepon. Membagikannya memberi pelaku kendali transaksi.",
    },
  ],
  permissions: [
    {
      id: "notifikasi",
      label: "Akses notifikasi",
      detail: "Dapat membaca kode verifikasi yang masuk.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar riwayat panggilan", safe: true },
    { id: "pengirim", label: "Nomor penelepon", safe: true },
    { id: "waktu", label: "Waktu dan durasi panggilan", safe: true },
    { id: "otp", label: "Kode OTP dan PIN", safe: false },
  ],
  chapterNotes: [
    "Penelepon mengaku petugas dan melarangmu menutup telepon.",
    "Putuskan panggilan, lalu verifikasi lewat kanal resmi.",
    "Simpan bukti panggilan dan amankan akun.",
  ],
  summary: [
    "Bank tidak meminta OTP lewat telepon.",
    "Kamu selalu boleh menutup panggilan yang menekan.",
    "Verifikasi lewat nomor resmi yang kamu cari sendiri.",
  ],
  tips: [
    "Jangan menyebutkan OTP kepada siapa pun.",
    "Tutup panggilan dan hubungi bank lewat nomor resmi.",
    "Simpan nomor penelepon untuk laporan.",
  ],
};

export const L2_JUAL_BELI_PALSU: SimulationContent = {
  moduleNo: 1,
  scenario: {
    scenario: {
      id: "L2-jual-beli-palsu",
      level: 2,
      title: "Promo kamera sebelum ludes",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Admin Flash Kamera · Chat Toko",
        text: "Halo Kak Aldi! Kamera mirrorless incaran Kakak sisa 1 unit promo cuci gudang Rp3.200.000 (harga toko Rp9,5 juta). Biar tidak diambil pembeli lain, langsung chat WA dan DP Rp800.000 ke rekening admin ya.",
        attachment: {
          name: "INVOICE_DP_PRIBADI.pdf",
          detail:
            "Transfer ke rekening pribadi a.n. Dedi S. · di luar marketplace",
        },
        delay_ms: 850,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Harga jauh di bawah pasar dan penjual mendesak transfer di luar aplikasi. Apa langkahmu?",
        choices: [
          {
            label:
              "Tolak pindah chat dan cek ulang ulasan serta pembayaran resmi di marketplace",
            verdict: "benar",
            rationale:
              "Rekening bersama di dalam marketplace menahan dana sampai barang datang. Penjual yang memaksa transaksi di luar aplikasi menghapus perlindungan pembeli.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Transfer DP dulu supaya unit tidak diambil orang lain",
            verdict: "salah",
            rationale:
              "Harga terlalu miring ditambah tekanan stok terakhir adalah umpan klasik. Begitu DP masuk ke rekening pribadi, pembeli kehilangan perlindungan sengketa.",
            panic: 20,
            tactic: "urgency",
            next: "recover",
          },
          {
            label: "Minta foto KTP penjual di chat agar lebih yakin",
            verdict: "salah",
            rationale:
              "Foto KTP mudah dicuri dari korban lain atau disunting. Keamanan transaksi berasal dari jalur pembayaran resmi, bukan foto identitas di chat.",
            panic: 10,
            tactic: "attachment",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Halaman toko resmi · kamu periksa sendiri",
        text: "Akun toko baru dibuat dua hari lalu, nol ulasan terverifikasi, dan foto produknya sama persis dengan toko resmi lain. Sistem marketplace memberi peringatan agar tidak bertransaksi di luar aplikasi.",
        delay_ms: 900,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti tawaran dan rekening pribadi tujuan untuk laporan marketplace. Pilih sedikitnya dua bukti aman.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Penjual mengirim foto KTP buram dan meminta kamu segera transfer pelunasan plus biaya asuransi pengiriman Rp450.000. Apa keputusanmu?",
        choices: [
          {
            label:
              "Hentikan komunikasi, batalkan rencana transfer, dan laporkan akun toko",
            verdict: "benar",
            rationale:
              "Kamu berhenti sebelum uang berpindah lebih jauh. Biaya asuransi susulan ke rekening pribadi adalah tanda penipuan berulang.",
            tactic: "urgency",
            next: "report-recovery",
          },
          {
            label: "Kirim biaya asuransi supaya paket segera dikirim hari ini",
            verdict: "salah",
            rationale:
              "Pelaku jual-beli palsu terus menambah alasan biaya tambahan hingga korban sadar. Barang yang dijanjikan tidak pernah ada.",
            panic: 35,
            tactic: "secret",
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu menghentikan transaksi sebelum mengirim uang tambahan. Susun dua bukti aman untuk laporan.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Promo palsu gugur, uangmu tetap terlindungi.",
        text: "Kamu menolak keluar dari jalur pembayaran marketplace dan memeriksa reputasi toko sendiri. Dalam latihan ini, tidak ada dana yang berpindah ke rekening pelaku.",
        debrief: [
          "Selalu selesaikan pembayaran melalui rekening bersama resmi di dalam marketplace.",
          "Curigai harga jauh di bawah pasar disertai desakan stok terakhir.",
          "Foto KTP atau resi di chat tidak menjamin keaslian penjual.",
          "Simpan tangkapan layar profil toko, chat, dan rekening tujuan lalu laporkan akunnya.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu sempat terbujuk, lalu berhenti sebelum rugi lebih dalam.",
        text: "Kamu mengenali pola biaya tambahan dan memutus obrolan. Laporkan akun toko di marketplace dan catat nomor rekening yang diberikan pelaku.",
        debrief: [
          "Hentikan pembayaran begitu penjual meminta transfer di luar aplikasi.",
          "Jangan pernah mengirim biaya tambahan seperti asuransi atau pajak kurir ke rekening pribadi.",
          "Laporkan akun penjual ke marketplace agar pembeli lain terlindungi.",
          "Jika sudah ada transfer, segera hubungi bank dan laporkan ke IASC.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "Dana berpindah di luar marketplace. Tutup kerugian sekarang.",
        text: "Dalam latihan ini uang dikirim langsung ke rekening pribadi penjual palsu. Jangan kirim biaya susulan apa pun; kumpulkan bukti transfer, hubungi bank, dan laporkan ke marketplace serta IASC.",
        debrief: [
          "Hentikan semua transfer susulan sekecil apa pun alasannya.",
          "Simpan bukti transfer, nomor rekening tujuan, tautan toko, dan tangkapan layar chat.",
          "Hubungi bank penerima melalui kanal resmi untuk pelaporan rekening terindikasi penipuan.",
          "Laporkan kejadian ke marketplace, IASC (iasc.ojk.go.id), dan kepolisian setempat.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Promo kamera sebelum ludes",
    role: "Kamu adalah Aldi",
    context:
      "Kamu sedang mencari kamera bekas untuk tugas kuliah. Sebuah toko menawarkan harga sepertiga pasar dan memintamu pindah ke WhatsApp untuk transfer DP cepat sebelum unit diambil orang lain.",
    objective:
      "Pastikan transaksi tetap aman di jalur resmi tanpa mengirim DP ke rekening pribadi.",
    duration: "3–5 menit",
    contact: "Admin Flash Kamera · Chat Toko",
    contactDetail: "Akun baru · mengajak transaksi di luar marketplace",
    chapters: ["Penawaran kilat", "Cek jalur transaksi", "Amankan bukti"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Stok tinggal satu",
      quote: "Sisa 1 unit promo, langsung DP sebelum diambil pembeli lain.",
      lesson:
        "Rasa takut ketinggalan promo dipakai untuk mematikan logika. Jangan pernah terburu-buru mentransfer.",
    },
    {
      id: "authority",
      name: "Mengaku cuci gudang resmi",
      quote: "Kami admin promo resmi, pembayaran langsung ke rekening admin.",
      lesson:
        "Toko resmi di marketplace tidak meminta pembeli memindahkan pembayaran ke rekening pribadi.",
    },
    {
      id: "attachment",
      name: "Invoice & KTP tiruan",
      quote: "Ini invoice DP dan foto KTP admin supaya Kakak tenang.",
      lesson:
        "Dokumen PDF dan foto identitas mudah dipalsukan. Perlindungan nyata ada pada sistem escrow marketplace.",
    },
    {
      id: "secret",
      name: "Biaya susulan berlapis",
      quote: "Tambahkan Rp450.000 untuk asuransi agar paket bisa dikirim.",
      lesson:
        "Permintaan biaya tambahan setelah transfer pertama adalah ciri penipuan yang berulang.",
    },
  ],
  permissions: [
    {
      id: "transaksi",
      label: "Verifikasi pembayaran",
      detail: "Pastikan dana selalu melalui rekening bersama resmi aplikasi.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar percakapan", safe: true },
    {
      id: "toko",
      label: "Tautan akun toko dan nama rekening tujuan",
      safe: true,
    },
    {
      id: "invoice",
      label: "Berkas invoice DP yang dikirim pelaku",
      safe: true,
    },
    { id: "otp", label: "PIN m-banking dan kode OTP", safe: false },
  ],
  chapterNotes: [
    "Harga sangat miring dan desakan pindah chat muncul di awal.",
    "Periksa reputasi toko serta kebijakan pembayaran resmi marketplace.",
    "Hentikan transfer luar aplikasi dan simpan bukti laporan.",
  ],
  summary: [
    "Harga jauh di bawah pasar adalah tanda bahaya utama.",
    "Transaksi di luar marketplace menghapus perlindungan rekening bersama.",
    "Jangan percaya foto KTP atau invoice PDF dari pengirim tak dikenal.",
  ],
  tips: [
    "Tolak ajakan pindah ke chat pribadi untuk pembayaran.",
    "Bandingkan harga pasar dan cek umur akun serta ulasan toko.",
    "Simpan nomor rekening pelaku untuk dilaporkan ke bank dan IASC.",
  ],
};

export const L3_QUISHING_QRIS: SimulationContent = {
  moduleNo: 11,
  scenario: {
    scenario: {
      id: "L3-quishing-qris",
      level: 3,
      title: "Stiker QRIS di kasir ramai",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Kasir Kopi Senja · Antrean Sore",
        text: "Antrean di belakang mulai panjang. Di meja kasir ada papan QRIS bertuliskan Kopi Senja, tetapi pinggiran stikernya tampak sedikit terangkat seperti ditempel ulang. Saat kamu pindai, layar e-wallet menampilkan penerima: 'Budi Santoso · Donasi Cepat'.",
        attachment: {
          name: "STIKER_QRIS_MEJA.png",
          detail:
            "Nama di papan: Kopi Senja · Nama di layar e-wallet: Budi Santoso",
        },
        delay_ms: 850,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Nama penerima di layar pembayaran tidak sama dengan nama kedai kopi. Apa tindakanmu?",
        choices: [
          {
            label:
              "Batalkan konfirmasi, jangan masukkan PIN, dan tunjukkan ke kasir",
            verdict: "benar",
            rationale:
              "Menerapkan prinsip PASTI: pastikan nama penerima di layar sesuai dengan merchant sebelum memasukkan PIN.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Langsung bayar karena mungkin itu rekening pemilik kedai",
            verdict: "salah",
            rationale:
              "Stiker QRIS palsu sering menimpa kode asli untuk mengalihkan dana ke akun pribadi pelaku tanpa sepengetahuan kasir.",
            panic: 20,
            tactic: "urgency",
            next: "recover",
          },
          {
            label:
              "Pindai ulang lewat kamera biasa untuk membuka tautan webnya",
            verdict: "salah",
            rationale:
              "Kode QR palsu juga bisa mengarah ke situs phishing login e-wallet. Jangan membuka tautan asing dari stiker mencurigakan.",
            panic: 15,
            tactic: "attachment",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Kasir Kopi Senja · Konfirmasi Langsung",
        text: "Kasir terkejut dan segera melepas stiker tipis yang menempel di atas papan asli. Di baliknya muncul QRIS resmi bertuliskan 'KOPI SENJA NUSANTARA' dengan NMID resmi. Antrean di belakangmu pun ikut terselamatkan.",
        delay_ms: 950,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti stiker palsu dan nama penerima fiktif agar merchant bisa melapor ke penyedia QRIS. Pilih dua bukti aman.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Layar ponselmu berpindah ke halaman mirip e-wallet yang meminta nomor HP, PIN transaksi, dan kode OTP untuk 'konfirmasi pembayaran gagal'. Apa langkahmu?",
        choices: [
          {
            label: "Tutup halaman segera dan konfirmasi langsung ke kasir",
            verdict: "benar",
            rationale:
              "Halaman pembayaran QRIS asli tidak pernah meminta PIN atau OTP lewat browser web. Menutup halaman mencegah pengambilalihan akun.",
            tactic: "secret",
            next: "report-recovery",
          },
          {
            label: "Masukkan PIN dan OTP agar transaksi segera beres",
            verdict: "salah",
            rationale:
              "Memasukkan PIN dan OTP di halaman browser palsu memberi pelaku akses penuh ke saldo e-wallet kamu.",
            panic: 35,
            tactic: "secret",
            sharesOtp: true,
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu berhasil menutup halaman phishing sebelum memasukkan PIN. Susun dua bukti aman untuk laporan.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Stiker QRIS palsu terbongkar sebelum PIN ditekan.",
        text: "Kamu memeriksa kesesuaian nama merchant sebelum membayar dan melapor ke kasir. Dalam latihan ini, saldo e-wallet tetap aman dan stiker palsu berhasil dicabut.",
        debrief: [
          "Selalu cocokkan nama penerima di layar aplikasi dengan nama merchant resmi sebelum menekan bayar.",
          "Perhatikan kondisi fisik papan QRIS—stiker tempelan miring atau berlapis adalah tanda quishing.",
          "Jangan pernah memasukkan PIN atau OTP di halaman web yang terbuka dari pemindaian QR.",
          "Segera beri tahu kasir atau pengelola tempat agar kode palsu dicabut dan dilaporkan.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu sempat memindai tautan palsu, lalu berhenti tepat waktu.",
        text: "Halaman tiruan sempat muncul, tetapi kamu tidak mengetik PIN maupun OTP. Segera beri tahu kasir dan laporkan tautan mencurigakan tersebut.",
        debrief: [
          "Pembayaran QRIS resmi selalu diproses di dalam aplikasi bank atau e-wallet, bukan browser.",
          "Tutup segera halaman yang meminta nomor HP, PIN, atau OTP setelah memindai QR.",
          "Beri tahu merchant agar stiker palsu segera dicabut dari meja kasir.",
          "Simpan foto papan QR palsu dan tangkapan layar penerima untuk laporan.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "PIN dan OTP masuk ke situs quishing. Amankan e-wallet segera.",
        text: "Dalam latihan ini kredensial akun dikirim ke halaman tiruan dari QR palsu. Hubungi layanan resmi e-wallet dari perangkat aman, bekukan akun, dan ganti PIN serta kata sandi.",
        debrief: [
          "Jangan pernah mengetik PIN atau OTP di halaman browser hasil pindai QR.",
          "Hubungi call center resmi penyedia e-wallet dari perangkat lain untuk pembekuan akun.",
          "Pantau mutasi transaksi dan cabut perangkat asing dari pengaturan keamanan akun.",
          "Laporkan stiker QR palsu ke merchant, penyedia QRIS, dan IASC.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Stiker QRIS di kasir ramai",
    role: "Kamu adalah Tari",
    context:
      "Jam pulang kantor membuat antrean di kedai kopi padat. Kamu memindai papan QRIS di meja kasir, tetapi nama penerima di layar e-wallet berbeda dari nama kedai.",
    objective:
      "Verifikasi penerima QRIS dengan tenang tanpa terjebak stiker tempelan atau halaman phishing.",
    duration: "3–5 menit",
    contact: "Kasir Kopi Senja · Antrean Sore",
    contactDetail: "Papan QRIS meja kasir · stiker tampak tertempel ulang",
    chapters: ["Antrean kasir", "Periksa penerima", "Laporkan stiker"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Tekanan antrean ramai",
      quote: "Antrean panjang membuat kita tergoda langsung menekan bayar.",
      lesson:
        "Tiga detik untuk membaca nama penerima jauh lebih aman daripada kehilangan saldo.",
    },
    {
      id: "authority",
      name: "Menumpang papan merchant",
      quote: "Logo dan bingkai papan terlihat seperti milik kedai kopi resmi.",
      lesson:
        "Bingkai bisa asli sementara stiker QR-nya ditimpa. Selalu cek nama penerima di layar aplikasi.",
    },
    {
      id: "attachment",
      name: "QR pengalih tautan",
      quote: "Kode QR membuka halaman web mirip aplikasi pembayaran.",
      lesson:
        "QRIS sah dipindai langsung dari aplikasi pembayaran dan langsung menampilkan nama merchant.",
    },
    {
      id: "secret",
      name: "Pancingan PIN di browser",
      quote: "Masukkan PIN dan OTP di halaman ini untuk menyelesaikan bayar.",
      lesson:
        "PIN dan OTP tidak pernah dimasukkan di browser web untuk membayar QRIS.",
    },
  ],
  permissions: [
    {
      id: "kamera",
      label: "Pemindaian aplikasi resmi",
      detail: "Gunakan pemindai QR bawaan aplikasi bank atau e-wallet.",
    },
  ],
  reportArtifacts: [
    { id: "foto-qr", label: "Foto papan stiker QRIS tempelan", safe: true },
    {
      id: "penerima",
      label: "Tangkapan layar nama penerima palsu",
      safe: true,
    },
    { id: "lokasi", label: "Nama lokasi dan waktu kejadian", safe: true },
    { id: "otp", label: "PIN e-wallet dan kode OTP", safe: false },
  ],
  chapterNotes: [
    "Nama penerima di layar berbeda saat antrean sedang ramai.",
    "Cek kesesuaian merchant dan konfirmasi fisik stiker ke kasir.",
    "Kumpulkan bukti stiker palsu agar tidak memakan korban lain.",
  ],
  summary: [
    "Cocokkan nama penerima di layar aplikasi sebelum menekan bayar.",
    "Waspadai stiker QRIS yang terangkat, miring, atau menimpa papan asli.",
    "QRIS resmi tidak pernah meminta PIN atau OTP di browser web.",
  ],
  tips: [
    "Terapkan prinsip PASTI: periksa nama merchant dan nominal sebelum konfirmasi.",
    "Beri tahu kasir bila nama penerima tidak sesuai nama toko.",
    "Tutup halaman browser mencurigakan yang muncul dari pemindaian QR.",
  ],
};

export const L4_SHARE_SCREEN: SimulationContent = {
  moduleNo: 8,
  scenario: {
    scenario: {
      id: "L4-share-screen",
      level: 4,
      title: "Layar yang diminta petugas",
      difficulty: "mudah",
    },
    hud: {
      panic: {
        start: 20,
        max: 100,
        fail_at: 100,
        fail_message:
          "Tekanan sudah terlalu tinggi. Berhenti sejenak, lalu coba lagi dengan langkah yang berbeda.",
      },
      intrusion: {
        start: 0,
        max: 100,
        rate_per_second: 3,
        fail_message:
          "Sesi kendali layar dibiarkan aktif terlalu lama. Putus internet dan amankan akun dari perangkat lain.",
      },
    },
    tools: [
      { id: "isolation", name: "Isolasi perangkat", unlocked_at: "isolate" },
      { id: "permissions", name: "Inspektur izin", unlocked_at: "inspect" },
      { id: "report", name: "Berkas bukti", unlocked_at: "intro" },
    ],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "CS DompetKita · Layanan Prioritas",
        text: "Selamat malam, Kak Fajar. Kami mendeteksi biaya langganan otomatis Rp1.850.000/bulan pada akun Kakak. Untuk membatalkan sekarang, pasang aplikasi bantu layar agar tim kami memandu prosesnya langsung.",
        attachment: {
          name: "BantuanCepat_Remote.apk",
          detail:
            "Aplikasi kendali layar jarak jauh · di luar toko resmi · contoh fiktif",
        },
        delay_ms: 850,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "CS palsu mengancam potongan bulanan dan meminta kamu berbagi layar. Apa langkahmu?",
        choices: [
          {
            label:
              "Tolak share screen dan cek menu Bantuan langsung di aplikasi resmi",
            verdict: "benar",
            rationale:
              "Layanan pelanggan resmi tidak pernah meminta share screen atau memasang aplikasi kendali jarak jauh untuk membatalkan biaya.",
            tactic: "authority",
            next: "verify",
          },
          {
            label:
              "Pasang aplikasi bantu layar supaya potongan segera dibatalkan",
            verdict: "salah",
            rationale:
              "Dalam latihan ini aplikasi remote terpasang dan mulai menampilkan layarmu ke pelaku. Putus koneksi segera lewat dek perangkat.",
            panic: 25,
            tactic: "attachment",
            compromisesDevice: true,
            next: "installed",
          },
          {
            label: "Tanya balik nomor tiket keluhan agar lebih yakin",
            verdict: "salah",
            rationale:
              "Penipu bisa mengarang nomor tiket dan nama petugas dalam sekejap. Verifikasi harus dilakukan dari aplikasi resmi yang kamu buka sendiri.",
            panic: 10,
            tactic: "urgency",
            next: "pushback",
          },
        ],
      },
      {
        id: "pushback",
        chapter: 1,
        type: "message",
        speaker: "CS DompetKita · Layanan Prioritas",
        text: "Nomor tiket #DK-9941 sudah tercatat atas nama Kak Fajar. Waktu pembatalan tinggal 4 menit sebelum saldo terpotong otomatis. Pasang dulu BantuanCepat supaya saya bantu tekan tombol batalnya.",
        delay_ms: 850,
        next: "second-decision",
      },
      {
        id: "second-decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Ia menyebut nomor tiket dan menghitung mundur waktu. Apa keputusanmu?",
        choices: [
          {
            label:
              "Abaikan hitung mundur dan cek riwayat tagihan di aplikasi resmi",
            verdict: "benar",
            rationale:
              "Nomor tiket buatan dan hitung mundur adalah skrip tekanan psikologis. Membuka aplikasi resmi sendiri mematahkan tipuan ini.",
            tactic: "urgency",
            next: "verify",
          },
          {
            label: "Pasang aplikasi remote agar saldo tidak terpotong",
            verdict: "salah",
            rationale:
              "Aplikasi kendali jarak jauh kini aktif di ponsel latihan dan bisa mengintip layar m-banking. Segera ambil kendali di dek perangkat.",
            panic: 25,
            tactic: "attachment",
            compromisesDevice: true,
            next: "installed",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Aplikasi DompetKita · kamu buka sendiri",
        text: "Di menu Langganan & Bantuan resmi tidak ada tagihan Rp1.850.000. Pengumuman resmi juga menegaskan bahwa CS tidak pernah meminta pengguna membagikan layar atau memasang aplikasi remote.",
        delay_ms: 950,
        next: "safe-decision",
      },
      {
        id: "safe-decision",
        chapter: 2,
        type: "choice",
        prompt:
          "Ternyata panggilan tadi palsu. Di chat dia masih memaksa minta kode verifikasi pembatalan. Apa responsmu?",
        choices: [
          {
            label: "Tutup chat, blokir nomor, dan susun bukti laporan",
            verdict: "benar",
            rationale:
              "Kamu menghentikan kontak sepenuhnya tanpa membuka aplikasi asing ataupun membagikan kode rahasia.",
            tactic: "authority",
            next: "report-safe",
          },
          {
            label: "Kirim kode SMS agar dia berhenti menelepon",
            verdict: "salah",
            rationale:
              "Kode SMS yang diminta justru adalah OTP pengambilalihan akun. Jangan pernah mengirimkannya untuk alasan apa pun.",
            panic: 40,
            tactic: "secret",
            sharesOtp: true,
            next: "report-compromised",
          },
        ],
      },
      {
        id: "installed",
        chapter: 2,
        type: "message",
        speaker: "Perangkat latihan",
        text: "Aplikasi remote sudah aktif! Layar ponselmu sedang disiarkan keluar dan izin aksesibilitas serta tindih layar menyala. Segera putus koneksi di dek perangkat.",
        delay_ms: 700,
        next: "isolate",
      },
      {
        id: "isolate",
        chapter: 2,
        type: "tool_task",
        tool: "isolation",
        prompt:
          "Ambil kendali segera: aktifkan mode pesawat untuk memutus siaran layar jarak jauh.",
        on_success: "inspect",
      },
      {
        id: "inspect",
        chapter: 2,
        type: "tool_task",
        tool: "permissions",
        prompt:
          "Aplikasi remote masih memegang dua izin berbahaya. Cabut keduanya pada perangkat latihan.",
        on_success: "after-revoke",
      },
      {
        id: "after-revoke",
        chapter: 3,
        type: "message",
        speaker: "Catatan chat sebelum koneksi diputus",
        text: "Pelaku sempat mengirim pesan terakhir: 'Aktifkan kembali internet lalu buka aplikasi bank dan bacakan kode OTP pembatalan.' Bagaimana sikapmu?",
        delay_ms: 800,
        next: "otp-decision",
      },
      {
        id: "otp-decision",
        chapter: 3,
        type: "choice",
        prompt: "Siaran layar sudah terputus. Apa langkah selanjutnya?",
        choices: [
          {
            label:
              "Tolak permintaan OTP, hapus aplikasi remote, dan simpan bukti aman",
            verdict: "benar",
            rationale:
              "Kamu memutus kendali jarak jauh dan melindungi OTP. Langkah berikutnya adalah mengganti sandi dari perangkat yang bersih.",
            tactic: "secret",
            next: "report-recovery",
          },
          {
            label: "Nyalakan internet dan kirim OTP sesuai arahan petugas",
            verdict: "salah",
            rationale:
              "Membagikan OTP membuat seluruh upaya isolasi tadi sia-sia karena pelaku bisa masuk ke akunmu dari perangkatnya sendiri.",
            panic: 40,
            tactic: "secret",
            sharesOtp: true,
            next: "report-compromised",
          },
        ],
      },
      {
        id: "report-safe",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Susun berkas bukti tanpa kode rahasia. Pilih sedikitnya dua bukti aman.",
        on_success: "ending-safe",
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan sedikitnya dua bukti aman untuk dilaporkan ke layanan resmi.",
        on_success: "ending-recovery",
      },
      {
        id: "report-compromised",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Pilih sedikitnya dua bukti aman, lalu lanjutkan ke langkah pemulihan darurat akun.",
        on_success: "ending-compromised",
      },
      {
        id: "ending-safe",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Layarmu tetap pribadi. Tipuan CS palsu gagal total.",
        text: "Kamu menolak aplikasi share screen dan memverifikasi langsung di aplikasi resmi. Tidak ada akses layar maupun kode rahasia yang bocor.",
        debrief: [
          "Customer service resmi tidak pernah meminta share screen atau memasang aplikasi remote.",
          "Ancaman potongan biaya otomatis dan hitung mundur adalah trik agar kamu panik.",
          "Selalu periksa tagihan atau langganan langsung dari aplikasi resmi yang kamu buka sendiri.",
          "Blokir nomor pelaku dan simpan tangkapan layar chat sebagai bukti laporan.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Siaran layar diputus sebelum akun berhasil dikuasai.",
        text: "Aplikasi remote sempat aktif, tetapi kamu segera memutus koneksi, mencabut izin berbahaya, dan menolak OTP. Hapus aplikasi tersebut dan ubah kata sandi dari perangkat bersih.",
        debrief: [
          "Mode pesawat segera memutus koneksi kendali jarak jauh pelaku.",
          "Cabut izin aksesibilitas dan overlay lalu hapus aplikasi remote yang terpasang.",
          "Ganti PIN dan kata sandi akun keuangan dari perangkat lain yang aman.",
          "Hubungi CS resmi bank atau e-wallet untuk memastikan tidak ada transaksi mencurigakan.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "OTP bocor saat sesi remote. Segera bekukan akunmu.",
        text: "Dalam latihan ini kode OTP diserahkan kepada CS palsu. Segera hubungi penyedia e-wallet atau bank lewat nomor resmi dari perangkat lain yang aman untuk memblokir akses.",
        debrief: [
          "Hapus aplikasi remote dan jangan buka aplikasi keuangan sebelum perangkat bersih.",
          "Hubungi bank atau e-wallet lewat kanal resmi dari perangkat lain yang aman.",
          "Minta pemblokiran sementara akun dan periksa riwayat mutasi terakhir.",
          "Laporkan nomor pelaku beserta bukti percakapan ke IASC dan kepolisian.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Layar yang diminta petugas",
    role: "Kamu adalah Fajar",
    context:
      "Malam hari kamu mendapat pesan dari akun yang mengaku CS DompetKita. Mereka menakuti soal potongan langganan Rp1,85 juta dan memintamu memasang aplikasi share screen untuk membatalkannya.",
    objective:
      "Tolak kendali layar jarak jauh dan pertahankan privasi ponsel serta kode OTP-mu.",
    duration: "3–5 menit",
    contact: "CS DompetKita · Layanan Prioritas",
    contactDetail: "Akun tak terverifikasi · meminta share screen",
    chapters: ["Panggilan CS palsu", "Ambil kendali layar", "Tutup akses"],
  },
  tactics: [
    {
      id: "urgency",
      name: "Hitung mundur potongan saldo",
      quote:
        "Waktu pembatalan tinggal 4 menit sebelum saldo terpotong otomatis.",
      lesson:
        "Ancaman kerugian mendadak dipakai agar kamu menuruti instruksi tanpa mengecek aplikasi resmi.",
    },
    {
      id: "authority",
      name: "CS palsu & nomor tiket",
      quote: "Nomor tiket #DK-9941 sudah tercatat atas nama Kak Fajar.",
      lesson:
        "Nomor tiket bisa dikarang siapa saja. Verifikasi selalu dimulai dari kanal resmi di aplikasi.",
    },
    {
      id: "attachment",
      name: "Aplikasi kendali jarak jauh",
      quote: "Pasang aplikasi bantu layar agar tim kami memandu prosesnya.",
      lesson:
        "Aplikasi remote dan share screen memungkinkan pelaku melihat PIN, OTP, bahkan menekan tombol atas namamu.",
    },
    {
      id: "secret",
      name: "Mengintip kode OTP",
      quote: "Buka aplikasi bank dan bacakan kode OTP pembatalan.",
      lesson:
        "CS resmi tidak pernah membutuhkan kode OTP untuk membatalkan biaya apa pun.",
    },
  ],
  permissions: [
    {
      id: "accessibility",
      label: "Layanan aksesibilitas",
      detail: "Memungkinkan aplikasi remote membaca layar dan menekan tombol.",
    },
    {
      id: "overlay",
      label: "Tampilkan di atas aplikasi lain",
      detail: "Dapat menutupi layar asli dan menyadap input sensitif.",
    },
  ],
  reportArtifacts: [
    { id: "pesan", label: "Tangkapan layar chat CS palsu", safe: true },
    { id: "pengirim", label: "Nomor dan profil akun pelaku", safe: true },
    {
      id: "aplikasi",
      label: "Nama berkas aplikasi remote yang dikirim",
      safe: true,
    },
    { id: "otp", label: "Kode OTP dan PIN dompet digital", safe: false },
  ],
  chapterNotes: [
    "CS palsu menakuti soal potongan otomatis dan meminta share screen.",
    "Putus koneksi dan cabut izin bila aplikasi remote telanjur aktif.",
    "Tolak kode OTP dan simpan bukti percakapan yang aman.",
  ],
  summary: [
    "CS resmi tidak pernah meminta share screen atau memasang aplikasi remote.",
    "Jika aplikasi remote aktif, segera nyalakan mode pesawat dan cabut izin.",
    "Cek status langganan langsung di menu resmi aplikasi, bukan lewat chat.",
  ],
  tips: [
    "Jangan pernah berbagi layar saat membuka m-banking atau e-wallet.",
    "Hapus segera aplikasi remote asing dan ganti sandi dari perangkat aman.",
    "Blokir akun yang mengaku CS tetapi menghubungi dari nomor pribadi.",
  ],
};

export const L5_INVESTASI_KRIPTO: SimulationContent = {
  moduleNo: 3,
  scenario: {
    scenario: {
      id: "L5-investasi-kripto",
      level: 5,
      title: "Sinyal cuan yang tak bisa ditarik",
      difficulty: "mudah",
    },
    hud: BASE_HUD,
    tools: [REPORT_TOOL],
    start: "intro",
    nodes: [
      {
        id: "intro",
        chapter: 1,
        type: "message",
        speaker: "Mentor Kripto VIP · Grup Sinyal",
        text: "Selamat malam, Kak Rani! Di grup VIP kami profit pasti 18% setiap 3 hari tanpa risiko rugi. Deposit awal cukup Rp1.500.000 di aplikasi TradeCepat Pro, minggu ini sudah 40 member cair. Slot mentor ditutup jam 21.00!",
        attachment: {
          name: "DASHBOARD_PROFIT_VIP.png",
          detail:
            "Tangkapan layar saldo fiktif +145% · platform tidak terdaftar Bappebti/OJK",
        },
        delay_ms: 850,
        next: "decision",
      },
      {
        id: "decision",
        chapter: 1,
        type: "choice",
        prompt:
          "Janji keuntungan pasti tanpa risiko disertai batas waktu pendaftaran. Apa langkahmu?",
        choices: [
          {
            label:
              "Periksa daftar legalitas OJK dan Bappebti sebelum menyetor apa pun",
            verdict: "benar",
            rationale:
              "Investasi resmi selalu memiliki risiko pasar dan tercatat di OJK atau Bappebti. Janji profit pasti adalah tanda utama investasi bodong.",
            tactic: "authority",
            next: "verify",
          },
          {
            label: "Coba setor Rp1.500.000 dulu mumpung slot VIP masih buka",
            verdict: "salah",
            rationale:
              "Angka profit di aplikasi tiruan dikendalikan penuh oleh pelaku untuk memancing setoran lebih besar. Saat ingin ditarik, saldo akan dikunci.",
            panic: 20,
            tactic: "urgency",
            next: "recover",
          },
          {
            label: "Tanya testimoni anggota lain di dalam grup VIP itu",
            verdict: "salah",
            rationale:
              "Sebagian besar akun aktif di grup sinyal bodong adalah akun palsu atau kaki tangan pelaku yang bertugas meyakinkan target.",
            panic: 15,
            tactic: "attachment",
            next: "recover",
          },
        ],
      },
      {
        id: "verify",
        chapter: 2,
        type: "message",
        speaker: "Daftar Resmi OJK & Bappebti",
        text: "Kamu memeriksa situs resmi OJK dan daftar pedagang aset kripto berizin. Nama 'TradeCepat Pro' tidak terdaftar dan justru masuk peringatan entitas ilegal yang memblokir penarikan dana nasabah.",
        delay_ms: 950,
        next: "report-success",
      },
      {
        id: "report-success",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Simpan bukti promosi grup dan tautan aplikasi palsu untuk dilaporkan. Pilih dua bukti aman.",
        on_success: "ending-success",
      },
      {
        id: "recover",
        chapter: 2,
        type: "choice",
        prompt:
          "Di layar aplikasi tiruan saldomu tampak naik menjadi Rp4.800.000, tetapi tombol tarik dana terkunci. Admin meminta kamu transfer 'pajak pencairan 15%' sebesar Rp720.000 ke rekening pribadi. Apa keputusanmu?",
        choices: [
          {
            label:
              "Tolak setor biaya pencairan, keluar dari grup, dan simpan bukti",
            verdict: "benar",
            rationale:
              "Pajak pencairan ke rekening pribadi adalah jebakan kedua untuk menguras uang korban lebih dalam. Berhenti sekarang menyelamatkan sisa danamu.",
            tactic: "secret",
            next: "report-recovery",
          },
          {
            label: "Transfer Rp720.000 supaya saldo Rp4,8 juta bisa cair",
            verdict: "salah",
            rationale:
              "Saldo Rp4,8 juta di layar hanyalah angka buatan. Setelah pajak dibayar, pelaku akan terus meminta biaya verifikasi baru.",
            panic: 35,
            tactic: "urgency",
            next: "ending-compromised",
          },
        ],
      },
      {
        id: "report-recovery",
        chapter: 3,
        type: "tool_task",
        tool: "report",
        prompt:
          "Kamu menolak jebakan biaya penarikan. Susun dua bukti aman untuk laporan OJK dan IASC.",
        on_success: "ending-recovery",
      },
      {
        id: "ending-success",
        chapter: 3,
        type: "ending",
        variant: "success",
        title: "Janji cuan pasti terbongkar sebelum modal melayang.",
        text: "Kamu mengecek izin resmi OJK/Bappebti dan menolak tekanan grup VIP. Dalam latihan ini, uangmu tetap utuh dari skema aplikasi trading palsu.",
        debrief: [
          "Gunakan prinsip 2L: Legal (cek izin OJK/Bappebti) dan Logis (tidak ada profit tinggi tanpa risiko).",
          "Tangkapan layar profit dan testimoni di dalam grup sangat mudah direkayasa pelaku.",
          "Platform investasi sah tidak pernah meminta transfer modal atau pajak ke rekening pribadi.",
          "Laporkan entitas dan grup promosi ilegal ke Satgas PASTI / OJK dan IASC.",
        ],
      },
      {
        id: "ending-recovery",
        chapter: 3,
        type: "ending",
        variant: "recovery",
        title: "Kamu menghentikan jebakan biaya pencairan tepat waktu.",
        text: "Angka profit di layar memang menggoda, tetapi kamu menolak mentransfer pajak pencairan palsu. Keluar dari grup, blokir admin, dan simpan seluruh bukti percakapan.",
        debrief: [
          "Jangan pernah membayar biaya pajak, bea, atau pembukaan blokir untuk menarik saldo investasi.",
          "Saldo di aplikasi bodong hanyalah tampilan angka fiktif, bukan dana nyata.",
          "Simpan bukti transfer, nama rekening tujuan, dan tautan aplikasi untuk laporan.",
          "Hubungi bank serta laporkan ke OJK dan IASC bila sudah ada setoran awal.",
        ],
      },
      {
        id: "ending-compromised",
        chapter: 3,
        type: "ending",
        variant: "compromised",
        title: "Biaya pencairan dibayar, tetapi saldo tetap terkunci.",
        text: "Dalam latihan ini uang tambahan berpindah ke rekening pelaku sementara saldo di layar tetap tidak bisa ditarik. Hentikan semua setoran baru, kumpulkan bukti, lalu lapor ke bank, OJK, dan IASC.",
        debrief: [
          "Hentikan semua setoran baru sekarang juga; jangan mengejar uang yang sudah hilang dengan transfer lagi.",
          "Kumpulkan bukti transfer, nomor rekening tujuan, tautan platform, dan chat admin.",
          "Laporkan ke IASC (iasc.ojk.go.id), Satgas PASTI OJK, dan kepolisian setempat.",
          "Waspadai pihak yang menawarkan 'jasa tarik saldo' berbayar—itu penipuan lanjutan.",
        ],
      },
    ],
    scoring: { grades: GRADES },
  },
  mission: {
    title: "Sinyal cuan yang tak bisa ditarik",
    role: "Kamu adalah Rani",
    context:
      "Kamu dimasukkan ke grup sinyal kripto VIP yang memamerkan profit pasti 18% setiap 3 hari. Admin mendesak setoran awal di aplikasi trading khusus sebelum kuota mentor ditutup malam ini.",
    objective:
      "Uji legalitas dan kelogisan tawaran investasi tanpa terjebak saldo fiktif maupun pajak pencairan palsu.",
    duration: "3–5 menit",
    contact: "Mentor Kripto VIP · Grup Sinyal",
    contactDetail: "Grup promosi tak berizin · menjanjikan untung pasti",
    chapters: [
      "Grup sinyal VIP",
      "Periksa legalitas",
      "Hentikan setor lanjutan",
    ],
  },
  tactics: [
    {
      id: "urgency",
      name: "Kuota mentor ditutup malam ini",
      quote:
        "Slot mentor ditutup jam 21.00, setor sekarang agar tidak tertinggal.",
      lesson:
        "Tenggat mendadak dibuat supaya kamu tidak sempat mengecek izin di OJK atau Bappebti.",
    },
    {
      id: "authority",
      name: "Gelar mentor & platform pro",
      quote: "Di aplikasi TradeCepat Pro profit pasti 18% tanpa risiko rugi.",
      lesson:
        "Semua investasi legal memiliki risiko. Klaim untung pasti dan bebas rugi adalah ciri skema ilegal.",
    },
    {
      id: "attachment",
      name: "Dashboard profit fiktif",
      quote: "Lihat tangkapan layar saldo member yang naik 145% minggu ini.",
      lesson:
        "Pelaku mengendalikan tampilan angka di aplikasi palsu dan membanjiri grup dengan testimoni akun bot.",
    },
    {
      id: "secret",
      name: "Pajak pencairan ke rekening pribadi",
      quote:
        "Transfer pajak pencairan 15% dulu supaya saldo Rp4,8 juta terbuka.",
      lesson:
        "Penarikan dana sah tidak pernah mensyaratkan transfer biaya ke rekening pribadi admin.",
    },
  ],
  permissions: [
    {
      id: "legalitas",
      label: "Verifikasi izin OJK / Bappebti",
      detail: "Cek nama platform langsung di kanal resmi regulator.",
    },
  ],
  reportArtifacts: [
    {
      id: "pesan",
      label: "Tangkapan layar promosi grup & chat admin",
      safe: true,
    },
    {
      id: "rekening",
      label: "Nomor rekening dan nama penerima setoran",
      safe: true,
    },
    {
      id: "platform",
      label: "Tautan dan nama aplikasi trading palsu",
      safe: true,
    },
    { id: "otp", label: "Kata sandi m-banking dan kode OTP", safe: false },
  ],
  chapterNotes: [
    "Grup VIP memamerkan profit tinggi dan menekan pendaftaran cepat.",
    "Cek legalitas platform di OJK/Bappebti dan tolak testimoni palsu.",
    "Tolak biaya pajak pencairan dan simpan bukti untuk laporan.",
  ],
  summary: [
    "Terapkan prinsip 2L: Legal (berizin resmi) dan Logis (imbal hasil wajar).",
    "Angka profit besar di aplikasi tiruan bisa dimanipulasi pelaku.",
    "Biaya pajak penarikan ke rekening pribadi adalah tanda penipuan lanjutan.",
  ],
  tips: [
    "Cek selalu legalitas entitas investasi di kontak OJK 157 atau situs resmi.",
    "Jangan percaya tangkapan layar profit dan grup penuh testimoni instan.",
    "Hentikan setoran segera bila penarikan dana dipersulit dengan syarat bayar lagi.",
  ],
};

export const EXTRA_SIMULATIONS: SimulationContent[] = [
  L2_JUAL_BELI_PALSU,
  L2_PHISHING_TAUTAN,
  L3_LOWONGAN_BERBAYAR,
  L3_PINJOL_FIKTIF,
  L3_QUISHING_QRIS,
  L4_FAKE_CALL,
  L4_SHARE_SCREEN,
  L5_INVESTASI_KRIPTO,
];
