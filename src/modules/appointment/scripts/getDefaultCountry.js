const COUNTRY_BY_WIDGET_LANG = Object.freeze({
  ua: 'UA',
  kz: 'KZ',
});

const getDefaultCountry = (widgetLang) => {
  if (COUNTRY_BY_WIDGET_LANG[widgetLang]) return COUNTRY_BY_WIDGET_LANG[widgetLang];
  try {
    const { region } = new Intl.Locale(navigator.language).maximize();
    return /^[A-Z]{2}$/.test(region) ? region : '';
  } catch {
    return '';
  }
};

export default getDefaultCountry;
