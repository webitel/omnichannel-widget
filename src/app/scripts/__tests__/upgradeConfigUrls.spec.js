import upgradeConfigUrls from '../upgradeConfigUrls';

describe('upgradeConfigUrls', () => {
  const config = {
    view: { lang: 'en' },
    chat: { url: 'ws://example.com/chat/jest', openTimeout: 1 },
    appointment: { url: 'http://example.com/appointments/jest' },
    call: { url: 'ws://example.com/sip', id: 'jest' },
    captcha: { verifyUrl: 'http://example.com/captcha' },
  };

  it('uses secure schemes on https page', () => {
    expect(upgradeConfigUrls(config, 'https:')).toEqual({
      view: { lang: 'en' },
      chat: { url: 'wss://example.com/chat/jest', openTimeout: 1 },
      appointment: { url: 'https://example.com/appointments/jest' },
      call: { url: 'wss://example.com/sip', id: 'jest' },
      captcha: { verifyUrl: 'https://example.com/captcha' },
    });
  });

  it('keeps config as is on http page', () => {
    expect(upgradeConfigUrls(config, 'http:')).toBe(config);
  });

  it.each([
    'wss://example.com/chat',
    'ws://localhost:8000/chat',
    'ws://127.0.0.1/chat',
    'ws://[::1]:80/chat',
    'ws://app.localhost/chat',
  ])('keeps %s', (url) => {
    expect(upgradeConfigUrls({ chat: { url } }, 'https:').chat.url).toBe(url);
  });

  it('upgrades host which only looks like a local one', () => {
    expect(upgradeConfigUrls({ chat: { url: 'ws://localhost.example.com' } }, 'https:').chat.url)
      .toBe('wss://localhost.example.com');
  });

  it('skips disabled sections', () => {
    expect(upgradeConfigUrls({ chat: null }, 'https:')).toEqual({ chat: null });
  });
});
