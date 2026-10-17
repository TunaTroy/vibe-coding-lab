// ĐỀ XUẤT: merge into theme.extend in Tailwind 3.4.19; do not replace config.
// Scope contains space-separated RGB channels, so opacity modifiers work.
const color = role => `rgb(var(--dna-${role}) / <alpha-value>)`;
export const matchbookTheme = {
  colors: Object.fromEntries([
    'canvas', 'shell', 'shell-raised', 'surface', 'elevated', 'reading', 'subtle',
    'ink', 'secondary', 'muted', 'inverse', 'inverse-muted', 'border', 'divider',
    'control-border', 'brand', 'brand-hover', 'brand-active', 'accent', 'accent-ink',
    'accent-soft', 'selected', 'selected-soft', 'success', 'success-soft',
    'warning', 'warning-soft', 'error', 'error-soft', 'info', 'info-soft',
    'disabled', 'disabled-ink', 'focus', 'focus-inverse', 'overlay',
  ].map(role => [`dna-${role}`, color(role)])),
  fontFamily: { 'dna': ['Inter', 'system-ui', 'sans-serif'] },
  fontSize: {
    'dna-display': ['clamp(1.75rem, 3.05vw, 2.75rem)', { lineHeight: '1.15', fontWeight: '900', letterSpacing: '-.025em' }],
    'dna-reading': ['1.125rem', { lineHeight: '1.65' }],
  },
  borderRadius: { 'dna-control': 'var(--dna-radius-control)', 'dna-panel': 'var(--dna-radius-panel)', 'dna-sheet': 'var(--dna-radius-sheet)' },
  boxShadow: { 'dna-raised': 'var(--dna-shadow-raised)', 'dna-dialog': 'var(--dna-shadow-dialog)' },
};
// Existing config: theme: { extend: { ...existingTheme, ...mergeMatchbook } }
// Deep-merge each colors/fontFamily/fontSize/... key. Keep content and plugins.
// Example literal classes: bg-dna-shell/95 text-dna-ink rounded-dna-panel.
// Never build runtime classes such as `bg-dna-${status}`; use a static map.
