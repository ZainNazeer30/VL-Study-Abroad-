const base =
  'w-full px-3.5 py-3.5 rounded-md border border-line text-sm bg-white text-ink ' +
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ' +
  'focus:border-navy aria-[invalid=true]:border-rust'

export function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  inputMode,
  required = false,
  hint,
  invalid = false,
  // A message shown right under this field while it is invalid (the form's own message stays too).
  error = '',
  maxLength,
  className = '',
  as = 'input',
  rows,
  children,
}) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = invalid && error ? `${id}-error` : undefined
  const Tag = as
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-navy mb-1.5">
        {label}
        {required && (
          <span className="text-rust ml-0.5" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      <Tag
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        type={as === 'input' ? type : undefined}
        rows={rows}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
        className={`${base} ${as === 'textarea' ? 'resize-y' : ''}`}
      >
        {children}
      </Tag>
      {errorId && (
        <p id={errorId} className="text-sm font-medium text-rust mt-1.5 m-0">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-xs text-slate mt-1 m-0">
          {hint}
        </p>
      )}
    </div>
  )
}

// A <select> needs the same label treatment. The first <option> is the prompt, and it carries
// value="" so validation can tell "not chosen yet" from a real answer.
export function SelectField({
  id,
  label,
  value,
  onChange,
  required = false,
  prompt,
  options,
  invalid = false,
  // The message for this field while it is invalid, shown once, right under it.
  error = '',
  className = '',
}) {
  const errorId = invalid && error ? `${id}-error` : undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-navy mb-1.5">
        {label}
        {required && (
          <span className="text-rust ml-0.5" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={errorId}
        className={base}
      >
        <option value="">{prompt}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {errorId && (
        <p id={errorId} className="text-sm font-medium text-rust mt-1.5 m-0">
          {error}
        </p>
      )}
    </div>
  )
}

export function Honeypot({ value, onChange }) {
  return (
    <div className="absolute w-px h-px -m-px overflow-hidden" aria-hidden="true">
      <label htmlFor="company">Company (leave this empty)</label>
      <input id="company" name="company" value={value} onChange={onChange} tabIndex={-1} autoComplete="off" />
    </div>
  )
}
