interface ResponsivePictureProps {
  basePath: string;
  alt: string;
  className?: string;
  widths?: number[];
  sizes?: string;
  priority?: boolean;
}

/**
 * Renderiza os pares WebP/AVIF já otimizados pelo pipeline de mídia
 * (public/img/<secao>/<basename>-<largura>w.<formato>).
 */
export default function ResponsivePicture({
  basePath,
  alt,
  className = "",
  widths = [640, 1280, 1920],
  sizes = "100vw",
  priority = false,
}: ResponsivePictureProps) {
  const avifSrcSet = widths.map((w) => `${basePath}-${w}w.avif ${w}w`).join(", ");
  const webpSrcSet = widths.map((w) => `${basePath}-${w}w.webp ${w}w`).join(", ");
  const fallback = `${basePath}-${widths[Math.min(1, widths.length - 1)]}w.webp`;

  return (
    <picture>
      <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}
