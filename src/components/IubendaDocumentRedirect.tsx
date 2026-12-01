import {useEffect} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {iubendaDocumentUrl, type IubendaDocument} from '../lib/legalDocuments';

// Keep existing shared URLs working while Iubenda owns the document and its layout.
export default function IubendaDocumentRedirect({document}: {document: IubendaDocument}) {
  const {lang} = useLanguage();
  const url = iubendaDocumentUrl(document, lang);
  const title = document === 'terms'
    ? (lang === 'it' ? 'Termini e Condizioni' : 'Terms and Conditions')
    : document === 'cookie' ? 'Cookie Policy' : 'Privacy Policy';

  useEffect(() => { window.location.replace(url); }, [url]);

  return <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 font-sans">
    <h1 className="text-2xl font-semibold">{title}</h1>
    <p role="status" className="mt-4 text-sm">
      {lang === 'it' ? 'Apertura del documento Iubenda…' : 'Opening the Iubenda document…'}
    </p>
    <a href={url} className="mt-4 inline-block underline underline-offset-4">
      {lang === 'it' ? 'Apri il documento' : 'Open the document'}
    </a>
  </section>;
}
