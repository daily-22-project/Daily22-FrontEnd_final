export type IubendaDocument = 'privacy' | 'terms' | 'cookie';

export function iubendaDocumentUrl(document: IubendaDocument, language: 'it' | 'en'): string {
  const id = language === 'it' ? '20074969' : '26236889';
  const path = document === 'terms'
    ? (language === 'it' ? 'termini-e-condizioni' : 'terms-and-conditions')
    : 'privacy-policy';
  return `https://www.iubenda.com/${path}/${id}${document === 'cookie' ? '/cookie-policy' : ''}`;
}
