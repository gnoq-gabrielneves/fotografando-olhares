"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

type Options = {
  /** Altura estimada de uma linha antes da primeira medição real. */
  estimatedRowHeight: number;
  /** Altura reservada abaixo da lista (paginação, padding da página). */
  reservedBelow: number;
  /** Altura do cabeçalho da tabela, se houver. */
  headerHeight?: number;
  min?: number;
  max?: number;
};

/**
 * Calcula quantas linhas cabem na tela abaixo do container, para que a
 * lista paginada caiba no espaço visível sem rolagem. Mede a altura real
 * da primeira linha (`tbody tr`) quando ela existe e recalcula quando a
 * janela ou o conteúdo do container mudam de tamanho.
 */
export function useFitPageSize<T extends HTMLElement>({
  estimatedRowHeight,
  reservedBelow,
  headerHeight = 0,
  min = 5,
  max = 50,
}: Options): [RefObject<T | null>, number] {
  const containerRef = useRef<T>(null);
  const [pageSize, setPageSize] = useState(min);

  const recalcular = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const row = container.querySelector("tbody tr");
    const rowHeight = row?.getBoundingClientRect().height || estimatedRowHeight;
    const top = container.getBoundingClientRect().top + window.scrollY;
    const disponivel = window.innerHeight - top - headerHeight - reservedBelow;
    const cabem = Math.floor(disponivel / rowHeight);

    setPageSize(Math.min(max, Math.max(min, cabem)));
  }, [estimatedRowHeight, headerHeight, reservedBelow, min, max]);

  useEffect(() => {
    recalcular();

    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(recalcular);
    };

    window.addEventListener("resize", onResize);
    // As linhas só aparecem depois que os dados carregam: remede quando o
    // conteúdo muda de tamanho para trocar a altura estimada pela real.
    const observer = new ResizeObserver(onResize);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, [recalcular]);

  return [containerRef, pageSize];
}
