import safeUrl, { UrlSchemes } from '../safeUrl';

describe('safeUrl', () => {
  const unsupported = [
    'javascript:void(0)',
    'JaVaScRiPt:void(0)',
    '  javascript:void(0)',
    'java\tscript:void(0)',
    'java\nscript:void(0)',
    '\u0001javascript:void(0)',
    'data:text/html,<b>jest</b>',
    'vbscript:jest',
    'file:///jest',
  ];

  it.each(Object.keys(UrlSchemes).flatMap((name) => unsupported.map((url) => [name, url])))(
    '%s schemes reject %j',
    (name, url) => {
      expect(safeUrl(url, UrlSchemes[name])).toBe('');
    },
  );

  it.each([undefined, null, '', {}, 'https://'])('rejects invalid value %j', (url) => {
    expect(safeUrl(url)).toBe('');
  });

  it.each(['https://example.com/a?b=c', 'http://example.com', 'HTTPS://example.com', '/files/1'])(
    'keeps link %s as is',
    (url) => {
      expect(safeUrl(url)).toBe(url);
    },
  );

  it('accepts image data and blob only for files', () => {
    ['data:image/png;base64,AA==', 'blob:http://localhost/1'].forEach((url) => {
      expect(safeUrl(url, UrlSchemes.FILE)).toBe(url);
      expect(safeUrl(url)).toBe('');
    });
  });

  it('accepts channel schemes', () => {
    expect(safeUrl('viber://pa?chatURI=jest', UrlSchemes.VIBER)).toBe('viber://pa?chatURI=jest');
    expect(safeUrl('mailto:a@example.com', UrlSchemes.EMAIL)).toBe('mailto:a@example.com');
  });
});
