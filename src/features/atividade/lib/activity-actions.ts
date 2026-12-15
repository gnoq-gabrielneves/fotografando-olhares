import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Download,
  FileMinus,
  FilePlus,
  FileText,
  Pencil,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  ACTIVITY_ACTIONS,
  type ActivityAction,
} from "@/shared/lib/activity/activity-log";

export type ActivityActionConfig = {
  icon: LucideIcon;
  label: string;
  color: string;
  bg: string;
  border: string;
  text: string;
};

type ActivityTone = Omit<ActivityActionConfig, "icon" | "label">;

const TONES = {
  slate: {
    color: "text-slate-500",
    bg: "bg-slate-100",
    border: "border-slate-200",
    text: "text-slate-600",
  },
  cyan: {
    color: "text-cyan-700",
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    text: "text-cyan-700",
  },
  red: {
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
  },
  violet: {
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
  },
  emerald: {
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  blue: {
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
  },
} satisfies Record<string, ActivityTone>;

export const activityActionFallback: ActivityActionConfig = {
  icon: Activity,
  label: "Ação",
  ...TONES.slate,
};

export const activityActionConfig: Record<ActivityAction, ActivityActionConfig> =
  {
    paciente_criado: { icon: UserPlus, label: "Paciente cadastrado", ...TONES.cyan },
    paciente_editado: { icon: Pencil, label: "Paciente editado", ...TONES.slate },
    paciente_excluido: { icon: Trash2, label: "Paciente excluído", ...TONES.red },
    laudo_criado: { icon: FilePlus, label: "Laudo emitido", ...TONES.violet },
    laudo_editado: { icon: Pencil, label: "Laudo editado", ...TONES.violet },
    documento_criado: { icon: FileText, label: "Documento emitido", ...TONES.blue },
    documento_excluido: { icon: FileMinus, label: "Documento excluído", ...TONES.red },
    usuario_criado: { icon: UserPlus, label: "Usuário criado", ...TONES.emerald },
    pacientes_exportados: { icon: Download, label: "Pacientes exportados", ...TONES.red },
    laudos_exportados: { icon: Download, label: "Laudos exportados", ...TONES.red },
  };

export const ACTIVITY_FILTER_ALL = "todos";

export const ACTIVITY_ACTION_OPTIONS = [
  { value: ACTIVITY_FILTER_ALL, label: "Todas as ações" },
  ...ACTIVITY_ACTIONS.map((action) => ({
    value: action,
    label: activityActionConfig[action].label,
  })),
];

function isActivityAction(action: string): action is ActivityAction {
  return (ACTIVITY_ACTIONS as readonly string[]).includes(action);
}

export function getActivityActionConfig(action: string) {
  return isActivityAction(action)
    ? activityActionConfig[action]
    : activityActionFallback;
}
