'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MenuItem } from '../lib/types';

function MenuBranch({ item, pathname, mobileOpen, desktop, idPrefix, booking = false }: { item: MenuItem; pathname: string; mobileOpen: boolean; desktop: boolean; idPrefix: string; booking?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children.length > 0;
  const submenuId = `${idPrefix}-children-${item.id}`;
  const current = item.url.startsWith('/') && !item.url.startsWith('//') && (item.url.split(/[?#]/)[0].replace(/\/$/, '') || '/') === (pathname.replace(/\/$/, '') || '/');
  const keepOpen = !desktop && (item.url.split(/[?#]/)[0].replace(/\/$/, '') === '/the-yachts' || /^(the\s+)?yachts$/i.test(item.title.trim()));
  const active = mobileOpen && (keepOpen || expanded);
  const rel = [item.rel, item.target === '_blank' ? 'noopener noreferrer' : ''].filter(Boolean).join(' ') || undefined;

  return <li className={[hasChildren ? 'has-submenu' : '', active ? 'is-open' : '', booking ? 'header-book-now-item' : '', ...item.classes].filter(Boolean).join(' ')}
    onMouseEnter={() => { if (window.matchMedia('(min-width: 901px)').matches) setExpanded(true); }}
    onMouseLeave={() => { if (window.matchMedia('(min-width: 901px)').matches) setExpanded(false); }}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}
    onKeyDown={(event) => { if (event.key === 'Escape' && active) { event.stopPropagation(); setExpanded(false); event.currentTarget.querySelector('button')?.focus(); } }}>
    <div className="menu-item-heading">
      <Link className={booking ? 'header-book-now' : undefined} href={item.url || '#'} target={item.target || undefined} rel={rel} aria-current={current ? 'page' : undefined}>{item.title}</Link>
      {hasChildren && !keepOpen && <button className="submenu-toggle" type="button" aria-label={`Toggle ${item.title} submenu`} aria-expanded={active} aria-controls={submenuId} onClick={() => setExpanded(!expanded)}><span aria-hidden="true">▾</span></button>}
    </div>
    {hasChildren && <ul className="submenu" id={submenuId}>
      {item.children.map((child) => <MenuBranch key={child.id} item={child} pathname={pathname} mobileOpen={active} desktop={desktop} idPrefix={idPrefix} />)}
    </ul>}
  </li>;
}

export default function Navigation({ items, idPrefix = 'main' }: { items: MenuItem[]; idPrefix?: string }) {
  const menuId = `${idPrefix}-menu`;
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const pathname = usePathname();
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!open || desktop) return;
    const element = menu.current;
    if (!element) return;
    let frame = 0;
    const viewport = window.visualViewport;
    const measure = () => {
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      const available = Math.max(0, Math.floor(bottom - element.getBoundingClientRect().top - 16));
      element.style.setProperty('--mobile-menu-height', `${available}px`);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
      element.style.removeProperty('--mobile-menu-height');
    };
  }, [open, desktop]);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)');
    const update = () => { setDesktop(media.matches); setOpen(false); };
    update(); media.addEventListener('change', update);
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event.type === 'click' && event.target instanceof Node && container.current?.contains(event.target)) return;
      setOpen(false);
      if (event.type === 'keydown') toggle.current?.focus();
    }
    const closeNavigation = () => setOpen(false);
    window.addEventListener('ulysses-close-navigation', closeNavigation);
    document.addEventListener('click', close); document.addEventListener('keydown', close);
    return () => { window.removeEventListener('ulysses-close-navigation', closeNavigation); media.removeEventListener('change', update); document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  if (!items.length) return null;
  const bookingItem = items.find((item) => item.url.split(/[?#]/)[0].replace(/\/$/, '') === '/book-now');
  const orderedItems = bookingItem ? [...items.filter((item) => item.id !== bookingItem.id), bookingItem] : items;
  return <div ref={container} className="navigation-wrap">
    <button ref={toggle} className="menu-toggle" type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>Menu <span aria-hidden="true">☰</span></button>
    <nav ref={menu} className={`main-nav${open ? ' is-open' : ''}${bookingItem ? ' has-booking-button' : ''}`} id={menuId} aria-label={idPrefix === 'main' ? 'Main navigation' : 'Mobile scroll navigation'}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
      }}>
      <ul>{orderedItems.map((item) => <MenuBranch key={item.id} item={item} pathname={pathname} mobileOpen={desktop || open} desktop={desktop} idPrefix={idPrefix} booking={item.id === bookingItem?.id} />)}</ul>
    </nav>
  </div>;
}
