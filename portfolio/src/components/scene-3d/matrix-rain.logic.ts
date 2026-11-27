export const MATRIX_GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF<>$#*+=";

export type MatrixGlyph = {
  x: number;
  y: number;
  z: number;
  speed: number;
  glyphIndex: number;
  brightness: number;
  column: number;
  baseX: number;
};

export type MatrixFieldOptions = {
  /** World-space width of the rain curtain. Portrait uses a tighter field. */
  fieldWidth?: number;
  fieldHeight?: number;
};

export function createMatrixGlyphs(
  count: number,
  random = Math.random,
  options: MatrixFieldOptions = {},
): MatrixGlyph[] {
  const fieldWidth = options.fieldWidth ?? 26;
  const fieldHeight = options.fieldHeight ?? 18;
  // Scale columns with the budget so low mobile counts stay dense, not sparse.
  const columns = Math.min(96, Math.max(16, Math.floor(count / 28)));
  const rows = Math.max(Math.ceil(count / columns), 1);
  return Array.from({ length: count }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const baseX = (column / Math.max(columns - 1, 1) - 0.5) * fieldWidth;
    return {
      x: baseX,
      baseX,
      y: 9 - row * (fieldHeight / rows) + random() * 0.4,
      z: -0.8 - (column % 5) * 0.35 - random() * 0.25,
      speed: random() * 0.55 + 0.25,
      glyphIndex: Math.floor(random() * MATRIX_GLYPHS.length),
      brightness: row === 0 ? 1 : random() * 0.4 + 0.2,
      column,
    };
  });
}

export function advanceMatrixGlyph(
  glyph: MatrixGlyph,
  delta: number,
  pointerWorld: { x: number; y: number },
  random = Math.random,
) {
  glyph.y -= glyph.speed * delta;

  // Spring back to the column, but leave room for a readable cursor push.
  glyph.x += (glyph.baseX - glyph.x) * Math.min(1, delta * 6);

  const dx = glyph.x - pointerWorld.x;
  const dy = glyph.y - pointerWorld.y;
  const distSq = dx * dx + dy * dy;
  const radius = 0.85;
  if (distSq < radius * radius && distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const falloff = (radius - dist) / radius;
    const force = falloff * 12 * delta;
    glyph.x += (dx / dist) * force;
    glyph.y += (dy / dist) * force * 0.3;
    glyph.brightness = Math.min(1, glyph.brightness + falloff * 0.45);
  }

  if (random() < delta * 5) {
    glyph.glyphIndex = Math.floor(random() * MATRIX_GLYPHS.length);
    if (random() < 0.1) glyph.brightness = 1;
  } else {
    glyph.brightness = Math.max(0.18, glyph.brightness - delta * 0.4);
  }

  if (glyph.y < -8.5) {
    glyph.y = 8.5;
    glyph.x = glyph.baseX;
    glyph.brightness = 1;
    glyph.speed = random() * 0.55 + 0.25;
  }
}

export function createGlyphAtlas(
  glyphs = MATRIX_GLYPHS,
  cellSize = 64,
): { canvas: HTMLCanvasElement; cellSize: number; count: number } {
  const canvas = document.createElement("canvas");
  canvas.width = cellSize * glyphs.length;
  canvas.height = cellSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { canvas, cellSize, count: glyphs.length };
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `700 ${Math.floor(cellSize * 0.7)}px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < glyphs.length; i += 1) {
    const ch = glyphs[i] ?? "";
    const cx = i * cellSize + cellSize / 2;
    const cy = cellSize / 2;
    ctx.fillStyle = "#f5d0fe";
    ctx.shadowColor = "#c026ff";
    ctx.shadowBlur = 14;
    ctx.fillText(ch, cx, cy);
  }

  return { canvas, cellSize, count: glyphs.length };
}
