import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";

jest.mock("motion/react", () => ({
  motion: {
    div: ({ children, ...props }: ComponentProps<"div">) => (
      <div {...props}>{children}</div>
    ),
  },
  useInView: () => true,
  useReducedMotion: () => true,
}));

describe("MotionPrimitives", () => {
  it("LayerReveal renders children when reduced motion is preferred", () => {
    render(
      <LayerReveal>
        <p>conteúdo revelado</p>
      </LayerReveal>,
    );
    expect(screen.getByText("conteúdo revelado")).toBeInTheDocument();
  });

  it("StaggerGroup renders every child when reduced motion is preferred", () => {
    render(
      <StaggerGroup>
        {[<p key="1">um</p>, <p key="2">dois</p>]}
      </StaggerGroup>,
    );
    expect(screen.getByText("um")).toBeInTheDocument();
    expect(screen.getByText("dois")).toBeInTheDocument();
  });
});
