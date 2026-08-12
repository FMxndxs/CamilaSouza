"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAuthModalStore } from "@/lib/store/authModalStore";

export default function UserMenu() {
  const { isAuthenticated, isAdmin, profile, signOut } = useAuth();
  const { openModal } = useAuthModalStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  if (!isAuthenticated) {
    return (
      <button
        type="button"
        onClick={() => openModal("login")}
        className="font-body text-base font-semibold text-forest-800 transition-colors hover:underline hover:decoration-sage-600"
      >
        Entrar
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 font-body text-base font-semibold text-forest-800 transition-colors hover:underline hover:decoration-sage-600"
      >
        {profile?.first_name || "Minha conta"}
        <ChevronDown className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 min-w-44 rounded-lg border border-sand-200 bg-cream-50 py-1 shadow-lg">
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 font-body text-base text-forest-800 transition-colors hover:bg-sand-200/50"
            >
              Painel admin
            </Link>
          )}
          <Link
            href="/minha-conta/agendamentos"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 font-body text-sm text-forest-800 transition-colors hover:bg-sand-200/50"
          >
            Meus agendamentos
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="block w-full px-4 py-2 text-left font-body text-sm text-forest-800 transition-colors hover:bg-sand-200/50"
          >
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
