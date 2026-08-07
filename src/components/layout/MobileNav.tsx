"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import UserMenu from "./UserMenu";
import { NAV_LINKS } from "./navLinks";

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);  
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Abrir menu"
        className="flex md:hidden items-center justify-center p-2 text-forest-800 transition-colors hover:text-sage-600"
      >
        <Menu className="h-6 w-6" />
      </button>

      {mounted && isOpen && createPortal(
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 md:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-cream-50 shadow-xl md:hidden"
            aria-label="Menu de navegação"
          >
            <div className="flex items-center justify-between border-b border-sand-200/60 p-4">
              <Logo tone="dark" iconSize={28} hideSubtitle />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar menu"
                className="p-1.5 text-forest-800 transition-colors hover:text-sage-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1 p-4">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2.5 font-body text-base font-medium transition-colors ${
                      active
                        ? "bg-sage-600/10 text-sage-600"
                        : "text-forest-800 hover:bg-sand-200/50 hover:text-sage-600"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-sand-200/60 p-4">
              <UserMenu />
            </div>
          </aside>
        </>,
        document.body
      )}
    </>
  );
}
