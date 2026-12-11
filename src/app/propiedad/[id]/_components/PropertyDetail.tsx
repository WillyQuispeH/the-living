"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Property } from "@/types/property";
import { useCatalog, useCatalogProperty } from "@/stores/catalog";
import { getProperty } from "@/lib/properties/asset-api";
import { loadCatalogModule, loadLiveCatalog } from "./catalog-client";
import { Breadcrumb } from "./Breadcrumb";
import { ContactSidebar } from "./ContactSidebar";
import { HeroGallery } from "./HeroGallery";
import { Lightbox } from "./Lightbox";
import { MobileCTA } from "./MobileCTA";
import { PropertyHeader } from "./PropertyHeader";
import { PropertyTabs } from "./PropertyTabs";
import { SimilarCarousel, SimilarSidebar } from "./Similar";
import { TabCaracteristicas } from "./TabCaracteristicas";
import { TabDescription } from "./TabDescription";
import { TabEjecutivo } from "./TabEjecutivo";
import { TabUbicacion } from "./TabUbicacion";
import { VideoTour } from "./VideoTour";
import { favoriteOf, similarRef, toSimilarItems, toViewModel, type SimilarItem } from "./view-model";

/**
 * Ficha de propiedad (App de legacy/js/property-bundle.js).
 *
 * El servidor entrega la entrada del catálogo base (`initial`) y sus afines;
 * el primer render usa sólo eso, así el HTML coincide al hidratar. Después se
 * carga el catálogo en el store y se sincroniza con Asset: si la ficha cambió
 * (precio, fotos, texto…) se vuelve a pintar con la versión en vivo, y si la
 * sincronización sólo trajo el resumen (`partial`) se pide la ficha completa.
 */
export function PropertyDetail({ initial, similar: initialSimilar }: { initial: Property; similar: SimilarItem[] }) {
  const live = useCatalogProperty(initial.id);
  const isLive = useCatalog((s) => s.live);
  const entry = live && !live.partial ? live : initial;
  const p = useMemo(() => toViewModel(entry), [entry]);
  const fav = useMemo(() => favoriteOf(entry), [entry]);

  const [lbStart, setLbStart] = useState<number | null>(null);
  const [playVideo, setPlayVideo] = useState(false);
  const [sideCount, setSideCount] = useState(0);
  const [liveSimilar, setLiveSimilar] = useState<SimilarItem[] | null>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const similar = liveSimilar ?? initialSimilar;

  // Catálogo + sincronización en vivo (después de hidratar).
  useEffect(() => {
    void loadLiveCatalog();
  }, []);

  // Resumen del listado de Asset → ficha completa.
  useEffect(() => {
    if (!live?.partial) return;
    let cancelled = false;
    getProperty(live.id, useCatalog.getState().list)
      .then((full) => {
        if (!cancelled && !full.partial) useCatalog.getState().upsert(full);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [live]);

  // Afines recalculados con el catálogo en vivo.
  useEffect(() => {
    if (!isLive) return;
    let cancelled = false;
    loadCatalogModule()
      .then((m) => {
        if (cancelled) return;
        const list = useCatalog.getState().list;
        setLiveSimilar(toSimilarItems(m.similarProperties(entry.id, 10, similarRef(entry), list)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isLive, entry]);

  const goToVideo = () => {
    setPlayVideo(true);
    setTimeout(() => {
      const el = document.getElementById("video-recorrido");
      if (!el) return;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: smooth ? "smooth" : "auto" });
    }, 30);
  };

  return (
    <main>
      <Breadcrumb p={p} />
      <HeroGallery p={p} fav={fav} onOpen={setLbStart} onVideo={goToVideo} />
      <div className="mx-auto max-w-[1380px] px-8 max-[760px]:px-[18px]">
        <div className="grid animate-[fade-up_0.7s_0.1s_both] grid-cols-[minmax(0,1fr)_380px] gap-[60px] pt-12 pb-20 max-[1100px]:grid-cols-[minmax(0,1fr)] max-[1100px]:gap-12">
          <div ref={leftColRef} className="min-w-0 self-start">
            <PropertyHeader p={p} />
            <VideoTour key={p.id} p={p} play={playVideo} onPlay={() => setPlayVideo(true)} />
            <PropertyTabs
              panels={{
                desc: <TabDescription p={p} />,
                carac: <TabCaracteristicas p={p} />,
                ubic: <TabUbicacion p={p} />,
                exec: <TabEjecutivo broker={p.broker} propTitle={p.title} />,
              }}
            />
          </div>
          <div id="sidebar" className="min-w-0 scroll-mt-[90px]">
            <ContactSidebar key={p.id} p={p} fav={fav} />
            <SimilarSidebar items={similar} leftRef={leftColRef} onFit={setSideCount} />
          </div>
        </div>
      </div>
      <SimilarCarousel type={p.type} comuna={p.comuna} items={similar} sideCount={sideCount} />
      <MobileCTA p={p} />
      {lbStart != null && p.imgs.length > 0 && (
        <Lightbox images={p.imgs} startIdx={lbStart} onClose={() => setLbStart(null)} />
      )}
    </main>
  );
}
