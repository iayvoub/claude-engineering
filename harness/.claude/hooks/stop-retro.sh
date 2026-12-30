#!/usr/bin/env bash
# Stop hook: asks for a retro before Claude stops, once per day of real work.
#
# It blocks the stop (exit 2) only when all of these hold:
#   - Claude is not already continuing because of this hook
#   - at least MIN_LINES lines changed since the last commit, new files included
#   - docs/retros has no file dated today
# The message on stderr is what Claude reads.

set -u
MIN_LINES=30
root="${CLAUDE_PROJECT_DIR:-$PWD}"
input="$(cat)"

# Never block twice in a row.
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

cd "$root" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

today="$(date +%F)"
for file in docs/retros/"$today"-*.md; do
  [ -e "$file" ] && exit 0
done

changed="$(git diff HEAD --numstat 2>/dev/null | awk '{ total += $1 + $2 } END { print total + 0 }')"
# New files are not in the diff yet, so count their lines too.
new="$(git ls-files --others --exclude-standard 2>/dev/null | head -n 200 | tr '\n' '\0' | xargs -0 cat 2>/dev/null | wc -l | tr -d ' ')"
changed=$((changed + ${new:-0}))
[ "$changed" -ge "$MIN_LINES" ] || exit 0

echo "Before stopping, write docs/retros/$today-<topic>.md from docs/retros/TEMPLATE.md: what changed, what was decided and why, the verify output, and where the next session starts. Add any new durable fact to memory/ and list it in memory/MEMORY.md." >&2
exit 2
