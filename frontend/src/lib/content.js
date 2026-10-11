// Shared facts about the five tools, plus small helpers for saved content.
// Used by the History list and the History item page.

// In the same order as the dashboard. Class names are written out in full so Tailwind can find them.
export const TOOL_LIST = [
  { slug: 'facebook_ad', num: 'I', name: 'Facebook ad', dot: 'bg-sky', bar: 'border-t-sky', path: '/create/facebook-ad' },
  { slug: 'social_caption', num: 'II', name: 'Captions', dot: 'bg-lavender', bar: 'border-t-lavender', path: '/create/captions' },
  { slug: 'hashtag_set', num: 'III', name: 'Hashtags', dot: 'bg-mint', bar: 'border-t-mint', path: '/create/hashtags' },
  { slug: 'email_subject', num: 'IV', name: 'Email subjects', dot: 'bg-peach', bar: 'border-t-peach', path: '/create/email-subjects' },
  { slug: 'campaign_strategy', num: 'V', name: '4-week plan', dot: 'bg-lemon', bar: 'border-t-lemon', path: '/create/campaign-plan' },
]

// The same list, but you can look a tool up by its slug: TOOL_INFO['hashtag_set'].name
export const TOOL_INFO = Object.fromEntries(TOOL_LIST.map((tool) => [tool.slug, tool]))

// The first readable line of a saved result. output_text is a JSON string, so we parse it.
export function firstLine(item) {
  try {
    const out = JSON.parse(item.output_text)
    if (out.headline) return out.headline
    if (out.captions) return out.captions[0]
    if (out.hashtags) return out.hashtags.slice(0, 6).join(' ')
    if (out.subject_lines) return out.subject_lines[0]
    if (out.goal) return out.goal
  } catch {
    // Edited text may no longer be JSON, so we show it as it is
  }
  return item.output_text
}

// "2026-10-08T…" becomes "8 Oct 2026"
export function shortDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}