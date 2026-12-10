// Layer 3 -> Layer 4 bridge: turn Copilot's review verdict into the `ai:*` PR label.
//
// .github/copilot-instructions.md asks Copilot to open its summary review with one overall label:
// `ai:clean`, `ai:minor` or `ai:serious`. That is text in a review, not a label on the PR, and the
// gatekeeper (gatekeeper.js) only reads PR labels. This script copies the verdict onto the PR.
//
// It runs as a step of the layer4-gatekeeper workflow, right before the gatekeeper script, on
// `pull_request_review` events. It has to live in that same job: labels added with GITHUB_TOKEN do
// not trigger other workflows, so a separate labeling workflow would never wake the gatekeeper up.
//
// Only one `ai:*` label is kept on a PR: a newer Copilot review replaces the previous verdict.
// A review with no verdict (no `ai:*` label in its text) changes nothing, and the gatekeeper stays pending.

const AI_LABELS = {
  'ai:clean': { color: 'cccccc', description: 'Copilot review: no significant issues found' },
  'ai:minor': { color: 'fbca04', description: 'Copilot review: only minor suggestions' },
  'ai:serious': { color: 'd93f0b', description: 'Copilot review: at least one serious issue' },
};

// The verdict is the FIRST `ai:*` label in the review summary (the instructions put it at the start).
function parseVerdict(body) {
  const match = /\bai:(clean|minor|serious)\b/i.exec(body || '');
  return match ? `ai:${match[1].toLowerCase()}` : null;
}

async function ensureLabel({ github, context, name }) {
  try {
    await github.rest.issues.createLabel({
      owner: context.repo.owner,
      repo: context.repo.repo,
      name,
      ...AI_LABELS[name],
    });
  }
  catch (error) {
    // 422: the label already exists, which is the normal case.
    if (error.status !== 422) {
      throw error;
    }
  }
}

module.exports = async ({ github, context, core }) => {
  const review = context.payload.review;
  const prNumber = context.payload.pull_request && context.payload.pull_request.number;
  if (!review || !prNumber) {
    core.info('Not a pull request review, nothing to label.');
    return;
  }

  const verdict = parseVerdict(review.body);
  if (!verdict) {
    core.warning(`Review by ${review.user.login} has no ai:clean / ai:minor / ai:serious verdict; no label applied.`);
    return;
  }

  const { owner, repo } = context.repo;
  const { data: current } = await github.rest.issues.listLabelsOnIssue({ owner, repo, issue_number: prNumber });

  for (const { name } of current) {
    if (name.startsWith('ai:') && name !== verdict) {
      await github.rest.issues.removeLabel({ owner, repo, issue_number: prNumber, name });
    }
  }

  if (!current.some(label => label.name === verdict)) {
    await ensureLabel({ github, context, name: verdict });
    await github.rest.issues.addLabels({ owner, repo, issue_number: prNumber, labels: [verdict] });
  }

  core.info(`PR #${prNumber}: ${verdict} (from the review by ${review.user.login}).`);
};

module.exports.parseVerdict = parseVerdict;
