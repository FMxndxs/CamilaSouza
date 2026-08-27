import { suggestWeeklySessions } from "@/lib/booking/weeklySuggestions";

/**
 * K-B6 — o padrão semanal (dia da semana + horário) virou só um atalho pra
 * preencher a lista de sessões da série; o servidor não sabe mais disso (ver
 * createRecurringBookings). Esta função só sugere as datas — a tela deixa
 * Camila editar cada uma antes de criar.
 */

describe("suggestWeeklySessions", () => {
  it("sugere 10 terças consecutivas às 09:00 a partir de uma terça", () => {
    const sessions = suggestWeeklySessions(2, "09:00", "2026-09-01", 10);

    expect(sessions).toHaveLength(10);
    sessions.forEach((s) => expect(s.time).toBe("09:00"));

    const days = sessions.map((s) => new Date(`${s.date}T00:00:00Z`).getUTCDay());
    days.forEach((d) => expect(d).toBe(2));

    for (let i = 1; i < sessions.length; i++) {
      const diff =
        (new Date(sessions[i].date).getTime() - new Date(sessions[i - 1].date).getTime()) /
        86400000;
      expect(diff).toBe(7);
    }
  });

  it("alinha a primeira data pro próximo dia da semana pedido quando startDate não bate", () => {
    // 2026-09-01 é terça; pedir quarta (3) deve começar em 2026-09-02
    const sessions = suggestWeeklySessions(3, "08:00", "2026-09-01", 1);
    expect(sessions[0].date).toBe("2026-09-02");
  });
});
