"use client";

import { useState } from "react";
import { CheckIcon, LinkIcon, WhatsAppIcon } from "../../_components/icons";

const btn =
  "flex size-[38px] items-center justify-center border transition-all duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";

/** Compartir por WhatsApp y copiar el enlace del artículo. */
export function ShareButtons({ shareText }: { shareText: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <div className="ml-auto flex gap-2 max-[680px]:mt-2 max-[680px]:ml-0 max-[680px]:w-full">
      <a
        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
        target="_blank"
        rel="noopener"
        aria-label="Compartir por WhatsApp"
        className={`${btn} border-coal/18 text-coal/70 hover:border-gold hover:bg-gold/5 hover:text-gold`}
      >
        <WhatsAppIcon size={16} />
      </a>
      <button
        type="button"
        onClick={copyLink}
        aria-label="Copiar enlace"
        title={copied ? "¡Copiado!" : "Copiar enlace"}
        className={`${btn} ${
          copied
            ? "border-gold bg-gold text-coal"
            : "border-coal/18 text-coal/70 hover:border-gold hover:bg-gold/5 hover:text-gold"
        }`}
      >
        {copied ? <CheckIcon /> : <LinkIcon />}
      </button>
    </div>
  );
}
