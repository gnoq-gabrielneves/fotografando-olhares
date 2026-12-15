/**
 * Dados institucionais da política de privacidade.
 *
 * Os campos marcados como "A definir" dependem da definição formal do
 * controlador (a instituição que decide para que os dados são usados) e do
 * encarregado (DPO). Troque aqui quando estiverem confirmados; o texto da
 * página usa estes valores.
 */
export const PRIVACY_CONFIG = {
  /** Data da última revisão, em texto (dd/mm/aaaa). */
  ultimaAtualizacao: "15/12/2026",
  controlador: {
    nome: "Sociedade Mineira de Cultura, mantenedora da Pontifícia Universidade Católica de Minas Gerais (PUC Minas)",
    cnpj: "17.178.195/0014-81",
  },
  operador: {
    nome: "GNOQ – Global Node of Quantum (Gabriel Neves Oliveira Quintão e Cia Ltda)",
    cnpj: "57.738.857/0001-20",
  },
  encarregado: {
    nome: "Tripla Data Privacy, encarregada de proteção de dados da PUC Minas",
    email: "dpo@pucminas.br",
  },
  /** Tempo de guarda dos registros clínicos. */
  retencao:
    "pelo prazo mínimo de 20 anos a partir do último registro, conforme a Lei 13.787/2018 para prontuários",
  /** Base legal usada para tratar os dados de saúde. */
  baseLegal:
    "A definir com a instituição controladora (por exemplo, tutela da saúde, art. 11, II, f, ou consentimento do titular, art. 11, I)",
} as const;

export const PRIVACY_PENDING_TEXT = "A definir";
