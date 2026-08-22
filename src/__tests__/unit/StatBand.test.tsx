import { render, screen } from "@testing-library/react";
import StatBand from "@/components/ui/StatBand";

/**
 * J-B5 — a faixa de estatísticas da Home deve mostrar os números atualizados
 * do briefing "Método Renata França.docx" (2026-08-22), substituindo a
 * estatística de avaliações do Google por "Pupila Premium".
 */
describe("StatBand", () => {
  it("mostra os números atualizados do briefing", () => {
    render(<StatBand />);

    expect(screen.getByText("+15 Mil")).toBeInTheDocument();
    expect(screen.getByText("+12 Anos")).toBeInTheDocument();
    expect(screen.getByText("1ª Sessão")).toBeInTheDocument();
    expect(screen.getByText("Pupila Premium")).toBeInTheDocument();
    expect(screen.getByText("Renata França")).toBeInTheDocument();
  });

  it("não mostra mais a estatística de avaliações do Google", () => {
    render(<StatBand />);

    expect(screen.queryByText("+5 Mil")).not.toBeInTheDocument();
    expect(screen.queryByText(/avaliações no google/i)).not.toBeInTheDocument();
  });
});
