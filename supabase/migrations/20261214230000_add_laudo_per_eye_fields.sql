-- Structured ophthalmology report per eye.
--
-- Adds diabetic retinopathy grading (International Clinical DR scale),
-- macular edema per eye, a follow-up conduct and the follow-up due date.
-- All columns are nullable so legacy reports keep working; `resultado_rd`
-- stays as the report summary used by dashboards and reports.

alter table public.laudos
  add column if not exists classificacao_od text
    check (
      classificacao_od in (
        'sem_rd',
        'rdnp_leve',
        'rdnp_moderada',
        'rdnp_grave',
        'rdp',
        'nao_gradavel'
      )
    ),
  add column if not exists classificacao_oe text
    check (
      classificacao_oe in (
        'sem_rd',
        'rdnp_leve',
        'rdnp_moderada',
        'rdnp_grave',
        'rdp',
        'nao_gradavel'
      )
    ),
  add column if not exists edema_macular_od boolean,
  add column if not exists edema_macular_oe boolean,
  add column if not exists conduta text
    check (
      conduta in (
        'retorno_12_meses',
        'retorno_6_meses',
        'encaminhar_eletivo',
        'encaminhar_urgente',
        'repetir_exame'
      )
    ),
  add column if not exists retorno_em date;

create index if not exists laudos_organization_retorno_em_idx
  on public.laudos(organization_id, retorno_em);
