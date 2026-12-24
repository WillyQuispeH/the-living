import { SearchBar } from "@/components/search";
import { HeroBackground } from "./HeroBackground";
import { HeroSlides } from "./HeroSlides";

/** Hero de la portada: video/póster, textos rotativos y buscador. */
export function Hero() {
  return (
    <section
      id="inicio"
      aria-label="Inicio"
      className="relative h-screen min-h-[600px] max-[901px]:h-dvh max-[901px]:min-h-[560px]"
    >
      <HeroBackground />
      <HeroSlides>
        <SearchBar resetOnMount />
      </HeroSlides>
    </section>
  );
}
