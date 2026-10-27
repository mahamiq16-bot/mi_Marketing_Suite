import { useId } from 'react'

// One labelled box to type in, in the MI Studio style
function Field({ label, value, onChange, rows = 2, hint }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="eyebrow text-muted">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="w-full p-3 border border-ink bg-paper text-[16px] font-light leading-relaxed outline-none focus:outline-2 focus:outline-offset-2 focus:outline-ink"
      />
      {hint && (
        <p id={`${id}-hint`} className="text-[13px] text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}

// Edit a result piece by piece (headline, each caption, each week...),
// so after saving it still shows in the same layout, not one block of text
export default function EditForm({ value, onChange }) {
  // Change one piece of text, like the headline
  const set = (key, text) => onChange({ ...value, [key]: text })

  // Change one item in a list, like caption 2
  const setItem = (key, index, text) =>
    onChange({ ...value, [key]: value[key].map((old, i) => (i === index ? text : old)) })

  // Change one part of one week, like week 3's focus
  const setWeek = (index, key, part) =>
    onChange({ ...value, weeks: value.weeks.map((week, i) => (i === index ? { ...week, [key]: part } : week)) })

  // Facebook ad
  if ('headline' in value) {
    return (
      <div className="flex flex-col gap-5">
        <Field label="Headline" value={value.headline ?? ''} onChange={(t) => set('headline', t)} />
        <Field label="Main text" value={value.primary_text ?? ''} onChange={(t) => set('primary_text', t)} rows={5} />
        <Field label="Button" value={value.call_to_action ?? ''} onChange={(t) => set('call_to_action', t)} />
      </div>
    )
  }

  // Captions
  if (Array.isArray(value.captions)) {
    return (
      <div className="flex flex-col gap-5">
        {value.captions.map((caption, i) => (
          <Field key={i} label={`Caption ${i + 1}`} value={caption} onChange={(t) => setItem('captions', i, t)} rows={4} />
        ))}
      </div>
    )
  }

  // Hashtags: one box; split by spaces when saved
  if (Array.isArray(value.hashtags)) {
    return (
      <Field
        label="Your hashtags"
        value={value.hashtags.join(' ')}
        onChange={(t) => set('hashtags', t.split(' '))}
        rows={3}
        hint="Put a space between each hashtag."
      />
    )
  }

  // Email subject lines
  if (Array.isArray(value.subject_lines)) {
    return (
      <div className="flex flex-col gap-5">
        {value.subject_lines.map((line, i) => (
          <Field key={i} label={`Subject ${i + 1}`} value={line} onChange={(t) => setItem('subject_lines', i, t)} />
        ))}
      </div>
    )
  }

  // 4-week plan: the goal, then the focus and actions for each week
  if (Array.isArray(value.weeks)) {
    return (
      <div className="flex flex-col gap-5">
        {'goal' in value && (
          <Field label="Goal for the month" value={value.goal ?? ''} onChange={(t) => set('goal', t)} />
        )}
        {value.weeks.map((week, i) => (
          <fieldset key={i} className="border border-line p-4 flex flex-col gap-4">
            <legend className="eyebrow px-2">Week {week.week ?? i + 1}</legend>
            <Field label="Focus" value={week.focus ?? ''} onChange={(t) => setWeek(i, 'focus', t)} />
            <Field
              label="Actions"
              value={(week.actions ?? []).join('\n')}
              onChange={(t) => setWeek(i, 'actions', t.split('\n'))}
              rows={4}
              hint="One action on each line."
            />
          </fieldset>
        ))}
      </div>
    )
  }

  // A shape we don't know: the page shows a plain text box instead
  return null
}