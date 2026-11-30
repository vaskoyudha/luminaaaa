import { z } from "zod";
import {
  REPORT_CONTACTS,
  type ReportChannelId,
  type ReportContact,
} from "@/data/report-contacts";
import {
  IASC,
  KOMDIGI,
  MODUS_TACTICS,
  REPORT_CHANNELS,
  type ReportChannel,
  TACTIC_BY_ID,
  VERIFY_STEPS,
} from "@/data/tactics";
import {
  AGENT_IDENTITIES,
  CREW_IDS,
  type CrewId,
} from "@/lib/agents/identities";
import { formattedLaporan, MODUS, MODUS_BY_ID, type Modus } from "@/lib/modus";
import { L1_KURIR_APK, MISSION } from "@/lib/simulasi/scenario";
import { EXTRA_SIMULATIONS } from "@/lib/simulasi/scenarios";

/**
 * Deterministic 12-modus matcher, specialist auto-router, and grounded 4-part
 * action kit builder.
 *
 * Every module link (`/belajar/<no>`), playable simulation link
 * (`/simulasi/<id>`), verification step, and official Indonesian reporting
 * contact comes strictly from Lumina's verified catalog so no LLM call can
 * ever fabricate a hotline number or broken route.
 */

export interface AssignedSpecialist {
  id: CrewId;
  displayName: string;
  field: string;
  portrait: string;
  roleNote: string;
}

export interface ModusTacticSummary {
  id: string;
  nama: string;
  cara: string;
  tanda: string;
  pembeda: string;
}

export interface ModusModuleLink {
  no: number;
  title: string;
  href: string;
  status: "lengkap" | "segera";
}

export interface ModusSimulationLink {
  id: string;
  title: string;
  level: number;
  duration: string;
  href: string;
}

export interface GroundedReportChannel {
  id: ReportChannelId;
  label: string;
  href: string;
  note: string;
  contacts: readonly ReportContact[];
}

export interface ModusAdvice {
  summary: string;
  watchouts: string[];
  actionSteps: string[];
  specialistNotes: {
    agentId: CrewId;
    note: string;
  }[];
}

export interface ModusRecommendationKit {
  modus: {
    id: string;
    no: number | null;
    nama: string;
    laporanLabel: string;
    kerugian: string;
    level: number;
    ciri: readonly string[];
    isGeneral: boolean;
  };
  specialists: AssignedSpecialist[];
  tactics: ModusTacticSummary[];
  preventionSteps: { do: string; why: string }[];
  moduleLink: ModusModuleLink | null;
  simulationLink: ModusSimulationLink | null;
  reportChannels: GroundedReportChannel[];
  fallbackAdvice: ModusAdvice;
}

export interface AdvisorApiResponse {
  ok: true;
  kit: ModusRecommendationKit;
  advice: ModusAdvice;
  source: "model" | "fallback";
  modelConfigured: boolean;
}

export const ModusAdviceSchema = z.object({
  summary: z.string().min(12).max(900),
  watchouts: z.array(z.string().min(4).max(240)).min(1).max(5),
  actionSteps: z.array(z.string().min(4).max(260)).min(1).max(5),
  specialistNotes: z
    .array(
      z.object({
        agentId: z.enum([
          "message",
          "link",
          "identity",
          "conversation",
          "job",
          "marketplace",
          "qris",
          "evidence",
        ]),
        note: z.string().min(6).max(240),
      }),
    )
    .max(4)
    .default([]),
});

interface SpecialistAssignmentRule {
  id: CrewId;
  roleNote: string;
}

/**
 * Maps each of the 12 scam moduses to the exact Lumina specialist crew that
 * inspects and advises on it.
 */
export const MODUS_SPECIALISTS: Readonly<
  Record<string, readonly SpecialistAssignmentRule[]>
> = {
  "jual-beli-palsu": [
    {
      id: "marketplace",
      roleNote:
        "Memeriksa alur transaksi, tawaran harga miring, dan ajakan bayar di luar rekber.",
    },
    {
      id: "qris",
      roleNote:
        "Mengecek jalur pembayaran ke rekening pribadi, DP dulu, dan trik QRIS.",
    },
    {
      id: "message",
      roleNote:
        "Membaca desakan stok terbatas dan bujukan pindah ke chat pribadi.",
    },
  ],
  "fake-call": [
    {
      id: "identity",
      roleNote:
        "Menguji klaim penelepon yang mengaku bank, polisi, atau instansi dari nomor biasa.",
    },
    {
      id: "conversation",
      roleNote:
        "Melacak tekanan bertahap dan larangan menutup telepon atau verifikasi.",
    },
    {
      id: "message",
      roleNote: "Menandai permintaan OTP/PIN dan ancaman pemblokiran mendadak.",
    },
  ],
  "investasi-bodong": [
    {
      id: "qris",
      roleNote:
        "Mengamati alur setoran modal, kripto, dan syarat biaya pencairan.",
    },
    {
      id: "link",
      roleNote:
        "Memeriksa situs trading tiruan dan tautan grup investasi mencurigakan.",
    },
    {
      id: "message",
      roleNote:
        "Membongkar janji untung pasti dan tekanan setor ulang saat penarikan terkunci.",
    },
  ],
  "lowongan-tugas-berbayar": [
    {
      id: "job",
      roleNote:
        "Membedah lowongan palsu, tugas like/subscribe, dan skema top-up bertingkat.",
    },
    {
      id: "message",
      roleNote:
        "Mengenali umpan komisi cepat yang mendorong setoran modal lebih besar.",
    },
    {
      id: "evidence",
      roleNote:
        "Merangkum bukti transfer, tangkapan layar grup tugas, dan nomor rekruter.",
    },
  ],
  "undian-hadiah-palsu": [
    {
      id: "message",
      roleNote:
        "Menangkap pola 'Anda menang' yang diikuti tagihan pajak atau biaya admin di muka.",
    },
    {
      id: "identity",
      roleNote:
        "Memverifikasi pengirim yang mencatut merek besar atau panitia undian.",
    },
    {
      id: "link",
      roleNote:
        "Mengecek formulir klaim hadiah tiruan yang memancing data KTP atau login.",
    },
  ],
  "love-scam": [
    {
      id: "conversation",
      roleNote:
        "Mendeteksi pola pendekatan jangka panjang sebelum masuk ke permintaan uang atau pemerasan.",
    },
    {
      id: "identity",
      roleNote:
        "Menguji keaslian profil kenalan online dan klaim paket tertahan bea cukai.",
    },
    {
      id: "evidence",
      roleNote:
        "Membantu mengamankan bukti chat dan ancaman video call untuk pelaporan.",
    },
  ],
  "phishing-tautan": [
    {
      id: "link",
      roleNote:
        "Membongkar domain mirip merek resmi, tautan pemendek, dan TLD berisiko.",
    },
    {
      id: "identity",
      roleNote:
        "Membandingkan pengirim dan halaman login dengan kanal resmi bank atau e-wallet.",
    },
    {
      id: "message",
      roleNote:
        "Menyorot narasi akun terblokir atau verifikasi darurat yang memaksa klik.",
    },
  ],
  "social-engineering": [
    {
      id: "conversation",
      roleNote:
        "Mengenali skrip CS palsu yang memandu korban membuka share screen atau remote app.",
    },
    {
      id: "identity",
      roleNote:
        "Menguji klaim petugas layanan resmi yang menghubungi dari nomor tidak terdaftar.",
    },
    {
      id: "message",
      roleNote:
        "Memperingatkan permintaan akses layar, kode OTP, dan instruksi rahasia.",
    },
  ],
  "pinjol-fiktif": [
    {
      id: "message",
      roleNote:
        "Menandai janji cair cepat dengan biaya di muka dan ancaman sebar kontak.",
    },
    {
      id: "link",
      roleNote:
        "Memeriksa tautan aplikasi pinjaman tidak resmi di luar pengawasan OJK.",
    },
    {
      id: "evidence",
      roleNote:
        "Menyusun bukti teror data dan nomor penagih untuk laporan resmi.",
    },
  ],
  "apk-whatsapp": [
    {
      id: "message",
      roleNote:
        "Mendeteksi umpan kurir paket, undangan nikah, atau tagihan berlampiran file .apk.",
    },
    {
      id: "link",
      roleNote: "Memeriksa tautan unduhan aplikasi di luar Play Store resmi.",
    },
    {
      id: "conversation",
      roleNote:
        "Mengantisipasi langkah lanjutan pencurian SMS OTP dan akses m-banking.",
    },
  ],
  "quishing-qris": [
    {
      id: "qris",
      roleNote:
        "Membaca struktur QRIS, kecocokan nama merchant (prinsip PASTI), dan stiker tempelan.",
    },
    {
      id: "link",
      roleNote:
        "Memeriksa QR yang ternyata mengarah ke situs phishing, bukan pembayaran QRIS.",
    },
    {
      id: "evidence",
      roleNote:
        "Mendokumentasikan lokasi stiker palsu dan detail penerima transaksi.",
    },
  ],
  "musiman-catut-institusi": [
    {
      id: "identity",
      roleNote:
        "Menguji klaim instansi pemerintah, pajak, bansos, CPNS, atau program Ramadan.",
    },
    {
      id: "link",
      roleNote:
        "Memeriksa domain formulir tiruan yang bukan berakhiran resmi .go.id.",
    },
    {
      id: "qris",
      roleNote:
        "Menandai pembayaran biaya administrasi yang diarahkan ke rekening pribadi.",
    },
  ],
};

const GENERAL_SPECIALISTS: readonly SpecialistAssignmentRule[] = [
  {
    id: "message",
    roleNote:
      "Membaca taktik rekayasa sosial seperti urgensi palsu, iming-iming, dan ancaman.",
  },
  {
    id: "link",
    roleNote:
      "Memeriksa keaslian tautan, domain tiruan, dan penyingkat URL sebelum diklik.",
  },
  {
    id: "evidence",
    roleNote:
      "Membantu menyiapkan langkah cek mandiri dan bukti pelaporan yang rapi.",
  },
];

interface ModusMatcherRule {
  modusId: string;
  patterns: readonly { regex: RegExp; weight: number }[];
}

const MODUS_MATCHERS: readonly ModusMatcherRule[] = [
  {
    modusId: "quishing-qris",
    patterns: [
      {
        regex: /\b(quishing|qris|qr\s*palsu|stiker\s*qr|barcode\s*bayar)\b/i,
        weight: 5,
      },
      { regex: /\b(scan\s*qr|pindai\s*qr|nama\s*merchant|nmid)\b/i, weight: 3 },
    ],
  },
  {
    modusId: "social-engineering",
    patterns: [
      {
        regex:
          /\b(share\s*screen|berbagi\s*layar|remote\s*app|anydesk|teamviewer|kendali\s*layar)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(social\s*engineering|rekayasa\s*sosial|cs\s*palsu|customer\s*service\s*palsu)\b/i,
        weight: 4,
      },
    ],
  },
  {
    modusId: "apk-whatsapp",
    patterns: [
      {
        regex:
          /\b(\.?apk|file\s*apk|undangan\s*nikah|foto\s*paket|resi\s*paket|kurir\s*paket)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(instal\s*aplikasi|sumber\s*tidak\s*dikenal|curi\s*sms|whatsapp\s*apk)\b/i,
        weight: 3,
      },
    ],
  },
  {
    modusId: "jual-beli-palsu",
    patterns: [
      {
        regex:
          /\b(jual[\s-]*beli|olshop|toko\s*online|marketplace|rekber|dp\s*dulu|dp\s*pribadi)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(barang\s*murah|harga\s*miring|flash\s*sale\s*palsu|transfer\s*luar\s*aplikasi|resi\s*palsu)\b/i,
        weight: 4,
      },
    ],
  },
  {
    modusId: "fake-call",
    patterns: [
      {
        regex:
          /\b(fake\s*call|telepon\s*palsu|penelepon|mengaku\s*(?:bank|polisi|petugas|keluarga|kurir))\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(minta\s*otp|sebut\s*otp|kode\s*otp|nomor\s*asing\s*telepon|voice\s*scam)\b/i,
        weight: 3,
      },
    ],
  },
  {
    modusId: "investasi-bodong",
    patterns: [
      {
        regex:
          /\b(investasi\s*bodong|kripto|crypto|trading\s*palsu|sinyal\s*cuan|untung\s*pasti)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(saham\s*palsu|robot\s*trading|tarik\s*dana\s*terkunci|profit\s*harian|bappebti)\b/i,
        weight: 4,
      },
      { regex: /\binvestasi\b/i, weight: 2 },
    ],
  },
  {
    modusId: "lowongan-tugas-berbayar",
    patterns: [
      {
        regex:
          /\b(tugas\s*berbayar|kerja\s*sampingan|like\s*subscribe|top[\s-]*up\s*tugas|misi\s*like)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(lowongan\s*(?:palsu|bodong|kerja)|loker\s*palsu|biaya\s*rekrutmen|rekruter\s*palsu)\b/i,
        weight: 4,
      },
      { regex: /\b(lowongan|loker)\b/i, weight: 2 },
    ],
  },
  {
    modusId: "undian-hadiah-palsu",
    patterns: [
      {
        regex:
          /\b(undian|hadiah\s*palsu|menang\s*(?:mobil|motor|hadiah|undian)|pajak\s*hadiah)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(giveaway\s*palsu|biaya\s*klaim\s*hadiah|biaya\s*admin\s*hadiah)\b/i,
        weight: 4,
      },
    ],
  },
  {
    modusId: "love-scam",
    patterns: [
      {
        regex:
          /\b(love\s*scam|romance\s*scam|pemerasan\s*video\s*call|vcs|sextortion)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(kenalan\s*online|pacar\s*online|paket\s*tertahan\s*bea\s*cukai|kencan\s*online)\b/i,
        weight: 4,
      },
    ],
  },
  {
    modusId: "phishing-tautan",
    patterns: [
      {
        regex:
          /\b(phishing|tautan\s*palsu|link\s*palsu|situs\s*tiruan|domain\s*mirip|login\s*palsu)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(akun\s*diblokir|verifikasi\s*tautan|link\s*bank\s*palsu|klik\s*link|tautan\s*mencurigakan)\b/i,
        weight: 3,
      },
    ],
  },
  {
    modusId: "pinjol-fiktif",
    patterns: [
      {
        regex:
          /\b(pinjol|pinjaman\s*online|pinjaman\s*fiktif|pinjol\s*ilegal|teror\s*data|sebar\s*data)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(izin\s*kontak|akses\s*kontak|biaya\s*pencairan\s*pinjaman|debt\s*collector\s*ilegal)\b/i,
        weight: 4,
      },
    ],
  },
  {
    modusId: "musiman-catut-institusi",
    patterns: [
      {
        regex:
          /\b(bansos|cpns|catut\s*institusi|pajak\s*palsu|bantuan\s*sosial|musiman|ramadan\s*palsu)\b/i,
        weight: 5,
      },
      {
        regex:
          /\b(kementerian\s*palsu|subsidi\s*palsu|bea\s*cukai\s*palsu|rekening\s*pribadi\s*instansi)\b/i,
        weight: 4,
      },
    ],
  },
];

const SIMULATION_BY_ID = new Map<
  string,
  { id: string; title: string; level: number; duration: string }
>([
  [
    L1_KURIR_APK.scenario.id,
    {
      id: L1_KURIR_APK.scenario.id,
      title: MISSION.title,
      level: L1_KURIR_APK.scenario.level,
      duration: MISSION.duration,
    },
  ],
  ...EXTRA_SIMULATIONS.map(
    (entry) =>
      [
        entry.scenario.scenario.id,
        {
          id: entry.scenario.scenario.id,
          title: entry.mission.title,
          level: entry.scenario.scenario.level,
          duration: entry.mission.duration,
        },
      ] as const,
  ),
]);

const CREW_SET = new Set<string>(CREW_IDS);

export function isCrewId(id: string): id is CrewId {
  return CREW_SET.has(id);
}

/**
 * Matches a free-text Indonesian query to one of Lumina's 12 documented scam
 * moduses. Returns `null` when the query is general or unrelated to a specific
 * scheme.
 */
export function matchModusFromText(text: string): Modus | null {
  const clean = text.trim();
  if (!clean) return null;

  const exactId = MODUS_BY_ID.get(clean.toLowerCase());
  if (exactId) return exactId;

  let bestId: string | null = null;
  let bestScore = 0;

  for (const rule of MODUS_MATCHERS) {
    let score = 0;
    for (const pattern of rule.patterns) {
      if (pattern.regex.test(clean)) score += pattern.weight;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = rule.modusId;
    }
  }

  return bestId ? (MODUS_BY_ID.get(bestId) ?? null) : null;
}

/**
 * Returns all scam moduses handled by a given Lumina specialist agent.
 */
export function modusesForAgent(agentId: string): Modus[] {
  if (!isCrewId(agentId)) return [];
  return MODUS.filter((modus) =>
    (MODUS_SPECIALISTS[modus.id] ?? []).some((item) => item.id === agentId),
  );
}

function hydrateChannels(
  channels: readonly ReportChannel[],
): GroundedReportChannel[] {
  return channels.map((channel) => ({
    id: channel.id,
    label: channel.label,
    href: channel.href,
    note: channel.note,
    contacts: REPORT_CONTACTS[channel.id] ?? [],
  }));
}

function buildSpecialists(
  modusId: string | null,
  preferredAgent?: CrewId | null,
): AssignedSpecialist[] {
  const baseRules =
    (modusId ? MODUS_SPECIALISTS[modusId] : undefined) ?? GENERAL_SPECIALISTS;

  const ordered: SpecialistAssignmentRule[] = [...baseRules];
  if (preferredAgent && !ordered.some((item) => item.id === preferredAgent)) {
    ordered.unshift({
      id: preferredAgent,
      roleNote: AGENT_IDENTITIES[preferredAgent].purpose,
    });
  } else if (preferredAgent) {
    const idx = ordered.findIndex((item) => item.id === preferredAgent);
    if (idx > 0) {
      const [picked] = ordered.splice(idx, 1);
      if (picked) ordered.unshift(picked);
    }
  }

  return ordered.slice(0, 3).map((rule) => {
    const identity = AGENT_IDENTITIES[rule.id];
    return {
      id: rule.id,
      displayName: identity.displayName,
      field: identity.field,
      portrait: identity.portrait,
      roleNote: rule.roleNote,
    };
  });
}

function buildFallbackAdvice(
  modus: Modus | null,
  specialists: readonly AssignedSpecialist[],
  steps: readonly { do: string; why: string }[],
  tactics: readonly ModusTacticSummary[],
): ModusAdvice {
  const lead = specialists[0];
  if (!modus) {
    return {
      summary: `${lead?.displayName ?? "Mochi"} dan tim agen Lumina siap membantu kamu mengenali pola penipuan digital. Kunci utamanya: jangan buru-buru percaya pada desakan waktu, tautan asing, atau permintaan transfer/OTP — selalu verifikasi lewat kanal resmi.`,
      watchouts: [
        "Desakan waktu sempit agar kamu tidak sempat mengecek kebenaran pesan.",
        "Permintaan kode OTP, PIN, password, share screen, atau instal file .apk.",
        "Ajakan pindah transaksi ke chat pribadi atau transfer ke rekening perorangan.",
      ],
      actionSteps: steps.slice(0, 3).map((step) => `${step.do} (${step.why})`),
      specialistNotes: specialists.map((agent) => ({
        agentId: agent.id,
        note: agent.roleNote,
      })),
    };
  }

  const primaryTactic = tactics[0];
  return {
    summary: `Tim agen Lumina menugaskan ${specialists.map((s) => s.displayName).join(" & ")} untuk membedah modus **${modus.nama}**. Pola ini biasanya memanfaatkan ${primaryTactic ? primaryTactic.nama.toLowerCase() : "tekanan psikologis"} dengan ciri khas ${modus.ciri.slice(0, 2).join(" dan ").toLowerCase()}. Tenang, kamu bisa mencegahnya dengan memeriksa kanal resmi sebelum bertindak.`,
    watchouts: [
      ...modus.ciri,
      ...(primaryTactic ? [primaryTactic.pembeda] : []),
    ].slice(0, 4),
    actionSteps: steps.slice(0, 3).map((step) => `${step.do} — ${step.why}`),
    specialistNotes: specialists.map((agent) => ({
      agentId: agent.id,
      note: agent.roleNote,
    })),
  };
}

const GENERAL_VERIFY_STEPS: readonly { do: string; why: string }[] = [
  {
    do: "Berhenti sejenak saat menerima pesan yang mendesak atau menjanjikan hadiah besar.",
    why: "Tenggat waktu sempit sengaja dibuat supaya kamu lupa memeriksa fakta.",
  },
  {
    do: "Verifikasi lewat situs atau nomor resmi yang kamu cari sendiri, bukan dari pesan.",
    why: "Nomor pengirim, nama tampilan, dan tautan di dalam chat sangat mudah dipalsukan.",
  },
  {
    do: "Jangan pernah membagikan OTP, PIN, password, share screen, atau memasang file .apk.",
    why: "Tidak ada bank, kurir, atau instansi resmi yang membutuhkan akses tersebut.",
  },
];

/**
 * Builds the complete, verified 4-part recommendation kit for a specific scam
 * modus (or a general safety kit when `modusId` is null/unknown).
 */
export function buildModusKit(
  modusId: string | null,
  preferredAgent?: CrewId | null,
): ModusRecommendationKit {
  const modus = modusId ? (MODUS_BY_ID.get(modusId) ?? null) : null;
  const specialists = buildSpecialists(modus?.id ?? null, preferredAgent);

  if (!modus) {
    const tactics: ModusTacticSummary[] = [
      TACTIC_BY_ID.get("urgensi"),
      TACTIC_BY_ID.get("otoritas"),
      TACTIC_BY_ID.get("rahasia"),
    ]
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((tactic) => ({
        id: tactic.id,
        nama: tactic.nama,
        cara: tactic.cara,
        tanda: tactic.tanda,
        pembeda: tactic.pembeda,
      }));
    const preventionSteps = [...GENERAL_VERIFY_STEPS];
    return {
      modus: {
        id: "panduan-umum",
        no: null,
        nama: "Panduan Umum Pencegahan Penipuan",
        laporanLabel: "12 modus utama",
        kerugian: "Perlindungan menyeluruh",
        level: 1,
        ciri: [
          "Urgensi palsu & ancaman mendadak",
          "Permintaan OTP/PIN atau file APK",
          "Tautan tiruan & transfer ke rekening pribadi",
        ],
        isGeneral: true,
      },
      specialists,
      tactics,
      preventionSteps,
      moduleLink: {
        no: 10,
        title: "Katalog 12 Modul Anti-Penipuan",
        href: "/belajar",
        status: "lengkap",
      },
      simulationLink: {
        id: "L1-kurir-apk",
        title: "Paket sebelum pulang",
        level: 1,
        duration: "3–5 menit",
        href: "/simulasi/L1-kurir-apk",
      },
      reportChannels: hydrateChannels([IASC, KOMDIGI]),
      fallbackAdvice: buildFallbackAdvice(
        null,
        specialists,
        preventionSteps,
        tactics,
      ),
    };
  }

  const tacticIds = MODUS_TACTICS[modus.id] ?? [];
  const tactics: ModusTacticSummary[] = tacticIds
    .map((id) => TACTIC_BY_ID.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((tactic) => ({
      id: tactic.id,
      nama: tactic.nama,
      cara: tactic.cara,
      tanda: tactic.tanda,
      pembeda: tactic.pembeda,
    }));

  const preventionSteps = [...(VERIFY_STEPS[modus.id] ?? GENERAL_VERIFY_STEPS)];

  const scenarioEntry = modus.scenarioId
    ? SIMULATION_BY_ID.get(modus.scenarioId)
    : undefined;

  const simulationLink: ModusSimulationLink | null = scenarioEntry
    ? {
        id: scenarioEntry.id,
        title: scenarioEntry.title,
        level: scenarioEntry.level,
        duration: scenarioEntry.duration,
        href: `/simulasi/${scenarioEntry.id}`,
      }
    : null;

  const reportChannels = hydrateChannels(
    REPORT_CHANNELS[modus.id] ?? [IASC, KOMDIGI],
  );

  return {
    modus: {
      id: modus.id,
      no: modus.no,
      nama: modus.nama,
      laporanLabel: formattedLaporan(modus),
      kerugian: modus.kerugian,
      level: modus.level,
      ciri: modus.ciri,
      isGeneral: false,
    },
    specialists,
    tactics,
    preventionSteps,
    moduleLink: {
      no: modus.no,
      title: `Modul ${String(modus.no).padStart(2, "0")} · ${modus.nama}`,
      href: `/belajar/${modus.no}`,
      status: modus.modulStatus,
    },
    simulationLink,
    reportChannels,
    fallbackAdvice: buildFallbackAdvice(
      modus,
      specialists,
      preventionSteps,
      tactics,
    ),
  };
}
