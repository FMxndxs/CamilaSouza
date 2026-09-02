import { StaggerGroup } from "@/components/ui/MotionPrimitives";

const STATS = [
  { value: "+15 Mil", label: "Atendimentos realizados" },
  { value: "+12 Anos", label: "De experiência" },
  { value: "1ª Sessão", label: "Resultados visíveis" },
  { value: "Pupila Premium", label: "Renata França", wide: true },
];

/**
 * Faixa de números expressivos — prova social rápida, usada logo após o
 * hero da home e em /sobre.
 */
export default function StatBand({ className = "" }: { className?: string }) {
  return (
    <section className={`border-y border-forest-800 bg-forest-800 py-16 ${className}`}>
      <StaggerGroup className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className={stat.wide ? "col-span-2 md:col-span-1" : undefined}>
            <p
              className={`whitespace-nowrap font-display font-semibold text-cream-50 ${
                stat.wide ? "text-2xl md:text-4xl" : "text-3xl md:text-4xl"
              }`}
            >
              {stat.value}
            </p>
            <p className="mt-2 font-body text-sm uppercase tracking-[0.08em] font-semibold text-cream-50">
              {stat.label}
            </p>
          </div>
        ))}
      </StaggerGroup>
    </section>
  );
}
