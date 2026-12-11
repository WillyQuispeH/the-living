"use client";

import { useRef } from "react";
import { ContactCard } from "./ContactCard";
import { LivingPortrait } from "./LivingPortrait";
import { REVEAL, REVEAL_GLOW, WIPE, delay, useReveal } from "./motion";
import { PORTFOLIO_MAX, type Portfolio } from "./portfolio";
import { PortfolioCard } from "./PortfolioCard";
import { FIRM_STATS, statsFor, thousands, type TeamMember } from "./team";

const SECTION_TITLE =
  "mt-3 mb-[18px] font-display text-[clamp(22px,2.2vw,30px)] font-medium tracking-[-0.01em] text-white";
const EYEBROW = "text-xs font-semibold tracking-[0.2em] text-gold uppercase";

const STATS_COLS: Record<number, string> = {
  1: "grid-cols-[repeat(1,minmax(0,220px))]",
  2: "grid-cols-[repeat(2,minmax(0,220px))]",
};

const contactBtn =
  "inline-flex items-center gap-2.5 border px-5 py-3 text-[12.5px] font-medium tracking-[0.15em] uppercase transition-all duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function BrokerProfile({ member, portfolio }: { member: TeamMember; portfolio: Portfolio }) {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, portfolio.items.length);

  const hasPortfolio = member.portfolio && portfolio.items.length > 0;
  const firstName = member.name.split(" ")[0];
  const mgmt = !member.portfolio;
  const { stats, personal } = statsFor(member);

  return (
    <div ref={root} className="animate-[fade-in_0.5s_both] px-[clamp(24px,4vw,56px)] py-[clamp(32px,4vw,64px)]">
      <section className="relative grid grid-cols-[minmax(280px,380px)_1fr] items-center gap-[clamp(32px,4vw,56px)] max-[1000px]:grid-cols-1 max-[1000px]:gap-6">
        <LivingPortrait member={member} />

        <div className="animate-[fade-up_0.7s_0.1s_both]">
          <p className={EYEBROW}>{member.role}</p>
          <h1
            id="broker-name"
            tabIndex={-1}
            className="mt-2.5 outline-none mb-[18px] font-display text-[clamp(40px,5vw,64px)] leading-[1.05] font-medium tracking-[-0.015em] text-white [text-shadow:0_2px_24px_rgba(10,9,7,0.85)]"
          >
            {member.name}
          </h1>
          <p className="mb-7 max-w-[640px] font-display text-[clamp(18px,1.6vw,22px)] leading-[1.5] font-medium text-pretty text-[#e8e6e0] italic [text-shadow:0_1px_16px_rgba(10,9,7,0.8)]">
            &ldquo;{member.tagline}&rdquo;
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${member.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${contactBtn} border-whatsapp bg-whatsapp text-white hover:border-[#1ebe5a] hover:bg-[#1ebe5a]`}
            >
              <span aria-hidden className="text-[15.5px]">
                ✆
              </span>
              WhatsApp
            </a>
            <a
              href={`mailto:${member.email}`}
              className={`${contactBtn} border-gold/25 bg-transparent text-gold hover:bg-gold hover:text-coal`}
            >
              <span aria-hidden className="text-[15.5px]">
                ✉
              </span>
              Email
            </a>
          </div>

          {typeof member.ufTransadas === "number" && (
            <div className="mt-8 max-w-[560px] border-l-2 border-gold bg-[linear-gradient(90deg,rgba(201,169,110,0.10),rgba(201,169,110,0)_80%)] px-[22px] py-[18px]">
              <p className="text-[11px] font-medium tracking-[0.18em] text-white/55 uppercase">Trayectoria comercial</p>
              <div className="mt-2 flex flex-wrap gap-x-10 gap-y-3.5">
                <div>
                  <p className="mb-1.5 font-display text-[clamp(30px,3vw,42px)] leading-[1.05] font-medium text-gold">
                    +{thousands(member.ufTransadas)} <span className="text-[0.55em] tracking-[0.08em]">UF</span>
                  </p>
                  <p className="text-[14.5px] leading-[1.5] text-[#e8e6e0]">transadas a lo largo de su carrera</p>
                </div>
              </div>
            </div>
          )}

          <dl
            className={`mt-7 grid border-y border-gold/15 ${stats.length < FIRM_STATS.length ? STATS_COLS[stats.length] : "grid-cols-3"}`}
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`flex flex-col-reverse px-4 py-5 text-center ${i < stats.length - 1 ? "border-r border-gold/15" : ""}`}
              >
                <dt className="mt-2 text-[11px] font-medium tracking-[0.15em] text-white/55 uppercase">{s.label}</dt>
                <dd className="font-display text-[clamp(22px,2.2vw,30px)] leading-none font-medium text-gold">{s.n}</dd>
              </div>
            ))}
          </dl>
          {!(mgmt && member.anos) && (
            <p className="mt-2.5 text-right text-[11px] tracking-[0.1em] text-white/35 uppercase">
              {personal ? "Trayectoria personal" : "Indicadores de la firma"}
            </p>
          )}
        </div>
      </section>

      <section className="mt-12" aria-labelledby={`${member.id}-enfoque`}>
        <p data-reveal className={`${EYEBROW} ${REVEAL}`}>
          01 — Expertise
        </p>
        <h2 id={`${member.id}-enfoque`} data-reveal className={`${SECTION_TITLE} ${WIPE}`}>
          Enfoque Profesional
        </h2>
        <ul className="grid grid-cols-4 gap-4 max-[1200px]:grid-cols-2 max-[600px]:grid-cols-1">
          {member.focus.map((f, i) => (
            <li
              key={f.title}
              data-reveal
              style={delay(0.05 + i * 0.09)}
              className={`border border-white/4 bg-[#1e1e1c] p-[18px] ${REVEAL_GLOW}`}
            >
              <span aria-hidden className="mb-2.5 block text-[22px] text-gold">
                {f.icon}
              </span>
              <p className="mb-1.5 font-display text-[17px] leading-[1.2] font-medium text-white">{f.title}</p>
              <p className="text-[13.5px] leading-[1.55] text-white/55">{f.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 grid w-full grid-cols-[minmax(0,1fr)] items-start gap-12">
        {hasPortfolio && (
          <div className="min-w-0">
            <p data-reveal className={`${EYEBROW} ${REVEAL}`}>
              02 — Portafolio
            </p>
            <h2 id={`${member.id}-portafolio`} data-reveal className={`${SECTION_TITLE} ${WIPE}`}>
              Propiedades del Portafolio
            </h2>
            <p data-reveal style={delay(0.06)} className={`mb-5 text-[13.5px] leading-[1.6] text-white/55 ${REVEAL}`}>
              {portfolio.total > PORTFOLIO_MAX
                ? `${PORTFOLIO_MAX} de las ${portfolio.total} propiedades que ${firstName} tiene hoy a su cargo.`
                : `Propiedades que ${firstName} tiene hoy a su cargo.`}
            </p>
            <div className="grid w-full grid-cols-3 gap-[18px] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
              {portfolio.items.map((card, i) => (
                <PortfolioCard key={card.id} card={card} index={i} brokerName={member.name} />
              ))}
            </div>
          </div>
        )}
        <ContactCard member={member} number={hasPortfolio ? "03" : "02"} />
      </section>
    </div>
  );
}
