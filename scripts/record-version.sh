#!/usr/bin/env bash
# Commits a lume-cellar version to lume-infra's integration branch of the same name, creating that branch
# from main if lume-infra has none (doc-6, Until staging exists).
# Usage: record-version.sh <lume-infra checkout> <branch> <version> <title>, the title being the pull
# request's, or on a rebuild its head commit's subject.
# Run in a checkout whose git identity is lume-bot and whose origin it can push to.
set -euo pipefail

infra=${1:?lume-infra checkout}
branch=${2:?branch}
version=${3:?version}
title=${4:?title}

values=environments/production/lume-cellar/values.yaml
task=$(grep -oE '^LUME-[0-9]+' <<< "$title") || { echo "no task in the title: $title" >&2; exit 1; }
subject="$task: record lume-cellar $version"

cd "$infra"
for attempt in 1 2 3 4 5; do
  if git ls-remote --exit-code --heads origin "refs/heads/$branch" > /dev/null; then
    git fetch --quiet origin "refs/heads/$branch"
    git checkout --quiet -B "$branch" FETCH_HEAD
  else
    git fetch --quiet origin refs/heads/main
    git checkout --quiet -B "$branch" FETCH_HEAD
  fi
  [[ -f $values ]] || { echo "$branch has no $values" >&2; exit 1; }
  # A failed run re-run after a later merge must not take production back to its older version.
  recorded=$(yq '.image.tag' "$values")
  if [[ $recorded =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $recorded != "$version" && $(printf '%s\n' "$recorded" "$version" | sort -V | tail -n 1) == "$recorded" ]]; then
    echo "$branch already records lume-cellar $recorded, later than $version"
    exit 0
  fi
  sed -i -E "/^image:/,/^[^ ]/ s/^(  tag: ).*/\1$version/" "$values"
  [[ $(yq '.image.tag' "$values") == "$version" ]] || { echo "$values has no image.tag to set" >&2; exit 1; }
  if git diff --quiet; then
    echo "$branch already records lume-cellar $version"
    exit 0
  fi
  git commit --quiet --no-verify -m "$subject" -- "$values"
  if git push --quiet origin "HEAD:refs/heads/$branch"; then
    echo "$subject, on $branch"
    exit 0
  fi
  sleep $((attempt * 5))
done
echo "couldn't push lume-cellar $version to lume-infra's $branch" >&2
exit 1
