"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type RefObject,
} from "react";
import {
  CELL_H,
  CELL_W,
  cellToPx,
  dropCell,
  gridSizeFor,
  layoutIcons,
  type Cell,
  type GridSize,
} from "./iconGrid";
import { FREE_WINDOWS_QUERY, useMediaQuery } from "./useMediaQuery";

const STORAGE_KEY = "newt-os:icon-cells";

function readSaved(): Record<string, Cell> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeSaved(cells: Record<string, Cell>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cells));
  } catch {
    // Sem localStorage (modo privado etc.): só não lembra as posições.
  }
}

type Point = { left: number; top: number };

/**
 * Posições dos ícones do desktop numa grade. No computador os ícones podem
 * ser arrastados (a grade aparece enquanto arrasta); ao soltar, encaixam
 * na célula livre mais próxima e a
 * posição fica salva no navegador. Em telas menores, `enabled` é false e os
 * ícones voltam para o layout normal.
 */
export function useIconGrid(
  ids: string[],
  areaRef: RefObject<HTMLElement | null>,
) {
  const enabled = useMediaQuery(FREE_WINDOWS_QUERY);
  const [size, setSize] = useState<GridSize>({ cols: 1, rows: 6 });
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [saved, setSaved] = useState<Record<string, Cell>>({});
  /** Célula onde o ícone arrastado vai encaixar (mostra um contorno). */
  const [target, setTarget] = useState<Cell | null>(null);

  useEffect(() => setSaved(readSaved()), []);

  // Quantas células cabem na área (recalcula ao redimensionar a janela).
  useEffect(() => {
    const element = areaRef.current;
    if (!element) return;
    const update = () => {
      setSize(gridSizeFor(element.clientWidth, element.clientHeight));
      setArea({ width: element.clientWidth, height: element.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [areaRef]);

  const cells = useMemo(
    () => layoutIcons(ids, saved, size),
    // `ids` costuma ser um array novo a cada render: compara pelo conteúdo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ids.join("|"), saved, size],
  );

  const positionOf = useCallback(
    (id: string): Point | undefined =>
      enabled && cells[id] ? cellToPx(cells[id]) : undefined,
    [enabled, cells],
  );

  const onDragMove = useCallback(
    (id: string, point: Point) => {
      const cell = dropCell(id, point.left, point.top, cells, size);
      setTarget((old) =>
        old && old.col === cell.col && old.row === cell.row ? old : cell,
      );
    },
    [cells, size],
  );

  const onDrop = useCallback(
    (id: string, point: Point): Point => {
      const cell = dropCell(id, point.left, point.top, cells, size);
      const next = { ...cells, [id]: cell };
      setSaved(next);
      setTarget(null);
      writeSaved(next);
      return cellToPx(cell);
    },
    [cells, size],
  );

  // Enquanto arrasta, mostra todas as células da grade (os "lugares").
  const slots = useMemo(() => {
    if (!enabled || !target) return [];
    const all: Point[] = [];
    for (let col = 0; col < size.cols; col++)
      for (let row = 0; row < size.rows; row++)
        all.push(cellToPx({ col, row }));
    return all;
  }, [enabled, target !== null, size]); // eslint-disable-line react-hooks/exhaustive-deps

  // Até onde dá para arrastar (em px, a partir do canto da área). Números
  // em vez de um elemento: assim o Framer Motion não reposiciona o ícone
  // sozinho quando mede o layout.
  const bounds = useMemo(
    () => ({
      left: 0,
      top: 0,
      right: Math.max(area.width - CELL_W, 0),
      bottom: Math.max(area.height - CELL_H, 0),
    }),
    [area.width, area.height],
  );

  return {
    enabled,
    positionOf,
    bounds,
    slots,
    target: enabled && target ? cellToPx(target) : null,
    onDragMove,
    onDrop,
  };
}
