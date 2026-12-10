/* eslint-disable ts/no-explicit-any */

const gatekeeper = jest.requireActual<any>('../../.github/scripts/gatekeeper.js');

async function run(labels: string[], aiLabelOutcome?: string) {
  const statuses: any[] = [];
  const github = {
    rest: {
      pulls: {
        get: async () => ({ data: { labels: labels.map(name => ({ name })) } }),
        listReviews: async () => ({ data: [] }),
      },
      repos: {
        createCommitStatus: async (status: any) => {
          statuses.push(status);
        },
      },
    },
  };
  const context = {
    eventName: 'pull_request',
    repo: { owner: 'o', repo: 'r' },
    payload: { pull_request: { number: 5, head: { sha: 'abc123' } } },
  };
  const previous = process.env.AI_LABEL_OUTCOME;
  if (aiLabelOutcome === undefined) {
    delete process.env.AI_LABEL_OUTCOME;
  }
  else {
    process.env.AI_LABEL_OUTCOME = aiLabelOutcome;
  }
  try {
    await gatekeeper({ github, context, core: { info: jest.fn() } });
  }
  finally {
    if (previous === undefined) {
      delete process.env.AI_LABEL_OUTCOME;
    }
    else {
      process.env.AI_LABEL_OUTCOME = previous;
    }
  }
  return statuses;
}

describe('layer4 gatekeeper', () => {
  it('passes risk:low + ai:clean with no approvals', async () => {
    const [status] = await run(['risk:low', 'ai:clean'], 'success');
    expect(status).toMatchObject({ state: 'success', context: 'layer4-gatekeeper', sha: 'abc123' });
  });

  it('computes from the labels when the labeling step did not run', async () => {
    const [status] = await run(['risk:low', 'ai:clean'], 'skipped');
    expect(status.state).toBe('success');
  });

  it('stays pending without the ai label', async () => {
    const [status] = await run(['risk:low'], 'success');
    expect(status.state).toBe('pending');
  });

  it('stays pending when the labeling step failed, even with labels that would pass', async () => {
    const [status] = await run(['risk:low', 'ai:clean'], 'failure');
    expect(status.state).toBe('pending');
    expect(status.description).toMatch(/re-run/);
  });
});
