import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ImageUploadField from "@/components/admin/ImageUploadField";

/**
 * Antes deste componente, o admin só mostrava o texto "Imagem carregada ✓"
 * mesmo em modo de edição — Camila não conseguia ver qual imagem já estava
 * associada ao item antes de trocá-la (I-B23). Este teste garante que a
 * imagem atual é exibida como preview e que trocá-la chama o upload e
 * propaga a nova URL para o formulário.
 */

const uploadImage = jest.fn();

jest.mock("@/lib/supabase/storage", () => ({
  uploadImage: (...args: unknown[]) => uploadImage(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("ImageUploadField", () => {
  it("mostra a área de upload quando não há imagem", () => {
    render(
      <ImageUploadField
        label="Foto Antes"
        value=""
        bucket="before-after"
        onChange={jest.fn()}
      />
    );

    expect(screen.getByText(/clique para upload/i)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("mostra a imagem atual como preview quando já existe uma URL", () => {
    render(
      <ImageUploadField
        label="Foto Antes"
        value="https://example.com/atual.jpg"
        bucket="before-after"
        onChange={jest.fn()}
      />
    );

    const preview = screen.getByRole("img", { name: /foto antes/i });
    expect(preview).toHaveAttribute("src", "https://example.com/atual.jpg");
    expect(screen.getByText(/trocar imagem/i)).toBeInTheDocument();
  });

  it("faz upload e propaga a nova URL ao trocar a imagem", async () => {
    uploadImage.mockResolvedValue("https://example.com/nova.jpg");
    const onChange = jest.fn();
    render(
      <ImageUploadField
        label="Foto Antes"
        value="https://example.com/atual.jpg"
        bucket="before-after"
        onChange={onChange}
      />
    );

    const file = new File(["conteudo"], "nova.jpg", { type: "image/jpeg" });
    const input = screen.getByLabelText(/foto antes/i) as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith("https://example.com/nova.jpg")
    );
    expect(uploadImage).toHaveBeenCalledWith(file, "before-after");
  });
});
