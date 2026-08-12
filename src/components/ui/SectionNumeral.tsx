interface SectionNumeralProps {
  n: number;
  label?: string;
  color?: string;
}

/**
 * Pequeno rótulo editorial de número de seção.
 * Renderiza "01 —" ou "01 — O Método" em font-wordmark.
 */
export default function SectionNumeral({ n, label, color = "text-forest-800" }: SectionNumeralProps) {
  const num = String(n).padStart(2, "0");
  const text = label ? `${num} — ${label}` : `${num} —`;

  return (
    <p className={`font-wordmark text-base md:text-lg uppercase tracking-[0.1em] font-bold ${color}`}>
      {text}
    </p>
  );
}
