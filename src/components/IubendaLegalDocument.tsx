import {useEffect, useRef, useState, type ReactNode} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {iubendaDocumentUrl, localLegalHref, type IubendaDocument} from '../lib/legalDocuments';
import './LegalDocument.css';

export default function IubendaLegalDocument({document: kind = 'privacy', children}: {document?: IubendaDocument; children?: ReactNode}) {
  const {lang} = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const url = iubendaDocumentUrl(kind, lang);
  const title = kind === 'terms' ? (lang === 'it' ? 'Termini e Condizioni' : 'Terms and Conditions') : kind === 'cookie' ? 'Cookie Policy' : 'Privacy Policy';

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    setReady(false);
    setFailed(false);
    const anchor = window.document.createElement('a');
    anchor.href = url;
    // Official direct text integration: full legal document, without Iubenda styles.
    anchor.className = 'iubenda-white iub-body-embed iub-legal-only iub-no-markup iubenda-embed';
    anchor.title = title;
    anchor.textContent = title;
    node.replaceChildren(anchor);

    const observer = new MutationObserver(() => {
      if (!node.querySelector('#iub-legalDoc, #iubenda_policy, .iub_content')) return;
      // The unstyled Terms response can contain page metadata; keep it out of the site.
      node.querySelectorAll('script, style, link, meta, title, base').forEach(element => element.remove());
      // Only localise navigation. All legal text continues to be rendered by Iubenda.
      node.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
        const href = link.getAttribute('href')!;
        const local = localLegalHref(href);
        if (local !== href) link.setAttribute('href', local);
      });
      setReady(true);
    });
    observer.observe(node, {childList:true, subtree:true});
    const script = window.document.createElement('script');
    script.src = 'https://cdn.iubenda.com/iubenda.js';
    script.async = true;
    script.onerror = () => setFailed(true);
    window.document.body.appendChild(script);
    const timeout = window.setTimeout(() => {
      if (!node.querySelector('#iub-legalDoc, #iubenda_policy, .iub_content')) setFailed(true);
    }, 15000);
    return () => { window.clearTimeout(timeout); observer.disconnect(); script.remove(); node.replaceChildren(); };
  }, [url, title, attempt]);

  return <section className="pt-28 pb-24 sm:pt-36">
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="mb-4 h-1 w-12 rounded-full bg-[#F6C73B]" aria-hidden="true" />
      <p className="font-sans text-sm font-semibold text-[#5E5E62]">daily22.it</p>
      {children && <div className="mt-5 font-sans">{children}</div>}
      <div className="mt-7 rounded-3xl border border-[#2C2C2E]/10 bg-white p-5 sm:p-9 lg:p-12" aria-busy={!ready}>
        {!ready && <div className="font-sans">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p role="status" className="mt-4 text-sm text-[#5E5E62]">
            {failed
              ? (lang === 'it' ? 'Il documento non è momentaneamente disponibile.' : 'The document is temporarily unavailable.')
              : (lang === 'it' ? 'Caricamento del documento…' : 'Loading the document…')}
          </p>
          {failed && <button type="button" className="mt-4 underline underline-offset-4" onClick={() => setAttempt(value => value + 1)}>{lang === 'it' ? 'Riprova' : 'Try again'}</button>}
        </div>}
        <div ref={container} className="legal-document" />
      </div>
    </div>
  </section>;
}
