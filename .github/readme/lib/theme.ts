/**
 * Ink and paper.
 *
 * The paper matches GitHub's own page colour, so each image reads as part of
 * the README and not as a card on top of it. Every image carries both
 * palettes and switches on the viewer's colour scheme. The paper is still
 * painted, so a viewer whose GitHub theme and system theme disagree gets a
 * readable drawing.
 *
 * Blue is spent in one place only: the marker that shows where a session is.
 */

export type Layout = 'wide' | 'mid' | 'narrow';

const PALETTE = {
  paper: ['#ffffff', '#0d1117'],
  ink: ['#101214', '#f0f3f6'],
  /** Reading text. */
  soft: ['#434a54', '#b1bac4'],
  /** Small labels. Still passes 4.5:1 on paper. */
  faint: ['#626a75', '#8d96a0'],
  /** The part of the track a session has not reached yet. */
  hair: ['#d7dce2', '#2a313b'],
  /** The marker. */
  blue: ['#0b5cff', '#6da0ff'],
} as const;

type Role = keyof typeof PALETTE;

function declarations(index: 0 | 1): string {
  return (Object.keys(PALETTE) as Role[]).map((role) => `--${role}:${PALETTE[role][index]}`).join(';');
}

/** Custom properties for both colour schemes. */
export const PALETTE_CSS = `:root{${declarations(0)}}
@media (prefers-color-scheme:dark){:root{${declarations(1)}}}`;

/** Colour roles, as references the drawing code can put straight into attributes. */
export const INK = {
  paper: 'var(--paper)',
  ink: 'var(--ink)',
  soft: 'var(--soft)',
  faint: 'var(--faint)',
  hair: 'var(--hair)',
  blue: 'var(--blue)',
} as const;

export const LAYOUTS: Layout[] = ['wide', 'mid', 'narrow'];

/**
 * View-box width for each layout. The README picks a drawing by viewport
 * width, and on a repository page the README column does not grow steadily
 * with the viewport: the sidebar appears at 768px and widens at 1012px.
 * Measured on github.com, the column is the viewport minus 66px up to 543px,
 * minus 98px up to 767px, minus 377px up to 1011px and minus 457px above
 * that, to a ceiling of 838px.
 *
 *   wide    columns from about 660px  (viewports from 1118px)
 *   mid     columns of 446 to 669px   (viewports 544-767px and 840-1117px)
 *   narrow  columns up to 477px       (viewports up to 543px and 768-839px)
 *
 * Text sizes are chosen for the narrow end of each range. In the wide and
 * mid drawings the smallest label is 11px or more. In the narrow drawing the
 * labels reach 11px on viewports of 353px and wider, and the descriptions
 * reach 12px from 354px. On a 320px phone they come out at about 9.7px and
 * 10.6px.
 */
export const WIDTH: Record<Layout, number> = { wide: 960, mid: 760, narrow: 600 };

/** Embedded faces first, then the platform's own if the data fonts are refused. */
export const SANS_STACK =
  "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const MONO_STACK = "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

