"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { clamp, ease, fitCanvas, hash, sampleDots, type Dot } from "./engine";
import { H, SCENES, W, type Shape } from "./scenes";

/**
 * Uma única nuvem de pontos conta a história: forma o site, desfaz-se, forma o
 * app, depois o sistema. Cada vez que assenta, a tela fica nítida.
 * Só redesenha quando há scroll ou redimensionamento.
 */

/** Linha do tempo (0–1 do scroll): [junta, fica nítida, solta]. */
const BEATS = [
  { gather: [0, 0.14], sharp: [0.15, 0.2], blur: [0.3, 0.34] },
  { gather: [0.34, 0.46], sharp: [0.47, 0.52], blur: [0.63, 0.67] },
  { gather: [0.67, 0.79], sharp: [0.8, 0.85], blur: [2, 3] },
] as const;

const span = (p: number, [a, b]: readonly [number, number]) => clamp((p - a) / (b - a));

function paintShapes(ctx: CanvasRenderingContext2D, shapes: readonly Shape[], font: string) {
  for (const shape of shapes) {
    ctx.fillStyle = shape.fill;
    if (shape.kind === "rect") {
      ctx.beginPath();
      ctx.roundRect(shape.x, shape.y, shape.w, shape.h, shape.r);
      ctx.fill();
    } else if (shape.kind === "path") {
      ctx.fill(new Path2D(shape.d));
    } else {
      ctx.font = `${shape.weight} ${shape.size}px ${font}`;
      ctx.strokeStyle = shape.fill;
      ctx.lineWidth = shape.size > 30 ? 3.5 : 0.8;
      ctx.strokeText(shape.value, shape.x, shape.y);
      ctx.fillText(shape.value, shape.x, shape.y);
    }
  }
}

function Screen({ shapes }: { shapes: readonly Shape[] }) {
  return (
    <>
      {shapes.map((s, i) => {
        if (s.kind === "path") return <path key={i} d={s.d} fill={s.fill} />;
        if (s.kind === "text") {
          return (
            <text key={i} x={s.x} y={s.y} fontSize={s.size} fontWeight={s.weight} fill={s.fill}>
              {s.value}
            </text>
          );
        }
        return (
          <g key={i}>
            {s.glow ? (
              <ellipse
                cx={s.x + s.w / 2}
                cy={s.y + s.h - 1}
                rx={s.w * 0.44}
                ry={11}
                fill="url(#story-glow)"
                filter="url(#story-blur)"
              />
            ) : null}
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={s.fill} />
          </g>
        );
      })}
    </>
  );
}

function Defs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <linearGradient id="story-glow" x1="0" x2="1">
          {["#ffcf5a", "#7dffa8", "#5ad7ff", "#9b7bff", "#ff6fd8", "#ffb36b"].map((color, i) => (
            <stop key={color} offset={i / 5} stopColor={color} />
          ))}
        </linearGradient>
        <filter id="story-blur" x="-30%" y="-200%" width="160%" height="500%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
    </svg>
  );
}

function Copy({ scene }: { scene: (typeof SCENES)[number] }) {
  return (
    <h2 className="text-[clamp(32px,3.75vw,64px)] leading-[1.04] font-medium tracking-[-0.035em] [@media(max-height:760px)]:text-[32px]">
      <span className="block text-[#666666]">{scene.muted}</span>
      <span className="block">{scene.strong}</span>
    </h2>
  );
}

function Action({ scene }: { scene: (typeof SCENES)[number] }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center [@media(max-height:760px)]:gap-2">
      <p className="max-w-md text-sm text-[#595959]">{scene.text}</p>
      <div className="group relative inline-block">
        <span
          aria-hidden="true"
          className="absolute right-[10%] -bottom-[6px] left-[10%] h-[16px] rounded-[50%] bg-[linear-gradient(90deg,#ffcf5a,#7dffa8,#5ad7ff,#9b7bff,#ff6fd8,#ffb36b)] opacity-85 blur-[9px]"
        />
        <Link
          href="#contato"
          className="relative inline-block rounded-full bg-[#111111] px-[22px] py-[11px] text-[13.5px] font-medium text-white"
        >
          {scene.cta}
        </Link>
      </div>
      <p className="text-[11px] text-[#5a5e66]">Exemplo ilustrativo, com dados fictícios.</p>
    </div>
  );
}

export function DotStory() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!runway || !stage || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const screens = [...stage.querySelectorAll<SVGSVGElement>("[data-screen]")];
    const copies = [...runway.querySelectorAll<HTMLElement>("[data-copy]")];
    const actions = [...runway.querySelectorAll<HTMLElement>("[data-action]")];

    let ctx: CanvasRenderingContext2D | null | undefined;
    let clouds: Dot[][] = [];
    let count = 0;
    let width = 0;
    let height = 0;
    let frame = 0;

    const draw = () => {
      frame = 0;
      if (!ctx) return;
      const box = runway.getBoundingClientRect();
      const view = window.innerHeight;
      const lead = view * 0.5;
      const p = clamp((lead - box.top) / (box.height - view + lead));

      // cena atual = última que já começou a se juntar
      let scene = 0;
      BEATS.forEach((beat, i) => {
        if (p >= beat.gather[0]) scene = i;
      });
      const beat = BEATS[scene]!;
      const gather = span(p, beat.gather);
      const sharp = span(p, beat.sharp) * (1 - span(p, beat.blur));

      screens.forEach((el, i) => (el.style.opacity = String(i === scene ? sharp : 0)));
      copies.forEach((el, i) => {
        el.style.opacity = i === scene ? "1" : "0";
        el.style.transform = `translateY(${i === scene ? 0 : i < scene ? -16 : 16}px)`;
      });
      actions.forEach((el, i) => {
        el.style.opacity = i === scene ? "1" : "0";
        el.style.visibility = i === scene ? "visible" : "hidden";
      });

      canvas.style.opacity = String(1 - sharp);
      ctx.clearRect(-width, -height, width * 3, height * 3);
      if (sharp === 1) return;

      const to = clouds[scene]!;
      const from = scene > 0 ? clouds[scene - 1]! : null;
      ctx.fillStyle = "#0d0d0d";
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const seed = hash(i, 3.7);
        const t = ease(clamp((gather - seed * 0.35) / 0.65));
        const end = to[Math.floor((i * to.length) / count)]!;
        let sx: number;
        let sy: number;
        let sr: number;
        if (from) {
          const start = from[Math.floor((i * from.length) / count)]!;
          sx = start.x;
          sy = start.y;
          sr = start.r;
        } else {
          // entram pelos lados, como as mãos da hero
          const left = end.x < width / 2;
          sx = left ? -width * (0.1 + 0.5 * seed) : width * (1.1 + 0.5 * seed);
          sy = end.y + (hash(i, 9.1) - 0.5) * height * 0.9;
          sr = end.r;
        }
        const swirl = Math.sin(Math.PI * t) * (from ? 1 : 0.2);
        const x = sx + (end.x - sx) * t + swirl * (hash(i, 1.3) - 0.5) * width * 0.35;
        const y = sy + (end.y - sy) * t + swirl * (hash(i, 5.9) - 0.5) * height * 0.45;
        const r = sr + (end.r - sr) * t;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };

    const setup = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      ctx = fitCanvas(canvas, width, height, Math.max(0, (window.innerWidth - width) / 2), height * 0.25);
      const small = width < 700;
      const step = Math.max(2.6, width / 205);
      const font = getComputedStyle(stage).fontFamily;
      clouds = SCENES.map((s) =>
        sampleDots(width, height, step, step * (small ? 1.15 : 1.4), (sheet) => {
          sheet.scale(width / W, height / H);
          paintShapes(sheet, s.shapes, font);
        }),
      );
      count = Math.max(...clouds.map((c) => c.length));
      schedule();
    };

    setup();
    void document.fonts.ready.then(setup);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", setup);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", setup);
    };
  }, []);

  return (
    <section id="solucoes" aria-label="O que criamos" className="bg-[#f7f7f5] text-[#111111]">
      <Defs />

      {/* Com movimento: um palco só, conduzido pelo scroll */}
      <div ref={runwayRef} className="relative h-[560svh] motion-reduce:hidden">
        <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-6">
          <div className="relative z-10 grid text-center">
            {SCENES.map((scene, i) => (
              <div
                key={scene.id}
                data-copy
                className="[grid-area:1/1] transition-[opacity,transform] duration-500"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <Copy scene={scene} />
              </div>
            ))}
          </div>

          <div
            ref={stageRef}
            className="font-display relative mt-6 aspect-[1000/625] w-[min(980px,92vw,calc((100svh-440px)*1.6))] min-w-[min(100%,320px)] [@media(max-height:760px)]:mt-3 [@media(max-height:760px)]:w-[min(980px,92vw,calc((100svh-340px)*1.6))]"
          >
            {SCENES.map((scene) => (
              <svg
                key={scene.id}
                data-screen
                role="img"
                aria-label={scene.label}
                viewBox={`0 0 ${W} ${H}`}
                className="absolute inset-0 h-full w-full overflow-visible opacity-0 drop-shadow-[0_30px_45px_rgba(17,17,17,0.13)]"
              >
                <Screen shapes={scene.shapes} />
              </svg>
            ))}
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute" />
          </div>

          <div className="relative z-10 mt-6 grid [@media(max-height:760px)]:mt-3">
            {SCENES.map((scene, i) => (
              <div
                key={scene.id}
                data-action
                className="[grid-area:1/1] transition-opacity duration-500"
                style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
              >
                <Action scene={scene} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Movimento reduzido: as três telas prontas, empilhadas */}
      <div className="hidden space-y-24 px-5 py-24 motion-reduce:block">
        {SCENES.map((scene) => (
          <div key={scene.id} className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
            <Copy scene={scene} />
            <svg role="img" aria-label={scene.label} viewBox={`0 0 ${W} ${H}`} className="font-display w-full">
              <Screen shapes={scene.shapes} />
            </svg>
            <Action scene={scene} />
          </div>
        ))}
      </div>
    </section>
  );
}
