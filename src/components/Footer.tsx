import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {Mail, Phone, Facebook, Linkedin, Instagram, MapPin, X, ExternalLink} from 'lucide-react';
import logoFull from '../assets/images/LOGO_DAILY_POSITIVO_ORIZZONTALE-png.png';
import institutionalLogos from '../assets/images/loghi-istituzionali.png';
import {useLanguage} from '../context/LanguageContext';
import {blog} from '../blog/articles';
import {faqPath} from '../faq/content';
import LanguageSwitcher from './LanguageSwitcher';
import {iubendaDocumentUrl} from '../lib/legalDocuments';
import {openCookiePreferences} from '../lib/consent';

const headingClass = 'mb-3 font-semibold text-[#2C2C2E]';
const linkClass = 'underline-offset-4 transition-colors hover:text-[#2C2C2E] hover:underline focus-visible:text-[#2C2C2E] focus-visible:underline';
const socialLinkClass = 'rounded-lg bg-[#2C2C2E]/5 p-2 text-[#2C2C2E] transition-colors hover:bg-[#f6c73b] focus-visible:bg-[#f6c73b]';

export default function Footer() {
  const {t, lang} = useLanguage();
  const english = lang === 'en';
  const ethicsTitle = english ? 'Daily Code of Ethics' : 'Codice Etico Daily';
  const [showEthicCode, setShowEthicCode] = useState(false);

  return (
    <footer className="pt-20 pb-12 text-left bg-[#E5E4E0] font-sans text-sm leading-relaxed text-[#4C4C50]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-[1.35fr_0.8fr_1fr_1fr] mb-10">
          
          {/* Column 1: Brand */}
          <div className="col-span-2 space-y-4 lg:col-span-1">
            <Link to="/" className="inline-block group">
              <img
                src={logoFull}
                alt="Daily 22"
                className="h-8 w-auto group-hover:scale-105 transition-transform duration-300"
              />
            </Link>
            <p className="max-w-xs">
              {t('footer.description')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://www.facebook.com/DailyPlatform1" target="_blank" rel="noopener noreferrer" className={socialLinkClass} aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://www.linkedin.com/company/daily-22/" target="_blank" rel="noopener noreferrer" className={socialLinkClass} aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://www.instagram.com/dailyplatform22/" target="_blank" rel="noopener noreferrer" className={socialLinkClass} aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h2 className={headingClass}>
              {t('footer.company')}
            </h2>
            <ul className="space-y-2.5">
              <li><Link to="/chi-siamo" className={linkClass}>{t('header.about')}</Link></li>
              <li><Link to="/bandi" className={linkClass}>{t('header.bandi')}</Link></li>
              <li><Link to={blog[lang].path} className="hover:underline underline-offset-4">Blog</Link></li>
              <li><Link to={faqPath} className={linkClass}>FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h2 className={headingClass}>
              {t('footer.platformAndServices')}
            </h2>
            <ul className="space-y-2.5">
              <li><Link to="/dailyplatform" className={linkClass}>dailyplatform</Link></li>
              <li><Link to="/servizi" className={linkClass}>{t('header.allServices')}</Link></li>
              <li><Link to="/daily-safety-lab" className={linkClass}>{t('header.dailySafetyLab')}</Link></li>
            </ul>
          </div>

          {/* Column 4: Contatti */}
          <div className="col-span-2 lg:col-span-1">
            <h2 className={headingClass}>
              {t('footer.contacts')}
            </h2>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2">
                <Mail className="mt-1 size-4 shrink-0" aria-hidden="true" />
                <a href="mailto:info@dy22.it" className={linkClass}>
                  info@dy22.it
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
                <a href="tel:+393404290395" className={linkClass}>
                  +39 340 429 0395
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
                <div>
                  Via Coroglio, 57<br />
                  c/o Campania Newsteel Srl<br />
                  Napoli, Italia
                </div>
              </li>
            </ul>
          </div>
        </div>

        <img
          src={institutionalLogos}
          alt={t('footer.institutionalLogosAlt')}
          width={2172}
          height={724}
          loading="lazy"
          decoding="async"
          className="mx-auto my-6 block aspect-[8/1] h-auto w-full max-w-[640px] object-cover object-[center_48%]"
        />

        {/* Lower row with Language Switcher */}
        <div className="pt-4 flex flex-col md:flex-row items-start md:items-end justify-between gap-4 text-xs leading-relaxed">
          <div>
            <p>© {new Date().getFullYear()} Daily Practice 22 S.r.l. {t('footer.rights')}</p>
            <p className="mt-1">{t('footer.vat')} 09637811218 • Campania NewSteel Incubator • Città della Scienza, Napoli</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium md:justify-end">
            <a href={iubendaDocumentUrl('privacy', lang)} target="_blank" rel="noopener noreferrer" className={linkClass}>{t('footer.privacy')}</a>
            <a href={iubendaDocumentUrl('terms', lang)} target="_blank" rel="noopener noreferrer" className={linkClass}>{english ? 'Terms and Conditions' : 'Termini e Condizioni'}</a>
            <button type="button" onClick={() => setShowEthicCode(true)} className={linkClass}>{english ? 'Code of Ethics' : 'Codice Etico'}</button>
            <Link to="/preferenze-privacy" className={linkClass} onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && openCookiePreferences()) event.preventDefault();
            }}>{english ? 'Cookie preferences' : 'Preferenze cookie'}</Link>
            <LanguageSwitcher variant="footer" />
          </div>
        </div>

      </div>

      {showEthicCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={ethicsTitle}>
          <button
            type="button"
            aria-label={english ? 'Close the Code of Ethics' : 'Chiudi codice etico'}
            className="absolute inset-0 bg-black/70"
            onClick={() => setShowEthicCode(false)}
          />
          <div className="relative z-10 w-full max-w-5xl h-[88vh] sm:h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#2C2C2E]/10 bg-[#F0EFEB] shrink-0">
              <p className="text-xs font-bold uppercase tracking-widest font-mono text-[#2C2C2E] truncate">
                {ethicsTitle}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="/Codice-Etico-Daily.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase font-mono bg-[#2C2C2E] text-[#F0EFEB] hover:bg-[#f6c73b] hover:text-[#2C2C2E] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{english ? 'Open PDF' : 'Apri il PDF'}</span>
                  <span className="sm:hidden">PDF</span>
                </a>
                <button
                  type="button"
                  aria-label={english ? 'Close' : 'Chiudi'}
                  onClick={() => setShowEthicCode(false)}
                  className="p-2 rounded-full bg-white/90 hover:bg-white text-[#2C2C2E] shadow"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src="/Codice-Etico-Daily.pdf"
              title={ethicsTitle}
              className="w-full flex-1 min-h-0 bg-white"
            />
          </div>
        </div>
      )}
    </footer>
  );
}
