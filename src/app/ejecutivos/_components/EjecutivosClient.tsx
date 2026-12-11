"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useCatalog } from "@/stores/catalog";
import { BrokerProfile } from "./BrokerProfile";
import { portfolioFor, type Portfolio } from "./portfolio";
import { TeamSidebar } from "./TeamSidebar";
import { TEAM } from "./team";

// ── Ejecutivo activo = hash de la URL (#francisca), como en el sitio anterior ──
const hashListeners = new Set<() => void>();
function subscribeHash(cb: () => void) {
  hashListeners.add(cb);
  window.addEventListener("hashchange", cb);
  return () => {
    hashListeners.delete(cb);
    window.removeEventListener("hashchange", cb);
  };
}
const readHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
  } catch {
    return "";
  }
};
const serverHash = () => "";
function setHash(id: string) {
  window.history.replaceState(window.history.state, "", `#${id}`);
  hashListeners.forEach((l) => l());
}

// ── ≤1000px: la lista del equipo pasa a ser un cajón ──
const MOBILE_QUERY = "(max-width: 999.98px)";
function subscribeMobile(cb: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const readMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const serverMobile = () => false;

const SIDEBAR_ID = "team-sidebar";

export function EjecutivosClient({ portfolios }: { portfolios: Record<string, Portfolio> }) {
  const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const isMobile = useSyncExternalStore(subscribeMobile, readMobile, serverMobile);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const focusAfterSelect = useRef(false);

  const member = TEAM.find((m) => m.id === hash) ?? TEAM[0];

  // Si el catálogo ya se sincronizó en vivo (p. ej. tras pasar por /catalogo), se usa esa cartera.
  const liveList = useCatalog((s) => (s.live ? s.list : null));
  const portfolio = useMemo(
    () => (liveList ? portfolioFor(member, liveList) : (portfolios[member.id] ?? { items: [], total: 0 })),
    [liveList, member, portfolios],
  );

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const select = useCallback((id: string) => {
    const current = TEAM.find((m) => m.id === readHash())?.id ?? TEAM[0].id;
    focusAfterSelect.current = id !== current;
    setOpen(false);
    setHash(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, []);

  // Tras elegir un ejecutivo, el foco pasa a su nombre (lectores de pantalla anuncian el cambio).
  useEffect(() => {
    if (!focusAfterSelect.current) return;
    focusAfterSelect.current = false;
    document.getElementById("broker-name")?.focus({ preventScroll: true });
  }, [member.id]);

  // Cajón móvil: Esc cierra y el foco entra al panel al abrir.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.querySelector<HTMLElement>(`#${SIDEBAR_ID} nav button`)?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <div className="flex min-h-screen bg-coal pt-[72px] text-[#e8e6e0]">
      <TeamSidebar
        id={SIDEBAR_ID}
        team={TEAM}
        active={member.id}
        onSelect={select}
        open={open}
        hidden={isMobile && !open}
        onClose={close}
      />

      <div className="min-w-0 flex-1">
        <div className="sticky top-[72px] z-[98] hidden h-[60px] items-center justify-between border-b border-gold/15 bg-coal px-5 max-[1000px]:flex">
          <span className="text-[12.5px] font-semibold tracking-[0.16em] text-gold uppercase">Nuestro Equipo</span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Ver ejecutivos"
            aria-expanded={open}
            aria-controls={SIDEBAR_ID}
            className="flex items-center gap-2 text-xs tracking-[0.14em] text-white/85 uppercase"
          >
            Ejecutivos
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
              className="text-gold"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>

        <main id="contenido">
          <BrokerProfile key={member.id} member={member} portfolio={portfolio} />
        </main>
      </div>
    </div>
  );
}
