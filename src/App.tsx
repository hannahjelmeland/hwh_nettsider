import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Eye from './components/Eye';
import Panel from './components/Panel';

type SectionKey = 'hjem' | 'prosjekter' | 'kontakt';
const ORDER: SectionKey[] = ['hjem', 'prosjekter', 'kontakt'];

const targets: Record<SectionKey, { x: number; y: number }> = {
  hjem: { x: 50, y: 50 },
  prosjekter: { x: 28, y: 70 },
  kontakt: { x: 76, y: 30 },
};

/** Gentle critically-damped spring step */
function spring(x: number, v: number, xT: number, dt: number, k = 7, c = 1.04) {
  const a = k * (xT - x) - c * v;
  v += a * dt;
  x += v * dt;
  return [x, v] as const;
}

export default function App() {
  const [active, setActive] = useState<SectionKey>('hjem');

  // Header ref to compute --header-h
  const headerRef = useRef<HTMLElement | null>(null);

  // Section refs (used by IntersectionObserver to update 'active')
  const hjemRef = useRef<HTMLElement | null>(null);
  const prosjekterRef = useRef<HTMLElement | null>(null);
  const kontaktRef = useRef<HTMLElement | null>(null);

  // Eye spring targets (what we want)
  const target = useRef({ gx: 0, gy: 0, tiltX: 0, tiltY: 0, ring: 18, ex: 50, ey: 50 });

  // Animated state + velocities (what we render)
  const state = useRef({ gx: 0, gy: 0, tiltX: 0, tiltY: 0, ring: 18, ex: 50, ey: 50 });
  const vel   = useRef({ gx: 0, gy: 0, tiltX: 0, tiltY: 0, ring: 0,  ex: 0,  ey: 0 });

  const rafId = useRef(0);
  const lastTime = useRef<number | null>(null);

  // ===== Measure header height → set --header-h so snap & overlay align perfectly =====
  useEffect(() => {
    const setHeaderVar = () => {
      const h = headerRef.current?.offsetHeight ?? 72;
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    };
    setHeaderVar();
    const ro = new ResizeObserver(setHeaderVar);
    if (headerRef.current) ro.observe(headerRef.current);
    window.addEventListener('resize', setHeaderVar);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', setHeaderVar);
    };
  }, []);

  // ===== Animation loop (gentle springs for ultra-smooth feel) =====
  useEffect(() => {
    const tick = (t: number) => {
      if (lastTime.current == null) lastTime.current = t;
      const dt = Math.min(0.032, (t - lastTime.current) / 1000);
      lastTime.current = t;

      const s = state.current;
      const v = vel.current;
      const trg = target.current;

      [s.gx, v.gx]      = spring(s.gx, v.gx, trg.gx, dt, 7.5, 1.06);
      [s.gy, v.gy]      = spring(s.gy, v.gy, trg.gy, dt, 7.5, 1.06);
      [s.tiltX, v.tiltX]= spring(s.tiltX, v.tiltX, trg.tiltX, dt, 6.0, 1.03);
      [s.tiltY, v.tiltY]= spring(s.tiltY, v.tiltY, trg.tiltY, dt, 6.0, 1.03);
      [s.ring, v.ring]  = spring(s.ring, v.ring, trg.ring, dt, 7.0, 1.05);
      [s.ex, v.ex]      = spring(s.ex, v.ex, trg.ex, dt, 7.0, 1.04);
      [s.ey, v.ey]      = spring(s.ey, v.ey, trg.ey, dt, 7.0, 1.04);

      const root = document.documentElement;
      root.style.setProperty('--bg-x', `${s.gx}px`);
      root.style.setProperty('--bg-y', `${s.gy}px`);
      root.style.setProperty('--tilt-x', `${s.tiltX}deg`);
      root.style.setProperty('--tilt-y', `${s.tiltY}deg`);
      root.style.setProperty('--ring', `${s.ring}px`);
      root.style.setProperty('--eye-x', `${s.ex}`);
      root.style.setProperty('--eye-y', `${s.ey}`);

      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  // Helper to set eye position (in % of viewport)
  const setEyePos = useCallback((x: number, y: number) => {
    target.current.ex = x;
    target.current.ey = y;
  }, []);

  // Eye responds to pointer/touch anywhere
  const updateEyeTargetsToward = useCallback((pageX: number, pageY: number) => {
    const eye = document.getElementById('eye');
    if (!eye) return;

    const rect = eye.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 + window.scrollX;
    const cy = rect.top + rect.height / 2 + window.scrollY;

    const dx = pageX - cx;
    const dy = pageY - cy;
    const dist = Math.hypot(dx, dy);

    const radius = Math.min(rect.width, rect.height) / 2;
    const sizeMin = 14;
    const sizeMax = 30;  // subtle swing
    const dNorm = Math.min(1, dist / (radius * 1.15));
    const ring = sizeMax - (sizeMax - sizeMin) * dNorm;

    const maxOffset = radius * 0.10;
    const follow = 0.045;
    const gx = Math.max(-maxOffset, Math.min(maxOffset, dx * follow));
    const gy = Math.max(-maxOffset, Math.min(maxOffset, dy * follow));

    const nx = dx / Math.max(1, rect.width);
    const ny = dy / Math.max(1, rect.height);
    const maxTilt = 8.5; // deg
    const tiltX = -ny * maxTilt;
    const tiltY =  nx * maxTilt;

    target.current.gx = gx;
    target.current.gy = gy;
    target.current.tiltX = tiltX;
    target.current.tiltY = tiltY;
    target.current.ring = ring;
  }, []);

  // Pointer reacts globally (mouse + touch)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => updateEyeTargetsToward(e.pageX, e.pageY);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove as any);
  }, [updateEyeTargetsToward]);

  // Interpolate eye position as the page scrolls (no inner scroller; we use window scroll)
  useEffect(() => {
    // Use IntersectionObserver to set active reliably under a sticky header
    const io = new IntersectionObserver(
      (entries) => {
        // Find the most visible section
        let best: { id: SectionKey; ratio: number } | null = null;
        for (const e of entries) {
          const key = (e.target as HTMLElement).dataset.key as SectionKey;
          if (!best || e.intersectionRatio > best.ratio) {
            best = { id: key, ratio: e.intersectionRatio };
          }
        }
        if (best && best.id !== active) {
          setActive(best.id);
        }
      },
      {
        root: null,
        // Account for sticky header so visibility is computed for the viewport below it
        rootMargin: `-${getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim()} 0px 0px 0px`,
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    const elems = [hjemRef.current, prosjekterRef.current, kontaktRef.current].filter(Boolean) as Element[];
    elems.forEach((el) => io.observe(el));

    // Smoothly interpolate eye x/y between neighboring targets based on scroll position
    const onScroll = () => {
      const vh = window.innerHeight;
      const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
      const y = window.scrollY + headerH; // align with top edge below header

      // Determine indices for interpolation
      const i = Math.floor(y / vh);
      const p = Math.min(1, Math.max(0, (y - i * vh) / vh));

      const fromKey = ORDER[Math.max(0, Math.min(ORDER.length - 1, i))];
      const toKey   = ORDER[Math.max(0, Math.min(ORDER.length - 1, i + 1))];

      const ex = (1 - p) * targets[fromKey].x + p * targets[toKey].x;
      const ey = (1 - p) * targets[fromKey].y + p * targets[toKey].y;
      setEyePos(ex, ey);
    };

    // rAF-throttled scroll listener
    let running = false;
    const rafScroll = () => { running = false; onScroll(); };
    const handler = () => { if (!running) { running = true; requestAnimationFrame(rafScroll); } };

    window.addEventListener('scroll', handler, { passive: true });

    // Initialize
    onScroll();

    return () => {
      window.removeEventListener('scroll', handler as any);
      io.disconnect();
    };
  }, [active, setEyePos]);

  // Menu navigation → scroll to section (native smooth page scroll + sticky header aware)
  const activate = useCallback((key: SectionKey) => {
    const idx = ORDER.indexOf(key);
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
    const y = idx * window.innerHeight; // section top in page coordinates (pre-padding)
    // Scroll so that the section's start aligns just under the sticky header.
    window.scrollTo({ top: y, behavior: 'smooth' });
    setEyePos(targets[key].x, targets[key].y);
    history.replaceState(null, '', `#${key}`);
  }, [setEyePos]);

  return (
    <>
      <header className="site-header" ref={headerRef}>
        <Header active={active} onNavigate={activate} />
      </header>

      {/* Real PAGE sections (body scrolls). Panels are inside each page. */}
      <section ref={hjemRef as any} className="page" id="snap-hjem" data-key="hjem" aria-labelledby="link-hjem">
        <Panel id="panel-hjem" titleId="link-hjem" title="Velkommen" visible={active === 'hjem'}>
          Dette er startsiden. Ringene beveger seg og skaleres etter muse- eller fingerposisjon.
        </Panel>
      </section>

      <section ref={prosjekterRef as any} className="page" id="snap-prosjekter" data-key="prosjekter" aria-labelledby="link-prosjekter">
        <Panel id="panel-prosjekter" titleId="link-prosjekter" title="Prosjekter" visible={active === 'prosjekter'}>
          Her kan du vise frem arbeider, lenker eller case-studier.
        </Panel>
      </section>

      <section ref={kontaktRef as any} className="page" id="snap-kontakt" data-key="kontakt" aria-labelledby="link-kontakt">
        <Panel id="panel-kontakt" titleId="link-kontakt" title="Kontakt" visible={active === 'kontakt'}>
          Legg inn kontaktinfo, skjema eller lenker.
        </Panel>
      </section>

      {/* Fixed overlay: the eye, below the sticky header; never intercepts input */}
      <div id="main" className="stage" aria-hidden="true">
        <Eye />
      </div>
    </>
  );
}
