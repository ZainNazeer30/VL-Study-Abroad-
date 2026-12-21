/** A row of options where one is chosen, for example Italy / France. */
export default function Choices({ name, legend, options, value, set }) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div>
        {options.map(([v, label]) => (
          <label key={v}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => set(v)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
