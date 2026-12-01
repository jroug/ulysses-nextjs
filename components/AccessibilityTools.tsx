'use client';

import { useEffect, useRef, useState } from 'react';

type Preferences = { text: number; contrast: boolean; links: boolean; motion: boolean };
const defaults: Preferences = { text: 0, contrast: false, links: false, motion: false };
const storageKey = 'ulysses-accessibility';

export default function AccessibilityTools() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(defaults);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && typeof saved === 'object') setPreferences({
        text: [0, 1, 2].includes(saved.text) ? saved.text : 0,
        contrast: saved.contrast === true, links: saved.links === true, motion: saved.motion === true,
      });
    } catch { /* Defaults work when storage is unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset.a11yText = String(preferences.text);
    root.dataset.a11yContrast = String(preferences.contrast);
    root.dataset.a11yLinks = String(preferences.links);
    const motionChanged = root.dataset.a11yMotion !== String(preferences.motion);
    root.dataset.a11yMotion = String(preferences.motion);
    if (motionChanged) window.dispatchEvent(new Event('ulysses-motion-change'));
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* Controls still work. */ }
  }, [preferences, ready]);

  function close() { dialog.current?.close(); }
  function toggle(key: 'contrast' | 'links' | 'motion') {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }
  return <div className="accessibility-tools">
    <button ref={trigger} className="accessibility-trigger" type="button" aria-label="Open accessibility tools" aria-haspopup="dialog" aria-expanded={open} aria-controls="accessibility-panel"
      onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none" /><path d="M5 8h14M12 8v6m0 0-4 6m4-6 4 6" /></svg>
      <span className="accessibility-trigger-label" aria-hidden="true">Accessibility</span>
    </button>
    <dialog ref={dialog} id="accessibility-panel" className="accessibility-panel" aria-labelledby="accessibility-title"
      onClose={() => { setOpen(false); trigger.current?.focus(); }}
      onClick={(event) => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close(); } }}>
      <div className="accessibility-panel-heading"><div><span className="accessibility-panel-eyebrow">ULYSSES SAILING</span><h2 id="accessibility-title">Accessibility tools</h2></div><button type="button" onClick={close} aria-label="Close accessibility tools" autoFocus>×</button></div>
      <p>Make your visit more comfortable.</p>
      <div className="accessibility-text-control"><span id="accessibility-text-label">Text size</span><div role="group" aria-labelledby="accessibility-text-label">
        <button type="button" aria-label="Decrease text size" disabled={preferences.text === 0} onClick={() => setPreferences((current) => ({ ...current, text: Math.max(0, current.text - 1) }))}>A−</button>
        <span role="status">{['Default', 'Larger', 'Largest'][preferences.text]}</span>
        <button type="button" aria-label="Increase text size" disabled={preferences.text === 2} onClick={() => setPreferences((current) => ({ ...current, text: Math.min(2, current.text + 1) }))}>A+</button>
      </div></div>
      <button className="accessibility-option" type="button" aria-pressed={preferences.contrast} onClick={() => toggle('contrast')}>High contrast <span className="accessibility-switch">{preferences.contrast ? 'On' : 'Off'}</span></button>
      <button className="accessibility-option" type="button" aria-pressed={preferences.links} onClick={() => toggle('links')}>Underline links <span className="accessibility-switch">{preferences.links ? 'On' : 'Off'}</span></button>
      <button className="accessibility-option" type="button" aria-pressed={preferences.motion} onClick={() => toggle('motion')}>Reduce motion <span className="accessibility-switch">{preferences.motion ? 'On' : 'Off'}</span></button>
      <button className="accessibility-reset" type="button" onClick={() => setPreferences({ ...defaults })}>Reset preferences</button>
    </dialog>
  </div>;
}
