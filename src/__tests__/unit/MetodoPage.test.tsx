import { render, screen } from "@testing-library/react";
import MetodoPage from "@/app/metodo/page";

/**
 * J-B7 — conteúdo da página /metodo reescrito com o texto exato do briefing
 * "Método Renata França.docx" (2026-08-22): explicação do método, os três
 * destaques (Referência em resultado / Excelência em técnica / Atendimento
 * personalizado), a distinção Pupila Premium com as 9 credenciais listadas
 * no documento, e os 5 protocolos completos (Miracle Touch, Miracle Face,
 * Drenagem Linfática, Relaxante, Modeladora).
 */

describe("MetodoPage", () => {
  it("explica a origem do método e destaca o Miracle Touch como carro-chefe", () => {
    render(<MetodoPage />);

    expect(
      screen.getByText(/criada e patenteada pela brasileira Renata França/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/carro-chefe do método/i)).toBeInTheDocument();
  });

  it("mostra os três destaques do método", () => {
    render(<MetodoPage />);

    expect(screen.getByText("Referência em resultado")).toBeInTheDocument();
    expect(screen.getByText("Excelência em técnica")).toBeInTheDocument();
    expect(screen.getByText("Atendimento personalizado")).toBeInTheDocument();
  });

  it("lista as 9 credenciais da distinção Pupila Premium do briefing", () => {
    render(<MetodoPage />);

    expect(
      screen.getByText(/Treinamento oficial com a própria Renata França/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Prova prática/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Selo de qualidade na entrega de resultado imediato/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Reconhecimento e credibilidade/i)).toBeInTheDocument();
    expect(
      screen.getByText(/destaque dentro da rede de terapeutas habilitadas/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Especialização em pré e pós-operatório corporal e facial/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/8 anos atuando na marca Método Renata França/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/\+12 anos de experiência e vivência na prática/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Atendimento individualizado e personalizado/i)
    ).toBeInTheDocument();
  });

  it("renderiza os 5 protocolos com o texto do briefing", () => {
    render(<MetodoPage />);

    expect(screen.getByText("Miracle Touch")).toBeInTheDocument();
    expect(screen.getByText(/lipoescultura manual imediata/i)).toBeInTheDocument();

    expect(screen.getByText("Miracle Face")).toBeInTheDocument();
    expect(screen.getByText(/eliminando papada/i)).toBeInTheDocument();

    expect(screen.getByText("Drenagem Linfática")).toBeInTheDocument();
    expect(screen.getByText(/indicada também para grávidas/i)).toBeInTheDocument();

    expect(screen.getByText("Relaxante")).toBeInTheDocument();
    expect(screen.getByText(/leveza e bem-estar/i)).toBeInTheDocument();

    expect(screen.getByText("Modeladora")).toBeInTheDocument();
    expect(screen.getByText(/silhueta mais curvilínea/i)).toBeInTheDocument();
  });

  it("lista 'Outros serviços' agendáveis, linkando para /servicos/[slug]", () => {
    render(<MetodoPage />);

    expect(screen.getByText("Tratamento corporal")).toBeInTheDocument();
    expect(screen.getByText("Tratamentos faciais")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Ventosaterapia" })).toHaveAttribute(
      "href",
      "/servicos/ventosaterapia"
    );
    expect(screen.getByRole("link", { name: "Microagulhamento" })).toHaveAttribute(
      "href",
      "/servicos/microagulhamento"
    );
    expect(screen.getByRole("link", { name: "Máscara Led" })).toHaveAttribute(
      "href",
      "/servicos/mascara-led"
    );
  });
});
