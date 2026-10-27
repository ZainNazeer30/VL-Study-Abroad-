import { Link } from 'react-router-dom'
import { slugify } from '../lib/slug'

export default function PostBody({ blocks }) {
  return (
    <div className="flex flex-col">
      {blocks.map((b, i) => {
        if (b.h2)
          return (
            <h2
              key={i}
              id={slugify(b.h2)}
              className="font-display font-semibold text-xl sm:text-2xl text-navy mt-8 mb-3 scroll-mt-24"
            >
              {b.h2}
            </h2>
          )
        if (b.h3)
          return (
            <h3 key={i} className="font-display font-semibold text-base sm:text-lg text-navy mt-5 mb-2">
              {b.h3}
            </h3>
          )
        if (b.p)
          return (
            <p key={i} className="text-base leading-relaxed text-ink m-0 mb-4">
              {b.p}
            </p>
          )
        if (b.ul)
          return (
            <ul key={i} className="m-0 mb-4 pl-0 list-none flex flex-col gap-2">
              {b.ul.map((li, j) => (
                <li key={j} className="flex gap-2.5 text-base leading-relaxed text-ink">
                  <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                  <span>{li}</span>
                </li>
              ))}
            </ul>
          )
        if (b.ol)
          return (
            <ol key={i} className="m-0 mb-4 pl-0 list-none flex flex-col gap-2.5">
              {b.ol.map((li, j) => (
                <li key={j} className="flex gap-3 text-base leading-relaxed text-ink">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-gold-soft text-gold-ink font-semibold text-xs flex items-center justify-center mt-0.5">
                    {j + 1}
                  </span>
                  <span>{li}</span>
                </li>
              ))}
            </ol>
          )
        if (b.note)
          return (
            <p key={i} className="my-6 border-l-2 border-gold pl-4 leading-relaxed text-navy">
              {b.note}
            </p>
          )
        if (b.cta)
          return (
            <p key={i} className="text-base leading-relaxed text-ink m-0 mb-4">
              <Link to={b.cta.to} className="font-semibold text-gold-ink underline underline-offset-2">
                {b.cta.text}
              </Link>
              {b.cta.after ? ` ${b.cta.after}` : null}
            </p>
          )
        if (b.source)
          return (
            <div key={i} className="my-5 rounded-md border border-line bg-surface px-4 py-3.5">
              <div className="text-xs font-semibold text-gold-ink mb-1">Official source</div>
              <a
                href={b.source.url}
                target="_blank"
                rel="noreferrer"
                className="text-sm leading-relaxed text-navy underline underline-offset-2 font-medium"
              >
                {b.source.label}
              </a>
            </div>
          )
        if (b.table)
          return (
            <div key={i} className="my-4 -mx-5 sm:mx-0 overflow-x-auto">
              <div className="px-5 sm:px-0 min-w-full inline-block align-middle">
                <table className="min-w-full border border-line rounded-md overflow-hidden text-left border-separate border-spacing-0">
                  <thead>
                    <tr>
                      {b.table.head.map((h, j) => (
                        <th
                          key={j}
                          scope="col"
                          className="bg-surface text-navy font-semibold text-sm px-3.5 py-2.5 border-b border-line whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.table.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((cell, k) => (
                          <td
                            key={k}
                            className={`px-3.5 py-2.5 text-sm leading-snug align-top ${
                              j < b.table.rows.length - 1 ? 'border-b border-line-soft' : ''
                            } ${k === 0 ? 'font-medium text-navy' : 'text-ink'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        return null
      })}
    </div>
  )
}
