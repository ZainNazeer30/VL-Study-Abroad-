/** What the AI teacher sends back for an essay or a spoken answer. */
export default function Marks({ marks, children }) {
  return (
    <div className="marks">
      <div className="marks-band">
        <p>Estimated band</p>
        <strong>{marks.band.toFixed(1)}</strong>
        <ul>
          {marks.marks.map((m) => (
            <li key={m.name}>
              <span>
                {m.name} <b>{m.band}</b>
              </span>
              <i>
                <i style={{ width: `${(m.band / 9) * 100}%` }} />
              </i>
            </li>
          ))}
        </ul>
        <small>A computer worked this out. A real examiner may give a different band.</small>
      </div>
      <div className="marks-notes">
        {children}
        {marks.good && (
          <section>
            <h4>What you did well</h4>
            <p>{marks.good}</p>
          </section>
        )}
        {marks.fixes.length > 0 && (
          <section>
            <h4>Correct these first</h4>
            <ul className="fixes">
              {marks.fixes.map((f) => (
                <li key={f.wrong}>
                  <del>{f.wrong}</del>
                  <ins>{f.better}</ins>
                  <p>{f.why}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h4>Why you got these marks</h4>
          <dl>
            {marks.marks.map((m) => (
              <div key={m.name}>
                <dt>{m.name}</dt>
                <dd>{m.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        {marks.next.length > 0 && (
          <section>
            <h4>Practise this next</h4>
            <ul className="dots">
              {marks.next.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        )}
        {marks.example && (
          <section>
            <h4>Your idea in better English</h4>
            <p className="example">{marks.example}</p>
          </section>
        )}
      </div>
    </div>
  )
}
