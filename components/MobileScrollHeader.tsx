'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Navigation from './Navigation';
import type { MenuItem, RenderedImage } from '../lib/types';

export default function MobileScrollHeader({ items, logo, siteName }: { items: MenuItem[]; logo: RenderedImage; siteName: string }) {
  const [visible, setVisible] = useState(false);
  const showing = useRef(false);
  useEffect(() => {
    const original = document.getElementById('top');
    if (!original) return;
    const mobile = window.matchMedia('(max-width: 900px)');
    const update = () => {
      const next = mobile.matches && original.getBoundingClientRect().bottom <= 0;
      if (next === showing.current) return;
      showing.current = next;
      window.dispatchEvent(new Event('ulysses-close-navigation'));
      setVisible(next);
    };
    const observer = new IntersectionObserver(update, { threshold: 0 });
    observer.observe(original);
    mobile.addEventListener('change', update);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); mobile.removeEventListener('change', update); window.removeEventListener('resize', update); };
  }, []);

  if (!visible) return null;
  return <header className="mobile-scroll-header" aria-label="Mobile navigation bar">
    <Link className="mobile-scroll-brand" href="/" aria-label={`${siteName} home`}><img {...logo} /></Link>
    <Navigation items={items} idPrefix="mobile-scroll" />
  </header>;
}
