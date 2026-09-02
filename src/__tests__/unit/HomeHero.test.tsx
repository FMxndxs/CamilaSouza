import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

jest.mock("@/lib/supabase/queries", () => ({
  getTestimonials: jest.fn().mockResolvedValue([]),
  getActivePromotions: jest.fn().mockResolvedValue([]),
  getServices: jest.fn().mockResolvedValue([]),
}));

/**
 * Hero da Home — correção pós-J-B3: o layout anterior duplicava o hero em dois
 * blocos (mobile em tela cheia + desktop em painel 40/60 com fundo verde
 * sólido), criando uma quebra visual dura entre o painel de texto e o fundo
 * marrom da foto. Agora a foto preenche 100% da tela em todos os breakpoints,
 * com o texto sobreposto sobre um scrim — um único bloco, não dois.
 */
describe("Home hero", () => {
  it("renderiza o título e os CTAs uma única vez (sem bloco duplicado mobile/desktop)", async () => {
    render(await Home());

    expect(screen.getAllByRole("heading", { level: 1 }).length).toBe(1);
    expect(
      screen.getAllByRole("link", { name: /Agende sua experiência/i }).length
    ).toBe(1);
    expect(
      screen.getAllByRole("link", { name: /Conheça os serviços/i }).length
    ).toBe(1);
  });
});
