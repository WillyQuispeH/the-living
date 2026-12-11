import { whatsappUrl } from "@/lib/site";
import { WhatsApp } from "./Icons";

/** Mensaje por defecto del botón flotante (igual al sitio anterior). */
export const WHATSAPP_FLOAT_TEXT = "Hola, me interesa conocer más sobre sus propiedades.";

interface WhatsAppFloatProps {
  /** Texto prellenado del chat. */
  text?: string;
  className?: string;
}

/**
 * Botón flotante de WhatsApp (abajo a la izquierda, 52px).
 * Ya lo monta `MobileShell` en Inicio, Cómo funciona, Equipo y Ofrece tu propiedad.
 */
export function WhatsAppFloat({ text = WHATSAPP_FLOAT_TEXT, className = "" }: WhatsAppFloatProps) {
  return (
    <a
      href={whatsappUrl(text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className={`fixed bottom-7 left-7 z-[998] flex size-[52px] items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_4px_16px_rgba(37,211,102,0.3)] transition-all duration-300 hover:scale-110 hover:shadow-[0_8px_30px_rgba(37,211,102,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
    >
      <WhatsApp size={26} />
    </a>
  );
}
