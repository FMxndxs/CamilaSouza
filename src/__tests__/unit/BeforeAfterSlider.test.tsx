/**
 * Unit tests for BeforeAfterSlider component
 *
 * Tests slider functionality: keyboard interaction and accessibility.
 * Note: Pointer drag physics are difficult to test reliably in jsdom,
 * so we focus on keyboard interactions (ArrowLeft/ArrowRight) which are
 * more deterministic and equally important for accessibility.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";

describe("BeforeAfterSlider", () => {
  const mockProps = {
    imageBefore: "https://example.com/before.jpg",
    imageAfter: "https://example.com/after.jpg",
    alt: "Test comparison",
  };

  it("renders both images", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const images = screen.getAllByRole("img");
    expect(images.length).toBeGreaterThanOrEqual(2);
  });

  it("renders the slider handle button with proper accessibility attributes", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-valuemin", "0");
    expect(button).toHaveAttribute("aria-valuemax", "100");
    expect(button).toHaveAttribute("aria-valuenow");
  });

  it("initializes slider at 50% position", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");
    expect(button).toHaveAttribute("aria-valuenow", "50");
  });

  it("responds to ArrowRight key by increasing position", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");
    fireEvent.keyDown(button, { key: "ArrowRight" });

    const newValue = parseInt(button.getAttribute("aria-valuenow") || "0");
    expect(newValue).toBeGreaterThan(50);
  });

  it("responds to ArrowLeft key by decreasing position", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");

    // First move right
    fireEvent.keyDown(button, { key: "ArrowRight" });
    // Then move left
    fireEvent.keyDown(button, { key: "ArrowLeft" });

    const newValue = parseInt(button.getAttribute("aria-valuenow") || "0");
    expect(newValue).toBeLessThanOrEqual(55);
  });

  it("clamps position between 0 and 100", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");

    // Try to go past 100
    for (let i = 0; i < 30; i++) {
      fireEvent.keyDown(button, { key: "ArrowRight" });
    }

    let value = parseInt(button.getAttribute("aria-valuenow") || "0");
    expect(value).toBeLessThanOrEqual(100);

    // Try to go below 0
    for (let i = 0; i < 30; i++) {
      fireEvent.keyDown(button, { key: "ArrowLeft" });
    }

    value = parseInt(button.getAttribute("aria-valuenow") || "0");
    expect(value).toBeGreaterThanOrEqual(0);
  });

  it("renders caption when provided", () => {
    render(
      <BeforeAfterSlider {...mockProps} caption="Test caption text" />
    );

    expect(screen.getByText("Test caption text")).toBeInTheDocument();
  });

  it("renders session label when provided", () => {
    render(
      <BeforeAfterSlider {...mockProps} sessionLabel="1ª sessão" />
    );

    expect(screen.getByText("1ª sessão")).toBeInTheDocument();
  });

  it("renders both label badges (Antes and Depois)", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    expect(screen.getByText("Antes")).toBeInTheDocument();
    expect(screen.getByText("Depois")).toBeInTheDocument();
  });

  it("slider button is focusable and keyboard accessible", () => {
    render(<BeforeAfterSlider {...mockProps} />);

    const button = screen.getByRole("slider");
    expect(button).toHaveAttribute("tabIndex", "0");
  });
});
