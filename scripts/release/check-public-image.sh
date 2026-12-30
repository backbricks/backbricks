#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail

version=${1:?Pass the release version without the v prefix}
repo=backbricks/backbricks

# Ignore curlrc and pipe the anonymous bearer header directly to curl.
if ! status=$(
  curl -q -fsS --max-time 30 "https://ghcr.io/token?service=ghcr.io&scope=repository:$repo:pull" |
    jq -er '.token | select(type == "string" and length > 0) | "Authorization: Bearer \(.)"' |
    curl -q -sS --max-time 30 --header @- \
      --header 'Accept: application/vnd.oci.image.index.v1+json' \
      --output /dev/null --write-out '%{http_code}' \
      "https://ghcr.io/v2/$repo/manifests/$version"
) || [[ "$status" != 200 ]]; then
  echo "::error::Anonymous pull check failed for ghcr.io/$repo:$version. Check the tag and set Package settings → Change visibility to Public at https://github.com/orgs/backbricks/packages/container/package/backbricks" >&2
  exit 1
fi
echo "Anonymous manifest request for ghcr.io/$repo:$version returned HTTP $status."
