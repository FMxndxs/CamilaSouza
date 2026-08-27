import { seriesProgressLabel, futureSessionIdsInSeries } from "@/lib/booking/recurrence";

/**
 * K-B5 — na agenda, uma sessão que faz parte de uma série recorrente (K-B4)
 * mostra "sessão X/Y" e Camila pode cancelar de uma vez as sessões futuras
 * do cliente sem apagar o histórico das já realizadas. Contagem derivada dos
 * bookings já carregados — sem coluna extra no banco (ver K-B4 Notes).
 */

const GROUP = "grp-1";

const series = [
  { id: "b1", recurrence_group_id: GROUP, starts_at: "2026-09-01T12:00:00Z", status: "done" },
  { id: "b2", recurrence_group_id: GROUP, starts_at: "2026-09-08T12:00:00Z", status: "done" },
  { id: "b3", recurrence_group_id: GROUP, starts_at: "2026-09-15T12:00:00Z", status: "confirmed" },
  { id: "b4", recurrence_group_id: GROUP, starts_at: "2026-09-22T12:00:00Z", status: "confirmed" },
];
const standalone = { id: "b5", recurrence_group_id: null, starts_at: "2026-09-25T12:00:00Z", status: "confirmed" };

describe("seriesProgressLabel", () => {
  it("mostra a posição do booking dentro da série ordenada por data", () => {
    expect(seriesProgressLabel(series, series[2])).toBe("sessão 3/4");
  });

  it("não rotula um booking avulso (sem recurrence_group_id)", () => {
    expect(seriesProgressLabel([...series, standalone], standalone)).toBeNull();
  });
});

describe("futureSessionIdsInSeries", () => {
  it("cancelar restantes pega só as sessões futuras e ainda ativas do grupo", () => {
    const now = new Date("2026-09-10T00:00:00Z");
    const ids = futureSessionIdsInSeries(series, GROUP, now);
    expect(ids).toEqual(["b3", "b4"]);
  });

  it("não inclui uma sessão já cancelada nem sessões de outro grupo", () => {
    const now = new Date("2026-09-10T00:00:00Z");
    const withCancelled = [
      ...series,
      { id: "b6", recurrence_group_id: GROUP, starts_at: "2026-09-29T12:00:00Z", status: "cancelled" },
      { id: "b7", recurrence_group_id: "outro-grupo", starts_at: "2026-09-29T12:00:00Z", status: "confirmed" },
    ];
    const ids = futureSessionIdsInSeries(withCancelled, GROUP, now);
    expect(ids).toEqual(["b3", "b4"]);
  });
});
