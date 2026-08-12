import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AntesDepoisPage from "@/app/admin/antes-depois/page";

/**
 * TESTE CRÍTICO — exercita a página real do painel (não um mock), para provar
 * que o toggle "Publicar na galeria" fica de fato bloqueado no componente que
 * a Camila realmente usa, reforçando a trava de consentimento que já existe
 * como CHECK constraint no banco (docs/database/migrations/101_camila_domain.sql).
 */

jest.mock("@/lib/admin/actions", () => ({
  getBeforeAfter: jest.fn().mockResolvedValue({ data: [], error: null }),
  createBeforeAfter: jest.fn().mockResolvedValue({ data: null, error: null }),
  updateBeforeAfter: jest.fn().mockResolvedValue({ data: null, error: null }),
  deleteBeforeAfter: jest.fn().mockResolvedValue({ error: null }),
  getServices: jest.fn().mockResolvedValue({ data: [], error: null }),
}));

jest.mock("@/lib/supabase/storage", () => ({
  uploadImage: jest.fn().mockResolvedValue("https://example.com/fake.jpg"),
}));

describe("AntesDepoisPage (real component) — trava de consentimento", () => {
  it("o toggle de publicação começa desabilitado", async () => {
    render(<AntesDepoisPage />);
    const publishCheckbox = await screen.findByTestId("publish-checkbox");
    expect(publishCheckbox).toBeDisabled();
  });

  it("permanece desabilitado com apenas o consentimento marcado (sem data)", async () => {
    render(<AntesDepoisPage />);
    const publishCheckbox = await screen.findByTestId("publish-checkbox");
    const consentCheckbox = screen.getByRole("checkbox", {
      name: /consentimento assinado/i,
    });

    fireEvent.click(consentCheckbox);

    await waitFor(() => expect(publishCheckbox).toBeDisabled());
  });

  it("permanece desabilitado com apenas a data preenchida (sem marcar consentimento)", async () => {
    const { container } = render(<AntesDepoisPage />);
    const publishCheckbox = await screen.findByTestId("publish-checkbox");
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;

    fireEvent.change(dateInput, { target: { value: "2026-08-05" } });

    await waitFor(() => expect(publishCheckbox).toBeDisabled());
  });

  it("só habilita quando consentimento E data estão presentes juntos", async () => {
    const { container } = render(<AntesDepoisPage />);
    const publishCheckbox = await screen.findByTestId("publish-checkbox");
    const consentCheckbox = screen.getByRole("checkbox", {
      name: /consentimento assinado/i,
    });
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;

    fireEvent.click(consentCheckbox);
    fireEvent.change(dateInput, { target: { value: "2026-08-05" } });

    await waitFor(() => expect(publishCheckbox).not.toBeDisabled());
  });

  it("volta a desabilitar se a data for apagada depois de habilitado", async () => {
    const { container } = render(<AntesDepoisPage />);
    const publishCheckbox = await screen.findByTestId("publish-checkbox");
    const consentCheckbox = screen.getByRole("checkbox", {
      name: /consentimento assinado/i,
    });
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;

    fireEvent.click(consentCheckbox);
    fireEvent.change(dateInput, { target: { value: "2026-08-05" } });
    await waitFor(() => expect(publishCheckbox).not.toBeDisabled());

    fireEvent.change(dateInput, { target: { value: "" } });
    await waitFor(() => expect(publishCheckbox).toBeDisabled());
  });
});

/**
 * I-B23 — Camila precisa ver, na aba Antes & Depois, o que já está no site: as
 * 2 fotos provisórias (enquanto não há nada real publicado) e as miniaturas de
 * cada item real cadastrado.
 */
describe("AntesDepoisPage — visualização de itens existentes", () => {
  it('mostra o painel "Hoje no site (provisório)" quando não há itens cadastrados', async () => {
    render(<AntesDepoisPage />);

    expect(await screen.findByText(/hoje no site/i)).toBeInTheDocument();
    expect(
      screen.getByText(/nenhum item de antes & depois cadastrado ainda/i)
    ).toBeInTheDocument();
  });

  it('não mostra o painel provisório quando já existe item real cadastrado', async () => {
    const { getBeforeAfter } = jest.requireMock("@/lib/admin/actions") as {
      getBeforeAfter: jest.Mock;
    };
    getBeforeAfter.mockResolvedValueOnce({
      data: [
        {
          id: "real-1",
          service_id: null,
          image_before: "https://example.com/antes.jpg",
          image_after: "https://example.com/depois.jpg",
          caption: "Caso real",
          session_label: "Sessão 1",
          consent_signed: true,
          consent_date: "2026-08-01",
          is_published: true,
          sort_order: 1,
        },
      ],
      error: null,
    });

    render(<AntesDepoisPage />);

    expect(await screen.findByText("Caso real")).toBeInTheDocument();
    expect(screen.queryByText(/hoje no site/i)).not.toBeInTheDocument();

    const beforeThumb = screen.getByAltText("Antes") as HTMLImageElement;
    const afterThumb = screen.getByAltText("Depois") as HTMLImageElement;
    expect(beforeThumb.src).toBe("https://example.com/antes.jpg");
    expect(afterThumb.src).toBe("https://example.com/depois.jpg");
  });
});
