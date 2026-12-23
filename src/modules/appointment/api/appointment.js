import instance from '../../../app/api/instance.axios';

const KEY = 'wt-appoinment-key';
const EXPIRE = 'wt-appointment-key-expire';

const getUrlScope = (url) => `:${url}`;
const getStoredScope = (url) => {
  const scope = getUrlScope(url);
  return localStorage.getItem(KEY + scope) ? scope : '';
};

const saveKey = (url, { key, expireKey }) => {
  const scope = getUrlScope(url);
  localStorage.setItem(KEY + scope, key);
  localStorage.setItem(EXPIRE + scope, expireKey);
};

const clearKey = (scope) => {
  localStorage.removeItem(KEY + scope);
  localStorage.removeItem(EXPIRE + scope);
};

const generateHeaders = (scope) => {
  if (!(Number(localStorage.getItem(EXPIRE + scope)) > Date.now())) clearKey(scope);
  const key = localStorage.getItem(KEY + scope);
  return key ? { 'X-WBT-KEY': key } : {};
};

const getAppointment = async (url) => instance.get(url, {
  headers: generateHeaders(getStoredScope(url)),
});
const postAppointment = async (url, form) => {
  const response = await instance.post(url, form);
  saveKey(url, response.appointment);
  return response;
};
const deleteAppointment = async (url) => {
  const scope = getStoredScope(url);
  await instance.delete(url, { headers: generateHeaders(scope) });
  clearKey(scope);
};

const AppointmentAPI = {
  getAppointment,
  postAppointment,
  deleteAppointment,
};

export default AppointmentAPI;
