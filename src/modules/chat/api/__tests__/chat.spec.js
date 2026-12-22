import axios from 'axios';
import ChatAPI from '../chat';

describe('chat api', () => {
  const send = async (uri, name) => {
    const post = jest.spyOn(axios, 'post').mockResolvedValueOnce({ data: [] });
    await ChatAPI.sendFile({ uri, file: { name, type: 'text/plain' }, cancelToken: {} });
    return post.mock.calls.pop();
  };

  it('encodes file name', async () => {
    const [url] = await send('wss://example.com/chat/jest', 'a&b #1+%.txt');
    expect(new URL(url).searchParams.get('filename')).toBe('a&b #1+%.txt');
  });

  it.each([
    ['wss://news.example.com/chat', 'https://news.example.com/chat'],
    ['ws://localhost/chat', 'http://localhost/chat'],
    ['https://news.example.com/chat', 'https://news.example.com/chat'],
  ])('sends file from %s to %s', async (uri, expected) => {
    const [url] = await send(uri, 'a');
    expect(url).toBe(`${expected}?filename=a`);
  });

  it('does not read cookies of the page', async () => {
    const [, , config] = await send('wss://example.com', 'a');
    expect(config.xsrfCookieName).toBe(null);
  });
});
