/*
 * Grade invisível dos ícones do desktop (sem React, para poder ser testada).
 * Cada ícone ocupa uma célula; dois ícones nunca dividem a mesma célula.
 */

export type Cell = { col: number; row: number };
export type GridSize = { cols: number; rows: number };

/** Tamanho de cada célula e margem da grade, em px. */
export const CELL_W = 104;
export const CELL_H = 112;
export const GRID_PAD_X = 20;
export const GRID_PAD_Y = 20;
/** Arranjo inicial: 3 ícones por coluna (deixa o canto de baixo livre). */
export const DEFAULT_ROWS_PER_COLUMN = 3;

export const cellKey = (cell: Cell) => `${cell.col}:${cell.row}`;

export function cellToPx(cell: Cell) {
  return {
    left: GRID_PAD_X + cell.col * CELL_W,
    top: GRID_PAD_Y + cell.row * CELL_H,
  };
}

/** Quantas células cabem na área do desktop (no mínimo 1x1). */
export function gridSizeFor(width: number, height: number): GridSize {
  return {
    cols: Math.max(1, Math.floor((width - GRID_PAD_X) / CELL_W)),
    rows: Math.max(1, Math.floor((height - GRID_PAD_Y) / CELL_H)),
  };
}

function inside(cell: Cell, size: GridSize) {
  return (
    cell.col >= 0 &&
    cell.row >= 0 &&
    cell.col < size.cols &&
    cell.row < size.rows
  );
}

/** Célula livre mais próxima de `target` (a própria, se estiver livre). */
export function nearestFreeCell(
  target: Cell,
  occupied: Set<string>,
  size: GridSize,
): Cell | null {
  const clamped = {
    col: Math.min(Math.max(target.col, 0), size.cols - 1),
    row: Math.min(Math.max(target.row, 0), size.rows - 1),
  };
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (let col = 0; col < size.cols; col++) {
    for (let row = 0; row < size.rows; row++) {
      const cell = { col, row };
      if (occupied.has(cellKey(cell))) continue;
      const distance = (col - clamped.col) ** 2 + (row - clamped.row) ** 2;
      if (distance < bestDistance) {
        best = cell;
        bestDistance = distance;
      }
    }
  }
  return best;
}

/** Célula mais próxima de um ponto (canto superior esquerdo do ícone, em px). */
export function pxToCell(left: number, top: number): Cell {
  return {
    col: Math.round((left - GRID_PAD_X) / CELL_W),
    row: Math.round((top - GRID_PAD_Y) / CELL_H),
  };
}

/**
 * Posição de todos os ícones: usa a célula salva quando ela cabe na grade e
 * está livre; os demais vão para a próxima célula livre, coluna a coluna,
 * com no máximo `rowsPerColumn` ícones por coluna.
 */
export function layoutIcons(
  ids: string[],
  saved: Record<string, Cell>,
  size: GridSize,
  rowsPerColumn = DEFAULT_ROWS_PER_COLUMN,
): Record<string, Cell> {
  const fillRows = Math.min(rowsPerColumn, size.rows);
  const result: Record<string, Cell> = {};
  const occupied = new Set<string>();

  for (const id of ids) {
    const cell = saved[id];
    if (cell && inside(cell, size) && !occupied.has(cellKey(cell))) {
      result[id] = cell;
      occupied.add(cellKey(cell));
    }
  }

  let next = 0;
  for (const id of ids) {
    if (result[id]) continue;
    // Ordem padrão: de cima para baixo, depois a próxima coluna.
    while (next < size.cols * fillRows) {
      const cell = { col: Math.floor(next / fillRows), row: next % fillRows };
      next++;
      if (!occupied.has(cellKey(cell))) {
        result[id] = cell;
        occupied.add(cellKey(cell));
        break;
      }
    }
    // Colunas iniciais cheias: qualquer célula livre; grade toda cheia
    // (tela minúscula): última célula.
    result[id] ??= nearestFreeCell({ col: 0, row: 0 }, occupied, size) ?? {
      col: size.cols - 1,
      row: size.rows - 1,
    };
    occupied.add(cellKey(result[id]!));
  }

  return result;
}

/** Onde o ícone `id` fica se for solto no ponto (left, top). */
export function dropCell(
  id: string,
  left: number,
  top: number,
  cells: Record<string, Cell>,
  size: GridSize,
): Cell {
  const occupied = new Set(
    Object.entries(cells)
      .filter(([other]) => other !== id)
      .map(([, cell]) => cellKey(cell)),
  );
  return nearestFreeCell(pxToCell(left, top), occupied, size) ?? cells[id]!;
}
