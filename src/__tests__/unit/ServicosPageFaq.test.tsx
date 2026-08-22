import { render, screen, fireEvent } from "@testing-library/react";
import ServicosPage from "@/app/servicos/page";
import Footer from "@/components/layout/Footer";

const getServices = jest.fn();

jest.mock("@/lib/supabase/queries", () => ({
  getServices: (...args: unknown[]) => getServices(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getServices.mockResolvedValue([]);
});

/**
 * J-B12 — FAQ com as 15 perguntas do briefing "Método Renata França.docx"
 * (2026-08-22) que já tinham resposta pronta, movido para dentro de
 * `/servicos` (âncora #duvidas) a pedido da operadora — inicialmente havia
 * sido implementado como página própria `/duvidas`. As 4 perguntas marcadas
 * no documento como "(Pegar resposta no ChatGPT)" ficam de fora — nunca
 * inventar resposta.
 */
describe("ServicosPage — FAQ (J-B12)", () => {
  it("lista as 15 perguntas do briefing, em formato de acordeão", async () => {
    render(await ServicosPage());

    expect(
      screen.getByText("O que é o Miracle Touch?")
    ).toBeInTheDocument();
    expect(
      screen.getByText("A modeladora do Método Renata França emagrece?")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Pode fazer massagem estando menstruada?")
    ).toBeInTheDocument();

    // Resposta só aparece depois de clicar (acordeão fechado por padrão)
    expect(
      screen.queryByText(/pressão firme e ritmos acelerados/i)
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("O que é o Miracle Touch?"));
    expect(
      screen.getByText(/lipoescultura manual/i)
    ).toBeInTheDocument();
  });

  it("não inclui as 4 perguntas sem resposta definida no briefing", async () => {
    render(await ServicosPage());

    expect(
      screen.queryByText(/vou viajar, qual é a técnica mais indicada/i)
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/vou casar/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/pode fazer massagem grávida\?/i)
    ).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("linka para a âncora de dúvidas dentro de /servicos", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Dúvidas" })).toHaveAttribute(
      "href",
      "/servicos#duvidas"
    );
  });
});
