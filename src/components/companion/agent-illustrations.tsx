import type { DetectorAgent } from "@/components/companion/agents";
import { cn } from "@/lib/utils";

/**
 * Hand-crafted retro-comic SVG visual scenes for Lumina's detector crew,
 * plus floating comic ornaments and Lumina's Command Radar artwork.
 *
 * Thick #181412 ink outlines, hard comic offset shadows, starburst accents,
 * and glossy specular details — matching Belajar & Simulasi comic artwork.
 * Strictly decorative editorial illustrations; UI icons remain `lucide-react`.
 */

/** 1. Mochi (message) — Urgent chat bubble with "OTP!" warning tag & siren megaphone */
function ArtMessageAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen pesan mendeteksi urgensi palsu dan OTP</title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Twinkling star */}
      <path
        d="M20 26L23 19L26 26L33 29L26 32L23 39L20 32L13 29L20 26Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
        className="comic-sparkle-twinkle"
      />
      {/* Main comic speech bubble */}
      <rect x="29" y="34" width="94" height="58" rx="14" fill="#181412" />
      <path
        d="M24 30C24 23 30 18 37 18H105C112 18 118 23 118 30V72C118 79 112 84 105 84H56L37 97V84C30 84 24 79 24 72V30Z"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Message lines inside bubble */}
      <line
        x1="40"
        y1="38"
        x2="98"
        y2="38"
        stroke="#181412"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1="40"
        y1="52"
        x2="82"
        y2="52"
        stroke="#c0267d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1="40"
        y1="66"
        x2="68"
        y2="66"
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Tilted red OTP! alarm stamp */}
      <g transform="rotate(8 128 34)">
        <rect x="97" y="16" width="60" height="28" rx="8" fill="#181412" />
        <rect
          x="93"
          y="12"
          width="60"
          height="28"
          rx="8"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3"
        />
        <text
          x="123"
          y="31"
          textAnchor="middle"
          fill="#ffd426"
          fontSize="13"
          fontWeight="900"
          fontFamily="monospace"
        >
          OTP!
        </text>
      </g>
      {/* Caution shield badge bottom-right */}
      <g className="comic-float-alt">
        <path
          d="M126 54L154 64V80C154 93 142 101 126 107C110 101 98 93 98 80V64L126 54Z"
          fill="#181412"
          transform="translate(3 3)"
        />
        <path
          d="M126 54L154 64V80C154 93 142 101 126 107C110 101 98 93 98 80V64L126 54Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line
          x1="126"
          y1="69"
          x2="126"
          y2="84"
          stroke="#181412"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="126" cy="94" r="2.8" fill="#181412" />
      </g>
    </svg>
  );
}

/** 2. Bubu (link) — Browser address bar with dangling phishing hook & emerald shield */
function ArtLinkAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen tautan membongkar phishing dan domain tiruan</title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Mini browser card */}
      <rect x="24" y="30" width="114" height="72" rx="13" fill="#181412" />
      <rect
        x="19"
        y="25"
        width="114"
        height="72"
        rx="13"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Top chrome */}
      <path
        d="M19 38C19 31 25 25 32 25H120C127 25 133 31 133 38V44H19V38Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3"
      />
      <circle
        cx="32"
        cy="34.5"
        r="3"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="1.8"
      />
      <circle
        cx="43"
        cy="34.5"
        r="3"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="1.8"
      />
      {/* Suspicious URL pill */}
      <rect
        x="30"
        y="53"
        width="86"
        height="20"
        rx="6"
        fill="#eff6ff"
        stroke="#181412"
        strokeWidth="2.4"
      />
      <text
        x="73"
        y="66.5"
        textAnchor="middle"
        fill="#1f64eb"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        bit.ly/cek
      </text>
      {/* Red danger pill */}
      <rect
        x="30"
        y="79"
        width="50"
        height="11"
        rx="4"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2"
      />
      {/* Phishing hook swinging */}
      <g className="comic-float-slow">
        <path
          d="M124 8V52C124 63 112 67 105 60C101 56 102 49 107 47"
          stroke="#181412"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M124 8V52C124 63 112 67 105 60C101 56 102 49 107 47"
          stroke="#ffd426"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      {/* Green verified shield */}
      <g className="comic-float-alt">
        <path
          d="M142 52L166 60V76C166 88 156 97 142 103C128 97 118 88 118 76V60L142 52Z"
          fill="#181412"
          transform="translate(3 3)"
        />
        <path
          d="M142 52L166 60V76C166 88 156 97 142 103C128 97 118 88 118 76V60L142 52Z"
          fill="#22c55e"
          stroke="#181412"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M133 77L139 83L152 69"
          stroke="#fffdf9"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/** 3. Piyo (identity) — Detective ID badge card with "RESMI?" speech bubble & magnifying loupe */
function ArtIdentityAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi agen identitas memeriksa klaim institusi dan nomor asing
      </title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.2" />
      {/* ID Badge Card */}
      <rect x="28" y="34" width="96" height="68" rx="13" fill="#181412" />
      <rect
        x="23"
        y="29"
        width="96"
        height="68"
        rx="13"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Badge lanyard clip */}
      <rect
        x="59"
        y="18"
        width="24"
        height="16"
        rx="5"
        fill="#1f64eb"
        stroke="#181412"
        strokeWidth="2.8"
      />
      {/* Avatar box inside badge */}
      <rect
        x="34"
        y="44"
        width="30"
        height="34"
        rx="7"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.6"
      />
      <circle cx="49" cy="56" r="6" fill="#181412" />
      <path d="M39 74C40 67 58 67 59 74" fill="#181412" />
      {/* Text lines */}
      <line
        x1="73"
        y1="51"
        x2="108"
        y2="51"
        stroke="#181412"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <line
        x1="73"
        y1="62"
        x2="100"
        y2="62"
        stroke="#1f64eb"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <line
        x1="73"
        y1="73"
        x2="92"
        y2="73"
        stroke="#181412"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Floating "RESMI?" comic sticker */}
      <g transform="rotate(-7 132 30)" className="comic-float-slow">
        <rect x="94" y="14" width="66" height="27" rx="8" fill="#181412" />
        <rect
          x="90"
          y="10"
          width="66"
          height="27"
          rx="8"
          fill="#181412"
          stroke="#181412"
          strokeWidth="2.6"
        />
        <text
          x="123"
          y="28"
          textAnchor="middle"
          fill="#ffd426"
          fontSize="11.5"
          fontWeight="900"
          fontFamily="monospace"
        >
          RESMI?
        </text>
      </g>
      {/* Magnifying glass checking identity */}
      <g className="comic-float-alt">
        <line
          x1="146"
          y1="88"
          x2="164"
          y2="104"
          stroke="#181412"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <line
          x1="146"
          y1="88"
          x2="164"
          y2="104"
          stroke="#ef4423"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          cx="132"
          cy="74"
          r="20"
          fill="#181412"
          transform="translate(2 2)"
        />
        <circle
          cx="132"
          cy="74"
          r="20"
          fill="#93c5fd"
          stroke="#181412"
          strokeWidth="3.4"
        />
        <circle
          cx="132"
          cy="74"
          r="13"
          fill="#eff6ff"
          stroke="#181412"
          strokeWidth="2.2"
        />
        <text
          x="132"
          y="79"
          textAnchor="middle"
          fill="#181412"
          fontSize="14"
          fontWeight="900"
        >
          ?
        </text>
      </g>
    </svg>
  );
}

/** 4. Naga (conversation) — Escalating 3-turn comic chat ladder with lightning bolt */
function ArtConversationAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen percakapan memetakan eskalasi bertahap</title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Turn 1 bubble */}
      <rect x="22" y="18" width="76" height="24" rx="8" fill="#181412" />
      <rect
        x="18"
        y="14"
        width="76"
        height="24"
        rx="8"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="2.8"
      />
      <text
        x="31"
        y="30"
        fill="#181412"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        01 HALO
      </text>
      {/* Turn 2 bubble */}
      <rect x="44" y="48" width="84" height="24" rx="8" fill="#181412" />
      <rect
        x="40"
        y="44"
        width="84"
        height="24"
        rx="8"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.8"
      />
      <text
        x="53"
        y="60"
        fill="#181412"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        02 DESAK!
      </text>
      {/* Turn 3 bubble */}
      <rect x="66" y="78" width="88" height="24" rx="8" fill="#181412" />
      <rect
        x="62"
        y="74"
        width="88"
        height="24"
        rx="8"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.8"
      />
      <text
        x="74"
        y="90"
        fill="#ffffff"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        03 TRANSFER
      </text>
      {/* Lightning bolt accent */}
      <g className="comic-float-slow">
        <path
          d="M144 12L124 44H139L129 68L158 34H142L144 12Z"
          fill="#181412"
          transform="translate(3 3)"
        />
        <path
          d="M144 12L124 44H139L129 68L158 34H142L144 12Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/** 5. Kiko (job) — Megaphone + coin magnet pulling Rp coins ("LIKE +1") */
function ArtJobAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi agen lowongan mendeteksi tugas berbayar dan setoran modal
      </title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Briefcase */}
      <rect x="24" y="42" width="76" height="58" rx="11" fill="#181412" />
      <rect
        x="19"
        y="37"
        width="76"
        height="58"
        rx="11"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <path
        d="M44 37V28C44 25 46 23 49 23H65C68 23 70 25 70 28V37"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <line x1="19" y1="59" x2="95" y2="59" stroke="#181412" strokeWidth="3" />
      <rect
        x="49"
        y="53"
        width="16"
        height="12"
        rx="3"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="2.6"
      />
      {/* Floating "LIKE +1" tag */}
      <g transform="rotate(-8 56 22)" className="comic-float-slow">
        <rect
          x="20"
          y="10"
          width="60"
          height="22"
          rx="7"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="2.6"
        />
        <text
          x="50"
          y="25"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10"
          fontWeight="900"
          fontFamily="monospace"
        >
          LIKE +1
        </text>
      </g>
      {/* Horseshoe Magnet */}
      <g transform="rotate(14 134 62)" className="comic-float-alt">
        <path
          d="M116 38H132C146 38 156 48 156 62C156 76 146 86 132 86H116V71H130C136 71 141 67 141 62C141 57 136 53 130 53H116V38Z"
          fill="#181412"
          transform="translate(3 3)"
        />
        <path
          d="M116 38H132C146 38 156 48 156 62C156 76 146 86 132 86H116V71H130C136 71 141 67 141 62C141 57 136 53 130 53H116V38Z"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <rect
          x="116"
          y="38"
          width="12"
          height="15"
          fill="#e5e7eb"
          stroke="#181412"
          strokeWidth="2.8"
        />
        <rect
          x="116"
          y="71"
          width="12"
          height="15"
          fill="#e5e7eb"
          stroke="#181412"
          strokeWidth="2.8"
        />
      </g>
      {/* Rp Coin */}
      <circle
        cx="104"
        cy="84"
        r="13"
        fill="#181412"
        transform="translate(2 2)"
      />
      <circle
        cx="104"
        cy="84"
        r="13"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="2.8"
      />
      <text
        x="104"
        y="88.5"
        textAnchor="middle"
        fill="#181412"
        fontSize="10.5"
        fontWeight="900"
      >
        Rp
      </text>
    </svg>
  );
}

/** 6. Lala (marketplace) — Mystery parcel box + tilted "-80%" price tag & fake receipt */
function ArtMarketplaceAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>
        Ilustrasi agen jual-beli memeriksa harga tak wajar dan transfer luar
        platform
      </title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Storefront / Parcel box */}
      <rect x="26" y="42" width="84" height="60" rx="11" fill="#181412" />
      <rect
        x="21"
        y="37"
        width="84"
        height="60"
        rx="11"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Awning stripes */}
      <path
        d="M21 47C21 41 26 37 32 37H94C100 37 105 41 105 47V54H21V47Z"
        fill="#1f64eb"
        stroke="#181412"
        strokeWidth="3"
      />
      <rect
        x="36"
        y="37"
        width="16"
        height="17"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.5"
      />
      <rect
        x="68"
        y="37"
        width="16"
        height="17"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.5"
      />
      {/* Receipt lines */}
      <line
        x1="34"
        y1="68"
        x2="90"
        y2="68"
        stroke="#181412"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="80"
        x2="72"
        y2="80"
        stroke="#ef4423"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Tilted -80% Discount Tag */}
      <g transform="rotate(11 130 46)" className="comic-float-slow">
        <rect x="96" y="20" width="66" height="38" rx="9" fill="#181412" />
        <rect
          x="92"
          y="16"
          width="66"
          height="38"
          rx="9"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3.2"
        />
        <circle
          cx="102"
          cy="26"
          r="3"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="1.8"
        />
        <text
          x="128"
          y="41"
          textAnchor="middle"
          fill="#ffd426"
          fontSize="16"
          fontWeight="900"
          fontFamily="monospace"
        >
          -80%
        </text>
      </g>
      {/* Warning badge */}
      <g className="comic-float-alt">
        <rect x="104" y="68" width="58" height="24" rx="7" fill="#181412" />
        <rect
          x="100"
          y="64"
          width="58"
          height="24"
          rx="7"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="2.8"
        />
        <text
          x="129"
          y="80"
          textAnchor="middle"
          fill="#181412"
          fontSize="10"
          fontWeight="900"
          fontFamily="monospace"
        >
          DP DULU
        </text>
      </g>
    </svg>
  );
}

/** 7. Ruru (qris) — Chunky QRIS square + magnifying glass with "CRC ✓" */
function ArtQrisAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen QRIS memindai struktur TLV dan CRC-16</title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* QR Standee Card */}
      <rect x="34" y="18" width="84" height="84" rx="13" fill="#181412" />
      <rect
        x="29"
        y="13"
        width="84"
        height="84"
        rx="13"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* QRIS header bar */}
      <rect x="29" y="13" width="84" height="20" rx="10" fill="#181412" />
      <text
        x="71"
        y="27"
        textAnchor="middle"
        fill="#ffd426"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="monospace"
      >
        QRIS
      </text>
      {/* QR Matrix squares */}
      <rect x="41" y="42" width="18" height="18" rx="3" fill="#181412" />
      <rect x="45" y="46" width="10" height="10" rx="1.5" fill="#ffd426" />
      <rect x="83" y="42" width="18" height="18" rx="3" fill="#181412" />
      <rect x="87" y="46" width="10" height="10" rx="1.5" fill="#fffdf9" />
      <rect x="41" y="70" width="18" height="18" rx="3" fill="#181412" />
      <rect x="45" y="74" width="10" height="10" rx="1.5" fill="#fffdf9" />
      <rect x="66" y="44" width="10" height="10" rx="2" fill="#181412" />
      <rect x="66" y="60" width="10" height="10" rx="2" fill="#f05a1a" />
      <rect x="82" y="68" width="12" height="12" rx="2" fill="#181412" />
      {/* Magnifying Glass inspecting QR */}
      <g className="comic-float-slow">
        <line
          x1="142"
          y1="80"
          x2="162"
          y2="99"
          stroke="#181412"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1="142"
          y1="80"
          x2="162"
          y2="99"
          stroke="#ef4423"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle
          cx="126"
          cy="64"
          r="24"
          fill="#181412"
          transform="translate(2 2)"
        />
        <circle
          cx="126"
          cy="64"
          r="24"
          fill="#22c55e"
          stroke="#181412"
          strokeWidth="3.4"
        />
        <circle
          cx="126"
          cy="64"
          r="17"
          fill="#fffdf9"
          stroke="#181412"
          strokeWidth="2.4"
        />
        <text
          x="126"
          y="68"
          textAnchor="middle"
          fill="#181412"
          fontSize="11"
          fontWeight="900"
          fontFamily="monospace"
        >
          CEK!
        </text>
      </g>
    </svg>
  );
}

/** 8. Bao (evidence) — Detective dossier folder stamped "BUKTI" + timeline quote slip */
function ArtEvidenceAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen bukti menyusun kutipan dan garis waktu</title>
      <ellipse cx="90" cy="109" rx="64" ry="7" fill="#181412" opacity="0.22" />
      {/* Folder back tab */}
      <path
        d="M24 30C24 25 28 21 33 21H64L74 31H130C135 31 139 35 139 40V96H24V30Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Paper sheet peeking out */}
      <g transform="rotate(-4 86 52)" className="comic-float-slow">
        <rect
          x="44"
          y="14"
          width="76"
          height="58"
          rx="8"
          fill="#fffdf9"
          stroke="#181412"
          strokeWidth="3"
        />
        <line
          x1="56"
          y1="30"
          x2="108"
          y2="30"
          stroke="#181412"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <line
          x1="56"
          y1="42"
          x2="96"
          y2="42"
          stroke="#149e58"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </g>
      {/* Folder front cover */}
      <rect x="26" y="48" width="116" height="54" rx="11" fill="#181412" />
      <rect
        x="21"
        y="43"
        width="116"
        height="54"
        rx="11"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* BUKTI comic stamp */}
      <g transform="rotate(-6 78 70)">
        <rect
          x="42"
          y="55"
          width="74"
          height="28"
          rx="7"
          fill="#149e58"
          stroke="#181412"
          strokeWidth="3"
        />
        <text
          x="79"
          y="74"
          textAnchor="middle"
          fill="#ffd426"
          fontSize="13.5"
          fontWeight="900"
          fontFamily="monospace"
        >
          BUKTI
        </text>
      </g>
      {/* Floating star pin */}
      <path
        d="M150 22L154 31L163 34L154 37L150 46L146 37L137 34L146 31L150 22Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.6"
        strokeLinejoin="round"
        className="comic-sparkle-twinkle"
      />
    </svg>
  );
}

/** Fallback for email & injection detectors */
function ArtUtilityAgent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi agen pemeriksa keamanan pesan</title>
      <ellipse cx="90" cy="109" rx="58" ry="7" fill="#181412" opacity="0.2" />
      <path
        d="M90 16L138 32V62C138 86 118 100 90 108C62 100 42 86 42 62V32L90 16Z"
        fill="#181412"
        transform="translate(4 4)"
      />
      <path
        d="M90 16L138 32V62C138 86 118 100 90 108C62 100 42 86 42 62V32L90 16Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path
        d="M72 62L84 74L110 48"
        stroke="#181412"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AgentSceneArt({
  agent,
  className,
}: {
  agent: DetectorAgent;
  className?: string;
}) {
  switch (agent) {
    case "message":
      return <ArtMessageAgent className={className} />;
    case "link":
      return <ArtLinkAgent className={className} />;
    case "identity":
      return <ArtIdentityAgent className={className} />;
    case "conversation":
      return <ArtConversationAgent className={className} />;
    case "job":
      return <ArtJobAgent className={className} />;
    case "marketplace":
      return <ArtMarketplaceAgent className={className} />;
    case "qris":
      return <ArtQrisAgent className={className} />;
    case "evidence":
      return <ArtEvidenceAgent className={className} />;
    default:
      return <ArtUtilityAgent className={className} />;
  }
}

/**
 * Compact retro-comic Command Radar SVG for Lumina's orchestrator deck
 * and the Aktivitas tab — inspired by Radar Lumina on /belajar.
 */
export function LuminaCommandRadarArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 156 96"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi radar komando orkestrator Lumina</title>
      {/* Antenna */}
      <line
        x1="42"
        y1="24"
        x2="34"
        y2="8"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle
        cx="34"
        cy="8"
        r="4.5"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.4"
      />
      {/* Main console body */}
      <rect x="16" y="24" width="126" height="64" rx="15" fill="#181412" />
      <rect
        x="11"
        y="19"
        width="126"
        height="64"
        rx="15"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Top buttons */}
      <rect
        x="64"
        y="11"
        width="24"
        height="9"
        rx="4"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="2.4"
      />
      <rect
        x="96"
        y="12"
        width="18"
        height="8"
        rx="4"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.4"
      />
      {/* Radar screen */}
      <circle
        cx="44"
        cy="51"
        r="21"
        fill="#0f291e"
        stroke="#181412"
        strokeWidth="3"
      />
      <circle
        cx="44"
        cy="51"
        r="14"
        stroke="#22c55e"
        strokeWidth="1.5"
        opacity="0.55"
      />
      <circle
        cx="44"
        cy="51"
        r="7"
        stroke="#22c55e"
        strokeWidth="1.5"
        opacity="0.55"
      />
      <g transform="translate(44 51)">
        <g className="comic-radar-sweep" style={{ transformOrigin: "0px 0px" }}>
          <path
            d="M0 0L13 -13A19 19 0 0 1 19 0H0Z"
            fill="#22c55e"
            opacity="0.52"
          />
          <line
            x1="0"
            y1="0"
            x2="13"
            y2="-13"
            stroke="#86efac"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </g>
      <circle
        cx="51"
        cy="44"
        r="2.6"
        fill="#ffd426"
        className="comic-sparkle-twinkle"
      />
      {/* Readout LCD */}
      <rect
        x="74"
        y="31"
        width="52"
        height="24"
        rx="6"
        fill="#0f172a"
        stroke="#181412"
        strokeWidth="2.6"
      />
      <text
        x="100"
        y="47"
        textAnchor="middle"
        fill="#4ade80"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        8 AGEN
      </text>
      {/* Equalizer indicator pills */}
      <rect
        x="74"
        y="62"
        width="14"
        height="10"
        rx="3"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2"
      />
      <rect
        x="93"
        y="62"
        width="14"
        height="10"
        rx="3"
        fill="#fffdf9"
        stroke="#181412"
        strokeWidth="2"
      />
      <rect
        x="112"
        y="62"
        width="14"
        height="10"
        rx="3"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2"
      />
      {/* Floating sparkle */}
      <path
        d="M144 10L146.5 16L152.5 18.5L146.5 21L144 27L141.5 21L135.5 18.5L141.5 16L144 10Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.2"
        strokeLinejoin="round"
        className="comic-sparkle-twinkle"
      />
    </svg>
  );
}

/**
 * Floating ambient retro-comic SVG badges (twinkling 4-point stars, comic
 * lightning bolt, starburst dots) for framing detail panels and showcase stages.
 */
export function FloatingComicOrnaments({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Top-left floating star */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        fill="none"
        className="comic-float-slow absolute top-3 left-3 size-6 opacity-90"
      >
        <title>Bintang komik mengambang</title>
        <path
          d="M18 3L21.5 13.5L32 17L21.5 20.5L18 31L14.5 20.5L4 17L14.5 13.5L18 3Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </svg>

      {/* Top-right floating comic bolt */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        fill="none"
        className="comic-float-alt absolute top-2 right-3 size-6 opacity-90"
      >
        <title>Kilat komik mengambang</title>
        <path
          d="M21 3L9 19H18L15 33L27 17H18L21 3Z"
          fill="#ffeb5e"
          stroke="#181412"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom-left comic diamond dot */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="comic-sparkle-twinkle absolute bottom-2.5 left-4 size-4 opacity-85"
      >
        <title>Aksen geometris komik</title>
        <rect
          x="6"
          y="6"
          width="12"
          height="12"
          rx="2.5"
          transform="rotate(45 12 12)"
          fill="#22c55e"
          stroke="#181412"
          strokeWidth="2.4"
        />
      </svg>

      {/* Bottom-right comic circle dot */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="comic-float-slow absolute right-4 bottom-2.5 size-4 opacity-85"
      >
        <title>Titik aksen komik</title>
        <circle
          cx="12"
          cy="12"
          r="6"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="2.4"
        />
      </svg>
    </div>
  );
}

type PatternKind =
  | "credential"
  | "urgency"
  | "link"
  | "payment"
  | "qris"
  | "identity"
  | "alert";

function classifyPattern(pattern = "", signal = ""): PatternKind {
  const hay = `${pattern} ${signal}`.toLowerCase();
  if (/otp|pin|password|credential|kredensial|apk|sandi|akses/.test(hay)) {
    return "credential";
  }
  if (/urgen|waktu|deadline|blokir|segera|mendesak|ancaman|tekanan/.test(hay)) {
    return "urgency";
  }
  if (/qris|qr\b|crc|merchant|barcode/.test(hay)) {
    return "qris";
  }
  if (/phish|link|tautan|domain|url|lookalike|short|login/.test(hay)) {
    return "link";
  }
  if (
    /pay|bayar|transfer|refund|overpayment|task|kerja|fee|biaya|dp|modal|hadiah|invest|uang/.test(
      hay,
    )
  ) {
    return "payment";
  }
  if (
    /ident|imperson|otoritas|bank|institusi|nomor|pengirim|spoof|resmi/.test(
      hay,
    )
  ) {
    return "identity";
  }
  return "alert";
}

/**
 * Pattern-matched animated comic SVG emblem rendered beside each identification
 * point in the open forensic timeline and specialist findings list.
 */
export function FindingPatternArt({
  pattern,
  signal,
  className,
}: {
  pattern?: string;
  signal?: string;
  className?: string;
}) {
  const kind = classifyPattern(pattern, signal);

  switch (kind) {
    case "credential":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem kredensial dan OTP</title>
          <g transform="translate(24 24)">
            <circle
              r="19"
              fill="#fee2e2"
              stroke="#ef4423"
              strokeWidth="1.5"
              className="comic-signal-ring"
              style={{ transformOrigin: "0px 0px" }}
            />
          </g>
          <rect
            x="10"
            y="20"
            width="28"
            height="22"
            rx="6"
            fill="#181412"
            transform="translate(2 2)"
          />
          <path
            d="M16 20V14C16 9.5 19.6 6 24 6C28.4 6 32 9.5 32 14V20"
            stroke="#181412"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="10"
            y="20"
            width="28"
            height="22"
            rx="6"
            fill="#ef4423"
            stroke="#181412"
            strokeWidth="2.8"
          />
          <g
            className="comic-emblem-wiggle"
            style={{ transformOrigin: "24px 31px" }}
          >
            <rect
              x="14"
              y="25"
              width="20"
              height="11"
              rx="3.5"
              fill="#ffd426"
              stroke="#181412"
              strokeWidth="2"
            />
            <text
              x="24"
              y="33.2"
              textAnchor="middle"
              fill="#181412"
              fontSize="7.5"
              fontWeight="900"
              fontFamily="monospace"
            >
              OTP
            </text>
          </g>
        </svg>
      );

    case "urgency":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem tekanan waktu mendesak</title>
          <rect
            x="19"
            y="4"
            width="10"
            height="5"
            rx="2"
            fill="#ffd426"
            stroke="#181412"
            strokeWidth="2.4"
          />
          <line
            x1="24"
            y1="9"
            x2="24"
            y2="13"
            stroke="#181412"
            strokeWidth="3"
          />
          <circle
            cx="24"
            cy="27"
            r="16"
            fill="#181412"
            transform="translate(2 2)"
          />
          <circle
            cx="24"
            cy="27"
            r="16"
            fill="#fff8dc"
            stroke="#181412"
            strokeWidth="2.8"
          />
          <path
            d="M24 15A12 12 0 0 1 36 27H24V15Z"
            fill="#ef4423"
            opacity="0.88"
          />
          <g transform="translate(24 27)">
            <g
              className="comic-emblem-wiggle"
              style={{ transformOrigin: "0px 0px" }}
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-9"
                stroke="#181412"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="0"
                x2="7"
                y2="3"
                stroke="#ef4423"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          </g>
          <circle cx="24" cy="27" r="2.8" fill="#181412" />
          <path
            d="M7 14L11 17M41 14L37 17"
            stroke="#ef4423"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="comic-sparkle-twinkle"
          />
        </svg>
      );

    case "link":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem tautan menyamar</title>
          <rect
            x="6"
            y="18"
            width="34"
            height="22"
            rx="6"
            fill="#181412"
            transform="translate(2 2)"
          />
          <rect
            x="6"
            y="18"
            width="34"
            height="22"
            rx="6"
            fill="#eff6ff"
            stroke="#181412"
            strokeWidth="2.8"
          />
          <path
            d="M6 23C6 20 8.5 18 11.5 18H34.5C37.5 18 40 20 40 23V25H6V23Z"
            fill="#1f64eb"
            stroke="#181412"
            strokeWidth="2.4"
          />
          <line
            x1="12"
            y1="32"
            x2="26"
            y2="32"
            stroke="#1f64eb"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g
            className="comic-emblem-wiggle"
            style={{ transformOrigin: "33px 6px" }}
          >
            <path
              d="M33 4V26C33 30.5 27.5 32 25 29C23.5 27.2 24.4 24.4 26.8 23.8"
              stroke="#181412"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M33 4V26C33 30.5 27.5 32 25 29C23.5 27.2 24.4 24.4 26.8 23.8"
              stroke="#ffd426"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case "payment":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem permintaan transfer dan biaya</title>
          <g
            className="comic-emblem-wiggle"
            style={{ transformOrigin: "20px 24px" }}
          >
            <path
              d="M9 13H20C27 13 32 18 32 24C32 30 27 35 20 35H9V28H19C22.5 28 24.5 26.2 24.5 24C24.5 21.8 22.5 20 19 20H9V13Z"
              fill="#181412"
              transform="translate(2 2)"
            />
            <path
              d="M9 13H20C27 13 32 18 32 24C32 30 27 35 20 35H9V28H19C22.5 28 24.5 26.2 24.5 24C24.5 21.8 22.5 20 19 20H9V13Z"
              fill="#ef4423"
              stroke="#181412"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <rect
              x="9"
              y="13"
              width="6.5"
              height="7"
              fill="#e5e7eb"
              stroke="#181412"
              strokeWidth="2.4"
            />
            <rect
              x="9"
              y="28"
              width="6.5"
              height="7"
              fill="#e5e7eb"
              stroke="#181412"
              strokeWidth="2.4"
            />
          </g>
          <g className="comic-float-slow">
            <circle
              cx="35"
              cy="24"
              r="9.5"
              fill="#181412"
              transform="translate(1.5 1.5)"
            />
            <circle
              cx="35"
              cy="24"
              r="9.5"
              fill="#ffd426"
              stroke="#181412"
              strokeWidth="2.4"
            />
            <text
              x="35"
              y="27.5"
              textAnchor="middle"
              fill="#181412"
              fontSize="8.5"
              fontWeight="900"
            >
              Rp
            </text>
          </g>
        </svg>
      );

    case "qris":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem pemindaian QRIS</title>
          <rect
            x="9"
            y="8"
            width="30"
            height="32"
            rx="7"
            fill="#181412"
            transform="translate(2 2)"
          />
          <rect
            x="9"
            y="8"
            width="30"
            height="32"
            rx="7"
            fill="#fffdf9"
            stroke="#181412"
            strokeWidth="2.8"
          />
          <rect x="14" y="13" width="8" height="8" rx="1.5" fill="#181412" />
          <rect x="16" y="15" width="4" height="4" fill="#ffd426" />
          <rect x="26" y="13" width="8" height="8" rx="1.5" fill="#181412" />
          <rect x="14" y="26" width="8" height="8" rx="1.5" fill="#181412" />
          <rect x="26" y="26" width="8" height="8" rx="1.5" fill="#f05a1a" />
          <line
            x1="6"
            y1="24"
            x2="42"
            y2="24"
            stroke="#22c55e"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="comic-beam-scan"
          />
        </svg>
      );

    case "identity":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem verifikasi identitas pengirim</title>
          <rect
            x="7"
            y="12"
            width="28"
            height="24"
            rx="6"
            fill="#181412"
            transform="translate(2 2)"
          />
          <rect
            x="7"
            y="12"
            width="28"
            height="24"
            rx="6"
            fill="#fffdf9"
            stroke="#181412"
            strokeWidth="2.8"
          />
          <circle
            cx="16"
            cy="22"
            r="3.5"
            fill="#ffd426"
            stroke="#181412"
            strokeWidth="2"
          />
          <line
            x1="23"
            y1="20"
            x2="31"
            y2="20"
            stroke="#181412"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line
            x1="23"
            y1="27"
            x2="29"
            y2="27"
            stroke="#1f64eb"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <g
            className="comic-emblem-wiggle"
            style={{ transformOrigin: "33px 31px" }}
          >
            <line
              x1="38"
              y1="36"
              x2="44"
              y2="42"
              stroke="#181412"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle
              cx="33"
              cy="30"
              r="8.5"
              fill="#93c5fd"
              stroke="#181412"
              strokeWidth="2.8"
            />
            <text
              x="33"
              y="33.5"
              textAnchor="middle"
              fill="#181412"
              fontSize="10"
              fontWeight="900"
            >
              ?
            </text>
          </g>
        </svg>
      );

    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("select-none overflow-visible", className)}
        >
          <title>Emblem sinyal temuan forensik</title>
          <g
            className="comic-emblem-wiggle"
            style={{ transformOrigin: "24px 24px" }}
          >
            <path
              d="M24 7L40 13V25C40 34 33 40 24 43C15 40 8 34 8 25V13L24 7Z"
              fill="#181412"
              transform="translate(2 2)"
            />
            <path
              d="M24 7L40 13V25C40 34 33 40 24 43C15 40 8 34 8 25V13L24 7Z"
              fill="#ffd426"
              stroke="#181412"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <line
              x1="24"
              y1="17"
              x2="24"
              y2="27"
              stroke="#181412"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <circle cx="24" cy="33.5" r="2.4" fill="#ef4423" />
          </g>
        </svg>
      );
  }
}

/**
 * Animated retro-comic verdict insignia for ScoreCard's hero stage.
 */
export function VerdictEmblemArt({
  kind,
  className,
}: {
  kind: "alert" | "warn" | "safe" | "neutral";
  className?: string;
}) {
  if (kind === "alert") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        fill="none"
        className={cn("select-none overflow-visible", className)}
      >
        <title>Emblem risiko tinggi</title>
        <g transform="translate(28 28)">
          <circle
            r="22"
            fill="#fee2e2"
            stroke="#d92d20"
            strokeWidth="1.8"
            className="comic-signal-ring"
            style={{ transformOrigin: "0px 0px" }}
          />
        </g>
        <path
          d="M28 7L46 14V28C46 39 38 46 28 50C18 46 10 39 10 28V14L28 7Z"
          fill="#181412"
          transform="translate(2.5 2.5)"
        />
        <path
          d="M28 7L46 14V28C46 39 38 46 28 50C18 46 10 39 10 28V14L28 7Z"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line
          x1="28"
          y1="18"
          x2="28"
          y2="31"
          stroke="#ffd426"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <circle cx="28" cy="39" r="3" fill="#ffd426" />
        <path
          d="M46 6L48 11L53 13L48 15L46 20L44 15L39 13L44 11L46 6Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="2"
          className="comic-sparkle-twinkle"
        />
      </svg>
    );
  }

  if (kind === "warn") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        fill="none"
        className={cn("select-none overflow-visible", className)}
      >
        <title>Emblem peringatan mencurigakan</title>
        <path
          d="M28 8L49 45H7L28 8Z"
          fill="#181412"
          transform="translate(2.5 2.5)"
          strokeLinejoin="round"
        />
        <path
          d="M28 8L49 45H7L28 8Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3"
          strokeLinejoin="round"
          className="comic-emblem-wiggle"
          style={{ transformOrigin: "28px 34px" }}
        />
        <line
          x1="28"
          y1="21"
          x2="28"
          y2="33"
          stroke="#181412"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="28" cy="39.5" r="2.6" fill="#ef4423" />
      </svg>
    );
  }

  if (kind === "safe") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        fill="none"
        className={cn("select-none overflow-visible", className)}
      >
        <title>Emblem aman terverifikasi</title>
        <path
          d="M28 7L46 14V28C46 39 38 46 28 50C18 46 10 39 10 28V14L28 7Z"
          fill="#181412"
          transform="translate(2.5 2.5)"
        />
        <path
          d="M28 7L46 14V28C46 39 38 46 28 50C18 46 10 39 10 28V14L28 7Z"
          fill="#22c55e"
          stroke="#181412"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M19 28.5L25.5 35L38 21.5"
          stroke="#ffffff"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M46 8L47.8 12.2L52 14L47.8 15.8L46 20L44.2 15.8L40 14L44.2 12.2L46 8Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="2"
          className="comic-sparkle-twinkle"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Emblem pemeriksaan detektif</title>
      <g
        className="comic-emblem-wiggle"
        style={{ transformOrigin: "26px 26px" }}
      >
        <line
          x1="36"
          y1="36"
          x2="48"
          y2="48"
          stroke="#181412"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          x1="36"
          y1="36"
          x2="48"
          y2="48"
          stroke="#ffd426"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="25"
          cy="25"
          r="15"
          fill="#181412"
          transform="translate(2 2)"
        />
        <circle
          cx="25"
          cy="25"
          r="15"
          fill="#fffdf9"
          stroke="#181412"
          strokeWidth="3"
        />
        <circle
          cx="25"
          cy="25"
          r="9.5"
          fill="#dbeafe"
          stroke="#181412"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}

/**
 * Compact comic SVG badge art for Belajar, Simulasi, and Komunitas launch tiles.
 */
export function ActionTileArt({
  kind,
  className,
}: {
  kind: "belajar" | "simulasi" | "komunitas";
  className?: string;
}) {
  if (kind === "belajar") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        fill="none"
        className={cn("select-none overflow-visible", className)}
      >
        <title>Ilustrasi modul belajar</title>
        <rect
          x="7"
          y="9"
          width="30"
          height="26"
          rx="6"
          fill="#181412"
          transform="translate(2 2)"
        />
        <rect
          x="7"
          y="9"
          width="30"
          height="26"
          rx="6"
          fill="#1f64eb"
          stroke="#181412"
          strokeWidth="2.5"
        />
        <line
          x1="22"
          y1="10"
          x2="22"
          y2="34"
          stroke="#181412"
          strokeWidth="2.2"
        />
        <line
          x1="12"
          y1="17"
          x2="18"
          y2="17"
          stroke="#ffd426"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <line
          x1="12"
          y1="23"
          x2="18"
          y2="23"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="26"
          y1="17"
          x2="32"
          y2="17"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="26"
          y1="23"
          x2="31"
          y2="23"
          stroke="#ffd426"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "simulasi") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        fill="none"
        className={cn("select-none overflow-visible", className)}
      >
        <title>Ilustrasi latihan simulasi</title>
        <rect
          x="6"
          y="12"
          width="32"
          height="21"
          rx="9"
          fill="#181412"
          transform="translate(2 2)"
        />
        <rect
          x="6"
          y="12"
          width="32"
          height="21"
          rx="9"
          fill="#149e58"
          stroke="#181412"
          strokeWidth="2.5"
        />
        <path
          d="M16 18V27M11.5 22.5H20.5"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="29"
          cy="20.5"
          r="2.3"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="1.5"
        />
        <circle
          cx="33"
          cy="24.5"
          r="2.3"
          fill="#ef4423"
          stroke="#181412"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 44"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi diskusi komunitas</title>
      <path
        d="M8 12C8 9.8 9.8 8 12 8H32C34.2 8 36 9.8 36 12V25C36 27.2 34.2 29 32 29H20L12 36V29C9.8 29 8 27.2 8 25V12Z"
        fill="#181412"
        transform="translate(2 2)"
      />
      <path
        d="M8 12C8 9.8 9.8 8 12 8H32C34.2 8 36 9.8 36 12V25C36 27.2 34.2 29 32 29H20L12 36V29C9.8 29 8 27.2 8 25V12Z"
        fill="#f04c2c"
        stroke="#181412"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="18.5" r="2.2" fill="#ffd426" />
      <circle cx="22" cy="18.5" r="2.2" fill="#ffffff" />
      <circle cx="27" cy="18.5" r="2.2" fill="#ffd426" />
    </svg>
  );
}
