#!/usr/bin/env bash
# SessionStart hook: whatever this prints is added to the session's context.
# It prints the memory index and the newest retro, so a new session starts
# from where the last one stopped.

set -u
root="${CLAUDE_PROJECT_DIR:-$PWD}"
limit=6000 # bytes per file, to keep the context small

index="$root/memory/MEMORY.md"
if [ -f "$index" ]; then
  echo "## Memory index (memory/MEMORY.md)"
  head -c "$limit" "$index"
  echo
fi

latest=""
for file in "$root"/docs/retros/[0-9][0-9][0-9][0-9]-*.md; do
  [ -e "$file" ] && latest="$file" # names start with the date, so the last one is the newest
done

if [ -n "$latest" ]; then
  echo "## Last retro (docs/retros/$(basename "$latest"))"
  head -c "$limit" "$latest"
  echo
fi

exit 0
