import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import DisponibilidadePage from "@/app/admin/disponibilidade/page";

/**
 * Camila atende de duas em duas horas, com grades diferentes por dia da
 * semana (ex.: terça 09/11/13/15/17, quarta 08/10/12/14/16). O formulário de
 * janela (início/fim) não permite pular horários no meio do dia — K-B2
 * troca por uma grade de checkboxes por dia da semana, mais um horário
 * livre para qualquer hora fora da grade. Ver K-B1 para a RPC que passou a
 * tratar cada linha de `availability_rules` como um horário exato.
 */

const getAvailabilityRules = jest.fn();
const setWeekdaySlots = jest.fn();
const getTimeOff = jest.fn();
const createTimeOff = jest.fn();
const deleteTimeOff = jest.fn();

jest.mock("@/lib/admin/actions", () => ({
  getAvailabilityRules: (...args: unknown[]) => getAvailabilityRules(...args),
  setWeekdaySlots: (...args: unknown[]) => setWeekdaySlots(...args),
  getTimeOff: (...args: unknown[]) => getTimeOff(...args),
  createTimeOff: (...args: unknown[]) => createTimeOff(...args),
  deleteTimeOff: (...args: unknown[]) => deleteTimeOff(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getTimeOff.mockResolvedValue({ data: [], error: null });
  setWeekdaySlots.mockResolvedValue({ error: null });
});

describe("DisponibilidadePage — grade de horários por dia da semana", () => {
  it("marca um horário da grade de terça e salva a lista atualizada", async () => {
    getAvailabilityRules.mockResolvedValue({
      data: [
        { id: "r1", weekday: 2, start_time: "09:00", end_time: "10:00", is_active: true },
        { id: "r2", weekday: 2, start_time: "11:00", end_time: "12:00", is_active: true },
      ],
      error: null,
    });
    render(<DisponibilidadePage />);

    await waitFor(() => expect(getAvailabilityRules).toHaveBeenCalled());

    // grade de terça: 09:00 e 11:00 já marcados; marcar 13:00
    const tuesday13 = await screen.findByRole("checkbox", { name: "Terça 13:00" });
    fireEvent.click(tuesday13);

    await waitFor(() =>
      expect(setWeekdaySlots).toHaveBeenCalledWith(2, ["09:00", "11:00", "13:00"])
    );
  });

  it("desmarcar um horário remove só ele da grade daquele dia", async () => {
    getAvailabilityRules.mockResolvedValue({
      data: [
        { id: "r1", weekday: 3, start_time: "08:00", end_time: "09:00", is_active: true },
        { id: "r2", weekday: 3, start_time: "10:00", end_time: "11:00", is_active: true },
      ],
      error: null,
    });
    render(<DisponibilidadePage />);
    await waitFor(() => expect(getAvailabilityRules).toHaveBeenCalled());

    const wednesday8 = await screen.findByRole("checkbox", { name: "Quarta 08:00" });
    fireEvent.click(wednesday8);

    await waitFor(() => expect(setWeekdaySlots).toHaveBeenCalledWith(3, ["10:00"]));
  });

  it("adiciona um horário livre fora da grade cheia, mantendo a lista ordenada", async () => {
    getAvailabilityRules.mockResolvedValue({
      data: [{ id: "r1", weekday: 1, start_time: "09:00", end_time: "10:00", is_active: true }],
      error: null,
    });
    render(<DisponibilidadePage />);
    await waitFor(() => expect(getAvailabilityRules).toHaveBeenCalled());

    const freeInput = await screen.findByLabelText("Horário livre (Segunda)");
    fireEvent.change(freeInput, { target: { value: "07:30" } });
    const dayCard = freeInput.closest("div.bg-white") as HTMLElement;
    fireEvent.click(within(dayCard).getByRole("button", { name: /adicionar horário livre/i }));

    await waitFor(() =>
      expect(setWeekdaySlots).toHaveBeenCalledWith(1, ["07:30", "09:00"])
    );
  });

  it("não mostra como marcado um horário desativado (is_active=false)", async () => {
    getAvailabilityRules.mockResolvedValue({
      data: [{ id: "r1", weekday: 2, start_time: "09:00", end_time: "10:00", is_active: false }],
      error: null,
    });
    render(<DisponibilidadePage />);
    await waitFor(() => expect(getAvailabilityRules).toHaveBeenCalled());

    const tuesday9 = await screen.findByRole("checkbox", { name: "Terça 09:00" });
    expect(tuesday9).not.toBeChecked();
  });

  it("marcar dois horários em sequência rápida (antes do primeiro salvar resolver) não perde o primeiro clique", async () => {
    getAvailabilityRules.mockResolvedValue({
      data: [{ id: "r1", weekday: 2, start_time: "09:00", end_time: "10:00", is_active: true }],
      error: null,
    });
    // simula round-trip lento: nada resolve até chamarmos resolveSave()
    let resolveSave: (() => void) | undefined;
    setWeekdaySlots.mockImplementation(
      () => new Promise((resolve) => { resolveSave = () => resolve({ error: null }); })
    );
    render(<DisponibilidadePage />);
    await waitFor(() => expect(getAvailabilityRules).toHaveBeenCalled());

    fireEvent.click(await screen.findByRole("checkbox", { name: "Terça 11:00" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Terça 13:00" }));
    resolveSave?.();

    await waitFor(() =>
      expect(setWeekdaySlots).toHaveBeenLastCalledWith(2, ["09:00", "11:00", "13:00"])
    );
  });
});
