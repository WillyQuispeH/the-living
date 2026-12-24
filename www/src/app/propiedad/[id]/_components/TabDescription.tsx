import { DescCard, DescKvGrid, DescList, DescSectionTitle } from "./DescParts";
import {
  DESC_KEY_SECTION,
  DESC_TOP_SECTION,
  groupSectionBlocks,
  parseDescription,
  softenCaps,
  type TitledSection,
} from "./description";
import { keyFacts, type PropertyVM } from "./view-model";

const P = "m-0 text-pretty text-ink font-normal";

function DescTitledCard({ sec }: { sec: TitledSection }) {
  const blocks = groupSectionBlocks(sec.blocks);
  return (
    <DescCard title={sec.title}>
      {blocks.map((b, j) => {
        const last = j === blocks.length - 1;
        if (b.t === "p")
          return (
            <p key={j} className={`${P} text-[15.5px] leading-[1.8] ${last ? "" : "mb-3.5"}`}>
              {b.text}
            </p>
          );
        return (
          <div key={j} className={last ? "" : "mb-[18px]"}>
            {b.t === "kv" ? (
              <DescKvGrid entries={b.items.map((e) => [e.k, e.v])} />
            ) : (
              <DescList items={b.items} />
            )}
          </div>
        );
      })}
    </DescCard>
  );
}

/** Pestaña «Descripción»: el texto del aviso ordenado en bloques. */
export function TabDescription({ p }: { p: PropertyVM }) {
  const { headline, sections, kv, highlights, titled } = parseDescription(p.desc);
  const caps = headline != null && headline === headline.toUpperCase();
  const withContent = titled.filter((sec) => sec.blocks.length);
  const keySecs = withContent.filter((sec) => DESC_KEY_SECTION.test(sec.title));
  const mainSecs = keySecs.filter((sec) => !DESC_TOP_SECTION.test(sec.title));
  const topSecs = keySecs.filter((sec) => DESC_TOP_SECTION.test(sec.title));
  const otherSecs = withContent.filter((sec) => !keySecs.includes(sec));
  const facts = keyFacts(p);

  return (
    <div className="animate-[fade-in_0.35s_both]">
      {headline &&
        (caps ? (
          <p className="m-0 mb-[26px] text-[12.5px] font-bold tracking-[0.16em] text-gold uppercase">{headline}</p>
        ) : (
          <div className="mb-8 border-b border-ivory-2 pb-[26px]">
            <p className="m-0 mb-3.5 flex items-center gap-3 text-[12px] font-bold tracking-[0.18em] text-gold uppercase">
              <span aria-hidden="true" className="h-0.5 w-6 shrink-0 bg-gold" />
              Sobre esta propiedad
            </p>
            <h2 className="m-0 text-[clamp(21px,2vw,26px)] leading-[1.4] font-semibold tracking-[-0.01em] text-pretty text-ink">
              {softenCaps(headline)}
            </h2>
          </div>
        ))}

      {!kv.length && !mainSecs.length && facts.length > 0 && (
        <DescCard title="Características principales">
          <DescKvGrid entries={facts.map((f) => [f.label, f.value])} />
        </DescCard>
      )}
      {kv.length > 0 && (
        <DescCard title={mainSecs.length ? "Ficha técnica" : "Características principales"}>
          <DescKvGrid entries={kv.map((e) => [e.k, e.v])} />
        </DescCard>
      )}
      {mainSecs.map((sec, i) => (
        <DescTitledCard key={"m" + i} sec={sec} />
      ))}
      {topSecs.map((sec, i) => (
        <DescTitledCard key={"t" + i} sec={sec} />
      ))}
      {highlights.length > 0 && (
        <DescCard title={topSecs.length ? "Lo más destacado" : "Características top"}>
          <DescList items={highlights} />
        </DescCard>
      )}
      {sections.map((sec, i) => (
        <section key={i} className={`mb-[30px] ${i === 0 ? "mt-10" : ""}`}>
          <DescSectionTitle>{sec.title}</DescSectionTitle>
          {sec.paras.map((text, j) => (
            <p key={j} className={`${P} mb-3.5 text-[16px] leading-[1.8]`}>
              {text}
            </p>
          ))}
        </section>
      ))}
      {otherSecs.map((sec, i) => (
        <DescTitledCard key={"o" + i} sec={sec} />
      ))}
    </div>
  );
}
