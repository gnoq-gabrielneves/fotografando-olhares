-- Laudador queue with deadlines.
--
-- 1. Per-organization deadline (in days) for a patient to be reported.
-- 2. Patient reservation, so two laudadores don't report the same patient.
--    Reservations expire after 2 hours.
-- 3. Patient status is set by a trigger when a laudo is created. Laudadores
--    can't update `pacientes` under RLS, so the client-side update used to
--    silently do nothing for them.

alter table public.clinical_settings
  add column if not exists prazo_laudo_dias integer not null default 7
    check (prazo_laudo_dias between 1 and 365);

alter table public.pacientes
  add column if not exists laudo_reservado_por uuid references public.profiles(id) on delete set null,
  add column if not exists laudo_reservado_em timestamptz;

create index if not exists pacientes_fila_laudo_idx
  on public.pacientes(organization_id, status_operacional, created_at);

-- Who may report: laudador, admin and developer.
create or replace function public.current_user_can_report()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('laudador', 'admin', 'developer')
  )
$$;

-- Reserves one patient. With p_paciente_id null, takes the patient that has
-- waited longest and is free (or whose reservation expired). Returns the
-- reserved patient id, or null when the queue is empty or the patient is
-- reserved by someone else.
create or replace function public.reservar_paciente_para_laudo(
  p_organization_id uuid,
  p_paciente_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_paciente_id uuid;
begin
  if not public.current_user_can_report()
    or not public.current_user_can_access_organization(p_organization_id) then
    raise exception 'Sem permissão para reservar pacientes para laudo';
  end if;

  select p.id
  into v_paciente_id
  from public.pacientes p
  where p.organization_id = p_organization_id
    and p.status_operacional in ('cadastrado', 'imagem_capturada', 'aguardando_laudo')
    and (p_paciente_id is null or p.id = p_paciente_id)
    and (
      p.laudo_reservado_por is null
      or p.laudo_reservado_por = auth.uid()
      or p.laudo_reservado_em < now() - interval '2 hours'
    )
  order by
    (p.laudo_reservado_por = auth.uid()) desc nulls last,
    p.created_at asc
  limit 1
  for update skip locked;

  if v_paciente_id is null then
    return null;
  end if;

  update public.pacientes
  set laudo_reservado_por = auth.uid(),
      laudo_reservado_em = now()
  where id = v_paciente_id;

  return v_paciente_id;
end;
$$;

-- Releases the caller's own reservation (admins/developers can release any).
create or replace function public.liberar_reserva_laudo(p_paciente_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.pacientes p
  set laudo_reservado_por = null,
      laudo_reservado_em = null
  where p.id = p_paciente_id
    and public.current_user_can_access_organization(p.organization_id)
    and (
      p.laudo_reservado_por = auth.uid()
      or exists (
        select 1
        from public.profiles
        where id = auth.uid()
          and role in ('admin', 'developer')
      )
    );
end;
$$;

grant execute on function public.reservar_paciente_para_laudo(uuid, uuid) to authenticated;
grant execute on function public.liberar_reserva_laudo(uuid) to authenticated;

-- After a laudo is created: move the patient forward in the pipeline and
-- release the reservation.
create or replace function public.apply_laudo_to_paciente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.pacientes
  set status_operacional = case
        when new.conduta in ('encaminhar_eletivo', 'encaminhar_urgente')
          then 'encaminhado'
        else 'laudado'
      end,
      laudo_reservado_por = null,
      laudo_reservado_em = null
  where id = new.paciente_id;

  return new;
end;
$$;

drop trigger if exists apply_laudo_to_paciente on public.laudos;
create trigger apply_laudo_to_paciente
after insert on public.laudos
for each row execute function public.apply_laudo_to_paciente();
