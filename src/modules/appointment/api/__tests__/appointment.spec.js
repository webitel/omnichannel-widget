import instance from '../../../../app/api/instance.axios';
import AppointmentAPI from '../appointment';

jest.mock('../../../../app/api/instance.axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  delete: jest.fn(),
}));

describe('appointment api', () => {
  const url = 'https://example.com/appointments/jest';
  const schedule = (expireKey) => {
    instance.post.mockResolvedValueOnce({ appointment: { key: 'key', expireKey } });
    return AppointmentAPI.postAppointment(url, {});
  };

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('sends stored key until it expires', async () => {
    await schedule(Date.now() + 10000);
    await AppointmentAPI.getAppointment(url);
    expect(instance.get).toHaveBeenCalledWith(url, { headers: { 'X-WBT-KEY': 'key' } });
  });

  it.each([Date.now() - 10000, 'jest'])('drops key with expire value %s', async (expireKey) => {
    await schedule(expireKey);
    await AppointmentAPI.getAppointment(url);
    expect(instance.get).toHaveBeenCalledWith(url, { headers: {} });
  });

  it('removes key together with its expire value', async () => {
    await schedule(Date.now() + 10000);
    await AppointmentAPI.deleteAppointment(url);
    expect(localStorage).toHaveLength(0);
  });

  it('keeps separate keys for different urls', async () => {
    const otherUrl = 'https://example.com/appointments/other';
    await schedule(Date.now() + 10000);
    instance.post.mockResolvedValueOnce({ appointment: { key: 'other', expireKey: Date.now() + 10000 } });
    await AppointmentAPI.postAppointment(otherUrl, {});

    await AppointmentAPI.deleteAppointment(otherUrl);
    expect(instance.delete).toHaveBeenCalledWith(otherUrl, { headers: { 'X-WBT-KEY': 'other' } });
    await AppointmentAPI.getAppointment(url);
    expect(instance.get).toHaveBeenCalledWith(url, { headers: { 'X-WBT-KEY': 'key' } });
  });

  it('uses and removes key saved by the previous version', async () => {
    localStorage.setItem('wt-appoinment-key', 'previous');
    localStorage.setItem('wt-appointment-key-expire', Date.now() + 10000);
    await AppointmentAPI.getAppointment(url);
    expect(instance.get).toHaveBeenCalledWith(url, { headers: { 'X-WBT-KEY': 'previous' } });

    await AppointmentAPI.deleteAppointment(url);
    expect(localStorage).toHaveLength(0);
  });
});
