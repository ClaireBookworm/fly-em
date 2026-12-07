'use client';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface ChapterLink {
  kicker: string;
  title: string;
  summary: string;
  href: string;
  label: string;
}

export function ChapterNext({
  previous,
  next,
  secondary,
}: {
  previous?: { label: string; href: string };
  next: ChapterLink;
  secondary?: { label: string; href: string };
}) {
  return (
    <nav className="chapter-bridge" aria-label="Sequence navigation">
      <div className="chapter-bridge-card">
        <div className="chapter-bridge-copy">
          <span className="chapter-bridge-kicker">{next.kicker}</span>
          <h2>{next.title}</h2>
          <p>{next.summary}</p>
        </div>
        <div className="chapter-bridge-actions">
          <a className="chapter-bridge-primary" href={next.href}>
            {next.label}
            <ArrowRight size={17} />
          </a>
          <div className="chapter-bridge-links">
            {previous && (
              <a href={previous.href} className="chapter-bridge-subtle">
                <ArrowLeft size={14} />
                {previous.label}
              </a>
            )}
            {secondary && (
              <a href={secondary.href} className="chapter-bridge-subtle">
                {secondary.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
