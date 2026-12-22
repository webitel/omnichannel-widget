export const UrlSchemes = Object.freeze({
  LINK: ['http:', 'https:'],
  FILE: ['http:', 'https:', 'blob:', 'data:image/'],
  EMAIL: ['mailto:'],
  VIBER: ['http:', 'https:', 'viber:'],
});

const safeUrl = (url, allowed = UrlSchemes.LINK) => {
  if (!url || typeof url !== 'string') return '';
  try {
    const { href } = new URL(url, document.baseURI);
    return allowed.some((scheme) => href.toLowerCase().startsWith(scheme)) ? url : '';
  } catch {
    return '';
  }
};

export default safeUrl;
