import { render, screen } from "@testing-library/react";
import ResultadosPage from "@/app/resultados/page";

jest.mock("@/lib/supabase/queries", () => ({
  getBeforeAfterItems: jest.fn().mockResolvedValue([]),
  getTestimonials: jest.fn().mockResolvedValue([]),
}));

/**
 * J-B11 — briefing "Método Renata França.docx" (2026-08-22) pede os filtros da
 * galeria de /resultados renomeados para: Home Spa / Atendimento / Detalhes /
 * Resultados (eram Atendimento/Ambiente/Retrato/Detalhe).
 */
describe("ResultadosPage — filtros de galeria (J-B11)", () => {
  it("usa os 4 filtros do briefing", async () => {
    render(await ResultadosPage());

    expect(screen.getByRole("button", { name: "Home Spa" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atendimento" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Detalhes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resultados" })).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: "Ambiente" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retrato" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Detalhe" })).not.toBeInTheDocument();
  });
});
