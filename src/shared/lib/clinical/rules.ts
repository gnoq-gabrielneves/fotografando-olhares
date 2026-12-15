import type { LucideIcon } from "lucide-react";
import {
  AlarmClock,
  CalendarClock,
  Calculator,
  CheckCircle2,
  ClipboardList,
  FileText,
  ListChecks,
  ListOrdered,
} from "lucide-react";
import type { PacienteStatusOperacional, ResultadoRD } from "@/shared/types";

export const RD_POSITIVE_RESULTS = [
  "Retinopatia diabética não proliferativa",
  "Retinopatia diabética proliferativa",
] as const satisfies readonly ResultadoRD[];

/** Valor do filtro de pacientes que junta todos os resultados com RD. */
export const RESULTADO_FILTRO_COM_RD = "com_rd";

export const ACTIVE_PENDING_PATIENT_STATUSES = [
  "cadastrado",
  "imagem_capturada",
  "aguardando_laudo",
  "encaminhado",
] as const satisfies readonly PacienteStatusOperacional[];

/** Status em que o paciente ainda espera o primeiro laudo (fila do laudador). */
export const AWAITING_LAUDO_STATUSES = [
  "cadastrado",
  "imagem_capturada",
  "aguardando_laudo",
] as const satisfies readonly PacienteStatusOperacional[];

/** Prazo padrão entre cadastro e laudo quando a organização não configurou. */
export const PRAZO_LAUDO_DIAS_PADRAO = 7;

export function isActivePendingPatientStatus(
  status: PacienteStatusOperacional,
) {
  return (ACTIVE_PENDING_PATIENT_STATUSES as readonly PacienteStatusOperacional[])
    .includes(status);
}

export type TrainingWorkflow = {
  title: string;
  icon: LucideIcon;
  items: string[];
};

export type TrainingFormula = {
  name: string;
  icon: LucideIcon;
  value: string;
};

export const PATIENT_STATUS_DESCRIPTIONS: Record<
  PacienteStatusOperacional,
  string
> = {
  cadastrado:
    "Paciente cadastrado e ainda sem laudo. Já entra na Fila de laudos. É o status inicial de todo cadastro.",
  imagem_capturada:
    "Retinografia feita, laudo ainda pendente. Continua na Fila de laudos. Marcado à mão na edição do paciente.",
  aguardando_laudo:
    "Pendente de avaliação pelo laudador; está na Fila de laudos. Também é para onde volta o paciente cujo laudo pediu para repetir o exame.",
  laudado:
    "Recebeu laudo com conduta de novo exame em 12 ou 6 meses. Aplicado automaticamente ao salvar o laudo; sai da fila.",
  encaminhado:
    "Laudo com conduta de encaminhamento ao oftalmologista (eletivo ou urgente). Aplicado automaticamente ao salvar o laudo; sai da fila.",
  resolvido:
    "Caso concluído, sem pendências no projeto. Marcado à mão na edição do paciente, por exemplo depois que o encaminhamento foi atendido.",
};

export const TRAINING_WORKFLOWS: TrainingWorkflow[] = [
  {
    title: "Cadastro e triagem",
    icon: ClipboardList,
    items: [
      "Em Pacientes › Novo paciente, nome e sexo são obrigatórios. Preencha também nascimento, CPF/CNS, local e os dados clínicos (tempo de DM e HAS, insulina, acuidade visual), que o laudador usa.",
      "O paciente entra como Cadastrado e já aparece na Fila de laudos.",
      "O extensionista edita só os pacientes que ele cadastrou; administradores editam todos.",
    ],
  },
  {
    title: "Fila de laudos",
    icon: ListOrdered,
    items: [
      "Disponível para laudadores e administradores. Lista quem espera laudo, do cadastro mais antigo para o mais novo.",
      "\"Próximo paciente\" reserva o paciente livre mais antigo por 2 horas e abre o laudo. \"Laudar\" faz o mesmo para um paciente escolhido.",
      "Paciente reservado por outra pessoa aparece com cadeado e o nome de quem reservou. \"Continuar\" retoma uma reserva sua; o cadeado aberto libera a reserva.",
      "O prazo para laudo conta a partir do cadastro (padrão de 7 dias, ajustável em Configurações). Quem passa do prazo aparece como atrasado na fila e no alerta da home.",
    ],
  },
  {
    title: "Emissão de laudo",
    icon: FileText,
    items: [
      "Classifique cada olho (OD e OE) e marque edema macular quando houver. Veja a aba Classificação e conduta.",
      "O sistema sugere resultado resumido, conduta e data de retorno pelo pior olho. Troque o resultado se houver retinopatia hipertensiva ou outra alteração.",
      "Ao salvar, o paciente vai para Laudado, Encaminhado (conduta de encaminhamento) ou volta para Aguardando laudo (repetir exame).",
      "O botão PDF no histórico de laudos do paciente imprime ou salva o laudo.",
    ],
  },
  {
    title: "Acompanhamento",
    icon: ListChecks,
    items: [
      "Em Pacientes, filtre por status, resultado, local e período para achar pendências.",
      "Depois que o encaminhamento for atendido, marque o paciente como Resolvido na edição.",
      "Relatórios mostram a esteira, os resultados e o tempo médio até o laudo.",
      "Só administradores exportam planilhas, e cada exportação fica registrada em Atividade.",
    ],
  },
];

export const TRAINING_FORMULAS: TrainingFormula[] = [
  {
    name: "Total de pacientes",
    icon: Calculator,
    value: "Contagem de pacientes cadastrados na organização atual.",
  },
  {
    name: "Laudos emitidos",
    icon: Calculator,
    value:
      "Contagem de laudos da organização atual. Um paciente pode ter mais de um laudo.",
  },
  {
    name: "Pendentes de laudo",
    icon: Calculator,
    value:
      "Na home e em Relatórios: pacientes sem nenhum laudo registrado. Na Fila de laudos: pacientes em Cadastrado, Imagem capturada ou Aguardando laudo. Os dois números podem diferir.",
  },
  {
    name: "Atrasados na fila",
    icon: AlarmClock,
    value:
      "Pacientes da fila cadastrados há mais dias que o prazo para laudo definido em Configurações.",
  },
  {
    name: "Casos com RD",
    icon: CheckCircle2,
    value:
      "Laudos com resultado Retinopatia diabética não proliferativa ou proliferativa. Conta laudos, não pacientes.",
  },
  {
    name: "Data de retorno sugerida",
    icon: CalendarClock,
    value:
      "Data do laudo somada ao prazo da conduta: 12 ou 6 meses para novo exame, 3 meses para encaminhamento eletivo, 1 mês para urgente ou para repetir o exame.",
  },
  {
    name: "Tempo médio até laudo",
    icon: Calculator,
    value:
      "Média de dias entre o cadastro do paciente e o primeiro laudo registrado.",
  },
  {
    name: "Percentuais dos gráficos",
    icon: Calculator,
    value:
      "Valor da categoria dividido pelo total do recorte, arredondado para número inteiro.",
  },
];
