const VALID_ENV = {
  API_URL: 'https://api.example.com',
  VAR_NUMBER: '10',
  VAR_BOOL: 'true',
  TERMS_OF_SERVICE_URL: 'https://example.com/terms',
  WEBSITE_URL: 'https://example.com',
  SECRET_KEY: 'fake-secret-key',
};

const RUN_SCRIPT = 'expo start';
const OTHER_SCRIPT = 'jest';

type EnvModule = {
  Env: Record<string, unknown>;
  ClientEnv: Record<string, unknown>;
  parseAssociatedDomains: (value: string | undefined) => Array<string>;
};

const loadEnv = (
  values: Record<string, string>,
  script: string,
  appEnv = 'development',
) => {
  process.env = {
    ...process.env,
    ...values,
    APP_ENV: appEnv,
    EAS_BUILD: 'false',
    npm_lifecycle_script: script,
  };
  let envModule: EnvModule | undefined;
  jest.isolateModules(() => {
    envModule = require('../env');
  });
  return envModule as EnvModule;
};

describe('env', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('reads and converts the declared variables when validating', () => {
    const { Env, ClientEnv } = loadEnv(VALID_ENV, RUN_SCRIPT);

    expect(Env).toMatchObject({
      API_URL: 'https://api.example.com',
      VAR_NUMBER: 10,
      VAR_BOOL: true,
      SECRET_KEY: 'fake-secret-key',
      NAME: expect.stringMatching(/\S/),
    });
    expect(ClientEnv.VAR_NUMBER).toBe(10);
    expect(ClientEnv).not.toHaveProperty('SECRET_KEY');
  });

  it('keeps the static values over the ones in process.env', () => {
    const baselineName = String(loadEnv(VALID_ENV, RUN_SCRIPT).Env.NAME);
    const { Env } = loadEnv({ ...VALID_ENV, NAME: `${baselineName}-other` }, RUN_SCRIPT);

    expect(Env.NAME).toBe(baselineName);
  });

  it('keeps the base scheme in production', () => {
    const { ClientEnv } = loadEnv(VALID_ENV, RUN_SCRIPT, 'production');

    expect(ClientEnv.SCHEME).toMatch(/^[a-z][a-z\d+.-]*$/);
    expect(ClientEnv.SCHEME).not.toMatch(/\.(?:development|qa|staging|production)$/);
  });

  it.each(['development', 'qa', 'staging'])(
    'suffixes the scheme with the environment in %s',
    (appEnv) => {
      const productionScheme = loadEnv(VALID_ENV, RUN_SCRIPT, 'production')
        .ClientEnv.SCHEME;
      const { Env, ClientEnv } = loadEnv(VALID_ENV, RUN_SCRIPT, appEnv);

      expect(ClientEnv.SCHEME).toBe(`${productionScheme}.${appEnv}`);
      expect(ClientEnv.SCHEME).toBe(String(ClientEnv.SCHEME).toLowerCase());
      expect(Env.SCHEME).toBe(ClientEnv.SCHEME);
    },
  );

  it('throws and logs how to fix the invalid variables when the env has to be validated', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() =>
      loadEnv(
        { ...VALID_ENV, VAR_NUMBER: 'abc', VAR_BOOL: 'yes' },
        RUN_SCRIPT,
      ),
    ).toThrow('Invalid environment variables');
    expect(consoleError.mock.calls[0][1]).toMatchObject({
      VAR_NUMBER: [
        'must be a plain decimal number (e.g. 42 or -3.5), received "abc"',
      ],
      VAR_BOOL: ['must be \'true\' or \'false\', received "yes"'],
    });
  });

  it('returns undefined for invalid variables when the env is not validated', () => {
    const { Env, ClientEnv } = loadEnv(
      { ...VALID_ENV, VAR_NUMBER: 'abc', VAR_BOOL: 'yes' },
      OTHER_SCRIPT,
    );

    expect(Env.VAR_NUMBER).toBeUndefined();
    expect(Env.VAR_BOOL).toBeUndefined();
    expect(Env.API_URL).toBe('https://api.example.com');
    expect(ClientEnv.VAR_NUMBER).toBeUndefined();
  });

  describe('parseAssociatedDomains', () => {
    const parse = (value: string | undefined) =>
      loadEnv(VALID_ENV, OTHER_SCRIPT).parseAssociatedDomains(value);

    it.each([undefined, '', '  ', ' , ,'])('returns no domains for %j', (value) => {
      expect(parse(value)).toEqual([]);
    });

    it('keeps a single domain', () => {
      expect(parse('example.com')).toEqual(['example.com']);
    });

    it('splits a list, trims the entries and ignores empty and repeated ones', () => {
      expect(parse(' example.com, www.example.com ,,example.com,*.example.org ')).toEqual([
        'example.com',
        'www.example.com',
        '*.example.org',
      ]);
    });

    it.each(['https://example.com', 'example.com/path', 'example.com:8080', 'exa mple.com', 'example.com?x=1'])(
      'throws for %j, which is not a plain host',
      (value) => {
        expect(() => parse(value)).toThrow(/Invalid ASSOCIATED_DOMAIN entry/);
      },
    );

    it('throws when a single entry of the list is invalid', () => {
      expect(() => parse('example.com,https://www.example.com')).toThrow(/https:\/\/www\.example\.com/);
    });
  });
});
