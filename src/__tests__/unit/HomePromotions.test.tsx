import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

/**
 * I-B25 — a home só deve mostrar a seção de Promoções quando existe pelo
 * menos uma promoção ativa cadastrada por Camila; sem isso, a seção some
 * por completo (nada de placeholder ou seção vazia).
 */

const getTestimonials = jest.fn();
const getActivePromotions = jest.fn();

jest.mock("@/lib/supabase/queries", () => ({
  getTestimonials: (...args: unknown[]) => getTestimonials(...args),
  getActivePromotions: (...args: unknown[]) => getActivePromotions(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getTestimonials.mockResolvedValue([]);
});

describe("Home — seção de Promoções", () => {
  it("não renderiza a seção quando não há promoções ativas", async () => {
    getActivePromotions.mockResolvedValue([]);

    render(await Home());

    expect(screen.queryByText(/ofertas do momento/i)).not.toBeInTheDocument();
  });

  it("renderiza a seção com as promoções ativas retornadas", async () => {
    getActivePromotions.mockResolvedValue([
      {
        id: "promo-1",
        title: "Pacote de Verão",
        description: "10% de desconto",
        image_url: null,
        valid_from: null,
        valid_until: "2030-01-31",
        is_active: true,
        sort_order: 1,
      },
    ]);

    render(await Home());

    expect(screen.getByText(/ofertas do momento/i)).toBeInTheDocument();
    expect(screen.getByText("Pacote de Verão")).toBeInTheDocument();
  });
});
