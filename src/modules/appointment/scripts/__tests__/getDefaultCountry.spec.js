import getDefaultCountry from '../getDefaultCountry';

describe('getDefaultCountry', () => {
  const mockLanguage = (language) => jest.spyOn(navigator, 'language', 'get').mockReturnValue(language);

  afterEach(() => jest.restoreAllMocks());

  it('uses widget language of a single country', () => {
    mockLanguage('en-US');
    expect(getDefaultCountry('ua')).toBe('UA');
    expect(getDefaultCountry('kz')).toBe('KZ');
  });

  it.each([['uk', 'UA'], ['de-AT', 'AT'], ['es-419', ''], ['', '']])(
    'uses browser language %j for other widget languages',
    (language, country) => {
      mockLanguage(language);
      expect(getDefaultCountry('en')).toBe(country);
    },
  );
});
