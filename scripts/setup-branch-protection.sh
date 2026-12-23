#!/usr/bin/env bash
#
# Protects the `main` branch so nothing lands without a reviewed, passing PR.
# Run once after the repo exists (needs the GitHub CLI, logged in as an admin):
#
#   ./scripts/setup-branch-protection.sh OSSC-DBIT/ossc-journal
#
# Options (env vars):
#   ENFORCE_ADMINS=true|false       apply the rules to admins too (default: true)
#   CODEOWNER_REVIEWS=true|false     require a CODEOWNERS review (default: false,
#                                    enable once your maintainers team exists)
#
set -euo pipefail

REPO="${1:-OSSC-DBIT/ossc-journal}"
ENFORCE_ADMINS="${ENFORCE_ADMINS:-true}"
CODEOWNER_REVIEWS="${CODEOWNER_REVIEWS:-false}"

command -v gh >/dev/null || { echo "GitHub CLI (gh) is required."; exit 1; }

echo "Applying branch protection to ${REPO} (branch: main)"
echo "  enforce_admins=${ENFORCE_ADMINS}  require_code_owner_reviews=${CODEOWNER_REVIEWS}"

gh api -X PUT "repos/${REPO}/branches/main/protection" \
  -H "Accept: application/vnd.github+json" \
  --input - <<JSON
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["Validate content", "Build Docker image"]
  },
  "enforce_admins": ${ENFORCE_ADMINS},
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": ${CODEOWNER_REVIEWS},
    "required_approving_review_count": 1
  },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true,
  "block_creations": false
}
JSON

echo
echo "Done. On ${REPO}:"
echo "  - direct pushes to main are blocked"
echo "  - every change needs a pull request with at least 1 approving review"
echo "  - the CI checks (Validate content, Build Docker image) must pass and be up to date"
echo "  - force-pushes and branch deletion are disabled; conversations must be resolved"
echo
echo "Note: the required check names must match the CI job names exactly. After the"
echo "first CI run, confirm them under Settings > Branches if a check is not required."
