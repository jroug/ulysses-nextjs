'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Navigation from './Navigation';
import type { MenuItem, RenderedImage } from '../lib/types';

export default function ScrollHeader({ items, logo, siteName, whatsapp, social }: { items: MenuItem[]; logo: RenderedImage; siteName: string; whatsapp?: ReactNode; social: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const showing = useRef(false);
  useEffect(() => {
    const original = document.getElementById('top');
    if (!original) return;
    const update = () => {
      const next = original.getBoundingClientRect().bottom <= 0;
      if (next === showing.current) return;
      showing.current = next;
      window.dispatchEvent(new Event('ulysses-close-navigation'));
      setVisible(next);
    };
    const observer = new IntersectionObserver(update, { threshold: 0 });
    observer.observe(original);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);

  if (!visible) return null;
  return <header className="scroll-header" aria-label="Sticky navigation bar">
    <Link className="scroll-brand" href="/" aria-label={`${siteName} home`}><img {...logo} /></Link>
    {whatsapp && <div className="mobile-whatsapp">{whatsapp}</div>}
    <Navigation items={items} idPrefix="scroll" />
    {social}
  </header>;
}
