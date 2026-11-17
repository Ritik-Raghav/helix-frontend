#!/usr/bin/env bash
# Builds the website and publishes it to S3 + CloudFront without breaking open tabs:
#   1. hashed files in assets/ are uploaded first, cached for a year, and old ones are kept;
#   2. index.html is uploaded last with "no-cache", so browsers and CloudFront always recheck it;
#   3. CloudFront is told to drop its cached index.html.
# Settings come from .env.deploy (see .env.deploy.example). DRY_RUN=1 shows what would happen.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -f .env.deploy ]]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env.deploy
  set +a
fi

: "${WEBSITE_BUCKET:?Set WEBSITE_BUCKET in .env.deploy}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?Set CLOUDFRONT_DISTRIBUTION_ID in .env.deploy}"
: "${EXPECTED_AWS_ACCOUNT_ID:?Set EXPECTED_AWS_ACCOUNT_ID in .env.deploy (the HELIXA AWS account)}"

dry=()
[[ "${DRY_RUN:-}" == "1" ]] && dry=(--dryrun)

account=$(aws sts get-caller-identity --query Account --output text)
if [[ "$account" != "$EXPECTED_AWS_ACCOUNT_ID" ]]; then
  echo "Stopped: the AWS CLI is signed in to account $account, not the HELIXA account $EXPECTED_AWS_ACCOUNT_ID." >&2
  echo "Set AWS_PROFILE in .env.deploy to the profile for the HELIXA account." >&2
  exit 1
fi

echo "Building…"
npm run build

target="s3://${WEBSITE_BUCKET}"
echo "Uploading code files to ${target}/assets (old versions are kept)…"
aws s3 sync dist/assets "${target}/assets" "${dry[@]}" --only-show-errors \
  --cache-control "public,max-age=31536000,immutable"

echo "Uploading other static files…"
aws s3 sync dist "${target}" "${dry[@]}" --only-show-errors \
  --exclude "assets/*" --exclude "index.html" --cache-control "public,max-age=3600"

echo "Uploading index.html…"
aws s3 cp dist/index.html "${target}/index.html" "${dry[@]}" --only-show-errors \
  --cache-control "no-cache" --content-type "text/html; charset=utf-8"

if [[ "${DRY_RUN:-}" == "1" ]]; then
  echo "Dry run: no CloudFront invalidation."
  exit 0
fi

echo "Clearing CloudFront's cached index.html…"
aws cloudfront create-invalidation --distribution-id "${CLOUDFRONT_DISTRIBUTION_ID}" \
  --paths "/index.html" "/" --query "Invalidation.Id" --output text

echo "Done. The new version is live within a minute or two."
