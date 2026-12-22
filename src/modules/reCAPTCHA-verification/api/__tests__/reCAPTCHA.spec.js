import instance from '../../../../app/api/instance.axios';
import reCAPTCHA, { initializeReCAPTCHA } from '../reCAPTCHA';

describe('reCAPTCHA', () => {
  const initialize = (event) => {
    const append = jest.spyOn(document.head, 'appendChild').mockImplementationOnce(() => {});
    const promise = initializeReCAPTCHA({ sitekey: 'jest', verifyUrl: 'https://example.com' });
    append.mock.calls.pop()[0][event]();
    return promise;
  };

  it.each(['onload', 'onerror'])('finishes initialization on script %s', async (event) => {
    await expect(initialize(event)).resolves.toBeUndefined();
  });

  it('encodes token', async () => {
    await initialize('onload');
    const get = jest.spyOn(instance, 'get').mockResolvedValueOnce({ success: true });
    await reCAPTCHA.verifyReCAPTCHA('a&b');
    expect(get).toHaveBeenCalledWith('https://example.com?response=a%26b');
  });
});
