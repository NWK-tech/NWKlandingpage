/**
 * Telas da proposta C descritas como formas num quadro de 1000×625. A mesma
 * lista gera os pontos (canvas) e a tela nítida (SVG), então elas encaixam.
 */
export const W = 1000;
export const H = 625;

export type Shape =
  | { kind: "rect"; x: number; y: number; w: number; h: number; r: number; fill: string; glow?: boolean }
  | { kind: "path"; d: string; fill: string }
  | { kind: "text"; x: number; y: number; size: number; weight: number; fill: string; value: string };

const INK = "#111111";
const GREY = "#6b6b6b";
const SOFT = "#f1f1ee";

const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, glow = false): Shape => ({
  kind: "rect",
  x,
  y,
  w,
  h,
  r,
  fill,
  glow,
});
const text = (value: string, x: number, y: number, size: number, fill = INK, weight = 500): Shape => ({
  kind: "text",
  value,
  x,
  y,
  size,
  fill,
  weight,
});
const path = (d: string, fill: string): Shape => ({ kind: "path", d, fill });

const frame = (url: string): Shape[] => [
  rect(0, 0, W, H, "#ffffff", 18),
  rect(0, 0, W, 46, "#ececea"),
  rect(22, 18, 11, 11, "#c9c9c6", 6),
  rect(42, 18, 11, 11, "#c9c9c6", 6),
  rect(62, 18, 11, 11, "#c9c9c6", 6),
  rect(360, 10, 280, 27, "#ffffff", 8),
  text(url, 440, 28, 13, GREY),
];

const loaf = (x: number, y: number, s: number) =>
  `M${x} ${y + 70 * s}C${x} ${y + 25 * s} ${x + 45 * s} ${y} ${x + 105 * s} ${y}s${105 * s} ${25 * s} ${105 * s} ${70 * s}c0 ${26 * s} ${-26 * s} ${36 * s} ${-105 * s} ${36 * s}S${x} ${y + 96 * s} ${x} ${y + 70 * s}Z`;

const site: Shape[] = [
  ...frame("padariaaurora.com.br"),
  text("Padaria Aurora", 44, 96, 24, INK, 700),
  text("Cardápio", 420, 94, 15, GREY),
  text("Encomendas", 515, 94, 15, GREY),
  text("Onde estamos", 640, 94, 15, GREY),
  rect(850, 70, 112, 38, INK, 19),
  text("Pedido", 881, 94, 14, "#ffffff"),
  text("Pão quentinho", 44, 215, 62, GREY, 600),
  text("o dia todo.", 44, 282, 62, INK, 700),
  text("Fermentação natural, feito na casa desde cedo.", 46, 325, 17, GREY),
  rect(46, 354, 210, 52, INK, 26, true),
  text("Encomendar agora", 77, 386, 17, "#ffffff"),
  path(loaf(575, 165, 1.7), "#2b2b2b"),
  path(loaf(780, 300, 0.85), "#555555"),
  ...[0, 1, 2].map((i) => path(`M${652 + i * 66} 196q34 28 30 80q-6 8 -14 0q4 -44 -26 -70q2 -10 10 -10Z`, "#d9d9d6")),
  ...["Croissant", "Bolo de chocolate", "Café coado"].flatMap((name, i) => {
    const x = 44 + i * 312;
    return [
      rect(x, 445, 288, 145, SOFT, 14),
      text(name, x + 22, 540, 18, INK, 600),
      text(["R$ 9,50", "R$ 68,00", "R$ 7,00"][i]!, x + 22, 568, 16, GREY),
      rect(x + 232, 540, 36, 36, INK, 18),
    ];
  }),
  path("M122 505c6-34 30-44 66-44s60 10 66 44c-14-8-25-10-33-6c-7-12-18-17-33-17s-26 5-33 17c-8-4-19-2-33 6Z", INK),
  rect(466, 476, 80, 34, INK, 7),
  rect(466, 489, 80, 6, SOFT),
  rect(501, 462, 11, 14, "#555555", 5),
  path("M784 470h62v18c0 15-14 24-31 24s-31-9-31-24Z", INK),
  path("M846 475c22 0 22 24 0 24v-7c10 0 10-10 0-10Z", INK),
];

/** Moldura de celular com barra de status; o conteúdo é desenhado a partir de (x, y). */
const phone = (x: number, y: number): Shape[] => [
  rect(x, y, 292, 600, INK, 46),
  rect(x + 10, y + 10, 272, 580, "#f7f7f5", 38),
  rect(x + 104, y + 20, 84, 24, INK, 12),
  text("9:41", x + 34, y + 38, 14, INK, 700),
  rect(x + 232, y + 28, 24, 11, INK, 3),
];

const app: Shape[] = (() => {
  const a = 170;
  const b = 540;
  return [
    ...phone(a, 8),
    text("Bom dia,", a + 30, 82, 13, GREY),
    text("Marina", a + 30, 106, 22, INK, 700),
    rect(a + 224, 72, 38, 38, INK, 19),
    rect(a + 28, 128, 236, 138, INK, 20),
    text("Seu próximo horário", a + 46, 158, 12, "#bdbdbd"),
    text("Quinta, 14h30", a + 46, 188, 24, "#ffffff", 700),
    text("Corte e escova com Júlia", a + 46, 212, 13, "#dddddd"),
    rect(a + 46, 226, 94, 28, "#ffffff", 14, true),
    text("Confirmar", a + 65, 245, 12),
    text("Serviços", a + 30, 300, 16, INK, 700),
    ...["Corte", "Cor", "Unhas"].flatMap((name, i) => [
      rect(a + 28 + i * 81, 316, 72, 82, "#ffffff", 14),
      rect(a + 52 + i * 81, 332, 24, 24, INK, 12),
      text(name, a + 46 + i * 81, 382, 12),
    ]),
    rect(a + 28, 414, 236, 70, "#e9e9e5", 14),
    text("Clube de pontos", a + 44, 444, 14, INK, 700),
    text("Faltam 2 visitas para o brinde", a + 44, 466, 11, GREY),
    ...[0, 1, 2, 3].map((i) => rect(a + 48 + i * 58, 548, 22, 22, i === 0 ? INK : "#b9b9b5", 7)),

    ...phone(b, 18),
    text("Escolha o horário", b + 30, 100, 20, INK, 700),
    text("Dezembro", b + 30, 140, 13, GREY),
    ...["14", "15", "16", "17", "18"].flatMap((day, i) => [
      rect(b + 28 + i * 48, 154, 42, 60, i === 3 ? INK : "#ffffff", 12),
      text(day, b + 40 + i * 48, 192, 16, i === 3 ? "#ffffff" : INK, 700),
    ]),
    text("Horários livres", b + 30, 252, 16, INK, 700),
    ...["09h00", "10h00", "11h30", "13h00", "14h30", "16h00"].flatMap((hour, i) => {
      const x = b + 28 + (i % 3) * 81;
      const y = 268 + Math.floor(i / 3) * 50;
      const on = hour === "14h30";
      return [rect(x, y, 72, 40, on ? INK : "#ffffff", 11), text(hour, x + 18, y + 25, 13, on ? "#ffffff" : INK)];
    }),
    rect(b + 28, 382, 236, 70, "#ffffff", 14),
    text("Corte e escova", b + 44, 412, 14, INK, 700),
    text("45 min com Júlia", b + 44, 434, 11, GREY),
    text("R$ 90,00", b + 192, 412, 14, INK, 700),
    rect(b + 28, 470, 236, 50, INK, 25, true),
    text("Agendar", b + 117, 501, 16, "#ffffff", 700),
    ...[0, 1, 2, 3].map((i) => rect(b + 48 + i * 58, 558, 22, 22, i === 1 ? INK : "#b9b9b5", 7)),
  ];
})();

const system: Shape[] = [
  ...frame("app.suaempresa.com.br"),
  rect(0, 46, 200, 579, "#151515"),
  text("Sua empresa", 24, 92, 19, "#ffffff", 700),
  rect(14, 118, 172, 38, "#ffffff", 9),
  ...["Visão geral", "Pedidos", "Clientes", "Estoque", "Relatórios", "Ajustes"].map((item, i) =>
    text(item, 34, 142 + i * 46, 15, i === 0 ? INK : "#a8a8a8"),
  ),
  rect(200, 46, 800, 579, "#f4f4f2"),
  rect(224, 64, 300, 34, "#ffffff", 9),
  text("Buscar pedido ou cliente", 242, 86, 13, "#8a8a8a"),
  rect(940, 64, 34, 34, INK, 17),
  ...[
    ["Vendas hoje", "R$ 4.280", "38 pedidos"],
    ["Em preparo", "6", "2 para entrega"],
    ["Estoque baixo", "3 itens", "repor esta semana"],
  ].flatMap(([name, value, note], i) => {
    const x = 224 + i * 254;
    return [
      rect(x, 114, 236, 100, "#ffffff", 14),
      text(name!, x + 18, 142, 13, GREY),
      text(value!, x + 18, 178, 30, INK, 700),
      text(note!, x + 18, 200, 11, GREY),
    ];
  }),
  rect(224, 232, 744, 192, "#ffffff", 14),
  text("Vendas da semana", 244, 262, 15, INK, 700),
  ...[46, 62, 54, 78, 66, 100, 72].flatMap((h, i) => [
    rect(252 + i * 100, 390 - h, 70, h, i === 5 ? INK : "#cfcfca", 8),
    text(["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][i]!, 275 + i * 100, 410, 11, GREY),
  ]),
  rect(224, 442, 744, 166, "#ffffff", 14),
  text("Pedidos recentes", 244, 472, 15, INK, 700),
  rect(840, 452, 112, 30, INK, 8, true),
  text("+ Novo pedido", 853, 472, 12, "#ffffff"),
  ...[
    ["#1042", "Ana Souza", "R$ 126,00", "Pago"],
    ["#1041", "Bruno Lima", "R$ 84,50", "Em preparo"],
    ["#1040", "Carla Nunes", "R$ 212,00", "Entregue"],
  ].flatMap(([id, client, value, status], i) => {
    const y = 514 + i * 34;
    return [
      rect(244, y - 22, 708, 1, "#e4e4e0"),
      text(id!, 244, y, 13, GREY),
      text(client!, 320, y, 13, INK, 700),
      text(value!, 700, y, 13),
      text(status!, 880, y, 12, GREY),
    ];
  }),
];

export const SCENES = [
  {
    id: "sites",
    muted: "Seu site,",
    strong: "ponto por ponto.",
    text: "Sites e landing pages que apresentam sua empresa e trazem contatos.",
    cta: "Quero um site assim",
    label: "Exemplo ilustrativo de um site de padaria",
    shapes: site,
  },
  {
    id: "aplicativos",
    muted: "Seu aplicativo,",
    strong: "no bolso do cliente.",
    text: "Apps para Android e iPhone, para agendar, comprar e acompanhar.",
    cta: "Quero um app assim",
    label: "Exemplo ilustrativo de um aplicativo de agendamento",
    shapes: app,
  },
  {
    id: "softwares",
    muted: "Seu sistema,",
    strong: "do seu jeito.",
    text: "Softwares sob medida para organizar pedidos, clientes e equipe.",
    cta: "Quero um sistema assim",
    label: "Exemplo ilustrativo de um sistema de gestão",
    shapes: system,
  },
] as const;
