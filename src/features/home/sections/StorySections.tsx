import { DotText } from "@/features/home/dots/DotText";

/** Ideias por negócio, processo e sobre, na mesma linguagem de pontos da hero. */

const BUSINESSES = [
  { name: "Restaurante", idea: "Cardápio online, pedidos pelo celular e controle da cozinha." },
  { name: "Salão", idea: "Agendamento pelo aplicativo, lembretes e ficha de cada cliente." },
  { name: "Clínica", idea: "Site que explica os serviços, marcação de consultas e agenda da equipe." },
  { name: "Loja", idea: "Catálogo ou loja online, estoque e vendas num só lugar." },
  { name: "Academia", idea: "Matrículas, horários das turmas e app para os alunos." },
];

const STEPS = [
  { title: "Conversa.", text: "Você conta o que precisa, em linguagem simples." },
  { title: "Proposta.", text: "Definimos juntos o que será feito, o prazo e o investimento." },
  { title: "Criação.", text: "Você acompanha as telas e as versões enquanto o projeto avança." },
  { title: "Entrega.", text: "Publicamos, orientamos o uso e seguimos disponíveis para ajustes." },
];

const display = "font-medium tracking-[-0.035em] leading-[1.04]";

function Heading({ muted, strong }: { muted: string; strong: string }) {
  return (
    <h2 className={`${display} text-center text-[clamp(34px,5vw,84px)]`}>
      <DotText className="text-[#666666]">{muted}</DotText>
      <DotText>{strong}</DotText>
    </h2>
  );
}

export function StorySections() {
  return (
    <div className="bg-[#f7f7f5] text-[#111111]">
      <section id="ideias" className="scroll-mt-20 py-28 sm:py-44">
        <div className="mx-auto max-w-[78rem] px-5 sm:px-8">
          <Heading muted="Qual é" strong="o seu negócio?" />
          <ul className="mt-20 sm:mt-28">
            {BUSINESSES.map((business) => (
              <li
                key={business.name}
                className="grid items-end gap-3 border-t border-[#111]/12 py-9 sm:py-12 lg:grid-cols-12 lg:gap-10"
              >
                <h3 className={`${display} text-[clamp(36px,6vw,96px)] lg:col-span-7`}>
                  <DotText>{business.name}</DotText>
                </h3>
                <p className="text-base leading-relaxed text-[#595959] lg:col-span-5">
                  {business.idea}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-sm text-[#595959]">
            Não achou o seu?{" "}
            <a href="#contato" className="font-medium text-[#111] underline underline-offset-4">
              Conte o que você faz.
            </a>
          </p>
        </div>
      </section>

      <section id="metodologia" className="scroll-mt-20 py-28 sm:py-44">
        <div className="mx-auto max-w-[78rem] px-5 sm:px-8">
          <Heading muted="Como a ideia" strong="vira produto." />
          <ol className="mt-24 space-y-24 sm:mt-36 sm:space-y-36">
            {STEPS.map((step, i) => (
              <li key={step.title} className={i % 2 ? "text-right" : ""}>
                <h3 className={`${display} text-[clamp(52px,11vw,176px)]`}>
                  <DotText>{step.title}</DotText>
                </h3>
                <p
                  className={`mt-4 max-w-sm text-base leading-relaxed text-[#595959] ${i % 2 ? "ml-auto" : ""}`}
                >
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="sobre" className="scroll-mt-20 py-28 text-center sm:py-44">
        <div className="mx-auto max-w-[64rem] px-5 sm:px-8">
          <h2 className={`${display} text-[clamp(30px,4.4vw,68px)]`}>
            <DotText className="text-[#666666]">A NWK cria sites, apps e softwares</DotText>
            <DotText>para quem quer crescer de verdade.</DotText>
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-[#595959]">
            Trabalhamos perto de quem contrata, explicamos cada etapa sem complicação e entregamos
            produtos feitos para serem usados no dia a dia.
          </p>
        </div>
      </section>
    </div>
  );
}
