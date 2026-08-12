"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

interface LightboxImage {
  src: string;
  alt: string;
}

interface LightboxProps {
  images: LightboxImage[];
  openIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/**
 * Modal de visualização de imagem em tela cheia.
 * Navegação via teclado (Esc, ←/→), clique no scrim fecha,
 * e suporta múltiplas imagens com left/right arrows.
 */
export default function Lightbox({
  images,
  openIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const shouldReduceMotion = useReducedMotion();

  // Navegação por teclado
  useEffect(() => {
    if (openIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = (openIndex - 1 + images.length) % images.length;
        onNavigate(prev);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = (openIndex + 1) % images.length;
        onNavigate(next);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openIndex, images.length, onClose, onNavigate]);

  if (openIndex === null) return null;

  const currentImage = images[openIndex];

  const handleScrimClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Fechar apenas se clicar no scrim, não na imagem
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handlePrev = () => {
    const prev = (openIndex - 1 + images.length) % images.length;
    onNavigate(prev);
  };

  const handleNext = () => {
    const next = (openIndex + 1) % images.length;
    onNavigate(next);
  };

  const animationConfig = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.3 };

  return (
    <AnimatePresence>
      <motion.div
        key="lightbox-scrim"
        className="fixed inset-0 z-50 flex items-center justify-center bg-forest-800/95 backdrop-blur-sm"
        onClick={handleScrimClick}
        initial={shouldReduceMotion ? {} : { opacity: 0 }}
        animate={shouldReduceMotion ? {} : { opacity: 1 }}
        exit={shouldReduceMotion ? {} : { opacity: 0 }}
        transition={animationConfig}
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-cream-50/10 text-cream-50 transition-all hover:bg-cream-50/20"
          aria-label="Fechar"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Image container */}
        <motion.div
          key={`lightbox-image-${openIndex}`}
          className="relative max-h-[90vh] max-w-[90vw]"
          initial={shouldReduceMotion ? {} : { opacity: 0, scale: 0.9 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, scale: 1 }}
          exit={shouldReduceMotion ? {} : { opacity: 0, scale: 0.9 }}
          transition={animationConfig}
        >
          <img
            src={currentImage.src}
            alt={currentImage.alt}
            className="h-auto max-h-[90vh] w-auto max-w-[90vw] object-contain"
          />
        </motion.div>

        {/* Navigation arrows (only if multiple images) */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/10 text-cream-50 transition-all hover:bg-cream-50/20"
              aria-label="Imagem anterior"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/10 text-cream-50 transition-all hover:bg-cream-50/20"
              aria-label="Próxima imagem"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            {/* Image counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-cream-50/10 px-4 py-2 font-body text-sm font-semibold text-cream-50 backdrop-blur-sm">
              {openIndex + 1} / {images.length}
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
