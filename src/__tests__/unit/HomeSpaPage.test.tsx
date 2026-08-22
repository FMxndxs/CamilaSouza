import { render, screen } from "@testing-library/react";
import HomeSpaPage from "@/app/home-spa/page";

/**
 * J-B10 — copy completo da página /home-spa reescrito com o texto exato do
 * briefing "Método Renata França.docx" (2026-08-22): manifesto, textos de
 * abertura, botão principal renomeado, benefícios como chips, texto de
 * público-alvo, experiência montada por Camila, frase de discrição e
 * profissionalismo, planos com o "o que inclui" do documento, e área de
 * atendimento ampliada.
 */

describe("HomeSpaPage", () => {
  it("usa o manifesto e o botão principal do briefing", async () => {
    render(await HomeSpaPage());

    expect(
      screen.getByText(/Um refúgio de beleza e bem-estar no conforto do seu lar/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /Agendar minha experiência/i }).length
    ).toBeGreaterThan(0);
  });

  it("mostra os textos de abertura sobre rotina e prioridade de saúde", async () => {
    render(await HomeSpaPage());

    expect(
      screen.getByText(/Seu momento de pausa começa aqui/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Priorizar sua saúde não é luxo, é necessidade/i)
    ).toBeInTheDocument();
  });

  it("lista os benefícios do briefing como chips", async () => {
    render(await HomeSpaPage());

    expect(screen.getByText("Sem trânsito")).toBeInTheDocument();
    expect(screen.getByText("Sem correria")).toBeInTheDocument();
    expect(screen.getByText("Sem estresse logístico")).toBeInTheDocument();
    expect(screen.getByText("Mais tempo para você")).toBeInTheDocument();
    expect(
      screen.getByText("Sensação de estar em um Spa sem sair de casa")
    ).toBeInTheDocument();
  });

  it("mostra o texto de público-alvo e a frase de discrição", async () => {
    render(await HomeSpaPage());

    expect(
      screen.getByText(/Home Spa é para quem tem rotina intensa/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Discrição e profissionalismo fazem parte do atendimento Home Spa/i
      )
    ).toBeInTheDocument();
  });

  it("planos mostram o 'o que inclui' exato do briefing", async () => {
    render(await HomeSpaPage());

    expect(
      screen.getAllByText("Técnica específica do Método Renata França").length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Produtos premium da marca (experiência do Spa RF)").length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Acompanhamento personalizado").length
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("Tempo de massagem (Sessões mais longas)")
    ).toBeInTheDocument();
  });

  it("amplia a área de atendimento com as cidades do briefing", async () => {
    render(await HomeSpaPage());

    expect(
      screen.getByText(
        /São José dos Campos, Jacareí, Caçapava, Taubaté, Pindamonhangaba, Campos do Jordão e São Paulo/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Agendar na Clínica/i })
    ).toHaveAttribute("href", "/agendar");
  });
});
