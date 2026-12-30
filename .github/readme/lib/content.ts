/**
 * Every word the images print, in one place.
 *
 * The README repeats these in Markdown, so nothing lives only in a picture.
 */

export const MAST_LEFT = 'IAYVOUB / CLAUDE-ENGINEERING';
/** The phone drawing sets its labels larger, so its running head names the repo only. */
export const MAST_LEFT_SHORT = 'CLAUDE-ENGINEERING';
export const MAST_RIGHT = 'MIT LICENCE';
export const TITLE = ['Claude Code', 'engineering harness'] as const;
export const THESIS =
  'Stop chatting with AI. Start engineering with it. This is how one session runs.';
export const LOOP_LABEL = 'NEXT SESSION STARTS HERE';

export interface Station {
  slug: string;
  number: string;
  /** The label on the track. */
  word: string;
  /** What happens there. Also the section heading in the README. */
  name: string;
  detail: string;
  /** The file or setting that does it, as it sits in a project using the harness. */
  file: string;
}

export const STATIONS: Station[] = [
  {
    slug: 'start',
    number: '01',
    word: 'START',
    name: 'Load the retro',
    detail: 'A hook loads the last retro and the memory index.',
    file: 'session-start.sh',
  },
  {
    slug: 'plan',
    number: '02',
    word: 'PLAN',
    name: 'The hub decides',
    detail: 'The main session owns the plan and the limits.',
    file: 'CLAUDE.md',
  },
  {
    slug: 'delegate',
    number: '03',
    word: 'DELEGATE',
    name: 'Spokes do legwork',
    detail: 'Subagents search, test and read the docs.',
    file: '.claude/agents/',
  },
  {
    slug: 'verify',
    number: '04',
    word: 'VERIFY',
    name: 'Show the output',
    detail: 'Nothing is done until the check has run.',
    file: '[verify-command]',
  },
  {
    slug: 'stop',
    number: '05',
    word: 'STOP',
    name: 'Write the retro',
    detail: 'A hook asks for the retro before it stops.',
    file: 'stop-retro.sh',
  },
];
