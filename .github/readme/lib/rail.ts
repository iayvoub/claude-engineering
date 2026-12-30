import { STATIONS, type Station } from './content.ts';
import { LABEL_TRACKING, n, svgDocument, text } from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * The strip above each step: the same five stations as the opening drawing,
 * with the track drawn heavy up to the one this section covers and the
 * marker resting on it. It tells the reader where they are in a session.
 * Nothing in it moves.
 *
 * The space above the strip is part of the image, so the strip always sits
 * closer to its own heading than to the section before it.
 */

const SHAPE: Record<Layout, { size: number; inset: number; reserve: number; named: boolean }> = {
  // Wide, the stations sit where they do in the opening drawing.
  wide: { size: 16.5, inset: 24, reserve: 160, named: true },
  mid: { size: 19, inset: 16, reserve: 84, named: true },
  // On a phone only the current station is named.
  narrow: { size: 21, inset: 14, reserve: 0, named: false },
};

export function rail(layout: Layout, current: Station): string {
  const width = WIDTH[layout];
  const shape = SHAPE[layout];
  const pitch = (width - 2 * shape.inset - shape.reserve) / (STATIONS.length - 1);
  const lead = 34;
  const line = lead + shape.size + 26;
  const active = STATIONS.findIndex((station) => station.slug === current.slug);
  const reach = shape.inset + active * pitch;
  const label = { size: shape.size, mono: true, tracking: LABEL_TRACKING };
  const parts: string[] = [
    `<rect y="${n(line - 0.75)}" width="${width}" height="1.5" fill="${INK.hair}"/>`,
    `<rect y="${n(line - 2)}" width="${n(reach)}" height="4" fill="${INK.ink}"/>`,
  ];

  STATIONS.forEach((station, index) => {
    const x = shape.inset + index * pitch;
    const here = index === active;
    // The marker stands in for the tick at the current station.
    if (!here) {
      parts.push(`<path d="M${n(x)} ${n(line)}v12" stroke="${index < active ? INK.ink : INK.hair}" stroke-width="2"/>`);
    }
    const words = `${station.number} ${station.word}`;
    if (shape.named) {
      parts.push(text(x, line - 22, words, { ...label, weight: here ? 600 : 500, fill: here ? INK.ink : INK.faint }));
    } else if (here) {
      const late = index >= STATIONS.length - 2;
      parts.push(text(late ? x + 12 : x - 2, line - 24, words, { ...label, weight: 600, anchor: late ? 'end' : 'start' }));
    }
  });
  const radius = layout === 'wide' ? 8 : 10;
  parts.push(
    `<circle cx="${n(reach)}" cy="${n(line)}" r="${radius}" fill="${INK.blue}" stroke="${INK.paper}" stroke-width="${n(radius * 0.4)}"/>`,
  );

  return svgDocument({
    width,
    height: line + 16,
    title: `Step ${active + 1} of ${STATIONS.length}: ${current.word.toLowerCase()}`,
    description: `${current.name}. ${current.detail}`,
    monoOnly: true,
    body: parts.join('\n'),
  });
}
