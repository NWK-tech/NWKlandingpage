/** Malha de meio-tom, com a mesma gramática da hero. */
export interface Dot {
  x: number;
  y: number;
  r: number;
}

const LEVELS = [0, 0.26, 0.52, 0.78, 1] as const;

export const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

/** Pinta em preto/cinza sobre branco e amostra os pontos. */
export function sampleDots(
  width: number,
  height: number,
  step: number,
  rowStep: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): Dot[] {
  const sheet = document.createElement("canvas");
  sheet.width = Math.max(1, Math.round(width));
  sheet.height = Math.max(1, Math.round(height));
  const ctx = sheet.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  paint(ctx);
  const data = ctx.getImageData(0, 0, sheet.width, sheet.height).data;

  const dots: Dot[] = [];
  for (let x = step / 2; x < sheet.width; x += step) {
    for (let y = rowStep / 2; y < sheet.height; y += rowStep) {
      const lum = (data[(Math.floor(y) * sheet.width + Math.floor(x)) * 4] ?? 255) / 255;
      const v = clamp((1 - lum) * 1.25);
      let level = 0;
      for (const candidate of LEVELS) if (v >= candidate - 0.13) level = candidate;
      if (level) dots.push({ x, y, r: step * 0.46 * (level === 0.26 ? 0.38 : level) });
    }
  }
  return dots;
}

/** Ajusta o canvas (com sangria para os pontos virem de fora) e devolve o contexto. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  bleedX: number,
  bleedY: number,
) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  Object.assign(canvas.style, {
    left: `${-bleedX}px`,
    top: `${-bleedY}px`,
    width: `${width + bleedX * 2}px`,
    height: `${height + bleedY * 2}px`,
  });
  canvas.width = Math.round((width + bleedX * 2) * dpr);
  canvas.height = Math.round((height + bleedY * 2) * dpr);
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, bleedX * dpr, bleedY * dpr);
  return ctx;
}
