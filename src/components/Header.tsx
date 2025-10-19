import React from 'react';

type SectionKey = 'hjem' | 'prosjekter' | 'kontakt';

export default function Header({
  active,
  onNavigate,
}: {
  active: SectionKey;
  onNavigate: (s: SectionKey) => void;
}) {
  return (
    <header className="site-header" role="banner">
      <div className="container">
        <h1 className="brand">HWH Nettsider</h1>
        <nav aria-label="Hovedmeny" className="main-nav">
          <ul>
            <li>
              <a
                href="#hjem"
                data-section="hjem"
                className={`nav-link ${active === 'hjem' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('hjem');
                }}
              >
                Hjem
              </a>
            </li>
            <li>
              <a
                href="#prosjekter"
                data-section="prosjekter"
                className={`nav-link ${active === 'prosjekter' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('prosjekter');
                }}
              >
                Prosjekter
              </a>
            </li>
            <li>
              <a
                href="#kontakt"
                data-section="kontakt"
                className={`nav-link ${active === 'kontakt' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('kontakt');
                }}
              >
                Kontakt
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
