import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

jest.mock("@/lib/supabase/queries", () => ({
  getTestimonials: jest.fn().mockResolvedValue([]),
  getActivePromotions: jest.fn().mockResolvedValue([]),
}));

/**
 * J-B14 — seção "Seu caminho até o resultado" na Home, com os 3 passos do
 * processo (Primeiro Contato, Avaliação e Protocolo, Sessão e Resultado).
 * Origem: site atual (Lovable), citado no briefing "Método Renata
 * França.docx" como algo que vale a pena copiar.
 */
describe("Home — seção de processo (J-B14)", () => {
  it("renderiza os 3 passos do processo, na ordem correta", async () => {
    render(await Home());

    expect(
      screen.getByText("Seu caminho até o resultado")
    ).toBeInTheDocument();

    const headings = screen.getAllByRole("heading", { level: 3 });
    const stepTitles = headings.map((h) => h.textContent);
    const primeiroContatoIndex = stepTitles.indexOf("Primeiro Contato");
    const avaliacaoIndex = stepTitles.indexOf("Avaliação e Protocolo");
    const sessaoIndex = stepTitles.indexOf("Sessão e Resultado");

    expect(primeiroContatoIndex).toBeGreaterThan(-1);
    expect(avaliacaoIndex).toBeGreaterThan(primeiroContatoIndex);
    expect(sessaoIndex).toBeGreaterThan(avaliacaoIndex);

    expect(
      screen.getByText(/Entre em contato pelo WhatsApp/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/A Camila avalia seu caso e monta um protocolo/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Na primeira sessão você já sente a diferença/i)
    ).toBeInTheDocument();
  });
});
