import { getAccountProgress, submitQuiz } from "@/lib/learning/actions";
import { mockAccount, renderAccount } from "@/test/learning";

jest.mock("@/lib/learning/actions", () => ({
  getAccountProgress: jest.fn(),
  submitQuiz: jest.fn(),
  submitSimulation: jest.fn(),
}));

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModulBody } from "@/components/belajar/modul-body";
import { MODUL_01 } from "@/data/modul-01";
import { MODUL_10 } from "@/data/modul-10";
import { EMPTY_PROGRESS, STORAGE_KEY } from "@/lib/progress";

jest.mock("next/link", () => {
  const Link = ({
    children,
    href,
    ...rest
  }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  );
  return { __esModule: true, default: Link };
});

async function jumpToSection(
  user: ReturnType<typeof userEvent.setup>,
  label: RegExp,
) {
  const sidebar = screen.getByRole("complementary", { name: /isi modul/i });
  await user.click(within(sidebar).getByRole("button", { name: label }));
}

describe("ModulBody — modul 10", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockAccount();
  });

  it("paginates through the full agreed structure via Isi modul and Next/Back buttons", async () => {
    const user = userEvent.setup();
    renderAccount(<ModulBody modul={MODUL_10} />);

    // Starts on Slide 1 (Tujuan pembelajaran)
    expect(screen.getByText(MODUL_10.ringkasan ?? "")).toBeInTheDocument();
    expect(
      screen.getByText(`${MODUL_10.estimasiMenit} menit`),
    ).toBeInTheDocument();

    // Advance via Next button to Cara kerja penipuan
    await user.click(screen.getByRole("button", { name: /mulai belajar/i }));
    for (const step of MODUL_10.anatomi) {
      expect(
        screen.getByRole("heading", { name: new RegExp(step.judul, "i") }),
      ).toBeInTheDocument();
    }

    // Jump via Isi modul to Contoh pesan asli
    await jumpToSection(user, /contoh pesan asli/i);
    expect(screen.getByText(/bukti-pengiriman\.apk/i)).toBeInTheDocument();

    // Jump to Checklist tanda bahaya
    await jumpToSection(user, /checklist tanda bahaya/i);
    for (const item of MODUL_10.checklist) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }

    // Jump to Uji pemahaman
    await jumpToSection(user, /uji pemahaman/i);
    expect(screen.getByText(/uji pemahamanmu/i)).toBeInTheDocument();

    // Jump to Kalau sudah terjadi
    await jumpToSection(user, /kalau sudah terjadi/i);
    for (const step of MODUL_10.lapor) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }

    // Jump to Poin kunci
    await jumpToSection(user, /poin kunci/i);
    expect(
      screen.getByRole("heading", { name: /poin kunci/i }),
    ).toBeInTheDocument();
    for (const item of MODUL_10.poinKunci ?? []) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }

    expect(
      screen.getByRole("link", { name: /buka simulasi/i }),
    ).toHaveAttribute("href", "/simulasi/L1-kurir-apk");
  });

  it("offers the practice drill from a course without a full mission", () => {
    renderAccount(<ModulBody modul={MODUL_01} />);

    expect(
      screen.getByRole("link", { name: /buka latihan pola/i }),
    ).toHaveAttribute("href", "/simulasi/pola-1");
  });

  it("does not claim completion before the quiz is passed", () => {
    renderAccount(<ModulBody modul={MODUL_10} />);

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("writes progress, unlocks the badge, and opens the celebration overlay after passing", async () => {
    const user = userEvent.setup();
    renderAccount(<ModulBody modul={MODUL_10} moduleName="Kurir APK" />);

    await jumpToSection(user, /uji pemahaman/i);

    // Q1–Q4, all correct.
    await user.click(
      screen.getByRole("button", { name: /hapus tanpa instal/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /cek resi lewat aplikasi resmi/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(screen.getByRole("button", { name: /telepon kakakmu/i }));
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /matikan data\/wi-fi/i }),
    );

    expect(screen.getByText(/4 benar dari 4 soal/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /tandai modul selesai/i }),
    );

    // Celebration overlay opens with unlocked badge and simulation link
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/penjaga apk/i)).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /lanjut ke simulasi/i }),
    ).toHaveAttribute("href", "/simulasi/L1-kurir-apk");

    expect(submitQuiz).toHaveBeenCalledWith(
      expect.objectContaining({ moduleNo: 10, complete: true }),
    );
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("celebrates immediately for guest users with a sign-in prompt to sync progress", async () => {
    const user = userEvent.setup();
    jest
      .mocked(getAccountProgress)
      .mockResolvedValue({ ok: false, error: "Belum masuk." });
    renderAccount(<ModulBody modul={MODUL_10} moduleName="Kurir APK" />);

    await jumpToSection(user, /uji pemahaman/i);

    await user.click(
      screen.getByRole("button", { name: /hapus tanpa instal/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /cek resi lewat aplikasi resmi/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(screen.getByRole("button", { name: /telepon kakakmu/i }));
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /matikan data\/wi-fi/i }),
    );

    await user.click(
      screen.getByRole("button", { name: /selesaikan & klaim lencana/i }),
    );

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/penjaga apk/i)).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /masuk & simpan/i }),
    ).toHaveAttribute("href", "/masuk");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("opens the practice drill for a course without a full mission", async () => {
    mockAccount({ ...EMPTY_PROGRESS, completedModules: [1] });
    renderAccount(<ModulBody modul={MODUL_01} />);

    expect(
      await screen.findByRole("link", { name: /lanjut ke latihan pola/i }),
    ).toHaveAttribute("href", "/simulasi/pola-1");
  });

  it("records the patterns missed in the quiz instead of discarding them", async () => {
    const user = userEvent.setup();
    renderAccount(<ModulBody modul={MODUL_10} />);

    await jumpToSection(user, /uji pemahaman/i);

    // Q1 wrong, Q2–Q4 right: 3/4 still passes the 60% bar.
    await user.click(
      screen.getByRole("button", { name: /instal dan buka undangannya/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /cek resi lewat aplikasi resmi/i }),
    );
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(screen.getByRole("button", { name: /telepon kakakmu/i }));
    await user.click(screen.getByRole("button", { name: /soal berikutnya/i }));
    await user.click(
      screen.getByRole("button", { name: /matikan data\/wi-fi/i }),
    );

    expect(screen.getByText(/3 benar dari 4 soal/i)).toBeInTheDocument();
    expect(screen.getByText(/tinjau yang kamu lewatkan/i)).toBeInTheDocument();

    expect(submitQuiz).toHaveBeenCalledWith(
      expect.objectContaining({ moduleNo: 10, complete: false }),
    );
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe("ModulBody — bingkai contoh", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads the source line from the course data instead of a hardcoded chat line", async () => {
    const user = userEvent.setup();
    renderAccount(<ModulBody modul={MODUL_10} />);
    await jumpToSection(user, /contoh pesan asli/i);

    expect(
      screen.getByText("Nomor tak dikenal · WhatsApp · baru saja"),
    ).toBeInTheDocument();
    expect(screen.getByText("+62")).toBeInTheDocument();
  });

  it("frames a link example as a link, not as a message", async () => {
    const user = userEvent.setup();
    renderAccount(
      <ModulBody
        modul={{
          ...MODUL_10,
          contohJenis: "tautan",
          contohSumber: "Tautan dari link",
        }}
      />,
    );

    const sidebar = screen.getByRole("complementary", { name: /isi modul/i });
    const linkStep = within(sidebar).getByRole("button", {
      name: /contoh tautan asli/i,
    });
    expect(linkStep).toBeInTheDocument();
    expect(
      within(sidebar).queryByRole("button", { name: /contoh pesan asli/i }),
    ).not.toBeInTheDocument();

    await user.click(linkStep);
    expect(screen.getByText("Tautan dari link")).toBeInTheDocument();
    expect(screen.getByText(/jangan ketuk tautannya/i)).toBeInTheDocument();
    expect(screen.queryByText("+62")).not.toBeInTheDocument();
    expect(screen.queryByText(/jangan dibalas/i)).not.toBeInTheDocument();
  });

  it("frames a fake-site example as a browser window showing its address", async () => {
    const user = userEvent.setup();
    renderAccount(
      <ModulBody
        modul={{
          ...MODUL_10,
          contohJenis: "situs",
          contohSumber: "https://pengiriman-palsu.example",
        }}
      />,
    );

    await jumpToSection(user, /contoh situs asli/i);
    expect(
      screen.getByText("https://pengiriman-palsu.example"),
    ).toBeInTheDocument();
    expect(screen.queryByText("+62")).not.toBeInTheDocument();
    expect(screen.queryByText(/jangan dibalas/i)).not.toBeInTheDocument();
  });

  it("frames a call example with advice shaped to a phone call", async () => {
    const user = userEvent.setup();
    renderAccount(
      <ModulBody
        modul={{
          ...MODUL_10,
          contohJenis: "panggilan",
          contohSumber: "Telepon masuk · nomor tak dikenal",
        }}
      />,
    );

    await jumpToSection(user, /contoh panggilan asli/i);
    expect(
      screen.getByText("Telepon masuk · nomor tak dikenal"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/tutup, lalu telepon nomor resmi/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/jangan dibalas/i)).not.toBeInTheDocument();
  });
});
