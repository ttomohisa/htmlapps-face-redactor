#!/usr/bin/env bash
set -euo pipefail

tag="v${RELEASE_VERSION:?}"
repo="${GITHUB_REPOSITORY:?}"
sha="${GITHUB_SHA:?}"
stem="${repo#*/}-$tag"
assets=("$stem.html" "$stem.self-extract.html" "$stem.zip" SHA256SUMS.txt)
cd dist/release
sha256sum --strict --check SHA256SUMS.txt
unzip -p "$stem.zip" RELEASE.json | jq -e --arg sha "$sha" --arg tag "$tag" \
  '.commit == $sha and .tag == $tag' >/dev/null

# Checkout fetched tags on the publish runner. Peel annotated tags as well.
tag_commit=$(git rev-parse --verify --quiet "refs/tags/$tag^{commit}" || true)
if [[ -n "$tag_commit" && "$tag_commit" != "$sha" ]]; then
  echo "::error::Existing tag $tag points to $tag_commit instead of $sha"
  exit 1
fi

# Listing includes drafts for this token. A failed API request must stop publication.
release=$(gh api --paginate "repos/$repo/releases?per_page=100" \
  --jq ".[] | select(.tag_name == \"$tag\") | [.id,.draft,.target_commitish] | @tsv")
if [[ -n "$release" ]]; then
  read -r release_id draft target <<< "$release"
  if [[ "$draft" == false && "$tag_commit" == "$sha" ]]; then
    echo "Release $tag is already published for this commit."
    exit 0
  fi
  if [[ "$draft" != true || "$target" != "$sha" ]]; then
    echo "::error::Release $tag does not match the draft for $sha"
    exit 1
  fi
fi

if [[ -z "$tag_commit" ]]; then
  gh api --method POST "repos/$repo/git/refs" -f "ref=refs/tags/$tag" -f "sha=$sha" --silent
fi
if [[ -z "$release" ]]; then
  release_id=$(gh api --method POST "repos/$repo/releases" -f "tag_name=$tag" \
    -f "target_commitish=$sha" -f "name=Face Redactor $tag" -F draft=true \
    -F body=@release-notes.md --jq .id)
fi
gh release upload "$tag" --repo "$repo" --clobber "${assets[@]}"

# Check the actual uploaded files before making the draft public.
downloaded=$(mktemp -d)
trap 'rm -rf -- "$downloaded"' EXIT
gh release download "$tag" --repo "$repo" --dir "$downloaded"
diff -u <(printf '%s\n' "${assets[@]}" | sort) <(ls -1A "$downloaded" | sort)
for asset in "${assets[@]}"; do cmp "$asset" "$downloaded/$asset"; done
gh api --method PATCH "repos/$repo/releases/$release_id" -F draft=false -f make_latest=legacy --silent
echo "Published [$tag](https://github.com/$repo/releases/tag/$tag)." >> "$GITHUB_STEP_SUMMARY"
