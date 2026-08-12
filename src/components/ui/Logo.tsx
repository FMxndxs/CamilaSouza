import Image from "next/image";

interface LogoProps {
  /** "dark" para fundos claros (ícone forest-800); "light" para fundos escuros (ícone cream-50). */
  tone?: "dark" | "light";
  /** Esconde a linha "Método Renata França" — usar em espaços muito estreitos. */
  hideSubtitle?: boolean;
  className?: string;
  iconSize?: number;
}

/**
 * Marca da Camila Souza — ícone em arco extraído do brand book + wordmark em
 * texto real (não raster) para manter nitidez e acessibilidade em qualquer
 * tamanho. Usado no Header e Footer.
 */
export default function Logo({
  tone = "dark",
  hideSubtitle = false,
  className = "",
  iconSize = 40,
}: LogoProps) {
  const textColor = tone === "dark" ? "text-forest-800" : "text-cream-50";
  const subtitleColor = tone === "dark" ? "text-forest-800" : "text-sand-200";
  const iconSrc =
    tone === "dark"
      ? "/img/brand/logo-icon.png"
      : "/img/brand/logo-icon-cream.png";

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Image
        src={iconSrc}
        alt=""
        width={iconSize}
        height={iconSize}
        className="shrink-0"
        priority
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-wordmark text-2xl font-semibold uppercase tracking-[0.14em] ${textColor}`}
        >
          Camila Souza
        </span>
        {!hideSubtitle && (
          <span
            className={`mt-1 font-body text-xs font-semibold uppercase tracking-[0.2em] ${subtitleColor}`}
          >
            Método Renata França
          </span>
        )}
      </span>
    </span>
  );
}
