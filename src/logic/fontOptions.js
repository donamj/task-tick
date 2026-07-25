// A handful of app-wide font pairings the person can switch between in
// Settings. Each sets both the "display" (headings) and "body" (everything
// else) CSS font stacks via CSS custom properties, so switching is instant
// and doesn't require touching component code.

export const FONT_OPTIONS = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Fraunces + Inter',
    display: "'Fraunces', serif",
    body: "'Inter', sans-serif"
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Inter throughout',
    display: "'Inter', sans-serif",
    body: "'Inter', sans-serif"
  },
  {
    id: 'serif',
    label: 'Serif',
    description: 'Source Serif 4 throughout',
    display: "'Source Serif 4', serif",
    body: "'Source Serif 4', serif"
  },
  {
    id: 'mono',
    label: 'Mono',
    description: 'JetBrains Mono throughout',
    display: "'JetBrains Mono', monospace",
    body: "'JetBrains Mono', monospace"
  },
  {
    id: 'rounded',
    label: 'Rounded',
    description: 'Quicksand + Nunito',
    display: "'Quicksand', sans-serif",
    body: "'Nunito', sans-serif"
  },
  {
    id: 'patrick',
    label: 'Patrick Hand',
    description: 'Tidy handwriting, throughout',
    display: "'Patrick Hand', cursive",
    body: "'Patrick Hand', cursive"
  },
  {
    id: 'comic',
    label: 'Comic Neue',
    description: 'The nicer Comic Sans, throughout',
    display: "'Comic Neue', cursive",
    body: "'Comic Neue', cursive"
  },
  {
    id: 'caveat',
    label: 'Caveat',
    description: 'Casual sticky-note script, throughout',
    display: "'Caveat', cursive",
    body: "'Caveat', cursive"
  },
  {
    id: 'shadows',
    label: 'Shadows Into Light',
    description: 'Light handwriting, throughout',
    display: "'Shadows Into Light', cursive",
    body: "'Shadows Into Light', cursive"
  }
]

export const DEFAULT_FONT_ID = 'classic'

export function getFontOption(id) {
  return FONT_OPTIONS.find((f) => f.id === id) ?? FONT_OPTIONS.find((f) => f.id === DEFAULT_FONT_ID)
}

/** Applies a font option's display/body stacks as CSS custom properties on the document root. */
export function applyFontOption(id) {
  const option = getFontOption(id)
  document.documentElement.style.setProperty('--font-display', option.display)
  document.documentElement.style.setProperty('--font-body', option.body)
}

export const FONT_SIZE_OPTIONS = [
  { id: 'small', label: 'Small', px: '16px' },
  { id: 'medium', label: 'Medium', px: '18px' },
  { id: 'large', label: 'Large', px: '20px' },
  { id: 'xlarge', label: 'Extra Large', px: '22px' }
]

export const DEFAULT_FONT_SIZE_ID = 'medium'

export function getFontSizeOption(id) {
  return FONT_SIZE_OPTIONS.find((f) => f.id === id) ?? FONT_SIZE_OPTIONS.find((f) => f.id === DEFAULT_FONT_SIZE_ID)
}

/** Sets the root font-size; since Tailwind's spacing/text utilities are rem-based,
 *  this scales the entire UI proportionally, not just body copy. */
export function applyFontSizeOption(id) {
  const option = getFontSizeOption(id)
  document.documentElement.style.setProperty('--font-size-base', option.px)
}
