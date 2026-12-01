import {useEffect, useRef, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {openCookiePreferences} from '../lib/consent';
import {iubendaDocumentUrl} from '../lib/legalDocuments';
import {useLanguage} from '../context/LanguageContext';
import IubendaDocumentRedirect from './IubendaDocumentRedirect';

function PreferencesLauncher() {
  const {lang} = useLanguage();
  const navigate = useNavigate();
  const opened = useRef(false);
  const [unavailable, setUnavailable] = useState(false);
  const english = lang === 'en';

  const open = () => {
    if (opened.current) return;
    if (openCookiePreferences()) {
      opened.current = true;
      // The Iubenda panel lives outside React and stays open over the homepage.
      navigate('/', {replace: true});
    } else {
      setUnavailable(true);
    }
  };

  useEffect(() => {
    const whenReady = () => {
      if (!opened.current && openCookiePreferences()) {
        opened.current = true;
        navigate('/', {replace: true});
      }
    };
    whenReady();
    window.addEventListener('daily-iubenda-ready', whenReady);
    return () => window.removeEventListener('daily-iubenda-ready', whenReady);
  }, [navigate]);

  // Only a loading/fallback screen: all actual cookie choices belong to Iubenda.
  return <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 font-sans">
    <h1 className="text-2xl font-semibold">{english ? 'Cookie preferences' : 'Preferenze cookie'}</h1>
    <p role="status" className="mt-4 text-sm">
      {unavailable
        ? (english ? 'The Iubenda panel could not load. Reload the page and try again.' : 'Il pannello Iubenda non è disponibile. Ricarica la pagina e riprova.')
        : (english ? 'Opening your Iubenda preferences…' : 'Apertura delle preferenze Iubenda…')}
    </p>
    <button type="button" onClick={open} className="mt-5 rounded-xl bg-[#22253B] px-5 py-3 text-white">
      {english ? 'Manage cookie preferences' : 'Gestisci preferenze cookie'}
    </button>
    <a href={iubendaDocumentUrl('cookie', lang)} className="ml-5 inline-block underline underline-offset-4">Cookie Policy</a>
  </section>;
}

export default function PreferenzePrivacy() {
  const {hash} = useLocation();
  return hash === '#cookie-policy' ? <IubendaDocumentRedirect document="cookie" /> : <PreferencesLauncher />;
}
