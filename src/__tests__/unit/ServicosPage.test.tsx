import { render, screen } from "@testing-library/react";
import ServicosPage from "@/app/servicos/page";

/**
 * I-B26 — "Outros procedimentos" (Limpeza de pele, Peeling de diamante etc.) eram texto fixo
 * (`OTHER_PROCEDURES`) na página, sem slug e sem existir na tabela `services` — por isso não
 * podiam ser agendados. Agora eles são seedados no banco como qualquer outro serviço, então a
 * página deixa de ter uma seção hardcoded separada e passa a listar tudo o que vem de
 * `getServices()` numa única grade.
 */

const getServices = jest.fn();

jest.mock("@/lib/supabase/queries", () => ({
  getServices: (...args: unknown[]) => getServices(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("ServicosPage", () => {
  it("renderiza todos os serviços retornados por getServices, incluindo os antigos 'outros procedimentos'", async () => {
    getServices.mockResolvedValue([
      {
        id: "s-1",
        name: "Drenagem Linfática",
        slug: "drenagem-linfatica",
        description: "Massagem de drenagem",
        duration_min: 60,
        price_from: null,
        allows_home_spa: true,
        indications: null,
        is_active: true,
        sort_order: 1,
      },
      {
        id: "s-2",
        name: "Limpeza de pele",
        slug: "limpeza-de-pele",
        description: "Higienização profunda",
        duration_min: 60,
        price_from: null,
        allows_home_spa: false,
        indications: null,
        is_active: true,
        sort_order: 9,
      },
    ]);

    render(await ServicosPage());

    expect(screen.getByText("Drenagem Linfática")).toBeInTheDocument();
    expect(screen.getByText("Limpeza de pele")).toBeInTheDocument();
    // "Limpeza de pele" agora é um card clicável vindo do banco, não mais texto estático
    // numa seção separada.
    expect(screen.getByRole("link", { name: /limpeza de pele/i })).toHaveAttribute(
      "href",
      "/servicos/limpeza-de-pele"
    );
  });

  it("não renderiza mais a seção hardcoded 'Outros procedimentos'", async () => {
    getServices.mockResolvedValue([]);

    render(await ServicosPage());

    expect(screen.queryByText(/outros procedimentos/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cuidados complementares/i)).not.toBeInTheDocument();
  });
});
