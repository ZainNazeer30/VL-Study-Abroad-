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
              className="mb-3 mt-12 scroll-mt-28 text-[2rem] leading-none text-navy first:mt-0 sm:text-[2.5rem]"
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
            <p key={i} className="m-0 mb-4 text-[1.0625rem] leading-[1.7] text-ink">
              {b.p}
            </p>
          )
        if (b.ul)
          return (
            <ul key={i} className="plain-list">
              {b.ul.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )
        if (b.ol)
          return (
            <ol key={i} className="post-steps">
              {b.ol.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ol>
          )
        if (b.note)
          return (
            <p key={i} className="callout my-6!">
              {b.note}
            </p>
          )
        if (b.cta)
          return (
            <p key={i} className="m-0 mb-4 text-[1.0625rem] leading-[1.7] text-ink">
              <Link to={b.cta.to} className="link">
                {b.cta.text}
              </Link>
              {b.cta.after ? ` ${b.cta.after}` : null}
            </p>
          )
        if (b.source)
          return (
            <p key={i} className="m-0 mb-4 text-slate">
              Official source:{' '}
              <a href={b.source.url} target="_blank" rel="noreferrer" className="link">
                {b.source.label}
              </a>
            </p>
          )
        if (b.table)
          return (
            <div key={i} className="table-wrap my-6">
              <table>
                <thead>
                  <tr>
                    {b.table.head.map((h, j) => (
                      <th key={j} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.table.rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k} data-label={b.table.head[k]}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        return null
      })}
    </div>
  )
}
