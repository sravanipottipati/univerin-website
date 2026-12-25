// "Add UNIVERIN to your home screen" (25 Dec 2026). Android/Chrome: one tap with the browser's own install box.
// iPhone (Safari has no install box): two short steps. Shown on the ordering pages, hidden for 30 days after "Not now".
import React, { useEffect, useState } from 'react';
import { t } from './i18n';

const KEY = 'univerin_install_tip';
const later = () => { try { return Number(localStorage.getItem(KEY) || 0) > Date.now(); } catch { return false; } };
const hide30 = () => { try { localStorage.setItem(KEY, String(Date.now() + 30 * 864e5)); } catch { /* fine */ } };
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
const iphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

let saved = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); saved = e; window.dispatchEvent(new Event('univerin-can-install')); });

export default function InstallTip() {
  const [prompt, setPrompt] = useState(saved); const [shown, setShown] = useState(false); const [ios, setIos] = useState(false);
  useEffect(() => {
    if (standalone() || later()) return undefined;
    const on = () => setPrompt(saved);
    window.addEventListener('univerin-can-install', on);
    const id = setTimeout(() => { setIos(iphone()); setShown(true); }, 4000);   // not the first thing they see
    return () => { window.removeEventListener('univerin-can-install', on); clearTimeout(id); };
  }, []);
  if (!shown || (!prompt && !ios)) return null;
  const close = () => { hide30(); setShown(false); };
  const install = async () => { prompt.prompt(); try { await prompt.userChoice; } catch { /* closed */ } saved = null; close(); };
  return (
    <div className="ow-install" role="dialog" aria-label={t('Add UNIVERIN to your home screen')}>
      <img src="/logo192.png" alt="" width="44" height="44" />
      <div className="ow-install-txt">
        <b>{t('Add UNIVERIN to your home screen')}</b>
        <span>{ios && !prompt ? t('Tap the Share button below, then “Add to Home Screen”.') : t('Opens like an app, faster, with no download from a store.')}</span>
      </div>
      {prompt ? <button type="button" className="ow-btn" onClick={install}>{t('Add')}</button> : null}
      <button type="button" className="ow-link" onClick={close}>{t('Not now')}</button>
    </div>
  );
}
