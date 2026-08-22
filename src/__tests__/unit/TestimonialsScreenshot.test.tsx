import { render, screen } from "@testing-library/react";
import ResultadosPage from "@/app/resultados/page";
import Home from "@/app/page";

const getTestimonials = jest.fn();
const getBeforeAfterItems = jest.fn().mockResolvedValue([]);
const getActivePromotions = jest.fn().mockResolvedValue([]);

jest.mock("@/lib/supabase/queries", () => ({
  getTestimonials: (...args: unknown[]) => getTestimonials(...args),
  getBeforeAfterItems: (...args: unknown[]) => getBeforeAfterItems(...args),
  getActivePromotions: (...args: unknown[]) => getActivePromotions(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getBeforeAfterItems.mockResolvedValue([]);
  getActivePromotions.mockResolvedValue([]);
});

/**
 * J-B15 — depoimento pode ser texto+estrela (como hoje) ou uma captura de
 * tela de conversa do WhatsApp. Quando `screenshot_url` está presente, o
 * card mostra a imagem em vez de texto/estrelas.
 */
describe("Depoimento em formato de captura de tela (J-B15)", () => {
  it("/resultados: renderiza a captura de tela quando screenshot_url está presente", async () => {
    getTestimonials.mockResolvedValue([
      {
        id: "t-1",
        customer_name: "Cliente Print",
        body: null,
        screenshot_url: "/img/depoimentos/print-1.jpg",
        rating: null,
        service_id: null,
        is_published: true,
        sort_order: 1,
      },
    ]);

    render(await ResultadosPage());

    const img = screen.getByAltText(/depoimento de cliente print/i);
    expect(img).toHaveAttribute("src", "/img/depoimentos/print-1.jpg");
  });

  it("/resultados: continua renderizando texto+estrelas quando não há screenshot_url", async () => {
    getTestimonials.mockResolvedValue([
      {
        id: "t-2",
        customer_name: "Cliente Texto",
        body: "Adorei o atendimento!",
        screenshot_url: null,
        rating: 5,
        service_id: null,
        is_published: true,
        sort_order: 1,
      },
    ]);

    render(await ResultadosPage());

    expect(screen.getByText("Adorei o atendimento!")).toBeInTheDocument();
    expect(
      screen.queryByAltText(/depoimento de cliente texto/i)
    ).not.toBeInTheDocument();
  });

  it("Home: ignora depoimentos só com captura de tela na citação em destaque", async () => {
    getTestimonials.mockResolvedValue([
      {
        id: "t-3",
        customer_name: "Cliente Print",
        body: null,
        screenshot_url: "/img/depoimentos/print-1.jpg",
        rating: null,
        service_id: null,
        is_published: true,
        sort_order: 1,
      },
      {
        id: "t-4",
        customer_name: "Cliente Com Texto",
        body: "Resultado incrível desde a primeira sessão.",
        screenshot_url: null,
        rating: 5,
        service_id: null,
        is_published: true,
        sort_order: 2,
      },
    ]);

    render(await Home());

    expect(
      screen.getByText(/Resultado incrível desde a primeira sessão\./i)
    ).toBeInTheDocument();
  });
});
