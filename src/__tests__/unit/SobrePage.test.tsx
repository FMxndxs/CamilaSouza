import { render, screen } from "@testing-library/react";
import SobrePage from "@/app/sobre/page";

/**
 * J-B6 — bio da página /sobre reescrita com o texto exato do briefing
 * "Método Renata França.docx" (2026-08-22): trajetória, Pupila Premium
 * desde 2018, "Expert em Home Spa", selos de credencial e citação final.
 */
describe("SobrePage", () => {
  it("mostra o novo título e a bio do briefing", () => {
    render(<SobrePage />);

    expect(screen.getAllByText("Sobre Camila").length).toBeGreaterThan(0);
    expect(
      screen.getByText(/mais de 12 anos de experiência e \+15\.000 atendimentos/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Em 2018, tornou-se Pupila Premium/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Expert em Home Spa/i)).toBeInTheDocument();
    expect(
      screen.getByText(/o verdadeiro luxo está nos detalhes/i)
    ).toBeInTheDocument();
  });

  it("mostra os selos de credencial e a citação final", () => {
    render(<SobrePage />);

    expect(screen.getByText("Pupila Premium Renata França")).toBeInTheDocument();
    expect(screen.getByText("Pré e Pós-Operatório")).toBeInTheDocument();
    expect(
      screen.getByText(/resultado de/)
    ).toBeInTheDocument();
  });

  it("não mostra mais o título/texto antigo", () => {
    render(<SobrePage />);

    expect(screen.queryByText("Quem sou eu?")).not.toBeInTheDocument();
  });
});
