"use client";

import Image from "next/image";
import { useState, useRef, useCallback, useEffect } from "react";

interface BeforeAfterSliderProps {
  imageBefore: string;
  imageAfter: string;
  caption?: string | null;
  sessionLabel?: string | null;
  alt?: string;
}

/**
 * Interactive before/after image comparison slider
 * Drag the handle horizontally to reveal more/less of the before image
 * Keyboard accessible: arrow keys adjust the position
 */
export default function BeforeAfterSlider({
  imageBefore,
  imageAfter,
  caption,
  sessionLabel,
  alt = "Before and after comparison",
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const newPos = ((e.clientX - rect.left) / rect.width) * 100;
      setPosition(Math.max(0, Math.min(100, newPos)));
    },
    [isDragging]
  );

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);

      return () => {
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
      };
    }
  }, [isDragging, handlePointerMove, handlePointerUp]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = 5;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((prev) => Math.max(0, prev - step));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((prev) => Math.min(100, prev + step));
    }
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="group relative h-96 w-full overflow-hidden rounded-2xl"
      >
        {/* After image (base) */}
        <Image
          src={imageAfter}
          alt={alt}
          fill
          sizes="(min-width: 768px) 700px, 100vw"
          className="object-cover"
        />

        {/* Before image (overlay with clip-path) */}
        <Image
          src={imageBefore}
          alt={`${alt} - before`}
          fill
          sizes="(min-width: 768px) 700px, 100vw"
          className="absolute inset-0 object-cover"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        />

        {/* Label badges */}
        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-forest-800 px-3 py-1 font-body text-sm uppercase font-semibold text-cream-50 hover:bg-sage-600">
            Antes
          </span>
        </div>
        <div className="pointer-events-none absolute right-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-forest-800 px-3 py-1 font-body text-sm uppercase font-semibold text-cream-50 hover:bg-sage-600">
            Depois
          </span>
        </div>

        {/* Draggable handle */}
        <button
          role="slider"
          tabIndex={0}
          aria-valuenow={Math.round(position)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Image comparison slider"
          onPointerDown={handlePointerDown}
          onKeyDown={handleKeyDown}
          className="absolute inset-y-0 z-10 cursor-col-resize focus:outline-none"
          style={{
            left: `${position}%`,
            width: "4px",
            transform: "translateX(-50%)",
          }}
        >
          {/* Handle line and grip */}
          <div className="absolute inset-y-0 -left-2 w-8 opacity-0 transition-opacity group-hover:opacity-100">
            <div className="absolute inset-0 bg-gradient-to-r from-caramel-500 via-caramel-500 to-transparent" />
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-caramel-500 bg-cream-50 shadow-md">
              <svg
                className="h-5 w-5 text-forest-800"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M8 4a1 1 0 100 2h4a1 1 0 100-2H8zM8 10a1 1 0 100 2h4a1 1 0 100-2H8zM8 16a1 1 0 100 2h4a1 1 0 100-2H8z" />
              </svg>
            </div>
          </div>
        </button>
      </div>

      {/* Caption and session label */}
      {(caption || sessionLabel) && (
        <div className="space-y-1 px-2">
          {sessionLabel && (
            <p className="font-body text-sm uppercase tracking-[0.08em] font-semibold text-forest-800">
              {sessionLabel}
            </p>
          )}
          {caption && (
            <p className="font-body text-base text-forest-800">{caption}</p>
          )}
        </div>
      )}
    </div>
  );
}
