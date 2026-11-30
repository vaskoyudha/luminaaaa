import { cn } from "@/lib/utils";

/**
 * Hand-crafted retro-comic vector illustrations matching the bold-inked
 * championship aesthetic (thick #181412 strokes, glossy highlights, playful
 * sparkles, transparent ground). Used strictly as decorative editorial artwork;
 * all UI icons remain `lucide-react`.
 */

export function ComicTrophyArt({
  tier = "gold",
  className,
}: {
  tier?: "gold" | "silver" | "bronze";
  className?: string;
}) {
  const palette = {
    gold: {
      top: "#ffef78",
      mid: "#ffd426",
      deep: "#e59e00",
      gem: "#ef4423",
      crown: true,
    },
    silver: {
      top: "#ffffff",
      mid: "#dbeafe",
      deep: "#93c5fd",
      gem: "#2563eb",
      crown: false,
    },
    bronze: {
      top: "#fed7aa",
      mid: "#fb923c",
      deep: "#c2410c",
      gem: "#ffd426",
      crown: false,
    },
  }[tier];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi trofi lencana</title>
      {/* Sparkles */}
      <path
        d="M18 28L21 20L24 28L32 31L24 34L21 42L18 34L10 31L18 28Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="99"
        cy="26"
        r="4"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="2.2"
      />
      <circle
        cx="104"
        cy="48"
        r="2.8"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2"
      />

      {/* Handles */}
      <path
        d="M34 44C20 44 17 65 32 70"
        stroke="#181412"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M34 44C20 44 17 65 32 70"
        stroke={palette.mid}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M86 44C100 44 103 65 88 70"
        stroke="#181412"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M86 44C100 44 103 65 88 70"
        stroke={palette.mid}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Crown on gold tier */}
      {palette.crown ? (
        <path
          d="M42 30L39 14L52 22L60 10L68 22L81 14L78 30H42Z"
          fill="#ffd426"
          stroke="#181412"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Pedestal Base */}
      <rect
        x="48"
        y="80"
        width="24"
        height="13"
        rx="3"
        fill={palette.deep}
        stroke="#181412"
        strokeWidth="3.2"
      />
      <rect
        x="34"
        y="92"
        width="52"
        height="16"
        rx="6"
        fill="#181412"
        stroke="#181412"
        strokeWidth="3"
      />
      <rect x="43" y="97" width="34" height="6" rx="3" fill={palette.mid} />

      {/* Main Cup Body */}
      <path
        d="M32 34H88V52C88 70 76 82 60 82C44 82 32 70 32 52V34Z"
        fill={palette.mid}
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Gloss Highlight */}
      <path
        d="M40 41H48V56C48 64 44 68 40 65V41Z"
        fill={palette.top}
        opacity="0.85"
      />
      {/* Rim */}
      <rect
        x="28"
        y="30"
        width="64"
        height="9"
        rx="4.5"
        fill={palette.top}
        stroke="#181412"
        strokeWidth="3.2"
      />
      {/* Center Emblem */}
      <path
        d="M60 47L63.5 54L71 55L65.5 60.2L66.8 67.5L60 64L53.2 67.5L54.5 60.2L49 55L56.5 54L60 47Z"
        fill={palette.gem}
        stroke="#181412"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Studio-grade retro-comic Radar Scanner Console illustration:
 * High-contrast cobalt 3D housing (pops vividly on sunshine-yellow panels),
 * tilted dish antenna with broadcast arcs, glowing circular sonar radar scope
 * with sweep wedge & threat-lock blip, dual-line OLED telemetry readout
 * (zero label collision), tactile arcade buttons, and comic sparkles.
 */
export function ComicRadarClockArt({
  leftLabel = "SCAN",
  rightLabel = "AMAN",
  className,
}: {
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 132"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi konsol radar deteksi Lumina</title>

      {/* Ambient Comic Sparkles */}
      <path
        d="M14 34L17 25L20 34L29 37L20 40L17 49L14 40L5 37L14 34Z"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle
        cx="206"
        cy="34"
        r="4.5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.4"
      />
      <circle
        cx="209"
        cy="54"
        r="2.8"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2"
      />

      {/* Broadcast Radio Signal Arcs */}
      <path
        d="M42 18C47 11 56 8 65 9"
        stroke="#ef4423"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M36 12C44 3 57 -1 70 2"
        stroke="#181412"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeDasharray="5 5"
      />

      {/* Tilted Radar Antenna Mast + Dish */}
      <path
        d="M64 38L58 21"
        stroke="#181412"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M64 38L58 21"
        stroke="#cbd5e1"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M44 26C48 15 62 12 72 19L44 26Z"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle
        cx="56"
        cy="17"
        r="4.2"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.5"
      />

      {/* Top Tactile Plunger Switches (Green & Coral) */}
      <rect
        x="114"
        y="22"
        width="30"
        height="16"
        rx="5"
        fill="#22c55e"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <rect x="119" y="25" width="20" height="4" rx="2" fill="#86efac" />
      <rect
        x="152"
        y="26"
        width="28"
        height="12"
        rx="5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <rect x="156" y="29" width="18" height="3" rx="1.5" fill="#fca5a5" />

      {/* Heavy Comic Offset Drop Shadow */}
      <rect x="24" y="40" width="176" height="82" rx="20" fill="#181412" />

      {/* Sturdy Rubber Console Feet */}
      <rect x="38" y="114" width="28" height="11" rx="5" fill="#181412" />
      <rect x="152" y="114" width="28" height="11" rx="5" fill="#181412" />

      {/* Main 3D Cobalt-Blue Console Casing */}
      <rect
        x="19"
        y="34"
        width="176"
        height="82"
        rx="19"
        fill="#1f64eb"
        stroke="#181412"
        strokeWidth="3.6"
      />
      {/* Lower 3D Bevel Shading Band */}
      <path
        d="M22 100H192V104C192 109.5 187.5 114 182 114H32C26.5 114 22 109.5 22 104V100Z"
        fill="#1443a6"
      />
      {/* Top Glossy Specular Highlight Bar */}
      <rect x="32" y="39" width="150" height="6" rx="3" fill="#7db1ff" />

      {/* Corner Metallic Rivets */}
      <circle
        cx="29"
        cy="45"
        r="2.6"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="1.6"
      />
      <circle
        cx="185"
        cy="45"
        r="2.6"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="1.6"
      />
      <circle
        cx="29"
        cy="106"
        r="2.6"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="1.6"
      />
      <circle
        cx="185"
        cy="106"
        r="2.6"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="1.6"
      />

      {/* LEFT BAY: Circular Sonar Radar Scope */}
      <circle
        cx="65"
        cy="76"
        r="30"
        fill="#e2e8f0"
        stroke="#181412"
        strokeWidth="3.2"
      />
      <circle
        cx="65"
        cy="76"
        r="24.5"
        fill="#0b1f2a"
        stroke="#181412"
        strokeWidth="2.2"
      />
      {/* Glowing Emerald Radar Sweep Sector */}
      <path
        d="M65 76L65 52.5A23.5 23.5 0 0 1 85.5 64.5Z"
        fill="#22c55e"
        opacity="0.48"
      />
      {/* Concentric Sonar Rings */}
      <circle
        cx="65"
        cy="76"
        r="16"
        stroke="#22c55e"
        strokeWidth="1.3"
        strokeOpacity="0.6"
      />
      <circle
        cx="65"
        cy="76"
        r="8"
        stroke="#22c55e"
        strokeWidth="1.3"
        strokeOpacity="0.6"
      />
      {/* Crosshair Lines */}
      <line
        x1="42"
        y1="76"
        x2="88"
        y2="76"
        stroke="#4ade80"
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />
      <line
        x1="65"
        y1="53"
        x2="65"
        y2="99"
        stroke="#4ade80"
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />
      {/* Sweep Needle */}
      <line
        x1="65"
        y1="76"
        x2="83"
        y2="65"
        stroke="#86efac"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Center Radar Origin */}
      <circle cx="65" cy="76" r="2.8" fill="#4ade80" />
      {/* Detected Threat Blip (Coral Target) */}
      <circle
        cx="75"
        cy="65"
        r="4.2"
        fill="#ef4423"
        stroke="#ffd426"
        strokeWidth="1.6"
      />
      {/* Secondary Yellow Ping */}
      <circle cx="53" cy="84" r="2.4" fill="#ffd426" />
      {/* Curved Glass Lens Glare */}
      <path
        d="M49 64C52 58 58 55 64 55"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* RIGHT BAY: Dual-Line Tactical OLED Screen */}
      <rect
        x="104"
        y="48"
        width="76"
        height="43"
        rx="10"
        fill="#12141a"
        stroke="#181412"
        strokeWidth="3"
      />
      {/* Top Status Row inside OLED */}
      <circle cx="116" cy="60.5" r="3.4" fill="#22c55e" />
      <text
        x="146"
        y="64"
        textAnchor="middle"
        fill="#4ade80"
        fontSize="11.5"
        fontWeight="900"
        fontFamily="monospace"
        letterSpacing="0.8"
      >
        {leftLabel}
      </text>
      {/* Scanline Divider */}
      <line
        x1="111"
        y1="69"
        x2="173"
        y2="69"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="1.4"
      />
      {/* Bottom Bold Counter Readout */}
      <text
        x="142"
        y="84.5"
        textAnchor="middle"
        fill="#ffd426"
        fontSize="14.5"
        fontWeight="900"
        fontFamily="monospace"
        letterSpacing="0.6"
      >
        {rightLabel}
      </text>

      {/* Bottom Right Tactile Controls + Signal Equalizer Bars */}
      <rect
        x="105"
        y="96"
        width="16"
        height="10"
        rx="4"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.2"
      />
      <rect
        x="125"
        y="96"
        width="16"
        height="10"
        rx="4"
        fill="#ffffff"
        stroke="#181412"
        strokeWidth="2.2"
      />
      {/* Mini Signal Bars */}
      <rect
        x="150"
        y="102"
        width="5"
        height="5"
        rx="1.5"
        fill="#4ade80"
        stroke="#181412"
        strokeWidth="1.5"
      />
      <rect
        x="158"
        y="99"
        width="5"
        height="8"
        rx="1.5"
        fill="#4ade80"
        stroke="#181412"
        strokeWidth="1.5"
      />
      <rect
        x="166"
        y="96"
        width="5"
        height="11"
        rx="1.5"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="1.5"
      />
      <rect
        x="174"
        y="93"
        width="5"
        height="14"
        rx="1.5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="1.5"
      />

      {/* Overlapping Mini Comic Shield Crest (Top Right) */}
      <path
        d="M192 12L206 17V28C206 36.5 199.8 42.5 192 45C184.2 42.5 178 36.5 178 28V17L192 12Z"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M187 28.5L190.5 32L197.5 24.5"
        stroke="#ffd426"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Bold retro comic shield + radar scanner badge for slide headers.
 */
export function ComicShieldRadarArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 112"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi perisai radar anti-penipuan</title>
      {/* Shadow */}
      <path
        d="M59 14L96 27V56C96 80 79 97 59 104C39 97 22 80 22 56V27L59 14Z"
        fill="#181412"
      />
      {/* Cobalt Shield */}
      <path
        d="M55 10L92 23V52C92 76 75 93 55 100C35 93 18 76 18 52V23L55 10Z"
        fill="#2563eb"
        stroke="#181412"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Inner Yellow Shield */}
      <path
        d="M55 21L81 30V51C81 69 69 81 55 87C41 81 29 69 29 51V30L55 21Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Bold Exclamation / Radar Check */}
      <rect
        x="50"
        y="34"
        width="10"
        height="24"
        rx="5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.8"
      />
      <circle
        cx="55"
        cy="69"
        r="5.5"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.8"
      />
      {/* Corner Spark */}
      <path
        d="M94 14L96.5 8L99 14L105 16.5L99 19L96.5 25L94 19L88 16.5L94 14Z"
        fill="#ffd426"
        stroke="#181412"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Retro comic magnifying lens inspecting a red-flag message envelope.
 */
export function ComicEvidenceLensArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 112"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi kaca pembesar barang bukti</title>
      {/* Message Card Behind */}
      <rect
        x="14"
        y="22"
        width="68"
        height="52"
        rx="12"
        fill="#fff8dc"
        stroke="#181412"
        strokeWidth="3.5"
      />
      <path
        d="M17 28L48 50L79 28"
        stroke="#181412"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Red Alert Pill */}
      <rect
        x="18"
        y="12"
        width="32"
        height="16"
        rx="8"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="2.5"
      />
      <text
        x="34"
        y="23.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="9.5"
        fontWeight="900"
      >
        SOS
      </text>

      {/* Magnifying Glass Handle */}
      <path
        d="M78 78L98 98"
        stroke="#181412"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M78 78L98 98"
        stroke="#f05a1a"
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      {/* Lens Ring */}
      <circle
        cx="64"
        cy="62"
        r="24"
        fill="#dbeafe"
        stroke="#181412"
        strokeWidth="4"
      />
      <circle
        cx="64"
        cy="62"
        r="17"
        fill="#ffffff"
        stroke="#2563eb"
        strokeWidth="2.5"
      />
      {/* Shine */}
      <path
        d="M54 53C56 49 61 47 66 48"
        stroke="#2563eb"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Warning mark inside lens */}
      <path
        d="M64 53V64"
        stroke="#ef4423"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="64" cy="70.5" r="2.6" fill="#ef4423" />
    </svg>
  );
}

/**
 * Retro comic emergency siren / rescue kit illustration for LaporSlide.
 */
export function ComicRescueSirenArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 112"
      fill="none"
      className={cn("select-none overflow-visible", className)}
    >
      <title>Ilustrasi sirine protokol penyelamatan</title>
      {/* Rays */}
      <path
        d="M56 8V18M24 22L31 29M88 22L81 29M12 52H22M90 52H100"
        stroke="#ffd426"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M56 8V18M24 22L31 29M88 22L81 29M12 52H22M90 52H100"
        stroke="#181412"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Dome */}
      <path
        d="M30 74V54C30 39.6 41.6 28 56 28C70.4 28 82 39.6 82 54V74H30Z"
        fill="#ef4423"
        stroke="#181412"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />
      {/* Specular shine */}
      <path
        d="M40 58V52C40 44 45 39 51 37"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.8"
      />
      {/* Base */}
      <rect
        x="20"
        y="74"
        width="72"
        height="18"
        rx="7"
        fill="#181412"
        stroke="#181412"
        strokeWidth="3"
      />
      <rect x="30" y="79" width="52" height="8" rx="4" fill="#ffd426" />
    </svg>
  );
}
