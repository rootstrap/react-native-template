// Layer 3 -> Layer 4 bridge: turn Copilot's review verdict into the `ai:*` PR label.
//
// .github/copilot-instructions.md asks Copilot to start every review comment with one of `ai:clean`, `ai:minor` or
// `ai:serious`. In practice the verdict is in the INLINE comments (`ai:serious The new identifiers...`): the summary
// review Copilot posts opens with its own overview, not with a label. That is text, not a label on the PR, and the
// gatekeeper (gatekeeper.js) only reads PR labels. This script copies the verdict onto the PR.
//
// The overall verdict is the worst one among the inline comments of the latest Copilot review (serious, then minor)
// and the label its summary opens with, if any, as the instructions say, and only when every inline comment carries
// a label. A review with no verdict at all (no comments, or an error such as an exhausted quota) gives none: a clean
// review with no comments is not guessed to be clean.
//
// It runs as a step of the layer4-gatekeeper workflow, right before the gatekeeper script, on
// `pull_request_review` events. It has to live in that same job: labels added with GITHUB_TOKEN do
// not trigger other workflows, so a separate labeling workflow would never wake the gatekeeper up.
//
// The label is derived from the PR's reviews, not from the event that triggered the run: the verdict
// of the LATEST Copilot review wins. Two runs for two quick reviews therefore converge on the same
// label, and nothing here depends on the order they finish in.
//
// The label sets how many approvals the gatekeeper asks for (`ai:clean` can lower it to zero), so only
// Copilot's own bot account is trusted: an exact login and account type, never a substring match.

// The reviewer account GitHub Copilot code review uses. Keep it in step with the `if:` of the workflow step.
const COPILOT_LOGIN = 'copilot-pull-request-reviewer[bot]';

const AI_LABELS = {
  'ai:clean': { color: 'cccccc', description: 'Copilot review: no significant issues found' },
  'ai:minor': { color: 'fbca04', description: 'Copilot review: only minor suggestions' },
  'ai:serious': { color: 'd93f0b', description: 'Copilot review: at least one serious issue' },
};

// The verdict is the label the review summary OPENS with (leading markdown such as `**`, `#` or one backtick is
// allowed, never a code fence), and it must end there: `ai:clean-ish` is not `ai:clean`. A label quoted or discussed
// further down the text is not a verdict.
function parseVerdict(body) {
  const match = /^[\s>#*_]*`?ai:(clean|minor|serious)(?=[\s`*_.:,]|$)/i.exec(body || '');
  return match ? `ai:${match[1].toLowerCase()}` : null;
}

const SEVERITY = ['ai:clean', 'ai:minor', 'ai:serious'];

// The overall verdict of a review: the worst verdict among its inline comments and the label its summary opens with
// (when it has one). A comment with no label of its own makes the whole review no verdict: it may be the serious one,
// and `ai:clean` can drop the approvals to zero, so a partly labeled review is never read as the lower verdict.
function overallVerdict(summary, comments) {
  const verdicts = comments.map(comment => parseVerdict(comment.body));
  if (verdicts.includes(null)) {
    return null;
  }
  const summaryVerdict = parseVerdict(summary);
  if (summaryVerdict) {
    verdicts.push(summaryVerdict);
  }
  if (verdicts.length === 0) {
    return null;
  }
  return verdicts.reduce((worst, verdict) => (SEVERITY.indexOf(verdict) > SEVERITY.indexOf(worst) ? verdict : worst));
}

function isCopilotReview(review) {
  return Boolean(review.user) && review.user.type === 'Bot' && review.user.login === COPILOT_LOGIN;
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

// Remove every `ai:*` label except `keep`. A 404 means another run removed it already.
async function removeStale({ github, context, prNumber, labels, keep }) {
  const { owner, repo } = context.repo;
  for (const { name } of labels) {
    if (name.startsWith('ai:') && name !== keep) {
      try {
        await github.rest.issues.removeLabel({ owner, repo, issue_number: prNumber, name });
      }
      catch (error) {
        if (error.status !== 404) {
          throw error;
        }
      }
    }
  }
}

module.exports = async ({ github, context, core }) => {
  const prNumber = context.payload.pull_request && context.payload.pull_request.number;
  if (!prNumber) {
    core.info('Not a pull request event, nothing to label.');
    return;
  }

  const { owner, repo } = context.repo;
  const reviews = await github.paginate(github.rest.pulls.listReviews, { owner, repo, pull_number: prNumber, per_page: 100 });
  const copilotReviews = reviews.filter(isCopilotReview);
  if (copilotReviews.length === 0) {
    core.info(`PR #${prNumber}: no review by ${COPILOT_LOGIN}, nothing to label.`);
    return;
  }

  // Reviews come in chronological order: the last one is the current verdict. A verdict only counts for the code it
  // reviewed: a review of an older commit than the PR's head says nothing about what was pushed after it.
  const latest = copilotReviews.at(-1);
  // The head as it is NOW, not as the event saw it: a push may have landed while this run was queued.
  const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: prNumber });
  const head = pr.head.sha;
  const stale = latest.commit_id !== head;
  let verdict = null;
  if (!stale) {
    // The comments of THIS review: whoever wrote them, they are part of the review the Copilot bot submitted.
    const comments = await github.paginate(github.rest.pulls.listCommentsForReview, {
      owner,
      repo,
      pull_number: prNumber,
      review_id: latest.id,
      per_page: 100,
    });
    verdict = overallVerdict(latest.body, comments);
  }

  const { data: current } = await github.rest.issues.listLabelsOnIssue({ owner, repo, issue_number: prNumber });

  // No verdict for the current code (a review with inline comments only, or one of an older commit) must not leave an
  // older verdict standing: an old `ai:clean` would keep the approvals at zero for code that review never judged.
  // Fail closed: drop the `ai:*` labels, so the gatekeeper goes back to pending until a review states its verdict.
  // That includes a label applied by hand: a person re-applies it after the review they are overriding.
  if (!verdict) {
    core.warning(`PR #${prNumber}: no ai:clean / ai:minor / ai:serious verdict from Copilot for ${head} (${stale ? 'its latest review is of an older commit' : 'its latest review states none'}); ai:* labels removed.`);
    await removeStale({ github, context, prNumber, labels: current, keep: null });
    return;
  }

  // Add the new label first: if anything fails after that, the PR is never left with no verdict.
  if (!current.some(label => label.name === verdict)) {
    await ensureLabel({ github, context, name: verdict });
    await github.rest.issues.addLabels({ owner, repo, issue_number: prNumber, labels: [verdict] });
  }

  await removeStale({ github, context, prNumber, labels: current, keep: verdict });

  core.info(`PR #${prNumber}: ${verdict} (from the latest review by ${COPILOT_LOGIN}).`);
};

module.exports.parseVerdict = parseVerdict;
module.exports.overallVerdict = overallVerdict;
module.exports.COPILOT_LOGIN = COPILOT_LOGIN;
