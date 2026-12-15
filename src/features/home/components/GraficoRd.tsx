"use client";

import { ChartCard, ChartLoading } from "@/shared/components/charts/ChartCard";
import { chartTooltipStyle } from "@/shared/lib/charts/styles";
import { queryKeys } from "@/shared/lib/query/keys";
import { getResultadoChartColor } from "@/shared/lib/utils/resultado-badge";
import { useQuery } from "@tanstack/react-query";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { getDistribuicaoResultados } from "@/shared/services/indicadores.services";

/** Nomes curtos para caber na legenda do card; o nome completo fica no tooltip. */
const rotuloCurto: Record<string, string> = {
  "Exame de retinografia normal": "Normal",
  "Retinopatia diabética não proliferativa": "RD não proliferativa",
  "Retinopatia diabética proliferativa": "RD proliferativa",
  "Retinopatia hipertensiva": "Retinopatia hipertensiva",
  "Outras alterações": "Outras alterações",
  "Qualidade da imagem ruim": "Imagem ruim",
};

const ALTURA_GRAFICO = 176;

export function GraficoRD() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.home.distribuicaoRD,
    queryFn: getDistribuicaoResultados,
  });

  const total = data?.reduce((sum, item) => sum + item.value, 0) ?? 0;

  return (
    <ChartCard title="Resultados dos laudos" className="h-full">
      {isLoading ? (
        <ChartLoading />
      ) : !data?.length ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-500">
          Nenhum laudo emitido
        </div>
      ) : (
        <div className="space-y-5">
          <div className="relative" style={{ height: ALTURA_GRAFICO }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="68%"
                  outerRadius="100%"
                  paddingAngle={2}
                  startAngle={90}
                  endAngle={-270}
                  isAnimationActive={false}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.name}
                      fill={getResultadoChartColor(item.name)}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value, name) => [
                    `${value} laudo${Number(value) === 1 ? "" : "s"}`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-slate-800">
                {total}
              </span>
              <span className="text-xs text-slate-500">
                laudo{total === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <ul className="space-y-2">
            {data.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-2 text-sm"
                title={item.name}
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getResultadoChartColor(item.name) }}
                />
                <span className="min-w-0 flex-1 truncate text-slate-600">
                  {rotuloCurto[item.name] ?? item.name}
                </span>
                <span className="font-medium tabular-nums text-slate-800">
                  {item.value}
                </span>
                <span className="w-10 text-right tabular-nums text-xs text-slate-500">
                  {item.percentual}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  );
}
