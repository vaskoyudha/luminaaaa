import type { ValidationSummary } from "@/lib/contracts/agent-run";
import {
  type AgentStage,
  type AgentTrace,
  STAGE_LABEL,
} from "@/lib/contracts/agent-run";
import {
  type AgentId,
  riskFor,
  type ScoreResult,
  type Signal,
} from "@/lib/contracts/score";
import { MODUS_BY_ID, MODUS_BY_NO, UNRECOGNIZED_ID } from "@/lib/modus";
import { conversationSignals } from "@/lib/scoring/conversation";
import type { DetectorId } from "@/lib/scoring/detector-ids";
import { emailSignals } from "@/lib/scoring/email";
import { fingerprintSignals } from "@/lib/scoring/fingerprint";
import { identitySignals } from "@/lib/scoring/identity";
import { injectionSignals } from "@/lib/scoring/injection";
import { jobSignals } from "@/lib/scoring/job";
import { extractLinks, linkSignals } from "@/lib/scoring/link";
import { marketplaceSignals } from "@/lib/scoring/marketplace";
import { annotateSignal } from "@/lib/scoring/mechanism";
import {
  detectMessage,
  HARD_RULES,
  messageSignals,
} from "@/lib/scoring/message";
import { normalizeWithMap } from "@/lib/scoring/normalize";
import { qrisSignals } from "@/lib/scoring/qris";
import { validateSignals } from "@/lib/scoring/validate";

/**
 * Scoring Orchestrator — the ONLY place a score is produced (§11.1).
 *
 * The LLM is the voice, not the judge — except after two distinct agents ground
 * the same pattern. Then `authorScore()` may adopt Lumina's number from that
 * consensus (docs/superpowers/specs/2026-11-10-consensus-score-design.md).
 * Nothing in `companion/` may compute or adjust `score`, `risk`, or `signals`.
 *
 * Structure: one ordered detector list drives both public functions, so the
 * verdict and the trace cannot drift. `scoreWithTrace` measures; `finalize`
 * scores. A detector never returns a number that reaches the user directly.
 */

/** Probabilistic OR: independent findings accumulate, never exceed 100. */
function accumulate(weights: readonly number[]): number {
  const remaining = weights.reduce((acc, w) => acc * (1 - clamp01(w)), 1);
  return Math.round((1 - remaining) * 100);
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function dedupe(signals: Signal[]): Signal[] {
  const byLabel = new Map<string, Signal>();
  for (const s of signals) {
    const existing = byLabel.get(s.label);
    if (!existing || s.weight > existing.weight) byLabel.set(s.label, s);
  }
  return [...byLabel.values()];
}

const MODUS_KEYWORDS: ReadonlyArray<{ modus: string; pattern: RegExp }> = [
  {
    modus: "apk-whatsapp",
    pattern: /\.apk\b|\bfile\s+apk\b|undangan.{0,20}\.apk/i,
  },
  {
    modus: "pinjol-fiktif",
    pattern:
      /\b(?:pinjol|pinjaman\s+online|dana\s+cepat|teror\s+data|sebar\s+data)\b/i,
  },
  {
    modus: "social-engineering",
    pattern:
      /\b(?:share\s*screen|berbagi\s+layar|anydesk|teamviewer|remote)\b/i,
  },
  {
    modus: "quishing-qris",
    pattern: /\b(?:qris|qr\s*code|scan\s+qr|stiker\s+qr)\b/i,
  },
  {
    modus: "investasi-bodong",
    pattern:
      /\b(?:investasi|trading|crypto|kripto|profit|bunga|robot\s+trading)\b/i,
  },
  {
    modus: "undian-hadiah-palsu",
    pattern: /\b(?:menang|hadiah|undian|pemenang|beruntung)\b/i,
  },
  {
    modus: "lowongan-tugas-berbayar",
    pattern:
      /\b(?:lowongan|penempatan|tugas|like|subscribe|top\s*up|topup|komisi)\b/i,
  },
  {
    modus: "love-scam",
    pattern:
      /\b(?:sayang|pacarku|cinta|kenalan|video\s*call|paket\s+tertahan)\b/i,
  },
  {
    modus: "phishing-tautan",
    // "Akun Anda akan diblokir dalam 2 jam" is the ordinary Indonesian
    // phrasing; the exact string "akun diblokir" never appears in it.
    pattern:
      /\b(?:login|verifikasi\s+akun|tautan|link|password|akun\s+(?:anda\s+)?(?:akan\s+)?(?:diblokir|ditutup|dibekukan))\b/i,
  },
  {
    modus: "jual-beli-palsu",
    pattern: /\b(?:jual|beli|barang|ongkir|transfer|rekening|dp)\b/i,
  },
];

function classifyModus(text: string, signals: readonly Signal[]): string {
  const ruleIds = signals.map((s) => s.ruleId ?? "");
  const hasRule = (id: string) => ruleIds.includes(`message.${id}`);
  const isLinkFinding = signals.some(
    (s) => s.agent === "link" && s.weight >= 0.5,
  );
  const isEmailFinding = signals.some(
    (s) => s.agent === "email" && s.weight >= 0.5,
  );
  const callContext =
    /\b(?:telepon|ditelepon|nelpon|menelepon|panggilan|teleponan|call|voice)\b/i.test(
      text,
    );

  /*
   * Scheme families with an explicit owner. A seed-phrase request is a crypto
   * theft attempt even when no investment word is present, and a leaked-photo
   * threat is love-scam's extortion branch, not a generic "social" case.
   */
  if (hasRule("extortion-threat")) return "love-scam";
  if (hasRule("crypto-seed-request") || hasRule("wallet-drain"))
    return "investasi-bodong";
  if (hasRule("tech-support-scam")) return "social-engineering";
  if (hasRule("bec-payment-change") || hasRule("bec-no-callback"))
    return "social-engineering";
  if (hasRule("charity-private-account")) return "musiman-catut-institusi";
  if (hasRule("parcel-fee")) return "jual-beli-palsu";

  if (ruleIds.some((id) => id.includes("investment-")))
    return "investasi-bodong";
  if (ruleIds.some((id) => id.includes("love-"))) return "love-scam";
  if (
    /\b(?:bansos|bantuan sosial|subsidi|program bantuan|kementerian|dinas)\b/i.test(
      text,
    ) &&
    /biaya|bayar|transfer|rekening pribadi/i.test(text)
  )
    return "musiman-catut-institusi";
  const hasApk = signals.some((s) => s.label.includes("APK"));
  if (hasApk) return "apk-whatsapp";
  if (/\b(?:teror\s+kontak|pinjaman\s+belum\s+cair)\b/i.test(text))
    return "pinjol-fiktif";
  if (
    /\b(?:paket|pengiriman)\b[^.!?]{0,80}\b(?:tertahan|kurir|pelacakan)\b/i.test(
      text,
    )
  )
    return "jual-beli-palsu";

  const hasOtpRequest = hasRule("otp-request");
  const hasAuthority = signals.some((s) => s.label.includes("Mengaku dari"));

  /*
   * The vector decides the family. A link that imitates a bank and asks for a
   * credential is phishing, even when the same message also names a bank and
   * asks for an OTP. Fake-call is reserved for a phone/voice pretext, or for a
   * request with no link to click.
   */
  if (hasOtpRequest && isLinkFinding && !callContext) return "phishing-tautan";
  if (hasOtpRequest && (callContext || hasAuthority || !isLinkFinding))
    return "fake-call";
  if (/komisi/i.test(text) && /top\s*up|tugas|like/i.test(text))
    return "lowongan-tugas-berbayar";
  if (/kepolisian|polres/i.test(text) && /tilang|denda/i.test(text))
    return "social-engineering";

  for (const { modus, pattern } of MODUS_KEYWORDS) {
    if (pattern.test(text)) return modus;
  }
  return isLinkFinding || isEmailFinding ? "phishing-tautan" : UNRECOGNIZED_ID;
}

const ADVICE: Record<string, string[]> = {
  "apk-whatsapp": [
    "Jangan instal file APK itu, dan jangan buka lagi pesannya.",
    "Hapus file dari penyimpanan, bukan hanya dari chat.",
    "Cek mutasi rekening dan riwayat SMS OTP hari ini.",
    "Konfirmasi ke pengirim lewat nomor yang kamu sudah kenal.",
  ],
  "fake-call": [
    "Tutup teleponnya. Bank tidak pernah menelepon untuk minta OTP.",
    "Jangan hubungi nomor yang menelepon; hubungi nomor di belakang kartu.",
    "Ganti PIN dan password m-banking dari perangkat sendiri.",
    "Kalau OTP sudah diberikan, hubungi bank sekarang untuk membekukan akses.",
  ],
  "phishing-tautan": [
    "Jangan buka tautannya, dan jangan isi formulir apa pun.",
    "Buka aplikasi atau situs resmi dengan mengetik alamatnya sendiri.",
    "Ganti password akun yang sudah terlanjur diisi.",
    "Laporkan tautannya ke Komdigi dan bank terkait.",
  ],
  "investasi-bodong": [
    "Jangan menambah setoran apa pun, termasuk biaya pencairan.",
    "Cek legalitas di OJK dan Bappebti sebelum meneruskan.",
    "Simpan bukti transfer dan tangkapan layar percakapan.",
    "Laporkan ke IASC dan OJK.",
  ],
  "undian-hadiah-palsu": [
    "Hadiah sah tidak pernah meminta pembayaran lebih dulu.",
    "Jangan transfer biaya admin atau pajak.",
    "Blokir pengirimnya.",
  ],
  "lowongan-tugas-berbayar": [
    "Berhenti di titik diminta top-up — di situlah kerugian dimulai.",
    "Jangan setor uang agar saldo bisa dicairkan.",
    "Simpan bukti transfer untuk laporan.",
  ],
  "jual-beli-palsu": [
    "Jangan transfer di luar marketplace.",
    "Minta video call barang dan cek rekening penjual di cekrekening.id.",
    "Batalkan transaksi kalau penjual menolak rekber.",
  ],
  "pinjol-fiktif": [
    "Jangan bayar biaya di muka untuk pencairan.",
    "Cek izin pinjol di OJK.",
    "Simpan bukti ancaman untuk laporan polisi.",
  ],
  "love-scam": [
    "Jangan kirim uang atau dokumen pribadi.",
    "Jangan lanjutkan video call tanpa pakaian.",
    "Simpan bukti, lalu blokir dan laporkan akunnya.",
  ],
  "social-engineering": [
    "Tutup aplikasi remote yang sudah terpasang.",
    "Cabut akses share screen, lalu ganti password m-banking.",
    "Hubungi bank lewat nomor resmi, bukan nomor penelepon.",
  ],
  "quishing-qris": [
    "Periksa nama penerima di aplikasi sebelum menekan bayar.",
    "Jangan bayar kalau nama merchant tidak sesuai.",
    "Laporkan stiker QRIS yang dicurigai ke bank/merchant.",
  ],
  "musiman-catut-institusi": [
    "Cek informasi hanya di situs resmi instansi.",
    "Jangan membayar ke rekening pribadi.",
  ],
  [UNRECOGNIZED_ID]: [
    "Jangan kirim uang, OTP, atau data pribadi dulu.",
    "Verifikasi lewat kanal resmi yang kamu ketik sendiri.",
  ],
};

/**
 * Advice that belongs to a mechanism, not to the module it is filed under.
 *
 * BEC and tech-support both map to the social-engineering module, but the
 * first thing a reader must do is different: verify a changed bank account
 * versus cut remote access. Reading only `modus` would print the wrong
 * instruction under a correct score.
 */
const RULE_ADVICE: ReadonlyArray<{ ruleId: string; advice: string[] }> = [
  {
    ruleId: "message.extortion-threat",
    advice: [
      "Jangan bayar atau menuruti ancaman; membayar tidak menghapus bukti.",
      "Simpan tangkapan layar, tautan profil, dan nomor pengirim.",
      "Laporkan akun dan blokir; jika foto/video sudah tersebar, laporkan ke polisi.",
      "Minta bantuan orang yang kamu percaya; ini pemerasan, bukan kesalahanmu.",
    ],
  },
  {
    ruleId: "message.crypto-seed-request",
    advice: [
      "Jangan pernah mengirim seed/recovery phrase ke siapa pun.",
      "Pindahkan aset ke wallet baru yang kamu buat sendiri, lalu cabut izin lama.",
      "Abaikan dukungan resmi yang meminta kata pemulihan; tidak ada yang sah.",
    ],
  },
  {
    ruleId: "message.wallet-drain",
    advice: [
      "Jangan connect wallet atau approve transaksi dari tautan yang dikirim.",
      "Cabut izin token yang sudah terlanjur diberikan lewat wallet resmi.",
      "Klaim hadiah yang meminta tanda tangan wallet adalah pengurasan saldo.",
    ],
  },
  {
    ruleId: "message.bec-payment-change",
    advice: [
      "Verifikasi perubahan rekening lewat telepon ke nomor yang sudah kamu kenal.",
      "Jangan membalas email ini; hubungi vendor lewat kanal lama.",
      "Minta invoice resmi dan cocokkan nama perusahaan sebelum transfer.",
    ],
  },
  {
    ruleId: "message.bec-no-callback",
    advice: [
      "Jangan ikuti larangan menghubungi nomor lama; konfirmasi justru wajib.",
      "Telepon vendor lewat nomor yang tersimpan, bukan nomor di email.",
      "Tunda pembayaran sampai rekening dan penerima terverifikasi.",
    ],
  },
  {
    ruleId: "message.tech-support-scam",
    advice: [
      "Jangan pasang aplikasi remote atau berbagi layar.",
      "Tutup pesannya; perusahaan resmi tidak menelepon soal virus.",
      "Jika remote sudah terpasang, putuskan jaringan dan ganti password dari perangkat lain.",
    ],
  },
  {
    ruleId: "message.parcel-fee",
    advice: [
      "Lacak paket hanya di aplikasi atau situs kurir resmi.",
      "Jangan transfer biaya tambahan ke rekening pribadi.",
      "Cocokkan nomor resi dengan pengiriman yang benar-benar kamu pesan.",
    ],
  },
  {
    ruleId: "message.charity-private-account",
    advice: [
      "Salurkan donasi hanya lewat lembaga resmi yang kamu cek sendiri.",
      "Jangan transfer ke rekening pribadi atau dompet digital perorangan.",
      "Cek nomor rekening lembaga di situs resminya, bukan di pesan ini.",
    ],
  },
];

function adviceFor(modus: string, signals: readonly Signal[]): string[] {
  const ruleIds = new Set(signals.map((signal) => signal.ruleId));
  for (const entry of RULE_ADVICE) {
    if (ruleIds.has(entry.ruleId)) return entry.advice;
  }
  return ADVICE[modus] ?? ADVICE[UNRECOGNIZED_ID] ?? [];
}

/** A previous user turn, used only by the Conversation Agent. */
export interface ScoredTurn {
  text: string;
}

export interface ScoreInput {
  text: string;
  /** Optional pre-parsed signals (e.g. from an Identity Agent); merged in. */
  extraSignals?: Signal[];
  /** Prior user texts in this conversation, oldest first. */
  turns?: readonly ScoredTurn[];
}

interface DetectorContext {
  text: string;
  turns: readonly ScoredTurn[];
}

interface DetectorResult {
  signals: Signal[];
  /** Set only when the detector had nothing to inspect. Never a soft excuse. */
  note?: string;
}

/** The pipeline, in evaluation order. Both public functions drive this list. */
const DETECTORS: readonly {
  id: DetectorId;
  run: (ctx: DetectorContext) => DetectorResult;
}[] = [
  { id: "injection", run: ({ text }) => injectionSignals(text) },
  { id: "email", run: ({ text }) => emailSignals(text) },
  {
    id: "message",
    run: ({ text }) => ({
      signals: [...messageSignals(text), ...fingerprintSignals(text)],
    }),
  },
  {
    id: "link",
    run: ({ text }) => {
      const links = extractLinks(text);
      return {
        signals: linkSignals(text),
        note:
          links.length === 0 ? "Tidak ada tautan pada pesan ini." : undefined,
      };
    },
  },
  {
    id: "identity",
    run: ({ text }) => identitySignals(text),
  },
  {
    id: "conversation",
    run: ({ text, turns }) => conversationSignals({ text, turns }),
  },
  {
    id: "job",
    run: ({ text }) => jobSignals(text),
  },
  {
    id: "marketplace",
    run: ({ text }) => marketplaceSignals(text),
  },
  {
    id: "qris",
    run: ({ text }) => qrisSignals(text),
  },
];

/**
 * The order the engine actually ran in.
 *
 * `detector-ids.ts` declares the order for the UI; this is the engine's own
 * answer, and a test compares the two so the two halves cannot drift.
 */
export const DETECTOR_RUN_ORDER: readonly DetectorId[] = DETECTORS.map(
  (detector) => detector.id,
);

/**
 * The only scorer.
 *
 * `detectorSignals` is what the pipeline collected; `extraSignals` is what a
 * caller supplied. Everything below this line is the verdict.
 */
function finalize(
  text: string,
  detectorSignals: readonly Signal[],
  extraSignals: readonly Signal[],
  validation?: ValidationSummary,
): ScoreResult {
  const trimmed = text.trim();

  const hits = detectMessage(trimmed);
  const hardHit = hits.some((h) => HARD_RULES.has(h.rule.id));

  const merged = dedupe([...detectorSignals, ...extraSignals]);
  const sorted = [...merged].sort((a, b) => b.weight - a.weight);

  // Honest empty state: one signal that says nothing was found.
  const signals: Signal[] =
    sorted.length > 0
      ? sorted
      : [
          {
            label: "Tidak ada pola penipuan yang dikenali pada teks ini",
            weight: 0,
            evidence: trimmed.slice(0, 80),
            agent: "scoring",
          },
        ];

  let score = accumulate(sorted.map((s) => s.weight));
  if (validation?.capped) score = Math.min(score, 39);
  // Hard indicator: a request for OTP/PIN/password forces the top band.
  if (hardHit) score = Math.max(score, 70);

  /*
   * A verdict with no weighted finding has no scheme to name. Classifying
   * from raw keywords anyway let a clean transfer confirmation print a scam
   * modus and a module CTA directly under a 0/100 "Bersih" score.
   *
   * A weak signal is not a named scheme either. A legitimate courier notice
   * that says "tidak ada biaya tambahan" scores 25/100 (Risiko rendah); naming
   * "Jual-beli online palsu" under that score would send the reader to a scam
   * module for a normal delivery. Only a suspicion-level verdict names one.
   */
  const modus =
    sorted.length > 0 && score >= 40
      ? classifyModus(normalizeWithMap(trimmed).text, sorted)
      : UNRECOGNIZED_ID;
  const modusEntry = MODUS_BY_ID.get(modus);
  const relatedModule = modusEntry ? modusEntry.no : null;

  return {
    score,
    risk: riskFor(score),
    signals,
    modus,
    advice: adviceFor(modus, signals),
    relatedModule,
    hardOverride: hardHit,
  };
}

export interface ScoreEvidence {
  pattern: string;
  agents: AgentId[];
  points: {
    agent: AgentId;
    signal: string;
    point: string;
    quote?: string;
    pattern: string;
  }[];
}

/** Patterns the consensus layer knows how to turn into a module. */
const PATTERN_MODUS: Record<string, string> = {
  "overpayment-refund": "jual-beli-palsu",
};

/**
 * Adopt Lumina's score from a grounded consensus group. This is the only path
 * that accepts a model-authored number; the OTP/PIN/password floor still wins.
 */
export function authorScore(
  baseline: ScoreResult,
  decision: { score: number; rationale: string; pointSignals: string[] },
  group: ScoreEvidence,
): ScoreResult {
  const seen = new Set<string>();
  const consensusSignals: Signal[] = [];
  for (const point of group.points) {
    const key = point.signal.toLowerCase().replace(/\s+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    consensusSignals.push({
      label: point.signal,
      weight: 0.5,
      evidence: point.quote ?? point.point,
      agent: point.agent,
      source: "consensus",
    });
  }

  const engineSignals = baseline.signals.filter((signal) => signal.weight > 0);
  const signals = consensusSignals.length
    ? dedupe([...engineSignals, ...consensusSignals]).sort(
        (a, b) => b.weight - a.weight,
      )
    : baseline.signals;

  const score = baseline.hardOverride
    ? Math.max(decision.score, 70)
    : decision.score;
  const modus = PATTERN_MODUS[group.pattern] ?? baseline.modus;
  const modusEntry = MODUS_BY_ID.get(modus);

  return {
    score,
    risk: riskFor(score),
    signals,
    modus,
    advice: adviceFor(modus, signals),
    relatedModule: modusEntry ? modusEntry.no : baseline.relatedModule,
    hardOverride: baseline.hardOverride,
    source: "consensus",
    baselineScore: baseline.score,
    consensus: {
      pattern: group.pattern,
      agents: group.agents,
      pointSignals: decision.pointSignals,
    },
  };
}

export interface TracedScore {
  result: ScoreResult;
  trace: AgentTrace;
}
/**
 * Run the pipeline and record what it did.
 *
 * This function measures; it never scores. `finalize` remains the only place
 * `score`, `risk`, and `signals` are produced.
 */
export function scoreWithTrace(input: ScoreInput): TracedScore {
  const text = input.text.trim();
  const ctx: DetectorContext = { text, turns: input.turns ?? [] };

  const stages: AgentStage[] = [];
  const collected: Signal[] = [];
  const startedAt = performance.now();

  for (const detector of DETECTORS) {
    const started = performance.now();
    const { signals, note } = detector.run(ctx);
    collected.push(...signals.map((s) => annotateSignal(s)));
    stages.push({
      id: detector.id,
      ...STAGE_LABEL[detector.id],
      status: "selesai",
      findings: signals.length,
      ms: performance.now() - started,
      note,
    });
  }

  const validationStarted = performance.now();
  const validated = validateSignals(
    [...collected, ...(input.extraSignals ?? [])],
    detectMessage(text).some((h) => HARD_RULES.has(h.rule.id)),
  );
  stages.push({
    id: "validator",
    ...STAGE_LABEL.validator,
    status: "selesai",
    findings: validated.summary.clusters,
    ms: performance.now() - validationStarted,
    note: validated.summary.note,
  });
  const scoringStarted = performance.now();
  const result = finalize(text, validated.signals, [], validated.summary);
  stages.push({
    id: "scoring",
    ...STAGE_LABEL.scoring,
    status: "selesai",
    findings: 0,
    ms: performance.now() - scoringStarted,
  });

  /*
   * Re-count against the surviving, de-duplicated result, so the numbers a
   * user reads add up to the signals they can see. Two details matter:
   *
   * a. The orchestrator owns no findings — it combines the detectors'. Counting
   *    by `agent` alone would hand it the weight-0 "nothing recognised"
   *    placeholder and report a finding where there is none.
   * b. A stage that produced nothing *and* explained why is `dilewati`, not
   *    `selesai`: a clean tick over work that never happened is the exact
   *    dishonesty `AGENTS.md` §a forbids.
   */
  for (const stage of stages) {
    if (stage.id === "validator") continue;
    stage.findings = result.signals.filter(
      (signal) => signal.weight > 0 && (signal.agent ?? "scoring") === stage.id,
    ).length;
    stage.status =
      stage.findings > 0 ? "temuan" : stage.note ? "dilewati" : "selesai";
  }

  return {
    result,
    trace: {
      stages,
      totalMs: performance.now() - startedAt,
      validation: validated.summary,
    },
  };
}

/** The verdict alone. Delegates, so the two can never disagree. */
export function scoreText(input: ScoreInput): ScoreResult {
  return scoreWithTrace(input).result;
}

/** Convenience for Stream B: does this module exist for a given score? */
export function moduleForResult(result: ScoreResult) {
  return result.relatedModule === null
    ? null
    : (MODUS_BY_NO.get(result.relatedModule) ?? null);
}
