'use client';
import { useEffect, useRef } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';

export type NavSection =
  | 'story'
  | 'learn'
  | 'garden'
  | 'wiring'
  | 'observatory'
  | 'embodied'
  | 'lab';

const navLinks: {
  id: NavSection;
  label: string;
  href: string;
}[] = [
  { id: 'story', label: 'Essay', href: '/' },
  { id: 'observatory', label: 'Connectome Lab', href: '/explore' },
  { id: 'learn', label: 'One Neuron', href: '/learn' },
  { id: 'garden', label: 'Circuit Garden', href: '/games/garden' },
  { id: 'wiring', label: 'Wiring Test', href: '/games/wiring' },
  { id: 'embodied', label: 'Embodied Fly', href: '/embodied' },
];

export function SiteNav({
  active,
  progress = false,
}: {
  active: NavSection;
  progress?: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!progress) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (bar.current) {
          bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
        }
      });
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, [progress]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href="/">
          <span className="site-brand-mark">
            fly<span>/</span>em
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={active === item.id ? 'page' : undefined}
              className={active === item.id ? 'is-active' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-header-actions">
          <a
            href="/lab"
            aria-current={active === 'lab' ? 'page' : undefined}
            className={`site-utility-link ${active === 'lab' ? 'is-active' : ''}`}
          >
            Equations
          </a>
          <ThemeToggle />
        </div>
      </div>
      {progress && <div className="site-scroll-progress" ref={bar} />}
    </header>
  );
}
