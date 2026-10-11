// Shows one generated result in the right shape for its type.
// Each block of text gets its own Copy button.
export default function ResultView({ result, onCopy }) {
  // Facebook ad: headline, main text, button
  if (result.headline) {
    return (
      <div className="flex flex-col">
        <Block label="Headline" text={result.headline} onCopy={onCopy} limit={40} />
        <Block label="Main text" text={result.primary_text} onCopy={onCopy} limit={125} />
        <Block label="Button" text={result.call_to_action} onCopy={onCopy} />
      </div>
    )
  }

  // Captions: three options
  if (result.captions) {
    return (
      <div className="flex flex-col">
        {result.captions.map((caption, i) => (
          <Block key={i} label={`Caption ${i + 1}`} text={caption} onCopy={onCopy} limit={2200} />
        ))}
      </div>
    )
  }

  // Hashtags: one set you copy together
  if (result.hashtags) {
    return <Block label="Your hashtags" text={result.hashtags.join(' ')} onCopy={onCopy} />
  }

  // Email subjects: five options
  if (result.subject_lines) {
    return (
      <div className="flex flex-col">
        {result.subject_lines.map((line, i) => (
          <Block key={i} label={`Subject ${i + 1}`} text={line} onCopy={onCopy} limit={50} />
        ))}
      </div>
    )
  }

  // 4-week plan: the goal, then one card per week
  if (result.weeks) {
    return (
      <div className="flex flex-col gap-5">
        {result.goal && <Block label="Goal for the month" text={result.goal} onCopy={onCopy} />}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.weeks.map((week) => (
            <article key={week.week} className="border border-line p-5 flex flex-col gap-3">
              <p className="eyebrow text-muted">Week {week.week}</p>
              <h3 className="text-[22px] leading-tight">{week.focus}</h3>
              <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[14px]">
                {(week.actions ?? []).map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ul>
              {week.channels && <p className="eyebrow text-muted">{[].concat(week.channels).join(' · ')}</p>}
            </article>
          ))}
        </div>
      </div>
    )
  }

  // Anything unexpected: show it as plain text rather than crashing
  return <p className="whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</p>
}

// One labelled piece of text, with a character count and a Copy button
function Block({ label, text, onCopy, limit }) {
  const length = text?.length ?? 0
  return (
    <div className="py-5 border-b border-line flex flex-col gap-2.5 last:border-b-0">
      <p className="eyebrow text-muted">{label}</p>
      <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <span className={`text-[12px] ${limit && length > limit ? 'text-error' : 'text-muted'}`}>
          {length}
          {limit ? ` / ${limit.toLocaleString()} characters` : ' characters'}
        </span>
        <button
          type="button"
          onClick={() => onCopy(text)}
          className="eyebrow min-h-9 px-3.5 border border-ink cursor-pointer transition-transform duration-[420ms] ease-spring hover:scale-105 active:scale-95"
        >
          Copy
        </button>
      </div>
    </div>
  )
}