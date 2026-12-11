"use client";

import { useState } from "react";
import Link from "next/link";
import { site, whatsappUrl } from "@/lib/site";
import { WhatsApp } from "@/components/ui/Icons";
import { FLOWS, FLOW_TABS, type FlowId, type FlowStep } from "./content";

function Timeline({ steps }: { steps: FlowStep[] }) {
  return (
    <ol className="relative mx-auto max-w-[900px] pl-[92px] before:absolute before:top-7 before:bottom-7 before:left-[27px] before:w-0.5 before:bg-[linear-gradient(180deg,var(--color-gold),rgba(201,169,110,0.25))] max-[900px]:pl-[62px] max-[900px]:before:left-5">
      {steps.map((s, i) => (
        <li
          key={s.title}
          style={{ animationDelay: `${i * 0.08}s` }}
          className="relative mb-[22px] animate-[fade-up_0.6s_cubic-bezier(0.25,0.46,0.45,0.94)_both] border border-l-[3px] border-coal/6 border-l-gold bg-white px-8 py-[26px] shadow-[0_12px_34px_rgba(20,20,18,0.07)] transition-[transform,box-shadow] duration-300 last:mb-0 hover:translate-x-1 hover:shadow-[0_18px_44px_rgba(20,20,18,0.12)] max-[700px]:p-5"
        >
          <span
            aria-hidden
            className="absolute top-[22px] -left-[92px] flex size-14 items-center justify-center rounded-full bg-coal text-[19px] font-bold tracking-[0.02em] text-[#e6cf9f] shadow-[0_0_0_6px_var(--color-ivory-2)] max-[900px]:-left-[62px] max-[900px]:size-[42px] max-[900px]:text-[15px] max-[700px]:top-[18px]"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="mb-2 text-[12.5px] font-bold tracking-[0.16em] text-[#8a6a2f] uppercase">
            Paso {i + 1} · {s.tag}
          </div>
          <h4 className="mb-3 text-[clamp(21px,2.1vw,25px)] leading-[1.3] font-semibold tracking-[-0.01em] text-coal">
            {s.title}
          </h4>
          <p className="max-w-[660px] text-[16.5px] leading-[1.75] text-pretty text-[#3a3a36] max-[900px]:text-base">
            {s.desc}
          </p>
          {s.wa && (
            <a
              href={whatsappUrl(s.wa)}
              target="_blank"
              rel="noopener"
              className="group mt-[18px] inline-flex items-center gap-4 bg-whatsapp py-3.5 pr-5 pl-3.5 text-white shadow-[0_10px_26px_rgba(37,211,102,0.3)] transition-all duration-250 hover:-translate-y-0.5 hover:bg-[#1ebe5b] hover:shadow-[0_14px_32px_rgba(37,211,102,0.4)]"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/20">
                <WhatsApp size={22} />
              </span>
              <span>
                <b className="block text-[15px] font-bold tracking-[0.02em]">Escríbenos por WhatsApp</b>
                <small className="mt-0.5 block text-[12.5px] opacity-90">{site.phoneDisplay} · te respondemos al tiro</small>
              </span>
              <span aria-hidden className="ml-1.5 text-xl font-bold transition-transform duration-250 group-hover:translate-x-1">
                →
              </span>
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}

/** "El proceso, paso a paso": pestañas comprar / arrendar / publicar. */
export function ProcessTabs() {
  const [tab, setTab] = useState<FlowId>("comprar");
  const current = FLOW_TABS.find((t) => t.id === tab) ?? FLOW_TABS[0];

  return (
    <>
      <div className="mt-11 mb-16 flex justify-center max-[900px]:mt-8 max-[900px]:mb-12">
        <div
          role="tablist"
          aria-label="Elige tu proceso"
          className="inline-flex gap-1.5 rounded-[40px] border border-coal/14 bg-white p-1.5 shadow-[0_10px_30px_rgba(20,20,18,0.08)] max-[900px]:w-full max-[900px]:flex-col max-[900px]:rounded-[18px]"
        >
          {FLOW_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active}
                aria-controls="proceso-panel"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2.5 rounded-[30px] px-[26px] py-[15px] text-[13px] font-semibold tracking-[0.08em] uppercase transition-colors duration-250 max-[900px]:justify-center max-[900px]:rounded-[13px] max-[900px]:px-[18px] max-[900px]:text-[12.5px] ${
                  active ? "bg-coal text-ivory" : "text-[#3a3a36] hover:text-coal"
                }`}
              >
                <span aria-hidden className={`size-3 shrink-0 rounded-full shadow-[0_0_0_1px_rgba(128,128,128,0.55)] ${t.dot}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div key={tab} id="proceso-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="animate-fade-in">
        <Timeline steps={FLOWS[tab]} />
        <div className="mt-10 border-t border-coal/14 pt-12 text-center">
          <Link
            href={current.cta.href}
            className="inline-flex items-center justify-center gap-2.5 border border-coal bg-coal px-[34px] py-[17px] text-[12.5px] font-semibold tracking-[0.14em] text-ivory uppercase transition-all duration-250 hover:bg-transparent hover:text-coal"
          >
            {current.cta.label}
          </Link>
        </div>
      </div>
    </>
  );
}
