/* eslint-disable ts/no-explicit-any */
import fs from 'node:fs';
import path from 'node:path';

// The script lives in .github/scripts (plain CommonJS, run by actions/github-script).
const aiLabel = jest.requireActual<any>('../../.github/scripts/ai-label.js');

const COPILOT = { login: 'copilot-pull-request-reviewer[bot]', type: 'Bot' };

type Review = { id?: number; user: { login: string; type: string } | null; body: string; commit_id?: string; comments?: string[] };

const HEAD = 'abc123';

function setup(
  reviews: Review[],
  labels: string[],
  { createStatus = 0, removeStatus = 0, addStatus = 0, noPullRequest = false, liveHead = HEAD } = {},
) {
  const calls: string[][] = [];
  const commentCalls: number[] = [];
  const withIds = reviews.map((review, index) => ({ id: index + 1, commit_id: HEAD, ...review }));
  const fail = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });
  const github = {
    paginate: async (fn: unknown, params: { review_id?: number }) => {
      if (fn === github.rest.pulls.listCommentsForReview) {
        commentCalls.push(params.review_id as number);
        const comments = withIds.find(review => review.id === params.review_id)?.comments ?? [];
        return comments.map(body => ({ user: { login: 'Copilot', type: 'Bot' }, body }));
      }
      return withIds;
    },
    rest: {
      pulls: { listReviews: jest.fn(), listCommentsForReview: jest.fn(), get: async () => ({ data: { head: { sha: liveHead } } }) },
      issues: {
        listLabelsOnIssue: async () => ({ data: labels.map(name => ({ name })) }),
        createLabel: async ({ name }: { name: string }) => {
          calls.push(['create', name]);
          if (createStatus) {
            throw fail(createStatus);
          }
        },
        addLabels: async ({ labels: added }: { labels: string[] }) => {
          calls.push(['add', ...added]);
          if (addStatus) {
            throw fail(addStatus);
          }
        },
        removeLabel: async ({ name }: { name: string }) => {
          calls.push(['remove', name]);
          if (removeStatus) {
            throw fail(removeStatus);
          }
        },
      },
    },
  };
  const context = {
    repo: { owner: 'o', repo: 'r' },
    payload: noPullRequest ? {} : { pull_request: { number: 5, head: { sha: HEAD } } }, // the event's head: may be old
  };
  const core = { info: jest.fn(), warning: jest.fn() };
  return { calls, commentCalls, core, run: () => aiLabel({ github, context, core }) };
}

describe('parseVerdict', () => {
  it('reads the label the review opens with, in any case', () => {
    expect(aiLabel.parseVerdict('ai:serious\n\nA crash on login')).toBe('ai:serious');
    expect(aiLabel.parseVerdict('**AI:Clean** no issues')).toBe('ai:clean');
    expect(aiLabel.parseVerdict('`ai:minor` naming only')).toBe('ai:minor');
    expect(aiLabel.parseVerdict('## ai:clean')).toBe('ai:clean');
  });

  it('ignores a label that is not at the start of the review', () => {
    expect(aiLabel.parseVerdict('This is not ai:clean, it is ai:serious')).toBeNull();
    expect(aiLabel.parseVerdict('Looks fine.\n\nai:clean')).toBeNull();
    expect(aiLabel.parseVerdict('```\nai:clean\n```')).toBeNull();
  });

  it('needs the label to end there: a longer word is not a verdict', () => {
    expect(aiLabel.parseVerdict('ai:clean-ish findings')).toBeNull();
    expect(aiLabel.parseVerdict('ai:minor/serious')).toBeNull();
    expect(aiLabel.parseVerdict('ai:cleaner')).toBeNull();
    expect(aiLabel.parseVerdict('ai:clean')).toBe('ai:clean');
    expect(aiLabel.parseVerdict('**ai:minor**: naming')).toBe('ai:minor');
  });

  it('returns null with no verdict, an empty body or an unknown label', () => {
    expect(aiLabel.parseVerdict('looks good')).toBeNull();
    expect(aiLabel.parseVerdict('')).toBeNull();
    expect(aiLabel.parseVerdict(null)).toBeNull();
    expect(aiLabel.parseVerdict('ai:critical')).toBeNull();
  });
});

describe('overallVerdict', () => {
  const comment = (body: string) => ({ body });

  it('is the worst verdict among the inline comments', () => {
    expect(aiLabel.overallVerdict('overview', [comment('ai:minor naming'), comment('ai:serious crash')])).toBe('ai:serious');
    expect(aiLabel.overallVerdict('overview', [comment('ai:minor a'), comment('ai:minor b')])).toBe('ai:minor');
    expect(aiLabel.overallVerdict('overview', [comment('ai:clean ok'), comment('ai:minor a')])).toBe('ai:minor');
  });

  it('uses the verdict the summary opens with when there are no comments', () => {
    expect(aiLabel.overallVerdict('ai:clean\nall good', [])).toBe('ai:clean');
    expect(aiLabel.overallVerdict('ai:serious\nbug', [])).toBe('ai:serious');
  });

  it('takes the worse of the summary and the comments, never the lower one', () => {
    expect(aiLabel.overallVerdict('ai:serious\nbug', [comment('ai:clean a'), comment('ai:minor b')])).toBe('ai:serious');
    expect(aiLabel.overallVerdict('ai:clean\nfine', [comment('ai:minor a')])).toBe('ai:minor');
    expect(aiLabel.overallVerdict('### Overview', [comment('ai:minor a')])).toBe('ai:minor');
  });

  it('is none when any comment has no label, whatever the others say', () => {
    expect(aiLabel.overallVerdict('overview', [comment('ai:clean fine'), comment('this one may be serious')])).toBeNull();
    expect(aiLabel.overallVerdict('ai:clean\nall good', [comment('ai:minor a'), comment('no label')])).toBeNull();
  });

  it('is none when nothing states a verdict', () => {
    expect(aiLabel.overallVerdict('### Changes recommended', [])).toBeNull();
    expect(aiLabel.overallVerdict('### Changes recommended', [comment('no label here')])).toBeNull();
  });
});

describe('ai-label with Copilot\'s real review shape', () => {
  const OVERVIEW = '<!-- ccr-overview-v2 -->\n\n### 🟡 Changes recommended\n\n2 open issues';
  const QUOTA = 'Copilot was unable to review this pull request because the user who requested the review has insufficient remaining quota.';

  it('labels from the inline comments when the summary has no verdict', async () => {
    const t = setup([{ user: COPILOT, body: OVERVIEW, comments: ['ai:minor docs mismatch', 'ai:serious wrong app id'] }], ['risk:low']);
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:serious'], ['add', 'ai:serious']]);
  });

  it('replaces an older label with the worst of the new comments', async () => {
    const t = setup([{ user: COPILOT, body: OVERVIEW, comments: ['ai:minor style'] }], ['ai:serious']);
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:minor'], ['add', 'ai:minor'], ['remove', 'ai:serious']]);
  });

  it('gives no verdict to a review with no comments (nothing is guessed clean)', async () => {
    const t = setup([{ user: COPILOT, body: OVERVIEW }], ['ai:clean']);
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:clean']]);
  });

  it('gives no verdict to the quota error review', async () => {
    const t = setup([{ user: COPILOT, body: QUOTA }], ['ai:minor']);
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:minor']]);
  });

  it('does not even read the comments of a review of an older commit', async () => {
    const t = setup([{ id: 77, user: COPILOT, body: OVERVIEW, commit_id: 'old999', comments: ['ai:clean fine'] }], ['ai:clean']);
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:clean']]);
    expect(t.commentCalls).toEqual([]);
  });

  it('reads the comments of the latest review by its id', async () => {
    const t = setup(
      [{ id: 10, user: COPILOT, body: OVERVIEW, comments: ['ai:serious old'] }, { id: 20, user: COPILOT, body: OVERVIEW, comments: ['ai:minor new'] }],
      [],
    );
    await t.run();
    expect(t.commentCalls).toEqual([20]);
  });

  it('uses the comments of the latest review only', async () => {
    const t = setup(
      [{ user: COPILOT, body: OVERVIEW, comments: ['ai:serious old'] }, { user: COPILOT, body: OVERVIEW, comments: ['ai:minor new'] }],
      [],
    );
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:minor'], ['add', 'ai:minor']]);
  });
});

describe('ai-label', () => {
  it('adds the new label, then removes the old one', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean\nok' }], ['risk:low', 'ai:serious']);
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:clean'], ['add', 'ai:clean'], ['remove', 'ai:serious']]);
  });

  it('uses the latest Copilot review, not the first', async () => {
    const t = setup(
      [{ user: COPILOT, body: 'ai:serious\nbug' }, { user: COPILOT, body: 'ai:clean\nfixed' }],
      [],
    );
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:clean'], ['add', 'ai:clean']]);
  });

  it('does nothing when the label is already there', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], ['ai:clean']);
    await t.run();
    expect(t.calls).toEqual([]);
  });

  it('carries on when the label already exists in the repo (422)', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:minor' }], [], { createStatus: 422 });
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:minor'], ['add', 'ai:minor']]);
  });

  it('propagates any other error creating the label', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], [], { createStatus: 500 });
    await expect(t.run()).rejects.toThrow('HTTP 500');
  });

  it('ignores a 404 removing a label another run already removed', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], ['ai:serious'], { removeStatus: 404 });
    await expect(t.run()).resolves.toBeUndefined();
  });

  it('propagates any other error removing a label', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], ['ai:serious'], { removeStatus: 500 });
    await expect(t.run()).rejects.toThrow('HTTP 500');
  });

  it('trusts only Copilot\'s exact bot account', async () => {
    const impostors: Review[] = [
      { user: { login: 'my-copilot-helper', type: 'User' }, body: 'ai:clean' },
      { user: { login: 'my-copilot-helper[bot]', type: 'Bot' }, body: 'ai:clean' },
      { user: { login: COPILOT.login, type: 'User' }, body: 'ai:clean' },
      { user: null, body: 'ai:clean' },
    ];
    const t = setup(impostors, ['ai:serious']);
    await t.run();
    expect(t.calls).toEqual([]);
  });

  it('drops the ai:* labels when the latest review has no verdict, so the gate goes back to pending', async () => {
    const t = setup(
      [{ user: COPILOT, body: 'ai:clean' }, { user: COPILOT, body: 'some inline comments' }],
      ['risk:low', 'ai:clean'],
    );
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:clean']]);
    expect(t.core.warning).toHaveBeenCalledTimes(1);
  });

  it('does not count a verdict given to an older commit than the head', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean', commit_id: 'old999' }], ['risk:low', 'ai:clean']);
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:clean']]);
    expect(t.core.warning).toHaveBeenCalledTimes(1);
  });

  it('compares against the live head, not the head the event saw (a push landed meanwhile)', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean', commit_id: HEAD }], ['ai:clean'], { liveHead: 'newer456' });
    await t.run();
    expect(t.calls).toEqual([['remove', 'ai:clean']]);
  });

  it('counts the verdict of the review of the head commit', async () => {
    const t = setup(
      [{ user: COPILOT, body: 'ai:serious', commit_id: 'old999' }, { user: COPILOT, body: 'ai:minor', commit_id: HEAD }],
      ['ai:serious'],
    );
    await t.run();
    expect(t.calls).toEqual([['create', 'ai:minor'], ['add', 'ai:minor'], ['remove', 'ai:serious']]);
  });

  it('does nothing without a pull request in the payload', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], ['ai:serious'], { noPullRequest: true });
    await t.run();
    expect(t.calls).toEqual([]);
  });

  it('does nothing when Copilot has not reviewed', async () => {
    const t = setup([{ user: { login: 'alice', type: 'User' }, body: 'ai:clean' }], ['ai:serious']);
    await t.run();
    expect(t.calls).toEqual([]);
  });

  it('never removes the old label when adding the new one fails', async () => {
    const t = setup([{ user: COPILOT, body: 'ai:clean' }], ['ai:serious'], { addStatus: 500 });
    await expect(t.run()).rejects.toThrow('HTTP 500');
    expect(t.calls.map(c => c[0])).not.toContain('remove');
  });
});

describe('layer4-gatekeeper workflow', () => {
  const workflow = fs.readFileSync(
    path.join(__dirname, '../../.github/workflows/layer4-gatekeeper.disabled.yml'),
    'utf8',
  );

  it('guards the labeling step with the same bot account as the script', () => {
    expect(workflow).toContain(`github.event.review.user.login == '${aiLabel.COPILOT_LOGIN}'`);
    expect(workflow).toContain('github.event.review.user.type == \'Bot\'');
  });

  it('re-evaluates the verdict on a push, only for PRs from this repository', () => {
    expect(workflow).toContain("github.event.action == 'synchronize'");
    expect(workflow).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  });

  it('does not match the reviewer by substring', () => {
    expect(workflow).not.toMatch(/contains\(github\.event\.review\.user\.login/);
  });
});
