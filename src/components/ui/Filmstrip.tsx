"use client";

import type { ReactNode } from "react";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface FilmstripProps {
  children: ReactNode[];
  /**
   * Classes de LARGURA FIXA para cada cartão (ex.: "w-[320px] sm:w-[420px]").
   * Precisa ser largura fixa, não `min-w-*` sozinho — sem um teto, o texto
   * dentro do cartão nunca quebra linha e o item cresce até caber numa
   * linha só, ocupando a tela toda em vez de ficar num cartão compacto.
   */
  minWidth?: string;
  gap?: string; // e.g. "gap-4"
}

/**
 * Carrossel horizontal com cartões de tamanho fixo (largura via `minWidth`,
 * altura uniforme via stretch do flex) — navegação por setas e por
 * indicadores de posição (clicáveis), além de arraste/scroll nativo como
 * reforço. A barra de rolagem nativa fica escondida para não competir com
 * os controles visuais.
 */
export default function Filmstrip({
  children,
  minWidth = "w-[320px] sm:w-[400px]",
  gap = "gap-6",
}: FilmstripProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(children.length > 1);

  const updateScrollState = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollWidth - scrollLeft - clientWidth > 8);

    // Estima o card ativo a partir da posição de scroll, para os indicadores
    const cards = Array.from(container.children) as HTMLElement[];
    if (cards.length === 0) return;
    const center = scrollLeft + clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;
    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });
    setActiveIndex(closest);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    updateScrollState();
    container.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      container.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollToIndex = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const card = container.children[index] as HTMLElement | undefined;
    if (!card) return;
    container.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
  };

  const scrollByCard = (direction: 1 | -1) => {
    const next = Math.max(0, Math.min(children.length - 1, activeIndex + direction));
    scrollToIndex(next);
  };

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className={`filmstrip-track flex overflow-x-auto scroll-smooth ${gap} pb-2`}
        style={{
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {children.map((child, index) => (
          <div
            key={index}
            className={`flex-shrink-0 ${minWidth} snap-center [&>*]:h-full`}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Setas de navegação — só aparecem quando há para onde ir */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Anterior"
          className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-cream-50 p-2.5 text-forest-800 shadow-lg ring-1 ring-forest-800/10 transition-transform hover:scale-105 hover:text-forest-800 md:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Próximo"
          className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-cream-50 p-2.5 text-forest-800 shadow-lg ring-1 ring-forest-800/10 transition-transform hover:scale-105 hover:text-forest-800 md:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Máscaras de gradiente nas bordas — reforçam que há mais conteúdo ao lado */}
      {canScrollLeft && (
        <div
          className="pointer-events-none absolute left-0 top-0 h-full w-12 bg-gradient-to-r from-cream-50 to-transparent"
          aria-hidden="true"
        />
      )}
      {canScrollRight && (
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-12 bg-gradient-to-l from-cream-50 to-transparent"
          aria-hidden="true"
        />
      )}

      {/* Indicadores de posição — clicáveis, navegam direto para o cartão */}
      {children.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {children.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollToIndex(index)}
              aria-label={`Ir para item ${index + 1}`}
              aria-current={index === activeIndex}
              className={`h-2 rounded-full transition-all ${
                index === activeIndex
                  ? "w-6 bg-sage-600"
                  : "w-2 bg-sage-600/30 hover:bg-sage-600/50"
              }`}
            />
          ))}
        </div>
      )}

      <style jsx>{`
        .filmstrip-track::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
