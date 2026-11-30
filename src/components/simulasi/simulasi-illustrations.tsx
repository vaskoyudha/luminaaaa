import { cn } from "@/lib/utils";

/**
 * Hand-crafted retro-comic SVG scene illustrations for each of Lumina's 9
 * playable simulation missions (+ a generic fallback for module practice
 * drills). Thick #181412 ink outlines, glossy specular highlights, halftone
 * accents, and zero external raster dependencies.
 *
 * Strictly decorative editorial artwork — UI icons remain `lucide-react`.
 */

export type SimulasiVisualAccent =
  | "cobalt"
  | "orange"
  | "yellow"
  | "red"
  | "green";

export type SimulasiThemeMeta = {
  category: string;
  stamp: string;
  accent: SimulasiVisualAccent;
  hasDeviceTools?: boolean;
};

export const SIMULASI_META: Record<string, SimulasiThemeMeta> = {
  "L1-kurir-apk": {
    category: "File APK · WhatsApp",
    stamp: "APK JEBAKAN",
    accent: "orange",
    hasDeviceTools: true,
  },
  "L2-jual-beli-palsu": {
    category: "Jual-Beli · DP Pribadi",
    stamp: "PROMO MIRING",
    accent: "yellow",
  },
  "L2-phishing-tautan": {
    category: "Phishing · Tautan Bank",
    stamp: "DOMAIN TIRUAN",
    accent: "cobalt",
  },
  "L3-lowongan-berbayar": {
    category: "Kerja · Top-Up Tugas",
    stamp: "MODAL TUGAS",
    accent: "orange",
  },
  "L3-pinjol-fiktif": {
    category: "Pinjol · Izin Kontak",
    stamp: "TEROR DATA",
    accent: "red",
  },
  "L3-quishing-qris": {
    category: "Quishing · Stiker QRIS",
    stamp: "QRIS TEMPELAN",
    accent: "green",
  },
  "L4-fake-call": {
    category: "Fake Call · OTP Bank",
    stamp: "TELEPON PALSU",
    accent: "red",
  },
  "L4-share-screen": {
    category: "CS Palsu · Share Screen",
    stamp: "KENDALI LAYAR",
    accent: "cobalt",
    hasDeviceTools: true,
  },
  "L5-investasi-kripto": {
    category: "Investasi · Kripto VIP",
    stamp: "CUAN PASTI",
    accent: "yellow",
  },
};

export function getSimulasiMeta(scenarioId: string): SimulasiThemeMeta {
  return (
    SIMULASI_META[scenarioId] ?? {
      category: "Latihan Modul",
      stamp: "LATIHAN POLA",
      accent: "cobalt",
    }
  );
}

/** 1. L1-kurir-apk — Suspicious parcel box with caution tape & glowing .apk phone */
function ArtKurirApk({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi paket kurir dengan jebakan berkas APK</title>
      {/* Sparkles */}
      <path
        d="M22 30L25 22L28 30L36 33L28 36L25 44L22 36L14 33L22 30Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle
        cx="198"
        cy="26"
        r="5"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="2.4"
      />
      {/* Shadow */}
      <ellipse cx="110" cy="134" rx="82" ry="9" fill="#181412" opacity="0.2" />
      {/* Cardboard Parcel Box */}
      <rect x="34" y="54" width="96" height="74" rx="12" fill="#181412" />
      <rect
        x="29"
        y="49"
        width="96"
        height="74"
        rx="12"
        fill="#fb923c"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Box Top Lid */}
      <path
        d="M29 63H125V58C125 53 121 49 116 49H38C33 49 29 53 29 58V63Z"
        fill="#fed7aa"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Packing Tape Strip */}
      <rect
        x="67"
        y="49"
        width="20"
        height="34"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3"
      />
      {/* Caution Shipping Label */}
      <rect
        x="40"
        y="84"
        width="44"
        height="28"
        rx="5"
        fill="#fffaf0"
        stroke="#181412"
        strokeWidth="2.6"
      />
      <line
        x1="47"
        y1="93"
        x2="76"
        y2="93"
        stroke="#181412"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="47"
        y1="102"
        x2="68"
        y2="102"
        stroke="#ef4423"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Smartphone Popping Out with .APK Warning */}
      <g transform="rotate(6 150 74)">
        <rect x="118" y="25" width="74" height="106" rx="15" fill="#181412" />
        <rect
          x="113"
          y="20"
          width="74"
          height="106"
          rx="15"
          fill="#2563eb"
          stroke="#181412"
          strokeWidth="3.5"
        />
        <rect
          x="121"
          y="33"
          width="58"
          height="78"
          rx="8"
          fill="#12141a"
          stroke="#181412"
          strokeWidth="2.6"
        />
        {/* APK File Pill */}
        <rect
          x="128"
          y="46"
          width="44"
          height="24"
          rx="6"
          fill="#ef4423"
          stroke="#ffd426"
          strokeWidth="2.4"
        />
        <text
          x="150"
          y="62"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="11.5"
          fontWeight="900"
          fontFamily="monospace"
        >
          .APK
        </text>
        {/* Warning Bars */}
        <rect x="131" y="79" width="38" height="6" rx="3" fill="#ffd426" />
        <rect x="137" y="90" width="26" height="5" rx="2.5" fill="#93c5fd" />
        {/* Home Pill */}
        <rect x="142" y="116" width="16" height="4" rx="2" fill="#ffffff" />
      </g>
      {/* Floating Alert Triangle */}
      <path
        d="M108 18L124 44H92L108 18Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <line
        x1="108"
        y1="28"
        x2="108"
        y2="35"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="108" cy="40" r="2" fill="#181412" />
    </svg>
  );
}

/** 2. L2-phishing-tautan — Fake bank login window snagged by comic fishing hook */
function ArtPhishingTautan({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi halaman phishing bank terpancing kail tautan palsu
      </title>
      {/* Sparkles */}
      <path
        d="M192 26L195 18L198 26L206 29L198 32L195 40L192 32L184 29L192 26Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Browser Shadow & Frame */}
      <rect x="24" y="42" width="152" height="92" rx="14" fill="#181412" />
      <rect
        x="19"
        y="37"
        width="152"
        height="92"
        rx="14"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Top Bar */}
      <path
        d="M19 51C19 43.3 25.3 37 33 37H157C164.7 37 171 43.3 171 51V62H19V51Z"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <circle
        cx="34"
        cy="49.5"
        r="4"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2"
      />
      <circle
        cx="47"
        cy="49.5"
        r="4"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2"
      />
      {/* Fake URL Pill */}
      <rect
        x="60"
        y="42"
        width="98"
        height="15"
        rx="7.5"
        fill="#fff8dc"
        stroke="#181412"
        strokeWidth="2.2"
      />
      <text
        x="109"
        y="52.5"
        textAnchor="middle"
        fill="#ef4423"
        fontSize="8.5"
        fontWeight="900"
        fontFamily="monospace"
      >
        bank-tiruan.co
      </text>
      {/* Fake Login Fields */}
      <rect
        x="34"
        y="74"
        width="82"
        height="16"
        rx="6"
        fill="#f1f5f9"
        stroke="#181412"
        strokeWidth="2.4"
      />
      <text
        x="44"
        y="85"
        fill="#64748b"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="monospace"
      >
        PIN ••••
      </text>
      <rect
        x="34"
        y="98"
        width="64"
        height="18"
        rx="7"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.5"
      />
      <text
        x="66"
        y="110.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="9"
        fontWeight="900"
      >
        LOGIN?
      </text>
      {/* Giant Comic Fishing Hook Snagging the Window */}
      <path
        d="M158 8V72C158 88 134 88 134 73C134 65 140 60 146 63"
        stroke="#181412"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M158 8V72C158 88 134 88 134 73C134 65 140 60 146 63"
        stroke="#ffd426"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Hook Barb */}
      <circle
        cx="158"
        cy="12"
        r="5"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2.8"
      />
      {/* Shield Stamp */}
      <path
        d="M178 78L198 85V101C198 113 189 122 178 126C167 122 158 113 158 101V85L178 78Z"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M170 101L176 107L187 95"
        stroke="#ffffff"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 3. L2-jual-beli-palsu — Flash-sale camera with crazy -80% tag & shady DP slip */
function ArtJualBeliPalsu({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi promo kamera murah dengan jebakan transfer DP</title>
      <ellipse cx="106" cy="133" rx="80" ry="8" fill="#181412" opacity="0.2" />
      {/* Camera Body Shadow */}
      <rect x="33" y="48" width="118" height="78" rx="16" fill="#181412" />
      {/* Top Viewfinder Bump */}
      <path
        d="M66 43L76 28H106L116 43H66Z"
        fill="#1e293b"
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect
        x="42"
        y="35"
        width="18"
        height="10"
        rx="4"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3"
      />
      {/* Main Camera Body */}
      <rect
        x="28"
        y="43"
        width="118"
        height="78"
        rx="16"
        fill="#334155"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Stripe */}
      <rect x="30" y="64" width="114" height="36" fill="#1e293b" />
      {/* Glossy Lens */}
      <circle
        cx="91"
        cy="82"
        r="28"
        fill="#e2e8f0"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <circle
        cx="91"
        cy="82"
        r="20"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3"
      />
      <circle cx="91" cy="82" r="10" fill="#0f172a" />
      <circle cx="84" cy="75" r="4" fill="#ffffff" />
      {/* Flash */}
      <rect
        x="40"
        y="52"
        width="18"
        height="11"
        rx="4"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
      />
      {/* Giant Comic Price Tag (-80%!) */}
      <g transform="rotate(-12 166 56)">
        <rect x="133" y="25" width="70" height="44" rx="10" fill="#181412" />
        <rect
          x="128"
          y="20"
          width="70"
          height="44"
          rx="10"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.2"
        />
        <circle
          cx="140"
          cy="32"
          r="4"
          fill="#fffaf0"
          stroke="#181412"
          strokeWidth="2"
        />
        <text
          x="166"
          y="40"
          textAnchor="middle"
          fill="#ffd426"
          fontSize="14"
          fontWeight="900"
        >
          -80%
        </text>
        <text
          x="166"
          y="54"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="9"
          fontWeight="900"
        >
          DP DULU!
        </text>
      </g>
      {/* Warning Slip Bottom Right */}
      <rect
        x="136"
        y="84"
        width="64"
        height="40"
        rx="9"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <text
        x="168"
        y="102"
        textAnchor="middle"
        fill="#181412"
        fontSize="9.5"
        fontWeight="900"
      >
        REK PRIBADI
      </text>
      <text
        x="168"
        y="115"
        textAnchor="middle"
        fill="#ef4423"
        fontSize="8.5"
        fontWeight="900"
      >
        LUAR APP!
      </text>
    </svg>
  );
}

/** 4. L3-lowongan-berbayar — Megaphone like/subscribe bait & giant coin magnet */
function ArtLowonganBerbayar({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi kerja sampingan tugas like dan jebakan magnet saldo
      </title>
      <ellipse cx="110" cy="133" rx="78" ry="8" fill="#181412" opacity="0.2" />
      {/* Floating Like & Heart Stickers */}
      <rect
        x="20"
        y="22"
        width="54"
        height="26"
        rx="13"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3"
      />
      <text
        x="47"
        y="39"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontWeight="900"
      >
        LIKE +1
      </text>
      {/* Megaphone */}
      <g transform="rotate(-10 74 86)">
        <rect
          x="36"
          y="78"
          width="18"
          height="32"
          rx="6"
          fill="#181412"
          stroke="#181412"
          strokeWidth="3"
        />
        <path
          d="M28 66L86 44V104L28 84V66Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <ellipse
          cx="86"
          cy="74"
          rx="9"
          ry="30"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.5"
        />
      </g>
      {/* Coin Trail Getting Pulled */}
      <circle
        cx="116"
        cy="60"
        r="13"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <text
        x="116"
        y="64"
        textAnchor="middle"
        fill="#181412"
        fontSize="11"
        fontWeight="900"
      >
        Rp
      </text>
      <circle
        cx="126"
        cy="96"
        r="11"
        fill="#fde047"
        stroke="#181412"
        strokeWidth="3"
      />
      <text
        x="126"
        y="100"
        textAnchor="middle"
        fill="#181412"
        fontSize="9.5"
        fontWeight="900"
      >
        Rp
      </text>
      {/* Giant Comic Horseshoe Magnet Pulling Money */}
      <g transform="rotate(14 166 78)">
        <path
          d="M142 48H170C188 48 198 60 198 78C198 96 188 108 170 108H142V92H168C177 92 182 86 182 78C182 70 177 64 168 64H142V48Z"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="140"
          y="48"
          width="14"
          height="16"
          fill="#e2e8f0"
          stroke="#181412"
          strokeWidth="3"
        />
        <rect
          x="140"
          y="92"
          width="14"
          height="16"
          fill="#e2e8f0"
          stroke="#181412"
          strokeWidth="3"
        />
      </g>
      {/* Top-Up Badge */}
      <rect
        x="126"
        y="16"
        width="74"
        height="24"
        rx="8"
        fill="#181412"
        stroke="#181412"
        strokeWidth="2.5"
      />
      <text
        x="163"
        y="31.5"
        textAnchor="middle"
        fill="#ffd426"
        fontSize="9.5"
        fontWeight="900"
      >
        SETOR DULU?
      </text>
    </svg>
  );
}

/** 5. L3-pinjol-fiktif — Fast-cash stopwatch trapped in padlock & contact radar */
function ArtPinjolFiktif({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi pinjaman ilegal cepat cair dengan jebakan akses kontak
      </title>
      <ellipse cx="108" cy="134" rx="78" ry="8" fill="#181412" opacity="0.2" />
      {/* Stopwatch Top Button */}
      <rect
        x="72"
        y="20"
        width="24"
        height="12"
        rx="4"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <rect
        x="79"
        y="30"
        width="10"
        height="10"
        fill="#cbd5e1"
        stroke="#181412"
        strokeWidth="3"
      />
      {/* Stopwatch Body */}
      <circle cx="88" cy="85" r="44" fill="#181412" />
      <circle
        cx="84"
        cy="81"
        r="44"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.6"
      />
      <circle
        cx="84"
        cy="81"
        r="34"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="3"
      />
      {/* Red 10-min wedge */}
      <path d="M84 81V49A32 32 0 0 1 112 65Z" fill="#ef4423" opacity="0.85" />
      <line
        x1="84"
        y1="81"
        x2="84"
        y2="55"
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <line
        x1="84"
        y1="81"
        x2="104"
        y2="71"
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="84" cy="81" r="4.5" fill="#181412" />
      <text
        x="84"
        y="104"
        textAnchor="middle"
        fill="#ef4423"
        fontSize="9.5"
        fontWeight="900"
      >
        10 MNT!
      </text>
      {/* Contact Book Card Being Locked/Siphoned */}
      <rect x="134" y="42" width="66" height="82" rx="12" fill="#181412" />
      <rect
        x="129"
        y="37"
        width="66"
        height="82"
        rx="12"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <rect
        x="138"
        y="48"
        width="48"
        height="34"
        rx="7"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2.6"
      />
      {/* Mini Contact Person */}
      <circle
        cx="152"
        cy="61"
        r="5.5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2"
      />
      <path
        d="M144 75C144 70 160 70 160 75"
        stroke="#181412"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="166"
        y1="60"
        x2="180"
        y2="60"
        stroke="#181412"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <line
        x1="166"
        y1="69"
        x2="177"
        y2="69"
        stroke="#94a3b8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Warning Pill */}
      <rect
        x="137"
        y="90"
        width="50"
        height="20"
        rx="6"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.4"
      />
      <text
        x="162"
        y="103.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8.5"
        fontWeight="900"
      >
        KONTAK!
      </text>
    </svg>
  );
}

/** 6. L3-quishing-qris — Countertop QRIS stand with peeled decoy sticker & lens */
function ArtQuishingQris({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi stiker QRIS palsu yang menempel di atas papan kasir
      </title>
      <ellipse cx="108" cy="135" rx="76" ry="8" fill="#181412" opacity="0.2" />
      {/* Counter Stand Base */}
      <rect x="52" y="118" width="96" height="14" rx="6" fill="#181412" />
      {/* QRIS Acrylic Stand */}
      <rect x="64" y="20" width="76" height="102" rx="12" fill="#181412" />
      <rect
        x="59"
        y="15"
        width="76"
        height="102"
        rx="12"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Official Top Strip */}
      <path
        d="M59 27C59 20.4 64.4 15 71 15H123C129.6 15 135 20.4 135 27V36H59V27Z"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <text
        x="97"
        y="29.5"
        textAnchor="middle"
        fill="#181412"
        fontSize="10.5"
        fontWeight="900"
        letterSpacing="1"
      >
        QRIS
      </text>
      {/* Crooked Overlay Decoy Sticker Peeling Off */}
      <g transform="rotate(4 97 76)">
        <rect
          x="69"
          y="46"
          width="56"
          height="56"
          rx="8"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3"
        />
        {/* QR Blocks */}
        <rect x="76" y="53" width="14" height="14" rx="2" fill="#181412" />
        <rect x="80" y="57" width="6" height="6" fill="#ffd426" />
        <rect x="104" y="53" width="14" height="14" rx="2" fill="#181412" />
        <rect x="108" y="57" width="6" height="6" fill="#ffd426" />
        <rect x="76" y="81" width="14" height="14" rx="2" fill="#181412" />
        <rect x="80" y="85" width="6" height="6" fill="#ffd426" />
        <rect x="95" y="72" width="8" height="8" fill="#181412" />
        <rect x="107" y="83" width="10" height="10" fill="#ef4423" />
        {/* Peeled Corner Fold */}
        <path
          d="M111 46L125 60H111V46Z"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>
      {/* Comic Magnifying Glass Checking Name */}
      <path
        d="M168 96L194 122"
        stroke="#181412"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M168 96L194 122"
        stroke="#ef4423"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle
        cx="154"
        cy="82"
        r="25"
        fill="#dbeafe"
        stroke="#181412"
        strokeWidth="3.8"
      />
      <circle
        cx="154"
        cy="82"
        r="18"
        fill="#ffffff"
        stroke="#2563eb"
        strokeWidth="2.5"
      />
      <text
        x="154"
        y="86"
        textAnchor="middle"
        fill="#ef4423"
        fontSize="11"
        fontWeight="900"
      >
        CEK!
      </text>
      {/* Sparkle */}
      <path
        d="M28 46L31 38L34 46L42 49L34 52L31 60L28 52L20 49L28 46Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 7. L4-fake-call — Ringing red phone handset with comic shockwaves & OTP shield */
function ArtFakeCall({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi telepon palsu mengaku petugas bank meminta OTP</title>
      <ellipse cx="108" cy="133" rx="78" ry="8" fill="#181412" opacity="0.2" />
      {/* Jagged Comic Ringing Waves */}
      <path
        d="M36 42C26 56 26 78 36 92"
        stroke="#ffd426"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M36 42C26 56 26 78 36 92"
        stroke="#181412"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M22 30C8 52 8 82 22 104"
        stroke="#ef4423"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      {/* Shaking Red Phone Handset */}
      <g transform="rotate(-14 82 78)">
        <path
          d="M54 44C46 52 46 92 64 108C76 118 98 118 108 110L114 96L96 86L88 94C79 90 73 82 71 72L80 65L74 44L54 44Z"
          fill="#181412"
          transform="translate(4 4)"
        />
        <path
          d="M54 44C46 52 46 92 64 108C76 118 98 118 108 110L114 96L96 86L88 94C79 90 73 82 71 72L80 65L74 44L54 44Z"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
      </g>
      {/* Speech Burst Asking for OTP */}
      <path
        d="M116 20H194C201 20 206 25 206 32V56C206 63 201 68 194 68H146L128 80L132 68H116C109 68 104 63 104 56V32C104 25 109 20 116 20Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <text
        x="155"
        y="42"
        textAnchor="middle"
        fill="#181412"
        fontSize="11.5"
        fontWeight="900"
      >
        SEBUT OTP!
      </text>
      <text
        x="155"
        y="57"
        textAnchor="middle"
        fill="#ef4423"
        fontSize="9"
        fontWeight="900"
      >
        JANGAN TUTUP!
      </text>
      {/* Protective Cobalt Shield Blocking */}
      <path
        d="M168 82L194 91V108C194 122 183 132 168 136C153 132 142 122 142 108V91L168 82Z"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <text
        x="168"
        y="114"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="11"
        fontWeight="900"
      >
        NO!
      </text>
    </svg>
  );
}

/** 8. L4-share-screen — Mirrored phone beamed to shady remote cursor + kill switch */
function ArtShareScreen({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi jebakan share screen dan aplikasi kendali layar jarak jauh
      </title>
      <ellipse cx="110" cy="134" rx="84" ry="8" fill="#181412" opacity="0.2" />
      {/* User Smartphone Left */}
      <rect x="26" y="29" width="66" height="98" rx="14" fill="#181412" />
      <rect
        x="21"
        y="24"
        width="66"
        height="98"
        rx="14"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <rect
        x="29"
        y="36"
        width="50"
        height="72"
        rx="7"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2.6"
      />
      {/* Fake Bank Balance inside Phone */}
      <rect
        x="35"
        y="44"
        width="38"
        height="10"
        rx="4"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2"
      />
      <rect
        x="35"
        y="60"
        width="38"
        height="18"
        rx="4"
        fill="#dbeafe"
        stroke="#181412"
        strokeWidth="2"
      />
      <text
        x="54"
        y="72"
        textAnchor="middle"
        fill="#2563eb"
        fontSize="8.5"
        fontWeight="900"
      >
        SALDO
      </text>
      <rect x="35" y="84" width="38" height="14" rx="4" fill="#ef4423" />
      <text
        x="54"
        y="94"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8"
        fontWeight="900"
      >
        LIVE!
      </text>
      {/* Dotted Transmission Beam */}
      <path
        d="M90 66H126"
        stroke="#ef4423"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      <path
        d="M90 84H126"
        stroke="#ffd426"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="5 6"
      />
      {/* Remote Hijack Monitor Right */}
      <rect x="131" y="36" width="70" height="60" rx="11" fill="#181412" />
      <rect
        x="126"
        y="31"
        width="70"
        height="60"
        rx="11"
        fill="#1e293b"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <rect
        x="134"
        y="39"
        width="54"
        height="40"
        rx="6"
        fill="#0f172a"
        stroke="#ef4423"
        strokeWidth="2.2"
      />
      {/* Big Comic Remote Cursor */}
      <path
        d="M156 49L176 62L166 65L171 76L165 78L160 67L153 74V49Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Kill-Switch Pill Below */}
      <rect
        x="126"
        y="101"
        width="72"
        height="24"
        rx="12"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="3"
      />
      <text
        x="162"
        y="116.5"
        textAnchor="middle"
        fill="#181412"
        fontSize="9.5"
        fontWeight="900"
      >
        PUTUSKAN!
      </text>
    </svg>
  );
}

/** 9. L5-investasi-kripto — Fake profit rocket hitting a padlocked withdrawal vault */
function ArtInvestasiKripto({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi investasi kripto bodong dengan saldo terkunci</title>
      <ellipse cx="110" cy="134" rx="82" ry="8" fill="#181412" opacity="0.2" />
      {/* Chart Panel Left */}
      <rect x="24" y="38" width="106" height="84" rx="13" fill="#181412" />
      <rect
        x="19"
        y="33"
        width="106"
        height="84"
        rx="13"
        fill="#12141a"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Rising Fake Green Chart */}
      <path
        d="M32 98L54 84L70 90L98 52L112 58"
        stroke="#22c55e"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="98"
        cy="52"
        r="5"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2"
      />
      <rect
        x="30"
        y="42"
        width="54"
        height="18"
        rx="6"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="2.2"
      />
      <text
        x="57"
        y="54.5"
        textAnchor="middle"
        fill="#181412"
        fontSize="10"
        fontWeight="900"
      >
        +145%?
      </text>
      {/* Padlocked Withdrawal Vault Right */}
      <path
        d="M148 56V42C148 31 156 23 167 23C178 23 186 31 186 42V56"
        stroke="#181412"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M148 56V42C148 31 156 23 167 23C178 23 186 31 186 42V56"
        stroke="#cbd5e1"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect x="137" y="56" width="66" height="66" rx="14" fill="#181412" />
      <rect
        x="132"
        y="51"
        width="66"
        height="66"
        rx="14"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3.5"
      />
      {/* Keyhole */}
      <circle
        cx="165"
        cy="78"
        r="10"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3"
      />
      <path
        d="M162 84L160 100H170L168 84H162Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Top Stamp */}
      <rect x="126" y="108" width="78" height="20" rx="6" fill="#181412" />
      <text
        x="165"
        y="121.5"
        textAnchor="middle"
        fill="#ffd426"
        fontSize="8.5"
        fontWeight="900"
      >
        TARIK TERKUNCI
      </text>
    </svg>
  );
}

/** Fallback comic illustration for module practice drills (`pola-*`) */
function ArtPracticeFallback({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 148"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi latihan simulasi keamanan digital</title>
      <ellipse cx="110" cy="133" rx="74" ry="8" fill="#181412" opacity="0.2" />
      <path
        d="M114 20L164 38V74C164 104 143 125 114 134C85 125 64 104 64 74V38L114 20Z"
        fill="#181412"
      />
      <path
        d="M108 15L158 33V69C158 99 137 120 108 129C79 120 58 99 58 69V33L108 15Z"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />
      <path
        d="M108 30L142 42V68C142 90 127 106 108 113C89 106 74 90 74 68V42L108 30Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M94 70L104 80L124 58"
        stroke="#181412"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 42L39 34L42 42L50 45L42 48L39 56L36 48L28 45L36 42Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle
        cx="178"
        cy="42"
        r="5.5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.4"
      />
    </svg>
  );
}

/**
 * Renders the bespoke retro-comic SVG scene corresponding to a scenario ID.
 */
export function SimulasiSceneArt({
  scenarioId,
  className,
}: {
  scenarioId: string;
  className?: string;
}) {
  switch (scenarioId) {
    case "L1-kurir-apk":
      return <ArtKurirApk className={className} />;
    case "L2-phishing-tautan":
      return <ArtPhishingTautan className={className} />;
    case "L2-jual-beli-palsu":
      return <ArtJualBeliPalsu className={className} />;
    case "L3-lowongan-berbayar":
      return <ArtLowonganBerbayar className={className} />;
    case "L3-pinjol-fiktif":
      return <ArtPinjolFiktif className={className} />;
    case "L3-quishing-qris":
      return <ArtQuishingQris className={className} />;
    case "L4-fake-call":
      return <ArtFakeCall className={className} />;
    case "L4-share-screen":
      return <ArtShareScreen className={className} />;
    case "L5-investasi-kripto":
      return <ArtInvestasiKripto className={className} />;
    default:
      return <ArtPracticeFallback className={className} />;
  }
}
