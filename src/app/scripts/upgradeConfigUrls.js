const URL_FIELDS = Object.freeze([
  ['chat', 'url'],
  ['appointment', 'url'],
  ['call', 'url'],
  ['captcha', 'verifyUrl'],
]);

const LOCAL_URL = /^\w+:\/\/([^/]+\.)?(localhost|127\.0\.0\.1|\[::1])(:|\/|$)/i;

const upgradeUrl = (url) => (LOCAL_URL.test(url) ? url : url.replace(/^(ws|http):/i, '$1s:'));

const upgradeConfigUrls = (config, pageProtocol = window.location.protocol) => {
  if (pageProtocol !== 'https:') return config;
  return URL_FIELDS.reduce((result, [section, field]) => {
    const url = result[section]?.[field];
    if (typeof url !== 'string') return result;
    return { ...result, [section]: { ...result[section], [field]: upgradeUrl(url) } };
  }, config);
};

export default upgradeConfigUrls;
