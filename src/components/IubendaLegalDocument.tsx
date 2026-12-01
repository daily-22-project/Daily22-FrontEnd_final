import {useEffect, useRef, useState, type ReactNode} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {localLegalHref, type IubendaDocument} from '../lib/legalDocuments';
import {openCookiePreferences} from '../lib/consent';
import './LegalDocument.css';

export default function IubendaLegalDocument({document: kind = 'privacy', children}: {document?: IubendaDocument; children?: ReactNode}) {
  const {lang} = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const url = `/api/legal-documents/${lang}/${kind}`;
  const title = kind === 'terms' ? (lang === 'it' ? 'Termini e Condizioni' : 'Terms and Conditions') : kind === 'cookie' ? 'Cookie Policy' : 'Privacy Policy';

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    setReady(false);
    setFailed(false);
    let disposed = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 35000);
    const openPreferences = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('.iub-manage-preferences-btn') : null;
      if (target) { event.preventDefault(); openCookiePreferences(); }
    };
    node.addEventListener('click', openPreferences);
    void (async () => {
      try {
        const response = await fetch(url, {signal: controller.signal});
        if (!response.ok) throw new Error('Document unavailable');
        const result = await response.json();
        if (controller.signal.aborted) return;
        const parsed = new DOMParser().parseFromString(result.content, 'text/html');
        const legal = parsed.querySelector('#iub-legalDoc') ?? parsed.querySelector('#iubenda_policy');
        if (!legal?.querySelector('h1')) throw new Error('Invalid document');
        // Keep the official legal text; discard page metadata and active content.
        legal.querySelectorAll('script, style, link, meta, title, base, iframe, object, embed').forEach(element => element.remove());
        legal.querySelectorAll('*').forEach(element => {
          for (const attribute of Array.from(element.attributes)) {
            if (/^on/i.test(attribute.name)) element.removeAttribute(attribute.name);
          }
        });
        legal.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
          const href = link.getAttribute('href')!;
          if (/^\s*javascript:/i.test(href)) link.removeAttribute('href');
          else link.setAttribute('href', localLegalHref(href));
        });
        legal.querySelectorAll<HTMLElement>('.iub-manage-preferences-container').forEach(element => element.style.removeProperty('visibility'));
        node.replaceChildren(window.document.importNode(legal, true));
        setReady(true);
      } catch {
        if (!disposed) { node.replaceChildren(); setFailed(true); }
      } finally { window.clearTimeout(timeout); }
    })();
    return () => { disposed = true; controller.abort(); window.clearTimeout(timeout); node.removeEventListener('click', openPreferences); node.replaceChildren(); };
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
