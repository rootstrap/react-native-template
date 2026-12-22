const loadLanguage = (languageCode: string | null, stored?: string): string => {
  let language = '';
  jest.isolateModules(() => {
    jest.doMock('expo-localization', () => ({
      getLocales: () => [{ languageCode }],
    }));
    const { storage } = require('@/lib/storage');
    storage.remove('app-store');
    if (stored) {
      storage.set(
        'app-store',
        JSON.stringify({ state: { language: stored }, version: 0 }),
      );
    }
    language = require('@/lib/i18n').default.language;
  });
  return language;
};

describe('initial language', () => {
  it.each([
    ['uses the device language', 'tr', undefined, 'tr'],
    ['falls back when unsupported', 'de', undefined, 'en'],
    ['falls back when unknown', null, undefined, 'en'],
    ['prefers the saved language', 'tr', 'en', 'en'],
  ])('%s', (_name, device, stored, expected) => {
    expect(loadLanguage(device, stored)).toBe(expected);
  });
});
