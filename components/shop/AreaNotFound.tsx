import { missingAreaWhatsappUrl } from "@/lib/whatsapp";

/**
 * Shown inside the delivery-area dropdown when the typed text matches no area.
 * "contact us" is a highlighted link that opens the brand's WhatsApp chat with a pre-filled "can't find my area" message.
 */
export default function AreaNotFound({ query }: { query?: string }) {
  return (
    <div className="px-4 py-4 text-center" role="status">
      <p className="text-sm font-medium text-[var(--ink)]">No results found</p>
      <p className="mt-1.5 text-sm text-[var(--dim)]">
        Can&apos;t find your area,{" "}
        <a
          href={missingAreaWhatsappUrl(query)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-md px-1.5 py-0.5 font-semibold underline underline-offset-2 transition-opacity hover:opacity-75"
          style={{
            color: "var(--accent)",
            background: "color-mix(in srgb, var(--accent) 12%, transparent)",
          }}
        >
          contact us
        </a>
        .
      </p>
    </div>
  );
}
