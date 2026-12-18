#!/bin/sh
# npm run release                  release the version in package.json, if it has no tag yet
# npm run release -- <version>     set that version first: 1.0.0-rc.2, or prerelease, patch, minor, major
#
# Tags the version and pushes main and the tag together. The tag starts .github/workflows/release.yml, which builds
# every platform and publishes a GitHub Release.
set -e
cd "$(dirname "$0")/.."

stop() { echo "release: $1" >&2; exit 1; }
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || stop "switch to main first"
[ -z "$(git status --porcelain)" ] || stop "commit or stash your changes first"
git fetch --quiet --tags origin main
[ "$(git rev-list --count HEAD..origin/main)" = 0 ] || stop "origin/main has commits you don't have; pull first"

npm run check
if [ -n "$1" ]; then
  npm version "$1" -m "chore: release %s"
else
  TAG="v$(node -p "require('./package.json').version")"
  if git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then stop "$TAG is released already; say which version comes next"; fi
  git tag -a "$TAG" -m "$TAG"
fi
TAG="v$(node -p "require('./package.json').version")"
git push --atomic origin main "$TAG"
echo "$TAG pushed. The builds: https://github.com/$(gh repo view --json nameWithOwner -q .nameWithOwner)/actions"
