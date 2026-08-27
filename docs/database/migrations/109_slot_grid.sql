  -- ============================================================
  -- 109_slot_grid.sql — Cycle K (K-B1)
  -- `availability_rules` deixa de ser uma janela fatiada pela duração do
  -- serviço e passa a ser uma grade: cada linha é um horário exato que
  -- Camila atende (ex.: terça 09:00, 11:00, 13:00, 15:00, 17:00).
  -- Executar no SQL Editor do Supabase APÓS 101..108.
  -- ============================================================

  -- ─── 1. Converter janelas existentes em uma linha por horário ────────
  -- Toda linha ainda "larga" (o seed original 09:00–18:00 de 101_camila_domain.sql)
  -- vira uma linha por hora cheia dentro da janela; a linha larga original é
  -- removida. Linhas que já são um único horário (largura = 1h, formato desde
  -- este ciclo em diante) não são tocadas — a expansão só roda uma vez.
  with wide_rules as (
    select id, weekday, start_time, end_time, is_active
    from availability_rules
    where end_time - start_time > interval '1 hour'
  ),
  expanded as (
    insert into availability_rules (weekday, start_time, end_time, is_active)
    select
      w.weekday,
      gs::time as start_time,
      (gs + interval '1 hour')::time as end_time,
      w.is_active
    from wide_rules w
    -- generate_series não tem overload para `time`; ancora numa data fixa
    -- arbitrária só para gerar os passos horários, descartada pelo ::time acima.
    cross join lateral generate_series(
      date '2000-01-01' + w.start_time,
      date '2000-01-01' + w.end_time - interval '1 hour',
      interval '1 hour'
    ) as gs
    returning 1
  )
  delete from availability_rules where id in (select id from wide_rules);

  -- ─── 2. RPC: slot = âncora direta de `start_time`, sem fatiar janela ──
  create or replace function get_available_slots(
    p_service_id uuid,
    p_from timestamptz,
    p_to   timestamptz
  )
  returns table (slot_start timestamptz, slot_end timestamptz)
  language plpgsql
  security definer
  set search_path = public
  as $$
  declare
    v_duration int;
    v_step interval;
  begin
    select duration_min into v_duration from services where id = p_service_id and is_active = true;
    if v_duration is null then return; end if;
    v_step := make_interval(mins => v_duration);

    return query
    with days as (
      select generate_series(date_trunc('day', p_from), date_trunc('day', p_to), interval '1 day') as day
    ),
    candidate_slots as (
      select
        d.day + r.start_time as slot_start,
        d.day + r.start_time + v_step as slot_end
      from days d
      join availability_rules r
        on r.is_active and r.weekday = extract(dow from d.day)::int
    )
    select c.slot_start, c.slot_end
    from candidate_slots c
    where c.slot_start >= greatest(p_from, now())
      and c.slot_end <= p_to
      -- não conflita com folgas
      and not exists (
        select 1 from time_off t
        where tstzrange(t.starts_at, t.ends_at) && tstzrange(c.slot_start, c.slot_end)
      )
      -- não conflita com bookings ativos (confirmado ou pending não expirado)
      and not exists (
        select 1 from bookings b
        where (b.status in ('confirmed','done')
              or (b.status = 'pending_confirmation' and b.hold_expires_at > now()))
          and tstzrange(b.starts_at, b.ends_at) && tstzrange(c.slot_start, c.slot_end)
      )
    order by c.slot_start;
  end;
  $$;

  grant execute on function get_available_slots(uuid, timestamptz, timestamptz) to anon, authenticated;
