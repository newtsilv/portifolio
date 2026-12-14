import {
  CELL_H,
  CELL_W,
  GRID_PAD_X,
  GRID_PAD_Y,
  dropCell,
  gridSizeFor,
  layoutIcons,
  nearestFreeCell,
} from "./iconGrid";

const size = { cols: 4, rows: 3 };

describe("layoutIcons", () => {
  it("preenche coluna a coluna quando nada foi salvo", () => {
    const cells = layoutIcons(["a", "b", "c", "d"], {}, size);
    expect(cells).toEqual({
      a: { col: 0, row: 0 },
      b: { col: 0, row: 1 },
      c: { col: 0, row: 2 },
      d: { col: 1, row: 0 },
    });
  });

  it("nunca coloca dois ícones na mesma célula, mesmo com dados salvos repetidos", () => {
    const cells = layoutIcons(
      ["a", "b"],
      { a: { col: 2, row: 1 }, b: { col: 2, row: 1 } },
      size,
    );
    expect(cells.a).toEqual({ col: 2, row: 1 });
    expect(cells.b).not.toEqual(cells.a);
  });

  it("ignora posições salvas que não cabem mais na grade", () => {
    const cells = layoutIcons(["a"], { a: { col: 9, row: 9 } }, size);
    expect(cells.a).toEqual({ col: 0, row: 0 });
  });
});

describe("dropCell", () => {
  const cells = { a: { col: 0, row: 0 }, b: { col: 1, row: 0 } };

  it("encaixa na célula mais próxima do ponto solto", () => {
    const left = GRID_PAD_X + 2 * CELL_W + 10;
    const top = GRID_PAD_Y + CELL_H - 20;
    expect(dropCell("a", left, top, cells, size)).toEqual({ col: 2, row: 1 });
  });

  it("solto em cima de outro ícone, vai para a célula livre mais próxima", () => {
    const left = GRID_PAD_X + CELL_W; // exatamente sobre "b"
    const result = dropCell("a", left, GRID_PAD_Y, cells, size);
    expect(result).not.toEqual(cells.b);
    expect(Math.abs(result.col - 1) + Math.abs(result.row)).toBe(1);
  });

  it("pode voltar para a própria célula", () => {
    expect(dropCell("a", GRID_PAD_X, GRID_PAD_Y, cells, size)).toEqual(cells.a);
  });

  it("solto fora da área, fica na borda da grade", () => {
    expect(dropCell("a", 5000, 5000, cells, size)).toEqual({ col: 3, row: 2 });
  });
});

describe("nearestFreeCell / gridSizeFor", () => {
  it("devolve null quando a grade está cheia", () => {
    const occupied = new Set(["0:0"]);
    expect(
      nearestFreeCell({ col: 0, row: 0 }, occupied, { cols: 1, rows: 1 }),
    ).toBeNull();
  });

  it("calcula quantas células cabem", () => {
    expect(
      gridSizeFor(GRID_PAD_X + CELL_W * 3 + 5, GRID_PAD_Y + CELL_H * 2),
    ).toEqual({
      cols: 3,
      rows: 2,
    });
  });
});
