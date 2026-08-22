import { render, screen } from "@testing-library/react";
import CredentialScroll from "@/components/ui/CredentialScroll";

/**
 * J-B4 — a faixa de credenciais abaixo do hero deve mostrar exatamente os 8
 * itens do briefing "Método Renata França.docx" (2026-08-22), substituindo a
 * lista antiga (Pré-Operatório isolado, "Home Spa SJC").
 */
describe("CredentialScroll", () => {
  it("mostra os 8 itens do briefing", () => {
    render(<CredentialScroll />);

    const expected = [
      "MÉTODO RENATA FRANÇA",
      "MIRACLE TOUCH",
      "MIRACLE FACE",
      "DRENAGEM LINFÁTICA",
      "RELAXANTE",
      "PÓS-OPERATÓRIO",
      "PUPILA PREMIUM",
      "HOME SPA",
    ];

    expected.forEach((label) => {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    });
  });

  it("não mostra mais os itens antigos", () => {
    render(<CredentialScroll />);

    expect(screen.queryByText("HOME SPA SJC")).not.toBeInTheDocument();
  });
});
