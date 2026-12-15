export type ContagemItem = { name: string; value: number };

export type ContagemComPercentual = ContagemItem & { percentual: number };

/** Conta itens por chave e devolve do maior para o menor. Chaves vazias são ignoradas. */
export function countBy<T>(
  items: readonly T[],
  getKey: (item: T) => string | null | undefined,
): ContagemItem[] {
  const contagem = new Map<string, number>();

  for (const item of items) {
    const key = getKey(item);
    if (key) contagem.set(key, (contagem.get(key) ?? 0) + 1);
  }

  return [...contagem]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function percentOf(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export function withPercentual(items: ContagemItem[]): ContagemComPercentual[] {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return items.map((item) => ({ ...item, percentual: percentOf(item.value, total) }));
}

export type ContagemMensal = {
  /** `YYYY-MM` */
  mes: string;
  /** Ex.: "jan. de 26" */
  label: string;
  total: number;
};

function formatMesLabel(mes: string) {
  return new Date(`${mes}-01T12:00:00`).toLocaleDateString("pt-BR", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

/** Agrupa datas ISO por mês, em ordem cronológica. */
export function countByMonth(dates: readonly (string | null)[]): ContagemMensal[] {
  return countBy(dates, (date) => date?.substring(0, 7))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ name, value }) => ({ mes: name, label: formatMesLabel(name), total: value }));
}
