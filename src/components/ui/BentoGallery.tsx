"use client";

import { useState, useMemo } from "react";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import Lightbox from "@/components/ui/Lightbox";

interface BentoGalleryItem {
  src: string; // basePath like "/img/section/name" or full URL
  alt: string;
  category?: string;
}

interface BentoGalleryProps {
  items: BentoGalleryItem[];
  categories?: string[];
  showAllFilter?: boolean;
}

/**
 * Grade em layout bento (tamanhos variados) com filtro opcional por categoria.
 * Cada item abre em um Lightbox ao clicar.
 * Usa ResponsivePicture para basePathes (começam com "/") ou <img> para URLs completas.
 */
export default function BentoGallery({
  items,
  categories,
  showAllFilter = true,
}: BentoGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(
    showAllFilter ? null : (categories?.[0] ?? null),
  );
  const [lightboxOpen, setLightboxOpen] = useState<number | null>(null);

  // Filtrar items por categoria ativa
  const filteredItems = useMemo(() => {
    if (!activeCategory) return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  // Mapear para formato de lightbox (resolver URLs completas)
  const lightboxImages = useMemo(() => {
    return filteredItems.map((item) => {
      // Se src é um basePath, usar a versão 1280w — nem todas as fotos
      // curadas têm 1920w gerado (ver docs/media-manifest.md), e 1280w
      // é a única largura garantida para todo o catálogo além de 640w.
      const src = item.src.startsWith("/")
        ? `${item.src}-1280w.webp`
        : item.src;
      return { src, alt: item.alt };
    });
  }, [filteredItems]);

  // Determinar classe de tamanho para cada item
  const getItemClass = (index: number): string => {
    // Padrão: a cada 5 itens, o 4º (índice 4, 9, 14...) é maior
    const isFeatured = (index + 1) % 5 === 0;
    if (isFeatured) {
      return "col-span-1 md:col-span-2 md:row-span-2";
    }
    return "col-span-1";
  };

  const renderImage = (item: BentoGalleryItem) => {
    // Se é um basePath (começa com "/"), use ResponsivePicture
    if (item.src.startsWith("/")) {
      return (
        <ResponsivePicture
          basePath={item.src}
          alt={item.alt}
          widths={[640, 1280]}
          className="h-full w-full object-cover"
        />
      );
    }
    // Senão, imagem simples
    return (
      <img
        src={item.src}
        alt={item.alt}
        className="h-full w-full object-cover"
      />
    );
  };

  return (
    <div className="w-full">
      {/* Filtro por categoria (se fornecido) */}
      {categories && categories.length > 0 && (
        <div className="mb-10 flex flex-wrap gap-3">
          {showAllFilter && (
            <button
              onClick={() => setActiveCategory(null)}
              className={`rounded-full px-4 py-2 font-body text-sm font-semibold transition-all ${
                activeCategory === null
                  ? "bg-forest-800 text-cream-50 hover:bg-sage-600"
                  : "border border-forest-800/30 text-forest-800 hover:border-forest-800"
              }`}
            >
              Todos
            </button>
          )}
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-2 font-body text-sm font-semibold transition-all ${
                activeCategory === cat
                  ? "bg-forest-800 text-cream-50 hover:bg-sage-600"
                  : "border border-forest-800/30 text-forest-800 hover:border-forest-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Grid bento */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {filteredItems.map((item, index) => (
          <div
            key={`${item.src}-${index}`}
            className={`group relative overflow-hidden ${getItemClass(index)}`}
            style={{ aspectRatio: "1", minHeight: "200px" }}
          >
            <button
              onClick={() => setLightboxOpen(index)}
              className="h-full w-full focus:outline-none"
              aria-label={`Abrir ${item.alt} em tela cheia`}
            >
              <div className="h-full w-full overflow-hidden shadow-[0_1px_2px_rgba(70,90,61,0.08)] ring-1 ring-forest-800/10 transition-shadow duration-500 ease-out group-hover:shadow-[0_18px_40px_-12px_rgba(70,90,61,0.35)]">
                <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06]">
                  {renderImage(item)}
                </div>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <Lightbox
        images={lightboxImages}
        openIndex={lightboxOpen}
        onClose={() => setLightboxOpen(null)}
        onNavigate={setLightboxOpen}
      />
    </div>
  );
}
