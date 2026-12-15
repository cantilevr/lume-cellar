#!/usr/bin/env bash
# What a rebuild releases: an integration branch's head, unless it's already released (doc-6, Rebuilds).
# Usage: rebuild-target.sh <branch>, in a checkout whose origin is this repo.
# Prints "sha=<sha>" and "notes=Rebuild of <branch> at <short sha> (patch)".
set -euo pipefail

branch=$1

fail() {
  echo "::error::$1" >&2
  exit 1
}

if [[ ! $branch =~ ^[^/]+/[^/]+$ || $branch == refs/* || $branch == lume-* || $branch == renovate/* ]]; then
  fail "$branch is not an integration branch: give one named <a>/<b>, never main, a task branch or a Renovate branch"
fi

# ls-remote matches a pattern by its tail, so x/refs/heads/<branch> would match too: keep the exact ref.
sha=$(git ls-remote --heads origin "refs/heads/$branch" | awk -v ref="refs/heads/$branch" '$2 == ref { print $1 }')
[[ -n $sha ]] || fail "no branch $branch in this repo"

released=$(git ls-remote --tags origin 'refs/tags/v*' |
  awk -v sha="$sha" '$1 == sha { sub(/^refs\/tags\//, "", $2); sub(/\^\{\}$/, "", $2); print $2; exit }')
[[ -z $released ]] || fail "$branch's head $sha is already released as $released"

printf 'sha=%s\nnotes=Rebuild of %s at %s (patch)\n' "$sha" "$branch" "${sha:0:7}"
