import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DepoimentosPage from "@/app/admin/depoimentos/page";

/**
 * Camila precisa ver, na aba Depoimentos, exatamente o que já está publicado
 * no site (I-B22) — hoje os 4 depoimentos reais só existem como fallback
 * estático (src/lib/supabase/fallback-data.ts), nunca gravados no banco, então
 * a lista aparecia vazia. Este teste garante que a página exibe o que a
 * action retorna, mostra um estado vazio claro quando não há nada, e permite
 * reordenar (sort_order) e editar itens existentes.
 */

const mockTestimonials = [
  {
    id: "t-1",
    customer_name: "Tainara M.",
    body: "Fiz drenagem linfática com a Camila e o resultado foi impressionante.",
    rating: 5,
    service_id: null,
    is_published: true,
    sort_order: 1,
  },
  {
    id: "t-2",
    customer_name: "Fernanda R.",
    body: "A Camila foi fundamental na minha recuperação.",
    rating: 5,
    service_id: null,
    is_published: false,
    sort_order: 2,
  },
];

const getTestimonials = jest.fn();
const createTestimonial = jest.fn();
const updateTestimonial = jest.fn();
const deleteTestimonial = jest.fn();
const getServices = jest.fn();

jest.mock("@/lib/admin/actions", () => ({
  getTestimonials: (...args: unknown[]) => getTestimonials(...args),
  createTestimonial: (...args: unknown[]) => createTestimonial(...args),
  updateTestimonial: (...args: unknown[]) => updateTestimonial(...args),
  deleteTestimonial: (...args: unknown[]) => deleteTestimonial(...args),
  getServices: (...args: unknown[]) => getServices(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getServices.mockResolvedValue({ data: [], error: null });
  createTestimonial.mockResolvedValue({ data: null, error: null });
  updateTestimonial.mockResolvedValue({ data: null, error: null });
  deleteTestimonial.mockResolvedValue({ error: null });
});

describe("DepoimentosPage — visualizar e alterar depoimentos existentes", () => {
  it("lista os depoimentos existentes retornados pela action", async () => {
    getTestimonials.mockResolvedValue({ data: mockTestimonials, error: null });
    render(<DepoimentosPage />);

    expect(await screen.findByText("Tainara M.")).toBeInTheDocument();
    expect(screen.getByText("Fernanda R.")).toBeInTheDocument();
  });

  it("mostra um estado vazio quando não há depoimentos cadastrados", async () => {
    getTestimonials.mockResolvedValue({ data: [], error: null });
    render(<DepoimentosPage />);

    expect(
      await screen.findByText(/nenhum depoimento cadastrado/i)
    ).toBeInTheDocument();
  });

  it("marca como Rascunho o depoimento ainda não publicado", async () => {
    getTestimonials.mockResolvedValue({ data: mockTestimonials, error: null });
    render(<DepoimentosPage />);

    await screen.findByText("Fernanda R.");
    expect(screen.getByText(/rascunho/i)).toBeInTheDocument();
  });

  it("preenche o formulário, incluindo a ordem, ao clicar em editar", async () => {
    getTestimonials.mockResolvedValue({ data: mockTestimonials, error: null });
    render(<DepoimentosPage />);

    await screen.findByText("Tainara M.");
    const editButtons = screen.getAllByRole("button", { name: /editar/i });
    fireEvent.click(editButtons[0]);

    const orderInput = screen.getByLabelText(/ordem/i) as HTMLInputElement;
    await waitFor(() => expect(orderInput.value).toBe("1"));

    const nameInput = screen.getByDisplayValue("Tainara M.");
    expect(nameInput).toBeInTheDocument();
  });

  it("envia a nova ordem ao atualizar um depoimento existente", async () => {
    getTestimonials.mockResolvedValue({ data: mockTestimonials, error: null });
    render(<DepoimentosPage />);

    await screen.findByText("Tainara M.");
    const editButtons = screen.getAllByRole("button", { name: /editar/i });
    fireEvent.click(editButtons[0]);

    const orderInput = screen.getByLabelText(/ordem/i);
    fireEvent.change(orderInput, { target: { value: "9" } });

    const submitButton = screen.getByRole("button", { name: /atualizar/i });
    fireEvent.click(submitButton);

    await waitFor(() =>
      expect(updateTestimonial).toHaveBeenCalledWith(
        "t-1",
        expect.objectContaining({ sort_order: 9 })
      )
    );
  });
});
