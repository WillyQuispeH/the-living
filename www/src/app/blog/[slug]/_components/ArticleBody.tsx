import Image from "next/image";
import type { ArticleBlock, Inline } from "@/data/articles";

const pClass = "mb-7 text-lg leading-[1.85] text-pretty text-coal/88 max-[680px]:text-[17px] max-[680px]:leading-[1.8]";

/** Texto con enlace o con varios formatos a la vez (sólo desde Sanity). */
function RichText({ part }: { part: Extract<Inline, { text: string }> }) {
  const className = [
    part.strong && "font-medium text-coal",
    part.em && "italic",
    part.num && "font-bold tracking-[0.005em] whitespace-nowrap text-gold",
    part.href && "text-gold underline underline-offset-4 transition-colors hover:text-coal",
  ]
    .filter(Boolean)
    .join(" ");
  if (!part.href) return <span className={className}>{part.text}</span>;
  return (
    <a href={part.href} className={className} {...(part.blank && { target: "_blank", rel: "noopener noreferrer" })}>
      {part.text}
    </a>
  );
}

function InlineText({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") return part;
        if ("text" in part) return <RichText key={i} part={part} />;
        if ("strong" in part)
          return (
            <strong key={i} className="font-medium text-coal">
              {part.strong}
            </strong>
          );
        return (
          <span key={i} className="font-bold tracking-[0.005em] whitespace-nowrap text-gold">
            {part.num}
          </span>
        );
      })}
    </>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className={pClass}>
          <InlineText parts={block.content} />
        </p>
      );
    case "h2":
      return (
        <h2 className="mt-16 mb-6 border-l-[3px] border-gold pl-[18px] font-display text-[clamp(28px,3.4vw,36px)] leading-[1.2] font-medium tracking-[-0.01em] text-balance text-coal">
          {block.text}
        </h2>
      );
    case "h3":
      return <h3 className="mt-9 mb-3.5 text-xl font-semibold tracking-[-0.005em] text-coal">{block.text}</h3>;
    case "stats":
      return (
        <div className="my-9 grid grid-cols-3 gap-0.5 border border-gold/30 bg-gold/15 max-[900px]:grid-cols-1">
          {block.items.map((s) => (
            <div key={s.label} className="bg-white px-[22px] py-7 text-center">
              <div className="mb-2 text-[34px] leading-none font-bold text-gold">{s.value}</div>
              <div className="text-xs font-semibold tracking-[0.12em] text-coal/82 uppercase">{s.label}</div>
            </div>
          ))}
        </div>
      );
    case "table":
      return (
        <div className="my-8 overflow-x-auto border border-coal/12">
          <table className="w-full min-w-[360px] border-collapse">
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th
                    key={h}
                    className="border-b border-gold/30 bg-white px-5 py-[18px] text-left text-xs font-bold tracking-[0.12em] text-gold uppercase max-[680px]:px-3.5 max-[680px]:py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")} className="border-b border-coal/[0.075] last:border-b-0">
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={`px-5 py-4 text-base max-[680px]:px-3.5 max-[680px]:py-3 ${
                        i === row.length - 1 ? "font-bold text-gold max-[680px]:text-[15px]" : "text-coal/90"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "ul":
      return (
        <ul className="mt-2 mb-7">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="relative mb-2.5 pl-7 text-lg leading-[1.85] text-coal/88 before:absolute before:left-0 before:font-semibold before:text-gold before:content-['—'] max-[680px]:text-[17px] max-[680px]:leading-[1.8]"
            >
              <InlineText parts={item} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-2 mb-7 list-decimal pl-7 marker:font-semibold marker:text-gold">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="mb-2.5 text-lg leading-[1.85] text-coal/88 max-[680px]:text-[17px] max-[680px]:leading-[1.8]"
            >
              <InlineText parts={item} />
            </li>
          ))}
        </ol>
      );
    case "image":
      return (
        <figure className="my-10">
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(max-width: 760px) 100vw, 664px"
            className="h-auto w-full"
          />
          {block.caption && (
            <figcaption className="mt-3.5 text-center text-[13px] text-coal/65 italic">{block.caption}</figcaption>
          )}
        </figure>
      );
    case "quote":
      return (
        <blockquote className="relative my-12 border-l-[3px] border-gold bg-white px-9 py-8 before:absolute before:-top-3 before:left-6 before:font-display before:text-[80px] before:leading-none before:text-gold before:opacity-30 before:content-['“']">
          <p className="mb-3.5 font-display text-[23px] leading-[1.55] font-medium text-coal italic">{block.text}</p>
          <footer className="text-[12.5px] font-semibold tracking-[0.12em] text-gold uppercase">{block.cite}</footer>
        </blockquote>
      );
  }
}

/** Cuerpo del artículo a partir de los bloques de `Article["body"]`. */
export function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </>
  );
}
