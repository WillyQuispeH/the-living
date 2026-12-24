import Image from "next/image";
import Link from "next/link";
import { routes, whatsappUrl } from "@/lib/site";
import { WhatsApp } from "@/components/ui/Icons";
import type { DeckResult } from "./Deck";
import type { Scored } from "./match-data";
import { LIKE, MAYBE } from "./parts";

const BTN = "px-9 py-4 text-[13.5px] font-semibold tracking-[0.14em] uppercase rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";
const H2 = "mb-[18px] text-[12.5px] tracking-[0.18em] text-gold uppercase";

function ResultCard({ p, accent }: { p: Scored; accent: string }) {
  const where = p.comuna && !p.title.includes(p.comuna) ? ", " + p.comuna : "";
  return (
    <Link
      href={routes.propiedad(p.id)}
      className="block overflow-hidden rounded-[10px] border border-ivory/8 bg-coal-2 transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <div className="relative pt-[64%]">
        <Image
          src={p.imgs[0]}
          alt={`${p.title}${where} — The Living Co.`}
          fill
          sizes="(max-width: 600px) 100vw, 300px"
          className="object-cover"
        />
        <span
          className="absolute top-3 right-3 rounded-[30px] border bg-coal/80 px-2.5 py-1 text-[12.5px] font-bold"
          style={{ borderColor: accent, color: accent }}
        >
          {p.score}%<span className="sr-only"> match</span>
        </span>
      </div>
      <div className="px-[18px] py-4">
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">{p.comuna}</p>
        <h3 className="mb-2 font-display text-[19px] leading-[1.15] font-medium text-ivory">{p.title}</h3>
        <p className="font-display text-[18px] font-medium text-gold-light">{p.price}</p>
      </div>
    </Link>
  );
}

function Group({ title, items, accent }: { title: string; items: Scored[]; accent: string }) {
  if (!items.length) return null;
  return (
    <section className="mb-[46px]">
      <h2 className={H2}>{title}</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-[18px]">
        {items.map((p) => (
          <ResultCard key={p.id} p={p} accent={accent} />
        ))}
      </div>
    </section>
  );
}

/** Resumen final del mazo (Results). */
export function Results({ result, onRestart }: { result: DeckResult; onRestart: () => void }) {
  const { liked, maybe } = result;
  const any = liked.length > 0;
  return (
    <section className="min-h-screen bg-[radial-gradient(90%_50%_at_50%_0%,rgba(201,169,110,0.10),transparent_55%),var(--color-coal)] px-5 pt-[110px] pb-20">
      <div className="mx-auto max-w-[920px]">
        <header className="mb-[50px] animate-fade-up text-center">
          <p className="mb-[18px] text-[12.5px] tracking-[0.28em] text-gold uppercase">Tu match está listo</p>
          <h1 className="font-display text-[clamp(34px,6vw,58px)] leading-[1.06] font-medium text-ivory">
            {any ? (
              <>
                Guardaste <span className="text-gold-light italic">{liked.length}</span>{" "}
                {liked.length === 1 ? "propiedad" : "propiedades"}
              </>
            ) : (
              "No guardaste favoritas esta vez"
            )}
          </h1>
          <p className="mx-auto mt-[18px] max-w-[540px] text-[15.5px] text-ivory/65">
            {any
              ? "Quedaron guardadas en tus favoritos. Un ejecutivo de The Living Co. puede coordinar una visita cuando quieras."
              : "Ajusta tus preferencias y vuelve a intentarlo, o explora el catálogo completo."}
          </p>
        </header>

        <Group title="♥ Tus favoritas" items={liked} accent={LIKE} />
        <Group title="★ Dejaste en «tal vez»" items={maybe} accent={MAYBE} />

        <div className="mt-10 flex flex-wrap justify-center gap-3.5">
          {any && (
            <Link href={routes.favoritos} className={`${BTN} bg-gold text-coal hover:bg-gold-light`}>
              Ver mis favoritos →
            </Link>
          )}
          <button
            type="button"
            onClick={onRestart}
            className={`${BTN} cursor-pointer border border-ivory/30 text-ivory hover:border-ivory/60`}
          >
            Repetir el test
          </button>
          <Link href={routes.catalogo} className={`${BTN} px-5 text-ivory/70 hover:text-ivory`}>
            Explorar catálogo
          </Link>
        </div>

        {any && (
          <div className="mt-[30px] text-center">
            <a
              href={whatsappUrl("Hola, hice mi match en la web y me gustaron algunas propiedades")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[9px] text-[13.5px] text-[#25d366] hover:underline"
            >
              <WhatsApp size={18} />
              Hablar con un ejecutivo por WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
