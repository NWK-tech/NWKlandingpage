"use client";

import { useEffect, useRef } from "react";
import { clamp, ease, fitCanvas, hash, sampleDots, type Dot } from "./engine";

/**
 * Palavras que se montam em pontos quando entram na tela e então viram texto.
 * O texto real fica no DOM (leitores de tela, SEO e reduced-motion).
 */
export function DotText({ children, className }: { children: string; className?: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const label = textRef.current;
    const canvas = canvasRef.current;
    if (!box || !label || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: CanvasRenderingContext2D | null | undefined;
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;

    const draw = () => {
      frame = 0;
      if (!ctx) return;
      const top = box.getBoundingClientRect().top;
      const view = window.innerHeight;
      // perto do fim da página não há scroll para completar: conclui assim mesmo
      const atEnd = window.scrollY + view >= document.documentElement.scrollHeight - 4;
      const p = atEnd ? 1 : clamp((view * 0.96 - top) / (view * 0.42));
      const sharp = clamp((p - 0.78) / 0.22);
      label.style.opacity = String(sharp);
      canvas.style.opacity = String(1 - sharp);
      ctx.clearRect(-width, -height, width * 3, height * 3);
      if (sharp === 1) return;
      ctx.fillStyle = "#0d0d0d";
      ctx.beginPath();
      dots.forEach((dot, i) => {
        const seed = hash(i, 2.2);
        const t = ease(clamp((p / 0.8 - seed * 0.4) / 0.6));
        const x = dot.x + (hash(i, 7) - 0.5) * width * 0.9 * (1 - t);
        const y = dot.y + (hash(i, 11) - 0.5) * height * 3 * (1 - t);
        const r = dot.r * (0.4 + 0.6 * t);
        ctx!.moveTo(x + r, y);
        ctx!.arc(x, y, r, 0, Math.PI * 2);
      });
      ctx.fill();
    };

    const schedule = () => {
      if (visible && !frame) frame = window.requestAnimationFrame(draw);
    };

    const setup = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      const style = getComputedStyle(label);
      const size = parseFloat(style.fontSize);
      ctx = fitCanvas(canvas, width, height, 16, height);
      const step = Math.max(2.4, size / 17);
      dots = sampleDots(width, height, step, step * 1.15, (sheet) => {
        sheet.fillStyle = "#000";
        sheet.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        if ("letterSpacing" in sheet) sheet.letterSpacing = style.letterSpacing;
        sheet.textBaseline = "middle";
        // palavra por palavra, na posição em que o navegador quebrou a linha
        const node = label.firstChild;
        if (!node?.textContent) return;
        const origin = box.getBoundingClientRect();
        const range = document.createRange();
        for (const match of node.textContent.matchAll(/\S+/g)) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const r = range.getBoundingClientRect();
          sheet.fillText(match[0], r.left - origin.left, r.top - origin.top + r.height / 2);
        }
      });
      draw();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        schedule();
      },
      { rootMargin: "20% 0px" },
    );
    observer.observe(box);
    void document.fonts.ready.then(setup);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", setup);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", setup);
    };
  }, [children]);

  return (
    <span ref={boxRef} className={`relative block ${className ?? ""}`}>
      <span ref={textRef} className="block">
        {children}
      </span>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute motion-reduce:hidden" />
    </span>
  );
}
