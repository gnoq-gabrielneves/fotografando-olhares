import type { ClassificacaoRDOlho, CondutaLaudo, UserRole } from "@/shared/types";

/** O que o laudador procura na imagem para cada classe (classificação internacional, ICO). */
export const CLASSIFICACAO_DESCRICAO: Record<ClassificacaoRDOlho, string> = {
  sem_rd: "Nenhum sinal de retinopatia diabética.",
  rdnp_leve: "Apenas microaneurismas.",
  rdnp_moderada:
    "Mais que microaneurismas, mas sem critério de RDNP grave (hemorragias, exsudatos duros, manchas algodonosas).",
  rdnp_grave:
    "Regra 4-2-1, sem neovasos: hemorragias intrarretinianas nos 4 quadrantes, ensalsichamento venoso em 2, ou IRMA em 1.",
  rdp: "Neovascularização (disco ou retina) ou hemorragia vítrea/pré-retiniana.",
  nao_gradavel:
    "Imagem sem qualidade para avaliar. Não permite marcar edema macular.",
};

/**
 * Quando cada conduta é sugerida, na ordem em que o sistema testa
 * (mesma ordem de `sugerirConduta`).
 */
export const CONDUTA_QUANDO: Record<CondutaLaudo, string> = {
  encaminhar_urgente: "Algum olho com RD proliferativa.",
  encaminhar_eletivo: "Algum olho com RDNP grave, ou edema macular em qualquer olho.",
  repetir_exame: "Algum olho não gradável (e nenhum caso acima).",
  retorno_6_meses: "Pior olho com RDNP moderada.",
  retorno_12_meses: "Sem retinopatia ou RDNP leve nos dois olhos.",
};

export const ORDEM_CONDUTAS: CondutaLaudo[] = [
  "encaminhar_urgente",
  "encaminhar_eletivo",
  "repetir_exame",
  "retorno_6_meses",
  "retorno_12_meses",
];

export type PapelInfo = {
  role: UserRole;
  nome: string;
  pode: string[];
};

/** Espelha usePermissoes, o menu lateral e as regras do banco. */
export const PAPEIS: PapelInfo[] = [
  {
    role: "extensionista",
    nome: "Extensionista",
    pode: [
      "Cadastrar pacientes e editar os que cadastrou.",
      "Ver pacientes, laudos e relatórios.",
    ],
  },
  {
    role: "laudador",
    nome: "Laudador",
    pode: [
      "Usar a Fila de laudos e reservar pacientes.",
      "Criar e editar laudos e gerar o PDF.",
      "Ver pacientes e relatórios.",
    ],
  },
  {
    role: "admin",
    nome: "Administrador",
    pode: [
      "Tudo o que extensionista e laudador fazem, em qualquer paciente.",
      "Excluir pacientes e laudos e liberar reservas de outras pessoas.",
      "Exportar planilhas (fica registrado em Atividade).",
      "Gerenciar usuários, configurações (prazo para laudo, dados do laudo) e ver Atividade.",
    ],
  },
  {
    role: "developer",
    nome: "Desenvolvedor",
    pode: [
      "Tudo o que o administrador faz.",
      "Gerenciar organizações, licenças e módulos clínicos.",
    ],
  },
];
