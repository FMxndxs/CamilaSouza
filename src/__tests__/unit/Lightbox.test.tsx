import type { ComponentProps } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Lightbox from "@/components/ui/Lightbox";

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

const mockImages = [
  { src: "/img/test-1.jpg", alt: "Imagem 1" },
  { src: "/img/test-2.jpg", alt: "Imagem 2" },
  { src: "/img/test-3.jpg", alt: "Imagem 3" },
];

describe("Lightbox", () => {
  it("renders nothing when openIndex is null", () => {
    const { container } = render(
      <Lightbox
        images={mockImages}
        openIndex={null}
        onClose={jest.fn()}
        onNavigate={jest.fn()}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders the current image when openIndex is not null", () => {
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={jest.fn()}
        onNavigate={jest.fn()}
      />,
    );
    const img = screen.getByAltText("Imagem 1");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "/img/test-1.jpg");
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={onClose}
        onNavigate={jest.fn()}
      />,
    );
    const closeButton = screen.getByLabelText("Fechar");
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });

  it("navigates to previous image when left arrow is clicked", () => {
    const onNavigate = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={1}
        onClose={jest.fn()}
        onNavigate={onNavigate}
      />,
    );
    const prevButton = screen.getByLabelText("Imagem anterior");
    fireEvent.click(prevButton);
    expect(onNavigate).toHaveBeenCalledWith(0);
  });

  it("navigates to next image when right arrow is clicked", () => {
    const onNavigate = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={jest.fn()}
        onNavigate={onNavigate}
      />,
    );
    const nextButton = screen.getByLabelText("Próxima imagem");
    fireEvent.click(nextButton);
    expect(onNavigate).toHaveBeenCalledWith(1);
  });

  it("wraps around when navigating past the last image", () => {
    const onNavigate = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={2}
        onClose={jest.fn()}
        onNavigate={onNavigate}
      />,
    );
    const nextButton = screen.getByLabelText("Próxima imagem");
    fireEvent.click(nextButton);
    expect(onNavigate).toHaveBeenCalledWith(0);
  });

  it("displays image counter when multiple images", () => {
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={jest.fn()}
        onNavigate={jest.fn()}
      />,
    );
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  it("does not show navigation arrows when only one image", () => {
    render(
      <Lightbox
        images={[mockImages[0]]}
        openIndex={0}
        onClose={jest.fn()}
        onNavigate={jest.fn()}
      />,
    );
    expect(screen.queryByLabelText("Imagem anterior")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Próxima imagem")).not.toBeInTheDocument();
  });

  it("calls onClose when Escape key is pressed", () => {
    const onClose = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={onClose}
        onNavigate={jest.fn()}
      />,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("navigates on arrow key press", () => {
    const onNavigate = jest.fn();
    render(
      <Lightbox
        images={mockImages}
        openIndex={0}
        onClose={jest.fn()}
        onNavigate={onNavigate}
      />,
    );
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onNavigate).toHaveBeenCalledWith(1);
  });
});
