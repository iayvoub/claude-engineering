import { LOOP_LABEL, MAST_LEFT, MAST_LEFT_SHORT, MAST_RIGHT, STATIONS, THESIS, TITLE } from './content.ts';
import { CAP_HEIGHT, LABEL_TRACKING, measure, n, paragraph, svgDocument, text, wrap, wrapBalanced } from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * The opening image: the title, then one session drawn as a closed track.
 *
 * Wide, the five stations sit along a heavy top line and a thin return path
 * closes the loop underneath. In the mid and narrow drawings the same track
 * runs down the page, as a timetable and as a list.
 *
 * One blue marker travels the loop and rests at each station. It is the only
 * thing that moves. It starts and ends on station one, and it stops there
 * after three laps, because nothing inside an image can be paused.
 */

const TITLE_FACE = { weight: 800 as const, tracking: -0.035 };
const NAME_FACE = { weight: 800 as const, tracking: -0.02 };
const LABEL = { mono: true, weight: 500 as const, tracking: LABEL_TRACKING };
/** Weight of the track a session runs along, against the 1.5 of the way back. */
const TRACK = 5;

interface Drawn {
  body: string;
  height: number;
  css: string;
}

/** Largest size, up to a ceiling, at which the longest title line fits. */
function titleSize(maxWidth: number, ceiling: number): number {
  let size = ceiling;
  while (size > 30 && Math.max(...TITLE.map((line) => measure(line, size, TITLE_FACE))) > maxWidth) size -= 1;
  return size;
}

/** Keyframes that walk the marker round the loop, pausing at each station. */
function loopKeyframes(stops: [number, number][], corners: [number, number][]): string {
  const frames: string[] = [];
  const rest = 9;
  const hop = 5;
  let at = 0;
  const put = (percent: number, [x, y]: [number, number]): void => {
    frames.push(`${n(percent)}%{transform:translate(${n(x)}px,${n(y)}px)}`);
  };
  stops.forEach((stop, index) => {
    put(at, stop);
    at += rest;
    put(at, stop);
    if (index < stops.length - 1) at += hop;
  });
  // What is left of the cycle carries the marker back along the return path.
  const each = (100 - at) / (corners.length + 1);
  for (const corner of corners) {
    at += each;
    put(at, corner);
  }
  put(100, stops[0] ?? [0, 0]);
  return `@keyframes run{${frames.join('')}}`;
}

function marker(x: number, y: number, radius: number): string {
  return `<g transform="translate(${n(x)} ${n(y)})"><circle class="run" r="${radius}" fill="${INK.blue}" stroke="${INK.paper}" stroke-width="${n(radius * 0.4)}"/></g>`;
}

function thin(d: string): string {
  return `<path d="${d}" fill="none" stroke="${INK.ink}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
}

function masthead(width: number, size: number, baseline: number, ruleY: number, ruleH: number, left = MAST_LEFT): string {
  const label = { ...LABEL, size };
  return [
    text(0, baseline, left, label),
    text(width, baseline, MAST_RIGHT, { ...label, anchor: 'end' }),
    `<rect y="${ruleY}" width="${width}" height="${ruleH}" fill="${INK.ink}"/>`,
  ].join('\n');
}

function wide(): Drawn {
  const width = WIDTH.wide;
  const parts: string[] = [masthead(width, 16.5, 26, 42, 4)];
  const label = { ...LABEL, size: 16.5 };

  // Title on the left, the thesis on the right, sharing the last baseline.
  const size = titleSize(580, 64);
  const first = 46 + 38 + size * CAP_HEIGHT;
  const second = first + size * 1.04;
  parts.push(text(-2, first, TITLE[0], { ...TITLE_FACE, size }));
  parts.push(text(-2, second, TITLE[1], { ...TITLE_FACE, size }));
  const thesis = wrapBalanced(THESIS, 22, 316);
  parts.push(paragraph(644, second - (thesis.length - 1) * 32, thesis, 32, { size: 22, fill: INK.soft }));

  // The track.
  const inset = 24;
  const column = 160;
  const pitch = (width - 2 * inset - column) / (STATIONS.length - 1);
  const top = second + 66;
  const line = top + 42;
  const names = STATIONS.map((station) => wrapBalanced(station.name, 26, column, NAME_FACE));
  const details = STATIONS.map((station) => wrap(station.detail, 19.5, column));
  const nameRows = Math.max(...names.map((lines) => lines.length));
  const detailRows = Math.max(...details.map((lines) => lines.length));
  const nameY = line + 66;
  const detailY = nameY + (nameRows - 1) * 30 + 36;
  const fileY = detailY + (detailRows - 1) * 26 + 36;
  const bottom = fileY + 44;

  parts.push(thin(`M1 ${n(line)}V${n(bottom)}H${width - 1}V${n(line)}`));
  parts.push(`<rect y="${n(line - TRACK / 2)}" width="${width}" height="${TRACK}" fill="${INK.ink}"/>`);
  STATIONS.forEach((station, index) => {
    const x = inset + index * pitch;
    parts.push(text(x, top + 14, `${station.number} ${station.word}`, { ...label, fill: INK.faint }));
    parts.push(`<path d="M${n(x)} ${n(line)}v32" stroke="${INK.ink}" stroke-width="2"/>`);
    parts.push(paragraph(x, nameY, names[index] ?? [], 30, { ...NAME_FACE, size: 26 }));
    parts.push(paragraph(x, detailY, details[index] ?? [], 26, { size: 19.5, fill: INK.soft }));
    parts.push(text(x, fileY, station.file, { size: 16, mono: true, fill: INK.faint }));
  });
  // The way back, marked with the direction of travel.
  const loopWidth = measure(LOOP_LABEL, 16.5, label) + 32;
  const loopLeft = width / 2 - loopWidth / 2;
  parts.push(`<rect x="${n(loopLeft)}" y="${n(bottom - 12)}" width="${n(loopWidth)}" height="24" fill="${INK.paper}"/>`);
  parts.push(text(width / 2, bottom + 6, LOOP_LABEL, { ...label, fill: INK.faint, anchor: 'middle' }));
  parts.push(thin(`M${n(loopLeft - 30)} ${n(bottom - 7)}l-9 7l9 7`));
  parts.push(marker(inset, line, 10));

  const drop = bottom - line;
  const stops = STATIONS.map((_, index): [number, number] => [index * pitch, 0]);
  const corners: [number, number][] = [
    [width - 1 - inset, 0],
    [width - 1 - inset, drop],
    [1 - inset, drop],
    [1 - inset, 0],
  ];
  return { body: parts.join('\n'), height: bottom + 24, css: loopKeyframes(stops, corners) };
}

/** The track turned to run down the page. Shared by the mid and narrow drawings. */
function vertical(
  top: number,
  pitch: number,
  tail: number,
  labelSize: number,
  row: (y: number, index: number) => string,
): Drawn {
  const main = 34;
  const back = 7;
  const textX = 72;
  const parts: string[] = [];
  // The loop closes a fixed distance under the last station's last line.
  const bottom = top + (STATIONS.length - 1) * pitch + tail;

  parts.push(thin(`M${main} ${n(bottom)}H${back}V${n(top)}H${main}`));
  parts.push(thin(`M${back - 6} ${n((top + bottom) / 2 + 5)}l6 -9l6 9`));
  parts.push(`<rect x="${n(main - TRACK / 2)}" y="${n(top)}" width="${TRACK}" height="${n(bottom - top)}" fill="${INK.ink}"/>`);
  STATIONS.forEach((_, index) => {
    const y = top + index * pitch;
    parts.push(`<path d="M${main} ${n(y)}h28" stroke="${INK.ink}" stroke-width="2"/>`);
    parts.push(row(y, index));
  });
  parts.push(text(textX, bottom + labelSize * 0.36, LOOP_LABEL, { ...LABEL, size: labelSize, fill: INK.faint }));
  parts.push(marker(main, top, 12));

  const stops = STATIONS.map((_, index): [number, number] => [0, index * pitch]);
  const corners: [number, number][] = [
    [0, bottom - top],
    [back - main, bottom - top],
    [back - main, 0],
  ];
  return { body: parts.join('\n'), height: bottom + 34, css: loopKeyframes(stops, corners) };
}

/** A timetable: the station label in one column, what happens and which file in the next. */
function mid(): Drawn {
  const width = WIDTH.mid;
  const parts: string[] = [masthead(width, 19, 28, 46, 5)];
  const label = { ...LABEL, size: 19 };

  const size = titleSize(450, 60);
  const first = 51 + 40 + size * CAP_HEIGHT;
  const second = first + size * 1.04;
  parts.push(text(-2, first, TITLE[0], { ...TITLE_FACE, size }));
  parts.push(text(-2, second, TITLE[1], { ...TITLE_FACE, size }));
  const thesis = wrapBalanced(THESIS, 22, 250);
  parts.push(paragraph(510, second - (thesis.length - 1) * 31, thesis, 31, { size: 22, fill: INK.soft }));

  const nameX = 250;
  const track = vertical(second + 84, 132, 126, 19, (y, index) => {
    const station = STATIONS[index];
    if (!station) return '';
    return [
      text(72, y + 7, `${station.number} ${station.word}`, { ...label, fill: INK.faint }),
      text(nameX, y + 10, station.name, { ...NAME_FACE, size: 30 }),
      text(nameX, y + 46, station.detail, { size: 22, fill: INK.soft }),
      text(nameX, y + 78, station.file, { size: 19, mono: true, fill: INK.faint }),
    ].join('\n');
  });
  return { body: `${parts.join('\n')}\n${track.body}`, height: track.height, css: track.css };
}

function narrow(): Drawn {
  const width = WIDTH.narrow;
  const parts: string[] = [masthead(width, 23, 29, 48, 5, MAST_LEFT_SHORT)];
  const label = { ...LABEL, size: 23 };

  const size = titleSize(594, 66);
  const first = 53 + 44 + size * CAP_HEIGHT;
  const second = first + size * 1.04;
  parts.push(text(-2, first, TITLE[0], { ...TITLE_FACE, size }));
  parts.push(text(-2, second, TITLE[1], { ...TITLE_FACE, size }));
  const thesis = wrapBalanced(THESIS, 28, 590);
  parts.push(paragraph(0, second + 62, thesis, 40, { size: 28, fill: INK.soft }));
  const thesisBottom = second + 62 + (thesis.length - 1) * 40;

  const textX = 72;
  const details = STATIONS.map((station) => wrap(station.detail, 25, width - textX));
  const rows = Math.max(...details.map((lines) => lines.length));
  const fileAt = (lines: number): number => 94 + (lines - 1) * 34 + 41;
  const last = details[details.length - 1]?.length ?? 1;
  const track = vertical(thesisBottom + 84, fileAt(rows) + 64, fileAt(last) + 60, 23, (y, index) => {
    const station = STATIONS[index];
    if (!station) return '';
    return [
      text(textX, y + 8, `${station.number} ${station.word}`, { ...label, fill: INK.faint }),
      text(textX, y + 56, station.name, { ...NAME_FACE, size: 34 }),
      paragraph(textX, y + 94, details[index] ?? [], 34, { size: 25, fill: INK.soft }),
      text(textX, y + fileAt(details[index]?.length ?? 1), station.file, { size: 23, mono: true, fill: INK.faint }),
    ].join('\n');
  });
  return { body: `${parts.join('\n')}\n${track.body}`, height: track.height, css: track.css };
}

const DRAW: Record<Layout, () => Drawn> = { wide, mid, narrow };

export function hero(layout: Layout): string {
  const drawn = DRAW[layout]();
  const steps = STATIONS.map((station) => `${station.number} ${station.name}: ${station.detail}`).join(' ');
  return svgDocument({
    width: WIDTH[layout],
    height: drawn.height,
    title: TITLE.join(' '),
    description: `${THESIS} ${steps} Then the next session starts from that retro.`,
    css: `${drawn.css}
.run{animation:run 18s cubic-bezier(.65,0,.35,1) 3}`,
    body: drawn.body,
  });
}
