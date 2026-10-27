// Native <details> keeps every answer in the HTML, which the FAQ structured data relies on,
// and needs no JavaScript to open.
export default function Faq({ items, defaultOpen = -1 }) {
  return (
    <div className="border-t border-line">
      {items.map((it, i) => (
        <details key={it.q} open={i === defaultOpen} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-xl leading-none text-gold-ink group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="m-0 max-w-[42em] pb-5 leading-relaxed">{it.a}</p>
        </details>
      ))}
    </div>
  )
}
