import type { ComponentProps } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import BentoGallery from "@/components/ui/BentoGallery";

jest.mock("motion/react", () => ({
  motion: {
    div: ({ children, ...props }: ComponentProps<"div">) => (
      <div {...props}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useReducedMotion: () => true,
}));

jest.mock("@/components/ui/ResponsivePicture", () => {
  return function ResponsivePicture({
    basePath,
    alt,
    className,
  }: {
    basePath: string;
    alt: string;
    className?: string;
  }) {
    return (
      <img
        src={`${basePath}-1280w.webp`}
        alt={alt}
        className={className}
      />
    );
  };
});

jest.mock("@/components/ui/Lightbox", () => {
  return function Lightbox({
    openIndex,
    onClose,
  }: {
    images: Array<{ src: string; alt: string }>;
    openIndex: number | null;
    onClose: () => void;
    onNavigate: (index: number) => void;
  }) {
    return openIndex !== null ? (
      <div data-testid="lightbox" aria-hidden="true">
        Lightbox open at index {openIndex}
        <button onClick={onClose}>close lightbox</button>
      </div>
    ) : null;
  };
});

const mockItems = [
  { src: "/img/gallery/item-01", alt: "Item 1", category: "Atendimento" },
  { src: "/img/gallery/item-02", alt: "Item 2", category: "Ambiente" },
  { src: "/img/gallery/item-03", alt: "Item 3", category: "Atendimento" },
  { src: "/img/gallery/item-04", alt: "Item 4", category: "Detalhe" },
];

describe("BentoGallery", () => {
  it("renders all items by default", () => {
    render(<BentoGallery items={mockItems} />);
    expect(screen.getByAltText("Item 1")).toBeInTheDocument();
    expect(screen.getByAltText("Item 2")).toBeInTheDocument();
    expect(screen.getByAltText("Item 3")).toBeInTheDocument();
    expect(screen.getByAltText("Item 4")).toBeInTheDocument();
  });

  it("renders category filter buttons when categories are provided", () => {
    render(
      <BentoGallery
        items={mockItems}
        categories={["Atendimento", "Ambiente", "Detalhe"]}
      />,
    );
    expect(screen.getByRole("button", { name: "Todos" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Atendimento" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ambiente" }),
    ).toBeInTheDocument();
  });

  it("filters items by category when filter button is clicked", () => {
    render(
      <BentoGallery
        items={mockItems}
        categories={["Atendimento", "Ambiente", "Detalhe"]}
      />,
    );
    const atendimentoButton = screen.getByRole("button", {
      name: "Atendimento",
    });
    fireEvent.click(atendimentoButton);

    expect(screen.getByAltText("Item 1")).toBeInTheDocument();
    expect(screen.queryByAltText("Item 2")).not.toBeInTheDocument();
    expect(screen.getByAltText("Item 3")).toBeInTheDocument();
    expect(screen.queryByAltText("Item 4")).not.toBeInTheDocument();
  });

  it("shows all items again when 'Todos' filter is clicked", () => {
    render(
      <BentoGallery
        items={mockItems}
        categories={["Atendimento", "Ambiente", "Detalhe"]}
      />,
    );
    const atendimentoButton = screen.getByRole("button", {
      name: "Atendimento",
    });
    fireEvent.click(atendimentoButton);

    const todosButton = screen.getByRole("button", { name: "Todos" });
    fireEvent.click(todosButton);

    expect(screen.getByAltText("Item 1")).toBeInTheDocument();
    expect(screen.getByAltText("Item 2")).toBeInTheDocument();
    expect(screen.getByAltText("Item 3")).toBeInTheDocument();
    expect(screen.getByAltText("Item 4")).toBeInTheDocument();
  });

  it("opens lightbox when an item is clicked", () => {
    render(<BentoGallery items={mockItems} />);
    const item1Button = screen.getByLabelText("Abrir Item 1 em tela cheia");
    fireEvent.click(item1Button);
    expect(screen.getByTestId("lightbox")).toBeInTheDocument();
  });

  it("J-B11: usa bordas quadradas nas fotos, não arredondadas", () => {
    render(<BentoGallery items={mockItems} />);
    const image = screen.getByAltText("Item 1");
    const roundedContainer = image.closest('[class*="rounded"]');
    expect(roundedContainer).toBeNull();
  });

  it("supports full URLs for image sources", () => {
    const urlItems = [
      {
        src: "https://example.com/image1.jpg",
        alt: "URL Image 1",
        category: "Test",
      },
      {
        src: "https://example.com/image2.jpg",
        alt: "URL Image 2",
        category: "Test",
      },
    ];
    render(<BentoGallery items={urlItems} />);
    const img1 = screen.getByAltText("URL Image 1") as HTMLImageElement;
    expect(img1.src).toBe("https://example.com/image1.jpg");
  });
});
