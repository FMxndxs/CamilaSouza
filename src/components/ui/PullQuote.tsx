interface PullQuoteProps {
  quote: string;
  author?: string;
  className?: string;
}

/**
 * Bloco editorial de citação em destaque.
 * Renderiza a citação em font-display grande e itálico com aspas tipográficas.
 * Se fornecido, o autor aparece abaixo em small caps.
 */
export default function PullQuote({
  quote,
  author,
  className = "",
}: PullQuoteProps) {
  return (
    <section
      className={`mx-auto w-full max-w-3xl px-6 py-20 text-center ${className}`}
    >
      <p className="font-display text-2xl leading-relaxed italic text-forest-800 md:text-3xl">
        &ldquo;{quote}&rdquo;
      </p>
      {author && (
        <p className="mt-4 font-body text-sm uppercase tracking-[0.08em] font-semibold text-forest-800">
          — {author}
        </p>
      )}
    </section>
  );
}
