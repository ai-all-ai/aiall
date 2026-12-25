#!/usr/bin/env bash
# Pack the CLI, install the archive in an isolated project and run it there.
# Works in a temporary folder only.
set -euo pipefail

# npm on Windows needs Windows paths; other systems use the path as it is.
native_path() { if command -v cygpath >/dev/null; then cygpath -m "$1"; else printf '%s\n' "$1"; fi; }

repository="$(native_path "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)")"
work_dir="$(native_path "$(mktemp -d)")"
trap 'cd / && rm -rf "$work_dir" || true' EXIT
pack_dir="$work_dir/pack"
project_dir="$work_dir/project with spaces"
target_dir="$work_dir/target project"
mkdir -p "$pack_dir" "$project_dir" "$target_dir"

cd "$pack_dir"
npm pack "$repository" --json > pack.json
archive="$(node -e "process.stdout.write(JSON.parse(require('node:fs').readFileSync('pack.json', 'utf8'))[0].filename)")"

cd "$project_dir"
npm init -y > /dev/null
npm install --no-audit --no-fund "$pack_dir/$archive"
expected_version="$(node -p "require('./node_modules/@ai.all/aiall/package.json').version")"
actual_version="$(npm exec -- aiall --version)"
test "$actual_version" = "$expected_version"

npm exec -- aiall init --path "$target_dir"
npm exec -- aiall check --path "$target_dir"
echo "smoke test passed: @ai.all/aiall@$actual_version"
