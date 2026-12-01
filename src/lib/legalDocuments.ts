export type IubendaDocument = 'privacy' | 'terms' | 'cookie';

export function iubendaDocumentUrl(document: IubendaDocument, language: 'it' | 'en'): string {
  const id = language === 'it' ? '20074969' : '26236889';
  const path = document === 'terms'
    ? (language === 'it' ? 'termini-e-condizioni' : 'terms-and-conditions')
    : 'privacy-policy';
  return `https://www.iubenda.com/${path}/${id}${document === 'cookie' ? '/cookie-policy' : ''}`;
}

// Keep links between our own legal documents on daily22.it; preserve third-party links.
export function localLegalHref(href: string): string {
  if (!href || href.startsWith('#')) return href;
  try {
    const url = new URL(href, 'https://www.iubenda.com');
    if (!['iubenda.com', 'www.iubenda.com'].includes(url.hostname)) return href;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'app') parts.shift();
    // The official API uses internal IDs in links to our own translated policies.
    const privateLink = parts[0] === 'private';
    if (privateLink) parts.shift();
    const [type, id, section] = parts;
    const ownIds = privateLink ? ['3307704', '3329592'] : ['20074969', '26236889'];
    if (!ownIds.includes(id)) return href;
    if (type === 'privacy-policy') return section === 'cookie-policy' ? '/preferenze-privacy#cookie-policy' : '/privacy-policy' + url.hash;
    if (type === 'terms-and-conditions' || type === 'termini-e-condizioni') return '/termini-condizioni' + url.hash;
  } catch { /* Leave unrecognised links untouched. */ }
  return href;
}
