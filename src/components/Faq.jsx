// Native <details> keeps every answer in the HTML, which the FAQ structured data relies on,
// and needs no JavaScript to open.
export default function Faq({ items, defaultOpen = -1 }) {
  return (
    <div className="faq">
      {items.map((it, i) => (
        <details key={it.q} open={i === defaultOpen}>
          <summary>{it.q}</summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  )
}
