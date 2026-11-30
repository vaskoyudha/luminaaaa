import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DocumentCard } from "@/components/companion/document-card";

const DOCUMENT =
  "# Kronologi\n\n1. Saya menerima pesan dari nomor tidak dikenal.\n2. Saya tidak mengirim uang.";

describe("DocumentCard", () => {
  it("renders the document and switches to an editable textarea", async () => {
    const user = userEvent.setup();
    render(<DocumentCard text={DOCUMENT} />);

    expect(screen.getByText(/Kronologi/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /sunting/i }));
    const editor = screen.getByRole("textbox", { name: /sunting dokumen/i });
    expect(editor).toHaveValue(DOCUMENT);
    await user.clear(editor);
    await user.type(editor, "Dokumen baru");
    expect(editor).toHaveValue("Dokumen baru");
    await user.click(screen.getByRole("button", { name: /pratinjau/i }));
    expect(screen.getByText(/Dokumen baru/)).toBeInTheDocument();
  });

  it("sends the edited body to the revision callback", async () => {
    const user = userEvent.setup();
    const onRevise = jest.fn();
    render(<DocumentCard text={DOCUMENT} onRevise={onRevise} />);

    await user.click(screen.getByRole("button", { name: /minta revisi/i }));
    expect(onRevise).toHaveBeenCalledWith(
      expect.stringContaining("Revisi dokumen ini"),
    );
    expect(onRevise).toHaveBeenCalledWith(
      expect.stringContaining("Saya tidak mengirim uang"),
    );
  });

  it("keeps a download action available without a network call", () => {
    render(<DocumentCard text={DOCUMENT} />);
    expect(
      screen.getByRole("button", { name: /unduh \.md/i }),
    ).toBeInTheDocument();
  });
});
