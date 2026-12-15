-- Laudo com conduta "repetir exame" (imagem não gradável) devolve o paciente
-- para a fila em vez de marcá-lo como laudado: alguém precisa refazer a
-- imagem e laudar de novo.
--
-- Aplicar com: supabase db query --linked -f <este arquivo>
-- (o projeto não tem histórico de migrations do CLI; não usar db push).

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
        when new.conduta = 'repetir_exame'
          then 'aguardando_laudo'
        else 'laudado'
      end,
      laudo_reservado_por = null,
      laudo_reservado_em = null
  where id = new.paciente_id;

  return new;
end;
$$;

-- Corrige quem já foi marcado como laudado por um laudo de repetir exame,
-- quando esse é o laudo mais recente do paciente.
update public.pacientes p
set status_operacional = 'aguardando_laudo'
from (
  select distinct on (paciente_id) paciente_id, conduta
  from public.laudos
  order by paciente_id, coalesce(data_laudo::timestamptz, created_at) desc, created_at desc
) ultimo
where ultimo.paciente_id = p.id
  and ultimo.conduta = 'repetir_exame'
  and p.status_operacional = 'laudado';
