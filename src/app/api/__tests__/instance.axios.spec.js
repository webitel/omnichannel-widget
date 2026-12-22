import instance from '../instance.axios';

describe('axios instance', () => {
  it('does not add header from cookie of the page', async () => {
    document.cookie = 'XSRF-TOKEN=jest';
    const setRequestHeader = jest.spyOn(XMLHttpRequest.prototype, 'setRequestHeader');
    jest.spyOn(XMLHttpRequest.prototype, 'send').mockImplementationOnce(function send() {
      this.onabort();
    });
    await expect(instance.get('http://localhost/jest')).rejects.toBeTruthy();
    const headers = setRequestHeader.mock.calls.map(([name]) => name.toUpperCase());
    expect(headers).toContain('ACCEPT');
    expect(headers).not.toContain('X-XSRF-TOKEN');
    jest.restoreAllMocks();
  });

  it('rejects with response data', async () => {
    const data = { status: 'jest' };
    const adapter = () => Promise.reject(Object.assign(new Error(), { response: { data } }));
    await expect(instance.get('/', { adapter })).rejects.toBe(data);
  });

  it('rejects with original error if there is no response', async () => {
    const error = new Error('Network Error');
    await expect(instance.get('/', { adapter: () => Promise.reject(error) })).rejects.toBe(error);
  });
});
