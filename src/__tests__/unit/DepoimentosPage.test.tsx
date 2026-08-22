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
const uploadImage = jest.fn();

jest.mock("@/lib/admin/actions", () => ({
  getTestimonials: (...args: unknown[]) => getTestimonials(...args),
  createTestimonial: (...args: unknown[]) => createTestimonial(...args),
  updateTestimonial: (...args: unknown[]) => updateTestimonial(...args),
  deleteTestimonial: (...args: unknown[]) => deleteTestimonial(...args),
  getServices: (...args: unknown[]) => getServices(...args),
}));

jest.mock("@/lib/supabase/storage", () => ({
  uploadImage: (...args: unknown[]) => uploadImage(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getTestimonials.mockResolvedValue({ data: [], error: null });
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

/**
 * J-B15 — verifica o caminho completo do novo modo "Captura de tela": trocar
 * o formato, fazer upload (mockado) e salvar. Mocka `uploadImage` (o mesmo
 * módulo que fala com o Supabase Storage) em vez de bater na rede de verdade
 * — sem credenciais reais do Supabase disponíveis neste ambiente, este é o
 * teste mais forte possível: exercita exatamente o mesmo código que roda em
 * produção (estado do formulário, `ImageUploadField`, payload do submit),
 * só troca a chamada de rede real por um double controlado.
 */
describe("DepoimentosPage — depoimento em formato de captura de tela (J-B15)", () => {
  it("alterna para 'Captura de tela', faz upload e salva com screenshot_url (sem body/rating)", async () => {
    uploadImage.mockResolvedValue(
      "https://project.supabase.co/storage/v1/object/public/testimonials/print-1.jpg"
    );
    render(<DepoimentosPage />);

    await screen.findByText(/nenhum depoimento cadastrado/i);

    fireEvent.click(screen.getByRole("button", { name: "Captura de tela" }));

    // Modo texto some; input de upload aparece
    expect(screen.queryByLabelText(/^depoimento$/i)).not.toBeInTheDocument();
    const fileInput = screen.getByLabelText(/captura de tela do whatsapp/i);

    const file = new File(["conteudo"], "print.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(uploadImage).toHaveBeenCalledWith(file, "testimonials");
    // Espera o preview da imagem aparecer — só renderiza depois que o
    // upload resolve e o estado do formulário (screenshot_url) é atualizado.
    await screen.findByAltText(/captura de tela do whatsapp/i);

    fireEvent.change(screen.getByLabelText(/nome do cliente/i), {
      target: { value: "Cliente do WhatsApp" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Criar" }));

    await waitFor(() =>
      expect(createTestimonial).toHaveBeenCalledWith(
        expect.objectContaining({
          customer_name: "Cliente do WhatsApp",
          body: null,
          rating: null,
          screenshot_url:
            "https://project.supabase.co/storage/v1/object/public/testimonials/print-1.jpg",
        })
      )
    );
  });

  it("bloqueia o envio no modo captura sem imagem enviada", async () => {
    render(<DepoimentosPage />);

    await screen.findByText(/nenhum depoimento cadastrado/i);

    fireEvent.click(screen.getByRole("button", { name: "Captura de tela" }));
    fireEvent.change(screen.getByLabelText(/nome do cliente/i), {
      target: { value: "Cliente Sem Print" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar" }));

    expect(
      await screen.findByText(/envie a captura de tela antes de salvar/i)
    ).toBeInTheDocument();
    expect(createTestimonial).not.toHaveBeenCalled();
  });
});
