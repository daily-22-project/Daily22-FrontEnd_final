import {useEffect, useRef, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {openCookiePreferences} from '../lib/consent';
import {useLanguage} from '../context/LanguageContext';
import IubendaLegalDocument from './IubendaLegalDocument';

export default function PreferenzePrivacy() {
  const {lang} = useLanguage();
  const {hash} = useLocation();
  const opened = useRef(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const open = () => {
      if (!opened.current && hash !== '#cookie-policy') opened.current = openCookiePreferences();
    };
    open();
    window.addEventListener('daily-iubenda-ready', open);
    return () => window.removeEventListener('daily-iubenda-ready', open);
  }, [hash]);
  return <IubendaLegalDocument document="cookie">
    <button type="button" onClick={() => setUnavailable(!openCookiePreferences())} className="rounded-xl bg-[#22253B] px-5 py-3 text-sm font-semibold text-white">
      {lang === 'it' ? 'Gestisci preferenze cookie' : 'Manage cookie preferences'}
    </button>
    {unavailable && <p role="status" className="mt-3 text-sm text-[#5E5E62]">
      {lang === 'it' ? 'Il pannello non è disponibile. Ricarica la pagina e riprova.' : 'The panel is unavailable. Reload the page and try again.'}
    </p>}
  </IubendaLegalDocument>;
}
