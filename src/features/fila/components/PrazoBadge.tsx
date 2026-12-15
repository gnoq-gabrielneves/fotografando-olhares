import { formatDateTimeToBrazilian } from "@/shared/lib/format/date";
import { cn } from "@/shared/lib/utils";
import {
  descreverPrazo,
  situacaoPrazoBadge,
  type PrazoLaudo,
} from "../lib/prazo-laudo";

export function PrazoBadge({ prazo }: { prazo: PrazoLaudo }) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md border px-2 py-1 text-xs font-medium",
        situacaoPrazoBadge[prazo.situacao],
      )}
      title={`Prazo: ${formatDateTimeToBrazilian(prazo.venceEm.toISOString())}`}
    >
      {descreverPrazo(prazo)}
    </span>
  );
}
