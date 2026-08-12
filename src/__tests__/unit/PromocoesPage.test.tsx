import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PromocoesPage from "@/app/admin/promocoes/page";

/**
 * Camila precisa ver, na aba Promoções, a miniatura e o estado real de cada
 * promoção cadastrada — hoje a lista só mostra título/descrição/datas em
 * texto, sem imagem e sem indicar quando uma promoção já expirou (I-B24).
 */

const mockPromotions = [
  {
    id: "p-1",
    title: "Pacote de Verão",
    description: "10% de desconto em pacotes fechados",
    image_url: "https://example.com/promo.jpg",
    valid_from: "2020-01-01",
    valid_until: "2020-01-31",
    is_active: true,
    sort_order: 1,
  },
];

const getPromotions = jest.fn();
const createPromotion = jest.fn();
const updatePromotion = jest.fn();
const deletePromotion = jest.fn();

jest.mock("@/lib/admin/actions", () => ({
  getPromotions: (...args: unknown[]) => getPromotions(...args),
  createPromotion: (...args: unknown[]) => createPromotion(...args),
  updatePromotion: (...args: unknown[]) => updatePromotion(...args),
  deletePromotion: (...args: unknown[]) => deletePromotion(...args),
}));

jest.mock("@/lib/supabase/storage", () => ({
  uploadImage: jest.fn().mockResolvedValue("https://example.com/nova.jpg"),
}));

beforeEach(() => {
  jest.clearAllMocks();
  createPromotion.mockResolvedValue({ data: null, error: null });
  updatePromotion.mockResolvedValue({ data: null, error: null });
  deletePromotion.mockResolvedValue({ error: null });
});

describe("PromocoesPage — visualizar e alterar promoções existentes", () => {
  it("mostra a miniatura da promoção cadastrada", async () => {
    getPromotions.mockResolvedValue({ data: mockPromotions, error: null });
    render(<PromocoesPage />);

    const thumb = (await screen.findByAltText(
      "Pacote de Verão"
    )) as HTMLImageElement;
    expect(thumb.src).toBe("https://example.com/promo.jpg");
  });

  it("marca como Expirada uma promoção cuja validade já passou", async () => {
    getPromotions.mockResolvedValue({ data: mockPromotions, error: null });
    render(<PromocoesPage />);

    expect(await screen.findByText(/expirada/i)).toBeInTheDocument();
  });

  it("mostra um estado vazio quando não há promoções cadastradas", async () => {
    getPromotions.mockResolvedValue({ data: [], error: null });
    render(<PromocoesPage />);

    expect(
      await screen.findByText(/nenhuma promoção cadastrada/i)
    ).toBeInTheDocument();
  });

  it("envia a nova ordem ao atualizar uma promoção existente", async () => {
    getPromotions.mockResolvedValue({ data: mockPromotions, error: null });
    render(<PromocoesPage />);

    await screen.findByText("Pacote de Verão");
    const editButton = screen.getByRole("button", { name: /editar/i });
    fireEvent.click(editButton);

    const orderInput = screen.getByLabelText(/ordem/i);
    fireEvent.change(orderInput, { target: { value: "5" } });

    const submitButton = screen.getByRole("button", { name: /atualizar/i });
    fireEvent.click(submitButton);

    await waitFor(() =>
      expect(updatePromotion).toHaveBeenCalledWith(
        "p-1",
        expect.objectContaining({ sort_order: 5 })
      )
    );
  });
});
