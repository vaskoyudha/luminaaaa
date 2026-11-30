# Frontend

> Frontend Lumina adalah **aplikasi React 19 di atas Next.js App Router** dengan
> satu mesin skor yang berjalan di browser. Tidak ada state durabel yang
> disembunyikan di komponen.

---

## Route group dan shell

| Grup | Layout | Chrome | Token | Isi |
| --- | --- | --- | --- | --- |
| `(marketing)` | `src/app/(marketing)/layout.tsx` | `SiteProvider`, `SiteHeader`, `Footer`, `ThemeSlider`, `SmoothScroll` | `.landing[data-theme]` (`--ls-*`) | `/` |
| `(app)` | `src/app/(app)/layout.tsx` | `SiteNav` + footer | `.appnext` (`--lumina-*`) | `/profil` |
| `(chat)` | `src/app/(chat)/layout.tsx` | Tanpa nav global; sidebar sendiri (`WorkspaceShell`) | `.appnext` | `/companion`, `/agen`, `/belajar`, `/simulasi`, `/komunitas` |
| `admin/` | `src/app/admin/layout.tsx` | `AdminNav` | `.appnext` | `/admin`, `/admin/[no]` |
| `studio/` | `src/app/studio/page.tsx` | Tanpa nav | `.appnext` | `/studio` |
| auth | halaman langsung | Tanpa chrome | `.appnext` | `/masuk`, `/daftar` |

route group **tidak** mengubah URL. `/` hanya boleh punya satu pemilik:
`(marketing)/page.tsx`.

---

## Komposisi komponen

```text
src/components/
├── ui/           shadcn — jangan diedit kecuali perbaikan registry
├── shell/        SiteNav, AuthNav, WorkspaceShell, back button
├── auth/         AuthDialog, AuthPanel, UserMenu
├── marketing/    section landing + powder/ (vendored, Biome-exempt)
├── brand/        logo, maskot, potret agen
├── companion/    chat, agent-run, panel bukti, tool, dokumen
├── belajar/      katalog, modul, kuis, latihan, progres
├── simulasi/     hub, level picker, runner, chat
├── community/    feed, editor, galeri, moderasi
├── profil/       profil, kemajuan, setelan akun
├── admin/        inventory, course editor, quiz editor
└── studio/       studio chat
```

Aturan komposisi:

- **`ui/` adalah primitif.** Ia menerima `className` dan `asChild`; tidak tahu
  domain.
- **Komponen domain mengambil data dari props atau context**, bukan fetch
  langsung, kecuali komponen klien yang memang memanggil route API.
- **Satu komponen satu tanggung jawab.** Kartu skor tidak mengatur navigasi;
  panel bukti tidak menghitung skor.

---

## Batas server dan client

`cacheComponents` aktif, sehingga:

- `export const runtime` dan `export const dynamic` **ditolak** di page/route.
- Halaman dinamis memakai `export const instant = false`.
- Route yang butuh permintaan dinamis memakai `await connection()` di handler
  (`src/app/api/health/route.ts`).
- Membaca cookie di layout membuat seluruh rute dinamis; bungkus pembaca sesi
  dalam `Suspense` (`src/components/shell/nav-with-session.tsx`).

Pola yang dipakai:

| Kebutuhan | Pola |
| --- | --- |
| Data akun saat render | Server Component + query langsung |
| Mutasi + revalidasi | Server Action (`src/lib/*/actions.ts`) |
| Kontrak HTTP / streaming | Route Handler |
| State interaktif | `useState`/`useReducer` di komponen klien |
| Progres lintas komponen | Context (`account-progress-context.tsx`) |

Komponen klien diberi `"use client"` hanya di daun yang butuh interaksi. Mesin
skor diimpor oleh komponen klien, bukan server, karena pesan tidak boleh dikirim.

---

## Data dan state

| State | Tempat | Durabilitas |
| --- | --- | --- |
| Transcript Companion | Memori komponen | Tidak; metadata + transkrip ternormalisasi disimpan per akun |
| Lampiran | Object URL perangkat | Tidak; hanya nama/ukuran/MIME yang ikut |
| Skor terakhir | Memori + metadata `agent_runs` | Metadata saja, tanpa teks pesan |
| Progres Belajar | PostgreSQL | Ya, per akun |
| Hasil Simulasi | PostgreSQL | Ya, per percobaan |
| Postingan Komunitas | PostgreSQL | Ya, publik |
| Tema landing | `localStorage["lumina-theme"]` | Perangkat |
| Draf admin | Perangkat | Tidak; publikasi = ekspor + commit |

---

## Tiga lapisan token

```mermaid
flowchart TB
    A[":root --lumina-*<br/>kanonik"] --> B[".appnext<br/>dipasang sekali di body"]
    A --> C[".landing[data-theme]<br/>cream / paper / black"]
    B --> D[Utility Tailwind<br/>bg-brand, text-danger, border-line]
    C --> E[Peran --ls-*<br/>dipakai section marketing]
```

Aturan:

1. **Jangan menaruh hex di komponen.** Pakai utility yang dipetakan
   `@theme inline`.
2. **Jangan menambah wrapper `.appnext` kedua.** Ia menggandakan custom property
   dan menciptakan "pulau" warna.
3. **Landing tidak memakai `--lumina-*`.** Ia punya peran `--ls-*` yang diganti
   seluruhnya oleh `data-theme`.
4. **Section Powder memakai `--pw-*`** yang memetakan ke `--ls-*`.

Detail nilai dan provenance: [../design-system/appnext.md](../design-system/appnext.md).

---

## Tailwind v4 dan shadcn

- Tailwind v4 memakai `@theme inline`; tidak ada `tailwind.config`.
- shadcn dikonfigurasi di `components.json` (style `radix-nova`, base `radix`).
- `cn()` (`src/lib/utils.ts`) menggabungkan `clsx` dan `tailwind-merge`.
- Komponen memakai `asChild` untuk membungkus `Link` tanpa kehilangan semantik.
- Ikon dari `lucide-react`; animasi dari `motion` (`motion-safe`).

---

## Anatomi layar Companion

```text
┌──────────────────────────────────────────────────────────────┐
│ Rail navigasi  │  Transcript percakapan        │ Panel bukti  │
│ (ikon + label) │  - pesan pengguna             │ - ringkasan  │
│                │  - kartu skor (verdict-only)  │ - temuan     │
│                │  - ProcessTrace               │ - cakupan    │
│                │  - ExplanationCard            │ - agen       │
│                │  - DocumentCard / LokerCard   │              │
│                │  Composer (teks + lampiran)   │              │
└──────────────────────────────────────────────────────────────┘
```

Prinsip tampilan:

- **Skor ditahan selama run berjalan.** Panel menampilkan "Agen sedang
  memeriksa" tanpa angka sampai `done`.
- **Kartu skor verdict-only.** Alasan ada di `ExplanationCard`, urutan agen di
  `ProcessTrace`, cakupan di panel bukti — tidak diduplikasi.
- **Bukti bisa dikutip.** Sorotan pada teks asli menghubungkan temuan ke
  substring persis.
- **Animasi tidak menipu.** Garis sheen indeterminate untuk sub-agen yang masih
  berjalan; tidak ada persentase karangan.

---

## Responsif dan aksesibilitas

- Shell harus berjalan di **380 px** tanpa scroll horizontal.
- Target sentuh minimal 44 px untuk kontrol utama.
- Kontrol ikon-saja wajib punya nama aksesibel (`aria-label`).
- `prefers-reduced-motion` mematikan lift, sheen, dan stagger; bukan hanya
  mempercepatnya.
- Fokus keyboard terlihat; dialog mengembalikan fokus ke pemicu.

Checklist sebelum menandai halaman selesai:

- [ ] 380 px, 768 px, 1280 px.
- [ ] `scrollWidth === clientWidth` pada 380 px.
- [ ] Tidak ada teks terpotong di tombol.
- [ ] Semua kontrol punya nama.
- [ ] Mode gelap/terang landing tidak merusak kontras.

---

## Animasi

| Konteks | Gerak | Batas |
| --- | --- | --- |
| Panel bukti | Stagger masuk 90 ms/baris | `motion-safe` |
| Kartu hasil | Meter mengisi sekali | Tidak berulang saat re-render |
| Navbar sidebar | Lift, rotasi 1°, sheen | `prefers-reduced-motion` → statis |
| Landing | Parallax, scroll-pin | Tidak memblokir input |

Animasi tidak boleh menjadi satu-satunya penyampai informasi.

---

## Pengujian komponen

Tes merender komponen React sungguhan dengan React Testing Library.

```tsx
render(<CompanionEntry />);
await user.click(screen.getByRole("button", { name: /apk undangan/i }));
expect(screen.getByRole("link", { name: /pelajari pola ini/i }))
  .toHaveAttribute("href", "/belajar/10");
```

- Asersi berbasis teks yang muncul berkali-kali memakai `getAllByText(...).length`.
- `jest.setup.ts` menambal `matchMedia`, `ResizeObserver`, `window.print`, dan
  object URL.
- API browser baru butuh stub sebelum tes bermakna.

Detail: [testing.md](testing.md).
